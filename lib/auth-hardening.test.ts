import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';
import {
  checkAiRateLimit,
  evaluateAiAccess,
  evaluateGoogleAccountLink,
  registerResearchInteraction,
  resetSecurityRegistriesForTest,
  runWithAdminSetupLock,
  signSessionToken,
  verifyEnvAdminCredentials,
  verifyGoogleIdToken,
  verifyResearchInteractionOwnership,
} from './server/auth';
import { POST as postResearch } from '../app/api/research/route';
import { GET as getResearchById } from '../app/api/research/[id]/route';
import { POST as postThink } from '../app/api/ai/think/route';
import { POST as postLogin } from '../app/api/auth/login/route';
import { POST as postRegister } from '../app/api/auth/register/route';
import { POST as postAdminSetup } from '../app/api/auth/admin-setup/route';
import { GET as getAuthStatus } from '../app/api/auth/status/route';

function makeRequest(
  url: string,
  init: {
    method?: string;
    body?: unknown;
    token?: string;
    ip?: string;
  } = {}
): NextRequest {
  const headers = new Headers();
  if (init.body !== undefined) {
    headers.set('content-type', 'application/json');
  }
  if (init.token) {
    headers.set('authorization', `Bearer ${init.token}`);
  }
  headers.set('x-forwarded-for', init.ip || '203.0.113.10');

  return new NextRequest(url, {
    method: init.method || 'GET',
    headers,
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
}

test('rejects unauthenticated requests to all Gemini AI endpoints with 401', async () => {
  resetSecurityRegistriesForTest();

  const resThink = await postThink(
    makeRequest('http://localhost:3000/api/ai/think', {
      method: 'POST',
      body: { prompt: 'Design a secure Next.js e-commerce backend architecture.' },
    })
  );
  assert.equal(resThink.status, 401);

  const resResearchCreate = await postResearch(
    makeRequest('http://localhost:3000/api/research', {
      method: 'POST',
      body: { query: 'Compare Steadfast and Pathao API rate limits in 2026' },
    })
  );
  assert.equal(resResearchCreate.status, 401);

  const resResearchPoll = await getResearchById(
    makeRequest('http://localhost:3000/api/research/int_abc12345'),
    { params: Promise.resolve({ id: 'int_abc12345' }) }
  );
  assert.equal(resResearchPoll.status, 401);
});

test('enforces least-privilege AI policy (clients blocked from Deep Research by default)', async () => {
  resetSecurityRegistriesForTest();
  const prevFlag = process.env.AI_LAB_ALLOW_CLIENT_RESEARCH;
  delete process.env.AI_LAB_ALLOW_CLIENT_RESEARCH;

  try {
    const clientToken = signSessionToken({
      sub: 'usr-client-1',
      email: 'client@example.com',
      name: 'Client User',
      role: 'client',
    });

    assert.equal(
      evaluateAiAccess(
        { sub: 'usr-client-1', email: 'client@example.com', name: 'Client', role: 'client' },
        'think'
      ).allowed,
      true
    );

    const res = await postResearch(
      makeRequest('http://localhost:3000/api/research', {
        method: 'POST',
        token: clientToken,
        body: { query: 'Compare Steadfast and Pathao API rate limits in 2026' },
      })
    );
    assert.equal(res.status, 403);
  } finally {
    if (prevFlag !== undefined) process.env.AI_LAB_ALLOW_CLIENT_RESEARCH = prevFlag;
  }
});

test('enforces AI research interaction ownership and blocks arbitrary ID polling', async () => {
  resetSecurityRegistriesForTest();

  const adminAToken = signSessionToken({
    sub: 'admin-a',
    email: 'admin-a@uwebboxx.com',
    name: 'Admin A',
    role: 'admin',
  });
  const adminBToken = signSessionToken({
    sub: 'admin-b',
    email: 'admin-b@uwebboxx.com',
    name: 'Admin B',
    role: 'admin',
  });

  registerResearchInteraction('int_owned_by_a', 'admin-a');

  // Owner passes ownership verification
  assert.equal(
    verifyResearchInteractionOwnership('int_owned_by_a', 'admin-a').allowed,
    true
  );

  // Different admin receives 403 Forbidden
  const crossUserRes = await getResearchById(
    makeRequest('http://localhost:3000/api/research/int_owned_by_a', {
      token: adminBToken,
      ip: '203.0.113.21',
    }),
    { params: Promise.resolve({ id: 'int_owned_by_a' }) }
  );
  assert.equal(crossUserRes.status, 403);

  // Arbitrary untracked interaction ID receives 404 Not Found (never polls provider)
  const arbitraryRes = await getResearchById(
    makeRequest('http://localhost:3000/api/research/int_arbitrary_guess_999', {
      token: adminAToken,
      ip: '203.0.113.22',
    }),
    { params: Promise.resolve({ id: 'int_arbitrary_guess_999' }) }
  );
  assert.equal(arbitraryRes.status, 404);

  // Malformed interaction ID receives 400 Bad Request
  const badIdRes = await getResearchById(
    makeRequest('http://localhost:3000/api/research/bad%20id!', {
      token: adminAToken,
      ip: '203.0.113.23',
    }),
    { params: Promise.resolve({ id: 'bad id!' }) }
  );
  assert.equal(badIdRes.status, 400);
});

test('enforces per-user AI rate limiting even across rotating IPs', () => {
  resetSecurityRegistriesForTest();
  const baseNow = 1_700_000_000_000;

  // Client allowance is 5 requests per 10-minute window
  for (let i = 0; i < 5; i++) {
    const check = checkAiRateLimit({
      ip: `198.51.100.${i + 1}`,
      userId: 'client-rate-user',
      role: 'client',
      feature: 'think',
      now: baseNow + i * 1000,
    });
    assert.equal(check.allowed, true);
  }

  // 6th request from a brand new IP is still blocked by per-user limit
  const blocked = checkAiRateLimit({
    ip: '198.51.100.99',
    userId: 'client-rate-user',
    role: 'client',
    feature: 'think',
    now: baseNow + 6000,
  });
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.scope, 'user');
  assert.ok(blocked.retryAfterSec >= 1);

  // Another client on a fresh IP is unaffected
  const otherClient = checkAiRateLimit({
    ip: '198.51.100.100',
    userId: 'client-other-user',
    role: 'client',
    feature: 'think',
    now: baseNow + 7000,
  });
  assert.equal(otherClient.allowed, true);
});

test('verifies Google RS256 ID tokens strictly (iss, aud, exp, email_verified) and protects admin & password accounts', async () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
  });
  const audience = 'uwebbox-test-client.apps.googleusercontent.com';
  const resolvePublicKey = async (kid: string) =>
    kid === 'test-kid-1' ? publicKey : null;

  // 1. Valid verified Google token succeeds
  const validToken = jwt.sign(
    {
      sub: 'google-sub-123',
      email: 'Verified.Client@example.com',
      email_verified: true,
      name: 'Verified Client',
    },
    privateKey,
    {
      algorithm: 'RS256',
      keyid: 'test-kid-1',
      issuer: 'https://accounts.google.com',
      audience,
      expiresIn: '10m',
    }
  );
  const claims = await verifyGoogleIdToken(validToken, audience, {
    resolvePublicKey,
  });
  assert.equal(claims.email, 'verified.client@example.com');
  assert.equal(claims.emailVerified, true);

  // 2. Unverified Google email is rejected
  const unverifiedToken = jwt.sign(
    {
      sub: 'google-sub-456',
      email: 'unverified@example.com',
      email_verified: false,
    },
    privateKey,
    {
      algorithm: 'RS256',
      keyid: 'test-kid-1',
      issuer: 'https://accounts.google.com',
      audience,
      expiresIn: '10m',
    }
  );
  await assert.rejects(
    () => verifyGoogleIdToken(unverifiedToken, audience, { resolvePublicKey }),
    /verified/i
  );

  // 3. Wrong audience is rejected
  const wrongAudToken = jwt.sign(
    {
      sub: 'google-sub-789',
      email: 'client@example.com',
      email_verified: true,
    },
    privateKey,
    {
      algorithm: 'RS256',
      keyid: 'test-kid-1',
      issuer: 'https://accounts.google.com',
      audience: 'attacker-client-id.apps.googleusercontent.com',
      expiresIn: '10m',
    }
  );
  await assert.rejects(() =>
    verifyGoogleIdToken(wrongAudToken, audience, { resolvePublicKey })
  );

  // 4. Wrong issuer is rejected
  const wrongIssToken = jwt.sign(
    {
      sub: 'google-sub-790',
      email: 'client@example.com',
      email_verified: true,
    },
    privateKey,
    {
      algorithm: 'RS256',
      keyid: 'test-kid-1',
      issuer: 'https://evil.example.com',
      audience,
      expiresIn: '10m',
    }
  );
  await assert.rejects(() =>
    verifyGoogleIdToken(wrongIssToken, audience, { resolvePublicKey })
  );

  // 5. Expired token is rejected
  const expiredToken = jwt.sign(
    {
      sub: 'google-sub-791',
      email: 'client@example.com',
      email_verified: true,
    },
    privateKey,
    {
      algorithm: 'RS256',
      keyid: 'test-kid-1',
      issuer: 'https://accounts.google.com',
      audience,
      expiresIn: -10,
    }
  );
  await assert.rejects(() =>
    verifyGoogleIdToken(expiredToken, audience, { resolvePublicKey })
  );

  // 6. Explicit account-linking policy protects admins & password accounts
  const adminTakeover = evaluateGoogleAccountLink(
    {
      id: 'adm-1',
      role: 'admin',
      provider: 'password',
      emailVerified: true,
    },
    claims
  );
  assert.equal(adminTakeover.allowed, false);
  assert.equal(adminTakeover.status, 403);

  const passwordAccountLink = evaluateGoogleAccountLink(
    {
      id: 'cli-1',
      role: 'client',
      provider: 'password',
      emailVerified: true,
    },
    claims
  );
  assert.equal(passwordAccountLink.allowed, false);
  assert.equal(passwordAccountLink.status, 409);

  const existingGoogleClient = evaluateGoogleAccountLink(
    {
      id: 'cli-2',
      role: 'client',
      provider: 'google',
      emailVerified: true,
    },
    claims
  );
  assert.equal(existingGoogleClient.allowed, true);
  assert.equal(existingGoogleClient.action, 'login-existing');

  const newGoogleClient = evaluateGoogleAccountLink(null, claims);
  assert.equal(newGoogleClient.allowed, true);
  assert.equal(newGoogleClient.action, 'create-client');
});

