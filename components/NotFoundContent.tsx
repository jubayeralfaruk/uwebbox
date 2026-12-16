'use client';

import Link from 'next/link';
import { ArrowLeft, Compass, ExternalLink } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

export default function NotFoundContent() {
  const { t } = useLanguage();

  return (
    <main className="flex-1 flex items-center justify-center px-6 py-20">
      <section className="max-w-xl w-full uwb-surface rounded-[20px] p-8 sm:p-10 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#38bdf8]/10 border border-[#38bdf8]/25 text-xs font-mono font-semibold text-[#38bdf8] light:bg-[#0C335A]/10 light:border-[#0C335A]/20 light:text-[#0C335A]">
          <Compass className="w-3.5 h-3.5" />
          <span>{t('404 · Page Not Found', '৪০৪ · পেজ পাওয়া যায়নি')}</span>
        </div>

        <div className="space-y-3">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#f8fafc] light:text-[#07192D] [text-wrap:balance]">
            {t('We could not find that page.', 'এই পেজটি খুঁজে পাওয়া যায়নি।')}
          </h1>
          <p className="text-sm sm:text-base text-[#94a3b8] light:text-slate-600 leading-relaxed">
            {t(
              'The link may have moved or is no longer active. Return to the UWebBox homepage or open your SaaS portal directly.',
              'লিংকটি পরিবর্তন হয়েছে বা বর্তমানে সক্রিয় নেই। নিচের অপশন থেকে UWebBox হোমপেজ বা সরাসরি SaaS পোর্টালে ফিরে যান।'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="uwb-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl light:rounded-lg text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('Return Home', 'হোমপেজে ফিরুন')}</span>
          </Link>
          <a
            href="https://app.uwebbox.com"
            className="uwb-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl light:rounded-lg text-sm"
          >
            <span>{t('Open SaaS Portal', 'SaaS পোর্টাল খুলুন')}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <Link
            href="/services"
            className="uwb-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl light:rounded-lg text-sm"
          >
            <span>{t('Services', 'সার্ভিসসমূহ')}</span>
          </Link>
          <Link
            href="/contact"
            className="uwb-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl light:rounded-lg text-sm"
          >
            <span>{t('Contact', 'যোগাযোগ')}</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
