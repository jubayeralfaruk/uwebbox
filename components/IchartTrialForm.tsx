'use client';

import { useState, type FormEvent } from 'react';
import { MonitorPlay } from 'lucide-react';
import { useLanguage } from '@/lib/i18n';
import LeadConfirmationModal from './LeadConfirmationModal';

export default function IchartTrialForm() {
  const { t } = useLanguage();
  const [clinicName, setClinicName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [cityCountry, setCityCountry] = useState('');
  const [trialDuration, setTrialDuration] = useState<'7 Days' | '1 Month'>('7 Days');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/leads/ichart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clinicName,
          contactName,
          phone,
          email,
          cityCountry,
          trialDuration,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || t('Could not submit request.', 'অনুরোধ পাঠানো যায়নি।'));
        return;
      }

      setClinicName('');
      setContactName('');
      setPhone('');
      setEmail('');
      setCityCountry('');
      setTrialDuration('7 Days');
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
            {t('Android TV & Clinic Setup', 'অ্যান্ড্রয়েড টিভি ও ক্লিনিক সেটআপ')}
          </p>
          <h2 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D]">
            {t('iChart Trial / Demo Request', 'iChart ট্রায়াল / ডেমো অনুরোধ')}
          </h2>
          <p className="text-sm text-[#94a3b8] light:text-slate-600">
            {t(
              'Request an Android TV APK & activation code for your clinic—no password or account setup required.',
              'আপনার ক্লিনিকের জন্য অ্যান্ড্রয়েড টিভি APK ও অ্যাক্টিভেশন কোড নিন—কোনো পাসওয়ার্ড বা অ্যাকাউন্টের প্রয়োজন নেই।'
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
              htmlFor="ichart-clinic"
              className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
            >
              {t('Clinic / Hospital Name', 'ক্লিনিক / হাসপাতালের নাম')} *
            </label>
            <input
              id="ichart-clinic"
              type="text"
              required
              value={clinicName}
              onChange={(e) => setClinicName(e.target.value)}
              placeholder={t('e.g. Dhaka Vision Care', 'যেমন: ঢাকা ভিশন কেয়ার')}
              className="w-full h-11 px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="ichart-contact"
              className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
            >
              {t('Contact Name', 'যোগাযোগকারীর নাম')} *
            </label>
            <input
              id="ichart-contact"
              type="text"
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder={t('Dr. / Manager Name', 'ডাক্তার বা ম্যানেজারের নাম')}
              className="w-full h-11 px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="ichart-phone"
              className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
            >
              {t('Phone / WhatsApp', 'ফোন / হোয়াটসঅ্যাপ')} *
            </label>
            <input
              id="ichart-phone"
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
              htmlFor="ichart-email"
              className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
            >
              {t('Email Address', 'ইমেইল')} *
            </label>
            <input
              id="ichart-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="clinic@example.com"
              className="w-full h-11 px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="ichart-city"
              className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
            >
              {t('City / Country', 'শহর / দেশ')} *
            </label>
            <input
              id="ichart-city"
              type="text"
              required
              value={cityCountry}
              onChange={(e) => setCityCountry(e.target.value)}
              placeholder={t('Dhaka, Bangladesh', 'ঢাকা, বাংলাদেশ')}
              className="w-full h-11 px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5">
              {t('Trial Duration', 'ট্রায়ালের সময়সীমা')} *
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(['7 Days', '1 Month'] as const).map((dur) => {
                const active = trialDuration === dur;
                return (
                  <button
                    key={dur}
                    type="button"
                    onClick={() => setTrialDuration(dur)}
                    className={`h-11 rounded-xl light:rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#38bdf8]/15 border-[#38bdf8]/60 text-[#f8fafc] light:bg-[#0C335A] light:border-[#0C335A] light:text-white'
                        : 'border-slate-400/20 text-[#94a3b8] hover:text-[#f8fafc] light:border-slate-300 light:text-slate-700'
                    }`}
                  >
                    {dur === '7 Days'
                      ? t('7 Days', '৭ দিন')
                      : t('1 Month', '১ মাস')}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-xl light:rounded-lg uwb-btn-primary text-sm font-semibold cursor-pointer disabled:opacity-60"
        >
          <MonitorPlay className="w-4 h-4" />
          <span>
            {loading
              ? t('Submitting...', 'পাঠানো হচ্ছে...')
              : t('Request iChart Trial', 'iChart ট্রায়াল অনুরোধ করুন')}
          </span>
        </button>
      </form>

      <LeadConfirmationModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
