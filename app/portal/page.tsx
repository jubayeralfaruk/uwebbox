import type { Metadata } from 'next';
import { getSiteSettings } from '@/lib/server/mongodb';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import ClientPortalView from '@/components/ClientPortalView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Client Portal',
  description:
    'Sign in or create a UWebBox client account to access engineering tools, commerce integrations, and project support.',
  alternates: {
    canonical: 'https://uwebboxx.com/portal',
  },
};

export default async function ClientPortalPage() {
  const settings = await getSiteSettings();

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc]">
      <Navbar />
      <main className="flex-1">
        <ClientPortalView settings={settings} />
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}
