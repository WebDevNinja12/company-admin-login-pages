'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Vehicle = {
  id: string;
  make: string;
  model: string;
  year: number;
  price: string | number;
  status: string;
  category: string;
  location: string;
  forSale: boolean;
  forRent: boolean;
};

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/logistics/vehicles');
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || 'Failed to load');
        } else {
          setVehicles(data.vehicles || []);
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
          <span className="text-slate-800">Vehicles</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Vehicles</h1>
        <p className="text-sm text-slate-500 mt-1">
          {loading ? 'Loading…' : `${total} vehicle${total === 1 ? '' : 's'}`}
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
                <th className="px-4 py-3 font-medium">Vehicle</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Location</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">Loading…</td>
                </tr>
              )}
              {!loading && vehicles.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-400">
                    No vehicles listed yet.
                  </td>
                </tr>
              )}
              {vehicles.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {v.year} {v.make} {v.model}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{v.category}</td>
                  <td className="px-4 py-3 text-slate-600">{v.location}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {v.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-900">
                    ₦{Number(v.price).toLocaleString()}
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
