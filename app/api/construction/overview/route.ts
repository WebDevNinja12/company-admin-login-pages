import { proxyGet } from '../_lib';

export async function GET() {
  return proxyGet('/api/admin/overview');
}
