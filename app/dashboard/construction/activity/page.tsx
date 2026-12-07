'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function ConstructionActivityPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/construction/activity');
        const data = await res.json();
        if (!res.ok) setError(data.error || 'Failed');
        else setRows(Array.isArray(data) ? data : data.logs || data.activity || []);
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
        <Link href="/dashboard/construction" className="text-sm text-slate-500">← Dashboard</Link>
        <h1 className="text-2xl font-bold text-slate-900 mt-1">Activity log</h1>
      </div>
      {error && <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm">{error}</div>}
      <div className="rounded-2xl bg-white border shadow-sm divide-y">
        {loading && <p className="p-6 text-slate-400">Loading…</p>}
        {!loading && rows.length === 0 && <p className="p-6 text-slate-400">No activity yet.</p>}
        {rows.map((r, i) => (
          <div key={r.id || i} className="px-4 py-3 text-sm">
            <p className="font-medium text-slate-900">{r.action || r.type || 'Event'}</p>
            <p className="text-xs text-slate-500">
              {r.adminName || r.admin?.name || r.adminEmail || 'Admin'} ·{' '}
              {r.createdAt ? new Date(r.createdAt).toLocaleString() : ''}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
