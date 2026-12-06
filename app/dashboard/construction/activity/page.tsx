'use client';

import { useCallback, useEffect, useState } from 'react';
import { Banner, Card, EmptyRow, PageHeader, btnGhost, callApi, fmtDate, th, thead } from '../_ui';

type Log = { id: string; action: string; entity?: string | null; entityId?: string | null; details?: string | null; createdAt: string; admin?: { name?: string; email?: string } | null };

export default function ConstructionActivityPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const r = await callApi('activity?limit=200');
    if (r.ok) {
      setLogs(Array.isArray(r.data?.logs) ? r.data.logs : []);
      setError('');
    } else {
      setLogs([]);
      setError(r.error);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity Log"
        subtitle="Every admin action: who did what, and when"
        action={<button onClick={load} className={btnGhost}>Refresh</button>}
      />
      {error && <Banner kind="error">{error}</Banner>}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className={thead}>
              <tr>
                <th className={th}>When</th>
                <th className={th}>Admin</th>
                <th className={th}>Action</th>
                <th className={th}>Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              <EmptyRow cols={4} loading={loading} text="No activity recorded yet." />
              {!loading && logs.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/80 align-top">
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{fmtDate(l.createdAt)}</td>
                  <td className="px-4 py-3 text-slate-600">{l.admin?.name || l.admin?.email || '—'}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{l.action.replace(/_/g, ' ')}</p>
                    {l.entity && <p className="text-xs text-slate-500">{l.entity}{l.entityId ? ` · ${l.entityId}` : ''}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500 max-w-md break-words">{l.details ? l.details.slice(0, 300) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
