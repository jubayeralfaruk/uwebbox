import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';
import { DEFAULT_SITE_SETTINGS } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';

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

      <main className="flex-1 flex items-center justify-center px-6 py-20">
        <section className="max-w-xl w-full uwb-surface rounded-[20px] p-8 sm:p-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#38bdf8]/10 border border-[#38bdf8]/25 text-xs font-mono font-semibold text-[#38bdf8] light:bg-[#0C335A]/10 light:border-[#0C335A]/20 light:text-[#0C335A]">
            <Compass className="w-3.5 h-3.5" />
            <span>404 · Page Not Found</span>
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#f8fafc] light:text-[#07192D] [text-wrap:balance]">
              We could not find that page.
            </h1>
            <p className="text-sm sm:text-base text-[#94a3b8] light:text-slate-600 leading-relaxed">
              The link may have moved or is no longer active. Use one of the
              verified UWebBox sections below to continue.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/"
              className="uwb-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl light:rounded-lg text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return Home</span>
            </Link>
            <Link
              href="/services"
              className="uwb-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl light:rounded-lg text-sm"
            >
              <span>Explore Services</span>
            </Link>
            <Link
              href="/products"
              className="uwb-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl light:rounded-lg text-sm"
            >
              <span>Digital Products</span>
            </Link>
            <Link
              href="/contact"
              className="uwb-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl light:rounded-lg text-sm"
            >
              <span>Contact Desk</span>
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter settings={DEFAULT_SITE_SETTINGS} />
    </div>
  );
}
