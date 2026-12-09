'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function ConstructionEntryPage() {
  const [error, setError] = useState('');

  useEffect(() => {
    // Prefer hard navigation so cookies set on Construction domain
    window.location.href = '/api/construction/sso';
  }, []);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl bg-slate-900 border border-slate-800 p-8 text-center">
        <div className="mx-auto mb-4 h-10 w-10 rounded-full border-2 border-amber-500 border-t-transparent animate-spin" />
        <h1 className="text-lg font-semibold text-white">Reconnecting Construction admin…</h1>
        <p className="text-sm text-slate-400 mt-2">
          Signing you into the full Hama Construction panel.
        </p>
        <a
          href="/api/construction/sso"
          className="inline-block mt-6 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 text-sm font-semibold px-4 py-2.5"
        >
          Open Construction admin
        </a>
        {error && <p className="mt-3 text-xs text-rose-400">{error}</p>}
        <div className="mt-4">
          <Link href="/dashboard" className="text-xs text-slate-500 hover:text-slate-300">
            ← Back to portal
          </Link>
        </div>
        <p className="mt-6 text-[11px] text-slate-600 leading-relaxed">
          If this fails, set the same <code className="text-slate-400">ADMIN_SERVICE_KEY</code> on both
          Vercel projects and redeploy.
        </p>
      </div>
    </div>
  );
}
