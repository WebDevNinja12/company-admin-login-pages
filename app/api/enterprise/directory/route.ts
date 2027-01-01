import { NextRequest, NextResponse } from 'next/server';
import { getRequestSession, isSuper } from '@/lib/auth-session';
import { SECTOR_SOURCES, sourceBaseUrl } from '@/lib/enterprise-sources';
import { fetchWithTimeout } from '@/lib/fetch-timeout';

export const dynamic = 'force-dynamic';

async function parseUpstreamBody(res: Response): Promise<{
  data: Record<string, unknown>;
  raw: string;
  isJson: boolean;
}> {
  const raw = await res.text();
  if (!raw || !raw.trim()) {
    return { data: {}, raw: '', isJson: false };
  }
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return { data: { users: parsed }, raw, isJson: true };
    }
    return { data: parsed as Record<string, unknown>, raw, isJson: true };
  } catch {
    return { data: {}, raw, isJson: false };
  }
}

/** Portal contract: users from data.users | data.data | top-level array */
function extractUsers(data: Record<string, unknown>): unknown[] {
  if (Array.isArray(data.users)) return data.users;
  if (Array.isArray(data.data)) return data.data;
  if (Array.isArray(data)) return data as unknown[];
  return [];
}

function normalizeName(u: Record<string, unknown>, email: string): string {
  const direct = String(u.name || u.fullName || u.full_name || '').trim();
  if (direct) return direct;
  const first = String(u.firstName || u.first_name || '').trim();
  const last = String(u.lastName || u.last_name || '').trim();
  const combined = [first, last].filter(Boolean).join(' ').trim();
  if (combined) return combined;
  return String(u.userId || u.username || email);
}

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

    const url = `${base}${src.listPath}`;
    try {
      const res = await fetchWithTimeout(
        url,
        {
          headers: {
            'x-admin-service-key': key,
            Accept: 'application/json',
          },
          cache: 'no-store',
        },
        12_000
      );

      const { data, raw, isJson } = await parseUpstreamBody(res);

      if (!res.ok) {
        let msg =
          (typeof data.error === 'string' && data.error) ||
          res.statusText ||
          'request failed';
        if (res.status === 404) {
          msg = isJson
            ? msg
            : 'endpoint missing (deploy enterprise users route on that app)';
        }
        if (!isJson && raw.trim().startsWith('<')) {
          msg = 'upstream returned HTML (wrong URL or login page)';
        }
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

      if (!isJson) {
        results.push({
          source: src.id,
          label: src.label,
          ok: false,
          status: res.status,
          error:
            raw.trim().startsWith('<')
              ? `${res.status}: upstream returned HTML (check ${src.envUrl})`
              : `${res.status}: empty or non-JSON body`,
          users: [],
        });
        continue;
      }

      const users = extractUsers(data);

      results.push({
        source: src.id,
        label: src.label,
        ok: true,
        status: res.status,
        users,
      });
    } catch (e) {
      const aborted =
        e instanceof Error && (e.name === 'AbortError' || /aborted/i.test(e.message));
      results.push({
        source: src.id,
        label: src.label,
        ok: false,
        error: aborted
          ? 'timeout after 12s'
          : e instanceof Error
            ? e.message
            : 'fetch failed',
        users: [],
      });
    }
  }

  const byKey = new Map<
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
    for (const raw of r.users as Record<string, unknown>[]) {
      const u = raw || {};
      let email = String(u.email || '')
        .toLowerCase()
        .trim();
      const userId = String(u.userId || u.id || u.username || '').trim();
      if (!email && userId) {
        email = `${userId.toLowerCase().replace(/\s+/g, '.')}@${r.source}.local`;
      }
      if (!email) continue;

      const name = normalizeName(u, email);
      const role = String(u.role || u.roleName || '');
      const isActiveFlag =
        u.isActive !== false &&
        u.is_active !== false &&
        u.status !== 'SUSPENDED' &&
        u.status !== 'REMOVED' &&
        u.status !== 'INACTIVE';
      const cur = byKey.get(email) || {
        email,
        name,
        sources: [],
        roles: [],
        active: [],
        division: (u.division as string) || null,
        jobTitle: (u.jobTitle as string) || (u.job_title as string) || null,
      };
      if (!cur.sources.includes(r.source)) cur.sources.push(r.source);
      if (role && !cur.roles.includes(role)) cur.roles.push(role);
      cur.active.push(!!isActiveFlag);
      if (!cur.division && u.division) cur.division = String(u.division);
      if (!cur.jobTitle && (u.jobTitle || u.job_title))
        cur.jobTitle = String(u.jobTitle || u.job_title);
      if (name && (cur.name === email || cur.name.endsWith('.local'))) cur.name = name;
      byKey.set(email, cur);
    }
  }

  const directory = Array.from(byKey.values()).map((row) => ({
    ...row,
    anyActive: row.active.some(Boolean),
    allRevoked: row.active.length > 0 && row.active.every((a) => !a),
  }));

  const sourcesOk = results.filter((r) => r.ok).length;
  const sourcesFailed = results.filter((r) => !r.ok).length;
  const hr = results.find((r) => r.source === 'hr');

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
      hrUserCount: hr?.ok ? hr.users.length : null,
      hrError: hr && !hr.ok ? hr.error : null,
    },
    note:
      hr?.ok && hr.users.length === 0
        ? 'HR connected but returned 0 users — seed the HR database or create staff in the HR app.'
        : 'Staff master data lives in HR and sector apps. Portal only orchestrates access.',
  });
}
