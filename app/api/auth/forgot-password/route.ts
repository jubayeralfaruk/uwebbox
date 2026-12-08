import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { ForgotPasswordSchema, hasNoSqlOperators } from '@/lib/security';
import { extractClientIp, getAuthFirewall } from '@/lib/server/auth';
import { findUserByEmail, setUserResetToken } from '@/lib/server/mongodb';
import {
  getSupportNotificationRecipient,
  isSmtpConfigured,
  sendTransactionalEmail,
} from '@/lib/server/mailer';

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

  const parsed = ForgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid email address.' },
      { status: 400 }
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  const user = await findUserByEmail(email);

  if (user && user.role === 'client' && isSmtpConfigured()) {
    const rawCode = crypto.randomBytes(12).toString('hex');
    const tokenHash = crypto
      .createHash('sha256')
      .update(rawCode)
      .digest('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    await setUserResetToken(email, tokenHash, expiresAt);

    await sendTransactionalEmail({
      to: user.email,
      replyTo: getSupportNotificationRecipient(),
      subject: 'UWebBox Password Reset Code',
      text: `Hello ${user.name},\n\nUse this password reset code in the UWebBox Client Portal (valid for 30 minutes):\n\n${rawCode}\n\nIf you did not request a reset, you can safely ignore this email.\n\n— UWebBox Support`,
    });
  }

  return NextResponse.json({
    ok: true,
    smtpConfigured: isSmtpConfigured(),
    message:
      'If an account exists for that email, password reset instructions have been sent.',
  });
}
