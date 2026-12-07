import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getSiteSettings, listServices } from '@/lib/server/mongodb';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import EyeChartTool from '@/components/EyeChartTool';
import ContactBriefForm from '@/components/ContactBriefForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Clinical Digital Eye Chart — Optometry Vision Software',
  description:
    'UWebBox proprietary digital eye chart for optometrists and clinics. Supports calibrated Snellen, Tumbling E, and Landolt C visual acuity testing from 20/200 to 20/15.',
  alternates: {
    canonical: 'https://uwebboxx.com/products/eye-chart',
  },
};

export default async function EyeChartProductPage() {
  const [allServices, settings] = await Promise.all([
    listServices(),
    getSiteSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc]">
      <Navbar />

      <main className="flex-1">
        <section className="bg-[#070b14]/55 border-b border-slate-400/15">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 space-y-6">
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#38bdf8] hover:text-sky-200 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Digital Products</span>
            </Link>

            <div className="max-w-3xl space-y-4">
              <p className="text-xs font-medium text-[#38bdf8] tracking-wide">
                Division 04 · UWebBox Digital Product
              </p>
              <h1 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] [text-wrap:balance]">
                UWebBox Clinical Digital Eye Chart
              </h1>
              <p className="text-base text-[#94a3b8] leading-relaxed max-w-2xl">
                Browser-native visual acuity software engineered for optometry
                demonstrations, clinic screens, and future white-label
                deployments. Supports calibrated Snellen, Tumbling E, and
                Landolt C optotypes with zero external API dependencies.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <EyeChartTool />
          </div>
        </section>

        <section
          id="inquiry"
          className="py-16 lg:py-20 bg-[#070b14]/50 border-t border-slate-400/15"
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <ContactBriefForm
              services={allServices}
              settings={settings}
              defaultService="Digital Products"
              heading="Inquire about licensing or customizing the UWebBox Eye Chart."
            />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
