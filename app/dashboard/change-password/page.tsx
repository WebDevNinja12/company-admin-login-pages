'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ChangePasswordPage() {
  const router = useRouter();
  const [currentPassword, setCurrent] = useState('');
  const [newPassword, setNew] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (newPassword !== confirm) {
      setError('New passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen portal-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-6">
        <h1 className="text-xl font-semibold text-white">Change password</h1>
        <p className="text-sm text-slate-400 mt-1">
          You must set a new strong password before using the portal.
        </p>
        {error && (
          <div className="mt-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm px-3 py-2">
            {error}
          </div>
        )}
        <form onSubmit={onSubmit} className="mt-5 space-y-3">
          <div>
            <label className="text-xs text-slate-400">Current (temporary) password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrent(e.target.value)}
              className="mt-1 w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400">New password</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNew(e.target.value)}
              className="mt-1 w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Min 10 chars, upper, lower, number, symbol
            </p>
          </div>
          <div>
            <label className="text-xs text-slate-400">Confirm new password</label>
            <input
              type="password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="mt-1 w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 hover:bg-blue-500 py-2.5 text-sm font-medium disabled:opacity-50"
          >
            {loading ? 'Saving…' : 'Save and continue'}
          </button>
        </form>
      </div>
    </main>
  );
}
