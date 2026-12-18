import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import { PASSWORD_COOKIE, readPasswordOverride } from '@/lib/portal-config';
import { createSessionToken } from '@/lib/auth-session';
import { getPrisma } from '@/lib/prisma';
import { logStaffActivity } from '@/lib/staff-activity';
import { clientMeta } from '@/lib/auth-session';
import type { PermissionMap, TaskId, TaskLevel } from '@/lib/tasks';

const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.ip || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (!record || now > record.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  if (record.count >= MAX_ATTEMPTS) return true;
  record.count += 1;
  return false;
}

function clearRateLimit(ip: string) {
  loginAttempts.delete(ip);
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const { userAgent } = clientMeta(request);

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Too many login attempts. Please try again in 15 minutes.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const email = String(body.email || '')
      .trim()
      .toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const adminEmail = (process.env.ADMIN_EMAIL || '').toLowerCase();
    const envHash = process.env.ADMIN_PASSWORD_HASH;
    const overrideHash = await readPasswordOverride(
      request.cookies.get(PASSWORD_COOKIE)?.value
    );
    const passwordHash = overrideHash || envHash;

    // 1) Super Admin (env)
    if (adminEmail && passwordHash && email === adminEmail) {
      const passwordMatches = await bcrypt.compare(password, passwordHash);
      if (!passwordMatches) {
        await logStaffActivity({
          staffEmail: email,
          staffName: 'Super Admin',
          action: 'LOGIN_FAILED',
          ip,
          userAgent,
          success: false,
          message: 'Invalid super admin password',
        });
        return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
      }

      clearRateLimit(ip);
      const token = await createSessionToken({
        role: 'super_admin',
        email: adminEmail,
        name: 'Super Admin',
        permissions: {},
        mustChangePassword: false,
      });

      await logStaffActivity({
        staffEmail: adminEmail,
        staffName: 'Super Admin',
        action: 'LOGIN_SUCCESS',
        ip,
        userAgent,
        success: true,
      });

      const response = NextResponse.json({
        success: true,
        role: 'super_admin',
        mustChangePassword: false,
      });
      response.cookies.set('admin_session', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/',
        maxAge: 60 * 20, // 20 min idle-oriented; client can refresh on activity
      });
      return response;
    }

    // 2) Staff (database)
    const db = getPrisma();
    if (!db) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const staff = await db.staff.findUnique({
      where: { email },
      include: { permissions: true },
    });

    if (!staff || staff.status === 'REMOVED') {
      await logStaffActivity({
        staffEmail: email,
        action: 'LOGIN_FAILED',
        ip,
        userAgent,
        success: false,
        message: 'Unknown staff',
      });
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    if (staff.status === 'SUSPENDED') {
      await logStaffActivity({
        staffId: staff.id,
        staffEmail: staff.email,
        staffName: staff.fullName,
        action: 'LOGIN_BLOCKED_SUSPENDED',
        ip,
        userAgent,
        success: false,
      });
      return NextResponse.json({ error: 'Account suspended. Contact Super Admin.' }, { status: 403 });
    }

    if (staff.lockedUntil && staff.lockedUntil > new Date()) {
      return NextResponse.json(
        { error: 'Account locked. Try again after 15 minutes.' },
        { status: 429 }
      );
    }

    const ok = await bcrypt.compare(password, staff.passwordHash);
    if (!ok) {
      const failed = staff.failedLoginCount + 1;
      const lock = failed >= 5;
      await db.staff.update({
        where: { id: staff.id },
        data: {
          failedLoginCount: lock ? 0 : failed,
          lockedUntil: lock ? new Date(Date.now() + 15 * 60 * 1000) : null,
        },
      });
      await logStaffActivity({
        staffId: staff.id,
        staffEmail: staff.email,
        staffName: staff.fullName,
        action: lock ? 'LOGIN_LOCKED' : 'LOGIN_FAILED',
        ip,
        userAgent,
        success: false,
        message: lock ? 'Locked after 5 failures' : `Attempt ${failed}`,
      });
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    clearRateLimit(ip);

    const permissions: PermissionMap = {};
    for (const p of staff.permissions) {
      permissions[p.task as TaskId] = p.level as TaskLevel;
    }

    await db.staff.update({
      where: { id: staff.id },
      data: {
        failedLoginCount: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
        lastLoginIp: ip,
        lastLoginUserAgent: userAgent.slice(0, 400),
      },
    });

    const token = await createSessionToken({
      role: 'staff',
      email: staff.email,
      name: staff.fullName,
      staffId: staff.id,
      permissions,
      mustChangePassword: staff.mustChangePassword,
      sessionVersion: staff.sessionVersion,
      maxPaymentApprove: staff.maxPaymentApprove,
    });

    await logStaffActivity({
      staffId: staff.id,
      staffEmail: staff.email,
      staffName: staff.fullName,
      action: 'LOGIN_SUCCESS',
      ip,
      userAgent,
      success: true,
    });

    const response = NextResponse.json({
      success: true,
      role: 'staff',
      mustChangePassword: staff.mustChangePassword,
      name: staff.fullName,
    });
    response.cookies.set('admin_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 20,
    });
    return response;
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  }
}
