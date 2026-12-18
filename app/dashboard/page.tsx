'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const projects = [
  {
    id: 'website',
    title: 'Main Website',
    description: 'Public company site — home, services, gallery, contact.',
    href: '/dashboard/website',
    color: 'from-cyan-500 to-blue-600',
    ring: 'group-hover:ring-cyan-500/30',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
    ),
  },
  {
    id: 'staff',
    title: 'Staff Users',
    description: 'Employees & agents only — not clients or store customers.',
    href: '/dashboard/staff',
    color: 'from-fuchsia-500 to-purple-600',
    ring: 'group-hover:ring-fuchsia-500/30',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
    ),
  },
  {
    id: 'logistics',
    title: 'Logistics',
    description: 'Shipments, vehicles, rentals, rides and payments.',
    href: '/dashboard/logistics',
    color: 'from-orange-500 to-amber-600',
    ring: 'group-hover:ring-orange-500/30',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m6.75 4.5v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v3.375m3-4.5V7.875c0-.621.504-1.125 1.125-1.125h1.5c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125H18" />
    ),
  },
  {
    id: 'construction',
    title: 'Construction',
    description: 'Clients, payments, tools, workers and site QR.',
    href: '/dashboard/construction',
    color: 'from-yellow-500 to-orange-600',
    ring: 'group-hover:ring-yellow-500/30',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 0h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
    ),
  },
  {
    id: 'finance',
    title: 'Finance',
    description: 'Company value, transactions, products and sectors.',
    href: '/dashboard/finance',
    color: 'from-emerald-500 to-teal-600',
    ring: 'group-hover:ring-emerald-500/30',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
    ),
  },
  {
    id: 'store',
    title: 'Enterprise Store',
    description: 'Products, orders, gallery and store settings.',
    href: '/dashboard/store',
    color: 'from-sky-500 to-blue-600',
    ring: 'group-hover:ring-sky-500/30',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 01.75-.75h3a.75.75 0 01.75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349M3.75 21V9.349m0 0a3.001 3.001 0 003.75-.615A2.993 2.993 0 009.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 002.25 1.016c.896 0 1.7-.393 2.25-1.015a3.001 3.001 0 003.75.614m-16.5 0a3.004 3.004 0 01-.621-4.72l1.189-1.19A1.5 1.5 0 015.378 3h13.243a1.5 1.5 0 011.06.44l1.19 1.189a3 3 0 01-.621 4.72M6.75 18h3.75a.75.75 0 00.75-.75V13.5a.75.75 0 00-.75-.75H6.75a.75.75 0 00-.75.75v3.75c0 .414.336.75.75.75z" />
    ),
  },
  {
    id: 'documents',
    title: 'Document System',
    description: 'Quotes, invoices, receipts, customers and reports.',
    href: '/dashboard/documents',
    color: 'from-violet-500 to-purple-600',
    ring: 'group-hover:ring-violet-500/30',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    ),
  },
  {
    id: 'support',
    title: 'Support Chat',
    description: 'Live chat staff dashboard — chats, bot, call-backs.',
    href: '/dashboard/support',
    color: 'from-teal-500 to-cyan-600',
    ring: 'group-hover:ring-teal-500/30',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 8.511c.884.284 1.5 1.128 1.5 2.097v4.286c0 1.136-.847 2.1-1.98 2.193-.34.027-.68.052-1.02.072v3.091l-3-3c-1.354 0-2.694-.055-4.02-.163a2.115 2.115 0 01-.825-.242m9.345-8.334a2.126 2.126 0 00-.476-.095 48.64 48.64 0 00-8.048 0c-1.131.094-1.976 1.057-1.976 2.192v4.286c0 .837.46 1.58 1.155 1.951m9.345-8.334V6.637c0-1.621-1.152-3.026-2.76-3.235A48.455 48.455 0 0011.25 3c-2.115 0-4.198.137-6.24.402-1.608.209-2.76 1.614-2.76 3.235v6.226c0 1.621 1.152 3.026 2.76 3.235.577.075 1.157.14 1.74.194V21l4.155-4.155" />
    ),
  },
  {
    id: 'hr',
    title: 'HR',
    description: 'Employees, payroll, leave, attendance and recruitment.',
    href: '/dashboard/hr',
    color: 'from-indigo-500 to-blue-700',
    ring: 'group-hover:ring-indigo-500/30',
    icon: (
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
    ),
  },
  {
    id: 'gps',
    title: 'GPS / Nav',
    description: 'Live device tracking, geofences, trips and alerts.',
    href: '/dashboard/gps',
    color: 'from-rose-500 to-pink-600',
    ring: 'group-hover:ring-rose-500/30',
    icon: (
      <>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
      </>
    ),
  },
];

export default function AdminDashboard() {
  const [lockedMap, setLockedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch('/api/admin/me')
      .then((r) => r.json())
      .then((data) => {
        const map: Record<string, boolean> = {};
        for (const m of data.modules || []) map[m.id] = !!m.locked;
        setLockedMap(map);
      })
      .catch(() => {});
  }, []);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-blue-400/90 uppercase tracking-wider mb-1">Overview</p>
          <h2 className="text-2xl font-semibold tracking-tight text-white">Business modules</h2>
          <p className="text-sm text-slate-400 mt-1.5 max-w-xl">
            Website, staff directory, and product admins in one place. Staff Users is for employees only — not
            clients.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Link
            href="/dashboard/staff"
            className="inline-flex items-center gap-1.5 rounded-full bg-fuchsia-500/15 text-fuchsia-300 px-3 py-1.5 border border-fuchsia-500/30 hover:bg-fuchsia-500/25 transition"
          >
            Staff users
          </Link>
          <Link
            href="/dashboard/settings"
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 text-slate-300 px-3 py-1.5 border border-slate-700 hover:bg-slate-700 transition"
          >
            Settings
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {projects.map((project) => {
          const locked = !!lockedMap[project.id];
          return (
            <Link
              key={project.title}
              href={locked ? '/dashboard/settings?locked=' + project.id : project.href}
              className={`group card-hover relative text-left p-5 rounded-2xl bg-slate-900/60 border border-slate-800/90 ring-1 ring-transparent ${project.ring} block ${
                locked ? 'opacity-70' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-br ${project.color} flex items-center justify-center shadow-lg shrink-0`}
                >
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                    {project.icon}
                  </svg>
                </div>
                <span
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                    locked
                      ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                      : 'bg-slate-800 text-slate-400 border-slate-700/50 group-hover:text-slate-300'
                  }`}
                >
                  {locked ? 'Locked' : 'Open →'}
                </span>
              </div>
              <h3 className="font-semibold text-slate-100 group-hover:text-white transition">{project.title}</h3>
              <p className="text-sm text-slate-500 mt-1.5 leading-relaxed group-hover:text-slate-400 transition">
                {project.description}
              </p>
            </Link>
          );
        })}
      </div>

      <p className="mt-10 text-center text-[11px] text-slate-600">
        Hama Enterprise Ng · Secure device-gated access
      </p>
    </main>
  );
}
