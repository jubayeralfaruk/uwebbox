import type { Metadata } from 'next';
import AdminDashboardViewLazy from '@/components/AdminDashboardViewLazy';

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

export default function PrivateAdminPage() {
  return <AdminDashboardViewLazy />;
}
