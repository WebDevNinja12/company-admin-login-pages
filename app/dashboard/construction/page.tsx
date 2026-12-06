'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Stats = {
  totalClients?: number;
  totalUsers?: number;
  pendingReviews?: number;
  underReview?: number;
  activeReservations?: number;
  activeInstallments?: number;
  expiringReservations?: number;
  pendingPayments?: number;
  overduePayments?: number;
  toolRentals?: number;
  revenue?: number | string;
};

export default function ConstructionDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/construction/overview');
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load');
        setStats(null);
      } else {
        setStats(data.stats || data);
        setError('');
      }
    } catch {
      setError('Could not reach Construction API');
      setStats(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const clients = stats?.totalClients ?? stats?.totalUsers ?? 0;
  const pendingReviews = stats?.pendingReviews ?? 0;
  const pendingPayments = stats?.pendingPayments ?? 0;
  const activeInstallments = stats?.activeInstallments ?? 0;
  const overdue = stats?.overduePayments ?? 0;
  const expiring = stats?.expiringReservations ?? 0;
  const revenue = Number(stats?.revenue ?? 0);

  const cards = [
    { label: 'Total Clients', value: loading ? '…' : String(clients), tone: 'bg-blue-50 text-blue-600' },
    { label: 'Pending User Reviews', value: loading ? '…' : String(pendingReviews), tone: 'bg-amber-50 text-amber-600' },
    { label: 'Pending Payments', value: loading ? '…' : String(pendingPayments), tone: 'bg-orange-50 text-orange-600' },
    { label: 'Active Installment Plans', value: loading ? '…' : String(activeInstallments), tone: 'bg-violet-50 text-violet-600' },
    { label: 'Overdue Payments', value: loading ? '…' : String(overdue), tone: 'bg-rose-50 text-rose-600' },
    { label: 'Expiring Reservations', value: loading ? '…' : String(expiring), tone: 'bg-yellow-50 text-yellow-700' },
    {
      label: 'Revenue',
      value: loading ? '…' : `₦${revenue.toLocaleString()}`,
      tone: 'bg-emerald-50 text-emerald-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Overview and items that need your attention
          </p>
        </div>
        <button
          type="button"
          onClick={() => load()}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <p className="font-medium">Could not load live data</p>
          <p className="mt-1">
            {error}. Set <code className="bg-amber-100 px-1 rounded">CONSTRUCTION_API_URL</code> and{' '}
            <code className="bg-amber-100 px-1 rounded">ADMIN_SERVICE_KEY</code>, and the same key on
            BuildForge.
          </p>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className="rounded-2xl bg-white border border-slate-100 shadow-sm p-4"
          >
            <div className={`w-9 h-9 rounded-xl ${c.tone} flex items-center justify-center text-sm font-bold mb-3`}>
              •
            </div>
            <p className="text-2xl font-bold text-slate-900">{c.value}</p>
            <p className="text-sm text-slate-500 mt-0.5">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5">
        <h2 className="font-semibold text-slate-900 mb-4">Needs your action</h2>

        {!loading && pendingPayments === 0 && pendingReviews === 0 && (
          <div className="rounded-xl bg-emerald-50 text-emerald-700 px-4 py-3 text-sm mb-4">
            All caught up — nothing pending right now.
          </div>
        )}

        <div className="space-y-4 text-sm">
          <div>
            <p className="font-medium text-slate-800">Pending payments</p>
            <p className="text-slate-500">
              {loading ? 'Loading…' : pendingPayments === 0 ? 'No data yet.' : `${pendingPayments} awaiting review`}
            </p>
            <Link href="/dashboard/construction/payments" className="text-blue-600 hover:underline text-sm">
              Open payments →
            </Link>
          </div>
          <div>
            <p className="font-medium text-slate-800">Pending client reviews</p>
            <p className="text-slate-500">
              {loading ? 'Loading…' : pendingReviews === 0 ? 'No data yet.' : `${pendingReviews} to review`}
            </p>
            <Link href="/dashboard/construction/clients" className="text-blue-600 hover:underline text-sm">
              Manage clients →
            </Link>
          </div>
        </div>

        <div className="mt-6 grid sm:grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-100 p-4">
            <p className="font-medium text-slate-800">Pending documents</p>
            <p className="text-sm text-slate-500 mt-1">Review installment documents</p>
          </div>
          <div className="rounded-xl border border-slate-100 p-4">
            <p className="font-medium text-slate-800">Expiring reservations</p>
            <p className="text-sm text-slate-500 mt-1">
              {loading ? '…' : `${expiring} holds ending soon`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
