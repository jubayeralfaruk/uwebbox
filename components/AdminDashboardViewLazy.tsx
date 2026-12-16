'use client';

import dynamic from 'next/dynamic';

const AdminDashboardView = dynamic(() => import('./AdminDashboardView'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-5xl space-y-4 animate-pulse">
        <div className="h-12 rounded-xl bg-slate-200/60 dark:bg-slate-800/60" />
        <div className="h-80 rounded-xl bg-slate-200/60 dark:bg-slate-800/60" />
      </div>
    </div>
  ),
});

export default function AdminDashboardViewLazy() {
  return <AdminDashboardView />;
}
