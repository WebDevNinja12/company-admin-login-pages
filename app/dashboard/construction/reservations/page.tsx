'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Badge, Banner, Card, EmptyRow, PageHeader, asList, btnDanger, btnGhost, btnOk, callApi,
  fmtDate, naira, th, thead,
} from '../_ui';

type Reservation = {
  id: string;
  status: string;
  paymentType?: string | null;
  totalAmount?: number | null;
  amountPaid?: number | null;
  installmentTotal?: number | null;
  installmentPaid?: number | null;
  expiresAt?: string | null;
  nextDueAt?: string | null;
  asset?: { title?: string; type?: string } | null;
  user?: { name?: string; email?: string } | null;
};

export default function ConstructionReservationsPage() {
  const [rows, setRows] = useState<Reservation[]>([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const r = await callApi('reservations');
    if (r.ok) {
      setRows(asList<Reservation>(r.data, 'reservations'));
      setError('');
    } else {
      setRows([]);
      setError(r.error);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function act(row: Reservation, action: 'ACCEPT' | 'CANCEL') {
    let reason: string | null = null;
    if (action === 'CANCEL') {
      reason = window.prompt('Reason for cancelling this reservation (shown to the client):');
      if (!reason || !reason.trim()) return;
    } else if (!window.confirm('Accept this reservation?')) return;
    setBusy(row.id);
    const r = await callApi('reservations', 'PATCH', { id: row.id, action, reason });
    setBusy(null);
    if (!r.ok) return setError(r.error);
    setError('');
    setNotice(action === 'ACCEPT' ? 'Reservation accepted.' : 'Reservation cancelled.');
    load();
  }

  const statuses = ['ALL', ...Array.from(new Set(rows.map((r) => r.status)))];
  const shown = filter === 'ALL' ? rows : rows.filter((r) => r.status === filter);

  return (
    <div className="space-y-6">
      <PageHeader title="Reservations" subtitle="Accept or cancel reservations and installment plans" />
      <div className="flex flex-wrap gap-2">
        {statuses.map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium ${filter === s ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-700'}`}>
            {s === 'ALL' ? 'All' : s.replace(/_/g, ' ')}
          </button>
        ))}
        <button onClick={load} className={btnGhost}>Refresh</button>
      </div>
      {error && <Banner kind="error">{error}</Banner>}
      {notice && <Banner kind="success">{notice}</Banner>}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className={thead}>
              <tr>
                <th className={th}>Client</th>
                <th className={th}>Service</th>
                <th className={th}>Status</th>
                <th className={`${th} text-right`}>Paid / Total</th>
                <th className={th}>Expires / Next due</th>
                <th className={`${th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              <EmptyRow cols={6} loading={loading} text="No reservations found." />
              {!loading &&
                shown.map((r) => {
                  const total = r.installmentTotal ?? r.totalAmount ?? 0;
                  const paid = r.installmentTotal ? r.installmentPaid ?? 0 : r.amountPaid ?? 0;
                  const closed = ['CANCELLED', 'EXPIRED', 'COMPLETED'].includes(String(r.status).toUpperCase());
                  return (
                    <tr key={r.id} className="hover:bg-slate-50/80 align-top">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{r.user?.name || '—'}</p>
                        <p className="text-xs text-slate-500">{r.user?.email}</p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {r.asset?.title || '—'}
                        {r.paymentType && <p className="text-xs text-slate-500">{r.paymentType}</p>}
                      </td>
                      <td className="px-4 py-3"><Badge value={r.status} /></td>
                      <td className="px-4 py-3 text-right text-slate-700">{naira(paid)} / {naira(total)}</td>
                      <td className="px-4 py-3 text-slate-600 text-xs">
                        {r.expiresAt ? `Expires ${fmtDate(r.expiresAt)}` : ''}
                        {r.nextDueAt ? <p>Next due {fmtDate(r.nextDueAt)}</p> : null}
                        {!r.expiresAt && !r.nextDueAt && '—'}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                        {!closed && (
                          <>
                            {String(r.status).toUpperCase() === 'PENDING' && (
                              <button disabled={busy === r.id} onClick={() => act(r, 'ACCEPT')} className={btnOk}>Accept</button>
                            )}
                            <button disabled={busy === r.id} onClick={() => act(r, 'CANCEL')} className={btnDanger}>Cancel</button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
