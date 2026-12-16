import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { hasNoSqlOperators } from '@/lib/security';
import { SiteSettingsUpdateSchema } from '@/lib/site-settings';
import {
  authenticateRequest,
  extractClientIp,
  getApiFirewall,
} from '@/lib/server/auth';
import { getSiteSettings, updateSiteSettings } from '@/lib/server/mongodb';

function buildCorsHeaders(req: NextRequest): Record<string, string> {
  const origin = (req.headers.get('origin') || '').trim();
  const isDev = process.env.NODE_ENV !== 'production';
  const allowedOrigins = new Set<string>([
    'https://app.uwebbox.com',
    'https://uwebbox.com',
    ...(isDev ? ['http://localhost:3001', 'http://localhost:3000', 'http://localhost:3002'] : []),
  ]);

  const allowOrigin = allowedOrigins.has(origin)
    ? origin
    : isDev && origin.startsWith('http://localhost:')
      ? origin
      : 'https://app.uwebbox.com';

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    Vary: 'Origin',
  };
}

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, {
    status: 204,
    headers: buildCorsHeaders(req),
  });
}

export async function GET(req: NextRequest) {
  const settings = await getSiteSettings();
  return NextResponse.json(
    { settings },
    {
      headers: {
        ...buildCorsHeaders(req),
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    }
  );
}

export async function PATCH(req: NextRequest) {
  const corsHeaders = buildCorsHeaders(req);
  const fw = getApiFirewall().check(extractClientIp(req));
  if (!fw.allowed) {
    return NextResponse.json(
      { error: `Rate limit exceeded. Retry in ${fw.retryAfterSec}s.` },
      { status: 429, headers: corsHeaders }
    );
  }

  const session = authenticateRequest(req);
  if (!session || session.role !== 'admin') {
    return NextResponse.json(
      { error: 'Admin authentication required.' },
      { status: 401, headers: corsHeaders }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400, headers: corsHeaders });
  }

  if (hasNoSqlOperators(body)) {
    return NextResponse.json(
      { error: 'Invalid input payload.' },
      { status: 400, headers: corsHeaders }
    );
  }

  const parsed = SiteSettingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid settings payload.' },
      { status: 400, headers: corsHeaders }
    );
  }

  const settings = await updateSiteSettings(parsed.data);
  revalidatePath('/', 'layout');
  return NextResponse.json(
    { settings },
    {
      headers: {
        ...corsHeaders,
        'Cache-Control': 'no-store',
      },
    }
  );
}
