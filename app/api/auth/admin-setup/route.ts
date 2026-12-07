import { NextRequest, NextResponse } from 'next/server';
import { AdminSetupSchema, hasNoSqlOperators } from '@/lib/security';
import {
  extractClientIp,
  getAuthFirewall,
  hashPassword,
  isEnvAdminPasscodeConfigured,
  runWithAdminSetupLock,
  signSessionToken,
} from '@/lib/server/auth';
import {
  createUserRecord,
  findUserByEmail,
  hasAnyAdminUser,
} from '@/lib/server/mongodb';

export async function POST(req: NextRequest) {
  const fw = getAuthFirewall().check(extractClientIp(req));
  if (!fw.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${fw.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  if (isEnvAdminPasscodeConfigured()) {
    return NextResponse.json(
      {
        error:
          'Admin access is managed by server environment configuration. Sign in with your configured administrator credentials.',
      },
      { status: 403 }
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

  const parsed = AdminSetupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed.' },
      { status: 400 }
    );
  }

  const lockOutcome = await runWithAdminSetupLock(async () => {
    const adminExistsBeforeHash = await hasAnyAdminUser();
    if (adminExistsBeforeHash) {
      return NextResponse.json(
        { error: 'An admin account has already been claimed. Please sign in.' },
        { status: 409 }
      );
    }

    const existing = await findUserByEmail(parsed.data.email);
    if (existing) {
      return NextResponse.json(
        { error: 'This email is already registered.' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);

    // Re-check immediately before write to minimize the window against concurrent writes
    const adminExistsBeforeWrite = await hasAnyAdminUser();
    if (adminExistsBeforeWrite) {
      return NextResponse.json(
        { error: 'An admin account has already been claimed. Please sign in.' },
        { status: 409 }
      );
    }

    const adminUser = await createUserRecord({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      role: 'admin',
      provider: 'password',
      emailVerified: true,
    });

    const token = signSessionToken({
      sub: adminUser.id,
      email: adminUser.email,
      name: adminUser.name,
      role: 'admin',
    });

    return NextResponse.json(
      {
        token,
        user: {
          id: adminUser.id,
          name: adminUser.name,
          email: adminUser.email,
          role: adminUser.role,
        },
      },
      { status: 201 }
    );
  });

  if (lockOutcome.locked) {
    return NextResponse.json(
      { error: 'Admin setup is currently in progress. Please retry shortly.' },
      { status: 409 }
    );
  }

  return lockOutcome.result;
}
