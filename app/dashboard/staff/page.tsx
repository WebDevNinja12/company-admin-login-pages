'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { QUICK_ROLES, TASKS, type TaskLevel } from '@/lib/tasks';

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

type DirRow = {
  email: string;
  name: string;
  sources: string[];
  roles: string[];
  anyActive: boolean;
  allRevoked: boolean;
  division?: string | null;
  jobTitle?: string | null;
};

type SourceStat = {
  source: string;
  label: string;
  ok: boolean;
  error?: string;
  count: number;
};

export default function StaffManagePage() {
  const [tab, setTab] = useState<'enterprise' | 'portal'>('enterprise');
  const [me, setMe] = useState<{ isSuperAdmin?: boolean } | null>(null);
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [directory, setDirectory] = useState<DirRow[]>([]);
  const [sources, setSources] = useState<SourceStat[]>([]);
  const [warning, setWarning] = useState('');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [roleId, setRoleId] = useState('');
  const [perms, setPerms] = useState<Record<string, TaskLevel | ''>>({});
  const [maxPay, setMaxPay] = useState('');
  const [createdTemp, setCreatedTemp] = useState('');

  const loadPortal = useCallback(async () => {
    const listRes = await fetch('/api/staff');
    const data = await listRes.json();
    if (listRes.ok) {
      setStaff(data.staff || []);
      if (data.warning) setWarning(data.warning);
    }
  }, []);

  const loadEnterprise = useCallback(async () => {
    const res = await fetch('/api/enterprise/directory');
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Directory failed');
    setDirectory(data.directory || []);
    setSources(data.sources || []);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const meRes = await fetch('/api/admin/me');
      const meData = await meRes.json();
      if (!meRes.ok) throw new Error(meData.error || 'Not allowed');
      setMe(meData);
      if (!meData.isSuperAdmin) {
        setError('You do not have access to this section');
        return;
      }
      await Promise.all([loadPortal(), loadEnterprise().catch((e) => setError(e.message))]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed');
    } finally {
      setLoading(false);
    }
  }, [loadEnterprise, loadPortal]);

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

  const filteredDir = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return directory;
    return directory.filter(
      (d) =>
        d.email.includes(s) ||
        d.name.toLowerCase().includes(s) ||
        d.sources.join(' ').includes(s) ||
        (d.division || '').toLowerCase().includes(s)
    );
  }, [directory, q]);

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
      setMsg(`Portal task account created for ${data.staff?.email}`);
      setCreatedTemp(data.temporaryPassword || '');
      setFullName('');
      setEmail('');
      setPhone('');
      setMaxPay('');
      await loadPortal();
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
      } else setMsg(`${action} applied on portal staff`);
      await loadPortal();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setBusy(false);
    }
  }

  async function enterpriseAct(targetEmail: string, action: 'REVOKE' | 'REACTIVATE') {
    if (
      action === 'REVOKE' &&
      !confirm(
        `Revoke ALL access for ${targetEmail}?\n\nThis hits HR, portal, and every connected sector (admins included).`
      )
    ) {
      return;
    }
    setBusy(true);
    setMsg('');
    setError('');
    try {
      const res = await fetch('/api/enterprise/revoke', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      const failed = (data.outcomes || []).filter((o: { ok: boolean }) => !o.ok);
      setMsg(
        `${action} ${targetEmail}: ${data.summary?.succeeded || 0} ok` +
          (failed.length ? `, ${failed.length} systems failed/unavailable` : '')
      );
      await loadEnterprise();
      await loadPortal();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-10 text-slate-400 text-sm">Loading staff…</main>
    );
  }

  if (me && !me.isSuperAdmin) {
    return (
      <main className="max-w-6xl mx-auto px-4 py-10">
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-200 px-4 py-3 text-sm">
          You do not have access to this section
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wider text-blue-400/90">Company Admin</p>
          <h1 className="text-2xl font-semibold text-white mt-1">Enterprise staff access</h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Staff identity comes from <strong className="text-slate-300">HR</strong> and each sector
            app — not stored only here. Super Admin can revoke access everywhere, including sector
            admins and HR. Install the portal from the web (PWA) — no Play Store required.
          </p>
        </div>
        <div className="flex rounded-xl border border-slate-700 bg-slate-900/80 p-1 text-sm">
          <button
            type="button"
            onClick={() => setTab('enterprise')}
            className={`px-3 py-1.5 rounded-lg ${
              tab === 'enterprise' ? 'bg-blue-600 text-white' : 'text-slate-400'
            }`}
          >
            All systems
          </button>
          <button
            type="button"
            onClick={() => setTab('portal')}
            className={`px-3 py-1.5 rounded-lg ${
              tab === 'portal' ? 'bg-blue-600 text-white' : 'text-slate-400'
            }`}
          >
            Portal tasks only
          </button>
        </div>
      </div>

      {warning && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-100 text-sm px-4 py-3">
          {warning}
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
          Temporary password:{' '}
          <code className="font-mono text-white bg-black/40 px-2 py-0.5 rounded">{createdTemp}</code>
        </div>
      )}

      {tab === 'enterprise' && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {sources.map((s) => (
              <div
                key={s.source}
                className={`rounded-xl border px-3 py-2 text-xs ${
                  s.ok
                    ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-100'
                    : 'border-slate-700 bg-slate-900/50 text-slate-400'
                }`}
              >
                <p className="font-semibold text-slate-200">{s.label}</p>
                <p className="mt-0.5">
                  {s.ok ? `${s.count} users` : s.error || 'Offline'}
                </p>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, email, division, system…"
              className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => loadEnterprise()}
              className="rounded-xl border border-slate-600 px-3 py-2 text-sm text-slate-200"
            >
              Refresh
            </button>
          </div>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-800 flex justify-between items-center">
              <h2 className="font-semibold text-white">Directory (HR + sectors)</h2>
              <span className="text-xs text-slate-500">{filteredDir.length} people</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-xs uppercase text-slate-500 bg-slate-950/50">
                  <tr>
                    <th className="text-left px-4 py-3">Person</th>
                    <th className="text-left px-4 py-3">Systems</th>
                    <th className="text-left px-4 py-3">Roles</th>
                    <th className="text-left px-4 py-3">Status</th>
                    <th className="text-left px-4 py-3">Company Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredDir.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                        No users yet. Set HR_API_URL + ADMIN_SERVICE_KEY and deploy HR enterprise
                        API.
                      </td>
                    </tr>
                  )}
                  {filteredDir.map((d) => (
                    <tr key={d.email}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-100">{d.name}</p>
                        <p className="text-xs text-slate-500">{d.email}</p>
                        {(d.division || d.jobTitle) && (
                          <p className="text-[11px] text-slate-600">
                            {[d.division, d.jobTitle].filter(Boolean).join(' · ')}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {d.sources.map((s) => (
                            <span
                              key={s}
                              className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 uppercase"
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-400">
                        {d.roles.join(', ') || '—'}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {d.allRevoked ? (
                          <span className="text-rose-400">Revoked</span>
                        ) : d.anyActive ? (
                          <span className="text-emerald-400">Active</span>
                        ) : (
                          <span className="text-slate-500">Unknown</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => enterpriseAct(d.email, 'REVOKE')}
                            className="text-xs px-2 py-1 rounded-lg bg-rose-500/20 text-rose-200 border border-rose-500/30"
                          >
                            Revoke all
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => enterpriseAct(d.email, 'REACTIVATE')}
                            className="text-xs px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-200"
                          >
                            Reactivate
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {tab === 'portal' && (
        <>
          <p className="text-xs text-slate-500">
            Portal task accounts only grant limited access inside this admin shell. Full employment
            records stay in HR.
          </p>
          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <h2 className="font-semibold text-white mb-4">Add portal task staff</h2>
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
                  <label className="text-xs text-slate-400">Max payment approve (₦)</label>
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
                  <option value="">Custom</option>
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
                    <p className="text-sm text-slate-200">{t.label}</p>
                    <select
                      value={perms[t.id] || ''}
                      onChange={(e) =>
                        setPerms((prev) => ({
                          ...prev,
                          [t.id]: e.target.value as TaskLevel | '',
                        }))
                      }
                      className="rounded-lg bg-slate-900 border border-slate-700 text-xs px-2 py-1"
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
                Create portal task account
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-800">
              <h2 className="font-semibold text-white">Portal team</h2>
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
                  {staff.map((s) => (
                    <tr key={s.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-100">{s.fullName}</p>
                        <p className="text-xs text-slate-500">{s.email}</p>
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
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-400">{s.status}</td>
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
                            onClick={() => enterpriseAct(s.email, 'REVOKE')}
                            className="text-xs px-2 py-1 rounded-lg bg-rose-500/20 text-rose-200"
                          >
                            Revoke everywhere
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
