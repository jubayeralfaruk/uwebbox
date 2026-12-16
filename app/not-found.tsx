import type { Metadata } from 'next';
import { DEFAULT_SITE_SETTINGS } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import NotFoundContent from '@/components/NotFoundContent';

export const metadata: Metadata = {
  title: 'Page Not Found',
  description: 'The requested UWebBox page could not be found.',
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />
      <NotFoundContent />
      <SiteFooter settings={DEFAULT_SITE_SETTINGS} />
    </div>
  );
}
