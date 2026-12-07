'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';

const LOGO_URL =
  'https://raw.githubusercontent.com/WebDevNinja12/company-admin-login-pages/main/logo.png';

const mainNav = [
  { href: '/dashboard', label: 'Overview', exact: true },
  { href: '/dashboard/logistics', label: 'Logistics' },
  { href: '/dashboard/construction', label: 'Construction' },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  // Full-bleed Construction experience — hide central chrome
  const isConstruction = pathname.startsWith('/dashboard/construction');

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  }

  if (isConstruction) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800/80 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image
              src={LOGO_URL}
              alt="Hama logo"
              width={36}
              height={36}
              className="rounded-lg object-contain bg-white/5"
              priority
            />
            <div>
              <h1 className="text-base font-semibold tracking-tight">Hama Admin Portal</h1>
              <p className="text-xs text-slate-400">Central administration</p>
            </div>
          </div>

          <nav className="hidden sm:flex items-center gap-1">
            {mainNav.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    active
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button
            onClick={handleLogout}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium transition border border-slate-700/50"
          >
            Log out
          </button>
        </div>
      </header>

      {children}
    </div>
  );
}
