# Company Admin Portal

Secure, isolated admin login and dashboard built with **Next.js 14**, **Tailwind CSS**, and **JWT**.

This is a cleaned-up and polished version of the original repository. It features a modern dark UI, device-gate protection, host/IP restrictions, and a clean dashboard.

## Features

- **Device Gate** – Only browsers that have unlocked with a secret key can even see the login page
- **JWT Sessions** – HttpOnly, secure cookies with 8-hour expiry
- **Host & IP Lockdown** (optional) – Restrict to a custom domain and/or specific IPs in production
- **Clean UI/UX** – Modern dark theme, show/hide password, loading states, responsive cards
- **Protected Dashboard** – Middleware enforces admin role

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local
# Edit .env.local with your secrets

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Unlock your browser (required once)

Visit:

```
http://localhost:3000/api/gate?key=YOUR_DEVICE_GATE_SECRET
```

This sets a 30-day cookie. Without it every request returns 403.

### Default credentials

Set in `.env.local`:

- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

## Project Structure

```
app/
├── page.tsx                 # Login page (clean UI)
├── dashboard/page.tsx       # Admin dashboard
├── api/
│   ├── auth/
│   │   ├── login/route.ts
│   │   └── logout/route.ts
│   └── gate/route.ts        # Device unlock endpoint
middleware.ts                # Security middleware
```

## Production Notes

1. Replace the hardcoded email/password check in `app/api/auth/login/route.ts` with a real database + bcrypt lookup.
2. Set strong values for `DEVICE_GATE_SECRET` and `JWT_SECRET`.
3. Optionally set `ALLOWED_ADMIN_HOST` (e.g. `admin.yourdomain.com`) and `ALLOWED_ADMIN_IPS`.
4. Deploy to Vercel or any Node host. Add the environment variables in the dashboard.

## Public Website Integration

If you have a separate public site, use a middleware like this on the public project to hide `/admin` paths:

```ts
// PUBLIC WEBSITE: middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/admin')) {
    return new NextResponse(null, { status: 404 });
  }
  return NextResponse.next();
}
```

Point all admin traffic to this dedicated admin project (or subdomain).

## License

Private / internal use.
