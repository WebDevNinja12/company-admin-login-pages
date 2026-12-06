'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

export type ApiResult<T = any> = { ok: boolean; status: number; data: T; error: string };

/** Call the portal's Construction proxy. Never throws. */
export async function callApi<T = any>(
  path: string,
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE' = 'GET',
  body?: unknown
): Promise<ApiResult<T>> {
  try {
    const res = await fetch(`/api/construction/${path}`, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      window.location.href = '/';
    }
    const error = res.ok ? '' : String((data as any)?.error || (data as any)?.detail || `Request failed (${res.status})`);
    return { ok: res.ok, status: res.status, data: data as T, error };
  } catch {
    return { ok: false, status: 0, data: {} as T, error: 'Could not reach the portal API' };
  }
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
      <div>
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
          <Link href="/dashboard/construction" className="hover:text-slate-800">
            Dashboard
          </Link>
          <span>/</span>
          <span className="text-slate-800">{title}</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Banner({ kind, children }: { kind: 'error' | 'success'; children: ReactNode }) {
  const cls =
    kind === 'error'
      ? 'border-rose-200 bg-rose-50 text-rose-800'
      : 'border-emerald-200 bg-emerald-50 text-emerald-800';
  return <div className={`rounded-xl border px-4 py-3 text-sm ${cls}`}>{children}</div>;
}

const TONES: Record<string, string> = {
  APPROVED: 'bg-emerald-50 text-emerald-700',
  VERIFIED: 'bg-emerald-50 text-emerald-700',
  COMPLETED: 'bg-emerald-50 text-emerald-700',
  CONFIRMED: 'bg-emerald-50 text-emerald-700',
  AVAILABLE: 'bg-emerald-50 text-emerald-700',
  ACTIVE: 'bg-emerald-50 text-emerald-700',
  PENDING: 'bg-amber-50 text-amber-700',
  UNDER_REVIEW: 'bg-amber-50 text-amber-700',
  PENDING_APPROVAL: 'bg-amber-50 text-amber-700',
  REUPLOAD_REQUIRED: 'bg-amber-50 text-amber-700',
  REJECTED: 'bg-rose-50 text-rose-700',
  SUSPENDED: 'bg-rose-50 text-rose-700',
  CANCELLED: 'bg-rose-50 text-rose-700',
  EXPIRED: 'bg-rose-50 text-rose-700',
  OVERDUE: 'bg-rose-50 text-rose-700',
  SOLD: 'bg-slate-200 text-slate-700',
  ARCHIVED: 'bg-slate-200 text-slate-700',
};

export function Badge({ value }: { value?: string | null }) {
  const v = String(value || '—');
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${TONES[v.toUpperCase()] || 'bg-slate-100 text-slate-700'}`}>
      {v.replace(/_/g, ' ')}
    </span>
  );
}

export const naira = (n: unknown) => `₦${Number(n || 0).toLocaleString('en-NG')}`;

export const fmtDate = (d?: string | null) =>
  d ? new Date(d).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' }) : '—';

export const btn =
  'inline-flex items-center justify-center rounded-lg px-3 py-1.5 text-xs font-medium transition disabled:opacity-50 disabled:cursor-not-allowed';
export const btnPrimary = `${btn} bg-blue-600 text-white hover:bg-blue-700`;
export const btnGhost = `${btn} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`;
export const btnDanger = `${btn} bg-rose-600 text-white hover:bg-rose-700`;
export const btnOk = `${btn} bg-emerald-600 text-white hover:bg-emerald-700`;
export const input =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500';

export function Card({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden">{children}</div>
  );
}

export function EmptyRow({ cols, loading, text }: { cols: number; loading: boolean; text: string }) {
  return (
    <tr>
      <td colSpan={cols} className="px-4 py-10 text-center text-slate-400">
        {loading ? 'Loading…' : text}
      </td>
    </tr>
  );
}

export const th = 'px-4 py-3 font-medium';
export const thead = 'bg-slate-50 border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500';

/** Parse a list response that may be an array or wrapped in an object. */
export function asList<T = any>(data: any, key?: string): T[] {
  if (Array.isArray(data)) return data;
  if (key && Array.isArray(data?.[key])) return data[key];
  return [];
}
