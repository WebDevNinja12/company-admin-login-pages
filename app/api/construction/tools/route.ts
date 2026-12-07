import { proxyGet, proxyRequest } from '../_lib';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  return proxyGet('/api/admin/tools', searchParams);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  return proxyRequest('POST', '/api/admin/tools', { body });
}

export async function PATCH(request: Request) {
  const body = await request.json().catch(() => ({}));
  return proxyRequest('PATCH', '/api/admin/tools', { body });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  return proxyRequest('DELETE', '/api/admin/tools', { searchParams });
}
