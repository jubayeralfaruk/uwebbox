import { NextRequest, NextResponse } from 'next/server';
import { ServiceUpdateSchema } from '@/lib/security';
import {
  authenticateRequest,
  extractClientIp,
  getApiFirewall,
  parseSafeJsonBody,
} from '@/lib/server/auth';
import { deleteServiceById, updateServiceById } from '@/lib/server/mongodb';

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
    return NextResponse.json({ error: 'Invalid service ID.' }, { status: 400 });
  }

  const bodyCheck = await parseSafeJsonBody(req, 16_384);
  if (!bodyCheck.ok) {
    return NextResponse.json({ error: bodyCheck.error }, { status: bodyCheck.status });
  }

  const parsed = ServiceUpdateSchema.safeParse(bodyCheck.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid service fields.' },
      { status: 400 }
    );
  }

  const updated = await updateServiceById(id, parsed.data);
  if (!updated) {
    return NextResponse.json({ error: 'Service not found.' }, { status: 404 });
  }

  return NextResponse.json({ service: updated });
}

export async function DELETE(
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
    return NextResponse.json({ error: 'Invalid service ID.' }, { status: 400 });
  }

  const deleted = await deleteServiceById(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Service not found.' }, { status: 404 });
  }

  return NextResponse.json({ deleted: true, id });
}
