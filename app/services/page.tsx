import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Bot,
  CalendarCheck,
  CheckCircle2,
  Globe,
  Layers,
  PhoneCall,
  ShieldCheck,
} from 'lucide-react';
import { getSiteSettings, listServices } from '@/lib/server/mongodb';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import ContactBriefForm from '@/components/ContactBriefForm';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/services',
  title: 'Services & Packages — Websites, AI Automation, Voice Calling & Fraud Protection',
  description:
    'Explore UWebBox service packages, 7-day free trial onboarding, Next.js website builds (with included Meta Pixel & CAPI), AI voice calling, and courier fraud protection.',
});

const PACKAGE_TIERS = [
  {
    badge: 'Individual Automation Package',
    name: 'Single-Module Service Plan',
    planType: '7-Day Free Trial · Monthly Subscription After Trial',
    audience:
      'Ideal for businesses adding one focused automation—such as Meta Comment-to-Inbox & WhatsApp Orders, AI Voice Calling, or Fraud Tracking & Courier API—onto an existing page or store.',
    includes: [
      'Full 7-day free trial activation on your business page or store',
      'Choice of 1 core service module configured by our team',
      'Continue after 7 days on an affordable monthly plan',
      'Upgrade anytime to multi-module or full website ecosystem',
    ],
    ctaLabel: 'Start 7-Day Free Trial',
    ctaHref: '#book',
    featured: false,
  },
  {
    badge: 'Most Popular · All-In-One',
    name: 'Next.js Website & Growth Ecosystem',
    planType: '7-Day Free Trial · Project + Ecosystem Package',
    audience:
      'Complete Next.js storefront or business website delivered with complimentary Meta Pixel + Server-Side CAPI, admin order panel, courier delivery APIs, and integrated fraud protection.',
    includes: [
      'Custom Next.js SSR/ISR website optimized for speed & Google SEO',
      'Complimentary Meta Pixel + Server-Side CAPI included exclusively',
      'Steadfast, Pathao, RedX & Paperfly 1-click courier dispatch',
      'Integrated COD order-risk panel + optional AI Calling & Inbox sync',
    ],
    ctaLabel: 'Start 7-Day Trial or Get Quote',
    ctaHref: '#book',
    featured: true,
  },
  {
    badge: 'Enterprise & Custom Build',
    name: 'Custom Software & Dedicated SLA',
    planType: 'Custom Milestone & Retainer Scope',
    audience:
      'Tailored for multi-brand teams, clinics, SaaS founders, and enterprises needing bespoke portals, white-label software, or custom API integrations.',
    includes: [
      'Dedicated architecture blueprint & milestone delivery roadmap',
      'Role-separated client & admin workspaces with custom APIs',
      'White-label Clinical Eye Chart or custom 3D/AR web showcases',
      'Priority engineering support & ongoing feature evolution',
    ],
    ctaLabel: 'Request Custom Package Price',
    ctaHref: '#book',
    featured: false,
  },
];

const CORE_SERVICES = [
  {
    number: '01',
    icon: Globe,
    name: 'Next.js Websites & E-Commerce Development',
    packageBadge: 'Includes Meta Pixel + CAPI · Project or Ecosystem Plan',
    summary:
      'Ultra-fast Next.js App Router storefronts and business platforms built with SSR & ISR speed, technical Google SEO, custom admin dashboards, and automated courier dispatch.',
    highlights: [
      'Instant mobile speed, SSR/ISR rendering & technical SEO',
      'Built-in Meta Pixel + Server-Side CAPI included for website clients',
      'Custom admin panel, client portal & secure API backend',
    ],
    href: '/services/software-engineering',
    cta: 'View Website Details',
  },
  {
    number: '02',
    icon: Bot,
    name: 'Meta Comment, Messenger & WhatsApp Automation',
    packageBadge: '7-Day Free Trial · Monthly Service Plan',
    summary:
      'Protect your Facebook ad posts from spam or competitor comments, move interested buyers straight into Messenger, collect phone/WhatsApp numbers, and confirm orders.',
    highlights: [
      'Automatic spam & negative comment hiding via Meta API',
      'Instant comment-to-Messenger inbox reply & buyer triage',
      'Phone / WhatsApp collection & automated order confirmation',
    ],
    href: '/services/ai-automation',
    cta: 'View Automation Details',
  },
  {
    number: '03',
    icon: PhoneCall,
    name: 'AI Voice Calling & Order Confirmation',
    packageBadge: '7-Day Free Trial · Usage / Monthly Plan',
    summary:
      'Verify cash-on-delivery orders and follow up incoming ad leads automatically via AI voice calls synced directly to your order sheet or UWebBox dashboard.',
    highlights: [
      'Automated voice call verification right after checkout',
      'Instant lead follow-up & callback scheduling',
      'Real-time Confirmed / Cancel / Retry status updates',
    ],
    href: '/services/ai-calling',
    cta: 'View AI Calling Details',
  },
  {
    number: '04',
    icon: ShieldCheck,
    name: 'Fraud Tracking & Courier Delivery API',
    packageBadge: '7-Day Free Trial · Standalone or Website Add-On',
    summary:
      'Cut COD return losses with integrated delivery-ratio risk checks and dispatch confirmed parcels to Steadfast, Pathao, RedX, and Paperfly in one click.',
    highlights: [
      'Customer delivery-ratio & high-return risk indicators',
      'One-click parcel booking for Steadfast, Pathao, RedX & Paperfly',
      'Available individually or built into UWebBox websites',
    ],
    href: '/services/fraud-tracking',
    cta: 'View Fraud & Courier Details',
  },
];

