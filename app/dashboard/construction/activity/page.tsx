'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Log = {
  id: string;
  action: string;
  entity?: string | null;
  entityId?: string | null;
  createdAt: string;
  admin?: { name?: string; email?: string } | null;
};

export default function ActivityPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/construction/activity?limit=100');
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Failed to load');
        } else {
          setLogs(data.logs || []);
        }
      } catch {
        setError('Could not reach API');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
          <Link href="/dashboard/construction" className="hover:text-slate-800">Dashboard</Link>
          <span>/</span>
          <span className="text-slate-800">Activity Log</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Activity Log</h1>
      </div>

      {error && <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</div>}

      <div className="rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">When</th>
              <th className="px-4 py-3">Admin</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Entity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading && <tr><td colSpan={4} className="px-4 py-10 text-center text-slate-400">Loading…</td></tr>}
            {!loading && logs.length === 0 && <tr><td colSpan={4} className="px-4 py-10 text-center text-slate-400">No activity yet</td></tr>}
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-3 text-slate-500">{new Date(l.createdAt).toLocaleString()}</td>
                <td className="px-4 py-3">{l.admin?.name || l.admin?.email || '—'}</td>
                <td className="px-4 py-3 font-medium">{l.action}</td>
                <td className="px-4 py-3 text-slate-600">{l.entity || '—'} {l.entityId ? `· ${l.entityId.slice(0, 8)}` : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
