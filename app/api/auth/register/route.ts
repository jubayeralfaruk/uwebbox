import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { RegisterSchema, hasNoSqlOperators } from '@/lib/security';
import {
  extractClientIp,
  getAuthFirewall,
  hashPassword,
  signSessionToken,
} from '@/lib/server/auth';
import {
  createUserRecord,
  findUserByEmail,
  verifyAndConsumeEmailCode,
} from '@/lib/server/mongodb';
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

  const parsed = RegisterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Validation failed.' },
      { status: 400 }
    );
  }

  const existing = await findUserByEmail(parsed.data.email);
  if (existing) {
    return NextResponse.json(
      { error: 'An account with this email already exists.' },
      { status: 409 }
    );
  }

  let emailVerified = false;
  const smtpActive = isSmtpConfigured();
  const submittedCode = parsed.data.verificationCode?.trim() || '';

  if (smtpActive || submittedCode) {
    if (!submittedCode) {
      return NextResponse.json(
        {
          error:
            'Please verify your email with the 6-digit code sent to your inbox.',
        },
        { status: 400 }
      );
    }
    const codeHash = crypto
      .createHash('sha256')
      .update(submittedCode)
      .digest('hex');
    const validCode = await verifyAndConsumeEmailCode(
      parsed.data.email,
      codeHash
    );
    if (!validCode) {
      return NextResponse.json(
        { error: 'Invalid or expired verification code. Please request a new one.' },
        { status: 400 }
      );
    }
    emailVerified = true;
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const user = await createUserRecord({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    passwordHash,
    role: 'client',
    provider: 'password',
    emailVerified,
  });

  // Send welcome email if SMTP is configured (note: email verification flow is deferred to Phase 2)
  const mail = await sendTransactionalEmail({
    to: user.email,
    replyTo: getSupportNotificationRecipient(),
    subject: 'Welcome to UWebBox Client Portal',
    text: `Hello ${user.name},\n\nYour UWebBox account has been created securely. You can now track project requests and access our tools.\n\n— UWebBox Engineering Team`,
  });
  const emailSent = mail.sent;
  if (mail.mode === 'error') {
    console.warn('[UWebBox Auth] Welcome email dispatch failed during registration.');
  }

  const token = signSessionToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: 'client',
  });

  return NextResponse.json(
    {
      token,
      emailSent,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        role: user.role,
      },
    },
    { status: 201 }
  );
}
