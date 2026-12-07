import { NextResponse } from 'next/server';
import { createHmac } from 'crypto';

/**
 * Redirects the logged-in central admin into the full Hama Construction /admin UI
 * with a short-lived signed token (no service key in the browser URL long-term).
 */
export async function GET() {
  const base = process.env.CONSTRUCTION_API_URL?.replace(/\/$/, '');
  const secret = process.env.ADMIN_SERVICE_KEY;

  if (!base || !secret) {
    return NextResponse.json(
      {
        error:
          'Set CONSTRUCTION_API_URL and ADMIN_SERVICE_KEY on this project, and ADMIN_SERVICE_KEY on Construction',
      },
      { status: 500 }
    );
  }

  const exp = String(Date.now() + 5 * 60 * 1000); // 5 minutes
  const sig = createHmac('sha256', secret).update(exp).digest('hex');
  const url = `${base}/api/admin/central-sso?exp=${encodeURIComponent(exp)}&sig=${encodeURIComponent(sig)}`;

  return NextResponse.redirect(url);
}
