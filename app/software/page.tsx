import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Bot,
  Box,
  CalendarCheck,
  CheckCircle2,
  Eye,
  Globe,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { getSiteSettings, listServices } from '@/lib/server/mongodb';
import {
  PRIMARY_SITE_URL,
  buildPageMetadata,
  serializeSafeJsonLd,
} from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import ContactBriefForm from '@/components/ContactBriefForm';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/software',
  title: 'Business & E-Commerce Software Ecosystem — Live Demos',
  description:
    'Explore UWebBox Next.js business & e-commerce websites with built-in Meta Pixel & CAPI, courier delivery automation, fraud tracking, AI voice calling, and interactive software demos.',
});

const ECOSYSTEM_CAPABILITIES = [
  {
    icon: Globe,
    title: 'Full E-Commerce Cart, Payment Gateways & Built-In Pixel + CAPI',
    summary:
      'Complete product catalog, shopping cart, fast mobile checkout, online payment gateways (bKash, Nagad, SSLCommerz, Stripe & COD), and pre-configured Meta Pixel + Server-Side CAPI on Next.js.',
    href: '/services/software-engineering',
    cta: 'Explore Website Features',
  },
  {
    icon: ShieldCheck,
    title: 'Integrated Order-Risk & Fraud Protection',
    summary:
      'Screen cash-on-delivery orders directly inside your website admin panel with return-ratio insights and fulfillment risk indicators before parcels are dispatched.',
    href: '/services/fraud-tracking',
    cta: 'View Fraud Protection',
  },
  {
    icon: Truck,
    title: 'Automated Courier Delivery API Dispatch',
    summary:
      'One-click parcel booking, consignments, and live status sync for Steadfast, Pathao, RedX, and Paperfly—eliminating manual copy-pasting for your operations team.',
    href: '/services/fraud-tracking',
    cta: 'See Courier Integration',
  },
  {
    icon: PhoneCall,
    title: 'AI Voice Calling & COD Order Confirmation',
    summary:
      'Confirm customer orders and follow up on pending deliveries automatically through AI voice calling workflows synced directly with your order sheet or dashboard.',
    href: '/services/ai-calling',
    cta: 'Explore AI Calling',
  },
  {
    icon: Bot,
    title: 'Meta Comment Shield, Messenger & WhatsApp Orders',
    summary:
      'Hide spam or competitor comments automatically, pull interested buyers from Facebook comments into Messenger, collect phone/WhatsApp details, and confirm orders.',
    href: '/services/ai-automation',
    cta: 'Try Automation Demo',
  },
];

const INTERACTIVE_DEMOS = [
  {
    badge: 'Live Interactive Demo',
    title: '3D Animation & Product Showcase Studio',
    description:
      'Test real-time 3D turntable motion, studio lighting, and 16:9 / 9:16 social ad framing directly in your browser.',
    href: '/software/3d-animation',
    ctaLabel: 'Open 3D Studio Demo',
    icon: Box,
    live: true,
  },
  {
    badge: 'Live Automation Simulator',
    title: 'Meta Comment-to-Inbox & Order Workflow',
    description:
      'See how UWebBox moderates Facebook comments, detects buyer intent, and routes customers into Messenger & WhatsApp.',
    href: '/services/ai-automation',
    ctaLabel: 'Test Workflow Demo',
    icon: Bot,
    live: true,
  },
  {
    badge: 'Standalone Healthcare Software',
    title: 'Clinical Digital Eye Chart',
    description:
      'Try our calibrated Snellen, Tumbling E, and Landolt C visual acuity suite built for eye clinics and optometrists.',
    href: '/eye-chart',
    ctaLabel: 'Launch Eye Chart',
    icon: Eye,
    live: true,
  },
  {
    badge: 'Coming Soon',
    title: 'AR/VR Interactive Showroom Environment',
    description:
      'Browser-based 3D virtual showrooms and mobile AR product previews without app downloads. Early access open.',
    href: '/software/ar-vr-environment',
    ctaLabel: 'Preview & Book Early Access',
    icon: Sparkles,
    live: false,
  },
];

