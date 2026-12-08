'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  Bot,
  Box,
  CalendarCheck,
  CheckCircle2,
  Eye,
  Globe,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { UWebBoxService } from '@/lib/catalog-seed';
import type { SiteSettings } from '@/lib/site-settings';
import Navbar from './Navbar';
import SiteFooter from './SiteFooter';
import HeroArchitectureCanvas from './HeroArchitectureCanvas';
import ContactBriefForm from './ContactBriefForm';

interface HomeShowcaseProps {
  initialServices: UWebBoxService[];
  settings: SiteSettings;
}

const INDIVIDUAL_OR_ECOSYSTEM_SERVICES = [
  {
    icon: Globe,
    badge: 'Includes Meta Pixel + CAPI',
    title: 'Next.js Websites & E-Commerce Ecosystem',
    summary:
      'High-speed SSR/ISR storefronts and custom business platforms with technical Google SEO, admin dashboard, courier APIs, and built-in Meta Pixel + Server-Side CAPI.',
    points: [
      'Instant mobile speed & Core Web Vitals optimization',
      'Complimentary Meta Pixel + Server-Side CAPI for website buyers',
      'Custom admin panel, order management & courier booking',
    ],
    href: '/services/software-engineering',
    cta: 'Explore Website Package',
  },
  {
    icon: Bot,
    badge: 'Facebook · Messenger · WhatsApp',
    title: 'Meta Comment Shield & Inbox Order Automation',
    summary:
      'Automatically hide spam or competitor comments on ad posts, reply and pull interested buyers into Messenger, capture WhatsApp numbers, and confirm orders.',
    points: [
      '24/7 automatic spam & negative comment hiding',
      'Instant comment-to-Messenger buyer conversion',
      'Phone / WhatsApp collection & automated order sync',
    ],
    href: '/services/ai-automation',
    cta: 'Start 7-Day Free Trial',
  },
  {
    icon: PhoneCall,
    badge: '24/7 Voice Confirmation',
    title: 'AI Voice Calling & COD Order Confirmation',
    summary:
      'Verify cash-on-delivery orders and follow up incoming ad leads automatically via AI voice calls synced straight to your order sheet or dashboard.',
    points: [
      'Instant order verification call right after checkout',
      'Cuts fake shipments & manual calling workload',
      'Confirmed / Cancel / Retry status synced live',
    ],
    href: '/services/ai-calling',
    cta: 'Explore AI Voice Calling',
  },
  {
    icon: ShieldCheck,
    badge: 'COD Protection & Dispatch',
    title: 'Fraud Tracking & Courier Delivery API',
    summary:
      'Screen customer delivery ratios inside your order screen and dispatch confirmed parcels to Steadfast, Pathao, RedX, and Paperfly in a single click.',
    points: [
      'Return-ratio & high-risk COD order indicators',
      '1-click parcel booking for Steadfast, Pathao, RedX & Paperfly',
      'Available individually or built into UWebBox websites',
    ],
    href: '/services/fraud-tracking',
    cta: 'View Fraud & Courier API',
  },
];

const WHY_NEXTJS_PILLARS = [
  {
    number: '01',
    icon: Zap,
    title: 'Instant Next.js Speed & Google SEO',
    detail:
      'Server-Side Rendering (SSR) and ISR deliver sub-second page loads so paid Facebook ad clicks convert instead of bouncing on mobile networks.',
  },
  {
    number: '02',
    icon: BarChart3,
    title: 'Built-In Pixel + Server-Side CAPI',
    detail:
      'Every UWebBox website comes with browser Meta Pixel and Server-Side Conversions API pre-configured for accurate ad attribution.',
  },
  {
    number: '03',
    icon: PhoneCall,
    title: 'Individual Service or Full Ecosystem',
    detail:
      'Start with a single automation module—like Comment-to-Inbox, AI Calling, or Fraud Protection—or run everything inside one unified website.',
  },
  {
    number: '04',
    icon: ShieldCheck,
    title: 'Hardened Security & Full Ownership',
    detail:
      'Role-protected admin dashboards, server-side API validation, encrypted merchant credentials, and clean architecture built to scale.',
  },
];

