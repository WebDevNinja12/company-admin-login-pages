import { NextRequest, NextResponse } from 'next/server';
import { SignJWT, jwtVerify } from 'jose';
import { getPrisma } from './prisma';
import type { PermissionMap, TaskId, TaskLevel } from './tasks';
import { hasTask } from './tasks';

function secretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret && secret.length >= 16) {
    return new TextEncoder().encode(secret);
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set to a strong value (16+ chars) in production');
  }
  console.warn('[auth-session] JWT_SECRET missing — using insecure dev-only secret');
  return new TextEncoder().encode('dev-secret-not-for-production');
}

export type SessionRole = 'super_admin' | 'staff';

export type PortalSession = {
  role: SessionRole;
  email: string;
  name: string;
  staffId?: string;
  permissions: PermissionMap;
  mustChangePassword?: boolean;
  sessionVersion?: number;
  maxPaymentApprove?: number | null;
  jti?: string;
};

export async function createSessionToken(
  session: PortalSession,
  expiresIn = '8h'
): Promise<string> {
  const jti = crypto.randomUUID();
  return new SignJWT({
    role: session.role,
    email: session.email,
    name: session.name,
    staffId: session.staffId,
    permissions: session.permissions,
    mustChangePassword: !!session.mustChangePassword,
    sessionVersion: session.sessionVersion ?? 1,
    maxPaymentApprove: session.maxPaymentApprove ?? null,
    jti,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .setJti(jti)
    .sign(secretKey());
}

export async function readSessionFromToken(
  token: string | undefined | null
): Promise<PortalSession | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    const role = payload.role as string;

    // Legacy: role 'admin' from env login = super admin
    if (role === 'admin' || role === 'super_admin') {
      return {
        role: 'super_admin',
        email: String(payload.email || process.env.ADMIN_EMAIL || ''),
        name: 'Super Admin',
        permissions: {}, // all access via isSuper
        mustChangePassword: false,
        jti: typeof payload.jti === 'string' ? payload.jti : undefined,
      };
    }

    if (role === 'staff') {
      const staffId = String(payload.staffId || '');
      const sessionVersion = Number(payload.sessionVersion || 1);

      // Live check: suspended / version bump logs out
      const db = getPrisma();
      if (db && staffId) {
        const row = await db.staff.findUnique({ where: { id: staffId } });
        if (!row || row.status !== 'ACTIVE') return null;
        if (row.sessionVersion !== sessionVersion) return null;
      }

      return {
        role: 'staff',
        email: String(payload.email || ''),
        name: String(payload.name || ''),
        staffId,
        permissions: (payload.permissions || {}) as PermissionMap,
        mustChangePassword: !!payload.mustChangePassword,
        sessionVersion,
        maxPaymentApprove:
          payload.maxPaymentApprove != null ? Number(payload.maxPaymentApprove) : null,
        jti: typeof payload.jti === 'string' ? payload.jti : undefined,
      };
    }

    return null;
  } catch {
    return null;
  }
}

export async function getRequestSession(
  request: NextRequest
): Promise<PortalSession | null> {
  return readSessionFromToken(request.cookies.get('admin_session')?.value);
}

export function isSuper(session: PortalSession | null): boolean {
  return !!session && session.role === 'super_admin';
}

export function can(
  session: PortalSession | null,
  task: TaskId,
  level: TaskLevel = 'VIEW'
): boolean {
  if (!session) return false;
  if (session.role === 'super_admin') return true;
  return hasTask(session.permissions, task, level);
}

export function forbidden(message = 'You do not have access to this section') {
  return NextResponse.json({ error: message }, { status: 403 });
}

export async function requireSession(
  request: NextRequest
): Promise<{ session: PortalSession } | { error: NextResponse }> {
  const session = await getRequestSession(request);
  if (!session) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }
  if (session.mustChangePassword) {
    return {
      error: NextResponse.json(
        { error: 'Password change required', code: 'MUST_CHANGE_PASSWORD' },
        { status: 403 }
      ),
    };
  }
  return { session };
}

export async function requireSuper(
  request: NextRequest
): Promise<{ session: PortalSession } | { error: NextResponse }> {
  const session = await getRequestSession(request);
  if (!session) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }
  if (!isSuper(session)) {
    return { error: forbidden('You do not have access to this section') };
  }
  return { session };
}

export async function requireTask(
  request: NextRequest,
  task: TaskId,
  level: TaskLevel = 'VIEW'
): Promise<{ session: PortalSession } | { error: NextResponse }> {
  const result = await requireSession(request);
  if ('error' in result) return result;
  if (!can(result.session, task, level)) {
    return { error: forbidden() };
  }
  return result;
}

export function clientMeta(request: NextRequest) {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : request.ip || 'unknown';
  const userAgent = request.headers.get('user-agent') || '';
  return { ip, userAgent };
}
