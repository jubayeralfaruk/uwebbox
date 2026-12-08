import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getSiteSettings, listServices } from '@/lib/server/mongodb';
import {
  BUSINESS_DIVISIONS,
  FUTURE_SERVICE_RECORDS,
} from '@/lib/ecosystem-catalog';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import DraftNotice from '@/components/DraftNotice';
import ContactBriefForm from '@/components/ContactBriefForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPageMetadata({
  path: '/services',
  title: 'Services & Business Divisions',
  description:
    'Explore UWebBox across five strategic technology divisions: AI & Business Automation, Software & Web Engineering, Commerce Intelligence, Digital Products, and Developer Resources.',
});

export default async function ServicesOverviewPage() {
  const [services, settings] = await Promise.all([
    listServices(),
    getSiteSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        {/* Editorial Header */}
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-white light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 space-y-6">
            <p className="text-xs font-medium text-[#38bdf8] light:text-[#0C335A]">
              UWebBox Services Architecture · Five Strategic Divisions
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
              <h1 className="lg:col-span-7 font-display text-[clamp(2.1rem,3.6vw,3.2rem)] font-bold tracking-tight text-[#f8fafc] light:text-[#07192D] leading-[1.08] [text-wrap:balance]">
                Structured engineering divisions designed to grow with your
                organization.
              </h1>
              <p className="lg:col-span-5 text-sm sm:text-base text-[#94a3b8] light:text-slate-600 leading-relaxed">
                UWebBox organizes its capabilities into five clear technical
                divisions. Commercial packages and fixed pricing tiers are being
                finalized progressively; every division below is structured for
                direct technical scoping today.
              </p>
            </div>
          </div>
        </section>

        {/* Transparency Notice */}
        <section className="pt-10 pb-4">
          <div className="max-w-[1200px] mx-auto px-6">
            <DraftNotice
              label="Strategic Division Blueprint"
              title="Commercial packages & pricing models are editable drafts"
              description="The five divisions and service blueprints below establish UWebBox's modular service architecture. Finalized commercial tiers, SLAs, and subscription plans will be published as each offering is confirmed."
            />
          </div>
        </section>

        {/* Five Divisions Architectural Index */}
        <section className="py-14 lg:py-16">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <div className="uwb-surface divide-y divide-slate-400/15 light:divide-slate-200 rounded-2xl px-6 sm:px-8">
              {BUSINESS_DIVISIONS.map((division) => (
                <div
                  key={division.id}
                  className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                >
                  <div className="lg:col-span-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-[#94a3b8] light:text-slate-500">
                      <span className="font-mono font-semibold text-[#38bdf8] light:text-[#0C335A] tabular-nums">
                        {division.number}.
                      </span>
                      <span>{division.statusLabel}</span>
                    </div>
                    <h2 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                      {division.name}
                    </h2>
                    <p className="text-xs text-[#94a3b8] light:text-slate-500">{division.kicker}</p>
                  </div>

                  <div className="lg:col-span-5 space-y-3">
                    <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                      {division.summary}
                    </p>
                    <ul className="space-y-1.5 text-sm text-slate-300 light:text-slate-700">
                      {division.focusAreas.map((item) => (
                        <li key={item} className="flex items-baseline gap-2.5">
                          <span
                            aria-hidden="true"
                            className="font-mono text-xs text-[#38bdf8] light:text-[#0C335A]"
                          >
                            —
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lg:col-span-3 flex lg:justify-end">
                    <Link
                      href={division.href}
                      className="uwb-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl light:rounded-lg text-sm whitespace-nowrap"
                    >
                      <span>Open Division</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Future-Ready Service Blueprints */}
        <section className="py-14 lg:py-16 bg-[#070b14]/50 border-y border-slate-400/15 light:bg-white light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-[#38bdf8] light:text-[#0C335A]">
                Modular Service Schema Preview (Draft)
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                How UWebBox structures delivery scope, benefits, and milestones.
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {FUTURE_SERVICE_RECORDS.map((record) => (
                <article
                  key={record.id}
                  className="uwb-surface rounded-2xl p-6 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div className="text-xs text-[#94a3b8] light:text-slate-500">
                      <span className="font-mono text-[#38bdf8] light:text-[#0C335A]">
                        0{record.displayOrder}.
                      </span>{' '}
                      <span>
                        {record.status === 'demo'
                          ? 'Demo Preview Available'
                          : 'Draft Service Blueprint'}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                      {record.name}
                    </h3>
                    <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                      {record.detailedDescription}
                    </p>
                    <div className="pt-3 border-t border-slate-400/15 light:border-slate-200 space-y-2">
                      <p className="text-xs font-semibold text-[#f8fafc] light:text-[#07192D]">
                        Delivery Workflow
                      </p>
                      <ol className="space-y-1 text-xs text-[#94a3b8] light:text-slate-600">
                        {record.deliveryProcess.map((step, i) => (
                          <li key={step} className="flex items-baseline gap-2">
                            <span className="font-mono text-[#38bdf8] light:text-[#0C335A] tabular-nums">
                              0{i + 1}
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>

                  <Link
                    href={record.ctaHref}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] transition-colors"
                  >
                    <span>{record.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Inquiry Section */}
        <section className="py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <ContactBriefForm services={services} settings={settings} />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
