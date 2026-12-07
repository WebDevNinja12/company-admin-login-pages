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

export async function proxyGet(path: string, searchParams?: URLSearchParams) {
  return proxyRequest('GET', path, undefined, searchParams);
}

export async function proxyRequest(
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  path: string,
  body?: unknown,
  searchParams?: URLSearchParams
) {
  const { error, baseUrl, headers } = getConstructionConfig();
  if (error || !baseUrl || !headers) return error!;

  const qs = searchParams?.toString();
  const url = `${baseUrl}${path}${qs ? `?${qs}` : ''}`;

  try {
    const res = await fetch(url, {
      method,
      headers,
      cache: 'no-store',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return NextResponse.json(
        { error: (data as { error?: string }).error || 'Construction API error', detail: data },
        { status: res.status }
      );
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error('Construction proxy error:', err);
    return NextResponse.json(
      { error: 'Failed to reach Construction API' },
      { status: 502 }
    );
  }
}
