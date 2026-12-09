import { NextRequest, NextResponse } from 'next/server';
import { createHmac } from 'crypto';

/**
 * Bootstrap a Construction admin session on THIS domain (via rewrite proxy),
 * then send the user into /admin — the full original Construction panel.
 */
export async function GET(request: NextRequest) {
  const secret = process.env.ADMIN_SERVICE_KEY;

  if (!secret) {
    return NextResponse.json(
      {
        error:
          'Set ADMIN_SERVICE_KEY on this project (same value as on buildforge-construction)',
      },
      { status: 500 }
    );
  }

  const exp = String(Date.now() + 5 * 60 * 1000);
  const sig = createHmac('sha256', secret).update(exp).digest('hex');

  // Stay on the portal host so the session cookie is set for this domain
  const url = request.nextUrl.clone();
  url.pathname = '/api/admin/central-sso';
  url.search = '';
  url.searchParams.set('exp', exp);
  url.searchParams.set('sig', sig);

  return NextResponse.redirect(url);
}
