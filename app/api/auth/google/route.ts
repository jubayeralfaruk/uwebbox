import { NextRequest, NextResponse } from 'next/server';
import { hasNoSqlOperators } from '@/lib/security';
import {
  evaluateGoogleAccountLink,
  extractClientIp,
  getAuthFirewall,
  signSessionToken,
  verifyGoogleIdToken,
} from '@/lib/server/auth';
import { createUserRecord, findUserByEmail } from '@/lib/server/mongodb';

export async function POST(req: NextRequest) {
  const fw = getAuthFirewall().check(extractClientIp(req));
  if (!fw.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Retry in ${fw.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  if (!clientId) {
    return NextResponse.json(
      {
        error: 'Google Sign-In is not configured on this server.',
      },
      { status: 503 }
    );
  }

  let body: { idToken?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  if (hasNoSqlOperators(body)) {
    return NextResponse.json(
      { error: 'Invalid input payload.' },
      { status: 400 }
    );
  }

  if (
    typeof body.idToken !== 'string' ||
    body.idToken.length < 20 ||
    body.idToken.length > 4096
  ) {
    return NextResponse.json(
      { error: 'Valid Google ID token is required.' },
      { status: 400 }
    );
  }

  let claims;
  try {
    claims = await verifyGoogleIdToken(body.idToken, clientId);
  } catch (err) {
    const message =
      err instanceof Error && err.message.includes('verified')
        ? err.message
        : 'Google identity verification failed.';
    const status = message.includes('verified') ? 403 : 401;
    return NextResponse.json({ error: message }, { status });
  }

  const existingUser = await findUserByEmail(claims.email);
  const linkDecision = evaluateGoogleAccountLink(existingUser, claims);

  if (!linkDecision.allowed) {
    return NextResponse.json(
      { error: linkDecision.error || 'Google sign-in is not allowed for this account.' },
      { status: linkDecision.status ?? 403 }
    );
  }

  let user = existingUser;
  if (linkDecision.action === 'create-client') {
    user = await createUserRecord({
      name: claims.name,
      email: claims.email,
      role: 'client',
      provider: 'google',
      emailVerified: true,
    });
  }

  if (!user || user.role !== 'client') {
    return NextResponse.json(
      { error: 'Unable to complete client Google sign-in.' },
      { status: 403 }
    );
  }

  const token = signSessionToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: 'client',
  });

  return NextResponse.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: 'client' as const,
    },
  });
}
