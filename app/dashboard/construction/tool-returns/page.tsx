'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function ToolReturnsPage() {
  const [rentals, setRentals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/construction/tools?returns=1');
        const data = await res.json();
        if (!res.ok) setError(data.error || 'Failed');
        else setRentals(data.rentals || []);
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
        <h1 className="text-2xl font-bold text-slate-900">Tool returns</h1>
        <p className="text-sm text-slate-500">Active and confirmed tool rentals</p>
      </div>
      {error && <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</div>}
      <div className="rounded-2xl bg-white border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Tool</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading && <tr><td colSpan={3} className="px-4 py-10 text-center text-slate-400">Loading…</td></tr>}
            {!loading && rentals.length === 0 && <tr><td colSpan={3} className="px-4 py-10 text-center text-slate-400">No active rentals</td></tr>}
            {rentals.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3">{r.tool?.name || '—'}</td>
                <td className="px-4 py-3">{r.user?.name || r.user?.email || '—'}</td>
                <td className="px-4 py-3">{r.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
