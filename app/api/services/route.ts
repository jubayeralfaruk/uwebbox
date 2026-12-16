import { NextRequest, NextResponse } from 'next/server';
import { ServiceCreateSchema, hasNoSqlOperators } from '@/lib/security';
import {
  authenticateRequest,
  extractClientIp,
  getApiFirewall,
} from '@/lib/server/auth';
import { createService, listServices } from '@/lib/server/mongodb';

export async function GET() {
  const services = await listServices();
  return NextResponse.json(
    { services },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    }
  );
}

export async function POST(req: NextRequest) {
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
      { error: 'Admin authentication required to add services.' },
      { status: 401 }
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

  const parsed = ServiceCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid service details.' },
      { status: 400 }
    );
  }

  const created = await createService(parsed.data);
  return NextResponse.json(
    { service: created },
    { status: 201, headers: { 'Cache-Control': 'no-store' } }
  );
}
