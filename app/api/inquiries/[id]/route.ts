import { NextRequest, NextResponse } from 'next/server';
import { InquiryStatusUpdateSchema } from '@/lib/security';
import {
  authenticateRequest,
  extractClientIp,
  getApiFirewall,
  parseSafeJsonBody,
} from '@/lib/server/auth';
import { updateInquiryStatusById } from '@/lib/server/mongodb';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const fw = getApiFirewall().check(extractClientIp(req));
  if (!fw.allowed) {
    return NextResponse.json(
      { error: `Rate limit exceeded. Retry in ${fw.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const session = authenticateRequest(req);
  if (!session || session.role !== 'admin') {
    return NextResponse.json(
      { error: 'Admin authentication required.' },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  if (!id || id.length > 64) {
    return NextResponse.json({ error: 'Invalid inquiry ID.' }, { status: 400 });
  }

  const bodyCheck = await parseSafeJsonBody(req, 8192);
  if (!bodyCheck.ok) {
    return NextResponse.json({ error: bodyCheck.error }, { status: bodyCheck.status });
  }

  const parsed = InquiryStatusUpdateSchema.safeParse(bodyCheck.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid inquiry status.' },
      { status: 400 }
    );
  }

  const inquiry = await updateInquiryStatusById(id, parsed.data.status);
  if (!inquiry) {
    return NextResponse.json({ error: 'Inquiry not found.' }, { status: 404 });
  }

  return NextResponse.json({ inquiry });
}
