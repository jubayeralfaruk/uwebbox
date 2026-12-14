'use client';

import { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { PORTAL_URL, usePortalSession } from '@/lib/client-session';
import { useLanguage } from '@/lib/i18n';

export default function MobilePortalQuickBar() {
  const loggedIn = usePortalSession();
  const { t } = useLanguage();
  const [dismissed, setDismissed] = useState(false);

  if (!loggedIn || dismissed) {
    return null;
  }

  return (
    <div className="md:hidden fixed bottom-3 inset-x-3 z-40">
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#38bdf8]/40 bg-[#0b1326]/95 backdrop-blur-xl text-[#f8fafc] light:bg-[#0C335A] light:border-[#195996] light:text-white px-3.5 py-2.5 shadow-2xl">
        <a
          href={PORTAL_URL}
          className="flex-1 flex items-center justify-between gap-2 text-xs font-semibold min-w-0"
        >
          <span className="truncate">
            {t(
              "You're logged in • Go to Your Dashboard",
              'আপনি লগইন অবস্থায় আছেন • ড্যাশবোর্ডে যান'
            )}
          </span>
          <ArrowRight className="w-4 h-4 shrink-0 text-[#38bdf8] light:text-sky-300" />
        </a>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss quick bar"
          className="w-7 h-7 rounded-lg inline-flex items-center justify-center text-[#94a3b8] hover:text-white hover:bg-white/10 shrink-0 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
