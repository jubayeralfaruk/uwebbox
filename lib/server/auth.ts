import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { NextRequest } from 'next/server';
import { SlidingWindowFirewall, hasNoSqlOperators } from '../security';

export interface AuthTokenPayload {
  sub: string;
  email: string;
  name: string;
  role: 'admin' | 'client';
}

export type AiFeatureKind = 'think' | 'research-create' | 'research-poll';

interface TrackedResearchRecord {
  ownerSub: string;
  createdAt: number;
}

interface GoogleJwk {
  kty: string;
  kid: string;
  use?: string;
  alg?: string;
  n: string;
  e: string;
}

interface GoogleJwksCache {
  keys: GoogleJwk[];
  expiresAt: number;
}

export interface VerifiedGoogleClaims {
  sub: string;
  email: string;
  emailVerified: true;
  name: string;
}

export interface GoogleAccountLinkDecision {
  allowed: boolean;
  action?: 'login-existing' | 'create-client';
  status?: number;
  error?: string;
}

const GOOGLE_JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const GOOGLE_ISSUERS: [string, ...string[]] = [
  'https://accounts.google.com',
  'accounts.google.com',
];
const RESEARCH_RECORD_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours
const MAX_RESEARCH_RECORDS = 2000;

const globalForAuth = globalThis as unknown as {
  __uwebboxEphemeralJwtSecret?: string;
  __uwebboxAuthFirewall?: SlidingWindowFirewall;
  __uwebboxApiFirewall?: SlidingWindowFirewall;
  __uwebboxLeadFirewall?: SlidingWindowFirewall;
  __uwebboxAiIpFirewall?: SlidingWindowFirewall;
  __uwebboxAiUserClientFirewall?: SlidingWindowFirewall;
  __uwebboxAiUserAdminFirewall?: SlidingWindowFirewall;
  __uwebboxAiPollUserFirewall?: SlidingWindowFirewall;
  __uwebboxResearchOwners?: Map<string, TrackedResearchRecord>;
  __uwebboxGoogleJwksCache?: GoogleJwksCache;
  __uwebboxAdminSetupInFlight?: boolean;
};

function getJwtSecret(): string {
  const envSecret = process.env.JWT_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return envSecret;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable (16+ chars) is required in production.');
  }
  if (!globalForAuth.__uwebboxEphemeralJwtSecret) {
    globalForAuth.__uwebboxEphemeralJwtSecret = crypto
      .randomBytes(32)
      .toString('hex');
  }
  return globalForAuth.__uwebboxEphemeralJwtSecret;
}

export function getAuthFirewall(): SlidingWindowFirewall {
  if (!globalForAuth.__uwebboxAuthFirewall) {
    globalForAuth.__uwebboxAuthFirewall = new SlidingWindowFirewall(20, 60_000);
  }
  return globalForAuth.__uwebboxAuthFirewall;
}

export function getApiFirewall(): SlidingWindowFirewall {
  if (!globalForAuth.__uwebboxApiFirewall) {
    globalForAuth.__uwebboxApiFirewall = new SlidingWindowFirewall(60, 60_000);
  }
  return globalForAuth.__uwebboxApiFirewall;
}

export function getLeadFirewall(): SlidingWindowFirewall {
  if (!globalForAuth.__uwebboxLeadFirewall) {
    globalForAuth.__uwebboxLeadFirewall = new SlidingWindowFirewall(6, 5 * 60_000);
  }
  return globalForAuth.__uwebboxLeadFirewall;
}

function getAiIpFirewall(): SlidingWindowFirewall {
  if (!globalForAuth.__uwebboxAiIpFirewall) {
    globalForAuth.__uwebboxAiIpFirewall = new SlidingWindowFirewall(
      15,
      10 * 60_000
    );
  }
  return globalForAuth.__uwebboxAiIpFirewall;
}

function getAiUserFirewall(role: 'admin' | 'client'): SlidingWindowFirewall {
  if (role === 'admin') {
    if (!globalForAuth.__uwebboxAiUserAdminFirewall) {
      globalForAuth.__uwebboxAiUserAdminFirewall = new SlidingWindowFirewall(
        20,
        10 * 60_000
      );
    }
    return globalForAuth.__uwebboxAiUserAdminFirewall;
  }
  if (!globalForAuth.__uwebboxAiUserClientFirewall) {
    globalForAuth.__uwebboxAiUserClientFirewall = new SlidingWindowFirewall(
      5,
      10 * 60_000
    );
  }
  return globalForAuth.__uwebboxAiUserClientFirewall;
}

