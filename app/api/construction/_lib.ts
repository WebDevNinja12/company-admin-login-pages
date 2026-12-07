import { NextResponse } from 'next/server';

const CONSTRUCTION_API_URL = process.env.CONSTRUCTION_API_URL;
const ADMIN_SERVICE_KEY = process.env.ADMIN_SERVICE_KEY;

export function getConstructionConfig() {
  if (!CONSTRUCTION_API_URL) {
    return {
      error: NextResponse.json(
        { error: 'CONSTRUCTION_API_URL is not configured' },
        { status: 500 }
      ),
      baseUrl: null as string | null,
      headers: null as HeadersInit | null,
    };
  }

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (ADMIN_SERVICE_KEY) {
    headers['x-admin-service-key'] = ADMIN_SERVICE_KEY;
  }

  return {
    error: null,
    baseUrl: CONSTRUCTION_API_URL.replace(/\/$/, ''),
    headers,
  };
}

export async function proxyRequest(
  method: string,
  path: string,
  options?: { searchParams?: URLSearchParams; body?: unknown }
) {
  const { error, baseUrl, headers } = getConstructionConfig();
  if (error || !baseUrl || !headers) return error!;

  const qs = options?.searchParams?.toString();
  const url = `${baseUrl}${path}${qs ? `?${qs}` : ''}`;

  try {
    const res = await fetch(url, {
      method,
      headers,
      cache: 'no-store',
      body:
        options?.body !== undefined && method !== 'GET' && method !== 'HEAD'
          ? JSON.stringify(options.body)
          : undefined,
    });

    const text = await res.text();
    let data: unknown = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { raw: text };
    }

    if (!res.ok) {
      const errMsg =
        typeof data === 'object' && data && 'error' in data
          ? String((data as { error: string }).error)
          : 'Construction API error';
      return NextResponse.json({ error: errMsg, detail: data }, { status: res.status });
    }

    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    console.error('Construction proxy error:', err);
    return NextResponse.json({ error: 'Failed to reach Construction API' }, { status: 502 });
  }
}

export async function proxyGet(path: string, searchParams?: URLSearchParams) {
  return proxyRequest('GET', path, { searchParams });
}
