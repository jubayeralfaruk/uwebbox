import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { SendVerificationCodeSchema, hasNoSqlOperators } from '@/lib/security';
import { extractClientIp, getAuthFirewall } from '@/lib/server/auth';
import {
  buildVerificationCodeEmail,
  getSupportNotificationRecipient,
  isSmtpConfigured,
  sendTransactionalEmail,
} from '@/lib/server/mailer';
import {
  findUserByEmail,
  saveEmailVerificationCode,
} from '@/lib/server/mongodb';

export async function POST(req: NextRequest) {
  const fw = getAuthFirewall().check(extractClientIp(req));
  if (!fw.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${fw.retryAfterSec}s.` },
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

  const parsed = SendVerificationCodeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid registration details.' },
      { status: 400 }
    );
  }

  const normalizedEmail = parsed.data.email.trim().toLowerCase();
  const existing = await findUserByEmail(normalizedEmail);
  if (existing) {
    return NextResponse.json(
      { error: 'An account with this email already exists. Please sign in.' },
      { status: 409 }
    );
  }

  if (!isSmtpConfigured()) {
    return NextResponse.json({
      ok: true,
      smtpConfigured: false,
      codeRequired: false,
      message: 'SMTP is not configured on this server; direct registration enabled.',
    });
  }

  const code = String(crypto.randomInt(100000, 999999));
  const codeHash = crypto.createHash('sha256').update(code).digest('hex');
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  await saveEmailVerificationCode(normalizedEmail, codeHash, expiresAt);

  const emailContent = buildVerificationCodeEmail({
    recipientName: parsed.data.name,
    heading: 'Verify Your Email Address',
    intro:
      'Enter this 6-digit verification code on the UWebBox registration page to confirm your email and create your account.',
    code,
    expiryText: 'Valid for 15 minutes',
    supportEmail: getSupportNotificationRecipient(),
  });

  const mailResult = await sendTransactionalEmail({
    to: normalizedEmail,
    replyTo: getSupportNotificationRecipient(),
    subject: `${code} is your UWebBox verification code`,
    text: emailContent.text,
    html: emailContent.html,
  });

  if (!mailResult.sent) {
    return NextResponse.json(
      { error: 'Could not send verification email right now. Please try again.' },
      { status: 502 }
    );
  }

  return NextResponse.json({
    ok: true,
    smtpConfigured: true,
    codeRequired: true,
    message: `Verification code sent to ${normalizedEmail}. Please check your inbox.`,
  });
}
