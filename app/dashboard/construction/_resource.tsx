'use client';

import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import {
  Banner, Card, EmptyRow, PageHeader, asList, btnDanger, btnGhost, btnPrimary, callApi, input, th, thead,
} from './_ui';

export type Field = {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'textarea' | 'select';
  required?: boolean;
  options?: string[];
  placeholder?: string;
};

export type Column = { label: string; render: (row: any) => ReactNode; align?: 'right' };

type Props = {
  title: string;
  noun: string;
  subtitle: string;
  /** API path used for list / create / update / delete, e.g. "tools" */
  path: string;
  listQuery?: string;
  listKey?: string;
  fields: Field[];
  columns: Column[];
  /** false when the upstream API has no update endpoint (e.g. services) */
  canEdit?: boolean;
  /** Map form values to the request body */
  toBody?: (values: Record<string, string>) => Record<string, unknown>;
  /** Map a row to form values when editing */
  fromRow?: (row: any) => Record<string, string>;
  /** Delete behaviour: query string appended to DELETE ?id=… */
  deleteLabel?: string;
  deleteExtra?: string;
  deleteConfirm?: (row: any) => string;
  extraActions?: (row: any, helpers: { reload: () => void; setError: (m: string) => void; setNotice: (m: string) => void }) => ReactNode;
};

export function ResourcePage(p: Props) {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState<any | null>(null);
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const r = await callApi(`${p.path}${p.listQuery || ''}`);
    if (r.ok) {
      setRows(asList(r.data, p.listKey));
      setError('');
    } else {
      setRows([]);
      setError(r.error);
    }
    setLoading(false);
  }, [p.path, p.listQuery, p.listKey]);

  useEffect(() => {
    load();
  }, [load]);

  function startAdd() {
    setEditing(null);
    setValues({});
    setOpen(true);
    setNotice('');
  }

  function startEdit(row: any) {
    setEditing(row);
    setValues(p.fromRow ? p.fromRow(row) : Object.fromEntries(p.fields.map((f) => [f.key, String(row[f.key] ?? '')])));
    setOpen(true);
    setNotice('');
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    for (const f of p.fields) {
      if (f.required && !String(values[f.key] ?? '').trim()) {
        setError(`${f.label} is required`);
        return;
      }
    }
    setSaving(true);
    const body = p.toBody ? p.toBody(values) : values;
    const r = editing
      ? await callApi(p.path, 'PATCH', { id: editing.id, ...body })
      : await callApi(p.path, 'POST', body);
    setSaving(false);
    if (!r.ok) return setError(r.error);
    setError('');
    setNotice(editing ? `${p.noun} updated.` : `${p.noun} added.`);
    setOpen(false);
    load();
  }

  async function remove(row: any) {
    const msg = p.deleteConfirm ? p.deleteConfirm(row) : `Delete this ${p.noun.toLowerCase()}?`;
    if (!window.confirm(msg)) return;
    const r = await callApi(`${p.path}?id=${encodeURIComponent(row.id)}${p.deleteExtra || ''}`, 'DELETE');
    if (!r.ok) return setError(r.error);
    setError('');
    setNotice(`${p.noun} removed.`);
    load();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={p.title}
        subtitle={p.subtitle}
        action={
          <button onClick={startAdd} className={btnPrimary}>
            Add {p.noun.toLowerCase()}
          </button>
        }
      />
      {error && <Banner kind="error">{error}</Banner>}
      {notice && <Banner kind="success">{notice}</Banner>}

      {open && (
        <form onSubmit={save} className="rounded-2xl bg-white border border-slate-100 shadow-sm p-5 space-y-4">
          <h2 className="font-semibold text-slate-900">{editing ? `Edit ${p.noun.toLowerCase()}` : `New ${p.noun.toLowerCase()}`}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {p.fields.map((f) => (
              <label key={f.key} className={`block text-sm ${f.type === 'textarea' ? 'sm:col-span-2' : ''}`}>
                <span className="text-slate-600">
                  {f.label}
                  {f.required && <span className="text-rose-500"> *</span>}
                </span>
                {f.type === 'textarea' ? (
                  <textarea rows={3} className={`${input} mt-1`} value={values[f.key] ?? ''} placeholder={f.placeholder}
                    onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
                ) : f.type === 'select' ? (
                  <select className={`${input} mt-1`} value={values[f.key] ?? ''}
                    onChange={(e) => setValues({ ...values, [f.key]: e.target.value })}>
                    <option value="">Select…</option>
                    {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : (
                  <input type={f.type === 'number' ? 'number' : 'text'} min={f.type === 'number' ? 0 : undefined} step="any"
                    className={`${input} mt-1`} value={values[f.key] ?? ''} placeholder={f.placeholder}
                    onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
                )}
              </label>
            ))}
          </div>
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className={btnPrimary}>{saving ? 'Saving…' : 'Save'}</button>
            <button type="button" onClick={() => setOpen(false)} className={btnGhost}>Cancel</button>
          </div>
        </form>
      )}

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className={thead}>
              <tr>
                {p.columns.map((c) => (
                  <th key={c.label} className={`${th} ${c.align === 'right' ? 'text-right' : ''}`}>{c.label}</th>
                ))}
                <th className={`${th} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              <EmptyRow cols={p.columns.length + 1} loading={loading} text={`No ${p.title.toLowerCase()} yet.`} />
              {!loading &&
                rows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/80 align-top">
                    {p.columns.map((c) => (
                      <td key={c.label} className={`px-4 py-3 ${c.align === 'right' ? 'text-right' : ''}`}>{c.render(row)}</td>
                    ))}
                    <td className="px-4 py-3 text-right">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {p.extraActions?.(row, { reload: load, setError, setNotice })}
                        {p.canEdit !== false && <button className={btnGhost} onClick={() => startEdit(row)}>Edit</button>}
                        <button className={btnDanger} onClick={() => remove(row)}>{p.deleteLabel || 'Delete'}</button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
