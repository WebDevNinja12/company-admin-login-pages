import { proxyGet, proxyRequest } from '../_lib';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  return proxyGet('/api/admin/activity', searchParams);
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = undefined;
  }
  return proxyRequest('DELETE', '/api/admin/activity', { searchParams, body });
}
