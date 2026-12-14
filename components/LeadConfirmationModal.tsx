'use client';

import { CheckCircle2, X } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';

interface LeadConfirmationModalProps {
  open: boolean;
  onClose: () => void;
  titleEn?: string;
  titleBn?: string;
  messageEn?: string;
  messageBn?: string;
}

export default function LeadConfirmationModal({
  open,
  onClose,
  titleEn = 'Request Received',
  titleBn = 'অনুরোধ গৃহীত হয়েছে',
  messageEn = 'Your request has been received! We will contact you shortly via Email or WhatsApp.',
  messageBn = 'আপনার অনুরোধটি সফলভাবে গৃহীত হয়েছে! আমরা শীঘ্রই ইমেইল বা হোয়াটসঅ্যাপের মাধ্যমে আপনার সাথে যোগাযোগ করব।',
}: LeadConfirmationModalProps) {
  const { t } = useLanguage();

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lead-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-slate-400/20 bg-[#0d1424] text-[#f8fafc] light:bg-white light:text-[#07192D] light:border-slate-200 p-6 sm:p-7 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close confirmation dialog"
          className="absolute top-4 right-4 w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#94a3b8] hover:text-[#f8fafc] hover:bg-slate-800/60 light:text-slate-500 light:hover:text-[#07192D] light:hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 light:bg-emerald-50 light:text-emerald-600 light:border-emerald-200">
          <CheckCircle2 className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <h3
            id="lead-confirm-title"
            className="font-display text-xl font-bold tracking-tight"
          >
            {t(titleEn, titleBn)}
          </h3>
          <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
            {t(messageEn, messageBn)}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full h-11 rounded-xl uwb-btn-primary text-sm font-semibold cursor-pointer"
        >
          {t('Done', 'ঠিক আছে')}
        </button>
      </div>
    </div>
  );
}
