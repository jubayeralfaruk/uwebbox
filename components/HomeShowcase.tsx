'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight, CalendarCheck, CheckCircle2, Globe } from 'lucide-react';
import type { UWebBoxService } from '@/lib/catalog-seed';
import { DEFAULT_CMS_CONTENT, type CmsContent } from '@/lib/cms-content';
import type { SiteSettings } from '@/lib/site-settings';
import CmsIcon from './CmsIcon';
import Navbar from './Navbar';
import SiteFooter from './SiteFooter';
import HeroArchitectureCanvas from './HeroArchitectureCanvas';
import FreeTrialBanner from './FreeTrialBanner';

interface HomeShowcaseProps {
  initialServices: UWebBoxService[];
  settings: SiteSettings;
  cms?: CmsContent;
}

export default function HomeShowcase({
  settings,
  cms = DEFAULT_CMS_CONTENT,
}: HomeShowcaseProps) {
  const homeProducts = cms.products.filter((p) => p.visible && p.showOnHome);
  const homeServices = cms.coreServices.filter((s) => s.visible && s.showOnHome);
  const whyPillars = cms.home.whyPillars.filter((p) => p.visible);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        {/* 1. HERO & INTERACTIVE ECOSYSTEM OVERVIEW */}
        <section className="relative overflow-hidden bg-transparent border-b border-slate-400/15 light:bg-[#0C335A] light:text-white light:border-[#195996]/40">
          <div
            aria-hidden="true"
            className="hidden light:block pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
              backgroundSize: '56px 56px',
            }}
          />

          <div className="relative max-w-[1200px] mx-auto px-6 py-16 lg:py-22">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-7 space-y-6"
              >
                <div className="space-y-4">
                  <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300 tracking-wide">
                    {settings.heroEyebrow}
                  </p>
                  <h1 className="font-display text-[clamp(2rem,3.6vw,3.35rem)] font-extrabold tracking-[-0.03em] text-[#f8fafc] light:text-white leading-[1.08] [text-wrap:balance]">
                    {settings.heroHeadline}
                  </h1>
                  <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed max-w-xl">
                    {settings.heroSubheadline}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <a
                    href="#book-demo"
                    className="inline-flex items-center gap-2 h-12 px-6 rounded-xl uwb-btn-primary light:!bg-white light:hover:!bg-sky-50 light:!text-[#0C335A] light:rounded-lg light:font-semibold text-sm whitespace-nowrap shrink-0"
                  >
                    <CalendarCheck className="w-4 h-4" />
                    <span>{settings.heroPrimaryCta || 'Start 7-Day Free Trial'}</span>
                  </a>

                  <Link
                    href="/software"
                    className="inline-flex items-center gap-2 h-12 px-5 rounded-xl light:rounded-lg border border-slate-400/25 text-sm font-semibold text-[#f8fafc] hover:border-[#38bdf8]/50 light:border-white/30 light:text-white light:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{settings.heroSecondaryCta || 'Explore Software'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                {cms.home.heroTrustPoints.length > 0 && (
                  <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#94a3b8] light:text-sky-100/90">
                    {cms.home.heroTrustPoints.map((pt) => (
                      <span key={pt} className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#38bdf8] light:text-sky-300" />
                        <span>{pt}</span>
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.34,
                  delay: 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="lg:col-span-5 flex flex-col"
              >
                <HeroArchitectureCanvas tabs={cms.home.heroTabs} />
              </motion.div>
            </div>
          </div>
        </section>

        {/* 2. SOFTWARE HUB & LIVE DEMOS SPOTLIGHT */}
        <section className="py-18 lg:py-22 bg-transparent border-b border-slate-400/15 light:bg-white light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  {cms.home.softwareSectionEyebrow}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#f8fafc] light:text-[#07192D] [text-wrap:balance]">
                  {cms.home.softwareSectionHeading}
                </h2>
              </div>
              <Link
                href="/software"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] shrink-0"
              >
                <span>Open Software Hub</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {cms.home.featuredSoftwareVisible && (
              <div className="uwb-surface rounded-2xl p-7 sm:p-9 light:!bg-[#0C335A] light:!text-white light:!border-[#195996] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-8 space-y-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#38bdf8]/15 text-[#38bdf8] light:bg-white/15 light:text-sky-200 text-xs font-semibold">
                    <Globe className="w-3.5 h-3.5" />
                    <span>{cms.home.featuredSoftwareBadge}</span>
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-white tracking-tight">
                    {cms.home.featuredSoftwareTitle}
                  </h3>
                  <p className="text-sm sm:text-base text-[#94a3b8] light:text-slate-200 leading-relaxed max-w-2xl">
                    {cms.home.featuredSoftwareDescription}
                  </p>
                </div>
                <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
                  <Link
                    href={cms.home.featuredSoftwareHref}
                    className="uwb-btn-primary inline-flex items-center gap-2 px-5 py-3 rounded-xl light:rounded-lg light:!bg-white light:hover:!bg-sky-50 light:!text-[#0C335A] text-sm font-semibold whitespace-nowrap"
                  >
                    <span>{cms.home.featuredSoftwareCta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}

            {homeProducts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {homeProducts.map((product) => (
                  <article
                    key={product.id}
                    className="uwb-surface rounded-2xl p-6 flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-3">
                      <div
                        className={`flex items-center justify-between text-xs font-semibold ${
                          product.isComingSoon
                            ? 'text-amber-300 light:text-amber-700'
                            : 'text-[#38bdf8] light:text-[#0C335A]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <CmsIcon name={product.icon} className="w-4 h-4" />
                          <span>{product.category}</span>
                        </span>
                        <span>{product.isComingSoon ? 'Coming Soon' : 'Live'}</span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                        {product.name}
                      </h3>
                      <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                        {product.shortDescription}
                      </p>
                    </div>
                    <Link
                      href={product.productHref}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476]"
                    >
                      <span>{product.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 3. CORE SERVICES (DYNAMIC COUNT & SERIAL ORDER) */}
        {homeServices.length > 0 && (
          <section className="py-18 lg:py-22 bg-transparent border-b border-slate-400/15 light:bg-[#F8FAFC] light:border-slate-200">
            <div className="max-w-[1200px] mx-auto px-6 space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2 max-w-2xl">
                  <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                    {cms.home.servicesSectionEyebrow}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#f8fafc] light:text-[#07192D] [text-wrap:balance]">
                    {cms.home.servicesSectionHeading}
                  </h2>
                </div>
                <Link
                  href="/services"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] shrink-0"
                >
                  <span>View All Services</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {homeServices.map((srv) => (
                  <article
                    key={srv.id}
                    className="uwb-surface rounded-2xl p-7 flex flex-col justify-between gap-6"
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                        <CmsIcon name={srv.icon} className="w-4 h-4" />
                        <span>{srv.badge}</span>
                      </div>
                      <h3 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                        {srv.title}
                      </h3>
                      <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                        {srv.summary}
                      </p>
                      <ul className="space-y-1.5 pt-2 border-t border-slate-400/15 light:border-slate-200 text-sm text-slate-300 light:text-slate-700">
                        {srv.points.map((pt) => (
                          <li key={pt} className="flex items-start gap-2.5">
                            <CheckCircle2 className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      href={srv.href}
                      className="uwb-btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl light:rounded-lg text-sm font-semibold w-fit"
                    >
                      <span>{srv.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 4. WHY NEXT.JS & UWEBBOX */}
        {whyPillars.length > 0 && (
          <section className="py-18 lg:py-22 bg-[#0b1120]/55 border-b border-slate-400/15 light:bg-[#07192D] light:text-white light:border-[#195996]/35">
            <div className="max-w-[1200px] mx-auto px-6 space-y-10">
              <div className="space-y-2.5 max-w-2xl">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300 tracking-wide">
                  {cms.home.whySectionEyebrow}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#f8fafc] light:text-white [text-wrap:balance]">
                  {cms.home.whySectionHeading}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-slate-400/15 light:border-white/12 pt-10">
                {whyPillars.map((pillar, idx) => (
                  <div key={pillar.id} className="space-y-3">
                    <div className="flex items-center gap-2 text-[#38bdf8] light:text-sky-300">
                      <CmsIcon name={pillar.icon} className="w-4 h-4" />
                      <span className="font-mono text-xs font-semibold">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#f8fafc] light:text-white leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#94a3b8] light:text-slate-300 leading-relaxed">
                      {pillar.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 5. COMPACT 7-DAY FREE TRIAL CTA */}
        <FreeTrialBanner
          id="book-demo"
          defaultService="UWebBox Website & Software Ecosystem"
          title="Start your 7-day free trial of UWebBox today."
          subtitle="Try our Next.js website ecosystem or individual automation tools for 7 days—switch to a paid package afterwards to keep running uninterrupted."
        />
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
