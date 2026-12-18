import type { NextRequest } from 'next/server';
import { proxyGet } from '../_lib';

export async function GET(request: NextRequest) {
  return proxyGet(request, '/api/admin/overview');
}
