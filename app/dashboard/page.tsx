'use client';

import Link from 'next/link';

const projects = [
  {
    title: 'Logistics',
    description: 'Shipments, vehicles, rentals, payments & customers.',
    href: '/dashboard/logistics',
    color: 'from-orange-500 to-amber-600',
    ready: true,
  },
  {
    title: 'Construction',
    description: 'Full Hama Construction admin — dashboard, clients, payments, tools & more.',
    href: '/dashboard/construction',
    color: 'from-yellow-500 to-orange-600',
    ready: true,
    sso: '/api/construction/sso',
  },
  {
    title: 'Finance App',
    description: 'Parent company dashboard for all business units.',
    href: 'https://hama-finance-app.vercel.app/',
    color: 'from-emerald-500 to-teal-600',
    external: true,
  },
  {
    title: 'Enterprise Store',
    description: 'E-commerce store admin – products, orders, payments.',
    href: 'https://hama-enterprise-store.vercel.app/admin/login',
    color: 'from-blue-500 to-indigo-600',
    external: true,
  },
];

export default function AdminDashboard() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h2 className="text-xl font-semibold">Welcome back</h2>
        <p className="text-sm text-slate-400 mt-1">
          Select a module. Construction supports a light panel here or the full original admin.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {projects.map((project) => {
          const className =
            'group text-left p-6 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-600 hover:bg-slate-900 transition block';

          const content = (
            <>
              <div
                className={`w-11 h-11 rounded-xl bg-gradient-to-br ${project.color} flex items-center justify-center mb-4 shadow-lg`}
              >
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                </svg>
              </div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-medium text-slate-100 group-hover:text-white">{project.title}</h3>
                {project.ready && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-medium">
                    Inside
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">{project.description}</p>
              {'sso' in project && project.sso && (
                <p className="mt-3 text-xs text-amber-400/90">Also: open full original admin via SSO</p>
              )}
            </>
          );

          if (project.external) {
            return (
              <a key={project.title} href={project.href} target="_blank" rel="noopener noreferrer" className={className}>
                {content}
              </a>
            );
          }

          return (
            <Link key={project.title} href={project.href} className={className}>
              {content}
            </Link>
          );
        })}
      </div>
    </main>
  );
}
