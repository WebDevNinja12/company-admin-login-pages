import { NextRequest, NextResponse } from 'next/server';
import { getRequestSession, createSessionToken, clientMeta } from '@/lib/auth-session';
import { getPrisma } from '@/lib/prisma';
import { hashPassword, isStrongPassword, verifyPassword } from '@/lib/password';
import { logStaffActivity } from '@/lib/staff-activity';

export async function POST(request: NextRequest) {
  const session = await getRequestSession(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (session.role !== 'staff' || !session.staffId) {
    return NextResponse.json({ error: 'Only staff change password here' }, { status: 400 });
  }

  const db = getPrisma();
  if (!db) return NextResponse.json({ error: 'Database not configured' }, { status: 500 });

  const body = await request.json().catch(() => ({}));
  const current = String(body.currentPassword || '');
  const next = String(body.newPassword || '');
  const strength = isStrongPassword(next);
  if (!strength.ok) {
    return NextResponse.json({ error: strength.message }, { status: 400 });
  }

  const staff = await db.staff.findUnique({ where: { id: session.staffId } });
  if (!staff || staff.status !== 'ACTIVE') {
    return NextResponse.json({ error: 'Account not active' }, { status: 403 });
  }

  const ok = await verifyPassword(current, staff.passwordHash);
  if (!ok) {
    return NextResponse.json({ error: 'Current password is incorrect' }, { status: 401 });
  }

  const passwordHash = await hashPassword(next);
  await db.staff.update({
    where: { id: staff.id },
    data: { passwordHash, mustChangePassword: false },
  });

  const { ip, userAgent } = clientMeta(request);
  await logStaffActivity({
    staffId: staff.id,
    staffName: staff.fullName,
    staffEmail: staff.email,
    action: 'PASSWORD_CHANGED',
    ip,
    userAgent,
  });

  const token = await createSessionToken({
    role: 'staff',
    email: staff.email,
    name: staff.fullName,
    staffId: staff.id,
    permissions: session.permissions,
    mustChangePassword: false,
    sessionVersion: staff.sessionVersion,
    maxPaymentApprove: staff.maxPaymentApprove,
  });

  const res = NextResponse.json({ ok: true });
  res.cookies.set('admin_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 20,
  });
  return res;
}
