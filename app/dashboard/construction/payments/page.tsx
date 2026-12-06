'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Badge, Banner, Card, EmptyRow, PageHeader, asList, btnGhost, btnOk, btnDanger, callApi,
  fmtDate, naira, th, thead,
} from '../_ui';

type Payment = {
  id: string;
  amount: number | string;
  status: string;
  method?: string;
  reference?: string;
  rejectReason?: string | null;
  createdAt?: string;
  user?: { name?: string; email?: string };
  reservation?: { asset?: { title?: string } } | null;
};

const FILTERS = ['PENDING', 'APPROVED', 'REJECTED', 'ALL'] as const;

export default function ConstructionPaymentsPage() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('PENDING');
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const r = await callApi(`payments?status=${filter}`);
    if (r.ok) {
      setPayments(asList<Payment>(r.data, 'payments'));
      setError('');
    } else {
      setPayments([]);
      setError(r.error);
    }
    setLoading(false);
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  async function act(p: Payment, action: 'APPROVE' | 'REJECT') {
    let reason: string | null = null;
    if (action === 'REJECT') {
      reason = window.prompt('Reason for rejecting this payment (shown to the client):');
      if (!reason || !reason.trim()) return;
    } else if (!window.confirm(`Approve ${naira(p.amount)} from ${p.user?.name || 'this client'}?`)) {
      return;
    }
    setBusy(p.id);
    setNotice('');
    const r = await callApi('payments', 'PATCH', { id: p.id, action, reason });
    setBusy(null);
    if (!r.ok) {
      setError(r.error);
      return;
    }
    setError('');
    setNotice(action === 'APPROVE' ? 'Payment approved.' : 'Payment rejected.');
    load();
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Payments" subtitle="Review, approve or reject client payments" />
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium ${
              filter === f ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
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
                <th className={th}>Method</th>
                <th className={th}>Date</th>
                <th className={th}>Status</th>
                <th className={`${th} text-right`}>Amount</th>
                <th className={`${th} text-right`}>Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              <EmptyRow cols={7} loading={loading} text="No payments found." />
              {!loading &&
                payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{p.user?.name || '—'}</p>
                      <p className="text-xs text-slate-500">{p.user?.email}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{p.reservation?.asset?.title || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{p.method || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{fmtDate(p.createdAt)}</td>
                    <td className="px-4 py-3">
                      <Badge value={p.status} />
                      {p.rejectReason && <p className="text-xs text-slate-500 mt-1">{p.rejectReason}</p>}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-900">{naira(p.amount)}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                      {p.status === 'PENDING' ? (
                        <>
                          <button disabled={busy === p.id} onClick={() => act(p, 'APPROVE')} className={btnOk}>Approve</button>
                          <button disabled={busy === p.id} onClick={() => act(p, 'REJECT')} className={btnDanger}>Reject</button>
                        </>
                      ) : (
                        <span className="text-xs text-slate-400">Reviewed</span>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
