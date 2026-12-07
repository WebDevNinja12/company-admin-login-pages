'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function ConstructionWorkersPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/construction/workers');
        const data = await res.json();
        if (!res.ok) setError(data.error || 'Failed');
        else setRows(Array.isArray(data) ? data : data.workers || []);
      } catch {
        setError('Could not reach API');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashboard/construction" className="text-sm text-slate-500 hover:text-slate-800">← Dashboard</Link>
        <h1 className="text-2xl font-bold text-slate-900 mt-1">Workers</h1>
      </div>
      {error && <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm">{error}</div>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {loading && <p className="text-slate-400">Loading…</p>}
        {!loading && rows.length === 0 && <p className="text-slate-400">No workers yet.</p>}
        {rows.map((w) => (
          <div key={w.id} className="rounded-2xl bg-white border p-4 shadow-sm">
            <p className="font-semibold">{w.name || w.title || 'Worker'}</p>
            <p className="text-sm text-slate-500">{w.skill || w.trade || w.role || '—'}</p>
            <p className="text-xs text-slate-400 mt-1">{w.status || 'AVAILABLE'}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
