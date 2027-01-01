'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Me = {
  name?: string;
  email?: string;
  isSuperAdmin?: boolean;
  role?: string;
};

const MODULES = [
  {
    href: '/dashboard/website',
    label: 'Main Website',
    desc: 'Public company site — home, services, contact',
    external: true,
  },
  { href: '/dashboard/logistics', label: 'Logistics', desc: 'Fleet, shipments, rentals' },
  { href: '/dashboard/construction', label: 'Construction', desc: 'Clients, payments, workers' },
  { href: '/dashboard/finance', label: 'Finance', desc: 'Ledger & sector money' },
  { href: '/dashboard/store', label: 'Store', desc: 'Commerce admin' },
  { href: '/dashboard/documents', label: 'Documents', desc: 'Quotes & invoices' },
  { href: '/dashboard/support', label: 'Support', desc: 'Chat & tickets' },
  { href: '/dashboard/hr', label: 'HR', desc: 'People & attendance' },
  { href: '/dashboard/gps', label: 'GPS', desc: 'Tracking' },
  {
    href: '/dashboard/info-tech',
    label: 'Info Tech',
    desc: 'Websites, apps & IT service requests',
    external: true,
  },
];

export default function DashboardHome() {
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    fetch('/api/admin/me')
      .then(async (r) => {
        const t = await r.text();
        if (!t.trim()) return null;
        try {
          return JSON.parse(t);
        } catch {
          return null;
        }
      })
      .then(setMe)
      .catch(() => setMe(null));
  }, []);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-wider text-blue-400/90">Hama Enterprise · Company Admin</p>
        <h1 className="text-2xl sm:text-3xl font-semibold text-white">
          {me?.name ? `Welcome, ${me.name}` : 'Command centre'}
        </h1>
        <p className="text-sm text-slate-400 max-w-2xl">
          Open the <strong className="text-slate-300">main public website</strong> or any sector admin
          from here. Staff access is managed under Staff.
        </p>
      </header>

      <section className="rounded-2xl border border-cyan-500/30 bg-gradient-to-br from-cyan-600/15 to-slate-900 p-5">
        <h2 className="text-lg font-semibold text-white">Main website</h2>
        <p className="mt-1 text-sm text-slate-300">
          Public site (hama-enterprise-ng) — not a staff login. Opens in this tab via secure redirect.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/dashboard/website"
            className="rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-cyan-400"
          >
            Open main website
          </Link>
          <a
            href="https://hama-enterprise-ng.vercel.app"
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-slate-600 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
          >
            Open in new tab
          </a>
        </div>
      </section>

      {me?.isSuperAdmin && (
        <section className="rounded-2xl border border-blue-500/30 bg-gradient-to-br from-blue-600/20 to-slate-900 p-5">
          <h2 className="text-lg font-semibold text-white">Enterprise access control</h2>
          <p className="mt-1 text-sm text-slate-300">
            View every connected system&apos;s staff and revoke or reactivate in one place.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/dashboard/staff"
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
            >
              Staff directory &amp; revoke
            </Link>
            <Link
              href="/dashboard/settings"
              className="rounded-xl border border-slate-600 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800"
            >
              Module locks &amp; password
            </Link>
          </div>
        </section>
      )}

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 mb-3">Sectors</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MODULES.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 hover:border-blue-500/40 transition"
            >
              <p className="font-semibold text-white">{m.label}</p>
              <p className="text-xs text-slate-500 mt-1">{m.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
