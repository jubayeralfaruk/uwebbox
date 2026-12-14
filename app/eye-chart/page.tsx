import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, MonitorPlay } from 'lucide-react';
import { getSiteSettings } from '@/lib/server/mongodb';
import {
  PRIMARY_SITE_URL,
  buildPageMetadata,
  serializeSafeJsonLd,
} from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import EyeChartTool from '@/components/EyeChartTool';
import IchartTrialForm from '@/components/IchartTrialForm';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/eye-chart',
  title: 'Smart Digital Eye Chart (iChart) — Clinical Android TV Software',
  description:
    'Calibrated digital eye chart software by UWebBox for optometrists and eye clinics. Supports Snellen, Tumbling E, and Landolt C acuity testing on Android TV & web.',
});

export default async function EyeChartStandalonePage() {
  const settings = await getSiteSettings();

  const softwareJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'UWebBox Smart Digital Eye Chart (iChart)',
    applicationCategory: 'MedicalApplication',
    operatingSystem: 'Android TV, Web Browser',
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
          <div className="max-w-[1200px] mx-auto px-6 py-14 lg:py-18 space-y-6">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#38bdf8] hover:text-sky-200 light:text-sky-200 light:hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>UWebBox Home</span>
            </Link>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="max-w-2xl space-y-3">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300 tracking-wide">
                  UWebBox Clinical Software · Android TV &amp; Optometry
                </p>
                <h1 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] light:text-white [text-wrap:balance]">
                  Smart Digital Eye Chart (iChart)
                </h1>
                <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed">
                  Clean, calibrated visual acuity software for eye clinics and consultation rooms. Test Snellen, Tumbling E, and Landolt C charts below or request an Android TV clinic trial.
                </p>
              </div>

              <a
                href="#ichart-trial"
                className="uwb-btn-primary inline-flex items-center gap-2 h-11 px-5 rounded-xl light:rounded-lg light:!bg-white light:hover:!bg-sky-50 light:!text-[#0C335A] text-sm font-semibold shrink-0 w-fit"
              >
                <MonitorPlay className="w-4 h-4" />
                <span>Request Clinic Trial</span>
              </a>
            </div>
          </div>
        </section>

        <section className="py-14 lg:py-16">
          <div className="max-w-[1200px] mx-auto px-6">
            <EyeChartTool />
          </div>
        </section>

        <section
          id="ichart-trial"
          className="py-14 lg:py-18 border-t border-slate-400/15 light:border-slate-200"
        >
          <div className="max-w-[820px] mx-auto px-6">
            <IchartTrialForm />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
