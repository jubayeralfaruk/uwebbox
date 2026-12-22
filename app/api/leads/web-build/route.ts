import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  authenticateRequest,
  extractClientIp,
  getLeadFirewall,
  parseSafeJsonBody,
  verifyPublicSubmissionGuard,
} from '@/lib/server/auth';
import { createWebBuildLead, listWebBuildLeads } from '@/lib/server/mongodb';
import {
  escapeTelegramHtml,
  sendTelegramAdminAlert,
} from '@/lib/server/telegram';

const WebBuildLeadCreateSchema = z.object({
  name: z.string().trim().min(2, 'Your name is required.').max(120),
  businessName: z.string().trim().min(2, 'Business name is required.').max(160),
  websiteType: z.enum([
    'Landing Page',
    'Full E-Commerce Store',
    'Custom Web App',
  ]),
  phone: z.string().trim().min(6, 'Phone / WhatsApp is required.').max(40),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  brief: z.string().trim().min(5, 'Please include a short project brief.').max(2000),
});

export async function GET(req: NextRequest) {
  const session = authenticateRequest(req);
  if (!session || session.role !== 'admin') {
    return NextResponse.json(
      { error: 'Admin authentication required.' },
      { status: 401 }
    );
  }
  const leads = await listWebBuildLeads();
  return NextResponse.json({ leads });
}

export async function POST(req: NextRequest) {
  const clientIp = extractClientIp(req);
  const fw = getLeadFirewall().check(`web-build:${clientIp}`);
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

  const parsed = WebBuildLeadCreateSchema.safeParse(bodyCheck.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please check your input.' },
      { status: 400 }
    );
  }

  const lead = await createWebBuildLead(parsed.data);

  const telegramMsg = [
    '<b>[Website Build Request]</b>',
    `<b>Name:</b> ${escapeTelegramHtml(lead.name)}`,
    `<b>Business:</b> ${escapeTelegramHtml(lead.businessName)}`,
    `<b>Type:</b> ${escapeTelegramHtml(lead.websiteType)}`,
    `<b>Phone/WA:</b> ${escapeTelegramHtml(lead.phone)}`,
    `<b>Email:</b> ${escapeTelegramHtml(lead.email)}`,
    `<b>Brief:</b> ${escapeTelegramHtml(lead.brief.slice(0, 400))}`,
  ].join('\n');

  await sendTelegramAdminAlert(telegramMsg);

  return NextResponse.json({ lead }, { status: 201 });
}
