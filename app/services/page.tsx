import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CalendarCheck, CheckCircle2, Layers } from 'lucide-react';
import { getCmsContent, getSiteSettings } from '@/lib/server/mongodb';
import { buildPageMetadata } from '@/lib/site-settings';
import CmsIcon from '@/components/CmsIcon';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import FreeTrialBanner from '@/components/FreeTrialBanner';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPageMetadata({
  path: '/services',
  title: 'Services & Packages — Websites, AI Automation, Voice Calling & Fraud Protection',
  description:
    'Explore UWebBox service packages, 7-day free trial onboarding, Next.js website builds (with included Meta Pixel & CAPI), AI voice calling, and courier fraud protection.',
});

export default async function ServicesOverviewPage() {
  const [settings, cms] = await Promise.all([
    getSiteSettings(),
    getCmsContent(),
  ]);
  const visiblePackages = cms.servicePackages.filter((p) => p.visible);
  const visibleServices = cms.coreServices.filter((s) => s.visible);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-white light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="space-y-4 max-w-3xl">
              <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                {cms.servicesPage.eyebrow}
              </p>
              <h1 className="font-display text-[clamp(2.1rem,3.6vw,3.2rem)] font-bold tracking-tight text-[#f8fafc] light:text-[#07192D] leading-[1.08] [text-wrap:balance]">
                {cms.servicesPage.headline}
              </h1>
              <p className="text-sm sm:text-base text-[#94a3b8] light:text-slate-600 leading-relaxed max-w-2xl">
                {cms.servicesPage.subheadline}{' '}
                <Link
                  href="/products"
                  className="font-semibold text-[#38bdf8] light:text-[#0C335A] underline underline-offset-4"
                >
                  View Software &amp; Products
                </Link>
                .
              </p>
            </div>

            <a
              href="#book"
              className="uwb-btn-primary inline-flex items-center gap-2 h-12 px-6 rounded-xl light:rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 w-fit"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Start 7-Day Free Trial</span>
            </a>
          </div>
        </section>

        {visiblePackages.length > 0 && (
          <section className="py-14 lg:py-18 border-b border-slate-400/15 light:border-slate-200">
            <div className="max-w-[1200px] mx-auto px-6 space-y-10">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  <Layers className="w-4 h-4" />
                  <span>Service Packages &amp; 7-Day Trial Policy</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                  {cms.servicesPage.packagesHeading}
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {visiblePackages.map((pkg) => (
                  <article
                    key={pkg.id}
                    className={`uwb-surface rounded-2xl p-7 flex flex-col justify-between gap-6 ${
                      pkg.featured
                        ? 'ring-2 ring-[#38bdf8]/50 light:ring-[#0C335A]'
                        : ''
                    }`}
                  >
                    <div className="space-y-4">
                      <span className="inline-block text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                        {pkg.badge}
                      </span>
                      <h3 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D]">
                        {pkg.name}
                      </h3>
                      <p className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#38bdf8]/10 text-[#38bdf8] light:bg-slate-100 light:text-[#0C335A] w-fit">
                        {pkg.planType}
                      </p>
                      <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                        {pkg.audience}
                      </p>
                      <ul className="space-y-2 pt-3 border-t border-slate-400/15 light:border-slate-200 text-sm text-slate-300 light:text-slate-700">
                        {pkg.includes.map((item) => (
                          <li key={item} className="flex items-start gap-2.5">
                            <CheckCircle2 className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <a
                      href={pkg.ctaHref}
                      className="uwb-btn-primary inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl light:rounded-lg text-sm font-semibold"
                    >
                      <span>{pkg.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {visibleServices.length > 0 && (
          <section className="py-14 lg:py-18 light:bg-white">
            <div className="max-w-[1200px] mx-auto px-6 space-y-8">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  Individual Services
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                  {cms.servicesPage.servicesHeading}
                </h2>
              </div>

              <div className="space-y-6">
                {visibleServices.map((item, idx) => (
                  <article
                    key={item.id}
                    className="uwb-surface rounded-2xl p-7 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
                  >
                    <div className="lg:col-span-5 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                        <CmsIcon name={item.icon} className="w-4 h-4" />
                        <span className="font-mono">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span>{item.category}</span>
                        {item.subcategory && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{item.subcategory}</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>

                    <div className="lg:col-span-4">
                      <ul className="space-y-2 text-sm text-slate-300 light:text-slate-700">
                        {item.points.map((point) => (
                          <li key={point} className="flex items-start gap-2.5">
                            <CheckCircle2 className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="lg:col-span-3 flex lg:justify-end">
                      <Link
                        href={item.href}
                        className="uwb-btn-primary inline-flex items-center gap-2 px-5 py-3 rounded-xl light:rounded-lg text-sm font-semibold whitespace-nowrap"
                      >
                        <span>{item.ctaLabel}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        <FreeTrialBanner
          id="book"
          defaultService="UWebBox Website & Software Ecosystem"
          title="Start your 7-day free trial or discuss custom service charges."
          subtitle="Click Start 7-Day Free Trial to open our instant trial popup, or contact our desk directly for package details."
        />
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
