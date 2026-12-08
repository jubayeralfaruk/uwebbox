'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, CalendarCheck, CheckCircle2, MailCheck, Sparkles, UserPlus, X } from 'lucide-react';
import { trackPixelEvent } from '@/components/MetaPixel';
import {
  FREE_TRIAL_DELIVERY_NOTICE,
  UWEBBOX_TRIAL_SERVICE_OPTIONS,
} from '@/lib/trial-options';

interface FreeTrialBannerProps {
  id?: string;
  defaultService?: string;
  title?: string;
  subtitle?: string;
  buttonLabel?: string;
}

export default function FreeTrialBanner({
  id = 'book-demo',
  defaultService = 'UWebBox Website & Software Ecosystem (Includes Cart, Payments, Pixel & CAPI)',
  title = 'Ready to launch? Start your 7-day free trial today.',
  subtitle = 'Submit the quick trial form and receive your 7-day free trial access directly via email and Phone / WhatsApp—pay afterwards only to continue.',
  buttonLabel = 'Start 7-Day Free Trial',
}: FreeTrialBannerProps) {
  const matchedDefault =
    UWEBBOX_TRIAL_SERVICE_OPTIONS.find((opt) =>
      opt.toLowerCase().includes(defaultService.toLowerCase())
    ) || defaultService;

  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyOrWebsite, setCompanyOrWebsite] = useState('');
  const [selectedService, setSelectedService] = useState(matchedDefault);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [invitedUser, setInvitedUser] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    function onHashTriggerClick(e: MouseEvent) {
      const target = (e.target as HTMLElement | null)?.closest('a');
      if (!target) return;
      const href = target.getAttribute('href');
      if (href === `#${id}`) {
        e.preventDefault();
        setError(null);
        setSuccess(null);
        setOpen(true);
      }
    }
    document.addEventListener('click', onHashTriggerClick);
    return () => document.removeEventListener('click', onHashTriggerClick);
  }, [id]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const [dynamicOptions, setDynamicOptions] = useState<string[]>([]);

  useEffect(() => {
    if (!open || dynamicOptions.length > 0) return;
    let active = true;
    fetch('/api/cms')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.cms) return;
        const titles: string[] = [
          ...(data.cms.products || []).map((p: { name: string }) => p.name),
          ...(data.cms.coreServices || []).map((s: { title: string }) => s.title),
        ];
        setDynamicOptions(titles);
      })
      .catch(() => {
        // fallback to default options
      });
    return () => {
      active = false;
    };
  }, [open, dynamicOptions.length]);

  const serviceOptions = Array.from(
    new Set([matchedDefault, ...UWEBBOX_TRIAL_SERVICE_OPTIONS, ...dynamicOptions])
  );

  async function handleTrialSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.trim().length < 7) {
      setError('Please enter a valid Phone or WhatsApp number.');
      return;
    }

    setLoading(true);
    try {
      const messageBody =
        notes.trim().length >= 10
          ? notes.trim()
          : `7-day free trial request for ${selectedService}.${
              companyOrWebsite.trim()
                ? ` Company/Website: ${companyOrWebsite.trim()}.`
                : ''
            } ${notes.trim()}`.trim();

      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          company: companyOrWebsite.trim(),
          serviceInterest: `Start 7-Day Free Trial — ${selectedService}`,
          message:
            messageBody.length >= 10
              ? messageBody
              : `7-day free trial activation request for ${selectedService}.`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit your trial request.');
        return;
      }

      trackPixelEvent('Lead', {
        content_name: selectedService,
        content_category: 'Start 7-Day Free Trial',
      });
      trackPixelEvent('StartTrial', {
        content_name: selectedService,
      });

      const submittedName = name.trim();
      const submittedEmail = email.trim();
      setInvitedUser({ name: submittedName, email: submittedEmail });
      setSuccess(
        `Thank you, ${submittedName}! Your 7-day free trial request for "${selectedService}" has been received. We will send your free trial access details to ${submittedEmail} and your Phone / WhatsApp (${phone.trim()}) shortly.`
      );
      setName('');
      setEmail('');
      setPhone('');
      setCompanyOrWebsite('');
      setNotes('');
    } catch {
      setError('Network error while sending request. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id={id}
      className="py-14 lg:py-16 bg-[#070b14]/50 border-t border-slate-400/15 light:bg-white light:border-slate-200"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="uwb-surface rounded-2xl p-7 sm:p-9 light:!bg-[#0C335A] light:!text-white light:!border-[#195996] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38bdf8] light:text-sky-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>7-Day Free Trial · Sent via Email &amp; WhatsApp</span>
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#f8fafc] light:text-white [text-wrap:balance]">
              {title}
            </h2>
            <p className="text-sm text-[#94a3b8] light:text-slate-200 leading-relaxed">
              {subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setSuccess(null);
                setOpen(true);
              }}
              className="uwb-btn-primary inline-flex items-center gap-2 h-12 px-6 rounded-xl light:rounded-lg light:!bg-white light:hover:!bg-sky-50 light:!text-[#0C335A] text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{buttonLabel}</span>
            </button>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center h-12 px-5 rounded-xl light:rounded-lg border border-slate-400/25 light:border-white/30 text-sm font-semibold text-[#f8fafc] light:text-white hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              Contact Desk
            </Link>
          </div>
        </div>
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="trial-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="w-full max-w-lg my-auto rounded-2xl bg-[#0f172a] border border-slate-400/25 text-[#f8fafc] light:bg-white light:border-slate-200 light:text-[#07192D] p-6 sm:p-7 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  Start Your 7-Day Free Trial
                </p>
                <h3
                  id="trial-modal-title"
                  className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]"
                >
                  Request Free Trial Access
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setOpen(false)}
                className="p-1.5 rounded-lg text-[#94a3b8] hover:text-[#f8fafc] light:text-slate-500 light:hover:text-[#07192D] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#38bdf8]/10 border border-[#38bdf8]/25 text-xs text-[#cbd5e1] light:bg-sky-50 light:border-sky-200 light:text-[#07192D]">
              <MailCheck className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
              <span>{FREE_TRIAL_DELIVERY_NOTICE}</span>
            </div>

            {success ? (
              <div className="space-y-4 pt-1">
                <div className="flex items-start gap-2.5 p-4 rounded-xl border border-emerald-400/30 bg-emerald-500/10 text-sm text-[#34d399] light:border-emerald-300 light:bg-emerald-50 light:text-emerald-900">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{success}</span>
                </div>

                <div className="p-4 rounded-xl border border-slate-400/20 bg-slate-900/60 light:border-slate-200 light:bg-slate-50 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                    <UserPlus className="w-4 h-4" />
                    <span>Client Workspace Invitation</span>
                  </div>
                  <p className="text-xs text-[#cbd5e1] light:text-slate-600 leading-relaxed">
                    Create your UWebBox client account now so your workspace is ready as soon as your 7-day trial access is activated.
                  </p>
                  <Link
                    href={`/portal?mode=register&name=${encodeURIComponent(
                      invitedUser?.name || ''
                    )}&email=${encodeURIComponent(invitedUser?.email || '')}`}
                    onClick={() => setOpen(false)}
                    className="w-full h-11 rounded-xl light:rounded-lg uwb-btn-primary inline-flex items-center justify-center gap-2 text-sm font-semibold"
                  >
                    <span>Create Client Account Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="w-full h-10 rounded-xl light:rounded-lg uwb-btn-secondary text-xs font-semibold cursor-pointer"
                >
                  Close Window
                </button>
              </div>
            ) : (
              <form onSubmit={handleTrialSubmit} noValidate className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="trial-name"
                      className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1"
                    >
                      Full Name
                    </label>
                    <input
                      id="trial-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full h-11 px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="trial-email"
                      className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1"
                    >
                      Work Email
                    </label>
                    <input
                      id="trial-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full h-11 px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="trial-phone"
                      className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1"
                    >
                      Phone / WhatsApp Number
                    </label>
                    <input
                      id="trial-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+880 17XX-XXXXXX"
                      className="w-full h-11 px-3.5 rounded-xl light:rounded-lg uwb-input text-sm font-mono"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="trial-company"
                      className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1"
                    >
                      Company or Website (Optional)
                    </label>
                    <input
                      id="trial-company"
                      type="text"
                      value={companyOrWebsite}
                      onChange={(e) => setCompanyOrWebsite(e.target.value)}
                      placeholder="Company name or website link"
                      className="w-full h-11 px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="trial-service"
                    className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1"
                  >
                    Select Software or Service
                  </label>
                  <select
                    id="trial-service"
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
                  >
                    {serviceOptions.map((option) => (
                      <option
                        key={option}
                        value={option}
                        className="bg-[#0f172a] text-[#f8fafc] light:bg-white light:text-[#07192D]"
                      >
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="trial-notes"
                    className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1"
                  >
                    Anything You Want Us to Know? (Optional)
                  </label>
                  <textarea
                    id="trial-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share your page link, goals, or questions (English or Bangla)..."
                    className="w-full p-3 rounded-xl light:rounded-lg uwb-input text-sm"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-[#f87171] light:text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-xl light:rounded-lg uwb-btn-primary text-sm font-semibold cursor-pointer disabled:opacity-60"
                >
                  {loading ? 'Submitting...' : 'Send My 7-Day Free Trial Access'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
