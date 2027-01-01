import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

/** Public Info Tech site (fallback until custom domain / final Vercel URL) */
const FALLBACK = 'https://hama-info-tech.vercel.app';

/** Open the public Info Tech division website */
export async function GET() {
  const base = (process.env.INFO_TECH_URL || FALLBACK).replace(/\/$/, '');
  return NextResponse.redirect(base, {
    status: 302,
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}
