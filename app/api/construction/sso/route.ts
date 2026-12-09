import { NextResponse } from 'next/server';
import { createHmac } from 'crypto';

const FALLBACK_CONSTRUCTION_URL = 'https://buildforge-construction.vercel.app';

/**
 * Open the full Hama Construction admin panel via signed SSO.
 */
export async function GET() {
  const base = (process.env.CONSTRUCTION_API_URL || FALLBACK_CONSTRUCTION_URL).replace(
    /\/$/,
    ''
  );
  const secret = process.env.ADMIN_SERVICE_KEY;

  if (!secret) {
    return NextResponse.json(
      {
        error: 'ADMIN_SERVICE_KEY is not set on the portal',
        fix: 'In Vercel → company-admin-login-pages → Settings → Environment Variables, add ADMIN_SERVICE_KEY (same value as on buildforge-construction), then redeploy.',
      },
      { status: 500 }
    );
  }

  const exp = String(Date.now() + 10 * 60 * 1000); // 10 minutes
  const sig = createHmac('sha256', secret).update(exp).digest('hex');
  const url = `${base}/api/admin/central-sso?exp=${encodeURIComponent(exp)}&sig=${encodeURIComponent(sig)}`;

  return NextResponse.redirect(url);
}
