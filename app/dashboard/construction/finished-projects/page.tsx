'use client';

import Link from 'next/link';

export default function FinishedProjectsPage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
          <Link href="/dashboard/construction" className="hover:text-slate-800">
            Dashboard
          </Link>
          <span>/</span>
          <span className="text-slate-800">Finished Projects</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Finished Projects</h1>
      </div>
      <div className="rounded-2xl bg-white border border-slate-100 p-8 text-center text-sm text-slate-600">
        <p className="mb-4">Managed in the Construction app. Full API wiring can be added next.</p>
        <a
          href="https://buildforge-construction.vercel.app/admin/finished-projects"
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline"
        >
          Open on Construction →
        </a>
      </div>
    </div>
  );
}
