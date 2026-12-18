import { NextRequest, NextResponse } from 'next/server';
import { requireSuper, requireTask } from '@/lib/auth-session';
import { getPrisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  // Super Admin always; staff only with activity VIEW
  const superAuth = await requireSuper(request);
  let session;
  if ('session' in superAuth) {
    session = superAuth.session;
  } else {
    const taskAuth = await requireTask(request, 'activity', 'VIEW');
    if ('error' in taskAuth) return taskAuth.error;
    session = taskAuth.session;
  }

  const db = getPrisma();
  if (!db) return NextResponse.json({ logs: [], summary: [] });

  const { searchParams } = new URL(request.url);
  const staffId = searchParams.get('staffId');
  const task = searchParams.get('task');
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const limit = Math.min(Number(searchParams.get('limit') || 100), 500);

  const where: Record<string, unknown> = {};
  if (staffId) where.staffId = staffId;
  if (task) where.task = task;
  if (from || to) {
    where.createdAt = {};
    if (from) (where.createdAt as Record<string, Date>).gte = new Date(from);
    if (to) (where.createdAt as Record<string, Date>).lte = new Date(to);
  }

  // Staff with activity task cannot filter other arbitrary sensitive logs beyond view
  if (session.role === 'staff') {
    // still read-only global log as specified for activity task
  }

  const logs = await db.staffActivityLog.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const today = await db.staffActivityLog.groupBy({
    by: ['staffId', 'staffName', 'action'],
    where: { createdAt: { gte: startOfDay }, success: true },
    _count: true,
  });

  return NextResponse.json({ logs, todaySummary: today });
}