export default async function ServicesOverviewPage() {
  const [services, settings] = await Promise.all([
    listServices(),
    getSiteSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        {/* Header clearly distinguishing Services & Packages vs Software Products */}
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-white light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="space-y-4 max-w-3xl">
              <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                UWebBox Services &amp; Package Plans · 7-Day Free Trial First
              </p>
              <h1 className="font-display text-[clamp(2.1rem,3.6vw,3.2rem)] font-bold tracking-tight text-[#f8fafc] light:text-[#07192D] leading-[1.08] [text-wrap:balance]">
                Clear service packages—start with a 7-day free trial, pay only to continue.
              </h1>
              <p className="text-sm sm:text-base text-[#94a3b8] light:text-slate-600 leading-relaxed max-w-2xl">
                Compare our service packages and managed integrations below. Want to inspect our standalone software products directly instead? Visit our{' '}
                <Link
                  href="/products"
                  className="font-semibold text-[#38bdf8] light:text-[#0C335A] underline underline-offset-4"
                >
                  Software &amp; Products catalog
                </Link>
                .
              </p>
            </div>

            <a
              href="#book"
              className="uwb-btn-primary inline-flex items-center gap-2 h-12 px-6 rounded-xl light:rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 w-fit"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Start 7-Day Free Trial</span>
            </a>
          </div>
        </section>

        {/* Service Packages & Trial Model */}
        <section className="py-14 lg:py-18 border-b border-slate-400/15 light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                <Layers className="w-4 h-4" />
                <span>Service Packages &amp; 7-Day Trial Policy</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                Choose how you want to work with UWebBox.
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {PACKAGE_TIERS.map((pkg) => (
                <article
                  key={pkg.name}
                  className={`uwb-surface rounded-2xl p-7 flex flex-col justify-between gap-6 ${
                    pkg.featured
                      ? 'ring-2 ring-[#38bdf8]/50 light:ring-[#0C335A]'
                      : ''
                  }`}
                >
                  <div className="space-y-4">
                    <span className="inline-block text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                      {pkg.badge}
                    </span>
                    <h3 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D]">
                      {pkg.name}
                    </h3>
                    <p className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#38bdf8]/10 text-[#38bdf8] light:bg-slate-100 light:text-[#0C335A] w-fit">
                      {pkg.planType}
                    </p>
                    <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                      {pkg.audience}
                    </p>
                    <ul className="space-y-2 pt-3 border-t border-slate-400/15 light:border-slate-200 text-sm text-slate-300 light:text-slate-700">
                      {pkg.includes.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <CheckCircle2 className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href={pkg.ctaHref}
                    className="uwb-btn-primary inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl light:rounded-lg text-sm font-semibold"
                  >
                    <span>{pkg.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Detailed Service Breakdown */}
        <section className="py-14 lg:py-18 light:bg-white">
          <div className="max-w-[1200px] mx-auto px-6 space-y-8">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                Individual Services
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                Inspect each specialized service in detail.
              </h2>
            </div>

            <div className="space-y-6">
              {CORE_SERVICES.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.number}
                    className="uwb-surface rounded-2xl p-7 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
                  >
                    <div className="lg:col-span-5 space-y-2.5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                        <Icon className="w-4 h-4" />
                        <span className="font-mono">{item.number}.</span>
                        <span>{item.packageBadge}</span>
                      </div>
                      <h3 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                        {item.name}
                      </h3>
                      <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>

                    <div className="lg:col-span-4">
                      <ul className="space-y-2 text-sm text-slate-300 light:text-slate-700">
                        {item.highlights.map((point) => (
                          <li key={point} className="flex items-start gap-2.5">
                            <CheckCircle2 className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="lg:col-span-3 flex lg:justify-end">
                      <Link
                        href={item.href}
                        className="uwb-btn-primary inline-flex items-center gap-2 px-5 py-3 rounded-xl light:rounded-lg text-sm font-semibold whitespace-nowrap"
                      >
                        <span>{item.cta}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="book"
          className="py-16 lg:py-20 bg-[#070b14]/50 border-t border-slate-400/15 light:bg-[#F8FAFC] light:border-slate-200"
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <ContactBriefForm services={services} settings={settings} />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
