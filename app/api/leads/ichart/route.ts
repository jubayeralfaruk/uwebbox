import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  authenticateRequest,
  extractClientIp,
  getLeadFirewall,
  parseSafeJsonBody,
  verifyPublicSubmissionGuard,
} from '@/lib/server/auth';
import { createIchartLead, listIchartLeads } from '@/lib/server/mongodb';
import {
  escapeTelegramHtml,
  sendTelegramAdminAlert,
} from '@/lib/server/telegram';

const IchartLeadCreateSchema = z.object({
  clinicName: z.string().trim().min(2, 'Clinic/Hospital name is required.').max(160),
  contactName: z.string().trim().min(2, 'Contact name is required.').max(120),
  phone: z.string().trim().min(6, 'Phone / WhatsApp is required.').max(40),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  cityCountry: z.string().trim().min(2, 'City / Country is required.').max(120),
  trialDuration: z.enum(['7 Days', '1 Month']),
});

export async function GET(req: NextRequest) {
  const session = authenticateRequest(req);
  if (!session || session.role !== 'admin') {
    return NextResponse.json(
      { error: 'Admin authentication required.' },
      { status: 401 }
    );
  }
  const leads = await listIchartLeads();
  return NextResponse.json({ leads });
}

export async function POST(req: NextRequest) {
  const clientIp = extractClientIp(req);
  const fw = getLeadFirewall().check(`ichart:${clientIp}`);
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

  const parsed = IchartLeadCreateSchema.safeParse(bodyCheck.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please check your input.' },
      { status: 400 }
    );
  }

  const lead = await createIchartLead(parsed.data);

  const telegramMsg = [
    '<b>[iChart Trial Request]</b>',
    `<b>Clinic:</b> ${escapeTelegramHtml(lead.clinicName)}`,
    `<b>Contact:</b> ${escapeTelegramHtml(lead.contactName)}`,
    `<b>Phone/WA:</b> ${escapeTelegramHtml(lead.phone)}`,
    `<b>Email:</b> ${escapeTelegramHtml(lead.email)}`,
    `<b>Location:</b> ${escapeTelegramHtml(lead.cityCountry)}`,
    `<b>Duration:</b> ${escapeTelegramHtml(lead.trialDuration)}`,
  ].join('\n');

  await sendTelegramAdminAlert(telegramMsg);

  return NextResponse.json({ lead }, { status: 201 });
}
