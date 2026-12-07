'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Client = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  status: string;
  verificationStatus?: string;
  createdAt?: string;
};

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });

  async function load() {
    setLoading(true);
    try {
      const res = await fetch('/api/construction/clients');
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load');
        setClients([]);
      } else {
        setClients(Array.isArray(data) ? data : []);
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
    setBusy(id + action);
    try {
      const res = await fetch('/api/construction/clients', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action }),
      });
      const data = await res.json();
      if (!res.ok) alert(data.error || 'Action failed');
      else await load();
    } catch {
      alert('Network error');
    } finally {
      setBusy(null);
    }
  }

  async function remove(id: string) {
    if (!confirm('Permanently remove this client and related data?')) return;
    setBusy(id + 'del');
    try {
      const res = await fetch(`/api/construction/clients?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) alert(data.error || 'Delete failed');
      else await load();
    } catch {
      alert('Network error');
    } finally {
      setBusy(null);
    }
  }

  async function addClient(e: React.FormEvent) {
    e.preventDefault();
    setBusy('add');
    try {
      const res = await fetch('/api/construction/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) alert(data.error || 'Create failed');
      else {
        setShowAdd(false);
        setForm({ name: '', email: '', password: '', phone: '' });
        await load();
      }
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
            <span className="text-slate-800">Clients</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Clients</h1>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(!showAdd)}
          className="rounded-xl bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-500"
        >
          {showAdd ? 'Cancel' : 'Add client'}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{error}</div>
      )}

      {showAdd && (
        <form onSubmit={addClient} className="rounded-2xl bg-white border border-slate-100 p-5 shadow-sm grid sm:grid-cols-2 gap-3">
          <input required placeholder="Name" className="rounded-lg border px-3 py-2 text-sm" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input required type="email" placeholder="Email" className="rounded-lg border px-3 py-2 text-sm" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input required type="password" placeholder="Password" className="rounded-lg border px-3 py-2 text-sm" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <input placeholder="Phone" className="rounded-lg border px-3 py-2 text-sm" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <button type="submit" disabled={busy === 'add'} className="sm:col-span-2 rounded-xl bg-blue-600 text-white py-2 text-sm font-medium disabled:opacity-60">
            {busy === 'add' ? 'Saving…' : 'Create client'}
          </button>
        </form>
      )}

      <div className="rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading && (
                <tr><td colSpan={3} className="px-4 py-10 text-center text-slate-400">Loading…</td></tr>
              )}
              {!loading && clients.length === 0 && (
                <tr><td colSpan={3} className="px-4 py-10 text-center text-slate-400">No clients</td></tr>
              )}
              {clients.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{c.name}</p>
                    <p className="text-xs text-slate-500">{c.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">{c.status}</span>
                    {c.verificationStatus && (
                      <span className="ml-1 text-xs text-slate-500">{c.verificationStatus}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      <button type="button" disabled={!!busy} onClick={() => act(c.id, 'FINAL_VERIFY')} className="rounded-lg bg-emerald-50 text-emerald-700 px-2 py-1 text-xs font-medium">Verify</button>
                      <button type="button" disabled={!!busy} onClick={() => act(c.id, 'SUSPEND')} className="rounded-lg bg-amber-50 text-amber-700 px-2 py-1 text-xs font-medium">Suspend</button>
                      <button type="button" disabled={!!busy} onClick={() => act(c.id, 'REACTIVATE')} className="rounded-lg bg-blue-50 text-blue-700 px-2 py-1 text-xs font-medium">Reactivate</button>
                      <button type="button" disabled={!!busy} onClick={() => remove(c.id)} className="rounded-lg bg-rose-50 text-rose-700 px-2 py-1 text-xs font-medium">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
