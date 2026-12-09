'use client';

import { useEffect } from 'react';

/**
 * Construction module entry: hand off into the full native admin panel
 * hosted on this same domain via reverse-proxy rewrites.
 */
export default function ConstructionEntryPage() {
  useEffect(() => {
    window.location.replace('/api/construction/sso');
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl bg-white border border-slate-200 shadow-sm p-8 text-center">
        <div className="mx-auto mb-4 h-10 w-10 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
        <h1 className="text-lg font-semibold text-slate-900">Opening Construction admin…</h1>
        <p className="text-sm text-slate-500 mt-2">
          Loading the full Hama Construction panel on this portal.
        </p>
        <a
          href="/api/construction/sso"
          className="inline-block mt-6 text-sm font-medium text-blue-600 hover:underline"
        >
          Continue if you are not redirected
        </a>
      </div>
    </div>
  );
}
