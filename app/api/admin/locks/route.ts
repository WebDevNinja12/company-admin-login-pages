import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import {
  LOCKS_COOKIE,
  readLocks,
  signLocks,
  type LocksState,
} from '@/lib/portal-config';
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

export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const locks = await readLocks(request.cookies.get(LOCKS_COOKIE)?.value);
  return NextResponse.json({
    locks,
    modules: MODULES.map((m) => ({
      id: m.id,
      title: m.title,
      locked: locks.allLocked || !!locks.modules[m.id],
    })),
  });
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

  const current = await readLocks(request.cookies.get(LOCKS_COOKIE)?.value);
  let next: LocksState = {
    allLocked: current.allLocked,
    modules: { ...current.modules },
  };

  if (body.unlockAll) {
    next = { allLocked: false, modules: {} };
  } else if (typeof body.allLocked === 'boolean') {
    next.allLocked = body.allLocked;
    if (body.allLocked) {
      // clear individual flags when global lock is on
      next.modules = {};
    }
  } else if (body.moduleId && typeof body.locked === 'boolean') {
    const id = body.moduleId as ModuleId;
    if (!MODULES.some((m) => m.id === id)) {
      return NextResponse.json({ error: 'Unknown module' }, { status: 400 });
    }
    // turning on a single module while allLocked: turn off global and lock only that one? 
    // Better: when toggling a module, clear allLocked so per-module control works
    if (next.allLocked) {
      next.allLocked = false;
      // start from all unlocked except this one if locking
      next.modules = {};
    }
    if (body.locked) next.modules[id] = true;
    else delete next.modules[id];
  } else {
    return NextResponse.json({ error: 'Provide allLocked, or moduleId + locked, or unlockAll' }, { status: 400 });
  }

  const token = await signLocks(next);
  const res = NextResponse.json({
    success: true,
    locks: next,
    modules: MODULES.map((m) => ({
      id: m.id,
      title: m.title,
      locked: next.allLocked || !!next.modules[m.id],
    })),
  });
  res.cookies.set(LOCKS_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 400,
  });
  return res;
}
