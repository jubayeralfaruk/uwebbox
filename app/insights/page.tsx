import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getSiteSettings } from '@/lib/server/mongodb';
import { DRAFT_INSIGHTS } from '@/lib/ecosystem-catalog';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import DraftNotice from '@/components/DraftNotice';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/insights',
  title: 'Insights & Engineering Notes',
  description:
    'Editorial architecture outlines and upcoming engineering articles from UWebBox covering Next.js systems, provider-agnostic AI design, and commerce tooling.',
  noIndex: true,
});

export default async function InsightsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-white light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 space-y-5">
            <p className="text-xs font-medium text-[#38bdf8] light:text-[#0C335A]">
              UWebBox Journal · Engineering Insights
            </p>
            <h1 className="font-display text-[clamp(2.1rem,3.6vw,3.2rem)] font-bold tracking-tight text-[#f8fafc] light:text-[#07192D] leading-[1.08] max-w-3xl [text-wrap:balance]">
              Technical notes on modular software, security, and practical
              automation.
            </h1>
            <p className="text-base text-[#94a3b8] light:text-slate-600 leading-relaxed max-w-2xl">
              An editorial structure prepared for UWebBox engineering articles
              and future CMS-managed publications. Draft article outlines below
              reflect active architecture topics.
            </p>
          </div>
        </section>

        <section className="py-14 lg:py-16">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <DraftNotice
              label="Editorial Draft Queue"
              title="Full articles scheduled for upcoming publishing phase"
              description="These outlines establish the UWebBox Insights layout and taxonomy so future blog posts can be published directly through the administrative CMS."
            />

            <div className="uwb-surface divide-y divide-slate-400/15 light:divide-slate-200 rounded-2xl px-6 sm:px-8">
              {DRAFT_INSIGHTS.map((entry, idx) => (
                <article
                  key={entry.slug}
                  className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                >
                  <div className="lg:col-span-3 space-y-1 text-xs text-[#94a3b8] light:text-slate-500">
                    <p className="font-mono font-semibold text-[#38bdf8] light:text-[#0C335A]">
                      0{idx + 1}. {entry.category}
                    </p>
                    <p>{entry.readingScope}</p>
                  </div>
                  <div className="lg:col-span-9 space-y-2.5">
                    <h2 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                      {entry.title}
                    </h2>
                    <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed max-w-2xl">
                      {entry.summary}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <p className="text-sm text-[#94a3b8] light:text-slate-600">
                Interested in a technical deep dive on one of our divisions?
              </p>
              <Link
                href="/developers"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] transition-colors"
              >
                <span>Visit Developer Resources</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
