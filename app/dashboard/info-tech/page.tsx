'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function InfoTechEntryPage() {
  useEffect(() => {
    window.location.href = '/api/info-tech/open';
  }, []);

  return (
    <div className="portal-bg min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl bg-slate-900/80 border border-slate-800 p-8 text-center shadow-2xl shadow-black/40">
        <div className="mx-auto mb-5 h-11 w-11 rounded-full border-2 border-amber-500 border-t-transparent animate-spin" />
        <h1 className="text-lg font-semibold text-white">Opening Info Tech…</h1>
        <p className="text-sm text-slate-400 mt-2 leading-relaxed">
          Public IT division site (websites, apps, service requests). Not a staff SSO login.
        </p>
        <a
          href="/api/info-tech/open"
          className="inline-block mt-7 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 text-sm font-semibold px-5 py-2.5 transition"
        >
          Continue
        </a>
        <div className="mt-5">
          <Link href="/dashboard" className="text-xs text-slate-500 hover:text-slate-300 transition">
            ← Back to portal
          </Link>
        </div>
      </div>
    </div>
  );
}
