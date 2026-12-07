'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Row = {
  id: string;
  status?: string;
  paymentType?: string;
  totalAmount?: number;
  amountPaid?: number;
  asset?: { title?: string; type?: string };
  user?: { name?: string; email?: string };
};

export default function ConstructionReservationsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/construction/reservations');
        const data = await res.json();
        if (!res.ok) setError(data.error || 'Failed');
        else setRows(Array.isArray(data) ? data : data.reservations || []);
      } catch {
        setError('Could not reach API');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
          <Link href="/dashboard/construction" className="hover:text-slate-800">Dashboard</Link>
          <span>/</span>
          <span>Reservations</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Reservations</h1>
      </div>
      {error && <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-800">{error}</div>}
      <div className="rounded-2xl bg-white border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 text-left">Asset</th>
              <th className="px-4 py-3 text-left">Client</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Paid</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading && <tr><td colSpan={4} className="px-4 py-10 text-center text-slate-400">Loading…</td></tr>}
            {!loading && rows.length === 0 && <tr><td colSpan={4} className="px-4 py-10 text-center text-slate-400">No reservations</td></tr>}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3">
                  <p className="font-medium">{r.asset?.title || '—'}</p>
                  <p className="text-xs text-slate-500">{r.asset?.type}</p>
                </td>
                <td className="px-4 py-3">
                  <p>{r.user?.name || '—'}</p>
                  <p className="text-xs text-slate-500">{r.user?.email}</p>
                </td>
                <td className="px-4 py-3 text-xs font-semibold">{r.status}</td>
                <td className="px-4 py-3">₦{Number(r.amountPaid || 0).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
