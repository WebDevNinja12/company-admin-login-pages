'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function LogisticsSupportPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/logistics/support');
        const data = await res.json();
        if (!res.ok) setError(data.error || 'Failed');
        else setRows(data.tickets || (Array.isArray(data) ? data : []));
      } catch {
        setError('Could not reach Logistics API');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashboard/logistics" className="text-sm text-slate-500">← Overview</Link>
        <h1 className="text-2xl font-bold mt-1">Support tickets</h1>
      </div>
      {error && <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm">{error}</div>}
      <div className="rounded-2xl bg-white border shadow-sm divide-y">
        {loading && <p className="p-6 text-slate-400">Loading…</p>}
        {!loading && rows.length === 0 && <p className="p-6 text-slate-400">No open tickets.</p>}
        {rows.map((t) => (
          <div key={t.id} className="px-4 py-3">
            <p className="font-medium">{t.subject || 'Ticket'}</p>
            <p className="text-sm text-slate-500 line-clamp-2">{t.message}</p>
            <p className="text-xs text-slate-400 mt-1">{t.status} · {t.createdAt ? new Date(t.createdAt).toLocaleString() : ''}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
