# Company Admin Portal

Secure, isolated admin login and dashboard built with **Next.js 14**, **Tailwind CSS**, and **JWT**.

Clean, production-oriented version ready for Vercel deployment.

## Features

- **Device Gate** – Only browsers unlocked with a secret key can reach the login page
- **JWT Sessions** – HttpOnly, Secure, SameSite=Strict cookies (8h)
- **Host & IP Lockdown** (optional)
- **Security Headers** – CSP, X-Frame-Options, etc.
- **Clean Modern UI** – Dark theme, show/hide password, loading states, responsive dashboard

## Quick Start (Local)

```bash
git clone https://github.com/WebDevNinja12/company-admin-login-pages.git
cd company-admin-login-pages
npm install
cp .env.example .env.local
# Edit .env.local with real secrets
npm run dev
```

Unlock your browser once:

```
http://localhost:3000/api/gate?key=YOUR_DEVICE_GATE_SECRET
```

## Production Deployment on Vercel

### 1. Push / Import the repo
- Go to [vercel.com](https://vercel.com) → New Project → Import this repository

### 2. Set Environment Variables (Critical)
In Vercel Project → Settings → Environment Variables, add:

| Name                  | Example / Notes                                      | Required |
|-----------------------|------------------------------------------------------|----------|
| `DEVICE_GATE_SECRET`  | Long random string (min 32 chars)                    | Yes      |
| `JWT_SECRET`          | Long random string (min 32 chars)                    | Yes      |
| `ADMIN_EMAIL`         | admin@yourdomain.com                                 | Yes*     |
| `ADMIN_PASSWORD`      | Strong password                                      | Yes*     |
| `ALLOWED_ADMIN_HOST`  | admin.yourdomain.com                                 | Recommended |
| `ALLOWED_ADMIN_IPS`   | 203.0.113.10,203.0.113.11 (comma separated) or leave empty | Optional |

\* Replace the hardcoded check with a real database + bcrypt as soon as possible.

### 3. Domain Setup (Recommended)
- Add a custom domain: `admin.yourdomain.com`
- Set `ALLOWED_ADMIN_HOST=admin.yourdomain.com`
- This blocks access via the default `*.vercel.app` URL

### 4. Deploy
Click **Deploy**. After the first successful deploy:

1. Visit `https://admin.yourdomain.com/api/gate?key=YOUR_DEVICE_GATE_SECRET` once to unlock your browser.
2. Then go to the root and log in.

### 5. Public Website Protection
On your **public** website, add this middleware so `/admin` paths return 404:

```ts
// middleware.ts (on the public site)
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

- [ ] Strong unique `DEVICE_GATE_SECRET` and `JWT_SECRET` set in Vercel
- [ ] Custom domain (`admin.yourdomain.com`) configured + `ALLOWED_ADMIN_HOST` set
- [ ] (Optional) Restrict to known IPs with `ALLOWED_ADMIN_IPS`
- [ ] Replace plain-text password check with real DB + bcrypt/argon2
- [ ] Add rate limiting on `/api/auth/login` (e.g. Vercel KV / Upstash or middleware)
- [ ] Enable Vercel Authentication or additional protection if desired
- [ ] Delete leftover junk files from earlier commits (`Untitled-*`, `# 1.md`, etc.)
- [ ] Test full flow: gate → login → dashboard → logout
- [ ] Monitor logs in Vercel dashboard after go-live

## Security Notes

- The current login uses environment variables for credentials (demo style).  
  **Do not leave this in production long-term.** Move to a proper user table + password hashing.
- Device gate cookie lasts 30 days. Re-run the gate URL if you clear cookies or use a new browser.
- Middleware runs on every request (except static assets).

## Project Structure

```
app/
├── page.tsx                 # Login
├── dashboard/page.tsx       # Dashboard
├── api/
│   ├── auth/login/route.ts
│   ├── auth/logout/route.ts
│   └── gate/route.ts
middleware.ts
next.config.mjs              # Security headers
```

## License

Private / internal use.
