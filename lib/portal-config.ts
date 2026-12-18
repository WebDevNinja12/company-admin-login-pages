import { SignJWT, jwtVerify } from 'jose';
import type { ModuleId } from './modules';
import { MODULES } from './modules';

const encoder = new TextEncoder();

function secret() {
  return encoder.encode(process.env.JWT_SECRET || 'dev-secret');
}

export type LocksState = {
  /** When true, every module is locked */
  allLocked: boolean;
  /** Per-module lock (true = locked / blocked from portal) */
  modules: Partial<Record<ModuleId, boolean>>;
};

export const DEFAULT_LOCKS: LocksState = {
  allLocked: false,
  modules: {},
};

export const LOCKS_COOKIE = 'portal_module_locks';
export const PASSWORD_COOKIE = 'admin_password_override';

export function isModuleLocked(locks: LocksState, id: ModuleId): boolean {
  if (locks.allLocked) return true;
  return !!locks.modules[id];
}

export async function signLocks(locks: LocksState): Promise<string> {
  return new SignJWT({ ...locks })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('400d')
    .sign(secret());
}

export async function readLocks(token: string | undefined | null): Promise<LocksState> {
  if (!token) return { ...DEFAULT_LOCKS, modules: {} };
  try {
    const { payload } = await jwtVerify(token, secret());
    const allLocked = !!payload.allLocked;
    const modules = (payload.modules && typeof payload.modules === 'object'
      ? (payload.modules as Partial<Record<ModuleId, boolean>>)
      : {}) as Partial<Record<ModuleId, boolean>>;
    // keep only known module ids
    const clean: Partial<Record<ModuleId, boolean>> = {};
    for (const m of MODULES) {
      if (modules[m.id]) clean[m.id] = true;
    }
    return { allLocked, modules: clean };
  } catch {
    return { ...DEFAULT_LOCKS, modules: {} };
  }
}

export async function signPasswordOverride(hash: string): Promise<string> {
  return new SignJWT({ hash })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('400d')
    .sign(secret());
}

export async function readPasswordOverride(
  token: string | undefined | null
): Promise<string | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return typeof payload.hash === 'string' ? payload.hash : null;
  } catch {
    return null;
  }
}
