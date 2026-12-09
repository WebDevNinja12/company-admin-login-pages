import { NextResponse } from 'next/server';
import { createHmac } from 'crypto';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const FALLBACK_DOCS_URL = 'https://hama-document-system.vercel.app';

/** Open full Hama Document System via signed SSO */
export async function GET() {
  const base = (process.env.DOCUMENTS_API_URL || FALLBACK_DOCS_URL).replace(/\/$/, '');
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
        fix: 'Set ADMIN_SERVICE_KEY on portal and hama-document-system, then redeploy both.',
      },
      { status: 500, headers: noCache }
    );
  }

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
