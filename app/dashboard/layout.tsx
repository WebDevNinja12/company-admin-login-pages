'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';

const LOGO_URL =
  'https://raw.githubusercontent.com/WebDevNinja12/company-admin-login-pages/main/logo.png';

const mainNav = [
  { href: '/dashboard', label: 'Overview', exact: true },
  { href: '/dashboard/website', label: 'Website' },
  { href: '/dashboard/staff', label: 'Staff' },
  { href: '/dashboard/logistics', label: 'Logistics' },
  { href: '/dashboard/construction', label: 'Construction' },
  { href: '/dashboard/finance', label: 'Finance' },
  { href: '/dashboard/store', label: 'Store' },
  { href: '/dashboard/documents', label: 'Documents' },
  { href: '/dashboard/support', label: 'Support' },
  { href: '/dashboard/hr', label: 'HR' },
  { href: '/dashboard/gps', label: 'GPS' },
  { href: '/dashboard/settings', label: 'Settings' },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const isSsoEntry =
    pathname.startsWith('/dashboard/construction') ||
    pathname.startsWith('/dashboard/logistics') ||
    pathname.startsWith('/dashboard/finance') ||
    pathname.startsWith('/dashboard/store') ||
    pathname.startsWith('/dashboard/documents') ||
    pathname.startsWith('/dashboard/support') ||
    pathname.startsWith('/dashboard/hr') ||
    pathname.startsWith('/dashboard/gps') ||
    pathname.startsWith('/dashboard/website');

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  }

  if (isSsoEntry) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen portal-bg text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Image
              src={LOGO_URL}
              alt="Hama"
              width={32}
              height={32}
              className="rounded-lg object-contain shrink-0"
              priority
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold tracking-tight truncate">Hama Admin</p>
              <p className="text-[10px] text-slate-500 hidden sm:block">Enterprise portal</p>
            </div>
          </div>

          <nav className="hidden xl:flex items-center gap-0.5 overflow-x-auto">
            {mainNav.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-2 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap transition ${
                    active
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button
            onClick={handleLogout}
            className="shrink-0 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-xs font-medium transition border border-slate-700/60 text-slate-200"
          >
            Log out
          </button>
        </div>

        <div className="xl:hidden border-t border-slate-800/60 px-3 py-2 flex gap-1 overflow-x-auto">
          {mainNav.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap ${
                  active ? 'bg-slate-800 text-white' : 'text-slate-400'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </header>

      {children}
    </div>
  );
}
