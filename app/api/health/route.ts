import { NextRequest, NextResponse } from 'next/server';
import { getPrisma, resolveDatabaseUrl } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

/**
 * GET /api/health
 * GET /api/health?db=1 — optional Prisma SELECT 1
 */
export async function GET(req: NextRequest) {
  const checkDb = req.nextUrl.searchParams.get('db') === '1';
  const body: {
    ok: boolean;
    service: string;
    ts: number;
    jwtConfigured: boolean;
    db?: 'ok' | 'error' | 'skipped' | 'unconfigured';
    dbMs?: number;
  } = {
    ok: true,
    service: 'company-admin-portal',
    ts: Date.now(),
    jwtConfigured: Boolean(process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16),
    db: 'skipped',
  };

  if (!checkDb) {
    return NextResponse.json(body, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  if (!resolveDatabaseUrl()) {
    body.db = 'unconfigured';
    return NextResponse.json(body, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  const prisma = getPrisma();
  if (!prisma) {
    body.db = 'unconfigured';
    return NextResponse.json(body, {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  const t0 = Date.now();
  try {
    await prisma.$queryRaw`SELECT 1`;
    body.db = 'ok';
    body.dbMs = Date.now() - t0;
  } catch (e) {
    console.error('[health] db', e instanceof Error ? e.message : e);
    body.ok = false;
    body.db = 'error';
    body.dbMs = Date.now() - t0;
    return NextResponse.json(body, {
      status: 503,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  return NextResponse.json(body, {
    status: 200,
    headers: { 'Cache-Control': 'no-store' },
  });
}
