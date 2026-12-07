import nodemailer from 'nodemailer';
import {
  PRIMARY_SUPPORT_EMAIL,
  normalizePrimarySupportEmail,
} from '../site-settings';

export interface EmailSendResult {
  sent: boolean;
  mode: 'smtp' | 'unconfigured' | 'error';
  errorCode?: string;
}

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

export function getSupportNotificationRecipient(
  configuredSupportEmail?: string
): string {
  const envRecipient = process.env.SUPPORT_NOTIFICATION_EMAIL?.trim();
  if (envRecipient) return envRecipient;
  return normalizePrimarySupportEmail(
    configuredSupportEmail || PRIMARY_SUPPORT_EMAIL
  );
}

export function getEmailTransportStatus() {
  const port = Number(process.env.SMTP_PORT || '587');
  const resolvedPort = Number.isFinite(port) ? port : 587;
  return {
    configured: isSmtpConfigured(),
    transport: isSmtpConfigured() ? ('smtp' as const) : ('unconfigured' as const),
    port: resolvedPort,
    secure: resolvedPort === 465,
    hasCustomFrom: Boolean(process.env.SMTP_FROM?.trim()),
  };
}

export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
}): Promise<EmailSendResult> {
  if (!isSmtpConfigured()) {
    return { sent: false, mode: 'unconfigured' };
  }

  const port = Number(process.env.SMTP_PORT || '587');
  const resolvedPort = Number.isFinite(port) ? port : 587;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST?.trim(),
    port: resolvedPort,
    secure: resolvedPort === 465,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
    auth: {
      user: process.env.SMTP_USER?.trim(),
      pass: process.env.SMTP_PASS,
    },
  });

  try {
    await transporter.sendMail({
      from:
        process.env.SMTP_FROM?.trim() ||
        `UWebBox <${process.env.SMTP_USER?.trim() || PRIMARY_SUPPORT_EMAIL}>`,
      to: params.to,
      replyTo: params.replyTo,
      subject: params.subject,
      text: params.text,
      ...(params.html ? { html: params.html } : {}),
    });

    return { sent: true, mode: 'smtp' };
  } catch (err) {
    const code =
      err && typeof err === 'object' && 'code' in err
        ? String((err as { code?: unknown }).code || 'SMTP_SEND_ERROR')
        : 'SMTP_SEND_ERROR';
    const message = err instanceof Error ? err.message : 'Unknown SMTP error';
    console.error(`[UWebBox Mailer] Failed to send email (${code}): ${message}`);
    return { sent: false, mode: 'error', errorCode: code };
  }
}
