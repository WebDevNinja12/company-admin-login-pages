'use client';

import Link from 'next/link';

export default function ScanPage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
          <Link href="/dashboard/construction" className="hover:text-slate-800">Dashboard</Link>
          <span>/</span>
          <span className="text-slate-800">Scan QR</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Scan QR</h1>
        <p className="text-sm text-slate-500 mt-1">QR scanning uses the device camera on the Construction app.</p>
      </div>
      <div className="rounded-2xl bg-white border border-slate-100 shadow-sm p-8 text-center">
        <p className="text-slate-600 text-sm mb-4">Open the full scanner on Hama Construction for camera access.</p>
        <a
          href="https://buildforge-construction.vercel.app/admin/scan"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex rounded-xl bg-blue-600 text-white px-4 py-2 text-sm font-medium"
        >
          Open Scan QR on Construction →
        </a>
      </div>
    </div>
  );
}
