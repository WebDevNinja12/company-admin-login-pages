'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

type Stats = {
  totalClients?: number;
  totalUsers?: number;
  pendingReviews?: number;
  activeInstallments?: number;
  activeReservations?: number;
  expiringReservations?: number;
  pendingPayments?: number;
  overduePayments?: number;
  revenue?: number | string;
};

type Payment = {
  id: string;
  amount: number | string;
  status: string;
  user?: { name?: string; email?: string };
};

type Client = {
  id: string;
  name: string;
  email: string;
  status: string;
  verificationStatus?: string;
};

export default function ConstructionDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [pendingPayments, setPendingPayments] = useState<Payment[]>([]);
  const [pendingUsers, setPendingUsers] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, pay, users] = await Promise.all([
        fetch('/api/construction/overview'),
        fetch('/api/construction/payments?status=PENDING'),
        fetch('/api/construction/clients'),
      ]);

      const ovData = await ov.json().catch(() => ({}));
      const payData = await pay.json().catch(() => ([]));
      const usersData = await users.json().catch(() => ([]));

      if (!ov.ok) {
        setError(ovData.error || 'Overview failed');
        setStats(null);
      } else {
        setStats(ovData.stats || ovData);
        setError('');
      }

      setPendingPayments(pay.ok ? (Array.isArray(payData) ? payData : payData.payments || []) : []);

      if (users.ok) {
        const list: Client[] = Array.isArray(usersData) ? usersData : [];
        setPendingUsers(
          list.filter(
            (u) =>
              u.status === 'PENDING_APPROVAL' ||
              ['PENDING', 'UNDER_REVIEW', 'REUPLOAD_REQUIRED'].includes(u.verificationStatus || '')
          )
        );
      } else {
        setPendingUsers([]);
      }
    } catch {
      setError('Could not reach Construction API');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function reviewPayment(id: string, action: 'APPROVE' | 'REJECT') {
    setBusy(id + action);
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
      setBusy('');
    }
  }

  async function setUserStatus(id: string, status: string) {
    setBusy(id);
    try {
      const res = await fetch('/api/construction/clients', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json();
      if (!res.ok) alert(data.error || 'Failed');
      else await load();
    } catch {
      alert('Network error');
    } finally {
      setBusy('');
    }
  }

  const s = stats || {};
  const clients = s.totalClients ?? s.totalUsers ?? 0;
  const cards = [
    { label: 'Total Clients', value: loading ? '…' : String(clients), color: 'bg-blue-100 text-blue-700' },
    { label: 'Pending User Reviews', value: loading ? '…' : String(s.pendingReviews ?? 0), color: 'bg-amber-100 text-amber-700' },
    { label: 'Pending Payments', value: loading ? '…' : String(s.pendingPayments ?? 0), color: 'bg-orange-100 text-orange-700' },
    { label: 'Active Installment Plans', value: loading ? '…' : String(s.activeInstallments ?? 0), color: 'bg-indigo-100 text-indigo-700' },
    { label: 'Overdue Payments', value: loading ? '…' : String(s.overduePayments ?? 0), color: 'bg-red-100 text-red-700' },
    { label: 'Expiring Reservations', value: loading ? '…' : String(s.expiringReservations ?? 0), color: 'bg-yellow-100 text-yellow-800' },
    {
      label: 'Revenue',
      value: loading ? '…' : `₦${Number(s.revenue ?? 0).toLocaleString()}`,
      color: 'bg-green-100 text-green-700',
    },
  ];

  const nothingPending =
    !loading && pendingPayments.length === 0 && pendingUsers.length === 0 && !(Number(s.expiringReservations) > 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Admin dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Overview and items that need your attention</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/construction/sso"
            className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-500"
          >
            Open full Construction admin →
          </a>
          <button
            type="button"
            onClick={() => load()}
            className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl border bg-white text-sm font-medium"
          >
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <p className="font-semibold">APIs not connected</p>
          <p className="mt-1">{error}</p>
          <p className="mt-2 text-amber-800">
            On <strong>company-admin-login-pages</strong> set{' '}
            <code className="bg-amber-100 px-1 rounded">CONSTRUCTION_API_URL</code> and{' '}
            <code className="bg-amber-100 px-1 rounded">ADMIN_SERVICE_KEY</code>. On{' '}
            <strong>buildforge-construction</strong> set the same{' '}
            <code className="bg-amber-100 px-1 rounded">ADMIN_SERVICE_KEY</code>, then redeploy both.
          </p>
          <p className="mt-2">
            Meanwhile you can still use the full original panel:{' '}
            <a href="/api/construction/sso" className="underline font-medium">Open full Construction admin</a>
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold ${c.color}`}>•</div>
            <p className="mt-3 text-xl sm:text-2xl font-bold text-slate-900 break-words">{c.value}</p>
            <p className="text-xs sm:text-sm text-slate-500">{c.label}</p>
          </div>
        ))}
      </div>

      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b bg-slate-50">
          <h2 className="font-bold text-slate-900">Needs your action</h2>
        </div>
        <div className="p-4 sm:p-5 space-y-6">
          {nothingPending && (
            <p className="text-sm text-green-700 bg-green-50 border border-green-100 rounded-xl px-4 py-3">
              All caught up — nothing pending right now.
            </p>
          )}

          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-2">Pending payments</h3>
            {pendingPayments.length === 0 ? (
              <p className="text-sm text-slate-500">No data yet.</p>
            ) : (
              <ul className="space-y-2">
                {pendingPayments.slice(0, 8).map((p) => (
                  <li key={p.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border rounded-xl px-3 py-3 text-sm">
                    <div>
                      <p className="font-medium">₦{Number(p.amount).toLocaleString()}</p>
                      <p className="text-xs text-slate-500">{p.user?.email || '—'}</p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" disabled={!!busy} onClick={() => reviewPayment(p.id, 'APPROVE')} className="text-xs font-semibold bg-green-600 text-white px-3 py-2 rounded-lg">Approve</button>
                      <button type="button" disabled={!!busy} onClick={() => reviewPayment(p.id, 'REJECT')} className="text-xs font-semibold bg-red-600 text-white px-3 py-2 rounded-lg">Reject</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-700 mb-2">Pending client reviews</h3>
            {pendingUsers.length === 0 ? (
              <p className="text-sm text-slate-500">No data yet.</p>
            ) : (
              <ul className="space-y-2">
                {pendingUsers.slice(0, 8).map((u) => (
                  <li key={u.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border rounded-xl px-3 py-3 text-sm">
                    <div>
                      <p className="font-medium">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email} · {u.status} / {u.verificationStatus}</p>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" disabled={!!busy} onClick={() => setUserStatus(u.id, 'APPROVED')} className="text-xs font-semibold bg-green-600 text-white px-3 py-2 rounded-lg">Approve</button>
                      <button type="button" disabled={!!busy} onClick={() => setUserStatus(u.id, 'REJECTED')} className="text-xs font-semibold border border-red-200 text-red-600 px-3 py-2 rounded-lg">Reject</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/dashboard/construction/clients" className="text-xs text-blue-600 font-semibold mt-2 inline-block">
              Manage clients
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <Link href="/dashboard/construction/documents" className="border rounded-xl p-3 hover:bg-slate-50">
              <p className="font-semibold">Pending documents</p>
              <p className="text-xs text-slate-500">Review installment documents</p>
            </Link>
            <Link href="/dashboard/construction/reservations" className="border rounded-xl p-3 hover:bg-slate-50">
              <p className="font-semibold">Expiring reservations</p>
              <p className="text-xs text-slate-500">{s.expiringReservations ?? 0} holds ending soon</p>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
