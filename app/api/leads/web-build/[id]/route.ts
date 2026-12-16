import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticateRequest, extractClientIp, getApiFirewall } from '@/lib/server/auth';
import { updateWebBuildLeadStatus } from '@/lib/server/mongodb';

const PatchSchema = z.object({
  status: z.enum(['New', 'Contacted', 'In Progress', 'Completed']),
});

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
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid status value.' },
      { status: 400 }
    );
  }

  const lead = await updateWebBuildLeadStatus(id, parsed.data.status);
  if (!lead) {
    return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });
  }

  return NextResponse.json({ lead });
}
