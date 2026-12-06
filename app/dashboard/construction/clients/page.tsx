'use client';

import Link from 'next/link';

export default function ConstructionClientsPage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
          <Link href="/dashboard/construction" className="hover:text-slate-800">Dashboard</Link>
          <span>/</span>
          <span className="text-slate-800">Clients</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Clients</h1>
        <p className="text-sm text-slate-500 mt-1">
          Client list API will be wired next. Overview already uses live Construction stats.
        </p>
      </div>
      <div className="rounded-2xl bg-white border border-slate-100 shadow-sm p-8 text-center text-slate-500 text-sm">
        Open the full client tools on the Construction app while we expose the clients list API to this portal.
      </div>
    </div>
  );
}
