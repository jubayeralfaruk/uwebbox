import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Cpu,
  Globe,
  Shield,
  Webhook,
} from 'lucide-react';
import { getSiteSettings } from '@/lib/server/mongodb';
import {
  buildPageMetadata,
  normalizeOptionalExternalUrl,
} from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/developers',
  title: 'Developers & Open Source — Integration Standards',
  description:
    'Explore UWebBox open-source browser tools, webhook & courier API integration standards, and modern Next.js security baselines.',
});

const INTEGRATION_STANDARDS = [
  {
    icon: Webhook,
    title: 'Event-Driven Webhooks & Messaging Sync',
    summary:
      'Signed webhook verification, idempotent order event handling, and structured JSON payloads for Meta Graph, WhatsApp, and CRM connections.',
    badge: 'Messaging & Orders',
  },
  {
    icon: Globe,
    title: 'Merchant Courier API Connectors',
    summary:
      'Isolated server-side credential vaults and unified shipment dispatch interfaces supporting Steadfast, Pathao, RedX, and Paperfly.',
    badge: 'Logistics APIs',
  },
  {
    icon: Cpu,
    title: 'Server-Side Meta CAPI & Attribution',
    summary:
      'Deduplicated browser-plus-server conversion events engineered for Next.js App Router storefronts to preserve attribution accuracy.',
    badge: 'Conversion Telemetry',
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
            <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300 tracking-wide">
              UWebBox Engineering · Open Source &amp; Integration Standards
            </p>
            <h1 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] light:text-white max-w-3xl [text-wrap:balance]">
              Open-source browser tools, clean webhook standards, and secure Next.js architecture.
            </h1>
            <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed max-w-2xl">
              Explore our browser-native 3D Animation &amp; Showcase Studio and inspect the security and API integration principles powering every UWebBox platform.
            </p>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6 space-y-14">
            {/* Featured Open Source Project */}
            <div className="uwb-surface rounded-2xl p-7 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  <Code2 className="w-4 h-4" />
                  <span>Open Source Browser Project</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D]">
                  3D Animation &amp; Product Showcase Studio
                </h2>
                <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed max-w-2xl">
                  A zero-install 3D turntable and promotional motion workspace built for creators, brands, and web developers—supporting 16:9 &amp; 9:16 social framing, PNG snapshots, and JSON scene export.
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-wrap lg:flex-col items-start lg:items-end gap-3">
                <Link
                  href="/services/ai-automation"
                  className="uwb-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl light:rounded-lg text-sm font-semibold whitespace-nowrap"
                >
                  <span>Explore Commerce AI</span>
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

            {/* Integration Standards */}
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  Integration Architecture
                </p>
                <h2 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D]">
                  How UWebBox connects websites, couriers, and messaging APIs
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {INTEGRATION_STANDARDS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <article
                      key={item.title}
                      className="uwb-surface rounded-2xl p-6 space-y-3"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                        <Icon className="w-5 h-5" />
                        <span>{item.badge}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#f8fafc] light:text-[#07192D]">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                        {item.summary}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Security Baselines */}
            <div className="uwb-surface rounded-2xl p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  <Shield className="w-4 h-4" />
                  <span>Security-First Engineering</span>
                </div>
                <h3 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                  Server-side credentials, schema validation &amp; rate limiting on every build.
                </h3>
                <p className="text-sm text-[#94a3b8] light:text-slate-600">
                  Merchant API keys never touch public client bundles, every endpoint enforces strict payload schemas, and client/admin portals run with role-isolated sessions.
                </p>
              </div>
              <Link
                href="/contact"
                className="uwb-btn-primary inline-flex items-center gap-2 px-5 py-3 rounded-xl light:rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 w-fit"
              >
                <span>Discuss Custom Integration</span>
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