export default function HomeShowcase({
  initialServices,
  settings,
}: HomeShowcaseProps) {

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        {/* 1. HERO & INTERACTIVE ECOSYSTEM OVERVIEW */}
        <section className="relative overflow-hidden bg-transparent border-b border-slate-400/15 light:bg-[#0C335A] light:text-white light:border-[#195996]/40">
          <div
            aria-hidden="true"
            className="hidden light:block pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
              backgroundSize: '56px 56px',
            }}
          />

          <div className="relative max-w-[1200px] mx-auto px-6 py-16 lg:py-22">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-7 space-y-6"
              >
                <div className="space-y-4">
                  <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300 tracking-wide">
                    {settings.heroEyebrow}
                  </p>
                  <h1 className="font-display text-[clamp(2rem,3.6vw,3.35rem)] font-extrabold tracking-[-0.03em] text-[#f8fafc] light:text-white leading-[1.08] [text-wrap:balance]">
                    {settings.heroHeadline}
                  </h1>
                  <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed max-w-xl">
                    {settings.heroSubheadline}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <a
                    href="#book-demo"
                    className="inline-flex items-center gap-2 h-12 px-6 rounded-xl uwb-btn-primary light:!bg-white light:hover:!bg-sky-50 light:!text-[#0C335A] light:rounded-lg light:font-semibold text-sm whitespace-nowrap shrink-0"
                  >
                    <CalendarCheck className="w-4 h-4" />
                    <span>Start 7-Day Free Trial</span>
                  </a>

                  <Link
                    href="/software"
                    className="inline-flex items-center gap-2 h-12 px-5 rounded-xl light:rounded-lg border border-slate-400/25 text-sm font-semibold text-[#f8fafc] hover:border-[#38bdf8]/50 light:border-white/30 light:text-white light:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Explore Software &amp; Demos</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#94a3b8] light:text-sky-100/90">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#38bdf8] light:text-sky-300" />
                    <span>Pixel + Server-Side CAPI included with websites</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#38bdf8] light:text-sky-300" />
                    <span>7-day free trial — pay after 7 days to continue</span>
                  </span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.34,
                  delay: 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="lg:col-span-5 flex flex-col"
              >
                <HeroArchitectureCanvas />
              </motion.div>
            </div>
          </div>
        </section>

        {/* 2. SOFTWARE HUB & LIVE DEMOS SPOTLIGHT (Software #1) */}
        <section className="py-18 lg:py-22 bg-transparent border-b border-slate-400/15 light:bg-white light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  Software &amp; Interactive Demos
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#f8fafc] light:text-[#07192D] [text-wrap:balance]">
                  Start with our flagship Website Software—or test live browser tools.
                </h2>
              </div>
              <Link
                href="/software"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] shrink-0"
              >
                <span>Open Software Hub</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Featured #1 Software Card */}
            <div className="uwb-surface rounded-2xl p-7 sm:p-9 light:!bg-[#0C335A] light:!text-white light:!border-[#195996] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-8 space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#38bdf8]/15 text-[#38bdf8] light:bg-white/15 light:text-sky-200 text-xs font-semibold">
                  <Globe className="w-3.5 h-3.5" />
                  <span>#1 Flagship Platform · /software</span>
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-white tracking-tight">
                  UWebBox Business &amp; E-Commerce Website Ecosystem
                </h3>
                <p className="text-sm sm:text-base text-[#94a3b8] light:text-slate-200 leading-relaxed max-w-2xl">
                  A complete Next.js website &amp; order ecosystem built for growth: pre-configured Meta Pixel + Server-Side CAPI, COD order-risk protection, Steadfast/Pathao/RedX/Paperfly courier dispatch, AI voice confirmation, and Messenger/WhatsApp automation.
                </p>
              </div>
              <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
                <Link
                  href="/software"
                  className="uwb-btn-primary inline-flex items-center gap-2 px-5 py-3 rounded-xl light:rounded-lg light:!bg-white light:hover:!bg-sky-50 light:!text-[#0C335A] text-sm font-semibold whitespace-nowrap"
                >
                  <span>Explore Software &amp; Demos</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Secondary Live Software & Demos */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <article className="uwb-surface rounded-2xl p-6 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                    <span className="inline-flex items-center gap-1.5">
                      <Eye className="w-4 h-4" />
                      <span>Healthcare Software</span>
                    </span>
                    <span>Live</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                    Clinical Digital Eye Chart
                  </h3>
                  <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                    Calibrated Snellen, Tumbling E, and Landolt C visual acuity testing suite built for clinics and optometrists.
                  </p>
                </div>
                <Link
                  href="/eye-chart"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476]"
                >
                  <span>Launch Eye Chart</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </article>

              <article className="uwb-surface rounded-2xl p-6 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                    <span className="inline-flex items-center gap-1.5">
                      <Box className="w-4 h-4" />
                      <span>3D Showcase Demo</span>
                    </span>
                    <span>Live</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                    3D Animation Studio
                  </h3>
                  <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                    Compose interactive 3D product turntables and 16:9 / 9:16 social video frames directly in your browser.
                  </p>
                </div>
                <Link
                  href="/software/3d-animation"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476]"
                >
                  <span>Open 3D Demo</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </article>

              <article className="uwb-surface rounded-2xl p-6 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold text-amber-300 light:text-amber-700">
                    <span className="inline-flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      <span>Spatial Web</span>
                    </span>
                    <span>Coming Soon</span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                    AR/VR Environment
                  </h3>
                  <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                    App-free mobile AR product previews and interactive 3D virtual showroom environments.
                  </p>
                </div>
                <Link
                  href="/software/ar-vr-environment"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476]"
                >
                  <span>Preview &amp; Book Early Access</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </article>
            </div>
          </div>
        </section>

        {/* 3. CORE SERVICES (INDIVIDUAL SUPPORT OR UNIFIED ECOSYSTEM) */}
        <section className="py-18 lg:py-22 bg-transparent border-b border-slate-400/15 light:bg-[#F8FAFC] light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  Flexible Services &amp; Integrations
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#f8fafc] light:text-[#07192D] [text-wrap:balance]">
                  Get individual service support—or connect everything together.
                </h2>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] shrink-0"
              >
                <span>View All Services</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {INDIVIDUAL_OR_ECOSYSTEM_SERVICES.map((srv) => {
                const Icon = srv.icon;
                return (
                  <article
                    key={srv.href}
                    className="uwb-surface rounded-2xl p-7 flex flex-col justify-between gap-6"
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                        <Icon className="w-4 h-4" />
                        <span>{srv.badge}</span>
                      </div>
                      <h3 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                        {srv.title}
                      </h3>
                      <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                        {srv.summary}
                      </p>
                      <ul className="space-y-1.5 pt-2 border-t border-slate-400/15 light:border-slate-200 text-sm text-slate-300 light:text-slate-700">
                        {srv.points.map((pt) => (
                          <li key={pt} className="flex items-start gap-2.5">
                            <CheckCircle2 className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      href={srv.href}
                      className="uwb-btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl light:rounded-lg text-sm font-semibold w-fit"
                    >
                      <span>{srv.cta}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. WHY NEXT.JS & UWEBBOX */}
        <section className="py-18 lg:py-22 bg-[#0b1120]/55 border-b border-slate-400/15 light:bg-[#07192D] light:text-white light:border-[#195996]/35">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <div className="space-y-2.5 max-w-2xl">
              <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300 tracking-wide">
                Why Modern Brands Choose UWebBox
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#f8fafc] light:text-white [text-wrap:balance]">
                Engineered on Next.js for speed, ad accuracy, and automated operations.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-slate-400/15 light:border-white/12 pt-10">
              {WHY_NEXTJS_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.number} className="space-y-3">
                    <div className="flex items-center gap-2 text-[#38bdf8] light:text-sky-300">
                      <Icon className="w-4 h-4" />
                      <span className="font-mono text-xs font-semibold">
                        {pillar.number}.
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#f8fafc] light:text-white leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#94a3b8] light:text-slate-300 leading-relaxed">
                      {pillar.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. BOOK A DEMO / CONSULTATION SERIAL */}
        <section
          id="book-demo"
          className="py-18 lg:py-22 bg-transparent light:bg-white"
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <ContactBriefForm
              services={initialServices}
              settings={settings}
            />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
