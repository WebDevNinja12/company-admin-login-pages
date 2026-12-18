import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const FALLBACK = 'https://hamaenterprise.name.ng';

/** Open the public main website */
export async function GET() {
  const base = (process.env.MAIN_WEBSITE_URL || FALLBACK).replace(/\/$/, '');
  return NextResponse.redirect(base, {
    status: 302,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}
