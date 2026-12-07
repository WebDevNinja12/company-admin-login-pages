'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Payment = {
  id: string;
  amount: number | string;
  status: string;
  method?: string;
  user?: { name?: string; email?: string };
};

export default function ConstructionPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [filter, setFilter] = useState('PENDING');

  async function load() {
    setLoading(true);
    try {
      const q = filter === 'ALL' ? '' : `?status=${filter}`;
      const res = await fetch(`/api/construction/payments${q}`);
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
  }

  useEffect(() => {
    load();
  }, [filter]);

  async function decide(id: string, action: 'APPROVE' | 'REJECT') {
    setBusy(id);
    try {
      const res = await fetch('/api/construction/payments', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action }),
      });
      const data = await res.json();
      if (!res.ok) alert(data.error || 'Failed');
      else await load();
    } catch {
      alert('Network error');
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
            <Link href="/dashboard/construction" className="hover:text-slate-800">Dashboard</Link>
            <span>/</span>
            <span className="text-slate-800">Payments</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Payments</h1>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
        >
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="ALL">All</option>
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</div>
      )}

      <div className="rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-400">Loading…</td></tr>
              )}
              {!loading && payments.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-400">No payments</td></tr>
              )}
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3">
                    <p className="font-medium">{p.user?.name || '—'}</p>
                    <p className="text-xs text-slate-500">{p.user?.email}</p>
                  </td>
                  <td className="px-4 py-3">{p.method || '—'}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">{p.status}</span>
                  </td>
                  <td className="px-4 py-3 font-medium">₦{Number(p.amount).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    {p.status === 'PENDING' && (
                      <div className="flex gap-1">
                        <button type="button" disabled={!!busy} onClick={() => decide(p.id, 'APPROVE')} className="rounded-lg bg-emerald-50 text-emerald-700 px-2 py-1 text-xs font-medium">Approve</button>
                        <button type="button" disabled={!!busy} onClick={() => decide(p.id, 'REJECT')} className="rounded-lg bg-rose-50 text-rose-700 px-2 py-1 text-xs font-medium">Reject</button>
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
