import { NextResponse } from 'next/server';
import { createHmac } from 'crypto';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/** Open full Hama Chat Support staff dashboard via signed SSO */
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
        fix: 'Vercel → company-admin-login-pages → Environment Variables → SUPPORT_API_URL=https://YOUR-support-host (no trailing slash) → Redeploy',
      },
      { status: 500, headers: noCache }
    );
  }

  if (!secret) {
    return NextResponse.json(
      {
        error: 'ADMIN_SERVICE_KEY is not set on the portal',
        fix: 'Set the same ADMIN_SERVICE_KEY on portal and hama-chat-support, then redeploy both.',
      },
      { status: 500, headers: noCache }
    );
  }

  const exp = String(Date.now() + 30 * 60 * 1000);
  const nonce = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const payload = `${exp}.${nonce}`;
  const sig = createHmac('sha256', secret).update(payload).digest('hex');

  // Support app exposes portal SSO at /api/auth/central-sso
  const url = new URL(`${base}/api/auth/central-sso`);
  url.searchParams.set('exp', exp);
  url.searchParams.set('nonce', nonce);
  url.searchParams.set('sig', sig);

  return NextResponse.redirect(url.toString(), {
    status: 302,
    headers: noCache,
  });
}
