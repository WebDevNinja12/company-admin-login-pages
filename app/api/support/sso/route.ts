import { NextResponse } from 'next/server';
import { createHmac } from 'crypto';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/**
 * Open Hama Chat Support staff dashboard via signed SSO.
 * SUPPORT_API_URL must be the API host (returns JSON { service: "Hama Enterprise Ng Chat API" }),
 * NOT the Vercel frontend URL.
 */
export async function GET() {
  const base = (process.env.SUPPORT_API_URL || '').replace(/\/$/, '');
  const secret = process.env.ADMIN_SERVICE_KEY;

  const noCache = {
    'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
    Pragma: 'no-cache',
    Expires: '0',
  };

  if (!base) {
    return NextResponse.json(
      {
        error: 'SUPPORT_API_URL is not set on the portal',
        fix: [
          '1. Open the Support API root URL in a browser (should show service: Hama Enterprise Ng Chat API).',
          '2. Vercel → company-admin-login-pages → Environment Variables',
          '3. SUPPORT_API_URL = that API base (https://... no path, no trailing slash)',
          '4. Do NOT use the frontend Vercel URL (hama-chat-support-frontend-...).',
          '5. Redeploy portal.',
        ].join(' '),
      },
      { status: 500, headers: noCache }
    );
  }

  if (/frontend/i.test(base) || base.includes('hama-chat-support-frontend')) {
    return NextResponse.json(
      {
        error: 'SUPPORT_API_URL points at the frontend, not the API',
        fix: 'Set SUPPORT_API_URL to the API host (JSON root), not the Vercel UI site. FRONTEND_URL belongs only on the API server.',
        current: base,
      },
      { status: 500, headers: noCache }
    );
  }

  if (!secret) {
    return NextResponse.json(
      {
        error: 'ADMIN_SERVICE_KEY is not set on the portal',
        fix: 'Set the same ADMIN_SERVICE_KEY on portal and Support API, then redeploy both.',
      },
      { status: 500, headers: noCache }
    );
  }

  const exp = String(Date.now() + 30 * 60 * 1000);
  const nonce = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const payload = `${exp}.${nonce}`;
  const sig = createHmac('sha256', secret).update(payload).digest('hex');

  const url = new URL(`${base}/api/auth/central-sso`);
  url.searchParams.set('exp', exp);
  url.searchParams.set('nonce', nonce);
  url.searchParams.set('sig', sig);

  return NextResponse.redirect(url.toString(), {
    status: 302,
    headers: noCache,
  });
}
