import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  PhoneCall,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { getSiteSettings, listServices } from '@/lib/server/mongodb';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import ContactBriefForm from '@/components/ContactBriefForm';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/services/ai-calling',
  title: 'AI Voice Calling & Automated Order Confirmation',
  description:
    'Automate cash-on-delivery order confirmation, lead follow-ups, and delivery reminders with UWebBox AI Voice Calling—available individually or built into your website.',
});

const CALL_WORKFLOWS = [
  {
    icon: PhoneCall,
    title: 'Instant COD Order Confirmation Calls',
    detail:
      'As soon as a customer places an order on your website or inbox, an automated voice call verifies their order details and delivery intent—cutting fake and unconfirmed shipments.',
  },
  {
    icon: Clock,
    title: '24/7 Lead Follow-Up & Appointment Reminders',
    detail:
      'Reach incoming Facebook ad leads within minutes instead of hours, qualify their interest, and schedule callbacks for your sales team.',
  },
  {
    icon: RefreshCw,
    title: 'Real-Time Order Sheet & Courier Sync',
    detail:
      'Call outcomes (Confirmed, Cancel Requested, No Answer / Retry) update automatically inside your UWebBox dashboard or CRM before courier dispatch.',
  },
  {
    icon: ShieldCheck,
    title: 'Works Standalone or Inside UWebBox Websites',
    detail:
      'Connect AI Voice Calling to your current e-commerce store via webhook, or run it natively inside the complete UWebBox Website Ecosystem.',
  },
];

export default async function AiCallingServicePage() {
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
                  AI Voice Automation · Order Confirmation &amp; Follow-Up
                </p>
                <h1 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] light:text-white [text-wrap:balance]">
                  Confirm orders and follow up leads automatically with AI voice calling.
                </h1>
                <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed max-w-2xl">
                  Stop losing hours on manual confirmation calls. UWebBox sets up automated voice confirmation workflows that verify customer orders, reduce fake dispatches, and sync outcomes straight to your dashboard.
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
                    <span>See Full Website Ecosystem</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5 uwb-surface rounded-2xl light:!bg-[#071F3A]/90 light:!border-white/15 light:!shadow-none p-6 space-y-4">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300">
                  How Automated Call Flow Works
                </p>
                <ol className="space-y-3 text-sm text-slate-200">
                  {[
                    '01. Customer submits an order on your website or inbox',
                    '02. AI voice call verifies product, address & COD readiness',
                    '03. Confirmed orders move straight to courier booking queue',
                    '04. Unanswered calls schedule an automatic retry or alert',
                  ].map((step) => (
                    <li key={step} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#38bdf8] light:text-sky-300 shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                Key Capabilities
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                Built for e-commerce stores, clinics, and service teams.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {CALL_WORKFLOWS.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                    className="uwb-surface rounded-2xl p-7 space-y-3"
                  >
                    <Icon className="w-5 h-5 text-[#38bdf8] light:text-[#0C335A]" />
                    <h3 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                      {item.detail}
                    </p>
                  </article>
                );
              })}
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
              defaultService="AI Voice Calling & Order Confirmation"
              heading="Start a 7-day free trial of AI Voice Calling."
            />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
