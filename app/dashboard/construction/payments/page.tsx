'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Payment = {
  id: string;
  amount: number | string;
  status: string;
  method?: string;
  createdAt?: string;
  user?: { name?: string; email?: string };
};

export default function ConstructionPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/construction/payments?status=PENDING');
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Failed to load');
          setPayments([]);
        } else {
          setPayments(Array.isArray(data) ? data : data.payments || []);
          setError('');
        }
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
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
          <Link href="/dashboard/construction" className="hover:text-slate-800">Dashboard</Link>
          <span>/</span>
          <span className="text-slate-800">Payments</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Payments</h1>
        <p className="text-sm text-slate-500 mt-1">Review and approve client payments</p>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {error}
        </div>
      )}

      <div className="rounded-2xl bg-white border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">Method</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-slate-400">Loading…</td>
                </tr>
              )}
              {!loading && payments.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-slate-400">
                    No pending payments.
                  </td>
                </tr>
              )}
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{p.user?.name || '—'}</p>
                    <p className="text-xs text-slate-500">{p.user?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{p.method || '—'}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-amber-50 text-amber-700 px-2 py-0.5 text-xs font-medium">
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    ₦{Number(p.amount).toLocaleString()}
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
