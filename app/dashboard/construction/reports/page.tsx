'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type SeriesRow = {
  label: string;
  revenue: number;
  paymentsApproved: number;
  paymentsPending: number;
  reservations: number;
  newClients: number;
};

export default function ReportsPage() {
  const [series, setSeries] = useState<SeriesRow[]>([]);
  const [totals, setTotals] = useState<Record<string, number> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [period, setPeriod] = useState('monthly');

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(`/api/construction/reports?period=${period}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Failed');
          setSeries([]);
          setTotals(null);
        } else {
          setSeries(data.series || []);
          setTotals(data.totals || null);
          setError('');
        }
      } catch {
        setError('Could not reach API');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [period]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
            <Link href="/dashboard/construction" className="hover:text-slate-800">Dashboard</Link>
            <span>/</span>
            <span className="text-slate-800">Reports</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
        </div>
        <select value={period} onChange={(e) => setPeriod(e.target.value)} className="rounded-xl border bg-white px-3 py-2 text-sm">
          <option value="monthly">Monthly</option>
          <option value="quarterly">Quarterly</option>
          <option value="annual">Annual</option>
        </select>
      </div>

      {error && <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</div>}

      {totals && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Revenue', value: `₦${Number(totals.revenue || 0).toLocaleString()}` },
            { label: 'Payments approved', value: String(totals.paymentsApproved || 0) },
            { label: 'Reservations', value: String(totals.reservations || 0) },
            { label: 'New clients', value: String(totals.newClients || 0) },
          ].map((c) => (
            <div key={c.label} className="rounded-2xl bg-white border border-slate-100 p-4 shadow-sm">
              <p className="text-xs uppercase text-slate-500">{c.label}</p>
              <p className="text-xl font-bold mt-1">{c.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-2xl bg-white border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Period</th>
              <th className="px-4 py-3">Revenue</th>
              <th className="px-4 py-3">Approved</th>
              <th className="px-4 py-3">Pending</th>
              <th className="px-4 py-3">Reservations</th>
              <th className="px-4 py-3">New clients</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading && <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400">Loading…</td></tr>}
            {!loading && series.map((row) => (
              <tr key={row.label}>
                <td className="px-4 py-3 font-medium">{row.label}</td>
                <td className="px-4 py-3">₦{Number(row.revenue).toLocaleString()}</td>
                <td className="px-4 py-3">{row.paymentsApproved}</td>
                <td className="px-4 py-3">{row.paymentsPending}</td>
                <td className="px-4 py-3">{row.reservations}</td>
                <td className="px-4 py-3">{row.newClients}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
