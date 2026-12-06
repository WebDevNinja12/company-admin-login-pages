'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Badge, Banner, Card, EmptyRow, PageHeader, asList, btnDanger, btnGhost, btnOk, btnPrimary,
  callApi, fmtDate, input, th, thead,
} from '../_ui';

type Client = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  status: string;
  verificationStatus?: string | null;
  verificationNote?: string | null;
  createdAt?: string;
  _count?: { reservations: number; payments: number; documents: number };
};

const FILTERS = [
  ['ALL', 'All'],
  ['UNDER_REVIEW', 'Under review'],
  ['VERIFIED', 'Verified'],
  ['SUSPENDED', 'Suspended'],
  ['ARCHIVED', 'Archived'],
] as const;

export default function ConstructionClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [filter, setFilter] = useState<string>('ALL');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filter !== 'ALL') params.set('status', filter);
    if (q.trim()) params.set('q', q.trim());
    const r = await callApi(`users?${params.toString()}`);
    if (r.ok) {
      setClients(asList<Client>(r.data, 'users'));
      setError('');
    } else {
      setClients([]);
      setError(r.error);
    }
    setLoading(false);
  }, [filter, q]);

  useEffect(() => {
    const t = setTimeout(load, q ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  async function patch(c: Client, action: string, extra: Record<string, unknown> = {}, done = 'Client updated.') {
    setBusy(c.id);
    setNotice('');
    const r = await callApi('users', 'PATCH', { id: c.id, action, ...extra });
    setBusy(null);
    if (!r.ok) return setError(r.error);
    setError('');
    setNotice(done);
    load();
  }

  async function remove(c: Client) {
    const reason = window.prompt(
      `Remove ${c.name} permanently? This deletes their reservations, payments and documents, and blocks the same email/phone for 72 hours.\n\nReason (required):`
    );
    if (!reason || !reason.trim()) return;
    setBusy(c.id);
    const r = await callApi(`users?id=${encodeURIComponent(c.id)}&reason=${encodeURIComponent(reason.trim())}`, 'DELETE');
    setBusy(null);
    if (!r.ok) return setError(r.error);
    setError('');
    setNotice('Client removed.');
    load();
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Clients" subtitle="Verify, suspend, archive or remove client accounts" />
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search name, email or phone"
          className={`${input} sm:max-w-xs`}
        />
        <div className="flex flex-wrap gap-2">
          {FILTERS.map(([v, label]) => (
            <button
              key={v}
              onClick={() => setFilter(v)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                filter === v ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {error && <Banner kind="error">{error}</Banner>}
      {notice && <Banner kind="success">{notice}</Banner>}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className={thead}>
              <tr>
                <th className={th}>Client</th>
                <th className={th}>Status</th>
                <th className={th}>Activity</th>
                <th className={th}>Registered</th>
                <th className={`${th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              <EmptyRow cols={5} loading={loading} text="No clients found." />
              {!loading &&
                clients.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 align-top">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.email}</p>
                      {c.phone && <p className="text-xs text-slate-500">{c.phone}</p>}
                    </td>
                    <td className="px-4 py-3 space-y-1">
                      <Badge value={c.status} />
                      {c.verificationStatus && c.verificationStatus !== c.status && (
                        <div><Badge value={c.verificationStatus} /></div>
                      )}
                      {c.verificationNote && <p className="text-xs text-slate-500">{c.verificationNote}</p>}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {c._count?.reservations ?? 0} reservations · {c._count?.payments ?? 0} payments ·{' '}
                      {c._count?.documents ?? 0} documents
                    </td>
                    <td className="px-4 py-3 text-slate-600">{fmtDate(c.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {c.verificationStatus !== 'VERIFIED' && (
                          <button disabled={busy === c.id} className={btnOk} onClick={() => patch(c, 'VERIFY', {}, 'Client verified.')}>Verify</button>
                        )}
                        {c.verificationStatus === 'VERIFIED' && (
                          <button disabled={busy === c.id} className={btnGhost} onClick={() => patch(c, 'UNVERIFY', {}, 'Client set back to under review.')}>Un-verify</button>
                        )}
                        <button
                          disabled={busy === c.id}
                          className={btnGhost}
                          onClick={() => {
                            const note = window.prompt('What should the client re-upload?', 'Please re-upload your required documents.');
                            if (note) patch(c, 'REQUEST_REUPLOAD', { verificationNote: note }, 'Re-upload requested.');
                          }}
                        >
                          Request re-upload
                        </button>
                        {c.status === 'SUSPENDED' || c.status === 'ARCHIVED' ? (
                          <button disabled={busy === c.id} className={btnPrimary} onClick={() => patch(c, 'REACTIVATE', {}, 'Client reactivated.')}>Reactivate</button>
                        ) : (
                          <>
                            <button disabled={busy === c.id} className={btnGhost} onClick={() => window.confirm(`Suspend ${c.name}?`) && patch(c, 'SUSPEND', {}, 'Client suspended.')}>Suspend</button>
                            <button
                              disabled={busy === c.id}
                              className={btnGhost}
                              onClick={() => {
                                const reason = window.prompt('Reason for archiving this client:');
                                if (reason) patch(c, 'ARCHIVE', { archiveReason: reason }, 'Client archived.');
                              }}
                            >
                              Archive
                            </button>
                          </>
                        )}
                        <button disabled={busy === c.id} className={btnDanger} onClick={() => remove(c)}>Remove</button>
                      </div>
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
