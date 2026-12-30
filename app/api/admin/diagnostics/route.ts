import { NextRequest, NextResponse } from 'next/server';
import { getRequestSession, isSuper } from '@/lib/auth-session';
import { SECTOR_SOURCES, sourceBaseUrl } from '@/lib/enterprise-sources';
import { resolveDatabaseUrl } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

/**
 * Super Admin diagnostics — which env vars are set, optional live probes.
 * Never returns secret values.
 */
export async function GET(request: NextRequest) {
  const session = await getRequestSession(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!isSuper(session)) {
    return NextResponse.json({ error: 'Super Admin only' }, { status: 403 });
  }

  const probe = request.nextUrl.searchParams.get('probe') === '1';
  const key = process.env.ADMIN_SERVICE_KEY || '';

  const portal = {
    DEVICE_GATE_SECRET: Boolean(process.env.DEVICE_GATE_SECRET && process.env.DEVICE_GATE_SECRET.length >= 16),
    JWT_SECRET: Boolean(process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16),
    ADMIN_EMAIL: Boolean(process.env.ADMIN_EMAIL),
    ADMIN_PASSWORD_HASH: Boolean(
      process.env.ADMIN_PASSWORD_HASH && process.env.ADMIN_PASSWORD_HASH.startsWith('$2')
    ),
    ADMIN_SERVICE_KEY: Boolean(key && key.length >= 8),
    DATABASE_URL: Boolean(resolveDatabaseUrl()),
    MAIN_WEBSITE_URL: Boolean(process.env.MAIN_WEBSITE_URL),
  };

  const sources = await Promise.all(
    SECTOR_SOURCES.map(async (src) => {
      const base = sourceBaseUrl(src.envUrl);
      const entry: {
        id: string;
        label: string;
        envKey: string;
        urlSet: boolean;
        listPath?: string;
        probe?: { ok: boolean; status?: number; error?: string; count?: number };
      } = {
        id: src.id,
        label: src.label,
        envKey: src.envUrl,
        urlSet: Boolean(base),
        listPath: src.listPath,
      };

      if (probe && base && src.listPath && key) {
        try {
          const res = await fetch(`${base}${src.listPath}`, {
            headers: { 'x-admin-service-key': key, Accept: 'application/json' },
            cache: 'no-store',
            signal: AbortSignal.timeout(8000),
          });
          const text = await res.text();
          let count = 0;
          try {
            const j = JSON.parse(text) as { users?: unknown[] };
            count = Array.isArray(j.users) ? j.users.length : 0;
          } catch {
            /* non-json */
          }
          entry.probe = res.ok
            ? { ok: true, status: res.status, count }
            : {
                ok: false,
                status: res.status,
                error:
                  res.status === 404
                    ? 'endpoint missing — deploy enterprise users route'
                    : res.status === 401
                      ? 'service key rejected — set same ADMIN_SERVICE_KEY on child app'
                      : text.slice(0, 120) || res.statusText,
              };
        } catch (e) {
          entry.probe = {
            ok: false,
            error: e instanceof Error ? e.message : 'fetch failed',
          };
        }
      } else if (probe && !base) {
        entry.probe = { ok: false, error: `${src.envUrl} not set` };
      } else if (probe && !key) {
        entry.probe = { ok: false, error: 'ADMIN_SERVICE_KEY not set on portal' };
      }

      return entry;
    })
  );

  const requiredPortal = [
    'DEVICE_GATE_SECRET',
    'JWT_SECRET',
    'ADMIN_EMAIL',
    'ADMIN_PASSWORD_HASH',
    'ADMIN_SERVICE_KEY',
  ] as const;
  const missingRequired = requiredPortal.filter((k) => !portal[k]);

  return NextResponse.json({
    portal,
    sources,
    missingRequired,
    healthy: missingRequired.length === 0,
    tip: 'Set the same ADMIN_SERVICE_KEY on every child app. HR needs GET /api/enterprise/users.',
  });
}
