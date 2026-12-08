import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { getSiteSettings, listServices } from '@/lib/server/mongodb';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import CourierCheckerTool from '@/components/CourierCheckerTool';
import ContactBriefForm from '@/components/ContactBriefForm';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/services/web-commerce',
  title: 'Web Engineering & Commerce Intelligence Demo',
  description:
    'Explore UWebBox Next.js web engineering alongside the clearly labelled Commerce Intelligence Fraud Checker demonstration using fictional sample data.',
  noIndex: true,
});

export default async function WebCommercePage() {
  const [allServices, settings] = await Promise.all([
    listServices(),
    getSiteSettings(),
  ]);
  const webServices = allServices.filter((s) => s.category === 'web-commerce');

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-[#0C335A] light:text-white light:border-[#195996]/35">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 space-y-6">
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#38bdf8] hover:text-sky-200 light:text-sky-200 light:hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Divisions & Services</span>
            </Link>

            <div className="max-w-3xl space-y-4">
              <p className="text-xs font-medium text-[#38bdf8] light:text-sky-300 tracking-wide">
                Web Engineering & Commerce Intelligence Preview
              </p>
              <h1 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] light:text-white [text-wrap:balance]">
                Next.js web engineering & interactive courier risk demo.
              </h1>
              <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed max-w-2xl">
                UWebBox has expanded this workspace into two dedicated
                divisions:{' '}
                <Link
                  href="/services/software-engineering"
                  className="text-[#38bdf8] underline underline-offset-4 hover:text-sky-200 light:text-sky-200 light:hover:text-white"
                >
                  Software & Web Engineering
                </Link>{' '}
                and{' '}
                <Link
                  href="/services/commerce-intelligence"
                  className="text-[#38bdf8] underline underline-offset-4 hover:text-sky-200 light:text-sky-200 light:hover:text-white"
                >
                  Commerce Intelligence
                </Link>
                . Test our fictional Fraud Checker demo below.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6 space-y-16">
            <div className="space-y-5">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-medium text-[#38bdf8] light:text-[#0C335A]">
                  DEMO — FICTIONAL SAMPLE DATA
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                  Interactive Delivery Risk Interface Preview
                </h2>
              </div>
              <CourierCheckerTool />
            </div>

            <div className="space-y-8">
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#38bdf8] light:text-[#0C335A]">
                  Editable Catalog Entries
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                  Web & Commerce capabilities
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-slate-400/15 light:border-slate-200 pt-8">
                {webServices.map((srv) => (
                  <article
                    key={srv.id}
                    className="uwb-surface rounded-2xl p-6 flex flex-col justify-between space-y-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs text-[#94a3b8] light:text-slate-500">
                        <span className="font-mono font-semibold text-[#38bdf8] light:text-[#0C335A]">
                          {srv.number}.
                        </span>
                        <span>{srv.pricingNote}</span>
                      </div>
                      <h3 className="font-display text-xl font-semibold text-[#f8fafc] light:text-[#07192D]">
                        {srv.title}
                      </h3>
                      <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                        {srv.summary}
                      </p>
                      <ul className="space-y-1.5 text-sm text-slate-300 light:text-slate-700 pt-1">
                        {srv.deliverables.map((item, idx) => (
                          <li key={idx} className="flex items-baseline gap-2.5">
                            <span
                              aria-hidden="true"
                              className="text-[#38bdf8] light:text-[#0C335A] font-mono text-xs"
                            >
                              —
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <a
                      href="#inquiry"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] transition-colors"
                    >
                      <span>Discuss this scope</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </article>
                ))}
              </div>
            </div>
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
              defaultService="Commerce Intelligence"
              heading="Discuss your web platform or commerce architecture."
            />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
