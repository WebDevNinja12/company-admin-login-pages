'use client';

import Link from 'next/link';

export default function FinishedProjectsPage() {
  return (
    <Placeholder title="Finished Projects" path="finished-projects" />
  );
}

function Placeholder({ title, path }: { title: string; path: string }) {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
          <Link href="/dashboard/construction" className="hover:text-slate-800">Dashboard</Link>
          <span>/</span>
          <span className="text-slate-800">{title}</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      </div>
      <div className="rounded-2xl bg-white border p-8 text-center text-sm text-slate-600">
        <p is managed in the Construction app. Deep API wiring can be added next.
        <div className="mt-4">
          <a href={`https://buildforge-construction.vercel.app/admin/${path}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
            Open on Construction →
          </a>
        </div>
      </div>
    </div>
  );
}
