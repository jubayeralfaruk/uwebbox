import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  PackageCheck,
  ShieldAlert,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { getSiteSettings, listServices } from '@/lib/server/mongodb';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import ContactBriefForm from '@/components/ContactBriefForm';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/services/fraud-tracking',
  title: 'Fraud Tracking & Courier Delivery API Integration',
  description:
    'Reduce COD return losses and automate parcel dispatch with UWebBox Fraud Tracking & Courier API integration for Steadfast, Pathao, RedX, and Paperfly.',
});

const PROTECTION_MODULES = [
  {
    icon: ShieldCheck,
    title: 'COD Order-Risk & Return-Ratio Screening',
    detail:
      'Automatically highlight reliable repeat buyers versus high-return COD risk profiles inside your order panel before spending money on packaging and delivery.',
  },
  {
    icon: Truck,
    title: 'One-Click Courier API Dispatch',
    detail:
      'Connect your merchant Steadfast, Pathao, RedX, and Paperfly accounts directly so confirmed orders create tracking IDs and labels in one click.',
  },
  {
    icon: PackageCheck,
    title: 'Live Delivery Status & Return Alerts',
    detail:
      'Track in-transit, delivered, and hold/return statuses from one unified admin dashboard so your support team can act before parcels bounce back.',
  },
  {
    icon: ShieldAlert,
    title: 'Standalone Integration or Built Into UWebBox Websites',
    detail:
      'Get Fraud Tracking & Courier API integrated into your existing storefront, or receive it pre-integrated inside the UWebBox Next.js Website Ecosystem.',
  },
];

const ILLUSTRATIVE_PANEL_ROWS = [
  {
    courier: 'Steadfast',
    delivered: 24,
    returned: 1,
    ratio: '96%',
  },
  {
    courier: 'Pathao',
    delivered: 15,
    returned: 0,
    ratio: '100%',
  },
  {
    courier: 'RedX',
    delivered: 9,
    returned: 1,
    ratio: '90%',
  },
];

export default async function FraudTrackingServicePage() {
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
                  E-Commerce Protection · Order Risk &amp; Courier Automation
                </p>
                <h1 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] light:text-white [text-wrap:balance]">
                  Stop fake COD losses and automate courier dispatch from one dashboard.
                </h1>
                <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed max-w-2xl">
                  Built as an integrated business feature for active merchants—screen order delivery history using your authorized merchant integration and dispatch parcels to Steadfast, Pathao, RedX, and Paperfly automatically.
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
                    <span>Explore Full Website Ecosystem</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Clean Admin Dashboard Preview Card (No public lookup form or fake-number error) */}
              <div className="lg:col-span-5 uwb-surface rounded-2xl light:!bg-[#071F3A]/90 light:!border-white/15 light:!shadow-none p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#38bdf8] light:text-sky-300">
                    Merchant Admin Panel View
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>96% Delivery Ratio</span>
                  </span>
                </div>

                <div className="divide-y divide-white/10 text-xs text-slate-200 border-y border-white/10">
                  {ILLUSTRATIVE_PANEL_ROWS.map((row) => (
                    <div
                      key={row.courier}
                      className="py-2.5 flex items-center justify-between gap-4"
                    >
                      <span className="font-semibold text-white">
                        {row.courier}
                      </span>
                      <span className="text-slate-300">
                        {row.delivered} Delivered · {row.returned} Returned
                      </span>
                      <span className="font-mono font-semibold text-sky-300">
                        {row.ratio}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Integrated directly inside your private merchant order screen—ready for instant COD approval or AI confirmation call routing.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                Merchant Capabilities
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                Integrated protection for high-volume e-commerce teams.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {PROTECTION_MODULES.map((item) => {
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
              defaultService="Fraud Tracking & Courier Delivery API"
              heading="Start a 7-day free trial of Fraud Tracking & Courier Automation."
            />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
