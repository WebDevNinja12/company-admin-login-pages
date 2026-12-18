'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';

type ModuleRow = { id: string; title: string; locked: boolean };

export default function SettingsPage() {
  const [lockedParam, setLockedParam] = useState<string | null>(null);
  const [modules, setModules] = useState<ModuleRow[]>([]);
  const [allLocked, setAllLocked] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newHash, setNewHash] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search);
      setLockedParam(q.get('locked'));
    } catch {
      /* ignore */
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setErr(null);
    try {
      const res = await fetch('/api/admin/me');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load');
      setEmail(data.email);
      setAllLocked(!!data.locks?.allLocked);
      setModules(data.modules || []);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function setLock(body: Record<string, unknown>) {
    setBusy(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch('/api/admin/locks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Update failed');
      setAllLocked(!!data.locks?.allLocked);
      setModules(data.modules || []);
      setMsg(
        'Lock settings saved. Locked sites refuse access for everyone, including that site\'s own admins.'
      );
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Update failed');
    } finally {
      setBusy(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    setNewHash(null);
    if (newPassword !== confirmPassword) {
      setErr('New passwords do not match');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      setMsg(data.message || 'Password updated');
      setNewHash(data.adminPasswordHash || null);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="mb-8">
        <p className="text-xs font-medium text-blue-400/90 uppercase tracking-wider mb-1">Admin</p>
        <h2 className="text-2xl font-semibold tracking-tight text-white">Settings</h2>
        <p className="text-sm text-slate-400 mt-1.5">
          Lock modules, change password, and manage portal access.
        </p>
        {email && (
          <p className="text-xs text-slate-500 mt-2">
            Signed in as <span className="text-slate-300">{email}</span>
          </p>
        )}
      </div>

      {lockedParam && (
        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          <strong className="capitalize">{lockedParam}</strong> is locked. Unlock it below to allow access again
          (including that site&apos;s own admins).
        </div>
      )}

      {msg && (
        <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {msg}
        </div>
      )}
      {err && (
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {err}
        </div>
      )}

      <section className="rounded-2xl bg-slate-900/60 border border-slate-800/90 p-5 mb-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="font-semibold text-white">Site / module locks</h3>
            <p className="text-xs text-slate-500 mt-1">
              A locked site is closed to <span className="text-slate-300">everyone</span> — portal SSO and the
              site&apos;s own admin login (HR, Support, GPS when connected).
            </p>
          </div>
          <button
            type="button"
            disabled={busy || loading}
            onClick={() => setLock({ allLocked: !allLocked })}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
              allLocked
                ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {allLocked ? 'Unlock all sites' : 'Lock all sites'}
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Loading…</p>
        ) : (
          <ul className="divide-y divide-slate-800/80">
            {modules.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-100">{m.title}</p>
                  <p className="text-[11px] text-slate-500">{m.id}</p>
                </div>
                <button
                  type="button"
                  disabled={busy || allLocked}
                  onClick={() => setLock({ moduleId: m.id, locked: !m.locked })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
                    m.locked || allLocked
                      ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                      : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  } disabled:opacity-50`}
                >
                  {allLocked || m.locked ? 'Locked' : 'Open'}
                </button>
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={() => setLock({ unlockAll: true })}
          className="mt-4 text-xs text-slate-500 hover:text-slate-300 transition"
        >
          Reset all locks
        </button>
      </section>

      <section className="rounded-2xl bg-slate-900/60 border border-slate-800/90 p-5 mb-6">
        <h3 className="font-semibold text-white mb-1">Change password</h3>
        <p className="text-xs text-slate-500 mb-4">
          Updates login for this browser immediately. Copy the new hash into Vercel{' '}
          <code className="text-slate-400">ADMIN_PASSWORD_HASH</code> so every device uses it.
        </p>
        <form onSubmit={changePassword} className="space-y-3">
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Current password</label>
            <input
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">New password (min 10)</label>
            <input
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
              minLength={10}
              required
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">Confirm new password</label>
            <input
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
              minLength={10}
              required
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2.5 transition"
          >
            Update password
          </button>
        </form>
        {newHash && (
          <div className="mt-4">
            <p className="text-[11px] text-slate-500 mb-1">New ADMIN_PASSWORD_HASH for Vercel</p>
            <textarea
              readOnly
              value={newHash}
              className="w-full h-24 rounded-lg bg-slate-950 border border-slate-700 px-3 py-2 text-[11px] text-slate-300 font-mono"
              onFocus={(e) => e.target.select()}
            />
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-slate-900/60 border border-slate-800/90 p-5">
        <h3 className="font-semibold text-white mb-3">Quick links</h3>
        <ul className="space-y-2 text-sm">
          <li>
            <Link href="/dashboard" className="text-blue-400 hover:text-blue-300">
              ← Back to modules
            </Link>
          </li>
          <li className="text-slate-500 text-xs">
            For multi-instance lock sync, set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN on the portal.
          </li>
        </ul>
      </section>
    </main>
  );
}
