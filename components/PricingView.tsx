'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Bot, CheckCircle2, Globe, ShieldCheck } from 'lucide-react';
import {
  getCommerceCtaHref,
  getWebCtaHref,
  usePortalSession,
} from '@/lib/client-session';
import { useLanguage } from '@/lib/i18n';
import type { SiteSettings } from '@/lib/site-settings';
import Navbar from './Navbar';
import SiteFooter from './SiteFooter';

interface SaasPlan {
  id: string;
  name: string;
  bnName: string;
  usd: string;
  bdt: string;
  periodEn: string;
  periodBn: string;
  descEn: string;
  descBn: string;
  featuresEn: string[];
  featuresBn: string[];
  highlighted?: boolean;
}

const SAAS_PLANS: SaasPlan[] = [
  {
    id: 'free',
    name: 'Free Forever • BYOK',
    bnName: 'আজীবন ফ্রি • BYOK',
    usd: '$0',
    bdt: '৳০',
    periodEn: '/mo Forever',
    periodBn: '/মাস আজীবন',
    descEn:
      'Start at ৳0/mo Forever with Your Own API Key (Gemini, Groq, or OpenRouter) within fair-usage limits.',
    descBn:
      'নিজস্ব API Key (Gemini, Groq বা OpenRouter) দিয়ে নির্দিষ্ট লিমিটের মধ্যে ৳০ প্ল্যাটফর্ম ফিতে আজীবন অটোমেশন চালান।',
    featuresEn: [
      'Bring Your Own API Key (Gemini, Groq, OpenRouter)',
      '1 Connected Social Page within Fair-Usage Limits',
      'Optional Pay-As-You-Go Backup Credits Anytime',
    ],
    featuresBn: [
      'নিজস্ব API Key ব্যবহার (Gemini, Groq, OpenRouter)',
      'নির্দিষ্ট লিমিটের মধ্যে ১টি সোশ্যাল পেজ কানেকশন',
      'প্রয়োজনে Pay-As-You-Go ব্যাকআপ ক্রেডিট টপ-আপ',
    ],
  },
  {
    id: 'starter',
    name: 'Starter',
    bnName: 'স্টার্টার',
    usd: '$9',
    bdt: '৳৯৯০',
    periodEn: '/month',
    periodBn: '/মাস',
    descEn: 'Built for growing F-Commerce sellers automating inbox & fraud checks.',
    descBn: 'নতুন ও বর্ধনশীল এফ-কমার্স ব্যবসার ইনবক্স ও ফ্রড চেকের জন্য।',
    featuresEn: [
      '2 Pages (FB + IG)',
      '1,500 AI Auto-Replies / month',
      'Steadfast & Pathao Fraud Shield',
    ],
    featuresBn: [
      '২টি পেজ (ফেসবুক + ইনস্টাগ্রাম)',
      'মাসে ১,৫০০ এআই অটো-রিপ্লাই',
      'স্টেডফাস্ট ও পাঠাও ফ্রড শিল্ড',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    bnName: 'গ্রোথ',
    usd: '$24',
    bdt: '৳২,৪৯০',
    periodEn: '/month',
    periodBn: '/মাস',
    highlighted: true,
    descEn: 'Most popular for active online stores scaling Messenger, WhatsApp & courier dispatch.',
    descBn: 'অ্যাক্টিভ অনলাইন স্টোরের জন্য সবচেয়ে জনপ্রিয়—মেসেঞ্জার, হোয়াটসঅ্যাপ ও কুরিয়ার সিঙ্ক।',
    featuresEn: [
      '5 Channels (FB, IG & WhatsApp)',
      '6,000 AI Replies + Comment Shield',
      'Full Courier Dispatch & CAPI Bridge',
    ],
    featuresBn: [
      '৫টি চ্যানেল (FB, IG ও হোয়াটসঅ্যাপ)',
      '৬,০০০ এআই রিপ্লাই + কমেন্ট শিল্ড',
      'ফুল কুরিয়ার ডিসপ্যাচ ও CAPI ব্রিজ',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    bnName: 'প্রো',
    usd: '$49',
    bdt: '৳৪,৯৯০',
    periodEn: '/month',
    periodBn: '/মাস',
    descEn: 'High-volume automation with AI Voice Calling for COD order confirmation.',
    descBn: 'বেশি অর্ডারের জন্য এআই ভয়েস কলিং ও সিওডি অর্ডার কনফার্মেশনসহ।',
    featuresEn: [
      '12 Channels + Team Seats',
      '20,000 AI Replies / month',
      'AI Voice Order Confirmation',
    ],
    featuresBn: [
      '১২টি চ্যানেল + টিম অ্যাক্সেস',
      'মাসে ২০,০০০ এআই রিপ্লাই',
      'এআই ভয়েস অর্ডার কনফার্মেশন',
    ],
  },
  {
    id: 'ultimate',
    name: 'Ultimate',
    bnName: 'আল্টিমেট',
    usd: '$99',
    bdt: '৳৯,৯৯০',
    periodEn: '/month',
    periodBn: '/মাস',
    descEn: 'Enterprise throughput, custom webhooks, and priority engineering support.',
    descBn: 'বড় ব্র্যান্ড ও এন্টারপ্রাইজের জন্য আনলিমিটেড ফ্লো ও প্রায়োরিটি সাপোর্ট।',
    featuresEn: [
      'Unlimited Pages & Custom Webhooks',
      '60,000+ AI Replies & Voice Minutes',
      'Dedicated Account & SLA Support',
    ],
    featuresBn: [
      'আনলিমিটেড পেজ ও কাস্টম ওয়েবহুক',
      '৬০,০০০+ এআই রিপ্লাই ও ভয়েস মিনিট',
      'ডেডিকেটেড সাপোর্ট ও SLA',
    ],
  },
];

const WEB_PACKAGES = [
  {
    id: 'landing',
    enTitle: 'Landing Page',
    bnTitle: 'ল্যান্ডিং পেজ',
    usd: '$120',
    bdt: '৳৮,৫০০',
    descEn: 'High-converting single-product or campaign page engineered for ad ROAS.',
    descBn: 'সিঙ্গেল প্রোডাক্ট বা ক্যাম্পেইনের জন্য হাই-কনভার্টিং ল্যান্ডিং পেজ।',
    featuresEn: [
      'Built-in UWebBox Fraud Shield & Meta CAPI Ready',
      '1-Step COD Checkout Form',
      'Ultra-Fast Next.js Performance',
    ],
    featuresBn: [
      'বিল্ট-ইন UWebBox ফ্রড শিল্ড ও মেটা CAPI রেডি',
      '১-স্টেপ সিওডি চেকআউট ফর্ম',
      'আল্ট্রা-ফাস্ট নেক্সট.জেএস স্পিড',
    ],
  },
  {
    id: 'ecommerce',
    enTitle: 'Full E-Commerce Store',
    bnTitle: 'ফুল ই-কমার্স স্টোর',
    usd: '$320',
    bdt: '৳২২,০০০',
    highlighted: true,
    descEn: 'Complete online store with inventory, courier sync, and payment gateways.',
    descBn: 'ইনভেন্টরি, কুরিয়ার সিঙ্ক ও পেমেন্ট গেটওয়েসহ সম্পূর্ণ ই-কমার্স স্টোর।',
    featuresEn: [
      'Built-in UWebBox Fraud Shield & Meta CAPI Ready',
      'Steadfast, Pathao & RedX Integration',
      'bKash, Nagad, SSLCommerz & Card Ready',
    ],
    featuresBn: [
      'বিল্ট-ইন UWebBox ফ্রড শিল্ড ও মেটা CAPI রেডি',
      'স্টেডফাস্ট, পাঠাও ও রেডএক্স ইন্টিগ্রেশন',
      'বিকাশ, নগদ ও কার্ড পেমেন্ট সাপোর্ট',
    ],
  },
  {
    id: 'webapp',
    enTitle: 'Custom Web App',
    bnTitle: 'কাস্টম ওয়েব অ্যাপ',
    usd: '$750+',
    bdt: '৳৫৫,০০০+',
    descEn: 'Bespoke SaaS, multi-vendor marketplace, or internal business platform.',
    descBn: 'কাস্টম SaaS, মাল্টি-ভেন্ডর মার্কেটপ্লেস বা ব্যবসার নিজস্ব ওয়েব প্ল্যাটফর্ম।',
    featuresEn: [
      'Built-in UWebBox Fraud Shield & Meta CAPI Ready',
      'Custom Database & Role-Based Portals',
      'Dedicated Ecosystem API Bridge',
    ],
    featuresBn: [
      'বিল্ট-ইন UWebBox ফ্রড শিল্ড ও মেটা CAPI রেডি',
      'কাস্টম ডেটাবেস ও রোল-বেসড পোর্টাল',
      'ডেডিকেটেড ইকোসিস্টেম এপিআই ব্রিজ',
    ],
  },
];

export default function PricingView({ settings }: { settings: SiteSettings }) {
  const [activeTab, setActiveTab] = useState<'saas' | 'web'>('saas');
  const loggedIn = usePortalSession();
  const { lang, t } = useLanguage();
  const commerceHref = getCommerceCtaHref(loggedIn);
  const webHref = getWebCtaHref(loggedIn);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-[#0C335A] light:text-white light:border-[#195996]/35">
          <div className="max-w-[1200px] mx-auto px-6 py-14 lg:py-18 text-center space-y-5">
            <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300 tracking-wide">
              {t('Transparent Pricing · USD & BDT', 'স্বচ্ছ প্রাইসিং · USD ও BDT')}
            </p>
            <h1 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold tracking-tight text-[#f8fafc] light:text-white leading-[1.08] [text-wrap:balance] max-w-3xl mx-auto">
              {t(
                'Simple plans for Commerce AI & Custom Websites.',
                'কমার্স এআই এবং কাস্টম ওয়েবসাইটের সহজ ও স্বচ্ছ প্ল্যান।'
              )}
            </h1>
            <p className="text-sm sm:text-base text-[#94a3b8] light:text-slate-200/90 max-w-2xl mx-auto">
              {t(
                'Pay effortlessly via bKash / Nagad (BDT) or international cards (USD). Switch currency anytime using the EN | বাং toggle.',
                'বিকাশ / নগদ (টাকা) অথবা আন্তর্জাতিক কার্ডের (ডলার) মাধ্যমে সহজেই পেমেন্ট করুন।'
              )}
            </p>

            {/* Two Clean Tabs */}
            <div className="pt-2 flex justify-center">
              <div className="inline-flex p-1 rounded-2xl border border-slate-400/25 bg-slate-900/70 light:bg-white/15 light:border-white/25 gap-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('saas')}
                  className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === 'saas'
                      ? 'bg-[#38bdf8] text-[#07192D] light:bg-white light:text-[#0C335A]'
                      : 'text-[#cbd5e1] hover:text-white light:text-white/85'
                  }`}
                >
                  <Bot className="w-4 h-4" />
                  <span>{t('Commerce AI SaaS Plans', 'কমার্স এআই SaaS প্ল্যান')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('web')}
                  className={`inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === 'web'
                      ? 'bg-[#38bdf8] text-[#07192D] light:bg-white light:text-[#0C335A]'
                      : 'text-[#cbd5e1] hover:text-white light:text-white/85'
                  }`}
                >
                  <Globe className="w-4 h-4" />
                  <span>{t('Website & Store Packages', 'ওয়েবসাইট ও স্টোর প্যাকেজ')}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            {activeTab === 'saas' ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
                  {SAAS_PLANS.map((plan) => (
                    <article
                      key={plan.id}
                      className={`uwb-surface rounded-2xl p-6 flex flex-col justify-between gap-6 ${
                        plan.highlighted
                          ? 'border-[#38bdf8]/60 light:border-[#0C335A] ring-1 ring-[#38bdf8]/30'
                          : ''
                      }`}
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-display text-lg font-bold text-[#f8fafc] light:text-[#07192D]">
                            {t(plan.name, plan.bnName)}
                          </h2>
                          {plan.highlighted && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#38bdf8]/15 text-[#38bdf8] light:bg-[#0C335A] light:text-white">
                              {t('Popular', 'জনপ্রিয়')}
                            </span>
                          )}
                        </div>

                        <div className="flex items-baseline gap-1">
                          <span className="font-display text-3xl font-extrabold text-[#f8fafc] light:text-[#07192D]">
                            {lang === 'bn' ? plan.bdt : plan.usd}
                          </span>
                          <span className="text-xs text-[#94a3b8] light:text-slate-500">
                            {t(plan.periodEn, plan.periodBn)}
                          </span>
                        </div>

                        <p className="text-xs text-[#94a3b8] light:text-slate-600 leading-relaxed">
                          {t(plan.descEn, plan.descBn)}
                        </p>

                        <ul className="space-y-2 pt-3 border-t border-slate-400/15 light:border-slate-200 text-xs text-slate-300 light:text-slate-700">
                          {(lang === 'bn' ? plan.featuresBn : plan.featuresEn).map(
                            (feat) => (
                              <li key={feat} className="flex items-start gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
                                <span>{feat}</span>
                              </li>
                            )
                          )}
                        </ul>
                      </div>

                      <a
                        href={commerceHref}
                        className="uwb-btn-primary h-10 rounded-xl light:rounded-lg inline-flex items-center justify-center gap-1.5 text-xs font-semibold"
                      >
                        <span>
                          {loggedIn
                            ? t('Manage in Portal', 'পোর্টালে যান')
                            : t('Get Started', 'শুরু করুন')}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    </article>
                  ))}
                </div>

                <div className="uwb-surface rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-[#cbd5e1] light:text-slate-700">
                  <span>
                    {t(
                      'Supports bKash, Nagad & SSLCommerz for Bangladesh merchants, plus Stripe / Global cards worldwide.',
                      'বাংলাদেশি মার্চেন্টদের জন্য বিকাশ, নগদ ও SSLCommerz এবং বিশ্বব্যাপী কার্ড পেমেন্ট সাপোর্ট।'
                    )}
                  </span>
                  <a
                    href={commerceHref}
                    className="font-semibold text-[#38bdf8] light:text-[#0C335A] hover:underline whitespace-nowrap"
                  >
                    {t('Open SaaS Portal →', 'SaaS পোর্টাল খুলুন →')}
                  </a>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {WEB_PACKAGES.map((pkg) => (
                    <article
                      key={pkg.id}
                      className={`uwb-surface rounded-2xl p-7 flex flex-col justify-between gap-6 ${
                        pkg.highlighted
                          ? 'border-[#38bdf8]/60 light:border-[#0C335A] ring-1 ring-[#38bdf8]/30'
                          : ''
                      }`}
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                            {t(pkg.enTitle, pkg.bnTitle)}
                          </h2>
                          {pkg.highlighted && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#38bdf8]/15 text-[#38bdf8] light:bg-[#0C335A] light:text-white">
                              {t('Best Value', 'সেরা প্যাকেজ')}
                            </span>
                          )}
                        </div>

                        <div className="flex items-baseline gap-2">
                          <span className="font-display text-3xl font-extrabold text-[#f8fafc] light:text-[#07192D]">
                            {lang === 'bn' ? pkg.bdt : pkg.usd}
                          </span>
                          <span className="text-xs text-[#94a3b8] light:text-slate-500">
                            {t('starting price', 'শুরু')}
                          </span>
                        </div>

                        <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                          {t(pkg.descEn, pkg.descBn)}
                        </p>

                        <ul className="space-y-2.5 pt-3 border-t border-slate-400/15 light:border-slate-200 text-sm text-slate-300 light:text-slate-700">
                          {(lang === 'bn' ? pkg.featuresBn : pkg.featuresEn).map(
                            (feat) => (
                              <li key={feat} className="flex items-start gap-2">
                                <ShieldCheck className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
                                <span>{feat}</span>
                              </li>
                            )
                          )}
                        </ul>
                      </div>

                      <div className="space-y-2">
                        <Link
                          href="/web-development#web-quote"
                          className="uwb-btn-primary w-full h-11 rounded-xl light:rounded-lg inline-flex items-center justify-center gap-2 text-sm font-semibold"
                        >
                          <span>{t('Request Build', 'অর্ডার করুন')}</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                        <a
                          href={webHref}
                          className="w-full h-9 inline-flex items-center justify-center text-xs font-semibold text-[#38bdf8] light:text-[#0C335A] hover:underline"
                        >
                          {t('Or Start with Account →', 'অথবা অ্যাকাউন্ট দিয়ে শুরু →')}
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}

            {/* Forever Free (BYOK) FAQ + JSON-LD */}
            <section className="pt-8 border-t border-slate-400/15 light:border-slate-200 space-y-6">
              <div className="space-y-1.5 max-w-2xl">
                <p className="text-xs font-semibold text-emerald-400 light:text-emerald-700">
                  {t('Free Forever • BYOK', 'আজীবন ফ্রি • BYOK')}
                </p>
                <h2 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D]">
                  {t(
                    'Frequently Asked Questions about Forever Free BYOK',
                    'আজীবন ফ্রি BYOK সম্পর্কে সাধারণ জিজ্ঞাসা'
                  )}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  {
                    qEn: 'How does Forever Free (BYOK) work?',
                    qBn: 'আজীবন ফ্রি (BYOK) কীভাবে কাজ করে?',
                    aEn: 'Connect your own Gemini, Groq, or OpenRouter API key inside app.uwebbox.com. You pay ৳0/mo platform fee within fair-usage limits—no credit card or forced 7-day trial expiration.',
                    aBn: 'app.uwebbox.com পোর্টালে আপনার নিজস্ব Gemini, Groq বা OpenRouter API Key যুক্ত করুন। নির্দিষ্ট ফেয়ার-ইউজ লিমিটের মধ্যে ৳০ প্ল্যাটফর্ম ফিতে আজীবন অটোমেশন ব্যবহার করতে পারবেন।',
                  },
                  {
                    qEn: 'Are there any hidden platform fees?',
                    qBn: 'এতে কি কোনো লুকানো চার্জ বা হিডেন ফি আছে?',
                    aEn: 'No. On the Free Forever BYOK tier, UWebBox charges ৳0 platform fee. Your AI token usage goes directly through your own API provider key.',
                    aBn: 'না। ফ্রি ফরএভার BYOK প্ল্যানে UWebBox কোনো প্ল্যাটফর্ম ফি নেয় না। আপনার এআই টোকেন খরচ সরাসরি আপনার নিজের API প্রোভাইডার অ্যাকাউন্ট থেকে ব্যবহৃত হয়।',
                  },
                  {
                    qEn: 'When do Pay-As-You-Go credits apply?',
                    qBn: 'Pay-As-You-Go ক্রেডিট কখন কাজে লাগে?',
                    aEn: 'If your own API key hits a rate limit during peak campaigns or you want UWebBox-managed failover backup, multi-channel scaling, or AI Voice Calling, you can top up Pay-As-You-Go credits or upgrade anytime.',
                    aBn: 'ক্যাম্পেইনের সময় আপনার নিজস্ব API Key লিমিটে পৌঁছালে স্বয়ংক্রিয় ব্যাকআপ হিসেবে অথবা ব্যবসা বড় হলে আপনি Pay-As-You-Go ক্রেডিট টপ-আপ বা পেইড প্ল্যানে আপগ্রেড করতে পারবেন।',
                  },
                ].map((faq) => (
                  <article
                    key={faq.qEn}
                    className="uwb-surface rounded-2xl p-6 space-y-2.5"
                  >
                    <h3 className="font-display text-base font-bold text-[#f8fafc] light:text-[#07192D]">
                      {t(faq.qEn, faq.qBn)}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                      {t(faq.aEn, faq.aBn)}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </section>
      </main>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'How does Forever Free (BYOK) work?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Start at ৳0/mo Forever with your own API key (Gemini, Groq, or OpenRouter) within fair-usage limits. Upgrade or top up Pay-As-You-Go failover backup credits only when your business scales.',
                },
              },
              {
                '@type': 'Question',
                name: 'Are there any hidden platform fees?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'No. On the Free Forever BYOK tier, UWebBox charges ৳0 platform fee within fair-usage limits.',
                },
              },
              {
                '@type': 'Question',
                name: 'When do Pay-As-You-Go failover backup credits apply?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Pay-As-You-Go credits are optional and only apply if you want managed failover backup when your own key hits a rate limit, or when you scale to multi-channel teams and AI Voice Calling.',
                },
              },
            ],
          }),
        }}
      />

      <SiteFooter settings={settings} />
    </div>
  );
}
