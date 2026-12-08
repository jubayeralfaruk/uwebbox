import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getSiteSettings } from '@/lib/server/mongodb';
import { DRAFT_ENGAGEMENT_MODELS } from '@/lib/ecosystem-catalog';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import DraftNotice from '@/components/DraftNotice';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/pricing',
  title: 'Pricing & Engagement Models',
  description:
    'Overview of UWebBox engagement structures for custom software builds, digital product licensing, and ongoing engineering support. Final commercial rates are pending.',
  noIndex: true,
});

export default async function PricingPage() {
  const settings = await getSiteSettings();

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-white light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 space-y-5">
            <p className="text-xs font-medium text-[#38bdf8] light:text-[#0C335A]">
              Pricing Architecture · Draft Engagement Models
            </p>
            <h1 className="font-display text-[clamp(2.1rem,3.6vw,3.2rem)] font-bold tracking-tight text-[#f8fafc] light:text-[#07192D] leading-[1.08] max-w-3xl [text-wrap:balance]">
              Engagement models prepared for custom builds, products, and future
              subscriptions.
            </h1>
            <p className="text-base text-[#94a3b8] light:text-slate-600 leading-relaxed max-w-2xl">
              Commercial pricing tiers, free plans, and paid subscription rates
              are currently being finalized. This page outlines the engagement
              structures UWebBox is preparing—without publishing placeholder
              prices.
            </p>
          </div>
        </section>

        <section className="py-14 lg:py-16">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <DraftNotice
              label="Pricing Status: Pending Commercial Confirmation"
              title="No active online billing or finalized price list yet"
              description="Commercial fees, product licensing tiers, and subscription billing will be activated in a future approved phase. For custom project scoping today, contact our engineering desk directly."
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {DRAFT_ENGAGEMENT_MODELS.map((model, idx) => (
                <article
                  key={model.id}
                  className="uwb-surface rounded-2xl p-7 flex flex-col justify-between gap-8"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs text-[#94a3b8] light:text-slate-500">
                      <span className="font-mono font-semibold text-[#38bdf8] light:text-[#0C335A]">
                        0{idx + 1}.
                      </span>
                      <span>{model.statusLabel}</span>
                    </div>
                    <h2 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D]">
                      {model.name}
                    </h2>
                    <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                      {model.audience}
                    </p>
                    <p className="text-xs font-medium text-[#38bdf8] light:text-[#0C335A] pt-2 border-t border-slate-400/15 light:border-slate-200">
                      {model.structure}
                    </p>
                    <ul className="space-y-2 text-sm text-slate-300 light:text-slate-700 pt-2">
                      {model.highlights.map((item) => (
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

                  <Link
                    href="/contact"
                    className="uwb-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl light:rounded-lg text-sm"
                  >
                    <span>Request Custom Scope</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
