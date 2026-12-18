import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/** Official public site */
const FALLBACK = 'https://hama-enterprise-ng.vercel.app';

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
