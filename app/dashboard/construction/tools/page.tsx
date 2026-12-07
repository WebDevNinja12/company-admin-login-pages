'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Tool = {
  id: string;
  name: string;
  category: string;
  dailyRate: number | string;
  quantity?: number;
  available?: number;
  active?: boolean;
};

export default function ToolsPage() {
  const [tools, setTools] = useState<Tool[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    dailyRate: '',
    weeklyRate: '',
    quantity: '1',
  });

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/construction/tools');
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed');
        setTools([]);
      } else {
        setTools(Array.isArray(data) ? data : []);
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

  async function addTool(e: React.FormEvent) {
    e.preventDefault();
    setBusy('add');
    try {
      const res = await fetch('/api/construction/tools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          category: form.category,
          dailyRate: Number(form.dailyRate),
          weeklyRate: Number(form.weeklyRate),
          quantity: Number(form.quantity) || 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) alert(data.error || 'Failed');
      else {
        setShowAdd(false);
        setForm({ name: '', description: '', category: '', dailyRate: '', weeklyRate: '', quantity: '1' });
        await load();
      }
    } catch {
      alert('Network error');
    } finally {
      setBusy(null);
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this tool?')) return;
    setBusy(id);
    try {
      const res = await fetch(`/api/construction/tools?id=${id}`, { method: 'DELETE' });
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
            <span className="text-slate-800">Tools</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Tools</h1>
        </div>
        <button type="button" onClick={() => setShowAdd(!showAdd)} className="rounded-xl bg-blue-600 text-white px-4 py-2 text-sm font-medium">
          {showAdd ? 'Cancel' : 'Add tool'}
        </button>
      </div>

      {error && <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</div>}

      {showAdd && (
        <form onSubmit={addTool} className="rounded-2xl bg-white border p-5 grid sm:grid-cols-2 gap-3">
          <input required placeholder="Name" className="rounded-lg border px-3 py-2 text-sm" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input required placeholder="Category" className="rounded-lg border px-3 py-2 text-sm" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <input required placeholder="Description" className="sm:col-span-2 rounded-lg border px-3 py-2 text-sm" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <input required type="number" placeholder="Daily rate" className="rounded-lg border px-3 py-2 text-sm" value={form.dailyRate} onChange={(e) => setForm({ ...form, dailyRate: e.target.value })} />
          <input required type="number" placeholder="Weekly rate" className="rounded-lg border px-3 py-2 text-sm" value={form.weeklyRate} onChange={(e) => setForm({ ...form, weeklyRate: e.target.value })} />
          <input type="number" placeholder="Quantity" className="rounded-lg border px-3 py-2 text-sm" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
          <button type="submit" disabled={busy === 'add'} className="sm:col-span-2 rounded-xl bg-blue-600 text-white py-2 text-sm">Create tool</button>
        </form>
      )}

      <div className="rounded-2xl bg-white border shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Tool</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Daily</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading && <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-400">Loading…</td></tr>}
            {!loading && tools.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-400">No tools</td></tr>}
            {tools.map((t) => (
              <tr key={t.id}>
                <td className="px-4 py-3 font-medium">{t.name}</td>
                <td className="px-4 py-3">{t.category}</td>
                <td className="px-4 py-3">₦{Number(t.dailyRate).toLocaleString()}</td>
                <td className="px-4 py-3">{t.available ?? t.quantity ?? '—'}</td>
                <td className="px-4 py-3">
                  <button type="button" disabled={!!busy} onClick={() => remove(t.id)} className="rounded-lg bg-rose-50 text-rose-700 px-2 py-1 text-xs font-medium">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
