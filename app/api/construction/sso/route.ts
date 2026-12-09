import { NextResponse } from 'next/server';
import { createHmac } from 'crypto';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const FALLBACK_CONSTRUCTION_URL = 'https://buildforge-construction.vercel.app';

/**
 * Open the full Hama Construction admin panel via signed SSO.
 * Must never be cached — each click needs a fresh token.
 */
export async function GET() {
  const base = (process.env.CONSTRUCTION_API_URL || FALLBACK_CONSTRUCTION_URL).replace(
    /\/$/,
    ''
  );
  const secret = process.env.ADMIN_SERVICE_KEY;

  const noCache = {
    'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
    Pragma: 'no-cache',
    Expires: '0',
  };

  if (!secret) {
    return NextResponse.json(
      {
        error: 'ADMIN_SERVICE_KEY is not set on the portal',
        fix: 'Vercel → company-admin-login-pages → Environment Variables → add ADMIN_SERVICE_KEY (same as Construction) → Redeploy',
      },
      { status: 500, headers: noCache }
    );
  }

  // 30 minutes validity + unique nonce so URLs are never reusable from cache
  const exp = String(Date.now() + 30 * 60 * 1000);
  const nonce = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const payload = `${exp}.${nonce}`;
  const sig = createHmac('sha256', secret).update(payload).digest('hex');

  const url = new URL(`${base}/api/admin/central-sso`);
  url.searchParams.set('exp', exp);
  url.searchParams.set('nonce', nonce);
  url.searchParams.set('sig', sig);

  return NextResponse.redirect(url.toString(), {
    status: 302,
    headers: noCache,
  });
}
