'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function LogisticsRentalsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/logistics/rentals');
        const data = await res.json();
        if (!res.ok) setError(data.error || 'Failed');
        else setRows(data.bookings || data.rentals || (Array.isArray(data) ? data : []));
      } catch {
        setError('Could not reach Logistics API');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashboard/logistics" className="text-sm text-slate-500">← Overview</Link>
        <h1 className="text-2xl font-bold mt-1">Rentals</h1>
      </div>
      {error && <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm">{error}</div>}
      <div className="rounded-2xl bg-white border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3 text-left">Customer</th>
              <th className="px-4 py-3 text-left">Vehicle</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading && <tr><td colSpan={4} className="px-4 py-10 text-center text-slate-400">Loading…</td></tr>}
            {!loading && rows.length === 0 && <tr><td colSpan={4} className="px-4 py-10 text-center text-slate-400">No rentals</td></tr>}
            {rows.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-3">
                  {[b.user?.firstName, b.user?.lastName].filter(Boolean).join(' ') || b.user?.email || '—'}
                </td>
                <td className="px-4 py-3">
                  {[b.vehicle?.make, b.vehicle?.model, b.vehicle?.year].filter(Boolean).join(' ') || '—'}
                </td>
                <td className="px-4 py-3 text-xs font-semibold">{b.status}</td>
                <td className="px-4 py-3">₦{Number(b.totalAmount || 0).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
