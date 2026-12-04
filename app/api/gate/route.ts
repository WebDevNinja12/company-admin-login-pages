// app/api/gate/route.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const key = request.nextUrl.searchParams.get('key');

  if (!key || key !== process.env.DEVICE_GATE_SECRET) {
    return new NextResponse('403 Forbidden', { status: 403 });
  }

  const response = NextResponse.redirect(new URL('/', request.url));

  response.cookies.set('admin_device_verified', key, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });

  return response;
}
