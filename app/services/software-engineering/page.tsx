import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  Database,
  Globe,
  Layers,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { getSiteSettings, listServices } from '@/lib/server/mongodb';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import ContactBriefForm from '@/components/ContactBriefForm';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/services/software-engineering',
  title: 'Next.js Website & E-Commerce Development (Includes Meta Pixel & CAPI)',
  description:
    'Modern Next.js & React websites, e-commerce platforms, and custom portals built by UWebBox—with SSR/ISR speed, Google SEO, courier APIs, and included Meta Pixel + Server-Side CAPI.',
});

const MODERN_NEXTJS_SERVICES = [
  {
    icon: Zap,
    title: 'Next.js App Router (SSR, ISR & Edge Speed)',
    summary:
      'Instant page transitions, mobile-first Core Web Vitals optimization, and server-rendered HTML so ad clicks never drop off on slow mobile networks.',
    points: [
      'Server-Side Rendering (SSR) & Incremental Static Regeneration (ISR)',
      'Automatic image, font & bundle optimization for mobile speed',
      'Clean technical SEO, OpenGraph, sitemap & Schema.org JSON-LD',
    ],
  },
  {
    icon: BarChart3,
    title: 'Included Meta Pixel + Server-Side CAPI (Exclusive to Website Clients)',
    summary:
      'Every website built by UWebBox comes with browser Meta Pixel and Server-Side Conversions API event deduplication pre-configured so your Facebook ads optimize accurately.',
    points: [
      'PageView, ViewContent, InitiateCheckout, Lead & Purchase tracking',
      'Server-side event deduplication resilient to browser ad-blockers',
      'Included exclusively with UWebBox website builds at no extra hassle',
    ],
  },
  {
    icon: Database,
    title: 'E-Commerce Order Panel, Courier & Fraud Integration',
    summary:
      'Manage products, inventory, orders, courier dispatch, and return-risk verification from one clean administrative dashboard.',
    points: [
      'One-click Steadfast, Pathao, RedX & Paperfly courier booking',
      'Integrated COD order-risk & return-ratio indicators',
      'Optional AI Voice Calling & WhatsApp order confirmation sync',
    ],
  },
  {
    icon: ShieldCheck,
    title: 'Custom Portals, Role Security & Scalable APIs',
    summary:
      'Need more than a storefront? We engineer role-protected client portals, SaaS dashboards, booking systems, and hardened Node.js / MongoDB backends.',
    points: [
      'Separate public site, client workspace & admin access controls',
      'Server-validated APIs, rate limiting & encrypted credentials',
      'Modular codebase you own and can expand anytime',
    ],
  },
];

export default async function SoftwareEngineeringPage() {
  const [services, settings] = await Promise.all([
    listServices(),
    getSiteSettings(),
  ]);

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
              <span>All Services</span>
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-4">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300 tracking-wide">
                  Next.js Websites · E-Commerce · Custom Web Platforms
                </p>
                <h1 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] light:text-white [text-wrap:balance]">
                  Modern Next.js websites built to convert ad traffic into confirmed orders.
                </h1>
                <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed max-w-2xl">
                  Get a high-speed Next.js storefront or corporate platform engineered with technical SEO, custom admin controls, automated courier APIs, and complimentary Meta Pixel + Server-Side CAPI setup included for every website client.
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <a
                    href="#inquiry"
                    className="uwb-btn-primary inline-flex items-center gap-2 h-12 px-6 rounded-xl light:rounded-lg light:!bg-white light:hover:!bg-sky-50 light:!text-[#0C335A] text-sm font-semibold"
                  >
                    <CalendarCheck className="w-4 h-4" />
                    <span>Start 7-Day Free Trial</span>
                  </a>
                  <Link
                    href="/software"
                    className="inline-flex items-center gap-2 h-12 px-5 rounded-xl light:rounded-lg border border-slate-400/25 light:border-white/30 text-sm font-semibold text-[#f8fafc] light:text-white hover:bg-white/10"
                  >
                    <Layers className="w-4 h-4" />
                    <span>Explore Software Demos</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 uwb-surface rounded-2xl light:!bg-[#071F3A]/90 light:!border-white/15 light:!shadow-none p-6 space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#38bdf8] light:text-sky-300">
                  <Globe className="w-4 h-4" />
                  <span>Exclusive Website Client Package</span>
                </div>
                <ul className="space-y-2.5 text-sm text-slate-200">
                  {[
                    'Next.js 15 & React 19 SSR/ISR ultra-fast frontend',
                    'Complimentary Meta Pixel + Server-Side CAPI setup',
                    'Responsive mobile checkout & instant WhatsApp/Call actions',
                    'Courier Delivery API & Order-Risk panel ready',
                    'Full domain, SSL, SEO sitemap & admin training',
                  ].map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#38bdf8] light:text-sky-300 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6 space-y-12">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                Modern Next.js Engineering
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                What you get with a UWebBox Next.js website.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {MODERN_NEXTJS_SERVICES.map((track) => {
                const Icon = track.icon;
                return (
                  <article
                    key={track.title}
                    className="uwb-surface rounded-2xl p-7 space-y-4"
                  >
                    <Icon className="w-5 h-5 text-[#38bdf8] light:text-[#0C335A]" />
                    <h3 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                      {track.title}
                    </h3>
                    <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                      {track.summary}
                    </p>
                    <ul className="space-y-1.5 pt-2 border-t border-slate-400/15 light:border-slate-200 text-sm text-slate-300 light:text-slate-700">
                      {track.points.map((point) => (
                        <li key={point} className="flex items-baseline gap-2.5">
                          <span
                            aria-hidden="true"
                            className="font-mono text-xs text-[#38bdf8] light:text-[#0C335A]"
                          >
                            —
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>

            <div className="uwb-surface rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="font-display text-base font-semibold text-[#f8fafc] light:text-[#07192D]">
                  Want Fraud Tracking or AI Voice Calling alongside your website?
                </p>
                <p className="text-sm text-[#94a3b8] light:text-slate-600">
                  Every UWebBox website connects seamlessly with our Fraud Tracking, Courier API, and AI Automation modules.
                </p>
              </div>
              <Link
                href="/services/fraud-tracking"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] whitespace-nowrap shrink-0 transition-colors"
              >
                <span>View Fraud &amp; Courier Protection</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        <section
          id="inquiry"
          className="py-16 lg:py-20 bg-[#070b14]/50 border-t border-slate-400/15 light:bg-white light:border-slate-200"
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <ContactBriefForm
              services={services}
              settings={settings}
              defaultService="UWebBox Website & Software Ecosystem"
              heading="Start your 7-day free trial or request a Next.js website quote."
            />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
