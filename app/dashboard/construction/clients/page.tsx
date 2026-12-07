'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

type Client = {
  id: string;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  status?: string;
  verificationStatus?: string;
  createdAt?: string;
  _count?: { reservations?: number; payments?: number };
};

export default function ConstructionClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('ALL');
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (status && status !== 'ALL') params.set('status', status);
      const res = await fetch(`/api/construction/clients?${params}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load clients');
        setClients([]);
      } else {
        setClients(Array.isArray(data) ? data : data.users || data.clients || []);
      }
    } catch {
      setError('Could not reach Construction API');
      setClients([]);
    } finally {
      setLoading(false);
    }
  }, [q, status]);

  useEffect(() => {
    load();
  }, [load]);

  async function act(id: string, action: string) {
    setBusy(id + action);
    setMsg('');
    try {
      const res = await fetch('/api/construction/clients', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Action failed');
      setMsg(`${action} applied`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Action failed');
    } finally {
      setBusy('');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
          <Link href="/dashboard/construction" className="hover:text-slate-800">Dashboard</Link>
          <span>/</span>
          <span className="text-slate-800">Clients</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Clients</h1>
        <p className="text-sm text-slate-500 mt-1">Live list from BuildForge Construction</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name, email, phone"
          className="min-h-[42px] rounded-xl border border-slate-200 px-3 text-sm bg-white"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="min-h-[42px] rounded-xl border border-slate-200 px-3 text-sm bg-white"
        >
          <option value="ALL">All statuses</option>
          <option value="UNDER_REVIEW">Under review</option>
          <option value="VERIFIED">Verified</option>
          <option value="SUSPENDED">Suspended</option>
          <option value="APPROVED">Approved</option>
        </select>
        <button
          type="button"
          onClick={load}
          className="min-h-[42px] px-4 rounded-xl bg-slate-900 text-white text-sm font-medium"
        >
          Refresh
        </button>
      </div>

      {msg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">{msg}</div>
      )}
      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</div>
      )}

      <div className="rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Verification</th>
                <th className="px-4 py-3 font-medium">Activity</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-400">Loading…</td></tr>
              )}
              {!loading && clients.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-400">No clients found.</td></tr>
              )}
              {clients.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{c.name || '—'}</p>
                    <p className="text-xs text-slate-500">{c.email}</p>
                    {c.phone && <p className="text-xs text-slate-400">{c.phone}</p>}
                  </td>
                  <td className="px-4 py-3"><span className="text-xs font-semibold">{c.status || '—'}</span></td>
                  <td className="px-4 py-3"><span className="text-xs">{c.verificationStatus || '—'}</span></td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {(c._count?.reservations ?? 0)} res · {(c._count?.payments ?? 0)} pay
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        disabled={!!busy}
                        onClick={() => act(c.id, 'VERIFY')}
                        className="text-xs px-2 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-medium disabled:opacity-50"
                      >
                        Verify
                      </button>
                      <button
                        type="button"
                        disabled={!!busy}
                        onClick={() => act(c.id, 'SUSPEND')}
                        className="text-xs px-2 py-1 rounded-lg bg-rose-50 text-rose-700 font-medium disabled:opacity-50"
                      >
                        Suspend
                      </button>
                      <button
                        type="button"
                        disabled={!!busy}
                        onClick={() => act(c.id, 'REACTIVATE')}
                        className="text-xs px-2 py-1 rounded-lg bg-blue-50 text-blue-700 font-medium disabled:opacity-50"
                      >
                        Reactivate
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
