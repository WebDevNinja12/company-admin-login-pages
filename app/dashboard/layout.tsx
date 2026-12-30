'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

const LOGO_URL =
  'https://raw.githubusercontent.com/WebDevNinja12/company-admin-login-pages/main/logo.png';

type Me = {
  role?: string;
  isSuperAdmin?: boolean;
  name?: string;
  permissions?: Record<string, string>;
  mustChangePassword?: boolean;
};

const allNav = [
  { href: '/dashboard', label: 'Overview', exact: true },
  { href: '/dashboard/staff', label: 'Staff', superOnly: true },
  { href: '/dashboard/diagnostics', label: 'Diagnostics', superOnly: true },
  { href: '/dashboard/website', label: 'Website', superOnly: true },
  { href: '/dashboard/logistics', label: 'Logistics', superOnly: true },
  { href: '/dashboard/construction', label: 'Construction' },
  { href: '/dashboard/finance', label: 'Finance', superOnly: true },
  { href: '/dashboard/store', label: 'Store', superOnly: true },
  { href: '/dashboard/documents', label: 'Documents', task: 'documents' },
  { href: '/dashboard/support', label: 'Support', superOnly: true },
  { href: '/dashboard/hr', label: 'HR', superOnly: true },
  { href: '/dashboard/gps', label: 'GPS', superOnly: true },
  { href: '/dashboard/settings', label: 'Settings', superOnly: true },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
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
      .then((d) => {
        if (!d || d.error) return;
        setMe(d);
        if (d.mustChangePassword && !pathname.startsWith('/dashboard/change-password')) {
          router.replace('/dashboard/change-password');
        }
      })
      .catch(() => null);
  }, [pathname, router]);

  const mainNav = useMemo(() => {
    if (!me) return allNav.filter((n) => !n.superOnly);
    if (me.isSuperAdmin) return allNav;
    return allNav.filter((n) => {
      if (n.superOnly) return false;
      if (n.task) return !!me.permissions?.[n.task];
      if (n.href === '/dashboard/construction') {
        const keys = Object.keys(me.permissions || {});
        return keys.some((k) =>
          [
            'payments',
            'documents',
            'clients',
            'reservations',
            'services',
            'tools',
            'workers',
            'refunds',
            'qr',
            'reports',
            'activity',
          ].includes(k)
        );
      }
      return true;
    });
  }, [me]);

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

  if (pathname.startsWith('/dashboard/change-password')) {
    return <>{children}</>;
  }

  if (isSsoEntry) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen portal-bg text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-xl sticky top-0 z-20">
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
              <p className="text-[10px] text-slate-500 hidden sm:block">
                {me?.isSuperAdmin ? 'Super Admin' : me?.name || 'Staff'}
              </p>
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
                      ? 'bg-slate-800 text-white ring-1 ring-blue-500/30'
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
