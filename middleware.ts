import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const secretKey = new TextEncoder().encode(process.env.JWT_SECRET);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get('host') || '';

  const allowedHost = process.env.ALLOWED_ADMIN_HOST;
  if (process.env.NODE_ENV === 'production' && allowedHost && host !== allowedHost) {
    return new NextResponse('403 Forbidden: Unauthorized Host', { status: 403 });
  }

  const allowedIpsEnv = process.env.ALLOWED_ADMIN_IPS?.trim();
  if (process.env.NODE_ENV === 'production' && allowedIpsEnv) {
    const allowedIps = allowedIpsEnv.split(',').map((ip) => ip.trim());
    const forwardedFor = request.headers.get('x-forwarded-for');
    const clientIp = forwardedFor ? forwardedFor.split(',')[0].trim() : '';
    if (!allowedIps.includes(clientIp)) {
      return new NextResponse('403 Forbidden: Unauthorized IP Address', { status: 403 });
    }
  }

  if (pathname === '/api/gate') {
    return NextResponse.next();
  }

  const deviceCookie = request.cookies.get('admin_device_verified')?.value;
  if (!deviceCookie || deviceCookie !== process.env.DEVICE_GATE_SECRET) {
    return new NextResponse('403 Access Denied: Unauthorized Device', { status: 403 });
  }

  const needsAdmin =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/api/construction') ||
    pathname.startsWith('/api/logistics') ||
    pathname.startsWith('/api/finance') ||
    pathname.startsWith('/api/store') ||
    pathname.startsWith('/api/documents') ||
    pathname.startsWith('/api/support') ||
    pathname.startsWith('/api/hr') ||
    pathname.startsWith('/api/gps');

  if (needsAdmin) {
    const sessionToken = request.cookies.get('admin_session')?.value;
    if (!sessionToken) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    try {
      const { payload } = await jwtVerify(sessionToken, secretKey);
      if (payload.role !== 'admin') {
        return NextResponse.redirect(new URL('/', request.url));
      }
    } catch {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
