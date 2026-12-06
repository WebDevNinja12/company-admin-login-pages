'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const nav = [
  { href: '/dashboard/logistics', label: 'Overview', exact: true },
  { href: '/dashboard/logistics/payments', label: 'Pending payments' },
  { href: '/dashboard/logistics/shipments', label: 'Shipments' },
  { href: '/dashboard/logistics/vehicles', label: 'Vehicles' },
  { href: '/dashboard/logistics/rentals', label: 'Rentals' },
  { href: '/dashboard/logistics/orders', label: 'Orders' },
  { href: '/dashboard/logistics/customers', label: 'Customers' },
  { href: '/dashboard/logistics/support', label: 'Support' },
  { href: '/dashboard/logistics/settings', label: 'Settings' },
];

export default function LogisticsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-[calc(100vh-57px)] bg-slate-100 text-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <aside className="w-full lg:w-60 shrink-0">
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden sticky top-20">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">
                  HL
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Hama Logistics</p>
                  <p className="text-xs text-slate-500">Admin panel</p>
                </div>
              </div>
              <nav className="p-2 space-y-0.5">
                {nav.map((item) => {
                  const active = item.exact
                    ? pathname === item.href
                    : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                        active
                          ? 'bg-blue-600 text-white shadow-sm'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Main content */}
          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </div>
    </div>
  );
}
