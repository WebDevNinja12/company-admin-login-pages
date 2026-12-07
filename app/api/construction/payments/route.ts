import { proxyGet, proxyRequest } from '../_lib';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  return proxyGet('/api/admin/payments', searchParams);
}

export async function PATCH(request: Request) {
  const body = await request.json().catch(() => ({}));
  return proxyRequest('PATCH', '/api/admin/payments', { body });
}
