'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function DocumentsEntryPage() {
  useEffect(() => {
    window.location.href = '/api/documents/sso';
  }, []);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl bg-slate-900 border border-slate-800 p-8 text-center">
        <div className="mx-auto mb-4 h-10 w-10 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
        <h1 className="text-lg font-semibold text-white">Opening Document System…</h1>
        <p className="text-sm text-slate-400 mt-2">
          Signing you into quotes, invoices and receipts.
        </p>
        <a
          href="/api/documents/sso"
          className="inline-block mt-6 rounded-xl bg-violet-500 hover:bg-violet-400 text-white text-sm font-semibold px-4 py-2.5"
        >
          Open Document System
        </a>
        <div className="mt-4">
          <Link href="/dashboard" className="text-xs text-slate-500 hover:text-slate-300">
            ← Back to portal
          </Link>
        </div>
        <p className="mt-6 text-[11px] text-slate-600 leading-relaxed">
          Set the same <code className="text-slate-400">ADMIN_SERVICE_KEY</code> on the portal and{' '}
          <code className="text-slate-400">hama-document-system</code>, and ensure{' '}
          <code className="text-slate-400">SUPABASE_SERVICE_ROLE_KEY</code> is set on Documents.
        </p>
      </div>
    </div>
  );
}
