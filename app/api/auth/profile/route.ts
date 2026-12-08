import { NextRequest, NextResponse } from 'next/server';
import { PhoneUpdateSchema, hasNoSqlOperators } from '@/lib/security';
import {
  authenticateRequest,
  extractClientIp,
  getAuthFirewall,
} from '@/lib/server/auth';
import { updateUserPhoneById } from '@/lib/server/mongodb';

export async function PATCH(req: NextRequest) {
  const fw = getAuthFirewall().check(extractClientIp(req));
  if (!fw.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Retry in ${fw.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const session = authenticateRequest(req);
  if (!session) {
    return NextResponse.json(
      { error: 'Authentication required.' },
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

  const parsed = PhoneUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid phone number.' },
      { status: 400 }
    );
  }

  const updated = await updateUserPhoneById(session.sub, parsed.data.phone);
  if (!updated) {
    return NextResponse.json(
      { error: 'User profile not found.' },
      { status: 404 }
    );
  }

  return NextResponse.json({
    user: {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      phone: updated.phone || '',
      role: updated.role,
    },
  });
}
