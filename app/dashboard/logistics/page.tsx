'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function LogisticsEntryPage() {
  useEffect(() => {
    window.location.href = '/api/logistics/sso';
  }, []);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl bg-slate-900 border border-slate-800 p-8 text-center">
        <div className="mx-auto mb-4 h-10 w-10 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
        <h1 className="text-lg font-semibold text-white">Opening Logistics admin…</h1>
        <p className="text-sm text-slate-400 mt-2">
          Signing you into the full Hama Logistics panel.
        </p>
        <a
          href="/api/logistics/sso"
          className="inline-block mt-6 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-900 text-sm font-semibold px-4 py-2.5"
        >
          Open Logistics admin
        </a>
        <div className="mt-4">
          <Link href="/dashboard" className="text-xs text-slate-500 hover:text-slate-300">
            ← Back to portal
          </Link>
        </div>
        <p className="mt-6 text-[11px] text-slate-600 leading-relaxed">
          Set the same <code className="text-slate-400">ADMIN_SERVICE_KEY</code> on the portal and{' '}
          <code className="text-slate-400">hama-logistics</code>, then redeploy both.
        </p>
      </div>
    </div>
  );
}
