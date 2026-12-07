'use client';
import Link from 'next/link';
export default function Page() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Documents</h1>
      <div className="rounded-2xl bg-white border p-8 text-center text-sm">
        <a className="text-blue-600 hover:underline" href="https://buildforge-construction.vercel.app/admin/documents" target="_blank" rel="noreferrer">Open Documents on Construction →</a>
      </div>
    </div>
  );
}
