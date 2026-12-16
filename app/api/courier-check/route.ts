import { NextRequest, NextResponse } from 'next/server';
import {
  DEMO_SAMPLE_NUMBERS,
  demoCourierRiskProvider,
  isPredefinedDemoPhone,
  normalizeBdPhone,
} from '@/lib/courier-risk';
import { CourierCheckSchema } from '@/lib/security';
import { extractClientIp, getApiFirewall, parseSafeJsonBody } from '@/lib/server/auth';

export async function POST(req: NextRequest) {
  const fw = getApiFirewall().check(extractClientIp(req));
  if (!fw.allowed) {
    return NextResponse.json(
      { error: `Rate limit exceeded. Retry in ${fw.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const bodyCheck = await parseSafeJsonBody(req, 8192);
  if (!bodyCheck.ok) {
    return NextResponse.json({ error: bodyCheck.error }, { status: bodyCheck.status });
  }

  const parsed = CourierCheckSchema.safeParse(bodyCheck.data);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          'Please enter one of the predefined fictional sample numbers (e.g. 01711000222).',
      },
      { status: 400 }
    );
  }

  const normalized = normalizeBdPhone(parsed.data.phone);
  if (!normalized) {
    return NextResponse.json(
      {
        error:
          'Invalid sample mobile format. Choose a predefined fictional number such as 01711000222.',
      },
      { status: 400 }
    );
  }

  if (!isPredefinedDemoPhone(normalized)) {
    const allowedList = DEMO_SAMPLE_NUMBERS.map((item) => item.phone).join(', ');
    return NextResponse.json(
      {
        error: `DEMO — FICTIONAL SAMPLE DATA ONLY: Live customer lookups are disabled. Select one of the predefined fictional sample numbers (${allowedList}).`,
      },
      { status: 400 }
    );
  }

  const report = await demoCourierRiskProvider.lookup(normalized);
  return NextResponse.json({
    demoMode: true,
    notice: 'DEMO — FICTIONAL SAMPLE DATA',
    report,
  });
}
