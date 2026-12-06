import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const CONSTRUCTION_API_URL = process.env.CONSTRUCTION_API_URL;
const ADMIN_SERVICE_KEY = process.env.ADMIN_SERVICE_KEY;

/**
 * Portal path (after /api/construction/) -> upstream path on the Construction app.
 * Anything not listed is refused. Password change and data purge are
 * deliberately NOT exposed through the portal.
 */
const ADMIN_ROUTES = new Set([
  'overview',
  'payments',
  'users',
  'clients',
  'tools',
  'workers',
  'reservations',
  'reports',
  'activity',
  'export',
  'site-mode',
  'assets/lifecycle',
  'contracts/terminate',
]);

// Public-site resources that admins manage from the portal.
const SITE_ROUTES = new Set(['assets']);

export function resolveUpstreamPath(segments: string[]): string | null {
  if (!segments.length || segments.length > 3) return null;
  for (const s of segments) {
    if (!s || s === '.' || s === '..' || /[\\/%?#]/.test(s)) return null;
  }
  const two = segments.slice(0, 2).join('/');
  if (ADMIN_ROUTES.has(two) && segments.length === 2) return `/api/admin/${two}`;
  const first = segments[0];
  if (SITE_ROUTES.has(first) && segments.length === 1) return `/api/${first}`;
  // clients/[id] is the only route with a dynamic segment
  if (first === 'clients' && segments.length === 2) {
    return `/api/admin/clients/${encodeURIComponent(segments[1])}`;
  }
  if (ADMIN_ROUTES.has(first) && segments.length === 1) return `/api/admin/${first}`;
  return null;
}

export async function proxyConstruction(request: NextRequest, segments: string[]) {
  if (!CONSTRUCTION_API_URL || !ADMIN_SERVICE_KEY) {
    return NextResponse.json(
      { error: 'CONSTRUCTION_API_URL and ADMIN_SERVICE_KEY must both be configured' },
      { status: 500 }
    );
  }

  const upstreamPath = resolveUpstreamPath(segments);
  if (!upstreamPath) {
    return NextResponse.json({ error: 'Unknown Construction endpoint' }, { status: 404 });
  }

  const method = request.method.toUpperCase();
  if (!['GET', 'POST', 'PATCH', 'DELETE'].includes(method)) {
    return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
  }

  // CSRF defence in depth (the session cookie is also SameSite=Strict)
  if (method !== 'GET') {
    const origin = request.headers.get('origin');
    const host = request.headers.get('host');
    if (origin && host && new URL(origin).host !== host) {
      return NextResponse.json({ error: 'Cross-origin request blocked' }, { status: 403 });
    }
  }

  const url = new URL(
    `${CONSTRUCTION_API_URL.replace(/\/$/, '')}${upstreamPath}${request.nextUrl.search}`
  );

  const headers: Record<string, string> = { 'x-admin-service-key': ADMIN_SERVICE_KEY };
  let body: string | undefined;
  if (method === 'POST' || method === 'PATCH' || (method === 'DELETE' && request.headers.get('content-length') !== '0')) {
    const text = await request.text();
    if (text) {
      body = text;
      headers['Content-Type'] = request.headers.get('content-type') || 'application/json';
    }
  }

  try {
    const res = await fetch(url, {
      method,
      headers,
      body,
      cache: 'no-store',
      signal: AbortSignal.timeout(25_000),
    });

    const out = new Headers();
    const type = res.headers.get('content-type');
    if (type) out.set('content-type', type);
    const disposition = res.headers.get('content-disposition');
    if (disposition) out.set('content-disposition', disposition);
    out.set('cache-control', 'no-store');

    return new NextResponse(await res.arrayBuffer(), { status: res.status, headers: out });
  } catch (err) {
    console.error('Construction proxy error:', err);
    return NextResponse.json({ error: 'Failed to reach Construction API' }, { status: 502 });
  }
}
