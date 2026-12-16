'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, ExternalLink, RotateCcw } from 'lucide-react';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import { DEFAULT_SITE_SETTINGS } from '@/lib/site-settings';
import { useLanguage } from '@/lib/i18n';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const { t } = useLanguage();

  useEffect(() => {
    console.error('[UWebBox Route Error]', error.digest || 'unexpected-error');
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-6 py-20">
        <section className="max-w-xl w-full uwb-surface rounded-[20px] p-8 sm:p-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-400/25 text-xs font-mono font-semibold text-amber-300 light:bg-amber-50 light:border-amber-300 light:text-amber-900">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>
              {t('Temporary Application Error', 'সাময়িক অ্যাপ্লিকেশন ত্রুটি')}
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#f8fafc] light:text-[#07192D] [text-wrap:balance]">
              {t(
                'Something interrupted this page.',
                'পেজটি লোড করার সময় একটি সমস্যা হয়েছে।'
              )}
            </h1>
            <p className="text-sm sm:text-base text-[#94a3b8] light:text-slate-600 leading-relaxed">
              {t(
                'An unexpected error prevented this view from loading cleanly. Try again, return to Home, or open the SaaS Portal.',
                'একটি অপ্রত্যাশিত ত্রুটির কারণে পেজটি লোড করা যায়নি। আবার চেষ্টা করুন, হোমপেজে ফিরুন, অথবা SaaS পোর্টাল খুলুন।'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => reset()}
              className="uwb-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl light:rounded-lg text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t('Try Again', 'আবার চেষ্টা করুন')}</span>
            </button>
            <Link
              href="/"
              className="uwb-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl light:rounded-lg text-sm"
            >
              <span>{t('Return Home', 'হোমপেজে ফিরুন')}</span>
            </Link>
            <a
              href="https://app.uwebbox.com"
              className="uwb-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl light:rounded-lg text-sm"
            >
              <span>{t('Open SaaS Portal', 'SaaS পোর্টাল খুলুন')}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </section>
      </main>

      <SiteFooter settings={DEFAULT_SITE_SETTINGS} />
    </div>
  );
}
