import { proxyGet, proxyRequest } from '../_lib';

export async function GET() {
  return proxyGet('/api/admin/reservations');
}

export async function PATCH(request: Request) {
  const body = await request.json().catch(() => ({}));
  return proxyRequest('PATCH', '/api/admin/reservations', { body });
}
