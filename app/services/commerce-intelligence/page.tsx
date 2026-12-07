import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getSiteSettings, listServices } from '@/lib/server/mongodb';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import CourierCheckerTool from '@/components/CourierCheckerTool';
import ContactBriefForm from '@/components/ContactBriefForm';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/services/commerce-intelligence',
  title: 'Commerce Intelligence & Fraud Checker Demo',
  description:
    'Division 03: Storefront tracking architecture, order-risk UX, and the UWebBox Fraud Checker demonstration powered strictly by fictional sample data.',
});

export default async function CommerceIntelligencePage() {
  const [services, settings] = await Promise.all([
    listServices(),
    getSiteSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc]">
      <Navbar />

      <main className="flex-1">
        <section className="bg-[#070b14]/55 border-b border-slate-400/15">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 space-y-6">
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#38bdf8] hover:text-sky-200 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Divisions & Services</span>
            </Link>

            <div className="max-w-3xl space-y-4">
              <p className="text-xs font-medium text-[#38bdf8] tracking-wide">
                Division 03 · Commerce Intelligence (Interactive Demo)
              </p>
              <h1 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] [text-wrap:balance]">
                Storefront telemetry and order-risk tooling built on transparent
                integration boundaries.
              </h1>
              <p className="text-base text-[#94a3b8] leading-relaxed max-w-2xl">
                Commerce Intelligence focuses on e-commerce conversion tracking,
                order verification flows, and future merchant courier connectors.
                Below is our clearly labelled Fraud Checker demonstration using
                fictional sample data only.
              </p>
            </div>
          </div>
        </section>

        {/* Fraud Checker Demo Section */}
        <section className="py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6 space-y-12">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-medium text-[#38bdf8]">
                Interactive Demonstration · Fictional Sample Records
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] tracking-tight">
                Delivery Risk & Return-Ratio Interface Preview
              </h2>
            </div>

            <CourierCheckerTool />

            {/* Architecture Specification Table */}
            <div className="pt-8 border-t border-slate-400/15 grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-2">
                <p className="font-mono text-xs font-semibold text-[#38bdf8]">
                  01.
                </p>
                <h3 className="font-display text-lg font-semibold text-[#f8fafc]">
                  Server-Side Conversion Telemetry
                </h3>
                <p className="text-sm text-[#94a3b8] leading-relaxed">
                  Clean event schema design for storefronts requiring structured
                  browser-to-server conversion tracking (such as Meta Pixel and
                  Conversions API) when merchant accounts are configured.
                </p>
              </div>
              <div className="space-y-2">
                <p className="font-mono text-xs font-semibold text-[#38bdf8]">
                  02.
                </p>
                <h3 className="font-display text-lg font-semibold text-[#f8fafc]">
                  Isolated Merchant API Boundary
                </h3>
                <p className="text-sm text-[#94a3b8] leading-relaxed">
                  Future courier providers plug into the typed{' '}
                  <code className="font-mono text-xs text-sky-300">
                    CourierRiskProvider
                  </code>{' '}
                  adapter using each merchant&apos;s own authorized credentials
                  server-side—never shared publicly.
                </p>
              </div>
              <div className="space-y-2">
                <p className="font-mono text-xs font-semibold text-[#38bdf8]">
                  03.
                </p>
                <h3 className="font-display text-lg font-semibold text-[#f8fafc]">
                  Order Verification UX Patterns
                </h3>
                <p className="text-sm text-[#94a3b8] leading-relaxed">
                  Clear operator summaries separating low-risk, mixed,
                  high-return, and first-time COD orders so teams can apply
                  consistent fulfillment rules.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section
          id="inquiry"
          className="py-16 lg:py-20 bg-[#070b14]/50 border-t border-slate-400/15"
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <ContactBriefForm
              services={services}
              settings={settings}
              defaultService="Commerce Intelligence"
              heading="Discuss storefront tracking or custom commerce workflows."
            />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
