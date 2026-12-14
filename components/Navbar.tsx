'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Menu, X } from 'lucide-react';
import {
  PORTAL_URL,
  getCommerceCtaHref,
  usePortalSession,
} from '@/lib/client-session';
import { useLanguage } from '@/lib/i18n';
import BrandLogo from './BrandLogo';
import ThemeToggle from './ThemeToggle';

const PRIMARY_NAV_LINKS = [
  { href: '/services/ai-automation', en: 'Commerce AI', bn: 'কমার্স এআই' },
  { href: '/web-development', en: 'Websites', bn: 'ওয়েবসাইট' },
  { href: '/eye-chart', en: 'iChart', bn: 'আই-চার্ট' },
  { href: '/pricing', en: 'Pricing', bn: 'প্রাইসিং' },
  { href: '/contact', en: 'Contact', bn: 'যোগাযোগ' },
] as const;

const MOBILE_SECONDARY_LINKS = [
  { href: '/services/ai-automation', en: 'UWebBox Commerce AI (Meta & WhatsApp)', bn: 'UWebBox কমার্স এআই (মেটা ও হোয়াটসঅ্যাপ)' },
  { href: '/services/fraud-tracking', en: 'Fraud Shield & Courier API', bn: 'ফ্রড শিল্ড ও কুরিয়ার এপিআই' },
  { href: '/services/ai-calling', en: 'AI Voice Calling & Order Confirmation', bn: 'এআই ভয়েস কলিং ও অর্ডার কনফার্মেশন' },
  { href: '/web-development', en: 'Custom Websites & E-Commerce Stores', bn: 'কাস্টম ওয়েবসাইট ও ই-কমার্স স্টোর' },
  { href: '/eye-chart', en: 'Smart Digital Eye Chart (iChart)', bn: 'স্মার্ট ডিজিটাল আই-চার্ট (iChart)' },
  { href: '/about', en: 'About UWebBox', bn: 'আমাদের সম্পর্কে' },
] as const;

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const loggedIn = usePortalSession();
  const { lang, toggleLang, t } = useLanguage();

  const portalHref = loggedIn ? PORTAL_URL : `${PORTAL_URL}/login`;
  const commerceHref = getCommerceCtaHref(loggedIn);

  return (
    <header className="sticky top-0 z-40 bg-[#070b14]/85 backdrop-blur-lg border-b border-slate-400/15 light:bg-white/95 light:backdrop-blur-md light:border-slate-200/90">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-6">
        {/* Zone 1: Brand Logo */}
        <Link
          href="/"
          aria-label="UWebBox Home"
          className="inline-flex items-center whitespace-nowrap shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8] light:focus-visible:ring-[#0C335A]"
        >
          <BrandLogo variant="auto" size="md" />
        </Link>

        {/* Zone 2: Desktop Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[#94a3b8] light:text-slate-600"
        >
          {PRIMARY_NAV_LINKS.map((link) => {
            const active =
              pathname === link.href || pathname?.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors ${
                  active
                    ? 'text-[#f8fafc] border-[#38bdf8] font-semibold light:text-[#0C335A] light:border-[#0C335A]'
                    : 'border-transparent hover:text-[#f8fafc] hover:border-slate-400/35 light:hover:text-[#0C335A] light:hover:border-slate-300'
                }`}
              >
                {t(link.en, link.bn)}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Language Switcher, Smart Dashboard CTA & Mobile Menu Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Bilingual Switcher: EN / বাং */}
          <button
            type="button"
            onClick={toggleLang}
            aria-label={
              lang === 'en' ? 'Switch to Bangla (BDT)' : 'Switch to English (USD)'
            }
            className="inline-flex items-center gap-1 h-9 px-2.5 rounded-full border border-slate-400/25 bg-slate-900/60 text-xs font-semibold text-[#cbd5e1] hover:border-[#38bdf8]/50 hover:text-white light:bg-slate-100 light:border-slate-300 light:text-[#0C335A] light:hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <span className={lang === 'en' ? 'text-[#38bdf8] light:text-[#0C335A]' : 'opacity-60'}>
              EN
            </span>
            <span className="opacity-40">|</span>
            <span className={lang === 'bn' ? 'text-[#38bdf8] light:text-[#0C335A]' : 'opacity-60'}>
              বাং
            </span>
          </button>

          {/* Desktop Dashboard / Login + Primary CTA */}
          <a
            href={portalHref}
            className="hidden md:inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-slate-400/25 text-xs font-semibold text-[#f8fafc] hover:border-[#38bdf8]/60 light:border-slate-300 light:text-[#0C335A] light:hover:bg-slate-100 transition-colors whitespace-nowrap"
          >
            <span>
              {loggedIn
                ? t('Dashboard', 'ড্যাশবোর্ড')
                : t('Login', 'লগইন')}
            </span>
            {loggedIn && <ArrowRight className="w-3.5 h-3.5" />}
          </a>

          {!loggedIn && (
            <a
              href={commerceHref}
              className="hidden lg:inline-flex items-center justify-center px-4 h-9 text-xs font-semibold rounded-full uwb-btn-primary whitespace-nowrap shrink-0"
            >
              {t('Start Free', 'ফ্রি শুরু করুন')}
            </a>
          )}

          {/* Mobile (< 768px) Prominent Pill CTA OUTSIDE Hamburger Menu */}
          <a
            href={portalHref}
            className="md:hidden inline-flex items-center gap-1 h-9 px-3.5 rounded-full uwb-btn-primary text-xs font-semibold whitespace-nowrap shrink-0"
          >
            <span>
              {loggedIn
                ? t('Dashboard', 'ড্যাশবোর্ড')
                : t('Login', 'লগইন')}
            </span>
            {loggedIn && <ArrowRight className="w-3.5 h-3.5" />}
          </a>

          <button
            type="button"
            aria-label={
              mobileOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-[#f8fafc] hover:bg-slate-800/70 light:text-[#0C335A] light:hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          className="md:hidden border-t border-slate-400/15 bg-[#070b14]/95 backdrop-blur-xl light:border-slate-200 light:bg-white light:backdrop-blur-none px-6 py-5 space-y-5 max-h-[calc(100vh-4rem)] overflow-y-auto"
        >
          <nav aria-label="Mobile primary navigation" className="flex flex-col">
            {PRIMARY_NAV_LINKS.map((link) => {
              const active =
                pathname === link.href || pathname?.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? 'page' : undefined}
                  className={`py-2.5 text-base font-medium transition-colors ${
                    active
                      ? 'text-[#38bdf8] font-semibold light:text-[#0C335A]'
                      : 'text-[#cbd5e1] hover:text-[#f8fafc] light:text-slate-700 light:hover:text-[#0C335A]'
                  }`}
                >
                  {t(link.en, link.bn)}
                </Link>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-slate-400/15 light:border-slate-200 space-y-2">
            <p className="text-xs font-medium text-[#94a3b8] light:text-slate-500">
              {t('Core Ecosystem', 'মূল ইকোসিস্টেম')}
            </p>
            <nav
              aria-label="Mobile directory navigation"
              className="grid grid-cols-1 gap-1"
            >
              {MOBILE_SECONDARY_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-2 text-sm text-[#94a3b8] hover:text-[#38bdf8] light:text-slate-600 light:hover:text-[#0C335A] transition-colors"
                >
                  {t(item.en, item.bn)}
                </Link>
              ))}
            </nav>
          </div>

          <div className="pt-4 border-t border-slate-400/15 light:border-slate-200 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#94a3b8] light:text-slate-600">
              {t('Appearance', 'থিম')}
            </span>
            <ThemeToggle variant="mobile" />
          </div>

          <div className="pt-4 border-t border-slate-400/15 light:border-slate-200 grid grid-cols-2 gap-2.5">
            <a
              href={commerceHref}
              onClick={() => setMobileOpen(false)}
              className="h-10 rounded-xl uwb-btn-primary text-xs font-semibold inline-flex items-center justify-center"
            >
              {loggedIn
                ? t('Open Dashboard', 'ড্যাশবোর্ড খুলুন')
                : t('Start Commerce AI', 'কমার্স এআই শুরু')}
            </a>
            <Link
              href="/web-development"
              onClick={() => setMobileOpen(false)}
              className="h-10 rounded-xl border border-slate-400/25 light:border-slate-300 text-xs font-semibold inline-flex items-center justify-center text-[#f8fafc] light:text-[#0C335A]"
            >
              {t('Order Website', 'ওয়েবসাইট অর্ডার')}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
