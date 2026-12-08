import { NextRequest, NextResponse } from 'next/server';
import { hasNoSqlOperators } from '@/lib/security';
import {
  extractClientIp,
  getAuthFirewall,
  signSessionToken,
  verifyFirebaseIdToken,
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

  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  if (!projectId) {
    return NextResponse.json(
      { error: 'Firebase project is not configured on this server.' },
      { status: 503 }
    );
  }

  let body: { idToken?: unknown; phone?: unknown };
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
    body.idToken.length > 8192
  ) {
    return NextResponse.json(
      { error: 'Valid Firebase ID token is required.' },
      { status: 400 }
    );
  }

  let claims;
  try {
    claims = await verifyFirebaseIdToken(body.idToken, projectId);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : 'Firebase identity verification failed.',
      },
      { status: 401 }
    );
  }

  const optionalPhone =
    typeof body.phone === 'string' ? body.phone.trim().slice(0, 24) : '';

  let user = await findUserByEmail(claims.email);
  if (user && user.role === 'admin') {
    return NextResponse.json(
      { error: 'Administrator accounts must sign in via /admin-uwebbox.' },
      { status: 403 }
    );
  }

  if (!user) {
    user = await createUserRecord({
      name: claims.name,
      email: claims.email,
      phone: optionalPhone,
      firebaseUid: claims.sub,
      role: 'client',
      provider: 'firebase',
      emailVerified: claims.emailVerified,
    });
  }

  const token = signSessionToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: 'client',
  });

  const needsPhone = !user.phone || user.phone.trim().length < 7;

  return NextResponse.json({
    token,
    needsPhone,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      role: user.role,
    },
  });
}
