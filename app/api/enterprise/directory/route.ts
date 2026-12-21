import { NextRequest, NextResponse } from 'next/server';
import { requireSuper, getRequestSession, isSuper } from '@/lib/auth-session';
import { SECTOR_SOURCES, sourceBaseUrl } from '@/lib/enterprise-sources';

export const dynamic = 'force-dynamic';

/**
 * Aggregated staff directory from HR (+ optional sector endpoints).
 * Source of truth is HR / sectors — not portal-local staff only.
 */
export async function GET(request: NextRequest) {
  const session = await getRequestSession(request);
  if (!session) {
    return NextResponse.json(
      { error: 'Unauthorized — sign in as Super Admin' },
      { status: 401 }
    );
  }
  if (!isSuper(session)) {
    return NextResponse.json(
      {
        error:
          'Super Admin only — portal staff accounts cannot open the enterprise directory',
      },
      { status: 403 }
    );
  }

  const key = process.env.ADMIN_SERVICE_KEY || '';
  const results: {
    source: string;
    label: string;
    ok: boolean;
    error?: string;
    status?: number;
    users: unknown[];
  }[] = [];

  for (const src of SECTOR_SOURCES) {
    const base = sourceBaseUrl(src.envUrl);
    if (!base || !src.listPath) {
      results.push({
        source: src.id,
        label: src.label,
        ok: false,
        error: !base ? `${src.envUrl} not set on portal` : 'no list path',
        users: [],
      });
      continue;
    }
    if (!key) {
      results.push({
        source: src.id,
        label: src.label,
        ok: false,
        error: 'ADMIN_SERVICE_KEY not set on portal',
        users: [],
      });
      continue;
    }
    try {
      const res = await fetch(`${base}${src.listPath}`, {
        headers: {
          'x-admin-service-key': key,
          Accept: 'application/json',
        },
        cache: 'no-store',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          (typeof data.error === 'string' && data.error) ||
          res.statusText ||
          'request failed';
        results.push({
          source: src.id,
          label: src.label,
          ok: false,
          status: res.status,
          error: `${res.status}: ${msg}`,
          users: [],
        });
        continue;
      }
      const users = Array.isArray(data.users)
        ? data.users
        : Array.isArray(data)
          ? data
          : [];
      results.push({ source: src.id, label: src.label, ok: true, status: res.status, users });
    } catch (e) {
      results.push({
        source: src.id,
        label: src.label,
        ok: false,
        error: e instanceof Error ? e.message : 'fetch failed',
        users: [],
      });
    }
  }

  const byEmail = new Map<
    string,
    {
      email: string;
      name: string;
      sources: string[];
      roles: string[];
      active: boolean[];
      division?: string | null;
      jobTitle?: string | null;
    }
  >();

  for (const r of results) {
    if (!r.ok) continue;
    for (const u of r.users as Record<string, unknown>[]) {
      const email = String(u.email || '')
        .toLowerCase()
        .trim();
      if (!email) continue;
      const name = String(u.name || u.fullName || u.userId || email);
      const role = String(u.role || u.roleName || '');
      const isActive =
        u.isActive !== false && u.status !== 'SUSPENDED' && u.status !== 'REMOVED';
      const cur = byEmail.get(email) || {
        email,
        name,
        sources: [],
        roles: [],
        active: [],
        division: (u.division as string) || null,
        jobTitle: (u.jobTitle as string) || null,
      };
      if (!cur.sources.includes(r.source)) cur.sources.push(r.source);
      if (role && !cur.roles.includes(role)) cur.roles.push(role);
      cur.active.push(!!isActive);
      if (!cur.division && u.division) cur.division = String(u.division);
      if (!cur.jobTitle && u.jobTitle) cur.jobTitle = String(u.jobTitle);
      if (name && cur.name === email) cur.name = name;
      byEmail.set(email, cur);
    }
  }

  const directory = Array.from(byEmail.values()).map((row) => ({
    ...row,
    anyActive: row.active.some(Boolean),
    allRevoked: row.active.length > 0 && row.active.every((a) => !a),
  }));

  const sourcesOk = results.filter((r) => r.ok).length;
  const sourcesFailed = results.filter((r) => !r.ok).length;

  return NextResponse.json({
    sources: results.map(({ source, label, ok, error, status, users }) => ({
      source,
      label,
      ok,
      error,
      status,
      count: users.length,
    })),
    directory,
    summary: {
      people: directory.length,
      sourcesOk,
      sourcesFailed,
      portalKeyConfigured: Boolean(key && key.length >= 8),
      hrConfigured: Boolean(sourceBaseUrl('HR_API_URL')),
    },
    note: 'Staff master data lives in HR and sector apps. Portal only orchestrates access.',
  });
}
