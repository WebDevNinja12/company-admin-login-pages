import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const jwtSecret = process.env.JWT_SECRET;
// Fail closed: with no JWT_SECRET configured nobody is treated as logged in.
const secretKey = jwtSecret ? new TextEncoder().encode(jwtSecret) : null;

async function isAdminSession(request: NextRequest): Promise<boolean> {
  if (!secretKey) return false;
  const token = request.cookies.get('admin_session')?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, secretKey);
    return payload.role === 'admin';
  } catch {
    return false;
  }
}

// API routes that must work without an admin session (login flow only).
const PUBLIC_API = new Set(['/api/gate', '/api/auth/login', '/api/auth/logout']);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get('host') || '';

  // 1. Block access via default .vercel.app URL if custom domain is configured
  const allowedHost = process.env.ALLOWED_ADMIN_HOST;
  if (process.env.NODE_ENV === 'production' && allowedHost && host !== allowedHost) {
    return new NextResponse('403 Forbidden: Unauthorized Host', { status: 403 });
  }

  // 2. Optional IP Check (only runs if ALLOWED_ADMIN_IPS is populated)
  const allowedIpsEnv = process.env.ALLOWED_ADMIN_IPS?.trim();
  if (process.env.NODE_ENV === 'production' && allowedIpsEnv) {
    const allowedIps = allowedIpsEnv.split(',').map((ip) => ip.trim());
    const forwardedFor = request.headers.get('x-forwarded-for');
    const clientIp = forwardedFor ? forwardedFor.split(',')[0].trim() : '';

    if (!allowedIps.includes(clientIp)) {
      return new NextResponse('403 Forbidden: Unauthorized IP Address', { status: 403 });
    }
  }

  // 3. Allow the device-authorization route itself so you can unlock your browser
  if (pathname === '/api/gate') {
    return NextResponse.next();
  }

  // 4. Verify Device Authorization Cookie (blocks everyone else from even seeing the login page)
  const deviceCookie = request.cookies.get('admin_device_verified')?.value;
  if (!deviceCookie || deviceCookie !== process.env.DEVICE_GATE_SECRET) {
    return new NextResponse('403 Access Denied: Unauthorized Device', { status: 403 });
  }

  // 5. Protect /dashboard pages: valid admin JWT required
  if (pathname.startsWith('/dashboard')) {
    if (!(await isAdminSession(request))) {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  // 6. Protect every API route (Construction / Logistics proxies hold the
  //    shared service key, so they must never be reachable without login)
  if (pathname.startsWith('/api/') && !PUBLIC_API.has(pathname)) {
    if (!(await isAdminSession(request))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
