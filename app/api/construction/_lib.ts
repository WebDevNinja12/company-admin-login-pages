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
      baseUrl: null,
      headers: null,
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
  const { error, baseUrl, headers } = getConstructionConfig();
  if (error || !baseUrl || !headers) return error!;

  const qs = searchParams?.toString();
  const url = `${baseUrl}${path}${qs ? `?${qs}` : ''}`;

  try {
    const res = await fetch(url, {
      method: 'GET',
      headers,
      cache: 'no-store',
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      return NextResponse.json(
        { error: data.error || 'Construction API error' },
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
