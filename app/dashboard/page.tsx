// app/dashboard/page.tsx
'use client';

import { useRouter } from 'next/navigation';

export default function AdminDashboard() {
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-8">
      <header className="max-w-5xl mx-auto flex items-center justify-between border-b border-slate-800 pb-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">Admin Control Panel</h1>
          <p className="text-sm text-slate-400">Isolated Admin Environment</p>
        </div>
        <button
          onClick={handleLogout}
          className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm font-medium"
        >
          Log Out
        </button>
      </header>

      <main className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800">
          <h2 className="font-semibold text-lg mb-2">User Management</h2>
          <p className="text-sm text-slate-400">Manage customer accounts and permissions.</p>
        </div>
        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800">
          <h2 className="font-semibold text-lg mb-2">Site Content</h2>
          <p className="text-sm text-slate-400">Update public website data via shared database.</p>
        </div>
        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800">
          <h2 className="font-semibold text-lg mb-2">Security Logs</h2>
          <p className="text-sm text-slate-400">Audit admin actions and active sessions.</p>
        </div>
      </main>
    </div>
  );
}
