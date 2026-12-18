'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { QUICK_ROLES, TASKS, type TaskId, type TaskLevel } from '@/lib/tasks';

type Perm = { task: string; level: string };
type StaffRow = {
  id: string;
  fullName: string;
  email: string;
  phone?: string | null;
  status: string;
  mustChangePassword?: boolean;
  maxPaymentApprove?: number | null;
  permissions: Perm[];
  lastLoginAt?: string | null;
};

export default function StaffManagePage() {
  const [me, setMe] = useState<{ isSuperAdmin?: boolean } | null>(null);
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [warning, setWarning] = useState('');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [roleId, setRoleId] = useState('');
  const [perms, setPerms] = useState<Record<string, TaskLevel | ''>>({});
  const [maxPay, setMaxPay] = useState('');
  const [createdTemp, setCreatedTemp] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [meRes, listRes] = await Promise.all([
        fetch('/api/admin/me'),
        fetch('/api/staff'),
      ]);
      const meData = await meRes.json();
      if (!meRes.ok) throw new Error(meData.error || 'Not allowed');
      setMe(meData);
      if (!meData.isSuperAdmin) {
        setError('You do not have access to this section');
        setStaff([]);
        return;
      }
      const data = await listRes.json();
      if (!listRes.ok) throw new Error(data.error || 'Failed to load staff');
      setStaff(data.staff || []);
      if (data.warning) setWarning(data.warning);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!roleId) return;
    const role = QUICK_ROLES.find((r) => r.id === roleId);
    if (!role) return;
    const next: Record<string, TaskLevel | ''> = {};
    for (const t of TASKS) next[t.id] = '';
    for (const p of role.tasks) next[p.task] = p.level;
    setPerms(next);
  }, [roleId]);

  const permissionPayload = useMemo(() => {
    return Object.entries(perms)
      .filter(([, level]) => level === 'VIEW' || level === 'ACT')
      .map(([task, level]) => ({ task, level }));
  }, [perms]);

  async function createStaff(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    setCreatedTemp('');
    setError('');
    try {
      const res = await fetch('/api/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone: phone || undefined,
          permissions: permissionPayload,
          maxPaymentApprove: maxPay ? Number(maxPay) : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Create failed');
      setMsg(`Created ${data.staff?.email}`);
      setCreatedTemp(data.temporaryPassword || '');
      setFullName('');
      setEmail('');
      setPhone('');
      setMaxPay('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Create failed');
    } finally {
      setBusy(false);
    }
  }

  async function act(id: string, action: string) {
    setBusy(true);
    setMsg('');
    setError('');
    try {
      const res = await fetch('/api/staff', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      if (data.temporaryPassword) {
        setCreatedTemp(data.temporaryPassword);
        setMsg('Password reset — copy temporary password below');
      } else {
        setMsg(`${action} applied`);
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-10 text-slate-400 text-sm">Loading staff…</main>
    );
  }

  if (me && !me.isSuperAdmin) {
    return (
      <main className="max-w-5xl mx-auto px-4 py-10">
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-200 px-4 py-3 text-sm">
          You do not have access to this section
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <p className="text-xs uppercase tracking-wider text-blue-400/90">Super Admin</p>
        <h1 className="text-2xl font-semibold text-white mt-1">Staff accounts</h1>
        <p className="text-sm text-slate-400 mt-1">
          Task-based portal access. Staff cannot manage other staff or settings.
        </p>
      </div>

      {warning && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-100 text-sm px-4 py-3">
          {warning}. Add <code className="bg-black/30 px-1 rounded">DATABASE_URL</code> and run{' '}
          <code className="bg-black/30 px-1 rounded">npx prisma db push</code>.
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 text-red-200 text-sm px-4 py-3">
          {error}
        </div>
      )}
      {msg && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-100 text-sm px-4 py-3">
          {msg}
        </div>
      )}
      {createdTemp && (
        <div className="rounded-xl border border-blue-500/40 bg-blue-500/10 text-blue-100 text-sm px-4 py-3">
          Temporary password (copy now):{' '}
          <code className="font-mono text-white bg-black/40 px-2 py-0.5 rounded">{createdTemp}</code>
        </div>
      )}

      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
        <h2 className="font-semibold text-white mb-4">Add staff</h2>
        <form onSubmit={createStaff} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400">Full name</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1 w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400">Phone</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400">Max payment approve (₦, optional)</label>
              <input
                type="number"
                value={maxPay}
                onChange={(e) => setMaxPay(e.target.value)}
                className="mt-1 w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-400">Quick role</label>
            <select
              value={roleId}
              onChange={(e) => setRoleId(e.target.value)}
              className="mt-1 w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
            >
              <option value="">Custom / adjust below</option>
              {QUICK_ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-2">
            {TASKS.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/50 px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="text-sm text-slate-200">{t.label}</p>
                  <p className="text-[11px] text-slate-500 truncate">{t.description}</p>
                </div>
                <select
                  value={perms[t.id] || ''}
                  onChange={(e) =>
                    setPerms((prev) => ({
                      ...prev,
                      [t.id]: e.target.value as TaskLevel | '',
                    }))
                  }
                  className="shrink-0 rounded-lg bg-slate-900 border border-slate-700 text-xs px-2 py-1"
                >
                  <option value="">Off</option>
                  <option value="VIEW">View</option>
                  <option value="ACT">View + Act</option>
                </select>
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-blue-600 hover:bg-blue-500 px-4 py-2.5 text-sm font-medium disabled:opacity-50"
          >
            Create staff account
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden">
        <div className="px-5 py-3 border-b border-slate-800">
          <h2 className="font-semibold text-white">Team</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase text-slate-500 bg-slate-950/50">
              <tr>
                <th className="text-left px-4 py-3">Staff</th>
                <th className="text-left px-4 py-3">Tasks</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {staff.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                    No staff yet
                  </td>
                </tr>
              )}
              {staff.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-100">{s.fullName}</p>
                    <p className="text-xs text-slate-500">{s.email}</p>
                    {s.phone && <p className="text-xs text-slate-600">{s.phone}</p>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {s.permissions.map((p) => (
                        <span
                          key={p.task}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300"
                        >
                          {p.task}:{p.level}
                        </span>
                      ))}
                      {!s.permissions.length && (
                        <span className="text-xs text-slate-600">None</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span
                      className={
                        s.status === 'ACTIVE'
                          ? 'text-emerald-400'
                          : s.status === 'SUSPENDED'
                            ? 'text-amber-400'
                            : 'text-slate-400'
                      }
                    >
                      {s.status}
                    </span>
                    {s.mustChangePassword && (
                      <p className="text-amber-500/90 mt-0.5">Must change password</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {s.status === 'ACTIVE' ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => act(s.id, 'SUSPEND')}
                          className="text-xs px-2 py-1 rounded-lg bg-amber-500/15 text-amber-200"
                        >
                          Suspend
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => act(s.id, 'REACTIVATE')}
                          className="text-xs px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-200"
                        >
                          Reactivate
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => act(s.id, 'RESET_PASSWORD')}
                        className="text-xs px-2 py-1 rounded-lg bg-slate-800 text-slate-200"
                      >
                        Reset password
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => act(s.id, 'REMOVE')}
                        className="text-xs px-2 py-1 rounded-lg bg-rose-500/15 text-rose-200"
                      >
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
