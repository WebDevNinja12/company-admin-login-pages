import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { LOCKS_COOKIE, readLocks, isModuleLocked } from '@/lib/portal-config';
import { MODULES } from '@/lib/modules';

const secretKey = new TextEncoder().encode(process.env.JWT_SECRET);

export async function GET(request: NextRequest) {
  const token = request.cookies.get('admin_session')?.value;
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { payload } = await jwtVerify(token, secretKey);
    if (payload.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const locks = await readLocks(request.cookies.get(LOCKS_COOKIE)?.value);
    return NextResponse.json({
      email: payload.email || process.env.ADMIN_EMAIL || null,
      role: 'admin',
      locks,
      modules: MODULES.map((m) => ({
        id: m.id,
        title: m.title,
        locked: isModuleLocked(locks, m.id),
      })),
    });
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}