function getAiPollUserFirewall(): SlidingWindowFirewall {
  if (!globalForAuth.__uwebboxAiPollUserFirewall) {
    globalForAuth.__uwebboxAiPollUserFirewall = new SlidingWindowFirewall(
      60,
      60_000
    );
  }
  return globalForAuth.__uwebboxAiPollUserFirewall;
}

/**
 * Enforces both per-IP and per-user rate limits on Gemini AI routes.
 */
export function checkAiRateLimit(params: {
  ip: string;
  userId: string;
  role: 'admin' | 'client';
  feature: AiFeatureKind;
  now?: number;
}): { allowed: boolean; retryAfterSec: number; scope?: 'ip' | 'user' } {
  const now = params.now ?? Date.now();
  if (params.feature === 'research-poll') {
    const ipCheck = getApiFirewall().check(`ai-poll-ip:${params.ip}`, now);
    if (!ipCheck.allowed) {
      return {
        allowed: false,
        retryAfterSec: ipCheck.retryAfterSec,
        scope: 'ip',
      };
    }
    const userCheck = getAiPollUserFirewall().check(
      `ai-poll-user:${params.userId}`,
      now
    );
    if (!userCheck.allowed) {
      return {
        allowed: false,
        retryAfterSec: userCheck.retryAfterSec,
        scope: 'user',
      };
    }
    return { allowed: true, retryAfterSec: 0 };
  }

  const ipCheck = getAiIpFirewall().check(
    `ai:${params.feature}:ip:${params.ip}`,
    now
  );
  if (!ipCheck.allowed) {
    return {
      allowed: false,
      retryAfterSec: ipCheck.retryAfterSec,
      scope: 'ip',
    };
  }

  const userCheck = getAiUserFirewall(params.role).check(
    `ai:${params.feature}:user:${params.userId}`,
    now
  );
  if (!userCheck.allowed) {
    return {
      allowed: false,
      retryAfterSec: userCheck.retryAfterSec,
      scope: 'user',
    };
  }

  return { allowed: true, retryAfterSec: 0 };
}

/**
 * Least-privilege AI Lab access policy:
 * - Unauthenticated callers are always rejected (401).
 * - High-Thinking Architect (/api/ai/think) is available to authenticated clients and admins.
 * - Autonomous Deep Web Research (/api/research*) is restricted to administrators by default
 *   (unless AI_LAB_ALLOW_CLIENT_RESEARCH="true" is explicitly configured by the site owner).
 */
export function evaluateAiAccess(
  session: AuthTokenPayload | null,
  feature: AiFeatureKind,
  env: NodeJS.ProcessEnv = process.env
): { allowed: boolean; status?: 401 | 403; error?: string } {
  if (!session) {
    return {
      allowed: false,
      status: 401,
      error:
        'Sign in is required to use the UWebBox AI Lab. Please sign in to continue.',
    };
  }

  if (feature === 'think') {
    return { allowed: true };
  }

  const allowClientResearch =
    env.AI_LAB_ALLOW_CLIENT_RESEARCH?.trim().toLowerCase() === 'true';
  if (session.role === 'admin' || allowClientResearch) {
    return { allowed: true };
  }

  return {
    allowed: false,
    status: 403,
    error:
      'Deep Web Research is restricted to UWebBox administrators. Signed-in clients can use the High-Thinking Architect tab.',
  };
}

function getResearchOwnerRegistry(): Map<string, TrackedResearchRecord> {
  if (!globalForAuth.__uwebboxResearchOwners) {
    globalForAuth.__uwebboxResearchOwners = new Map();
  }
  return globalForAuth.__uwebboxResearchOwners;
}

export function registerResearchInteraction(
  interactionId: string,
  ownerSub: string,
  now = Date.now()
): void {
  const registry = getResearchOwnerRegistry();
  const cutoff = now - RESEARCH_RECORD_TTL_MS;
  for (const [id, rec] of registry.entries()) {
    if (rec.createdAt < cutoff) {
      registry.delete(id);
    }
  }
  while (registry.size >= MAX_RESEARCH_RECORDS) {
    const oldest = registry.keys().next().value;
    if (oldest === undefined) break;
    registry.delete(oldest);
  }
  registry.set(interactionId, { ownerSub, createdAt: now });
}