test('binds ADMIN_PASSCODE strictly to ADMIN_EMAIL and fails closed when ADMIN_EMAIL is missing', async () => {
  // Pure unit checks
  const missingEmail = verifyEnvAdminCredentials(
    'anyone@example.com',
    'SuperSecretPass123!',
    { ADMIN_PASSCODE: 'SuperSecretPass123!' } as unknown as NodeJS.ProcessEnv
  );
  assert.equal(missingEmail.ok, false);
  assert.equal(missingEmail.reason, 'missing-admin-email');

  const wrongEmail = verifyEnvAdminCredentials(
    'attacker@example.com',
    'SuperSecretPass123!',
    {
      ADMIN_EMAIL: 'founder@uwebboxx.com',
      ADMIN_PASSCODE: 'SuperSecretPass123!',
    } as unknown as NodeJS.ProcessEnv
  );
  assert.equal(wrongEmail.ok, false);
  assert.equal(wrongEmail.reason, 'invalid');

  const exactMatch = verifyEnvAdminCredentials(
    'Founder@UWebBoxx.com',
    'SuperSecretPass123!',
    {
      ADMIN_EMAIL: 'founder@uwebboxx.com',
      ADMIN_PASSCODE: 'SuperSecretPass123!',
    } as unknown as NodeJS.ProcessEnv
  );
  assert.equal(exactMatch.ok, true);

  // Route-level check on POST /api/auth/login
  const prevPass = process.env.ADMIN_PASSCODE;
  const prevEmail = process.env.ADMIN_EMAIL;
  try {
    process.env.ADMIN_PASSCODE = 'Phase1APasscode!2026';
    process.env.ADMIN_EMAIL = 'support@uwebboxx.com';

    const arbitraryRes = await postLogin(
      makeRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        ip: '203.0.113.50',
        body: {
          email: 'random-attacker@example.com',
          password: 'Phase1APasscode!2026',
        },
      })
    );
    assert.equal(arbitraryRes.status, 401);

    const validAdminRes = await postLogin(
      makeRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        ip: '203.0.113.51',
        body: {
          email: 'support@uwebboxx.com',
          password: 'Phase1APasscode!2026',
        },
      })
    );
    assert.equal(validAdminRes.status, 200);
    const validAdminJson = await validAdminRes.json();
    assert.equal(validAdminJson.user.role, 'admin');
    assert.equal(validAdminJson.user.email, 'support@uwebboxx.com');

    // Missing ADMIN_EMAIL fails closed even with exact passcode
    delete process.env.ADMIN_EMAIL;
    const failClosedRes = await postLogin(
      makeRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        ip: '203.0.113.52',
        body: {
          email: 'support@uwebboxx.com',
          password: 'Phase1APasscode!2026',
        },
      })
    );
    assert.equal(failClosedRes.status, 401);
  } finally {
    if (prevPass === undefined) delete process.env.ADMIN_PASSCODE;
    else process.env.ADMIN_PASSCODE = prevPass;
    if (prevEmail === undefined) delete process.env.ADMIN_EMAIL;
    else process.env.ADMIN_EMAIL = prevEmail;
  }
});

