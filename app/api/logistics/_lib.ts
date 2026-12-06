import { NextResponse } from 'next/server';

const LOGISTICS_API_URL = process.env.LOGISTICS_API_URL; // e.g. https://hama-logistics.vercel.app
const ADMIN_SERVICE_KEY = process.env.ADMIN_SERVICE_KEY;

export function getLogisticsConfig() {
  if (!LOGISTICS_API_URL) {
    return {
      error: NextResponse.json(
        { error: 'LOGISTICS_API_URL is not configured' },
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
    baseUrl: LOGISTICS_API_URL.replace(/\/$/, ''),
    headers,
  };
}

export async function proxyGet(path: string, searchParams?: URLSearchParams) {
  const { error, baseUrl, headers } = getLogisticsConfig();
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
        { error: data.error || 'Logistics API error' },
        { status: res.status }
      );
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error('Logistics proxy error:', err);
    return NextResponse.json(
      { error: 'Failed to reach Logistics API' },
      { status: 502 }
    );
  }
}
