import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  MessageSquareMore,
  PhoneCall,
  ShieldCheck,
} from 'lucide-react';
import { getSiteSettings, listServices } from '@/lib/server/mongodb';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import MetaAutomationSimulator from '@/components/MetaAutomationSimulator';
import ContactBriefForm from '@/components/ContactBriefForm';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/services/ai-automation',
  title: 'Meta Comment Shield, Messenger & WhatsApp Order Automation',
  description:
    'Auto-hide spam & competitor comments on Facebook posts, route buyers to Messenger, collect WhatsApp numbers, and confirm orders automatically with UWebBox.',
});

const AUTOMATION_MODULES = [
  {
    icon: ShieldCheck,
    title: 'Auto-Hide Spam, Negative & Competitor Comments',
    detail:
      'Protect your paid Facebook ad posts 24/7 by automatically hiding unwanted spam, abusive remarks, or competitor phone links before other buyers see them.',
  },
  {
    icon: MessageSquareMore,
    title: 'Comment-to-Inbox Buyer Conversion',
    detail:
      'When a shopper comments "Price?" or "Order kivabe korbo?", UWebBox replies politely on the post and immediately opens a personalized Messenger conversation.',
  },
  {
    icon: CheckCircle2,
    title: 'WhatsApp Number Capture & Order Confirmation',
    detail:
      'Collect the customer’s delivery address and phone/WhatsApp number inside Messenger or WhatsApp, confirm the order summary, and push it directly to your order dashboard.',
  },
  {
    icon: PhoneCall,
    title: 'Pairs With AI Voice Calling Confirmation',
    detail:
      'Combine inbox automation with automated AI voice confirmation calls so COD orders are verified before courier booking.',
  },
];

export default async function AiAutomationPage() {
  const [allServices, settings] = await Promise.all([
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

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="max-w-3xl space-y-4">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300 tracking-wide">
                  Meta AI &amp; Messaging Automation · Facebook · Messenger · WhatsApp
                </p>
                <h1 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] light:text-white [text-wrap:balance]">
                  Turn Facebook comments into confirmed Messenger &amp; WhatsApp orders automatically.
                </h1>
                <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed max-w-2xl">
                  Hide unwanted comments instantly, bring interested buyers from your ad posts straight into Messenger, capture their WhatsApp number &amp; address, and confirm orders—without losing night-time leads.
                </p>
              </div>

              <a
                href="#inquiry"
                className="uwb-btn-primary inline-flex items-center gap-2 h-12 px-6 rounded-xl light:rounded-lg light:!bg-white light:hover:!bg-sky-50 light:!text-[#0C335A] text-sm font-semibold whitespace-nowrap shrink-0 w-fit"
              >
                <CalendarCheck className="w-4 h-4" />
                <span>Start 7-Day Free Trial</span>
              </a>
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6 space-y-14">
            <div className="space-y-4">
              <div className="space-y-1.5 max-w-2xl">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  Interactive Workflow Preview
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                  See how comment moderation and inbox conversion work in real time.
                </h2>
              </div>
              <MetaAutomationSimulator />
            </div>

            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                    What We Automate For You
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                    Available as an individual setup or part of your UWebBox ecosystem
                  </h2>
                </div>
                <Link
                  href="/services/ai-calling"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] whitespace-nowrap shrink-0"
                >
                  <span>Also see AI Voice Calling</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {AUTOMATION_MODULES.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <article
                      key={mod.title}
                      className="uwb-surface rounded-2xl p-6 space-y-3"
                    >
                      <Icon className="w-5 h-5 text-[#38bdf8] light:text-[#0C335A]" />
                      <h3 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                        {mod.title}
                      </h3>
                      <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                        {mod.detail}
                      </p>
                    </article>
                  );
                })}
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
              defaultService="Meta Comment, Messenger & WhatsApp Automation"
              heading="Start a 7-day free trial for Facebook, Messenger & WhatsApp automation."
            />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
