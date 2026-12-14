'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, Globe, ShieldCheck, Zap } from 'lucide-react';
import { getWebCtaHref, usePortalSession } from '@/lib/client-session';
import { useLanguage } from '@/lib/i18n';
import Navbar from './Navbar';
import SiteFooter from './SiteFooter';
import WebBuildRequestForm from './WebBuildRequestForm';
import type { SiteSettings } from '@/lib/site-settings';

const WEB_TIERS = [
  {
    id: 'landing',
    type: 'Landing Page' as const,
    enTitle: 'High-Converting Landing Page',
    bnTitle: 'হাই-কনভার্টিং ল্যান্ডিং পেজ',
    usd: '$120',
    bdt: '৳৮,৫০০',
    enDesc: 'Fast single-product or campaign landing page engineered for Facebook & TikTok ad ROAS.',
    bnDesc: 'ফেসবুক ও টিকটক অ্যাডের সর্বোচ্চ কনভার্শনের জন্য তৈরি সুপার-ফাস্ট ল্যান্ডিং পেজ।',
    featuresEn: [
      'Meta Pixel + Server-Side CAPI Ready',
      '1-Step COD Checkout Form',
      'Mobile-First Speed Optimization',
    ],
    featuresBn: [
      'মেটা পিক্সেল ও সার্ভার-সাইড CAPI রেডি',
      '১-স্টেপ সিওডি অর্ডার ফর্ম',
      'মোবাইল-ফার্স্ট হাই স্পিড',
    ],
  },
  {
    id: 'ecommerce',
    type: 'Full E-Commerce Store' as const,
    enTitle: 'Full E-Commerce Store',
    bnTitle: 'ফুল ই-কমার্স স্টোর',
    usd: '$320',
    bdt: '৳২২,০০০',
    featured: true,
    enDesc: 'Complete Next.js online store with Built-in UWebBox Ecosystem Bridge, Fraud Shield & courier dispatch.',
    bnDesc: 'বিল্ট-ইন UWebBox ইকোসিস্টেম ব্রিজ, ফ্রড শিল্ড এবং কুরিয়ার অটোমেশনসহ সম্পূর্ণ নেক্সট.জেএস স্টোর।',
    featuresEn: [
      'Built-in UWebBox Fraud Shield & Meta CAPI',
      'Steadfast, Pathao & RedX Sync',
      'bKash, Nagad, SSLCommerz & Card Ready',
    ],
    featuresBn: [
      'বিল্ট-ইন UWebBox ফ্রড শিল্ড ও মেটা CAPI',
      'স্টেডফাস্ট, পাঠাও ও রেডএক্স সিঙ্ক',
      'বিকাশ, নগদ ও কার্ড পেমেন্ট সাপোর্ট',
    ],
  },
  {
    id: 'webapp',
    type: 'Custom Web App' as const,
    enTitle: 'Custom Web Application',
    bnTitle: 'কাস্টম ওয়েব অ্যাপ্লিকেশন',
    usd: '$750+',
    bdt: '৳৫৫,০০০+',
    enDesc: 'Tailored SaaS, multi-vendor marketplace, or ERP portal built on modern TypeScript & cloud databases.',
    bnDesc: 'আপনার ব্যবসার জন্য কাস্টম SaaS, মার্কেটপ্লেস বা ইআরপি পোর্টাল—আধুনিক ক্লাউড আর্কিটেকচারে।',
    featuresEn: [
      'Custom Database & API Architecture',
      'Role-Based Admin & Client Portals',
      'Dedicated UWebBox Ecosystem Bridge',
    ],
    featuresBn: [
      'কাস্টম ডেটাবেস ও এপিআই আর্কিটেকচার',
      'রোল-বেসড অ্যাডমিন ও ক্লায়েন্ট পোর্টাল',
      'ডেডিকেটেড UWebBox ইকোসিস্টেম ব্রিজ',
    ],
  },
];

