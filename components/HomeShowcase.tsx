'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Eye,
  Globe,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { UWebBoxService } from '@/lib/catalog-seed';
import { DEFAULT_CMS_CONTENT, type CmsContent } from '@/lib/cms-content';
import type { SiteSettings } from '@/lib/site-settings';
import {
  getCommerceCtaHref,
  getWebCtaHref,
  usePortalSession,
} from '@/lib/client-session';
import { useLanguage } from '@/lib/i18n';
import CmsIcon from './CmsIcon';
import Navbar from './Navbar';
import SiteFooter from './SiteFooter';
import HeroArchitectureCanvas from './HeroArchitectureCanvas';

interface HomeShowcaseProps {
  initialServices: UWebBoxService[];
  settings: SiteSettings;
  cms?: CmsContent;
}

export default function HomeShowcase({
  settings,
  cms = DEFAULT_CMS_CONTENT,
}: HomeShowcaseProps) {
  const loggedIn = usePortalSession();
  const { t } = useLanguage();
  const whyPillars = cms.home.whyPillars.filter((p) => p.visible);
  const commerceHref = getCommerceCtaHref(loggedIn);
  const webHref = getWebCtaHref(loggedIn);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        {/* 1. HERO SECTION */}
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
                    {t(
                      'UWebBox · Commerce AI, Custom Websites & Clinical Software',
                      'UWebBox · কমার্স এআই, কাস্টম ওয়েবসাইট ও ক্লিনিক্যাল সফটওয়্যার'
                    )}
                  </p>
                  <h1 className="font-display text-[clamp(2rem,3.6vw,3.35rem)] font-extrabold tracking-[-0.03em] text-[#f8fafc] light:text-white leading-[1.08] [text-wrap:balance]">
                    {t(
                      settings.heroHeadline ||
                        'AI-powered commerce automation and high-speed custom websites.',
                      'এআই কমার্স অটোমেশন এবং হাই-স্পিড কাস্টম ওয়েবসাইট এক প্ল্যাটফর্মে।'
                    )}
                  </h1>
                  <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed max-w-xl">
                    {t(
                      'Automate Messenger, Instagram & WhatsApp sales with real-time courier fraud shield, or launch a conversion-ready Next.js website connected to the UWebBox ecosystem.',
                      'মেসেঞ্জার, ইনস্টাগ্রাম ও হোয়াটসঅ্যাপ সেলস অটোমেট করুন কুরিয়ার ফ্রড শিল্ডসহ, অথবা UWebBox ইকোসিস্টেম ব্রিজসহ কনভার্শন-রেডি ওয়েবসাইট তৈরি করুন।'
                    )}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <a
                    href={commerceHref}
                    className="inline-flex items-center gap-2 h-12 px-6 rounded-xl uwb-btn-primary light:!bg-white light:hover:!bg-sky-50 light:!text-[#0C335A] light:rounded-lg light:font-semibold text-sm whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {loggedIn
                        ? t('Open Dashboard', 'ড্যাশবোর্ড খুলুন')
                        : t('Launch Commerce AI', 'কমার্স এআই শুরু করুন')}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  <Link
                    href="/web-development"
                    className="inline-flex items-center gap-2 h-12 px-5 rounded-xl light:rounded-lg border border-slate-400/25 text-sm font-semibold text-[#f8fafc] hover:border-[#38bdf8]/50 light:border-white/30 light:text-white light:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>
                      {t('Build a Website', 'ওয়েবসাইট তৈরি করুন')}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#94a3b8] light:text-sky-100/90">
                  {[
                    t('Meta CAPI & Pixel Ready', 'মেটা CAPI ও পিক্সেল রেডি'),
                    t('Courier Fraud Shield', 'কুরিয়ার ফ্রড শিল্ড'),
                    t('bKash, Nagad & Global Billing', 'বিকাশ, নগদ ও গ্লোবাল পেমেন্ট'),
                  ].map((pt) => (
                    <span key={pt} className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#38bdf8] light:text-sky-300" />
                      <span>{pt}</span>
                    </span>
                  ))}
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
                <HeroArchitectureCanvas tabs={cms.home.heroTabs} />
              </motion.div>
            </div>
          </div>
        </section>

        {/* 2. THREE CORE OFFERINGS */}
        <section className="py-18 lg:py-22 bg-transparent border-b border-slate-400/15 light:bg-white light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  {t('Focused Product Suite', 'আমাদের মূল সেবাসমূহ')}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#f8fafc] light:text-[#07192D] [text-wrap:balance]">
                  {t(
                    'Three core offerings engineered for real business outcomes.',
                    'ব্যবসার বাস্তব ফলাফলের জন্য তৈরি তিনটি মূল সল্যুশন।'
                  )}
                </h2>
              </div>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] shrink-0"
              >
                <span>{t('View Pricing', 'প্রাইসিং দেখুন')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Offering 1: UWebBox Commerce AI (Flagship) */}
              <article className="lg:col-span-7 uwb-surface rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-6 border-[#38bdf8]/30 light:border-[#0C335A]/20">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#38bdf8]/15 text-[#38bdf8] light:bg-[#0C335A] light:text-white text-xs font-semibold">
                        <Bot className="w-3.5 h-3.5" />
                        <span>{t('Flagship SaaS', 'ফ্ল্যাগশিপ SaaS')}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 light:bg-emerald-50 light:text-emerald-700 border border-emerald-500/25 light:border-emerald-200 text-xs font-semibold">
                        <span>{t('Free Forever • BYOK', 'আজীবন ফ্রি • BYOK')}</span>
                      </span>
                    </div>
                    <span className="text-xs font-mono text-[#94a3b8] light:text-slate-500">
                      app.uwebbox.com
                    </span>
                  </div>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                    {t('UWebBox Commerce AI', 'UWebBox কমার্স এআই')}
                  </h3>
                  <p className="text-sm sm:text-base text-[#94a3b8] light:text-slate-600 leading-relaxed">
                    {t(
                      'Start at ৳0/mo Forever with Your Own API Key (Gemini, Groq, or OpenRouter) within fair-usage limits. Automate Facebook comments, Messenger, Instagram & WhatsApp, verify courier fraud risk in real time, and top up Pay-As-You-Go failover backup credits only when your business scales.',
                      'নিজস্ব API Key (Gemini, Groq বা OpenRouter) দিয়ে নির্দিষ্ট লিমিটের মধ্যে ৳০ প্ল্যাটফর্ম ফিতে আজীবন অটোমেশন চালান। ব্যবসা বড় হলে তখনই কেবল Pay-As-You-Go ব্যাকআপ ক্রেডিট বা পেইড প্ল্যানে আপগ্রেড করুন।'
                    )}
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 text-sm text-slate-300 light:text-slate-700">
                    {[
                      t('Messenger, IG & WhatsApp AI', 'মেসেঞ্জার, IG ও হোয়াটসঅ্যাপ এআই'),
                      t('Steadfast, Pathao & RedX Shield', 'স্টেডফাস্ট, পাঠাও ও রেডএক্স শিল্ড'),
                      t('AI Voice Order Confirmation', 'এআই ভয়েস অর্ডার কনফার্মেশন'),
                      t('Meta Conversions API Ready', 'মেটা কনভার্সন এপিআই রেডি'),
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={commerceHref}
                    className="uwb-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl light:rounded-lg text-sm font-semibold"
                  >
                    <span>
                      {loggedIn
                        ? t('Go to Dashboard', 'ড্যাশবোর্ডে যান')
                        : t('Start Commerce AI', 'কমার্স এআই শুরু করুন')}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <Link
                    href="/services/ai-automation"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl light:rounded-lg border border-slate-400/25 light:border-slate-300 text-sm font-semibold text-[#cbd5e1] light:text-[#0C335A] hover:border-[#38bdf8]/50 transition-colors"
                  >
                    <span>{t('Learn More', 'বিস্তারিত')}</span>
                  </Link>
                </div>
              </article>

              {/* Offering 2: Custom Websites & E-Commerce Stores */}
              <article className="lg:col-span-5 uwb-surface rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                      <Globe className="w-4 h-4" />
                      <span>{t('Web Engineering', 'ওয়েব ইঞ্জিনিয়ারিং')}</span>
                    </span>
                    <span className="text-xs font-semibold text-emerald-400 light:text-emerald-700">
                      {t('From $120', '৳৮,৫০০ থেকে')}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                    {t(
                      'Custom Websites & E-Commerce Stores',
                      'কাস্টম ওয়েবসাইট ও ই-কমার্স স্টোর'
                    )}
                  </h3>
                  <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                    {t(
                      'High-converting Landing Pages, Online Stores, and Custom Web Apps built with the UWebBox Ecosystem Bridge—Fraud Shield and Meta CAPI pre-integrated.',
                      'ল্যান্ডিং পেজ, ফুল ই-কমার্স স্টোর ও কাস্টম ওয়েব অ্যাপ—UWebBox ফ্রড শিল্ড এবং মেটা CAPI বিল্ট-ইন ইকোসিস্টেম ব্রিজসহ।'
                    )}
                  </p>
                  <ul className="space-y-2 pt-2 text-sm text-slate-300 light:text-slate-700">
                    {[
                      t('Landing Page · Online Store · Web App', 'ল্যান্ডিং পেজ · অনলাইন স্টোর · ওয়েব অ্যাপ'),
                      t('Built-in UWebBox Ecosystem Bridge', 'বিল্ট-ইন UWebBox ইকোসিস্টেম ব্রিজ'),
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href="/web-development"
                    className="uwb-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl light:rounded-lg text-sm font-semibold"
                  >
                    <span>{t('Request Website', 'ওয়েবসাইট অর্ডার করুন')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <a
                    href={webHref}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38bdf8] light:text-[#0C335A] hover:underline"
                  >
                    <span>{t('Start with Account', 'অ্যাকাউন্ট দিয়ে শুরু')}</span>
                  </a>
                </div>
              </article>
            </div>

            {/* Offering 3: Smart Digital Eye Chart (iChart) — Minimalist, No Heavy Promotion */}
            <div className="uwb-surface rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#38bdf8]/10 border border-[#38bdf8]/25 flex items-center justify-center text-[#38bdf8] light:bg-sky-50 light:border-sky-200 light:text-[#0C335A] shrink-0">
                  <Eye className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-bold text-[#f8fafc] light:text-[#07192D]">
                      {t(
                        'Smart Digital Eye Chart (iChart)',
                        'স্মার্ট ডিজিটাল আই-চার্ট (iChart)'
                      )}
                    </h3>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-800 text-[#94a3b8] light:bg-slate-100 light:text-slate-600">
                      {t('Android TV & Clinic', 'অ্যান্ড্রয়েড টিভি ও ক্লিনিক')}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#94a3b8] light:text-slate-600">
                    {t(
                      'Calibrated visual acuity software for eye clinics and optometrists (Snellen, Tumbling E & Landolt C).',
                      'চক্ষু ক্লিনিক ও অপটোমেট্রিস্টদের জন্য ক্যালিব্রেটেড ভিজ্যুয়াল অ্যাকুইটি সফটওয়্যার।'
                    )}
                  </p>
                </div>
              </div>
              <Link
                href="/eye-chart"
                className="uwb-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl light:rounded-lg text-sm font-semibold shrink-0 w-fit"
              >
                <span>{t('Explore iChart', 'আই চার্ট দেখুন')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* 3. WHY UWEBBOX */}
        {whyPillars.length > 0 && (
          <section className="py-18 lg:py-22 bg-[#0b1120]/55 border-b border-slate-400/15 light:bg-[#07192D] light:text-white light:border-[#195996]/35">
            <div className="max-w-[1200px] mx-auto px-6 space-y-10">
              <div className="space-y-2.5 max-w-2xl">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300 tracking-wide">
                  {t('Why UWebBox', 'কেন UWebBox')}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#f8fafc] light:text-white [text-wrap:balance]">
                  {t(
                    'Built for speed, conversion tracking, and reliable automation.',
                    'গতি, সঠিক ট্র্যাকিং ও নির্ভরযোগ্য অটোমেশনের জন্য তৈরি।'
                  )}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-slate-400/15 light:border-white/12 pt-10">
                {whyPillars.map((pillar, idx) => (
                  <div key={pillar.id} className="space-y-3">
                    <div className="flex items-center gap-2 text-[#38bdf8] light:text-sky-300">
                      <CmsIcon name={pillar.icon} className="w-4 h-4" />
                      <span className="font-mono text-xs font-semibold">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#f8fafc] light:text-white leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#94a3b8] light:text-slate-300 leading-relaxed">
                      {pillar.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
