import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CalendarCheck, CheckCircle2 } from 'lucide-react';
import { getCmsContent, getSiteSettings } from '@/lib/server/mongodb';
import {
  PRIMARY_SITE_URL,
  buildPageMetadata,
  serializeSafeJsonLd,
} from '@/lib/site-settings';
import CmsIcon from '@/components/CmsIcon';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import FreeTrialBanner from '@/components/FreeTrialBanner';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPageMetadata({
  path: '/software',
  title: 'Business & E-Commerce Software Ecosystem — Live Demos',
  description:
    'Explore UWebBox Next.js business & e-commerce websites with shopping cart, payment gateways, built-in Meta Pixel & CAPI, courier delivery automation, fraud tracking, and interactive software demos.',
});

export default async function SoftwareHubPage() {
  const [settings, cms] = await Promise.all([
    getSiteSettings(),
    getCmsContent(),
  ]);
  const hub = cms.softwareHub;
  const visibleDemos = hub.demos.filter((d) => d.visible);
  const visibleCapabilities = hub.capabilities.filter((c) => c.visible);

  const softwareHubJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'UWebBox Business & E-Commerce Software Ecosystem',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: `${PRIMARY_SITE_URL}/software`,
    description: hub.subheadline,
    publisher: { '@id': `${PRIMARY_SITE_URL}/#organization` },
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeSafeJsonLd(softwareHubJsonLd),
        }}
      />
      <Navbar />

      <main className="flex-1">
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-[#0C335A] light:text-white light:border-[#195996]/35">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-22 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300 tracking-wide">
                {hub.eyebrow}
              </p>
              <h1 className="font-display text-[clamp(2rem,3.6vw,3.3rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] light:text-white [text-wrap:balance]">
                {hub.headline}
              </h1>
              <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed max-w-2xl">
                {hub.subheadline}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#book-demo"
                  className="uwb-btn-primary inline-flex items-center gap-2 h-12 px-6 rounded-xl light:rounded-lg light:!bg-white light:hover:!bg-sky-50 light:!text-[#0C335A] text-sm font-semibold"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>Start 7-Day Free Trial</span>
                </a>
                <a
                  href="#demos"
                  className="inline-flex items-center gap-2 h-12 px-5 rounded-xl light:rounded-lg border border-slate-400/25 text-sm font-semibold text-[#f8fafc] hover:border-[#38bdf8]/50 light:border-white/30 light:text-white light:hover:bg-white/10 transition-colors"
                >
                  <span>Try Interactive Demos</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 uwb-surface rounded-2xl light:!bg-[#071F3A]/90 light:!border-white/15 light:!shadow-none p-6 sm:p-7 space-y-4">
              <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300">
                {hub.includedTitle}
              </p>
              <ul className="space-y-3 text-sm text-slate-200">
                {hub.includedBullets.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#38bdf8] light:text-sky-300 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {visibleDemos.length > 0 && (
          <section
            id="demos"
            className="py-16 lg:py-20 border-b border-slate-400/15 light:bg-white light:border-slate-200"
          >
            <div className="max-w-[1200px] mx-auto px-6 space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                    Interactive Demos &amp; Specialized Software
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                    Test UWebBox software directly in your browser.
                  </h2>
                </div>
                <Link
                  href="/products"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476]"
                >
                  <span>View Full Product Catalog</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {visibleDemos.map((demo) => (
                  <article
                    key={demo.id}
                    className="uwb-surface rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                            demo.live
                              ? 'bg-emerald-500/15 text-emerald-300 light:bg-emerald-50 light:text-emerald-800 border border-emerald-400/25 light:border-emerald-200'
                              : 'bg-amber-500/15 text-amber-300 light:bg-amber-50 light:text-amber-800 border border-amber-400/25 light:border-amber-200'
                          }`}
                        >
                          <CmsIcon name={demo.icon} className="w-3.5 h-3.5" />
                          <span>{demo.badge}</span>
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                        {demo.title}
                      </h3>
                      <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                        {demo.description}
                      </p>
                    </div>

                    <Link
                      href={demo.href}
                      className="uwb-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl light:rounded-lg text-sm w-fit"
                    >
                      <span>{demo.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {visibleCapabilities.length > 0 && (
          <section className="py-16 lg:py-20 border-b border-slate-400/15 light:bg-[#F8FAFC] light:border-slate-200">
            <div className="max-w-[1200px] mx-auto px-6 space-y-10">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  All-In-One Platform or Individual Service
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                  Deploy the full ecosystem—or add any capability individually.
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleCapabilities.map((cap) => (
                  <article
                    key={cap.id}
                    className="uwb-surface rounded-2xl p-6 flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-3">
                      <CmsIcon
                        name={cap.icon}
                        className="w-5 h-5 text-[#38bdf8] light:text-[#0C335A]"
                      />
                      <h3 className="font-display text-lg font-bold text-[#f8fafc] light:text-[#07192D]">
                        {cap.title}
                      </h3>
                      <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                        {cap.summary}
                      </p>
                    </div>
                    <Link
                      href={cap.href}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476]"
                    >
                      <span>{cap.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        <FreeTrialBanner
          id="book-demo"
          defaultService="UWebBox Website & Software Ecosystem"
          title="Start your 7-day free trial of the UWebBox Software Ecosystem."
          subtitle="Use our Next.js e-commerce cart, payment gateways, courier automation, and fraud protection for 7 days—activate a paid plan afterwards to continue."
        />
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