test('redacts sensitive status fields from unauthenticated /api/auth/status and preserves client & admin login flows', async () => {
  const prevPass = process.env.ADMIN_PASSCODE;
  const prevEmail = process.env.ADMIN_EMAIL;
  delete process.env.ADMIN_PASSCODE;
  delete process.env.ADMIN_EMAIL;

  try {
    // 1. Public status check exposes only needsAdminSetup
    const publicStatusRes = await getAuthStatus(
      makeRequest('http://localhost:3000/api/auth/status')
    );
    assert.equal(publicStatusRes.status, 200);
    const publicStatus = await publicStatusRes.json();
    assert.deepEqual(Object.keys(publicStatus), ['needsAdminSetup']);

    // 2. Existing client registration & login continue to work seamlessly
    const regRes = await postRegister(
      makeRequest('http://localhost:3000/api/auth/register', {
        method: 'POST',
        ip: '203.0.113.60',
        body: {
          name: 'Portal Client',
          email: 'portal-client@example.com',
          phone: '01711000222',
          password: 'ClientPassword123',
        },
      })
    );
    assert.equal(regRes.status, 201);

    const clientLoginRes = await postLogin(
      makeRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        ip: '203.0.113.61',
        body: {
          email: 'portal-client@example.com',
          password: 'ClientPassword123',
        },
      })
    );
    assert.equal(clientLoginRes.status, 200);
    const clientLoginJson = await clientLoginRes.json();
    assert.equal(clientLoginJson.user.role, 'client');

    // Client token still receives minimal status (no server env leakage)
    const clientStatusRes = await getAuthStatus(
      makeRequest('http://localhost:3000/api/auth/status', {
        token: clientLoginJson.token,
      })
    );
    const clientStatus = await clientStatusRes.json();
    assert.deepEqual(Object.keys(clientStatus), ['needsAdminSetup']);

    // 3. First-run admin setup lock prevents concurrent in-process claims
    let releaseFirst!: () => void;
    const firstGate = new Promise<void>((resolve) => {
      releaseFirst = resolve;
    });
    const firstLockPromise = runWithAdminSetupLock(async () => {
      await firstGate;
      return 'claimed';
    });
    const secondLockOutcome = await runWithAdminSetupLock(async () => 'raced');
    assert.equal(secondLockOutcome.locked, true);
    releaseFirst();
    const firstLockOutcome = await firstLockPromise;
    assert.equal(firstLockOutcome.locked, false);

    // 4. First-run admin claim + admin login + full admin status check
    const adminSetupRes = await postAdminSetup(
      makeRequest('http://localhost:3000/api/auth/admin-setup', {
        method: 'POST',
        ip: '203.0.113.62',
        body: {
          name: 'Primary Owner',
          email: 'owner@uwebboxx.com',
          password: 'OwnerStrongPassword!2026',
        },
      })
    );
    assert.equal(adminSetupRes.status, 201);

    // Second admin-setup attempt is rejected with 409
    const secondSetupRes = await postAdminSetup(
      makeRequest('http://localhost:3000/api/auth/admin-setup', {
        method: 'POST',
        ip: '203.0.113.63',
        body: {
          name: 'Second Owner',
          email: 'owner2@uwebboxx.com',
          password: 'OwnerStrongPassword!2026',
        },
      })
    );
    assert.equal(secondSetupRes.status, 409);

    const adminLoginRes = await postLogin(
      makeRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        ip: '203.0.113.64',
        body: {
          email: 'owner@uwebboxx.com',
          password: 'OwnerStrongPassword!2026',
        },
      })
    );
    assert.equal(adminLoginRes.status, 200);
    const adminLoginJson = await adminLoginRes.json();
    assert.equal(adminLoginJson.user.role, 'admin');

    const adminStatusRes = await getAuthStatus(
      makeRequest('http://localhost:3000/api/auth/status', {
        token: adminLoginJson.token,
      })
    );
    const adminStatus = await adminStatusRes.json();
    assert.equal(adminStatus.needsAdminSetup, false);
    assert.ok('storageMode' in adminStatus);
    assert.ok('adminEmailConfigured' in adminStatus);
  } finally {
    if (prevPass === undefined) delete process.env.ADMIN_PASSCODE;
    else process.env.ADMIN_PASSCODE = prevPass;
    if (prevEmail === undefined) delete process.env.ADMIN_EMAIL;
    else process.env.ADMIN_EMAIL = prevEmail;
  }
});
