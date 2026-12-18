import type { NextRequest } from 'next/server';
import { proxyGet, proxyRequest } from '../_lib';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  return proxyGet(request, '/api/admin/reservations', searchParams);
}

export async function PATCH(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  return proxyRequest(request, 'PATCH', '/api/admin/reservations', { body });
}
