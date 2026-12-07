'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function InstallmentsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/construction/reservations');
        const data = await res.json();
        if (!res.ok) setError(data.error || 'Failed');
        else {
          const list = Array.isArray(data) ? data : [];
          setItems(list.filter((r: any) => String(r.paymentType || '').toUpperCase() === 'INSTALLMENT' || r.status === 'INSTALLMENT_PLAN' || r.status === 'PARTIALLY_PAID'));
        }
      } catch {
        setError('Could not reach API');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
          <Link href="/dashboard/construction" className="hover:text-slate-800">Dashboard</Link>
          <span>/</span>
          <span className="text-slate-800">Installment Plans</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Installment Plans</h1>
      </div>
      {error && <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</div>}
      <div className="rounded-2xl bg-white border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Asset</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading && <tr><td colSpan={3} className="px-4 py-10 text-center text-slate-400">Loading…</td></tr>}
            {!loading && items.length === 0 && <tr><td colSpan={3} className="px-4 py-10 text-center text-slate-400">No installment plans</td></tr>}
            {items.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3">{r.user?.name || '—'}</td>
                <td className="px-4 py-3">{r.status}</td>
                <td className="px-4 py-3">{r.asset?.title || r.asset?.name || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