export function verifyResearchInteractionOwnership(
  interactionId: string,
  requesterSub: string,
  now = Date.now()
): { allowed: boolean; status?: 403 | 404; error?: string } {
  const registry = getResearchOwnerRegistry();
  const record = registry.get(interactionId);
  if (!record || now - record.createdAt > RESEARCH_RECORD_TTL_MS) {
    if (record) registry.delete(interactionId);
    return {
      allowed: false,
      status: 404,
      error: 'Research session not found or expired.',
    };
  }
  if (record.ownerSub !== requesterSub) {
    return {
      allowed: false,
      status: 403,
      error: 'You do not have permission to access this research session.',
    };
  }
  return { allowed: true };
}

export function resetSecurityRegistriesForTest(): void {
  globalForAuth.__uwebboxResearchOwners?.clear();
  globalForAuth.__uwebboxAiIpFirewall = undefined;
  globalForAuth.__uwebboxAiUserClientFirewall = undefined;
  globalForAuth.__uwebboxAiUserAdminFirewall = undefined;
  globalForAuth.__uwebboxAiPollUserFirewall = undefined;
  globalForAuth.__uwebboxLeadFirewall = undefined;
  globalForAuth.__uwebboxAdminSetupInFlight = false;
}

export function extractClientIp(req: NextRequest): string {
  const cfIp = req.headers.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;
  const vercelIp = req.headers.get('x-vercel-forwarded-for');
  if (vercelIp) {
    return vercelIp.split(',')[0].trim();
  }
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return req.headers.get('x-real-ip') || 'local-client';
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(
  plain: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function signSessionToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, getJwtSecret(), {
    algorithm: 'HS256',
    expiresIn: '12h',
    issuer: 'uwebbox-auth',
  });
}

export function verifySessionToken(token: string): AuthTokenPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret(), {
      algorithms: ['HS256'],
      issuer: 'uwebbox-auth',
    });
    if (typeof decoded === 'string' || !decoded) return null;
    const { sub, email, name, role } = decoded as Record<string, unknown>;
    if (
      typeof sub !== 'string' ||
      typeof email !== 'string' ||
      typeof name !== 'string' ||
      (role !== 'admin' && role !== 'client')
    ) {
      return null;
    }
    return { sub, email, name, role };
  } catch {
    return null;
  }
}

export function authenticateRequest(req: NextRequest): AuthTokenPayload | null {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  return verifySessionToken(token);
}

