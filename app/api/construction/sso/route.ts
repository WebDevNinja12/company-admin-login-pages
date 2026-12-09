import { NextResponse } from 'next/server';
import { createHmac } from 'crypto';

/**
 * Opens the full Hama Construction admin (exact UI + all features)
 * by establishing a session on the Construction app.
 */
export async function GET() {
  const base = process.env.CONSTRUCTION_API_URL?.replace(/\/$/, '');
  const secret = process.env.ADMIN_SERVICE_KEY;

  if (!base || !secret) {
    return NextResponse.json(
      {
        error:
          'Set CONSTRUCTION_API_URL and ADMIN_SERVICE_KEY on this project, and ADMIN_SERVICE_KEY on buildforge-construction',
      },
      { status: 500 }
    );
  }

  const exp = String(Date.now() + 5 * 60 * 1000);
  const sig = createHmac('sha256', secret).update(exp).digest('hex');
  const url = `${base}/api/admin/central-sso?exp=${encodeURIComponent(exp)}&sig=${encodeURIComponent(sig)}`;

  return NextResponse.redirect(url);
}
