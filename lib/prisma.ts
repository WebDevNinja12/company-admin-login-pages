import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/** Portal staff DB — prefer DATABASE_URL, then common Vercel aliases. */
export function resolveDatabaseUrl(): string | undefined {
  const raw =
    process.env.DATABASE_URL ||
    process.env.ADMIN_DATABASE_URL ||
    process.env.ADMIN_PRISMA_DATABASE_URL ||
    process.env.ADMIN_POSTGRES_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL;
  if (!raw) return undefined;
  try {
    const u = new URL(raw);
    if (!u.searchParams.has('connection_limit')) {
      u.searchParams.set('connection_limit', '1');
    }
    const host = u.hostname || '';
    if (host.includes('pooler') && !u.searchParams.has('pgbouncer')) {
      u.searchParams.set('pgbouncer', 'true');
    }
    if (u.searchParams.get('pgbouncer') === 'true' && !u.searchParams.has('statement_cache_size')) {
      u.searchParams.set('statement_cache_size', '0');
    }
    return u.toString();
  } catch {
    return raw;
  }
}

export function getPrisma(): PrismaClient | null {
  const url = resolveDatabaseUrl();
  if (!url) return null;
  // Prisma reads DATABASE_URL from env; mirror alias so Client works
  if (!process.env.DATABASE_URL) {
    process.env.DATABASE_URL = url;
  }
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
      datasources: { db: { url } },
    });
  }
  return globalForPrisma.prisma;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrisma();
    if (!client) {
      throw new Error(
        'DATABASE_URL is not configured (also checked ADMIN_DATABASE_URL / ADMIN_PRISMA_DATABASE_URL)'
      );
    }
    return (client as unknown as Record<string | symbol, unknown>)[prop];
  },
});
