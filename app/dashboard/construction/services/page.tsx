'use client';
import Link from 'next/link';
export default function Page() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Services</h1>
      <div className="rounded-2xl bg-white border p-8 text-center text-sm text-slate-600">
        <Link href="https://buildforge-construction.vercel.app/admin/services" className="text-blue-600 hover:underline" target="_blank">Open Services on Construction →</Link>
      </div>
    </div>
  );
}
