'use client';

import { useState, type FormEvent } from 'react';
import { Send } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import LeadConfirmationModal from './LeadConfirmationModal';

export default function WebBuildRequestForm({
  defaultWebsiteType = 'Full E-Commerce Store',
}: {
  defaultWebsiteType?: 'Landing Page' | 'Full E-Commerce Store' | 'Custom Web App';
}) {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [websiteType, setWebsiteType] = useState<
    'Landing Page' | 'Full E-Commerce Store' | 'Custom Web App'
  >(defaultWebsiteType);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [brief, setBrief] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/leads/web-build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          businessName,
          websiteType,
          phone,
          email,
          brief,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t('Could not submit request.', 'অনুরোধ পাঠানো যায়নি।'));
        return;
      }

      setName('');
      setBusinessName('');
      setPhone('');
      setEmail('');
      setBrief('');
      setModalOpen(true);
    } catch {
      setError(t('Network error. Please try again.', 'নেটওয়ার্ক সমস্যা। আবার চেষ্টা করুন।'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="uwb-surface rounded-2xl p-6 sm:p-8 space-y-5"
      >
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
            {t('Direct Quick Quote', 'সরাসরি কোটেশন অনুরোধ')}
          </p>
          <h2 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D]">
            {t('Website Build Request Form', 'ওয়েবসাইট তৈরির অনুরোধ ফর্ম')}
          </h2>
          <p className="text-sm text-[#94a3b8] light:text-slate-600">
            {t(
              'Share your project requirements and our engineering team will send a tailored plan via Email or WhatsApp.',
              'আপনার প্রজেক্টের বিবরণ দিন—আমাদের টিম ইমেইল বা হোয়াটসঅ্যাপে বিস্তারিত পরিকল্পনা পাঠাবে।'
            )}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl border border-red-400/30 bg-red-500/10 text-xs text-red-300 light:border-red-300 light:bg-red-50 light:text-red-800">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="web-name"
              className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
            >
              {t('Your Name', 'আপনার নাম')} *
            </label>
            <input
              id="web-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('Full name', 'আপনার পূর্ণ নাম')}
              className="w-full h-11 px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="web-business"
              className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
            >
              {t('Business / Brand Name', 'ব্যবসা / ব্র্যান্ডের নাম')} *
            </label>
            <input
              id="web-business"
              type="text"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder={t('e.g. Urban Attire BD', 'যেমন: আরবান অ্যাটায়ার বিডি')}
              className="w-full h-11 px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
            />
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5">
            {t('Website Type', 'ওয়েবসাইটের ধরন')} *
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {(
              [
                { value: 'Landing Page', en: 'Landing Page', bn: 'ল্যান্ডিং পেজ' },
                { value: 'Full E-Commerce Store', en: 'Full E-Commerce Store', bn: 'ই-কমার্স স্টোর' },
                { value: 'Custom Web App', en: 'Custom Web App', bn: 'কাস্টম ওয়েব অ্যাপ' },
              ] as const
            ).map((opt) => {
              const active = websiteType === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setWebsiteType(opt.value)}
                  className={`h-11 px-3 rounded-xl light:rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#38bdf8]/15 border-[#38bdf8]/60 text-[#f8fafc] light:bg-[#0C335A] light:border-[#0C335A] light:text-white'
                      : 'border-slate-400/20 text-[#94a3b8] hover:text-[#f8fafc] light:border-slate-300 light:text-slate-700'
                  }`}
                >
                  {t(opt.en, opt.bn)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="web-phone"
              className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
            >
              {t('Phone / WhatsApp', 'ফোন / হোয়াটসঅ্যাপ')} *
            </label>
            <input
              id="web-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 1XXX-XXXXXX"
              className="w-full h-11 px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="web-email"
              className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
            >
              {t('Email Address', 'ইমেইল')} *
            </label>
            <input
              id="web-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@business.com"
              className="w-full h-11 px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="web-brief"
            className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
          >
            {t('Project Brief', 'প্রজেক্টের বিবরণ')} *
          </label>
          <textarea
            id="web-brief"
            required
            rows={4}
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            placeholder={t(
              'Tell us about your products, payment methods (bKash/Nagad/SSLCommerz/Stripe), courier integration, or reference sites...',
              'আপনার প্রোডাক্ট, পেমেন্ট মেথড (বিকাশ/নগদ/কার্ড), কুরিয়ার ইন্টিগ্রেশন বা পছন্দের ডিজাইন সম্পর্কে লিখুন...'
            )}
            className="w-full p-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl light:rounded-lg uwb-btn-primary text-sm font-semibold cursor-pointer disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
          <span>
            {loading
              ? t('Submitting...', 'পাঠানো হচ্ছে...')
              : t('Submit Website Request', 'অনুরোধ পাঠান')}
          </span>
        </button>
      </form>

      <LeadConfirmationModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
