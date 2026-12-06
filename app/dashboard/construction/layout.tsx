'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const nav = [
  { href: '/dashboard/construction', label: 'Dashboard', exact: true },
  { href: '/dashboard/construction/clients', label: 'Clients' },
  { href: '/dashboard/construction/payments', label: 'Payments' },
  { href: '/dashboard/construction/scan', label: 'Scan QR' },
  { href: '/dashboard/construction/finished-projects', label: 'Finished Projects' },
  { href: '/dashboard/construction/services', label: 'Services' },
  { href: '/dashboard/construction/tools', label: 'Tools' },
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

export default function ConstructionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-[calc(100vh-57px)] flex bg-[#f4f6fb] text-slate-900">
      {/* Dark sidebar like Hama Construction */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-[#0f172a] text-slate-200">
        <div className="px-5 py-4 border-b border-white/10 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-white text-xs font-bold">
            HC
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Hama Construction</p>
            <p className="text-xs text-slate-400">Admin console</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {nav.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`block rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="px-4 py-3 border-t border-white/10 text-xs text-slate-500">
          Staff session
        </div>
      </aside>

      <div className="min-w-0 flex-1 flex flex-col">
        {/* Top bar */}
        <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between">
          <p className="text-sm font-medium text-slate-600">Dashboard</p>
          <div className="flex items-center gap-2 text-sm">
            <span className="hidden sm:inline rounded-full bg-slate-100 px-3 py-1 text-slate-700">
              Hama Admin
            </span>
          </div>
        </div>

        {/* Mobile nav */}
        <div className="lg:hidden overflow-x-auto bg-[#0f172a] px-3 py-2 flex gap-1">
          {nav.slice(0, 6).map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium ${
                  active ? 'bg-blue-600 text-white' : 'text-slate-300'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex-1 p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
