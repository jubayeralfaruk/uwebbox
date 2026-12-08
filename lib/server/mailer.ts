import nodemailer from 'nodemailer';
import {
  PRIMARY_SITE_URL,
  PRIMARY_SUPPORT_EMAIL,
  UWEBBOX_LOGO_PATH,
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

function escapeEmailHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildVerificationCodeEmail(params: {
  recipientName?: string;
  heading: string;
  intro: string;
  code: string;
  expiryText: string;
  supportEmail?: string;
}): { text: string; html: string } {
  const name = escapeEmailHtml(params.recipientName?.trim() || 'there');
  const heading = escapeEmailHtml(params.heading);
  const intro = escapeEmailHtml(params.intro);
  const code = escapeEmailHtml(params.code);
  const expiryText = escapeEmailHtml(params.expiryText);
  const supportEmail = escapeEmailHtml(
    params.supportEmail?.trim() || PRIMARY_SUPPORT_EMAIL
  );
  const baseUrl = (process.env.APP_URL?.trim() || PRIMARY_SITE_URL).replace(
    /\/+$/,
    ''
  );
  const logoUrl = escapeEmailHtml(
    baseUrl.startsWith('http://localhost')
      ? `${PRIMARY_SITE_URL}${UWEBBOX_LOGO_PATH}`
      : `${baseUrl}${UWEBBOX_LOGO_PATH}`
  );

  const text = [
    `Hello ${params.recipientName?.trim() || 'there'},`,
    '',
    params.intro,
    '',
    `Verification Code: ${params.code}`,
    `(${params.expiryText})`,
    '',
    'Return to your active UWebBox tab and enter this code to continue.',
    '',
    'If you did not request this, you can safely ignore this email.',
    `Need help? Reply to ${params.supportEmail?.trim() || PRIMARY_SUPPORT_EMAIL}`,
    '— UWebBox Security Team',
  ].join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${heading}</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">Your UWebBox code is ${code}. ${expiryText}.</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f1f5f9;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:540px;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(7,25,45,0.06);">
          <tr>
            <td style="background:linear-gradient(135deg,#07192D 0%,#0C335A 100%);padding:22px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="vertical-align:middle;">
                    <table role="presentation" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="vertical-align:middle;padding-right:10px;">
                          <img src="${logoUrl}" width="32" height="32" alt="UWebBox" style="display:block;border-radius:8px;border:1px solid rgba(255,255,255,0.18);" />
                        </td>
                        <td style="vertical-align:middle;font-size:20px;font-weight:700;letter-spacing:-0.3px;color:#ffffff;">
                          UWebBox<span style="color:#38bdf8;">.</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" style="vertical-align:middle;font-size:11px;font-weight:600;letter-spacing:0.8px;text-transform:uppercase;color:#93c5fd;">
                    Security Verification
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;font-weight:700;color:#07192D;">${heading}</h1>
              <p style="margin:0 0 8px;font-size:15px;line-height:1.6;color:#334155;">Hello ${name},</p>
              <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#475569;">${intro}</p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f8fafc;border:1.5px dashed #cbd5e1;border-radius:12px;">
                <tr>
                  <td align="center" style="padding:22px 16px;">
                    <div style="font-size:11px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:#64748b;margin-bottom:10px;">
                      Verification Code (Double-Click or Tap to Select)
                    </div>
                    <div style="display:inline-block;padding:12px 24px;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:10px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:30px;font-weight:700;letter-spacing:6px;color:#0C335A;user-select:all;-webkit-user-select:all;-moz-user-select:all;">${code}</div>
                    <div style="margin-top:10px;font-size:12px;color:#64748b;">
                      ${expiryText}
                    </div>
                  </td>
                </tr>
              </table>

              <p style="margin:20px 0 0;font-size:13px;line-height:1.6;color:#475569;text-align:center;">
                Return to your active UWebBox page and paste this code to continue.
              </p>

              <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0 18px;" />

              <p style="margin:0;font-size:12px;line-height:1.6;color:#64748b;">
                If you did not request this code, you can safely ignore this message. Never share this code with anyone.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#f8fafc;padding:16px 32px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;text-align:center;">
              Need help? Reply to this email or contact <a href="mailto:${supportEmail}" style="color:#0C335A;text-decoration:none;font-weight:600;">${supportEmail}</a><br />
              <span style="color:#94a3b8;">&copy; ${new Date().getUTCFullYear()} UWebBox &middot; Dhaka &amp; Global</span>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { text, html };
}
