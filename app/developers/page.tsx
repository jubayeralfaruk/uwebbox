import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, BookOpen, Code2, Cpu, Shield } from 'lucide-react';
import { getSiteSettings } from '@/lib/server/mongodb';
import {
  buildPageMetadata,
  normalizeOptionalExternalUrl,
} from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import DraftNotice from '@/components/DraftNotice';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/developers',
  title: 'Developer Resources & Open Source',
  description:
    'Division 05: UWebBox open-source tools, integration contract outlines, provider-agnostic AI architecture notes, and engineering baselines.',
});

const CONTRACT_SURFACES = [
  {
    name: 'CourierRiskProvider',
    file: 'lib/courier-risk.ts',
    status: 'Demo Adapter Active · Live Providers Disabled',
    summary:
      'Typed interface separating UI risk reporting from underlying data sources so authorized merchant courier connectors can be added cleanly later.',
  },
  {
    name: 'AiProviderAdapter',
    file: 'lib/server/ai-provider.ts',
    status: 'Provider-Agnostic Boundary · Public AI Inactive',
    summary:
      'Vendor-neutral completion contract designed to support Gemini, OpenAI, Anthropic, or private self-hosted models when approved.',
  },
  {
    name: 'FutureServiceRecord & FutureProductRecord',
    file: 'lib/ecosystem-catalog.ts',
    status: 'CMS-Ready Content Schema',
    summary:
      'Structured schemas for services, products, divisions, pricing models, and SEO metadata prepared for future administrative publishing.',
  },
];

export default async function DeveloperResourcesPage() {
  const settings = await getSiteSettings();
  const subdomainUrl = normalizeOptionalExternalUrl(settings.openSource3dUrl);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-[#0C335A] light:text-white light:border-[#195996]/35">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 space-y-5">
            <p className="text-xs font-medium text-[#38bdf8] light:text-sky-300 tracking-wide">
              Division 05 · Developer Resources & Open Source
            </p>
            <h1 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] light:text-white max-w-3xl [text-wrap:balance]">
              Open-source tools, clean integration contracts, and transparent
              engineering standards.
            </h1>
            <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed max-w-2xl">
              Explore UWebBox&apos;s open-source 3D Studio project, inspect the
              architectural boundaries used across our web platform, and follow
              upcoming developer documentation as public APIs mature.
            </p>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6 space-y-14">
            <DraftNotice
              label="Developer Hub (Expanding)"
              title="Public SDKs & live API keys are not issued yet"
              description="This hub documents UWebBox's open-source work and internal integration boundaries. Full public API documentation will be published only after commercial APIs are finalized."
            />

            {/* Featured Open Source Project */}
            <div className="uwb-surface rounded-2xl p-7 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#38bdf8] light:text-[#0C335A]">
                  <Code2 className="w-4 h-4" />
                  <span>Featured Open Source Project</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D]">
                  {settings.openSource3dLabel}
                </h2>
                <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed max-w-2xl">
                  A browser-native 3D showcase and promotional clip workspace
                  built by UWebBox for creators, merchants, and web developers.
                  Launch the embedded browser preview or open the dedicated
                  open-source subdomain.
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-wrap lg:flex-col items-start lg:items-end gap-3">
                <Link
                  href="/products/3d-studio"
                  className="uwb-btn-primary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl light:rounded-lg text-sm whitespace-nowrap"
                >
                  <span>Open Browser Preview</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                {subdomainUrl && (
                  <a
                    href={subdomainUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] transition-colors"
                  >
                    <span>{subdomainUrl.replace(/^https?:\/\//, '')}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>

            {/* Architecture Contracts */}
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#38bdf8] light:text-[#0C335A]">
                  Internal Architecture Boundaries
                </p>
                <h2 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D]">
                  Core interfaces prepared for future integrations
                </h2>
              </div>

              <div className="uwb-surface divide-y divide-slate-400/15 light:divide-slate-200 rounded-2xl px-6">
                {CONTRACT_SURFACES.map((item) => (
                  <div
                    key={item.name}
                    className="py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
                  >
                    <div className="lg:col-span-4 space-y-1">
                      <h3 className="font-mono text-sm font-semibold text-[#38bdf8] light:text-[#0C335A]">
                        {item.name}
                      </h3>
                      <p className="font-mono text-xs text-slate-400 light:text-slate-500">
                        {item.file}
                      </p>
                    </div>
                    <div className="lg:col-span-5">
                      <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                    <div className="lg:col-span-3 lg:text-right">
                      <span className="text-xs font-medium text-slate-300 light:text-slate-700">
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Engineering Baselines */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
              <div className="space-y-2.5">
                <Shield className="w-5 h-5 text-[#38bdf8] light:text-[#0C335A]" />
                <h3 className="font-display text-lg font-semibold text-[#f8fafc] light:text-[#07192D]">
                  Security-First Defaults
                </h3>
                <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                  Server-only credentials, Zod payload validation, NoSQL
                  operator rejection, per-route authentication, and explicit
                  rate limiting across API surfaces.
                </p>
              </div>
              <div className="space-y-2.5">
                <Cpu className="w-5 h-5 text-[#38bdf8] light:text-[#0C335A]" />
                <h3 className="font-display text-lg font-semibold text-[#f8fafc] light:text-[#07192D]">
                  AI Lab Preview Policy
                </h3>
                <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                  Live paid AI APIs stay off until explicitly approved. Inspect
                  our provider-agnostic blueprint inside the{' '}
                  <Link
                    href="/ai-lab"
                    className="text-[#38bdf8] font-medium underline underline-offset-4 hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476]"
                  >
                    AI Lab preview
                  </Link>
                  .
                </p>
              </div>
              <div className="space-y-2.5">
                <BookOpen className="w-5 h-5 text-[#38bdf8] light:text-[#0C335A]" />
                <h3 className="font-display text-lg font-semibold text-[#f8fafc] light:text-[#07192D]">
                  Engineering Notes
                </h3>
                <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                  Follow upcoming technical guides and architecture outlines in{' '}
                  <Link
                    href="/insights"
                    className="text-[#38bdf8] font-medium underline underline-offset-4 hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476]"
                  >
                    UWebBox Insights
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
