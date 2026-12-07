'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const LOGO =
  'https://raw.githubusercontent.com/WebDevNinja12/company-admin-login-pages/main/logo.png';

const PRIMARY = [
  { href: '/dashboard/construction', label: 'Dashboard', exact: true },
  { href: '/dashboard/construction/clients', label: 'Clients' },
  { href: '/dashboard/construction/payments', label: 'Payments' },
  { href: '/dashboard/construction/scan', label: 'Scan QR' },
  { href: '/dashboard/construction/finished-projects', label: 'Finished Projects' },
  { href: '/dashboard/construction/services', label: 'Services' },
  { href: '/dashboard/construction/tools', label: 'Tools' },
];

const MORE = [
  { href: '/dashboard/construction/tool-returns', label: 'Tool returns' },
  { href: '/dashboard/construction/reservations', label: 'Reservations' },
  { href: '/dashboard/construction/installments', label: 'Installment Plans' },
  { href: '/dashboard/construction/workers', label: 'Workers' },
  { href: '/dashboard/construction/documents', label: 'Documents' },
  { href: '/dashboard/construction/cancellations', label: 'Cancellations & Refunds' },
  { href: '/dashboard/construction/quotes', label: 'Quotes' },
  { href: '/dashboard/construction/deals', label: 'Project Deals' },
  { href: '/dashboard/construction/reports', label: 'Reports' },
  { href: '/dashboard/construction/settings', label: 'Settings' },
  { href: '/dashboard/construction/activity', label: 'Activity Log' },
];

const ALL = [...PRIMARY, ...MORE];

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact || href === '/dashboard/construction') return pathname === href;
  return pathname === href || pathname.startsWith(href + '/');
}

export default function ConstructionLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const pageTitle = ALL.find((i) => isActive(pathname, i.href, i.exact))?.label || 'Admin';

  function NavLink({ href, label, exact }: { href: string; label: string; exact?: boolean }) {
    const active = isActive(pathname, href, exact);
    return (
      <Link
        href={href}
        onClick={() => setOpen(false)}
        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
          active
            ? 'bg-blue-600 text-white shadow-sm'
            : 'text-slate-300 hover:bg-white/10 hover:text-white'
        }`}
      >
        {label}
      </Link>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex text-slate-900">
      <aside className="hidden lg:flex lg:flex-col w-64 bg-[#0b1220] text-white shrink-0">
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <Image src={LOGO} alt="Hama" width={36} height={36} className="h-9 w-9 object-contain rounded-lg bg-white/5" />
            <div>
              <p className="font-bold text-sm tracking-wide leading-tight">Hama Construction</p>
              <p className="text-[11px] text-slate-400">Admin console</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {PRIMARY.map((item) => (
            <NavLink key={item.href} href={item.href} label={item.label} exact={item.exact} />
          ))}
          <p className="text-[10px] uppercase tracking-wider text-slate-500 px-3 pt-4 pb-1">More</p>
          {MORE.map((item) => (
            <NavLink key={item.href} href={item.href} label={item.label} />
          ))}
        </nav>
        <div className="p-3 border-t border-white/10 space-y-2">
          <a
            href="/api/construction/sso"
            className="block w-full text-center rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold py-2.5"
          >
            Open full Construction admin
          </a>
          <Link href="/dashboard" className="block text-center text-xs text-slate-400 hover:text-white py-1">
            ← Back to central portal
          </Link>
          <p className="text-xs text-slate-500 text-center">Staff session</p>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
          <div className="flex items-center justify-between gap-3 px-4 h-14">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-sm font-medium"
                onClick={() => setOpen(true)}
              >
                Menu
              </button>
              <h1 className="font-semibold text-slate-900 truncate">{pageTitle}</h1>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="/api/construction/sso"
                className="hidden sm:inline-flex rounded-lg bg-blue-600 text-white text-xs font-semibold px-3 py-2 hover:bg-blue-500"
              >
                Full admin →
              </a>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">Hama Admin</span>
            </div>
          </div>
          <div className="lg:hidden flex gap-1 overflow-x-auto px-2 pb-2">
            {PRIMARY.map((item) => {
              const active = isActive(pathname, item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold ${
                    active ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} aria-label="Close" />
          <div className="absolute left-0 top-0 bottom-0 w-72 bg-[#0b1220] text-white p-3 overflow-y-auto">
            <div className="flex justify-between items-center mb-3">
              <p className="font-bold text-sm">Menu</p>
              <button type="button" onClick={() => setOpen(false)} className="p-2 text-sm">Close</button>
            </div>
            {ALL.map((item) => (
              <NavLink key={item.href} href={item.href} label={item.label} exact={item.exact} />
            ))}
            <a href="/api/construction/sso" className="mt-4 block text-center rounded-xl bg-blue-600 py-2.5 text-xs font-semibold">
              Open full Construction admin
            </a>
            <Link href="/dashboard" className="block text-center text-xs text-slate-400 py-3" onClick={() => setOpen(false)}>
              ← Central portal
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
