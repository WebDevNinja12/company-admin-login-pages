'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function ConstructionEntryPage() {
  useEffect(() => {
    window.location.replace('/api/construction/sso');
  }, []);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl bg-slate-900 border border-slate-800 p-8 text-center">
        <div className="mx-auto mb-4 h-10 w-10 rounded-full border-2 border-amber-500 border-t-transparent animate-spin" />
        <h1 className="text-lg font-semibold text-white">Opening Construction admin…</h1>
        <p className="text-sm text-slate-400 mt-2">
          You will land on the full Hama Construction panel (same UI and features as the original).
        </p>
        <a
          href="/api/construction/sso"
          className="inline-block mt-6 text-sm font-medium text-amber-400 hover:underline"
        >
          Continue if you are not redirected
        </a>
        <div className="mt-4">
          <Link href="/dashboard" className="text-xs text-slate-500 hover:text-slate-300">
            ← Back to portal
          </Link>
        </div>
      </div>
    </div>
  );
}
