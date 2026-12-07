'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Worker = {
  id: string;
  name: string;
  specialty: string;
  dailyRate: number | string;
  active?: boolean;
  location?: string | null;
};

export default function WorkersPage() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', specialty: '', dailyRate: '', location: '' });

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/construction/workers');
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed');
        setWorkers([]);
      } else {
        setWorkers(Array.isArray(data) ? data : []);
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

  async function addWorker(e: React.FormEvent) {
    e.preventDefault();
    setBusy('add');
    try {
      const res = await fetch('/api/construction/workers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          specialty: form.specialty,
          dailyRate: Number(form.dailyRate),
          location: form.location || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) alert(data.error || 'Failed');
      else {
        setShowAdd(false);
        setForm({ name: '', specialty: '', dailyRate: '', location: '' });
        await load();
      }
    } catch {
      alert('Network error');
    } finally {
      setBusy(null);
    }
  }

  async function remove(id: string) {
    if (!confirm('Deactivate this worker?')) return;
    setBusy(id);
    try {
      const res = await fetch(`/api/construction/workers?id=${id}`, { method: 'DELETE' });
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
            <Link href="/dashboard/construction" className="hover:text-slate-800">Dashboard</Link>
            <span>/</span>
            <span className="text-slate-800">Workers</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Workers</h1>
        </div>
        <button type="button" onClick={() => setShowAdd(!showAdd)} className="rounded-xl bg-blue-600 text-white px-4 py-2 text-sm font-medium">
          {showAdd ? 'Cancel' : 'Add worker'}
        </button>
      </div>

      {error && <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</div>}

      {showAdd && (
        <form onSubmit={addWorker} className="rounded-2xl bg-white border p-5 grid sm:grid-cols-2 gap-3">
          <input required placeholder="Name" className="rounded-lg border px-3 py-2 text-sm" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input required placeholder="Specialty" className="rounded-lg border px-3 py-2 text-sm" value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} />
          <input required type="number" placeholder="Daily rate" className="rounded-lg border px-3 py-2 text-sm" value={form.dailyRate} onChange={(e) => setForm({ ...form, dailyRate: e.target.value })} />
          <input placeholder="Location" className="rounded-lg border px-3 py-2 text-sm" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <button type="submit" disabled={busy === 'add'} className="sm:col-span-2 rounded-xl bg-blue-600 text-white py-2 text-sm">Create worker</button>
        </form>
      )}

      <div className="rounded-2xl bg-white border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Specialty</th>
              <th className="px-4 py-3">Rate</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading && <tr><td colSpan={4} className="px-4 py-10 text-center text-slate-400">Loading…</td></tr>}
            {!loading && workers.length === 0 && <tr><td colSpan={4} className="px-4 py-10 text-center text-slate-400">No workers</td></tr>}
            {workers.map((w) => (
              <tr key={w.id}>
                <td className="px-4 py-3 font-medium">{w.name} {!w.active && <span className="text-xs text-slate-400">(inactive)</span>}</td>
                <td className="px-4 py-3">{w.specialty}</td>
                <td className="px-4 py-3">₦{Number(w.dailyRate).toLocaleString()}/day</td>
                <td className="px-4 py-3">
                  <button type="button" disabled={!!busy} onClick={() => remove(w.id)} className="rounded-lg bg-rose-50 text-rose-700 px-2 py-1 text-xs font-medium">Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
