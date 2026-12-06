'use client';

import { useCallback, useEffect, useState } from 'react';
import { Banner, Card, EmptyRow, PageHeader, btnGhost, callApi, input, naira, th, thead } from '../_ui';

type Row = { key: string; label: string; revenue: number; paymentsApproved: number; paymentsPending: number; reservations: number; newClients: number };
type Totals = Omit<Row, 'key' | 'label'>;

export default function ConstructionReportsPage() {
  const now = new Date().getFullYear();
  const [period, setPeriod] = useState('monthly');
  const [year, setYear] = useState(now);
  const [series, setSeries] = useState<Row[]>([]);
  const [totals, setTotals] = useState<Totals | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const r = await callApi(`reports?period=${period}&year=${year}`);
    if (r.ok) {
      setSeries(Array.isArray(r.data?.series) ? r.data.series : []);
      setTotals(r.data?.totals || null);
      setError('');
    } else {
      setSeries([]);
      setTotals(null);
      setError(r.error);
    }
    setLoading(false);
  }, [period, year]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" subtitle="Revenue, payments, reservations and new clients over time" />
      <div className="flex flex-wrap gap-3 items-center">
        <select className={`${input} w-40`} value={period} onChange={(e) => setPeriod(e.target.value)}>
          <option value="monthly">Monthly</option>
          <option value="quarterly">Quarterly</option>
          <option value="annual">Annual</option>
        </select>
        <select className={`${input} w-28`} value={year} onChange={(e) => setYear(Number(e.target.value))}>
          {[0, 1, 2, 3, 4].map((i) => <option key={i} value={now - i}>{now - i}</option>)}
        </select>
        <button onClick={load} className={btnGhost}>Refresh</button>
      </div>
      {error && <Banner kind="error">{error}</Banner>}
      {totals && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            ['Revenue', naira(totals.revenue)],
            ['Approved payments', String(totals.paymentsApproved)],
            ['Pending payments', String(totals.paymentsPending)],
            ['Reservations', String(totals.reservations)],
            ['New clients', String(totals.newClients)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4">
              <p className="text-xl font-bold text-slate-900">{value}</p>
              <p className="text-sm text-slate-500">{label}</p>
            </div>
          ))}
        </div>
      )}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className={thead}>
              <tr>
                <th className={th}>Period</th>
                <th className={`${th} text-right`}>Revenue</th>
                <th className={`${th} text-right`}>Approved</th>
                <th className={`${th} text-right`}>Pending</th>
                <th className={`${th} text-right`}>Reservations</th>
                <th className={`${th} text-right`}>New clients</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              <EmptyRow cols={6} loading={loading} text="No data for this period." />
              {!loading && series.map((s) => (
                <tr key={s.key} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3 font-medium text-slate-900">{s.label}</td>
                  <td className="px-4 py-3 text-right">{naira(s.revenue)}</td>
                  <td className="px-4 py-3 text-right">{s.paymentsApproved}</td>
                  <td className="px-4 py-3 text-right">{s.paymentsPending}</td>
                  <td className="px-4 py-3 text-right">{s.reservations}</td>
                  <td className="px-4 py-3 text-right">{s.newClients}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
