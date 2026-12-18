import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createHmac, timingSafeEqual } from 'crypto';
import { getGlobalLocks, isLocked } from '@/lib/locks-store';
import { MODULES, type ModuleId } from '@/lib/modules';

export const dynamic = 'force-dynamic';

function safeEqual(a: string, b: string) {
  try {
    const ba = Buffer.from(a);
    const bb = Buffer.from(b);
    if (ba.length !== bb.length) return false;
    return timingSafeEqual(ba, bb);
  } catch {
    return false;
  }
}

/**
 * Product apps call this to see if their site is locked globally.
 * Auth: Authorization: Bearer <ADMIN_SERVICE_KEY>
 *    or  x-admin-service-key: <ADMIN_SERVICE_KEY>
 *
 * Query: ?module=hr|logistics|...
 * When locked, product apps must refuse ALL admin access (including local site admins).
 */
export async function GET(request: NextRequest) {
  const secret = process.env.ADMIN_SERVICE_KEY || '';
  if (!secret) {
    return NextResponse.json({ error: 'ADMIN_SERVICE_KEY not configured on portal' }, { status: 500 });
  }

  const header =
    request.headers.get('x-admin-service-key') ||
    request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ||
    '';

  if (!header || !safeEqual(header, secret)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const locks = await getGlobalLocks();
  const moduleId = (request.nextUrl.searchParams.get('module') || '') as ModuleId;

  if (moduleId && MODULES.some((m) => m.id === moduleId)) {
    const locked = isLocked(locks, moduleId);
    return NextResponse.json({
      module: moduleId,
      locked,
      allLocked: locks.allLocked,
      message: locked
        ? 'This site is locked from the central admin portal. No one may access it, including site admins, until unlocked.'
        : 'open',
    });
  }

  return NextResponse.json({
    allLocked: locks.allLocked,
    modules: Object.fromEntries(
      MODULES.map((m) => [m.id, isLocked(locks, m.id)])
    ),
  });
}
