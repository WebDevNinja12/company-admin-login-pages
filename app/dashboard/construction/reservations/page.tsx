'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Reservation = {
  id: string;
  status: string;
  user?: { name?: string; email?: string };
  asset?: { title?: string; name?: string };
};

export default function ReservationsPage() {
  const [items, setItems] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/construction/reservations');
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed');
        setItems([]);
      } else {
        setItems(Array.isArray(data) ? data : []);
        setError('');
      }
    } catch {
      setError('Could not reach API');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function act(id: string, action: string) {
    setBusy(id);
    try {
      const res = await fetch('/api/construction/reservations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action }),
      });
      const data = await res.json();
      if (!res.ok) alert(data.error || 'Failed');
      else await load();
    } catch {
      alert('Network error');
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
          <Link href="/dashboard/construction" className="hover:text-slate-800">Dashboard</Link>
          <span>/</span>
          <span className="text-slate-800">Reservations</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Reservations</h1>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</div>
      )}

      <div className="rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Asset</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading && (
              <tr><td colSpan={4} className="px-4 py-10 text-center text-slate-400">Loading…</td></tr>
            )}
            {!loading && items.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-10 text-center text-slate-400">No reservations</td></tr>
            )}
            {items.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50/80">
                <td className="px-4 py-3">
                  <p className="font-medium">{r.user?.name || '—'}</p>
                  <p className="text-xs text-slate-500">{r.user?.email}</p>
                </td>
                <td className="px-4 py-3">{r.asset?.title || r.asset?.name || '—'}</td>
                <td className="px-4 py-3"><span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">{r.status}</span></td>
                <td className="px-4 py-3">
                  <div className="flex gap-1">
                    {r.status === 'PENDING' && (
                      <button type="button" disabled={!!busy} onClick={() => act(r.id, 'ACCEPT')} className="rounded-lg bg-emerald-50 text-emerald-700 px-2 py-1 text-xs font-medium">Accept</button>
                    )}
                    {!['CANCELLED', 'EXPIRED'].includes(r.status) && (
                      <button type="button" disabled={!!busy} onClick={() => act(r.id, 'CANCEL')} className="rounded-lg bg-rose-50 text-rose-700 px-2 py-1 text-xs font-medium">Cancel</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
