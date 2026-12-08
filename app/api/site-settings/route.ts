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

export async function GET() {
  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: NextRequest) {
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

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  if (hasNoSqlOperators(body)) {
    return NextResponse.json(
      { error: 'Invalid input payload.' },
      { status: 400 }
    );
  }

  const parsed = SiteSettingsUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid settings payload.' },
      { status: 400 }
    );
  }

  const settings = await updateSiteSettings(parsed.data);
  revalidatePath('/', 'layout');
  return NextResponse.json({ settings });
}
