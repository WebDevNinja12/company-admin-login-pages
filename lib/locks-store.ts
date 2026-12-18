import type { ModuleId } from './modules';
import { MODULES } from './modules';
import type { LocksState } from './portal-config';
import { DEFAULT_LOCKS } from './portal-config';

/**
 * Global locks (shared by all portal instances in the same Node process).
 * Optional Upstash Redis for multi-instance production.
 * When a module is locked, portal SSO is blocked AND product apps that check
 * /api/locks/status will refuse login/SSO for that site's own admins too.
 */

const g = globalThis as unknown as { __hamaPortalLocks?: LocksState };

function memoryGet(): LocksState {
  if (!g.__hamaPortalLocks) {
    g.__hamaPortalLocks = { allLocked: false, modules: {} };
  }
  return g.__hamaPortalLocks;
}

function memorySet(locks: LocksState) {
  g.__hamaPortalLocks = {
    allLocked: !!locks.allLocked,
    modules: { ...(locks.modules || {}) },
  };
}

function clean(locks: LocksState): LocksState {
  const modules: Partial<Record<ModuleId, boolean>> = {};
  for (const m of MODULES) {
    if (locks.modules?.[m.id]) modules[m.id] = true;
  }
  return { allLocked: !!locks.allLocked, modules };
}

async function upstashGet(key: string): Promise<string | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  try {
    const res = await fetch(`${url}/get/${encodeURIComponent(key)}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: string | null };
    return data.result ?? null;
  } catch {
    return null;
  }
}

async function upstashSet(key: string, value: string): Promise<void> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return;
  try {
    await fetch(`${url}/set/${encodeURIComponent(key)}/${encodeURIComponent(value)}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
  } catch {
    /* ignore */
  }
}

const REDIS_KEY = 'hama:portal:module_locks';

export async function getGlobalLocks(): Promise<LocksState> {
  const raw = await upstashGet(REDIS_KEY);
  if (raw) {
    try {
      return clean(JSON.parse(raw) as LocksState);
    } catch {
      /* fall through */
    }
  }
  return clean(memoryGet());
}

export async function setGlobalLocks(locks: LocksState): Promise<LocksState> {
  const next = clean(locks);
  memorySet(next);
  await upstashSet(REDIS_KEY, JSON.stringify(next));
  return next;
}

export function isLocked(locks: LocksState, id: ModuleId): boolean {
  if (locks.allLocked) return true;
  return !!locks.modules[id];
}

export { DEFAULT_LOCKS };
