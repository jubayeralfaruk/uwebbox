import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { ResetPasswordSchema, hasNoSqlOperators } from '@/lib/security';
import {
  extractClientIp,
  getAuthFirewall,
  hashPassword,
} from '@/lib/server/auth';
import { resetUserPasswordWithToken } from '@/lib/server/mongodb';

export async function POST(req: NextRequest) {
  const fw = getAuthFirewall().check(extractClientIp(req));
  if (!fw.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Retry in ${fw.retryAfterSec}s.` },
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

  const parsed = ResetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid reset request.' },
      { status: 400 }
    );
  }

  const tokenHash = crypto
    .createHash('sha256')
    .update(parsed.data.token.trim())
    .digest('hex');
  const newPasswordHash = await hashPassword(parsed.data.newPassword);
  const ok = await resetUserPasswordWithToken(
    parsed.data.email,
    tokenHash,
    newPasswordHash
  );

  if (!ok) {
    return NextResponse.json(
      { error: 'Reset code is invalid or expired.' },
      { status: 400 }
    );
  }

  return NextResponse.json({
    ok: true,
    message: 'Password updated! You can now sign in with your new password.',
  });
}
