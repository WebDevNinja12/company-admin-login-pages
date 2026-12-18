import type { NextRequest } from 'next/server';
import { proxyGet } from '../_lib';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  return proxyGet(request, '/api/admin/activity', searchParams);
}
