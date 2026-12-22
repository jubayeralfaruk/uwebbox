import { NextRequest, NextResponse } from 'next/server';
import { InquiryCreateSchema } from '@/lib/security';
import {
  authenticateRequest,
  extractClientIp,
  getLeadFirewall,
  parseSafeJsonBody,
  verifyPublicSubmissionGuard,
} from '@/lib/server/auth';
import {
  createInquiry,
  getSiteSettings,
  listInquiries,
} from '@/lib/server/mongodb';
import {
  getSupportNotificationRecipient,
  sendTransactionalEmail,
} from '@/lib/server/mailer';

export async function GET(req: NextRequest) {
  const session = authenticateRequest(req);
  if (!session || session.role !== 'admin') {
    return NextResponse.json(
      { error: 'Admin authentication required to view inquiries.' },
      { status: 401 }
    );
  }
  const inquiries = await listInquiries();
  return NextResponse.json({ inquiries });
}

export async function POST(req: NextRequest) {
  const clientIp = extractClientIp(req);
  const fw = getLeadFirewall().check(`inquiry:${clientIp}`);
  if (!fw.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Retry in ${fw.retryAfterSec}s.` },
      { status: 429, headers: { 'Retry-After': String(fw.retryAfterSec) } }
    );
  }

  const bodyCheck = await parseSafeJsonBody(req);
  if (!bodyCheck.ok) {
    return NextResponse.json({ error: bodyCheck.error }, { status: bodyCheck.status });
  }

  const guardCheck = await verifyPublicSubmissionGuard(bodyCheck.data, clientIp);
  if (!guardCheck.ok) {
    return NextResponse.json({ error: guardCheck.error }, { status: guardCheck.status });
  }

  const parsed = InquiryCreateSchema.safeParse(bodyCheck.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please check your input.' },
      { status: 400 }
    );
  }

  const settings = await getSiteSettings();
  const supportRecipient = getSupportNotificationRecipient(
    settings.supportEmail
  );

  const [ackMail, supportAlertMail] = await Promise.all([
    sendTransactionalEmail({
      to: parsed.data.email,
      replyTo: supportRecipient,
      subject: `UWebBox received your inquiry — ${parsed.data.serviceInterest}`,
      text: `Hi ${parsed.data.name},\n\nWe received your project brief regarding "${parsed.data.serviceInterest}". Our engineering team will review your requirements and reach out shortly.\n\nIf you need to add details, reply directly to ${supportRecipient}.\n\n— UWebBox`,
    }),
    sendTransactionalEmail({
      to: supportRecipient,
      replyTo: parsed.data.email,
      subject: `[UWebBox Inquiry] ${parsed.data.serviceInterest} — ${parsed.data.name}`,
      text: [
        'New technical brief submitted on UWebBox:',
        `Name: ${parsed.data.name}`,
        `Email: ${parsed.data.email}`,
        `Phone / WhatsApp: ${parsed.data.phone}`,
        `Company: ${parsed.data.company || 'N/A'}`,
        `Interest: ${parsed.data.serviceInterest}`,
        '',
        'Message:',
        parsed.data.message,
      ].join('\n'),
    }),
  ]);

  if (ackMail.mode === 'error' || supportAlertMail.mode === 'error') {
    console.warn('[UWebBox Inquiries] One or more transactional inquiry emails failed to dispatch.');
  }

  const emailDispatched = ackMail.sent;

  const inquiry = await createInquiry({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    company: parsed.data.company,
    serviceInterest: parsed.data.serviceInterest,
    message: parsed.data.message,
    emailDispatched,
  });

  return NextResponse.json({ inquiry }, { status: 201 });
}
