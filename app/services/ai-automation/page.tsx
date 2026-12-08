import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, FlaskConical } from 'lucide-react';
import { getSiteSettings, listServices } from '@/lib/server/mongodb';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import MetaAutomationSimulator from '@/components/MetaAutomationSimulator';
import DraftNotice from '@/components/DraftNotice';
import ContactBriefForm from '@/components/ContactBriefForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPageMetadata({
  path: '/services/ai-automation',
  title: 'AI & Business Automation',
  description:
    'Division 01: Structured workflow automation, interactive Meta comment-to-inbox preview, and provider-agnostic AI architecture by UWebBox.',
});

export default async function AiAutomationPage() {
  const [allServices, settings] = await Promise.all([
    listServices(),
    getSiteSettings(),
  ]);
  const aiServices = allServices.filter((s) => s.category === 'ai-automation');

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
                Division 01 · AI & Business Automation
              </p>
              <h1 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] light:text-white [text-wrap:balance]">
                Structured workflow automation with a provider-agnostic AI
                foundation.
              </h1>
              <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed max-w-2xl">
                UWebBox designs event-driven messaging automation, comment
                moderation rules, Messenger inbox routing, and voice workflow
                architectures—keeping deterministic rules clear and external AI
                providers decoupled until approved.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6 space-y-12">
            <DraftNotice
              label="Interactive Workflow Preview · No Active Paid AI Dependency"
              title="Simulator runs locally using sample scenarios"
              description="The Meta automation preview below illustrates rule-based comment moderation and inbox handoffs without calling paid external AI APIs. Live client deployments are scoped around each organization's chosen provider."
            />

            <MetaAutomationSimulator />

            {/* Editable CMS Services in this category */}
            <div className="space-y-8 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#38bdf8] light:text-[#0C335A]">
                    Automation Capability Blueprints (Draft Scope)
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                    Core workflow modules in AI & Business Automation
                  </h2>
                </div>
                <Link
                  href="/ai-lab"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] whitespace-nowrap shrink-0 transition-colors"
                >
                  <FlaskConical className="w-4 h-4" />
                  <span>Inspect AI Lab Architecture</span>
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-slate-400/15 light:border-slate-200 pt-8">
                {aiServices.map((srv) => (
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
                      <span>Discuss this workflow</span>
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
              defaultService="AI & Business Automation"
              heading="Scope your messaging, moderation, or business automation workflow."
            />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
