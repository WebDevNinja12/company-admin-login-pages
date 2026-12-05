'use client';

import { useRouter } from 'next/navigation';

const projects = [
  {
    title: 'Finance App',
    description: 'Parent company dashboard for Construction, InfoTech, Logistics and Product Sales.',
    href: 'https://github.com/WebDevNinja12/hama-finance-app',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    title: 'Enterprise Store',
    description: 'E-commerce store for physical goods. Orders, products, payments.',
    href: 'https://github.com/WebDevNinja12/hama-enterprise-store',
    color: 'from-blue-500 to-indigo-600',
  },
  {
    title: 'Logistics',
    description: 'Mobility & logistics platform – rides, shipments, fleet.',
    href: 'https://github.com/WebDevNinja12/hama-logistics',
    color: 'from-orange-500 to-amber-600',
  },
  {
    title: 'BuildForge Construction',
    description: 'Construction platform: assets, land, tools, workers, projects.',
    href: 'https://github.com/WebDevNinja12/buildforge-construction',
    color: 'from-yellow-500 to-orange-600',
  },
  {
    title: 'Document System',
    description: 'Quotes, Invoices and Receipts for Hama Enterprise Ng.',
    href: 'https://github.com/WebDevNinja12/hama-document-system',
    color: 'from-violet-500 to-purple-600',
  },
  {
    title: 'Chat Support',
    description: 'Live chat support system for customers.',
    href: 'https://github.com/WebDevNinja12/hama-chat-support',
    color: 'from-pink-500 to-rose-600',
  },
  {
    title: 'Swift Logistics',
    description: 'Flights, rides, car rental, goods shipment portals.',
    href: 'https://github.com/WebDevNinja12/swiftlogistics',
    color: 'from-cyan-500 to-blue-600',
  },
  {
    title: 'Hama Enterprise Website',
    description: 'Official company website.',
    href: 'https://github.com/WebDevNinja12/hama-enterprise-ng',
    color: 'from-slate-500 to-slate-700',
  },
];

export default function AdminDashboard() {
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="border-b border-slate-800/80 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">Hama Admin Control Panel</h1>
              <p className="text-xs text-slate-400">Central admin access for all projects</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium transition border border-slate-700/50"
          >
            Log out
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h2 className="text-xl font-semibold">Welcome back</h2>
          <p className="text-sm text-slate-400 mt-1">
            Select a project to open its admin area. All admin logins are centralized here.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {projects.map((project) => (
            <a
              key={project.title}
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group text-left p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-600 hover:bg-slate-900 transition focus:outline-none focus:ring-2 focus:ring-blue-500/40 block"
            >
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${project.color} flex items-center justify-center mb-4 shadow-lg`}>
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                </svg>
              </div>
              <h3 className="font-medium text-slate-100 mb-1 group-hover:text-white">{project.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{project.description}</p>
            </a>
          ))}
        </div>

        <p className="text-xs text-slate-500 mt-10 text-center">
          Tip: After you deploy each project, replace the GitHub links with the real live admin URLs.
        </p>
      </main>
    </div>
  );
}
