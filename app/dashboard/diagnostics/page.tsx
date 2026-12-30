'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

type PortalFlags = Record<string, boolean>;
type SourceRow = {
  id: string;
  label: string;
  envKey: string;
  urlSet: boolean;
  listPath?: string;
  probe?: { ok: boolean; status?: number; error?: string; count?: number };
};

async function readJson(res: Response) {
  const t = await res.text();
  if (!t.trim()) return {};
  try {
    return JSON.parse(t) as Record<string, unknown>;
  } catch {
    return { error: 'Invalid JSON' };
  }
}

export default function DiagnosticsPage() {
  const [portal, setPortal] = useState<PortalFlags | null>(null);
  const [sources, setSources] = useState<SourceRow[]>([]);
  const [missing, setMissing] = useState<string[]>([]);
  const [healthy, setHealthy] = useState(false);
  const [tip, setTip] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [probing, setProbing] = useState(false);

  const load = useCallback(async (probe: boolean) => {
    if (probe) setProbing(true);
    else setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/admin/diagnostics${probe ? '?probe=1' : ''}`);
      const data = await readJson(res);
      if (res.status === 401 || res.status === 403) {
        setError(String(data.error || 'Super Admin only'));
        return;
      }
      if (!res.ok) throw new Error(String(data.error || 'Failed'));
      setPortal((data.portal as PortalFlags) || null);
      setSources((data.sources as SourceRow[]) || []);
      setMissing((data.missingRequired as string[]) || []);
      setHealthy(!!data.healthy);
      setTip(String(data.tip || ''));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed');
    } finally {
      setLoading(false);
      setProbing(false);
    }
  }, []);

  useEffect(() => {
    load(false);
  }, [load]);

  if (loading) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-10 text-slate-400 text-sm">Loading diagnostics…</main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-amber-400/90">Super Admin</p>
          <h1 className="text-2xl font-semibold text-white mt-1">Diagnostics</h1>
          <p className="text-sm text-slate-400 mt-1">
            Env presence only — secret values are never shown. Optional live probes use the service key.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={probing}
            onClick={() => load(false)}
            className="rounded-xl border border-slate-600 px-3 py-2 text-sm text-slate-200"
          >
            Refresh flags
          </button>
          <button
            type="button"
            disabled={probing}
            onClick={() => load(true)}
            className="rounded-xl bg-blue-600 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {probing ? 'Probing…' : 'Probe all sources'}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 text-red-200 text-sm px-4 py-3">
          {error}
        </div>
      )}

      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="font-semibold text-white">Portal secrets (set?)</h2>
          <span
            className={`text-xs px-2 py-1 rounded-lg ${
              healthy
                ? 'bg-emerald-500/15 text-emerald-300'
                : 'bg-amber-500/15 text-amber-200'
            }`}
          >
            {healthy ? 'Required OK' : `Missing: ${missing.join(', ')}`}
          </span>
        </div>
        <div className="grid sm:grid-cols-2 gap-2">
          {portal &&
            Object.entries(portal).map(([k, v]) => (
              <div
                key={k}
                className="flex justify-between rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2 text-sm"
              >
                <code className="text-slate-300">{k}</code>
                <span className={v ? 'text-emerald-400' : 'text-rose-400'}>{v ? 'set' : 'missing'}</span>
              </div>
            ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-800">
          <h2 className="font-semibold text-white">Sector API URLs</h2>
          <p className="text-xs text-slate-500 mt-0.5">{tip}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase text-slate-500 bg-slate-950/50">
              <tr>
                <th className="text-left px-4 py-3">Source</th>
                <th className="text-left px-4 py-3">Env</th>
                <th className="text-left px-4 py-3">URL</th>
                <th className="text-left px-4 py-3">Live probe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {sources.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-medium text-slate-100">{s.label}</td>
                  <td className="px-4 py-3">
                    <code className="text-xs text-slate-400">{s.envKey}</code>
                  </td>
                  <td className="px-4 py-3">
                    {s.urlSet ? (
                      <span className="text-emerald-400 text-xs">set</span>
                    ) : (
                      <span className="text-rose-400 text-xs">not set</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {!s.probe && <span className="text-slate-600">—</span>}
                    {s.probe?.ok && (
                      <span className="text-emerald-400">
                        OK{typeof s.probe.count === 'number' ? ` · ${s.probe.count} users` : ''}
                      </span>
                    )}
                    {s.probe && !s.probe.ok && (
                      <span className="text-rose-300">
                        {s.probe.status ? `${s.probe.status}: ` : ''}
                        {s.probe.error}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="text-xs text-slate-500">
        Also see{' '}
        <Link href="/dashboard/staff" className="text-blue-400 hover:underline">
          Staff directory
        </Link>{' '}
        for aggregated people after sources are healthy.
      </p>
    </main>
  );
}
