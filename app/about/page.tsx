import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getCmsContent, getSiteSettings } from '@/lib/server/mongodb';
import { buildPageMetadata, formatDisplayBrandName } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPageMetadata({
  path: '/about',
  title: 'About UWebBox',
  description:
    'Learn about UWebBox — a modern Next.js software engineering, AI business automation, and digital products company.',
});

export default async function AboutPage() {
  const [settings, cms] = await Promise.all([
    getSiteSettings(),
    getCmsContent(),
  ]);
  const about = cms.aboutPage;
  const visiblePrinciples = about.principles.filter((p) => p.visible);
  const visibleServices = cms.coreServices.filter((s) => s.visible);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-white light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-22 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                {about.eyebrow}
              </p>
              <h1 className="font-display text-[clamp(2.1rem,3.6vw,3.25rem)] font-bold tracking-tight text-[#f8fafc] light:text-[#07192D] leading-[1.08] [text-wrap:balance]">
                {about.headline}
              </h1>
              <p className="text-base text-[#94a3b8] light:text-slate-600 leading-relaxed max-w-2xl">
                {about.description}
              </p>
            </div>

            <div className="lg:col-span-5 uwb-surface rounded-2xl p-6 space-y-4">
              <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                {about.snapshotTitle}
              </p>
              <dl className="divide-y divide-slate-400/15 light:divide-slate-200 text-sm">
                <div className="py-2.5 first:pt-0 flex justify-between gap-4">
                  <dt className="text-[#94a3b8] light:text-slate-500">Brand</dt>
                  <dd className="font-medium text-[#f8fafc] light:text-[#07192D] text-right">
                    {formatDisplayBrandName(
                      settings.brandName,
                      settings.legalBrandName
                    )}
                  </dd>
                </div>
                {about.snapshotRows.map((row) => (
                  <div key={row.id} className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#94a3b8] light:text-slate-500">
                      {row.label}
                    </dt>
                    <dd className="font-medium text-[#f8fafc] light:text-[#07192D] text-right">
                      {row.value}
                    </dd>
                  </div>
                ))}
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#94a3b8] light:text-slate-500">Primary Desk</dt>
                  <dd className="font-medium text-[#f8fafc] light:text-[#07192D] text-right">
                    {settings.supportEmail}
                  </dd>
                </div>
                <div className="py-2.5 last:pb-0 flex justify-between gap-4">
                  <dt className="text-[#94a3b8] light:text-slate-500">Location</dt>
                  <dd className="font-medium text-[#f8fafc] light:text-[#07192D] text-right">
                    {settings.locationLine}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {visiblePrinciples.length > 0 && (
          <section className="py-16 lg:py-20">
            <div className="max-w-[1200px] mx-auto px-6 space-y-10">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  {about.principlesEyebrow}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                  {about.principlesHeading}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {visiblePrinciples.map((item, idx) => (
                  <article
                    key={item.id}
                    className="uwb-surface rounded-2xl p-7 space-y-3"
                  >
                    <span className="font-mono text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <h3 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                      {item.detail}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="py-16 lg:py-20 bg-[#070b14]/50 border-t border-slate-400/15 light:bg-white light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  Explore UWebBox
                </p>
                <h2 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D]">
                  Core software and automation services
                </h2>
              </div>
              <a
                href="https://app.uwebbox.com"
                className="uwb-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl light:rounded-lg text-sm font-semibold whitespace-nowrap"
              >
                <span>Start Free Forever (BYOK)</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            <div className="divide-y divide-slate-400/15 border-t border-b border-slate-400/15 light:divide-slate-200 light:border-slate-200">
              {visibleServices.map((srv, idx) => (
                <div
                  key={srv.id}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs font-semibold text-[#38bdf8] light:text-[#0C335A] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span className="font-display text-base font-semibold text-[#f8fafc] light:text-[#07192D]">
                      {srv.title}
                    </span>
                    <span className="hidden md:inline text-xs text-[#94a3b8] light:text-slate-500">
                      — {srv.category}
                    </span>
                  </div>
                  <Link
                    href={srv.href}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] whitespace-nowrap transition-colors"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
