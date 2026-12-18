import { getPrisma } from './prisma';

export async function logStaffActivity(input: {
  staffId?: string | null;
  staffName?: string | null;
  staffEmail?: string | null;
  action: string;
  task?: string | null;
  entity?: string | null;
  entityId?: string | null;
  before?: unknown;
  after?: unknown;
  ip?: string | null;
  userAgent?: string | null;
  success?: boolean;
  message?: string | null;
}) {
  const db = getPrisma();
  if (!db) return;
  try {
    await db.staffActivityLog.create({
      data: {
        staffId: input.staffId || null,
        staffName: input.staffName || null,
        staffEmail: input.staffEmail || null,
        action: input.action,
        task: input.task || null,
        entity: input.entity || null,
        entityId: input.entityId || null,
        before: input.before != null ? JSON.stringify(input.before) : null,
        after: input.after != null ? JSON.stringify(input.after) : null,
        ip: input.ip || null,
        userAgent: input.userAgent || null,
        success: input.success !== false,
        message: input.message || null,
      },
    });
  } catch (e) {
    console.error('staff activity log failed', e);
  }
}
