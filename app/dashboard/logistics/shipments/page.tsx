'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Shipment = {
  id: string;
  trackingNumber: string;
  status: string;
  pickupAddress: string;
  deliveryAddress: string;
  estimatedPrice: string | number;
  createdAt: string;
  user?: {
    firstName: string;
    lastName: string;
    email?: string | null;
    phone?: string | null;
  };
};

export default function ShipmentsPage() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/logistics/shipments');
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Failed to load');
        } else {
          setShipments(data.shipments || []);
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
          <span className="text-slate-800">Shipments</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Shipments</h1>
        <p className="text-sm text-slate-500 mt-1">
          {loading ? 'Loading…' : `${total} total shipment${total === 1 ? '' : 's'}`}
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
                <th className="px-4 py-3 font-medium">Tracking</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Route</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    Loading shipments…
                  </td>
                </tr>
              )}
              {!loading && shipments.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    No shipments yet.
                  </td>
                </tr>
              )}
              {shipments.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{s.trackingNumber}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {s.user
                      ? `${s.user.firstName} ${s.user.lastName}`
                      : '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-600 max-w-xs truncate">
                    {s.pickupAddress} → {s.deliveryAddress}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-900">
                    ₦{Number(s.estimatedPrice).toLocaleString()}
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
