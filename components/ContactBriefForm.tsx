'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, Lock, Mail, MapPin, Phone } from 'lucide-react';
import type { UWebBoxService } from '@/lib/catalog-seed';
import type { SiteSettings } from '@/lib/site-settings';

interface ContactBriefFormProps {
  services: UWebBoxService[];
  settings: SiteSettings;
  defaultService?: string;
  heading?: string;
  subheading?: string;
}

export default function ContactBriefForm({
  services,
  settings,
  defaultService,
  heading = 'Discuss your software, automation, or product requirements.',
  subheading = 'Share your technical goals, timeline, or integration questions. Our engineering desk reviews every brief directly and responds with a structured next step.',
}: ContactBriefFormProps) {
  const [inqName, setInqName] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqPhone, setInqPhone] = useState('');
  const [inqCompany, setInqCompany] = useState('');
  const [inqService, setInqService] = useState(
    defaultService ||
      services[0]?.title ||
      'Software & Web Engineering'
  );
  const [inqMessage, setInqMessage] = useState('');
  const [inqLoading, setInqLoading] = useState(false);
  const [inqError, setInqError] = useState<string | null>(null);
  const [inqSuccess, setInqSuccess] = useState<string | null>(null);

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
          serviceInterest: inqService,
          message: inqMessage.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setInqError(data.error || 'Could not submit inquiry.');
        return;
      }
      setInqSuccess(
        `Thank you, ${inqName.trim()}. Your project brief for "${inqService}" has been recorded securely.`
      );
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
            Engineering Inquiry Desk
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
          <div className="flex items-center gap-3">
            <MapPin className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0" />
            <span>{settings.locationLine}</span>
          </div>
          <div className="flex items-center gap-3">
            <Lock className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0" />
            <span>Server-validated intake with rate-limiting protection</span>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="lg:col-span-7 uwb-surface rounded-[20px] light:rounded-2xl p-6 sm:p-8 space-y-5"
      >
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
              Organization (optional)
            </label>
            <input
              id="contact-company"
              type="text"
              value={inqCompany}
              onChange={(e) => setInqCompany(e.target.value)}
              placeholder="Company or team name"
              className="w-full h-12 light:h-11 px-4 light:px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="contact-service"
            className="block text-xs font-medium text-[#cbd5e1] light:text-slate-700 mb-1.5"
          >
            Division, Service, or Product Area
          </label>
          <select
            id="contact-service"
            value={inqService}
            onChange={(e) => setInqService(e.target.value)}
            className="w-full h-12 light:h-11 px-4 light:px-3.5 rounded-xl light:rounded-lg uwb-input text-sm"
          >
            <option value="AI & Business Automation" className="bg-[#0f172a] text-[#f8fafc] light:bg-white light:text-[#07192D]">
              AI & Business Automation
            </option>
            <option value="Software & Web Engineering" className="bg-[#0f172a] text-[#f8fafc] light:bg-white light:text-[#07192D]">
              Software & Web Engineering
            </option>
            <option value="Commerce Intelligence" className="bg-[#0f172a] text-[#f8fafc] light:bg-white light:text-[#07192D]">
              Commerce Intelligence
            </option>
            <option value="Digital Products" className="bg-[#0f172a] text-[#f8fafc] light:bg-white light:text-[#07192D]">
              Digital Products
            </option>
            <option value="Developer Resources & Open Source" className="bg-[#0f172a] text-[#f8fafc] light:bg-white light:text-[#07192D]">
              Developer Resources & Open Source
            </option>
            {services.map((srv) => (
              <option key={srv.id} value={srv.title} className="bg-[#0f172a] text-[#f8fafc] light:bg-white light:text-[#07192D]">
                {srv.title}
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
          {inqLoading ? 'Submitting...' : 'Submit Technical Brief'}
        </button>
      </form>
    </div>
  );
}
