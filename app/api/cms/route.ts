import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { CmsContentUpdateSchema, type CmsContent } from '@/lib/cms-content';
import {
  authenticateRequest,
  extractClientIp,
  getApiFirewall,
  parseSafeJsonBody,
} from '@/lib/server/auth';
import { getCmsContent, updateCmsContent } from '@/lib/server/mongodb';

function filterPublicCms(cms: CmsContent): CmsContent {
  return {
    ...cms,
    home: {
      ...cms.home,
      heroTabs: cms.home.heroTabs.filter((t) => t.visible),
      whyPillars: cms.home.whyPillars.filter((p) => p.visible),
    },
    softwareHub: {
      ...cms.softwareHub,
      demos: cms.softwareHub.demos.filter((d) => d.visible),
      capabilities: cms.softwareHub.capabilities.filter((c) => c.visible),
    },
    products: cms.products.filter((p) => p.visible),
    servicePackages: cms.servicePackages.filter((p) => p.visible),
    coreServices: cms.coreServices.filter((s) => s.visible),
    aboutPage: {
      ...cms.aboutPage,
      principles: cms.aboutPage.principles.filter((p) => p.visible),
    },
  };
}

export async function GET(req: NextRequest) {
  const session = authenticateRequest(req);
  const cms = await getCmsContent();
  if (session && session.role === 'admin') {
    return NextResponse.json(
      { cms },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  }
  return NextResponse.json(
    { cms: filterPublicCms(cms) },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
      },
    }
  );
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

  const bodyCheck = await parseSafeJsonBody(req, 262_144);
  if (!bodyCheck.ok) {
    return NextResponse.json(
      { error: bodyCheck.error },
      { status: bodyCheck.status }
    );
  }

  const parsed = CmsContentUpdateSchema.safeParse(bodyCheck.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid CMS payload.' },
      { status: 400 }
    );
  }

  const cms = await updateCmsContent(parsed.data);
  revalidatePath('/', 'layout');
  return NextResponse.json(
    { cms },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
