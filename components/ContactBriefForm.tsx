'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, CalendarCheck, CheckCircle2, Mail, MailCheck, MapPin, Phone, Sparkles, UserPlus, X } from 'lucide-react';
import type { UWebBoxService } from '@/lib/catalog-seed';
import type { SiteSettings } from '@/lib/site-settings';
import { trackPixelEvent } from '@/components/MetaPixel';
import {
  FREE_TRIAL_DELIVERY_NOTICE,
  UWEBBOX_TRIAL_SERVICE_OPTIONS,
} from '@/lib/trial-options';

interface ContactBriefFormProps {
  services: UWebBoxService[];
  settings: SiteSettings;
  defaultService?: string;
  heading?: string;
  subheading?: string;
  additionalPhones?: string[];
  dynamicOptions?: string[];
}

export default function ContactBriefForm({
  services,
  settings,
  defaultService,
  heading = 'Start your 7-day free trial or book a consultation.',
  subheading = 'Get started right away with a 7-day free trial of our software ecosystem or automation modules—continue on a paid plan after 7 days only when you are satisfied.',
  additionalPhones = [],
  dynamicOptions = [],
}: ContactBriefFormProps) {
  const [requestType, setRequestType] = useState<'Start 7-Day Free Trial' | 'Book Consultation / Serial' | 'Custom Package Quote'>('Start 7-Day Free Trial');
  const [inqName, setInqName] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqPhone, setInqPhone] = useState('');
  const [inqCompany, setInqCompany] = useState('');
  const [inqService, setInqService] = useState(
    defaultService || UWEBBOX_TRIAL_SERVICE_OPTIONS[0]
  );
  const [inqMessage, setInqMessage] = useState('');
  const [inqLoading, setInqLoading] = useState(false);
  const [inqError, setInqError] = useState<string | null>(null);
  const [inqSuccess, setInqSuccess] = useState<string | null>(null);
  const [inviteModal, setInviteModal] = useState<{ name: string; email: string } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setInqError(null);
    setInqSuccess(null);

    if (inqName.trim().length < 2) {
      setInqError('Please enter your full name.');
      return;
    }
    if (!inqEmail.includes('@')) {
      setInqError('Please enter a valid email address.');
      return;
    }
    if (inqPhone.trim().length < 7) {
      setInqError('Please enter a valid phone or WhatsApp number.');
      return;
    }
    if (inqMessage.trim().length < 10) {
      setInqError('Please include a brief description of your project.');
      return;
    }

    setInqLoading(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: inqName.trim(),
          email: inqEmail.trim(),
          phone: inqPhone.trim(),
          company: inqCompany.trim(),
          serviceInterest: `${requestType} — ${inqService}`,
          message: inqMessage.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setInqError(data.error || 'Could not submit inquiry.');
        return;
      }
      trackPixelEvent('Lead', {
        content_name: inqService,
        content_category: requestType,
      });
      if (requestType === 'Start 7-Day Free Trial') {
        trackPixelEvent('StartTrial', {
          content_name: inqService,
        });
      } else if (requestType === 'Book Consultation / Serial') {
        trackPixelEvent('Schedule', {
          content_name: inqService,
        });
      }
      const submittedName = inqName.trim();
      const submittedEmail = inqEmail.trim();
      setInqSuccess(
        `Thank you, ${submittedName}! Your "${requestType}" request for "${inqService}" has been received. Our team will send your 7-day free trial or consultation details directly to ${submittedEmail} and your Phone / WhatsApp (${inqPhone.trim()}).`
      );
      setInviteModal({ name: submittedName, email: submittedEmail });
      setInqName('');
      setInqEmail('');
      setInqPhone('');
      setInqCompany('');
      setInqMessage('');
    } catch {
      setInqError('Network error while sending your project brief.');
    } finally {
      setInqLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
      <div className="lg:col-span-5 space-y-6">
        <div className="space-y-3">
          <p className="text-xs font-semibold tracking-wide text-[#38bdf8] light:text-[#0C335A]">
            7-Day Free Trial · Consultation · Package Desk
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#f8fafc] light:text-[#07192D] [text-wrap:balance]">
            {heading}
          </h2>
          <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">{subheading}</p>
        </div>

        <div className="space-y-3 pt-5 border-t border-slate-400/15 light:border-slate-200 text-sm text-[#cbd5e1] light:text-slate-700">
          <div className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0" />
            <a
              href={`mailto:${settings.supportEmail}`}
              className="hover:text-[#38bdf8] light:hover:text-[#0C335A] transition-colors font-medium text-[#f8fafc] light:text-[#07192D]"
            >
              {settings.supportEmail}
            </a>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-[#94a3b8] light:text-slate-400 shrink-0" />
            <a
              href={`mailto:${settings.secondaryEmail}`}
              className="hover:text-[#38bdf8] light:hover:text-[#0C335A] transition-colors text-[#94a3b8] light:text-slate-600"
            >
              {settings.secondaryEmail}
            </a>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0" />
            <span>{settings.phoneDisplay}</span>
          </div>
          {additionalPhones.map((ph) => (
            <div key={ph} className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0" />
              <span>{ph}</span>
            </div>
          ))}
          <div className="flex items-center gap-3">
            <MapPin className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0" />
            <span>{settings.locationLine}</span>
          </div>
          <div className="flex items-center gap-3">
            <CalendarCheck className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0" />
            <span>7-day free trial activation — switch to a paid package after 7 days</span>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="lg:col-span-7 uwb-surface rounded-[20px] light:rounded-2xl p-6 sm:p-8 space-y-5"
      >
        <div className="space-y-2">
          <span className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700">
            Select Request Type
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {(
              [
                'Start 7-Day Free Trial',
                'Book Consultation / Serial',
                'Custom Package Quote',
              ] as const
            ).map((mode) => {
              const active = requestType === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setRequestType(mode)}
                  className={`px-3 py-2.5 rounded-xl light:rounded-lg text-xs font-semibold border transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                    active
                      ? 'bg-[#38bdf8]/15 border-[#38bdf8]/50 text-[#f8fafc] light:bg-[#0C335A] light:border-[#0C335A] light:text-white'
                      : 'border-slate-400/20 text-[#94a3b8] hover:text-[#f8fafc] light:border-slate-200 light:bg-slate-50 light:text-slate-700 light:hover:bg-slate-100 light:hover:text-[#0C335A]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{mode}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#38bdf8]/10 border border-[#38bdf8]/25 text-xs text-[#cbd5e1] light:bg-sky-50 light:border-sky-200 light:text-[#07192D]">
          <MailCheck className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
          <span>{FREE_TRIAL_DELIVERY_NOTICE}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="contact-name"
              className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
            >
              Full Name
            </label>
            <input
              id="contact-name"
              type="text"
              required
              value={inqName}
              onChange={(e) => setInqName(e.target.value)}
              placeholder="Your name"
              className="w-full h-12 light:h-11 px-4 light:px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="contact-email"
              className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
            >
              Work Email
            </label>
            <input
              id="contact-email"
              type="email"
              required
              value={inqEmail}
              onChange={(e) => setInqEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full h-12 light:h-11 px-4 light:px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
            />
          </div>
        </div>

        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#38bdf8]/10 border border-[#38bdf8]/25 text-xs text-[#cbd5e1] light:bg-sky-50 light:border-sky-200 light:text-[#07192D]">
          <MailCheck className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
          <span>{FREE_TRIAL_DELIVERY_NOTICE}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="contact-phone"
              className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
            >
              Phone / WhatsApp
            </label>
            <input
              id="contact-phone"
              type="tel"
              required
              value={inqPhone}
              onChange={(e) => setInqPhone(e.target.value)}
              placeholder="+880 17XX-XXXXXX"
              className="w-full h-12 light:h-11 px-4 light:px-3.5 rounded-xl light:rounded-lg uwb-input text-sm font-mono tabular-nums"
            />
          </div>
          <div>
            <label
              htmlFor="contact-company"
              className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
            >
              Organization or Website (Optional)
            </label>
            <input
              id="contact-company"
              type="text"
              value={inqCompany}
              onChange={(e) => setInqCompany(e.target.value)}
              placeholder="Company name or website link"
              className="w-full h-12 light:h-11 px-4 light:px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-service"
            className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
          >
            Software or Service You Need
          </label>
          <select
            id="contact-service"
            value={inqService}
            onChange={(e) => setInqService(e.target.value)}
            className="w-full h-12 light:h-11 px-4 light:px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
          >
            {Array.from(
              new Set([
                ...UWEBBOX_TRIAL_SERVICE_OPTIONS,
                ...dynamicOptions,
                ...services.map((srv) => srv.title),
              ])
            ).map((optTitle) => (
              <option
                key={optTitle}
                value={optTitle}
                className="bg-[#0f172a] text-[#f8fafc] light:bg-white light:text-[#07192D]"
              >
                {optTitle}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="contact-message"
            className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
          >
            Project or Inquiry Details
          </label>
          <textarea
            id="contact-message"
            rows={4}
            required
            value={inqMessage}
            onChange={(e) => setInqMessage(e.target.value)}
            placeholder="Describe what you are planning to build, automate, or integrate (English or Bangla)..."
            className="w-full p-4 light:p-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
          />
        </div>

        {inqError && (
          <p role="alert" className="text-sm text-[#f87171] light:text-red-700 font-medium">
            {inqError}
          </p>
        )}

        {inqSuccess && (
          <div
            role="status"
            className="flex items-start gap-2.5 p-4 rounded-xl border border-emerald-400/30 bg-emerald-500/10 text-sm text-[#34d399] light:border-emerald-300 light:bg-emerald-50 light:text-emerald-900"
          >
            <CheckCircle2 className="w-5 h-5 text-[#34d399] light:text-emerald-700 shrink-0 mt-0.5" />
            <span>{inqSuccess}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={inqLoading}
          className="inline-flex items-center justify-center gap-2 h-12 light:h-11 px-6 rounded-xl light:rounded-lg uwb-btn-primary text-sm whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          {inqLoading ? 'Submitting...' : requestType}
        </button>
      </form>

      {inviteModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-invite-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInviteModal(null);
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-[#0f172a] border border-slate-400/25 text-[#f8fafc] light:bg-white light:border-slate-200 light:text-[#07192D] p-6 sm:p-7 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-emerald-400 light:text-emerald-700">
                  Request Confirmed
                </p>
                <h3
                  id="contact-invite-title"
                  className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]"
                >
                  Create Your UWebBox Account
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close invitation popup"
                onClick={() => setInviteModal(null)}
                className="p-1.5 rounded-lg text-[#94a3b8] hover:text-[#f8fafc] light:text-slate-500 light:hover:text-[#07192D] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 text-xs text-[#34d399] light:border-emerald-300 light:bg-emerald-50 light:text-emerald-900">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{inqSuccess}</span>
            </div>

            <div className="p-4 rounded-xl border border-slate-400/20 bg-slate-900/60 light:border-slate-200 light:bg-slate-50 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                <UserPlus className="w-4 h-4" />
                <span>Account Invitation</span>
              </div>
              <p className="text-xs text-[#cbd5e1] light:text-slate-600 leading-relaxed">
                You are invited to set up your client portal account right now so your workspace is ready when your 7-day trial access arrives.
              </p>
              <Link
                href={`/portal?mode=register&name=${encodeURIComponent(
                  inviteModal.name
                )}&email=${encodeURIComponent(inviteModal.email)}`}
                className="w-full h-11 rounded-xl light:rounded-lg uwb-btn-primary inline-flex items-center justify-center gap-2 text-sm font-semibold"
              >
                <span>Create Client Account Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setInviteModal(null)}
              className="w-full h-10 rounded-xl light:rounded-lg uwb-btn-secondary text-xs font-semibold cursor-pointer"
            >
              Do This Later
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
