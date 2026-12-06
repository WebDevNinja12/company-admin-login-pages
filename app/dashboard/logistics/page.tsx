'use client';

import Link from 'next/link';

const kpis = [
  { label: 'Revenue (today)', value: '—', sub: 'Connect API' },
  { label: 'Pending payments', value: '—', sub: 'Needs attention' },
  { label: 'Active shipments', value: '—', sub: 'In transit' },
  { label: 'Open support', value: '—', sub: 'Tickets' },
];

const modules = [
  {
    title: 'Pending Payments',
    description: 'Review and approve bank transfers & payment proofs',
    href: '/dashboard/logistics/payments',
    color: 'from-amber-500 to-orange-600',
  },
  {
    title: 'Shipments',
    description: 'Track and manage all customer shipments',
    href: '/dashboard/logistics/shipments',
    color: 'from-blue-500 to-cyan-600',
  },
  {
    title: 'Vehicles',
    description: 'Manage vehicle listings for sale and rent',
    href: '/dashboard/logistics/vehicles',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    title: 'Rental Fleet',
    description: 'Active rentals, returns and availability',
    href: '/dashboard/logistics/rentals',
    color: 'from-violet-500 to-purple-600',
  },
  {
    title: 'Orders',
    description: 'Vehicle sales and installment orders',
    href: '/dashboard/logistics/orders',
    color: 'from-pink-500 to-rose-600',
  },
  {
    title: 'Customers',
    description: 'Customer accounts, wallets and activity',
    href: '/dashboard/logistics/customers',
    color: 'from-indigo-500 to-blue-600',
  },
  {
    title: 'Support',
    description: 'Customer support tickets',
    href: '/dashboard/logistics/support',
    color: 'from-red-500 to-orange-600',
  },
  {
    title: 'Settings',
    description: 'Logistics system settings',
    href: '/dashboard/logistics/settings',
    color: 'from-slate-500 to-slate-700',
  },
];

export default function LogisticsAdminPage() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-slate-400 mb-2">
          <Link href="/dashboard" className="hover:text-white transition">Dashboard</Link>
          <span>/</span>
          <span className="text-slate-200">Logistics</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">Logistics Admin</h1>
        <p className="text-sm text-slate-400 mt-1">
          Manage shipments, vehicles, rentals, payments and customers for Hama Logistics.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              {kpi.label}
            </p>
            <p className="mt-1 text-2xl font-bold text-white">{kpi.value}</p>
            <p className="mt-1 text-xs text-slate-500">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Modules */}
      <div className="mb-6">
        <h2 className="text-lg font-medium mb-4">Modules</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {modules.map((mod) => (
            <Link
              key={mod.title}
              href={mod.href}
              className="group rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-600 p-5 transition block"
            >
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${mod.color} flex items-center justify-center mb-4 shadow-lg`}
              >
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                </svg>
              </div>
              <h3 className="font-medium text-slate-100 group-hover:text-white">
                {mod.title}
              </h3>
              <p className="text-sm text-slate-400 mt-1 leading-relaxed">
                {mod.description}
              </p>
            </Link>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-6 text-center">
        <p className="text-sm text-slate-400">
          This section is ready. Next step: connect to the <strong className="text-slate-200">hama-logistics</strong> API
          so real data (shipments, vehicles, payments) appears here.
        </p>
      </div>
    </main>
  );
}
