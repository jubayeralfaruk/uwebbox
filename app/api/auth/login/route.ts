import { NextRequest, NextResponse } from 'next/server';
import { LoginSchema, hasNoSqlOperators } from '@/lib/security';
import {
  extractClientIp,
  getAuthFirewall,
  signSessionToken,
  verifyEnvAdminCredentials,
  verifyPassword,
} from '@/lib/server/auth';
import { findUserByEmail } from '@/lib/server/mongodb';

export async function POST(req: NextRequest) {
  const fw = getAuthFirewall().check(extractClientIp(req));
  if (!fw.allowed) {
    return NextResponse.json(
      { error: `Too many sign-in attempts. Retry in ${fw.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  let body: unknown;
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

  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid credentials.' },
      { status: 400 }
    );
  }

  const normalizedEmail = parsed.data.email.trim().toLowerCase();

  // Env-based admin login requires BOTH ADMIN_EMAIL and ADMIN_PASSCODE to match.
  // If ADMIN_PASSCODE is set without ADMIN_EMAIL, env-admin login fails closed.
  const envAdminCheck = verifyEnvAdminCredentials(
    normalizedEmail,
    parsed.data.password
  );
  if (envAdminCheck.ok) {
    const token = signSessionToken({
      sub: 'env-admin',
      email: normalizedEmail,
      name: 'UWebBox Admin',
      role: 'admin',
    });
    return NextResponse.json({
      token,
      user: {
        id: 'env-admin',
        name: 'UWebBox Admin',
        email: normalizedEmail,
        role: 'admin',
      },
    });
  }
  if (envAdminCheck.reason === 'missing-admin-email') {
    console.warn(
      '[UWebBox Auth] ADMIN_PASSCODE is set without a valid ADMIN_EMAIL; env-admin login is disabled until ADMIN_EMAIL is configured.'
    );
  }

  const user = await findUserByEmail(normalizedEmail);
  if (!user || !user.passwordHash) {
    return NextResponse.json(
      { error: 'Invalid email or password.' },
      { status: 401 }
    );
  }

  const matches = await verifyPassword(parsed.data.password, user.passwordHash);
  if (!matches) {
    return NextResponse.json(
      { error: 'Invalid email or password.' },
      { status: 401 }
    );
  }

  const token = signSessionToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  return NextResponse.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      role: user.role,
    },
  });
}
