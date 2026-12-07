import type { Metadata } from 'next';
import { getSiteSettings, listServices } from '@/lib/server/mongodb';
import AdminDashboardView from '@/components/AdminDashboardView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Private Console',
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default async function PrivateAdminPage() {
  const [settings, services] = await Promise.all([
    getSiteSettings(),
    listServices(),
  ]);

  return (
    <AdminDashboardView
      initialSettings={settings}
      initialServices={services}
    />
  );
}
