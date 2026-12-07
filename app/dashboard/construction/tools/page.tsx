'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function ConstructionToolsPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/construction/tools');
        const data = await res.json();
        if (!res.ok) setError(data.error || 'Failed');
        else setRows(Array.isArray(data) ? data : data.tools || []);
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
        <h1 className="text-2xl font-bold text-slate-900 mt-1">Tools inventory</h1>
      </div>
      {error && <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm">{error}</div>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {loading && <p className="text-slate-400">Loading…</p>}
        {!loading && rows.length === 0 && <p className="text-slate-400">No tools listed.</p>}
        {rows.map((t) => (
          <div key={t.id} className="rounded-2xl bg-white border p-4 shadow-sm">
            <p className="font-semibold">{t.name || t.title}</p>
            <p className="text-sm text-slate-500">Qty: {t.quantity ?? t.stock ?? '—'}</p>
            <p className="text-sm text-slate-600 mt-1">
              {t.dailyRate != null ? `₦${Number(t.dailyRate).toLocaleString()}/day` : null}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
