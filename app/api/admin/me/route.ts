import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getRequestSession, isSuper } from '@/lib/auth-session';
import { getGlobalLocks, isLocked } from '@/lib/locks-store';
import { MODULES } from '@/lib/modules';
import { TASKS } from '@/lib/tasks';

export async function GET(request: NextRequest) {
  const session = await getRequestSession(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const locks = await getGlobalLocks();
  const superUser = isSuper(session);

  return NextResponse.json({
    email: session.email,
    name: session.name,
    role: session.role,
    staffId: session.staffId || null,
    mustChangePassword: !!session.mustChangePassword,
    permissions: superUser
      ? Object.fromEntries(TASKS.map((t) => [t.id, 'ACT']))
      : session.permissions,
    maxPaymentApprove: session.maxPaymentApprove ?? null,
    isSuperAdmin: superUser,
    locks,
    modules: MODULES.map((m) => ({
      id: m.id,
      title: m.title,
      locked: isLocked(locks, m.id),
    })),
    tasks: TASKS,
  });
}
