'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Payment = {
  id: string;
  amount: string | number;
  currency: string;
  method: string;
  status: string;
  reference: string;
  createdAt: string;
  user?: {
    firstName: string;
    lastName: string;
    email?: string | null;
  };
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/logistics/payments?status=AWAITING_PROOF');
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Failed to load');
        } else {
          setPayments(data.payments || []);
          setTotal(data.total || 0);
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
          <Link href="/dashboard/logistics" className="hover:text-slate-800">Overview</Link>
          <span>/</span>
          <span className="text-slate-800">Pending payments</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Pending payments</h1>
        <p className="text-sm text-slate-500 mt-1">
          {loading ? 'Loading…' : `${total} payment${total === 1 ? '' : 's'} awaiting review`}
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {error}
        </div>
      )}

      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3 font-medium">Reference</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Method</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">Loading…</td>
                </tr>
              )}
              {!loading && payments.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    No pending payments.
                  </td>
                </tr>
              )}
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{p.reference}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {p.user ? `${p.user.firstName} ${p.user.lastName}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{p.method}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-amber-50 text-amber-700 px-2 py-0.5 text-xs font-medium">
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
