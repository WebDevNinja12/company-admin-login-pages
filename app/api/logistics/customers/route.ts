import { proxyGet } from '../_lib';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  return proxyGet('/api/admin/customers', searchParams);
}
