'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

type Payment = {
  id: string;
  amount: number | string;
  status: string;
  method?: string;
  createdAt?: string;
  user?: { name?: string; email?: string };
};

export default function ConstructionPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('PENDING');
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const qs = filter === 'ALL' ? '' : `?status=${filter}`;
      const res = await fetch(`/api/construction/payments${qs}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load');
        setPayments([]);
      } else {
        setPayments(Array.isArray(data) ? data : data.payments || []);
        setError('');
      }
    } catch {
      setError('Could not reach API');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  async function review(id: string, action: 'APPROVE' | 'REJECT') {
    setBusy(id);
    setMsg('');
    try {
      const res = await fetch('/api/construction/payments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed');
      setMsg(data.message || `${action} done`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Update failed');
    } finally {
      setBusy('');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
            <Link href="/dashboard/construction" className="hover:text-slate-800">Dashboard</Link>
            <span>/</span>
            <span className="text-slate-800">Payments</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Payments</h1>
          <p className="text-sm text-slate-500 mt-1">Approve or reject client payments</p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="min-h-[40px] rounded-xl border border-slate-200 px-3 text-sm bg-white"
        >
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="ALL">All</option>
        </select>
      </div>

      {msg && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">{msg}</div>}
      {error && <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</div>}

      <div className="rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">Method</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-400">Loading…</td></tr>
              )}
              {!loading && payments.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-400">No payments in this filter.</td></tr>
              )}
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{p.user?.name || '—'}</p>
                    <p className="text-xs text-slate-500">{p.user?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{p.method || '—'}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-slate-100 text-slate-700 px-2 py-0.5 text-xs font-medium">
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    ₦{Number(p.amount).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    {p.status === 'PENDING' && (
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={busy === p.id}
                          onClick={() => review(p.id, 'APPROVE')}
                          className="text-xs px-2 py-1 rounded-lg bg-emerald-600 text-white font-medium disabled:opacity-50"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busy === p.id}
                          onClick={() => review(p.id, 'REJECT')}
                          className="text-xs px-2 py-1 rounded-lg bg-rose-50 text-rose-700 font-medium disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    )}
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
