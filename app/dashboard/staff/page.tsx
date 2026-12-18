'use client';

import Link from 'next/link';

/**
 * Staff control plane — company employees / agents only.
 * Clients, store customers, and public users are not managed here.
 */
const STAFF_AREAS = [
  {
    id: 'hr',
    title: 'HR employees & roles',
    description:
      'Create and edit staff accounts, roles (Super Admin, HR Manager, Division Head, Employee), passwords, leave, and payroll access.',
    href: '/dashboard/hr',
    tag: 'Primary staff directory',
    color: 'from-indigo-500 to-blue-700',
  },
  {
    id: 'support',
    title: 'Support agents',
    description:
      'Live-chat staff accounts that handle customer chats. Not end customers — only agents who reply.',
    href: '/dashboard/support',
    tag: 'Chat agents',
    color: 'from-teal-500 to-cyan-600',
  },
  {
    id: 'construction',
    title: 'Construction workers / site staff',
    description:
      'On-site and office staff in Construction (workers, tools, site access). Separate from paying clients.',
    href: '/dashboard/construction',
    tag: 'Site staff',
    color: 'from-yellow-500 to-orange-600',
  },
  {
    id: 'logistics',
    title: 'Logistics operators',
    description:
      'Internal logistics operators and fleet staff. Customer accounts stay in the Logistics product.',
    href: '/dashboard/logistics',
    tag: 'Operators',
    color: 'from-orange-500 to-amber-600',
  },
  {
    id: 'finance',
    title: 'Finance staff',
    description: 'Finance dashboard access for company staff (sector staff / admins), not external clients.',
    href: '/dashboard/finance',
    tag: 'Finance team',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'gps',
    title: 'GPS admin',
    description: 'Single admin session for device tracking. Not used by tracked clients/devices.',
    href: '/dashboard/gps',
    tag: 'Tracking admin',
    color: 'from-rose-500 to-pink-600',
  },
];

export default function StaffUsersPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="mb-8">
        <p className="text-xs font-medium text-blue-400/90 uppercase tracking-wider mb-1">People</p>
        <h2 className="text-2xl font-semibold tracking-tight text-white">Staff users</h2>
        <p className="text-sm text-slate-400 mt-1.5 max-w-2xl">
          Rework company staff from here. This hub opens the right admin tool for{' '}
          <span className="text-slate-200">employees, agents, and internal operators</span>.{' '}
          <span className="text-slate-500">Clients, store shoppers, and public visitors are not managed on this page.</span>
        </p>
      </div>

      <div className="mb-6 rounded-xl border border-slate-700/80 bg-slate-900/50 px-4 py-3 text-xs text-slate-400">
        <strong className="text-slate-300">Included:</strong> HR staff, support agents, construction workers,
        logistics operators, finance staff, GPS admin.
        <br />
        <strong className="text-slate-300">Excluded:</strong> Store customers, logistics customers, construction
        clients, website visitors.
      </div>

      <div className="space-y-3">
        {STAFF_AREAS.map((area) => (
          <Link
            key={area.id}
            href={area.href}
            className="group flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl bg-slate-900/60 border border-slate-800/90 p-4 sm:p-5 hover:border-slate-600 transition"
          >
            <div
              className={`w-11 h-11 rounded-xl bg-gradient-to-br ${area.color} flex items-center justify-center shrink-0 shadow-lg`}
            >
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                />
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h3 className="font-semibold text-slate-100 group-hover:text-white">{area.title}</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                  {area.tag}
                </span>
              </div>
              <p className="text-sm text-slate-500 leading-relaxed">{area.description}</p>
            </div>
            <span className="text-xs font-medium text-slate-500 group-hover:text-slate-300 shrink-0">Open →</span>
          </Link>
        ))}
      </div>

      <p className="mt-8 text-center text-[11px] text-slate-600">
        Staff data lives in each product (HR is the main directory). The portal is the single place to reach them.
      </p>
    </main>
  );
}
