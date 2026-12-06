'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Stats = {
  totalClients?: number;
  pendingReviews?: number;
  activeReservations?: number;
  pendingPayments?: number;
  overduePayments?: number;
  toolRentals?: number;
  revenue?: number | string;
};

export default function ConstructionOverviewPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/construction/overview');
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Failed to load overview');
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
    load();
  }, []);

  const kpis = [
    {
      label: 'Clients',
      value: loading ? '…' : stats ? String(stats.totalClients ?? 0) : '—',
    },
    {
      label: 'Pending reviews',
      value: loading ? '…' : stats ? String(stats.pendingReviews ?? 0) : '—',
    },
    {
      label: 'Active reservations',
      value: loading ? '…' : stats ? String(stats.activeReservations ?? 0) : '—',
    },
    {
      label: 'Pending payments',
      value: loading ? '…' : stats ? String(stats.pendingPayments ?? 0) : '—',
    },
    {
      label: 'Overdue',
      value: loading ? '…' : stats ? String(stats.overduePayments ?? 0) : '—',
    },
    {
      label: 'Tool rentals',
      value: loading ? '…' : stats ? String(stats.toolRentals ?? 0) : '—',
    },
    {
      label: 'Revenue',
      value: loading
        ? '…'
        : stats
          ? `₦${Number(stats.revenue ?? 0).toLocaleString()}`
          : '—',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Construction overview</h1>
        <p className="text-sm text-slate-500 mt-1">
          BuildForge – clients, reservations, payments and tools
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <p className="font-medium">Could not load live data</p>
          <p className="mt-1 text-amber-700">
            {error}. Set <code className="bg-amber-100 px-1 rounded">CONSTRUCTION_API_URL</code> and{' '}
            <code className="bg-amber-100 px-1 rounded">ADMIN_SERVICE_KEY</code> on this project, and the same
            service key on BuildForge, then redeploy.
          </p>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{k.label}</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{k.value}</p>
          </div>
        ))}
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-3">
          Quick actions
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { title: 'Clients', href: '/dashboard/construction/clients', desc: 'Approvals & verification' },
            { title: 'Reservations', href: '/dashboard/construction/reservations', desc: 'Assets & land deals' },
            { title: 'Payments', href: '/dashboard/construction/payments', desc: 'Pending approvals' },
            { title: 'Workers', href: '/dashboard/construction/workers', desc: 'Workforce management' },
            { title: 'Tools', href: '/dashboard/construction/tools', desc: 'Inventory & rentals' },
            { title: 'Reports', href: '/dashboard/construction/reports', desc: 'Business reports' },
          ].map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm hover:border-amber-300 hover:shadow transition block"
            >
              <p className="font-semibold text-slate-900">{item.title}</p>
              <p className="text-sm text-slate-500 mt-1">{item.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