export default async function SoftwareHubPage() {
  const [services, settings] = await Promise.all([
    listServices(),
    getSiteSettings(),
  ]);

  const softwareHubJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'UWebBox Business & E-Commerce Software Ecosystem',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: `${PRIMARY_SITE_URL}/software`,
    description:
      'Unified Next.js business and e-commerce website platform with built-in Meta Pixel & CAPI, courier API automation, fraud protection, and AI order confirmation.',
    publisher: { '@id': `${PRIMARY_SITE_URL}/#organization` },
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeSafeJsonLd(softwareHubJsonLd),
        }}
      />
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-[#0C335A] light:text-white light:border-[#195996]/35">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-22 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300 tracking-wide">
                UWebBox Software Hub · Complete Website &amp; Automation Ecosystem
              </p>
              <h1 className="font-display text-[clamp(2rem,3.6vw,3.3rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] light:text-white [text-wrap:balance]">
                One fast Next.js website ecosystem—with tracking, courier delivery, fraud protection &amp; AI built in.
              </h1>
              <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed max-w-2xl">
                Launch a complete UWebBox business or e-commerce platform, or connect individual automation modules to your existing operations. Explore interactive demos below or book a 1-on-1 walkthrough.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#book-demo"
                  className="uwb-btn-primary inline-flex items-center gap-2 h-12 px-6 rounded-xl light:rounded-lg light:!bg-white light:hover:!bg-sky-50 light:!text-[#0C335A] text-sm font-semibold"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>Start 7-Day Free Trial</span>
                </a>
                <a
                  href="#demos"
                  className="inline-flex items-center gap-2 h-12 px-5 rounded-xl light:rounded-lg border border-slate-400/25 text-sm font-semibold text-[#f8fafc] hover:border-[#38bdf8]/50 light:border-white/30 light:text-white light:hover:bg-white/10 transition-colors"
                >
                  <span>Try Interactive Demos</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 uwb-surface rounded-2xl light:!bg-[#071F3A]/90 light:!border-white/15 light:!shadow-none p-6 sm:p-7 space-y-4">
              <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300">
                Included With Every UWebBox Website
              </p>
              <ul className="space-y-3 text-sm text-slate-200">
                {[
                  'Full e-commerce shopping cart, fast checkout & inventory control',
                  'bKash, Nagad, SSLCommerz, Stripe & Cash-on-Delivery payments',
                  'Meta Pixel + Server-Side CAPI pre-installed for ad accuracy',
                  'Order-risk & fake-order protection inside your admin panel',
                  'Automated Steadfast, Pathao, RedX & Paperfly courier dispatch',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#38bdf8] light:text-sky-300 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Interactive Demos Grid */}
        <section
          id="demos"
          className="py-16 lg:py-20 border-b border-slate-400/15 light:bg-white light:border-slate-200"
        >
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  Interactive Demos &amp; Specialized Software
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                  Test UWebBox software directly in your browser.
                </h2>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476]"
              >
                <span>View Full Product Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {INTERACTIVE_DEMOS.map((demo) => {
                const Icon = demo.icon;
                return (
                  <article
                    key={demo.href}
                    className="uwb-surface rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                            demo.live
                              ? 'bg-emerald-500/15 text-emerald-300 light:bg-emerald-50 light:text-emerald-800 border border-emerald-400/25 light:border-emerald-200'
                              : 'bg-amber-500/15 text-amber-300 light:bg-amber-50 light:text-amber-800 border border-amber-400/25 light:border-amber-200'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{demo.badge}</span>
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                        {demo.title}
                      </h3>
                      <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                        {demo.description}
                      </p>
                    </div>

                    <Link
                      href={demo.href}
                      className="uwb-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl light:rounded-lg text-sm w-fit"
                    >
                      <span>{demo.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Modular Ecosystem Capabilities */}
        <section className="py-16 lg:py-20 border-b border-slate-400/15 light:bg-[#F8FAFC] light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                All-In-One Platform or Individual Service
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                Deploy the full ecosystem—or add any capability individually.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ECOSYSTEM_CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <article
                    key={cap.title}
                    className="uwb-surface rounded-2xl p-6 flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-3">
                      <Icon className="w-5 h-5 text-[#38bdf8] light:text-[#0C335A]" />
                      <h3 className="font-display text-lg font-bold text-[#f8fafc] light:text-[#07192D]">
                        {cap.title}
                      </h3>
                      <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                        {cap.summary}
                      </p>
                    </div>
                    <Link
                      href={cap.href}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476]"
                    >
                      <span>{cap.cta}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Booking Section */}
        <section
          id="book-demo"
          className="py-16 lg:py-20 bg-[#070b14]/50 light:bg-white"
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <ContactBriefForm
              services={services}
              settings={settings}
              defaultService="UWebBox Website & Software Ecosystem"
              heading="Start your 7-day free trial of the UWebBox Software Ecosystem."
              subheading="Test our software platform and automation tools with your real workflow for 7 days. Once your 7-day trial completes, simply activate your chosen paid package to continue uninterrupted."
            />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
