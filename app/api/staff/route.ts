import { NextRequest, NextResponse } from 'next/server';
import { requireSuper, clientMeta } from '@/lib/auth-session';
import { getPrisma } from '@/lib/prisma';
import { generateTempPassword, hashPassword, isStrongPassword } from '@/lib/password';
import { TASK_IDS, type TaskId, type TaskLevel } from '@/lib/tasks';
import { logStaffActivity } from '@/lib/staff-activity';

function parsePermissions(raw: unknown): { task: TaskId; level: TaskLevel }[] {
  if (!Array.isArray(raw)) return [];
  const out: { task: TaskId; level: TaskLevel }[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const task = String((item as { task?: string }).task || '') as TaskId;
    const level = String((item as { level?: string }).level || 'VIEW').toUpperCase() as TaskLevel;
    if (!TASK_IDS.includes(task)) continue;
    if (level !== 'VIEW' && level !== 'ACT') continue;
    out.push({ task, level });
  }
  return out;
}

export async function GET(request: NextRequest) {
  try {
    const auth = await requireSuper(request);
    if ('error' in auth) return auth.error;

    const db = getPrisma();
    if (!db) {
      return NextResponse.json({
        staff: [],
        warning:
          'DATABASE_URL not set — staff accounts require Postgres (or set ADMIN_DATABASE_URL)',
      });
    }

    const staff = await db.staff.findMany({
      where: { status: { not: 'REMOVED' } },
      include: { permissions: true },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      staff: staff.map((s) => ({
        id: s.id,
        fullName: s.fullName,
        email: s.email,
        phone: s.phone,
        status: s.status,
        mustChangePassword: s.mustChangePassword,
        maxPaymentApprove: s.maxPaymentApprove,
        totpEnabled: s.totpEnabled,
        lastLoginAt: s.lastLoginAt,
        createdAt: s.createdAt,
        permissions: s.permissions.map((p) => ({ task: p.task, level: p.level })),
      })),
    });
  } catch (e) {
    console.error('[api/staff GET]', e);
    return NextResponse.json(
      {
        staff: [],
        warning:
          e instanceof Error
            ? `Staff DB error: ${e.message}`
            : 'Staff DB error — check DATABASE_URL / schema (prisma db push)',
      },
      { status: 200 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireSuper(request);
    if ('error' in auth) return auth.error;
    const { ip, userAgent } = clientMeta(request);

    const db = getPrisma();
    if (!db) {
      return NextResponse.json(
        { error: 'DATABASE_URL is required for staff accounts' },
        { status: 500 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const fullName = String(body.fullName || '').trim();
    const email = String(body.email || '')
      .trim()
      .toLowerCase();
    const phone = body.phone ? String(body.phone).trim() : null;
    const permissions = parsePermissions(body.permissions);
    const maxPaymentApprove =
      body.maxPaymentApprove != null && body.maxPaymentApprove !== ''
        ? Number(body.maxPaymentApprove)
        : null;

    let tempPassword = body.tempPassword ? String(body.tempPassword) : generateTempPassword();
    const strength = isStrongPassword(tempPassword);
    if (!strength.ok) {
      tempPassword = generateTempPassword();
    }

    if (!fullName || !email) {
      return NextResponse.json({ error: 'fullName and email are required' }, { status: 400 });
    }

    if (email === (process.env.ADMIN_EMAIL || '').toLowerCase()) {
      return NextResponse.json({ error: 'Cannot use Super Admin email for staff' }, { status: 400 });
    }

    const exists = await db.staff.findUnique({ where: { email } });
    if (exists && exists.status !== 'REMOVED') {
      return NextResponse.json({ error: 'Email already in use' }, { status: 400 });
    }

    const passwordHash = await hashPassword(tempPassword);

    const staff = await db.staff.create({
      data: {
        fullName,
        email,
        phone,
        passwordHash,
        status: 'ACTIVE',
        mustChangePassword: true,
        maxPaymentApprove: Number.isFinite(maxPaymentApprove as number)
          ? maxPaymentApprove
          : null,
        createdBy: auth.session.email,
        permissions: {
          create: permissions.map((p) => ({ task: p.task, level: p.level })),
        },
      },
      include: { permissions: true },
    });

    await logStaffActivity({
      staffId: null,
      staffName: auth.session.name,
      staffEmail: auth.session.email,
      action: 'STAFF_CREATE',
      entity: 'Staff',
      entityId: staff.id,
      after: { email, fullName, permissions },
      ip,
      userAgent,
    });

    return NextResponse.json({
      ok: true,
      staff: {
        id: staff.id,
        fullName: staff.fullName,
        email: staff.email,
        phone: staff.phone,
        status: staff.status,
        permissions: staff.permissions,
      },
      temporaryPassword: tempPassword,
      note: 'Send this temporary password to the staff member. They must change it on first login.',
    });
  } catch (e) {
    console.error('[api/staff POST]', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Create failed' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const auth = await requireSuper(request);
    if ('error' in auth) return auth.error;
    const { ip, userAgent } = clientMeta(request);

    const db = getPrisma();
    if (!db) {
      return NextResponse.json({ error: 'DATABASE_URL required' }, { status: 500 });
    }

    const body = await request.json().catch(() => ({}));
    const id = String(body.id || '').trim();
    const action = String(body.action || 'UPDATE').toUpperCase();
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });

    const existing = await db.staff.findUnique({
      where: { id },
      include: { permissions: true },
    });
    if (!existing || existing.status === 'REMOVED') {
      return NextResponse.json({ error: 'Staff not found' }, { status: 404 });
    }

    if (action === 'SUSPEND') {
      await db.staff.update({
        where: { id },
        data: { status: 'SUSPENDED', sessionVersion: { increment: 1 } },
      });
      await logStaffActivity({
        staffName: auth.session.name,
        staffEmail: auth.session.email,
        action: 'STAFF_SUSPEND',
        entity: 'Staff',
        entityId: id,
        ip,
        userAgent,
      });
      return NextResponse.json({ ok: true, status: 'SUSPENDED' });
    }

    if (action === 'REACTIVATE') {
      await db.staff.update({
        where: { id },
        data: { status: 'ACTIVE', failedLoginCount: 0, lockedUntil: null },
      });
      await logStaffActivity({
        staffName: auth.session.name,
        staffEmail: auth.session.email,
        action: 'STAFF_REACTIVATE',
        entity: 'Staff',
        entityId: id,
        ip,
        userAgent,
      });
      return NextResponse.json({ ok: true, status: 'ACTIVE' });
    }

    if (action === 'RESET_PASSWORD') {
      const temp = generateTempPassword();
      const passwordHash = await hashPassword(temp);
      await db.staff.update({
        where: { id },
        data: {
          passwordHash,
          mustChangePassword: true,
          sessionVersion: { increment: 1 },
        },
      });
      await logStaffActivity({
        staffName: auth.session.name,
        staffEmail: auth.session.email,
        action: 'STAFF_RESET_PASSWORD',
        entity: 'Staff',
        entityId: id,
        ip,
        userAgent,
      });
      return NextResponse.json({ ok: true, temporaryPassword: temp });
    }

    if (action === 'REMOVE') {
      await db.staff.update({
        where: { id },
        data: { status: 'REMOVED', sessionVersion: { increment: 1 } },
      });
      await logStaffActivity({
        staffName: auth.session.name,
        staffEmail: auth.session.email,
        action: 'STAFF_REMOVE',
        entity: 'Staff',
        entityId: id,
        ip,
        userAgent,
      });
      return NextResponse.json({ ok: true, status: 'REMOVED' });
    }

    const data: Record<string, unknown> = {};
    if (body.fullName != null) data.fullName = String(body.fullName).trim();
    if (body.phone != null) data.phone = String(body.phone).trim() || null;
    if (body.maxPaymentApprove !== undefined) {
      data.maxPaymentApprove =
        body.maxPaymentApprove === null || body.maxPaymentApprove === ''
          ? null
          : Number(body.maxPaymentApprove);
    }

    if (Object.keys(data).length) {
      await db.staff.update({ where: { id }, data });
    }

    if (Array.isArray(body.permissions)) {
      const permissions = parsePermissions(body.permissions);
      await db.staffPermission.deleteMany({ where: { staffId: id } });
      if (permissions.length) {
        await db.staffPermission.createMany({
          data: permissions.map((p) => ({ staffId: id, task: p.task, level: p.level })),
        });
      }
      await db.staff.update({
        where: { id },
        data: { sessionVersion: { increment: 1 } },
      });
    }

    await logStaffActivity({
      staffName: auth.session.name,
      staffEmail: auth.session.email,
      action: 'STAFF_UPDATE',
      entity: 'Staff',
      entityId: id,
      before: {
        fullName: existing.fullName,
        permissions: existing.permissions,
      },
      after: body,
      ip,
      userAgent,
    });

    const updated = await db.staff.findUnique({
      where: { id },
      include: { permissions: true },
    });
    return NextResponse.json({ ok: true, staff: updated });
  } catch (e) {
    console.error('[api/staff PATCH]', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Update failed' },
      { status: 500 }
    );
  }
}