function timingSafeStringEqual(aStr: string, bStr: string): boolean {
  const aHash = crypto.createHash('sha256').update(aStr).digest();
  const bHash = crypto.createHash('sha256').update(bStr).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

export function getConfiguredAdminEmails(
  env: NodeJS.ProcessEnv = process.env
): string[] {
  const raw = env.ADMIN_EMAIL?.trim();
  if (!raw) return [];
  return raw
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter((item) => item.includes('@') && item.length <= 140);
}

export function getConfiguredAdminEmail(
  env: NodeJS.ProcessEnv = process.env
): string | null {
  return getConfiguredAdminEmails(env)[0] || null;
}

function getConfiguredAdminPasscodes(
  env: NodeJS.ProcessEnv = process.env
): string[] {
  const raw = env.ADMIN_PASSCODE?.trim();
  if (!raw) return [];
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function isEnvAdminPasscodeConfigured(
  env: NodeJS.ProcessEnv = process.env
): boolean {
  return getConfiguredAdminPasscodes(env).length > 0;
}

/**
 * Env-based admin login is active ONLY when BOTH ADMIN_PASSCODE and ADMIN_EMAIL
 * are configured. Supports 1 or more comma-separated admin emails and passcodes.
 * Setting ADMIN_PASSCODE without ADMIN_EMAIL fails closed.
 */
export function isEnvAdminAuthConfigured(
  env: NodeJS.ProcessEnv = process.env
): boolean {
  return Boolean(
    getConfiguredAdminPasscodes(env).length > 0 &&
      getConfiguredAdminEmails(env).length > 0
  );
}

export function isEnvAdminAuthMisconfigured(
  env: NodeJS.ProcessEnv = process.env
): boolean {
  return Boolean(
    getConfiguredAdminPasscodes(env).length > 0 &&
      getConfiguredAdminEmails(env).length === 0
  );
}

export function verifyEnvAdminCredentials(
  email: string,
  candidatePasscode: string,
  env: NodeJS.ProcessEnv = process.env
): {
  ok: boolean;
  reason?: 'not-configured' | 'missing-admin-email' | 'invalid';
} {
  const passcodes = getConfiguredAdminPasscodes(env);
  if (passcodes.length === 0) {
    return { ok: false, reason: 'not-configured' };
  }

  const emails = getConfiguredAdminEmails(env);
  if (emails.length === 0) {
    // Fail closed: never allow ADMIN_PASSCODE without an explicitly bound ADMIN_EMAIL
    return { ok: false, reason: 'missing-admin-email' };
  }

  const normalizedEmail = email.trim().toLowerCase();
  let anyMatch = false;

  for (let i = 0; i < emails.length; i += 1) {
    const expectedEmail = emails[i];
    const expectedPasscode =
      passcodes.length === 1
        ? passcodes[0]
        : passcodes[i] ?? '';
    if (!expectedPasscode) continue;

    const emailMatches = timingSafeStringEqual(normalizedEmail, expectedEmail);
    const passcodeMatches = timingSafeStringEqual(
      candidatePasscode,
      expectedPasscode
    );
    if (emailMatches && passcodeMatches) {
      anyMatch = true;
    }
  }

  if (anyMatch) {
    return { ok: true };
  }
  return { ok: false, reason: 'invalid' };
}

/**
 * Fetches and caches Google's official RS256 JWKS public keys using Cache-Control max-age.
 */
async function fetchGoogleJwks(forceRefresh = false): Promise<GoogleJwk[]> {
  const now = Date.now();
  const cached = globalForAuth.__uwebboxGoogleJwksCache;
  if (!forceRefresh && cached && cached.expiresAt > now) {
    return cached.keys;
  }

  const res = await fetch(GOOGLE_JWKS_URL, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error('Unable to fetch Google signing certificates.');
  }

  const cacheControl = res.headers.get('cache-control') ?? '';
  const maxAgeMatch = /max-age=(\d+)/i.exec(cacheControl);
  const ttlSec = maxAgeMatch ? Math.min(3600, Math.max(60, Number(maxAgeMatch[1]))) : 300;
  const data = (await res.json()) as { keys?: GoogleJwk[] };
  const keys = Array.isArray(data.keys) ? data.keys : [];
  globalForAuth.__uwebboxGoogleJwksCache = {
    keys,
    expiresAt: now + ttlSec * 1000,
  };
  return keys;
}

/**
 * Cryptographically verifies a Google Identity ID token (RS256) against Google's JWKS
 * (or injected public key resolver in unit tests), strictly enforcing issuer, audience,
 * expiration, and email_verified === true.
 */
export async function verifyGoogleIdToken(
  idToken: string,
  expectedAudience: string,
  options?: {
    resolvePublicKey?: (kid: string) => Promise<crypto.KeyObject | string | null>;
  }
): Promise<VerifiedGoogleClaims> {
  const decodedHeader = jwt.decode(idToken, { complete: true });
  if (
    !decodedHeader ||
    typeof decodedHeader === 'string' ||
    !decodedHeader.header ||
    decodedHeader.header.alg !== 'RS256' ||
    typeof decodedHeader.header.kid !== 'string' ||
    !decodedHeader.header.kid
  ) {
    throw new Error('Invalid Google ID token header.');
  }

  const kid = decodedHeader.header.kid;
  let verificationKey: crypto.KeyObject | string | null = null;

  if (options?.resolvePublicKey) {
    verificationKey = await options.resolvePublicKey(kid);
  } else {
    let keys = await fetchGoogleJwks(false);
    let jwk = keys.find((k) => k.kid === kid && k.kty === 'RSA');
    if (!jwk) {
      keys = await fetchGoogleJwks(true);
      jwk = keys.find((k) => k.kid === kid && k.kty === 'RSA');
    }
    if (jwk) {
      verificationKey = crypto.createPublicKey({
        key: { kty: 'RSA', n: jwk.n, e: jwk.e },
        format: 'jwk',
      });
    }
  }

  if (!verificationKey) {
    throw new Error('Google signing key not recognized.');
  }

  const verified = jwt.verify(idToken, verificationKey, {
    algorithms: ['RS256'],
    audience: expectedAudience,
    issuer: GOOGLE_ISSUERS,
  });

  if (typeof verified === 'string' || !verified) {
    throw new Error('Invalid Google token payload.');
  }

  const payload = verified as Record<string, unknown>;
  const sub = typeof payload.sub === 'string' ? payload.sub.trim() : '';
  const email =
    typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const emailVerified = payload.email_verified === true;
  const name =
    typeof payload.name === 'string' && payload.name.trim().length > 0
      ? payload.name.trim()
      : email.split('@')[0] || 'Client';

  if (!sub || !email || !email.includes('@')) {
    throw new Error('Google token is missing required identity claims.');
  }
  if (!emailVerified) {
    throw new Error('Google account email must be verified before signing in.');
  }

  return {
    sub,
    email,
    emailVerified: true,
    name,
  };
}

/**
 * Explicit, non-escalating account-linking policy for Google OAuth:
 * - Never grants or accesses role === 'admin' accounts via Google email matching.
 * - Never silently links a Google login onto an existing password-based account.
 * - Only signs into an existing Google-provisioned client account, or creates a new client.
 */
export function evaluateGoogleAccountLink(
  existingUser: {
    id: string;
    role: 'admin' | 'client';
    provider: 'password' | 'google';
    emailVerified: boolean;
  } | null,
  claims: VerifiedGoogleClaims
): GoogleAccountLinkDecision {
  if (!claims.emailVerified) {
    return {
      allowed: false,
      status: 403,
      error: 'Google account email must be verified.',
    };
  }

  if (!existingUser) {
    return { allowed: true, action: 'create-client' };
  }

  if (existingUser.role === 'admin') {
    return {
      allowed: false,
      status: 403,
      error:
        'Administrator accounts cannot sign in through Google OAuth. Use the private administrator console.',
    };
  }

  if (existingUser.provider !== 'google') {
    return {
      allowed: false,
      status: 409,
      error:
        'An account with this email already exists with password sign-in. Please sign in with your email and password.',
    };
  }

  return { allowed: true, action: 'login-existing' };
}

/**
 * Single-flight in-process mutex guarding first-run admin setup against concurrent
 * requests in the same Node process (no DB schema or index changes).
 */
export async function runWithAdminSetupLock<T>(
  task: () => Promise<T>
): Promise<{ locked: false; result: T } | { locked: true }> {
  if (globalForAuth.__uwebboxAdminSetupInFlight) {
    return { locked: true };
  }
  globalForAuth.__uwebboxAdminSetupInFlight = true;
  try {
    const result = await task();
    return { locked: false, result };
  } finally {
    globalForAuth.__uwebboxAdminSetupInFlight = false;
  }
}

export async function parseSafeJsonBody(
  req: NextRequest,
  maxBytes = 65_536
): Promise<{ ok: true; data: unknown } | { ok: false; status: 400 | 413; error: string }> {
  const contentLength = Number(req.headers.get('content-length') || '0');
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    return { ok: false, status: 413, error: 'Payload too large.' };
  }

  let raw = '';
  try {
    raw = await req.text();
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON body.' };
  }

  if (Buffer.byteLength(raw, 'utf8') > maxBytes) {
    return { ok: false, status: 413, error: 'Payload too large.' };
  }

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON body.' };
  }

  if (hasNoSqlOperators(data)) {
    return { ok: false, status: 400, error: 'Invalid input payload.' };
  }

  return { ok: true, data };
}

