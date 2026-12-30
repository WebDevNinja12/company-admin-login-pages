import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/** Portal staff DB — prefer DATABASE_URL, then common Vercel aliases. */
export function resolveDatabaseUrl(): string | undefined {
  return (
    process.env.DATABASE_URL ||
    process.env.ADMIN_DATABASE_URL ||
    process.env.ADMIN_PRISMA_DATABASE_URL ||
    process.env.ADMIN_POSTGRES_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL
  );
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