export default function WebDevelopmentView({
  settings,
}: {
  settings: SiteSettings;
}) {
  const loggedIn = usePortalSession();
  const { lang, t } = useLanguage();
  const webAccountHref = getWebCtaHref(loggedIn);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-[#0C335A] light:text-white light:border-[#195996]/35">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#38bdf8]/15 text-[#38bdf8] light:bg-white/15 light:text-sky-200 text-xs font-semibold">
              <Globe className="w-3.5 h-3.5" />
              <span>
                {t(
                  'Built-in UWebBox Ecosystem Bridge',
                  'বিল্ট-ইন UWebBox ইকোসিস্টেম ব্রিজ'
                )}
              </span>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="max-w-2xl space-y-4">
                <h1 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] light:text-white [text-wrap:balance]">
                  {t(
                    'Custom Websites & E-Commerce Stores built for conversion.',
                    'হাই-কনভার্টিং কাস্টম ওয়েবসাইট ও ই-কমার্স স্টোর।'
                  )}
                </h1>
                <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed">
                  {t(
                    'Every store we build comes pre-wired with UWebBox Fraud Shield, Meta Pixel + Server-Side CAPI, and local & global payment gateways.',
                    'আমাদের তৈরি প্রতিটি ওয়েবসাইটে UWebBox ফ্রড শিল্ড, মেটা পিক্সেল + সার্ভার-সাইড CAPI এবং লোকাল ও গ্লোবাল পেমেন্ট গেটওয়ে বিল্ট-ইন থাকে।'
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <a
                  href={webAccountHref}
                  className="uwb-btn-primary inline-flex items-center gap-2 h-11 px-5 rounded-xl light:rounded-lg light:!bg-white light:hover:!bg-sky-50 light:!text-[#0C335A] text-sm font-semibold"
                >
                  <span>
                    {loggedIn
                      ? t('Open Portal', 'পোর্টাল খুলুন')
                      : t('Start with Account', 'অ্যাকাউন্ট দিয়ে শুরু')}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#web-quote"
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-xl light:rounded-lg border border-slate-400/25 light:border-white/30 text-sm font-semibold text-[#f8fafc] light:text-white hover:bg-white/10 transition-colors"
                >
                  <span>{t('Quick Quote', 'কুইক কোট')}</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Packages Grid */}
        <section className="py-16 lg:py-20 border-b border-slate-400/15 light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  {t('Transparent Starting Packages', 'স্বচ্ছ প্যাকেজ ও প্রাইসিং')}
                </p>
                <h2 className="font-display text-3xl font-bold text-[#f8fafc] light:text-[#07192D]">
                  {t(
                    'Choose the right build for your business stage.',
                    'আপনার ব্যবসার জন্য সঠিক প্যাকেজ বেছে নিন।'
                  )}
                </h2>
              </div>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] light:text-[#0C335A] hover:underline"
              >
                <span>{t('Compare with SaaS Plans', 'SaaS প্ল্যানের সাথে তুলনা')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {WEB_TIERS.map((tier) => (
                <article
                  key={tier.id}
                  className={`uwb-surface rounded-2xl p-7 flex flex-col justify-between gap-6 ${
                    tier.featured
                      ? 'border-[#38bdf8]/50 light:border-[#0C335A]'
                      : ''
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                        {t(tier.enTitle, tier.bnTitle)}
                      </span>
                      {tier.featured && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#38bdf8]/15 text-[#38bdf8] light:bg-[#0C335A] light:text-white">
                          {t('Popular', 'জনপ্রিয়')}
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-3xl font-extrabold text-[#f8fafc] light:text-[#07192D]">
                        {lang === 'bn' ? tier.bdt : tier.usd}
                      </span>
                      <span className="text-xs text-[#94a3b8] light:text-slate-500">
                        {t('starting', 'শুরু')}
                      </span>
                    </div>

                    <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                      {t(tier.enDesc, tier.bnDesc)}
                    </p>

                    <ul className="space-y-2 pt-3 border-t border-slate-400/15 light:border-slate-200 text-sm text-slate-300 light:text-slate-700">
                      {(lang === 'bn' ? tier.featuresBn : tier.featuresEn).map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href="#web-quote"
                    className="uwb-btn-primary h-11 rounded-xl light:rounded-lg inline-flex items-center justify-center gap-2 text-sm font-semibold"
                  >
                    <span>{t('Request This Package', 'এই প্যাকেজ অর্ডার করুন')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </article>
              ))}
            </div>

            <div className="uwb-surface rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-[#38bdf8] light:text-[#0C335A] shrink-0" />
                <p className="text-sm text-[#cbd5e1] light:text-slate-700">
                  {t(
                    'All packages include Built-in UWebBox Fraud Shield & Meta CAPI Ready architecture.',
                    'সকল প্যাকেজেই বিল্ট-ইন UWebBox ফ্রড শিল্ড এবং মেটা CAPI রেডি আর্কিটেকচার অন্তর্ভুক্ত।'
                  )}
                </p>
              </div>
              <Zap className="w-4 h-4 text-[#38bdf8] hidden sm:block shrink-0" />
            </div>
          </div>
        </section>

        {/* Direct Quick Quote Form */}
        <section id="web-quote" className="py-16 lg:py-20">
          <div className="max-w-[820px] mx-auto px-6">
            <WebBuildRequestForm />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