export async function verifyPublicSubmissionGuard(
  body: unknown,
  clientIp: string
): Promise<{ ok: true } | { ok: false; status: 400 | 403; error: string }> {
  if (body && typeof body === 'object' && !Array.isArray(body)) {
    const record = body as Record<string, unknown>;
    const honeypot = String(record.website ?? record._hp ?? '').trim();
    if (honeypot) {
      return { ok: false, status: 400, error: 'Invalid submission.' };
    }

    const secret = (process.env.TURNSTILE_SECRET_KEY || '').trim();
    const enforce = (process.env.TURNSTILE_ENFORCE || '').trim().toLowerCase() === 'true';
    const token = String(record.cfTurnstileToken ?? record.turnstileToken ?? '').trim();

    if (secret && (token || enforce)) {
      if (!token) {
        return { ok: false, status: 403, error: 'Bot verification token is required.' };
      }
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      try {
        const verifyRes = await fetch(
          'https://challenges.cloudflare.com/turnstile/v0/siteverify',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
              secret,
              response: token,
              remoteip: clientIp,
            }),
            signal: controller.signal,
          }
        );
        const verifyJson = (await verifyRes.json().catch(() => null)) as {
          success?: boolean;
        } | null;
        if (!verifyJson?.success) {
          return { ok: false, status: 403, error: 'Bot verification failed.' };
        }
      } catch {
        return { ok: false, status: 403, error: 'Bot verification unavailable.' };
      } finally {
        clearTimeout(timer);
      }
    }
  }
  return { ok: true };
}
