# Company Admin Portal

Secure, isolated admin login and dashboard built with **Next.js 14**, **Tailwind CSS**, **JWT**, and **bcrypt**.

Production-oriented and ready for Vercel.

## Features

- Device Gate (secret key required before login page is even visible)
- JWT sessions (HttpOnly + Secure + SameSite=Strict)
- bcrypt password hashing
- Simple rate limiting on login (5 attempts / 15 minutes per IP)
- Optional host + IP lockdown
- Security headers (CSP, X-Frame-Options, etc.)
- Clean modern dark UI

## Quick Start (Local)

```bash
git clone https://github.com/WebDevNinja12/company-admin-login-pages.git
cd company-admin-login-pages
npm install
cp .env.example .env.local
```

Generate a password hash:

```bash
npm run hash-password -- "YourSuperStrongPassword!2026"
```

Paste the output into `.env.local` as `ADMIN_PASSWORD_HASH`, then also set:

```
ADMIN_EMAIL=admin@yourdomain.com
DEVICE_GATE_SECRET=...long random...
JWT_SECRET=...long random...
```

```bash
npm run dev
```

Unlock browser once:
```
http://localhost:3000/api/gate?key=YOUR_DEVICE_GATE_SECRET
```

## Production Deployment on Vercel

1. Import the repository on Vercel.
2. Set these Environment Variables:

| Variable | Required | Notes |
|----------|----------|-------|
| `DEVICE_GATE_SECRET` | Yes | ≥ 32 random characters |
| `JWT_SECRET` | Yes | ≥ 32 random characters |
| `ADMIN_EMAIL` | Yes | Your admin email |
| `ADMIN_PASSWORD_HASH` | Yes | Generated with `npm run hash-password` |
| `ALLOWED_ADMIN_HOST` | Recommended | e.g. `admin.yourdomain.com` |
| `ALLOWED_ADMIN_IPS` | Optional | Comma-separated list |

3. Add custom domain `admin.yourdomain.com` and set `ALLOWED_ADMIN_HOST`.
4. Deploy.
5. Unlock your browser:  
   `https://admin.yourdomain.com/api/gate?key=YOUR_DEVICE_GATE_SECRET`


## Connected apps (Construction)

The portal talks to the Construction app (`buildforge-construction`) through a single secure proxy at `/api/construction/*`.

- Every `/api/*` route (except login, logout and the device gate) requires a valid admin session.
- The proxy only forwards a fixed allowlist of admin endpoints (clients, payments, reservations, services, tools, workers, reports, activity, site mode, contract termination, asset lifecycle, export). Password change and data purge are intentionally not exposed.
- Set the same `ADMIN_SERVICE_KEY` on both apps, plus `CONSTRUCTION_API_URL` here. On the Construction app also set `ADMIN_EMAIL` (the real admin account actions are logged under).

## Rate Limiting

Current implementation uses an in-memory store (works well for low-to-medium traffic on a single region).

For multi-region or higher traffic, replace it with **Upstash Redis** (`@upstash/ratelimit` + `@upstash/redis`). The code is structured so the swap is straightforward.

## Public Website Protection

On your public site, return 404 for any `/admin` path:

```ts
// middleware.ts (public site)
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/admin')) {
    return new NextResponse(null, { status: 404 });
  }
  return NextResponse.next();
}
```

## Production Checklist

- [x] Junk files removed
- [x] bcrypt password hashing
- [x] Rate limiting on login
- [ ] Set strong secrets in Vercel
- [ ] Custom domain + `ALLOWED_ADMIN_HOST`
- [ ] Test full flow after deploy (Gate → Login → Dashboard → Logout)
- [ ] Check Vercel logs after first real traffic
- [ ] (Optional) Upgrade rate limiting to Upstash for multi-instance

## Security Notes

- Never store the plain password. Always use `ADMIN_PASSWORD_HASH`.
- Rotate `JWT_SECRET` and `DEVICE_GATE_SECRET` periodically.
- Device gate cookie lasts 30 days.

## License

Private / internal use.
