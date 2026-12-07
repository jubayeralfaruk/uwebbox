import { NextRequest, NextResponse } from 'next/server';
import {
  DEMO_SAMPLE_NUMBERS,
  demoCourierRiskProvider,
  isPredefinedDemoPhone,
  normalizeBdPhone,
} from '@/lib/courier-risk';
import { CourierCheckSchema, hasNoSqlOperators } from '@/lib/security';
import { extractClientIp, getApiFirewall } from '@/lib/server/auth';

export async function POST(req: NextRequest) {
  const fw = getApiFirewall().check(extractClientIp(req));
  if (!fw.allowed) {
    return NextResponse.json(
      { error: `Rate limit exceeded. Retry in ${fw.retryAfterSec}s.` },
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

  const parsed = CourierCheckSchema.safeParse(body);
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
