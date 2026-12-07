'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function InstallmentsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/construction/reservations');
        const data = await res.json();
        if (!res.ok) setError(data.error || 'Failed');
        else {
          const all = Array.isArray(data) ? data : data.reservations || [];
          setRows(
            all.filter((r: any) =>
              String(r.paymentType || '').toUpperCase().includes('INSTALL') ||
              String(r.status || '').includes('INSTALLMENT')
            )
          );
        }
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
        <Link href="/dashboard/construction" className="text-sm text-slate-500">← Dashboard</Link>
        <h1 className="text-2xl font-bold mt-1">Installment plans</h1>
      </div>
      {error && <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm">{error}</div>}
      <div className="rounded-2xl bg-white border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 text-left">Asset</th>
              <th className="px-4 py-3 text-left">Client</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Paid / Total</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading && <tr><td colSpan={4} className="px-4 py-10 text-center text-slate-400">Loading…</td></tr>}
            {!loading && rows.length === 0 && <tr><td colSpan={4} className="px-4 py-10 text-center text-slate-400">No installment plans</td></tr>}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3">{r.asset?.title || '—'}</td>
                <td className="px-4 py-3">{r.user?.name || r.user?.email || '—'}</td>
                <td className="px-4 py-3 text-xs font-semibold">{r.status}</td>
                <td className="px-4 py-3">
                  ₦{Number(r.amountPaid || 0).toLocaleString()} / ₦{Number(r.totalAmount || 0).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
