'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import Navbar from '@/components/Navbar';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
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
            <span>Temporary Application Error</span>
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#f8fafc] light:text-[#07192D] [text-wrap:balance]">
              Something interrupted this page.
            </h1>
            <p className="text-sm sm:text-base text-[#94a3b8] light:text-slate-600 leading-relaxed">
              An unexpected error prevented this view from loading cleanly. Try
              reloading the view or return to the UWebBox homepage.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => reset()}
              className="uwb-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl light:rounded-lg text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Try Again</span>
            </button>
            <Link
              href="/"
              className="uwb-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl light:rounded-lg text-sm"
            >
              <span>Return Home</span>
            </Link>
            <Link
              href="/contact"
              className="uwb-btn-secondary inline-flex items-center gap-2 px-4 py-2.5 rounded-xl light:rounded-lg text-sm"
            >
              <span>Contact Support</span>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
