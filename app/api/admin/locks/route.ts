import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { LOCKS_COOKIE, signLocks, type LocksState } from '@/lib/portal-config';
import { getGlobalLocks, setGlobalLocks, isLocked } from '@/lib/locks-store';
import { MODULES, type ModuleId } from '@/lib/modules';

const secretKey = new TextEncoder().encode(process.env.JWT_SECRET);

async function requireAdmin(request: NextRequest) {
  const token = request.cookies.get('admin_session')?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey);
    if (payload.role !== 'admin') return null;
    return payload;
  } catch {
    return null;
  }
}

function payload(locks: LocksState) {
  return {
    locks,
    modules: MODULES.map((m) => ({
      id: m.id,
      title: m.title,
      locked: isLocked(locks, m.id),
    })),
    note: 'When locked, the site is closed to everyone including that site\'s own admins (products that check lock status).',
  };
}

export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const locks = await getGlobalLocks();
  return NextResponse.json(payload(locks));
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: {
    allLocked?: boolean;
    moduleId?: string;
    locked?: boolean;
    unlockAll?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const current = await getGlobalLocks();
  let next: LocksState = {
    allLocked: current.allLocked,
    modules: { ...current.modules },
  };

  if (body.unlockAll) {
    next = { allLocked: false, modules: {} };
  } else if (typeof body.allLocked === 'boolean') {
    next.allLocked = body.allLocked;
    if (body.allLocked) next.modules = {};
  } else if (body.moduleId && typeof body.locked === 'boolean') {
    const id = body.moduleId as ModuleId;
    if (!MODULES.some((m) => m.id === id)) {
      return NextResponse.json({ error: 'Unknown module' }, { status: 400 });
    }
    if (next.allLocked) {
      next.allLocked = false;
      next.modules = {};
    }
    if (body.locked) next.modules[id] = true;
    else delete next.modules[id];
  } else {
    return NextResponse.json(
      { error: 'Provide allLocked, or moduleId + locked, or unlockAll' },
      { status: 400 }
    );
  }

  const saved = await setGlobalLocks(next);
  const token = await signLocks(saved);
  const res = NextResponse.json({ success: true, ...payload(saved) });
  res.cookies.set(LOCKS_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 400,
  });
  return res;
}
