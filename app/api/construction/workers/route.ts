import type { NextRequest } from 'next/server';
import { proxyGet, proxyRequest } from '../_lib';

export async function GET(request: NextRequest) {
  return proxyGet(request, '/api/admin/workers');
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  return proxyRequest(request, 'POST', '/api/admin/workers', { body });
}

export async function PATCH(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  return proxyRequest(request, 'PATCH', '/api/admin/workers', { body });
}
