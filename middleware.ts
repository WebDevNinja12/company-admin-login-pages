import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { moduleFromPath } from '@/lib/modules';

const secretKey = new TextEncoder().encode(process.env.JWT_SECRET);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get('host') || '';

  // Public lock status for product apps (auth is inside the route)
  if (pathname.startsWith('/api/locks/status')) {
    return NextResponse.next();
  }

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
    pathname.startsWith('/api/gps') ||
    pathname.startsWith('/api/website') ||
    pathname.startsWith('/api/staff') ||
    pathname.startsWith('/api/admin');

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

    // Module path → settings if locked (edge cannot import server store; route handlers enforce too)
    // Soft hint via cookie still works for UX; global store is source of truth in /api/admin/*
    if (!pathname.startsWith('/dashboard/settings') && !pathname.startsWith('/api/admin')) {
      const mod = moduleFromPath(pathname);
      if (mod) {
        // Defer hard lock to SSO route handlers + product apps; cookie lock for fast UX
        const lockCookie = request.cookies.get('portal_module_locks')?.value;
        if (lockCookie) {
          try {
            const { payload } = await jwtVerify(lockCookie, secretKey);
            const allLocked = !!payload.allLocked;
            const modules = (payload.modules || {}) as Record<string, boolean>;
            if (allLocked || modules[mod]) {
              if (pathname.startsWith('/api/')) {
                return NextResponse.json(
                  {
                    error:
                      'This site is locked. No access for anyone, including site admins, until unlocked in Settings.',
                    module: mod,
                  },
                  { status: 403 }
                );
              }
              const url = new URL('/dashboard/settings', request.url);
              url.searchParams.set('locked', mod);
              return NextResponse.redirect(url);
            }
          } catch {
            /* ignore bad cookie */
          }
        }
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
