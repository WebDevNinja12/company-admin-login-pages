import { proxyGet, proxyRequest } from '../_lib';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  return proxyGet('/api/admin/users', searchParams);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  return proxyRequest('POST', '/api/admin/users', { body });
}

export async function PATCH(request: Request) {
  const body = await request.json().catch(() => ({}));
  return proxyRequest('PATCH', '/api/admin/users', { body });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  return proxyRequest('DELETE', '/api/admin/users', { searchParams });
}
