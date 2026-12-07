import { NextRequest, NextResponse } from 'next/server';
import { InquiryCreateSchema, hasNoSqlOperators } from '@/lib/security';
import {
  authenticateRequest,
  extractClientIp,
  getApiFirewall,
} from '@/lib/server/auth';
import { createInquiry, listInquiries } from '@/lib/server/mongodb';
import { sendTransactionalEmail } from '@/lib/server/mailer';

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
  const fw = getApiFirewall().check(extractClientIp(req));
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

  const parsed = InquiryCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please check your input.' },
      { status: 400 }
    );
  }

  let emailDispatched = false;
  try {
    const mail = await sendTransactionalEmail({
      to: parsed.data.email,
      subject: `UWebBox received your inquiry — ${parsed.data.serviceInterest}`,
      text: `Hi ${parsed.data.name},\n\nWe received your project brief regarding "${parsed.data.serviceInterest}". Our engineering team will review your requirements and reach out shortly.\n\n— UWebBox`,
    });
    emailDispatched = mail.sent;
  } catch {
    emailDispatched = false;
  }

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
