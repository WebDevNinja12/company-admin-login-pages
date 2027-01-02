import { NextRequest, NextResponse } from 'next/server';
import { requireSuper, clientMeta } from '@/lib/auth-session';
import { getPrisma } from '@/lib/prisma';
import { logStaffActivity } from '@/lib/staff-activity';
import { SECTOR_SOURCES, sourceBaseUrl } from '@/lib/enterprise-sources';
import { fetchWithTimeout } from '@/lib/fetch-timeout';

export const dynamic = 'force-dynamic';

/**
 * Super Admin: revoke (or reactivate) a person across HR + every configured sector
 * and portal staff account matching email.
 */
export async function POST(request: NextRequest) {
  const auth = await requireSuper(request);
  if ('error' in auth) return auth.error;
  const session = auth.session;

  let body: { email?: string; action?: string; sources?: string[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const email = String(body.email || '')
    .toLowerCase()
    .trim();
  if (!email || !email.includes('@')) {
    return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
  }

  const action = String(body.action || 'REVOKE').toUpperCase();
  if (!['REVOKE', 'REACTIVATE'].includes(action)) {
    return NextResponse.json({ error: 'action must be REVOKE or REACTIVATE' }, { status: 400 });
  }

  const key = process.env.ADMIN_SERVICE_KEY || '';
  if (!key) {
    return NextResponse.json({ error: 'ADMIN_SERVICE_KEY not configured' }, { status: 500 });
  }

  const only = body.sources?.length ? new Set(body.sources) : null;
  const outcomes: { source: string; ok: boolean; detail?: string }[] = [];

  // 1) Portal-local Staff row (Prisma model: Staff)
  const db = getPrisma();
  if (db) {
    try {
      const staff = await db.staff.findFirst({ where: { email } });
      if (staff) {
        if (action === 'REVOKE') {
          await db.staff.update({
            where: { id: staff.id },
            data: { status: 'SUSPENDED', sessionVersion: { increment: 1 } },
          });
        } else {
          await db.staff.update({
            where: { id: staff.id },
            data: { status: 'ACTIVE', failedLoginCount: 0, lockedUntil: null },
          });
        }
        outcomes.push({ source: 'portal', ok: true, detail: staff.id });
      } else {
        outcomes.push({ source: 'portal', ok: true, detail: 'no local staff row' });
      }
    } catch (e) {
      outcomes.push({
        source: 'portal',
        ok: false,
        detail: e instanceof Error ? e.message : 'db error',
      });
    }
  } else {
    outcomes.push({ source: 'portal', ok: true, detail: 'DATABASE_URL not set' });
  }

  // 2) HR + sectors
  for (const src of SECTOR_SOURCES) {
    if (only && !only.has(src.id)) continue;
    const base = sourceBaseUrl(src.envUrl);
    if (!base || !src.revokePath) {
      outcomes.push({
        source: src.id,
        ok: false,
        detail: !base ? `${src.envUrl} not set` : 'no revoke path',
      });
      continue;
    }
    try {
      const res = await fetchWithTimeout(
        `${base}${src.revokePath}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-admin-service-key': key,
          },
          body: JSON.stringify({ email, action }),
        },
        12_000
      );
      const data = await res.json().catch(() => ({}));
      outcomes.push({
        source: src.id,
        ok: res.ok,
        detail: data.message || data.error || res.statusText,
      });
    } catch (e) {
      const aborted =
        e instanceof Error && (e.name === 'AbortError' || /aborted/i.test(e.message));
      outcomes.push({
        source: src.id,
        ok: false,
        detail: aborted ? 'timeout after 12s' : e instanceof Error ? e.message : 'network',
      });
    }
  }

  const { ip, userAgent } = clientMeta(request);
  await logStaffActivity({
    staffId: session.staffId || 'super',
    staffName: session.name,
    staffEmail: session.email,
    action: `ENTERPRISE_${action}`,
    message: `${action} ${email}`,
    after: { outcomes },
    ip,
    userAgent,
    success: outcomes.some((o) => o.ok),
  });

  return NextResponse.json({
    ok: true,
    email,
    action,
    outcomes,
    summary: {
      succeeded: outcomes.filter((o) => o.ok).length,
      failed: outcomes.filter((o) => !o.ok).length,
    },
  });
}
