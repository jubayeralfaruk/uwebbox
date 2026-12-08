import type { Metadata } from 'next';
import { getSiteSettings } from '@/lib/server/mongodb';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import ClientPortalView from '@/components/ClientPortalView';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPageMetadata({
  path: '/portal',
  title: 'Client Portal',
  description:
    'Sign in or create a UWebBox client account to access engineering tools, commerce integrations, and project support.',
  noIndex: true,
});

export default async function ClientPortalPage() {
  const settings = await getSiteSettings();

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />
      <main className="flex-1">
        <ClientPortalView settings={settings} />
      </main>
      <SiteFooter settings={settings} />
    </div>
  );
}
