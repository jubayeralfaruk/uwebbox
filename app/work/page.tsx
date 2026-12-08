import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getSiteSettings } from '@/lib/server/mongodb';
import { DRAFT_CASE_STUDY_SLOTS } from '@/lib/ecosystem-catalog';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import DraftNotice from '@/components/DraftNotice';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/work',
  title: 'Portfolio & Case Studies',
  description:
    'UWebBox portfolio and engineering case study structure. Verified client case studies will be published here as publication permissions are confirmed.',
  noIndex: true,
});

export default async function WorkPortfolioPage() {
  const settings = await getSiteSettings();

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-white light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 space-y-5">
            <p className="text-xs font-medium text-[#38bdf8] light:text-[#0C335A]">
              Portfolio & Case Studies · Draft Architecture
            </p>
            <h1 className="font-display text-[clamp(2.1rem,3.6vw,3.2rem)] font-bold tracking-tight text-[#f8fafc] light:text-[#07192D] leading-[1.08] max-w-3xl [text-wrap:balance]">
              Verified architecture documentation—published only with real
              proof.
            </h1>
            <p className="text-base text-[#94a3b8] light:text-slate-600 leading-relaxed max-w-2xl">
              UWebBox does not display fabricated client logos, synthetic
              testimonials, or unverified metrics. This page establishes our
              case study structure while verified client write-ups are prepared
              for publication.
            </p>
          </div>
        </section>

        <section className="py-14 lg:py-16">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <DraftNotice
              label="Draft Portfolio Slots"
              title="Client case studies pending publication approval"
              description="The entries below represent UWebBox's internal engineering blueprints and reserved case-study slots. Live browser products are available to inspect directly right now."
            />

            <div className="space-y-6">
              {DRAFT_CASE_STUDY_SLOTS.map((slot, index) => (
                <article
                  key={slot.id}
                  className="uwb-surface rounded-2xl p-7 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                >
                  <div className="lg:col-span-5 space-y-2">
                    <div className="flex items-center gap-2 text-xs text-[#94a3b8] light:text-slate-500">
                      <span className="font-mono font-semibold text-[#38bdf8] light:text-[#0C335A] tabular-nums">
                        0{index + 1}.
                      </span>
                      <span>{slot.division}</span>
                      <span aria-hidden="true">·</span>
                      <span>Draft Slot</span>
                    </div>
                    <h2 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D]">
                      {slot.title}
                    </h2>
                  </div>

                  <div className="lg:col-span-7 space-y-4">
                    <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                      {slot.scopeSummary}
                    </p>
                    <ul className="space-y-1.5 text-sm text-slate-300 light:text-slate-700 pt-2 border-t border-slate-400/15 light:border-slate-200">
                      {slot.architectureNotes.map((note) => (
                        <li key={note} className="flex items-baseline gap-2.5">
                          <span
                            aria-hidden="true"
                            className="font-mono text-xs text-[#38bdf8] light:text-[#0C335A]"
                          >
                            —
                          </span>
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>

            <div className="uwb-surface rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="font-display text-base font-semibold text-[#f8fafc] light:text-[#07192D]">
                  Want to test live UWebBox engineering directly?
                </p>
                <p className="text-sm text-[#94a3b8] light:text-slate-600">
                  Try our interactive Clinical Eye Chart, Open Source 3D Studio,
                  or fictional Commerce Intelligence demo.
                </p>
              </div>
              <Link
                href="/products"
                className="uwb-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl light:rounded-lg text-sm whitespace-nowrap"
              >
                <span>Inspect Live Products</span>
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
