'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Stats = {
  revenueToday: number | string;
  pendingPayments: number;
  activeShipments: number;
  openSupport: number;
};

export default function LogisticsOverviewPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/logistics/stats');
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Failed to load stats');
          setStats(null);
        } else {
          setStats(data);
          setError('');
        }
      } catch {
        setError('Could not reach Logistics API');
        setStats(null);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const kpis = [
    {
      label: 'Revenue (today)',
      value: loading ? '…' : stats ? `₦${Number(stats.revenueToday).toLocaleString()}` : '—',
    },
    {
      label: 'Pending payments',
      value: loading ? '…' : stats ? String(stats.pendingPayments) : '—',
    },
    {
      label: 'Active shipments',
      value: loading ? '…' : stats ? String(stats.activeShipments) : '—',
    },
    {
      label: 'Open support',
      value: loading ? '…' : stats ? String(stats.openSupport) : '—',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Welcome, Admin</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage bookings, payments and shipments from one place.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <p className="font-medium">Could not load live data</p>
          <p className="mt-1 text-amber-700">
            {error}. Check <code className="bg-amber-100 px-1 rounded">DATABASE_URL</code> on Logistics and{' '}
            <code className="bg-amber-100 px-1 rounded">LOGISTICS_API_URL</code> +{' '}
            <code className="bg-amber-100 px-1 rounded">ADMIN_SERVICE_KEY</code> on this project, then redeploy both.
          </p>
        </div>
      )}

      {/* KPI cards */}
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

      {/* Quick actions style like product */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-3">
          Quick actions
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { title: 'Pending payments', href: '/dashboard/logistics/payments', desc: 'Approve or reject proofs' },
            { title: 'Shipments', href: '/dashboard/logistics/shipments', desc: 'Track active deliveries' },
            { title: 'Vehicles', href: '/dashboard/logistics/vehicles', desc: 'Manage listings' },
            { title: 'Customers', href: '/dashboard/logistics/customers', desc: 'Accounts & wallets' },
            { title: 'Rentals', href: '/dashboard/logistics/rentals', desc: 'Active rental fleet' },
            { title: 'Support', href: '/dashboard/logistics/support', desc: 'Open tickets' },
          ].map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm hover:border-blue-300 hover:shadow transition block"
            >
              <p className="font-semibold text-slate-900">{item.title}</p>
              <p className="text-sm text-slate-500 mt-1">{item.desc}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Needs attention */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <h2 className="font-semibold text-slate-900">Needs attention</h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-600">
          <li>
            <Link href="/dashboard/logistics/payments" className="text-blue-600 hover:underline">
              Pending payments queue →
            </Link>
          </li>
          <li>
            <Link href="/dashboard/logistics/shipments" className="text-blue-600 hover:underline">
              Active shipments →
            </Link>
          </li>
          <li>
            <Link href="/dashboard/logistics/support" className="text-blue-600 hover:underline">
              Open support tickets →
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}
