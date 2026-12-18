import type { NextRequest } from 'next/server';
import { proxyGet, proxyRequest } from '../../_lib';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return proxyGet(request, `/api/admin/clients/${id}`);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  return proxyRequest(request, 'PATCH', `/api/admin/clients/${id}`, { body });
}
