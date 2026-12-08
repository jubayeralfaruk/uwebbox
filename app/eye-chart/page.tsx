import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, CalendarCheck } from 'lucide-react';
import { getSiteSettings, listServices } from '@/lib/server/mongodb';
import {
  PRIMARY_SITE_URL,
  buildPageMetadata,
  serializeSafeJsonLd,
} from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import EyeChartTool from '@/components/EyeChartTool';
import ContactBriefForm from '@/components/ContactBriefForm';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/eye-chart',
  title: 'Clinical Digital Eye Chart — Optometry & Clinic Vision Software',
  description:
    'Calibrated digital eye chart software by UWebBox for optometrists and eye clinics. Supports Snellen, Tumbling E, and Landolt C acuity testing from 20/200 to 20/15.',
});

export default async function EyeChartStandalonePage() {
  const [allServices, settings] = await Promise.all([
    listServices(),
    getSiteSettings(),
  ]);

  const softwareJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'UWebBox Clinical Digital Eye Chart',
    applicationCategory: 'MedicalApplication',
    operatingSystem: 'Web Browser',
    url: `${PRIMARY_SITE_URL}/eye-chart`,
    description:
      'Calibrated visual acuity testing software supporting Snellen, Tumbling E, and Landolt C optotypes from 20/200 to 20/15.',
    publisher: { '@id': `${PRIMARY_SITE_URL}/#organization` },
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeSafeJsonLd(softwareJsonLd),
        }}
      />
      <Navbar />

      <main className="flex-1">
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-[#0C335A] light:text-white light:border-[#195996]/35">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 space-y-6">
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#38bdf8] hover:text-sky-200 light:text-sky-200 light:hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Software &amp; Products</span>
            </Link>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="max-w-2xl space-y-4">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300 tracking-wide">
                  UWebBox Healthcare Software · Optometry &amp; Clinics
                </p>
                <h1 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] light:text-white [text-wrap:balance]">
                  UWebBox Clinical Digital Eye Chart
                </h1>
                <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed">
                  Precision visual acuity software built for eye clinics, optometrists, and consultation screens. Try the calibrated Snellen, Tumbling E, and Landolt C chart live below or book a custom clinic setup.
                </p>
              </div>

              <a
                href="#inquiry"
                className="uwb-btn-primary inline-flex items-center gap-2 h-12 px-6 rounded-xl light:rounded-lg light:!bg-white light:hover:!bg-sky-50 light:!text-[#0C335A] text-sm font-semibold shrink-0 w-fit"
              >
                <CalendarCheck className="w-4 h-4" />
                <span>Book Clinic Setup or License</span>
              </a>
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
          className="py-16 lg:py-20 bg-[#070b14]/50 border-t border-slate-400/15 light:bg-white light:border-slate-200"
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <ContactBriefForm
              services={allServices}
              settings={settings}
              defaultService="Clinical Digital Eye Chart"
              heading="Book a clinic setup, custom branding, or licensing call."
            />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
