import type { Metadata } from 'next';
import { getSiteSettings } from '@/lib/server/mongodb';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import DraftNotice from '@/components/DraftNotice';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/terms',
  title: 'Terms of Service',
  description:
    'Draft Terms of Service structure for UWebBox covering website usage, interactive demos, open-source software, and future commercial agreements.',
});

export default async function TermsOfServicePage() {
  const settings = await getSiteSettings();

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1 py-16 lg:py-20">
        <article className="max-w-[820px] mx-auto px-6 space-y-10">
          <header className="space-y-3 border-b border-slate-400/15 light:border-slate-200 pb-8">
            <p className="text-xs font-medium text-[#38bdf8] light:text-[#0C335A]">
              Legal Documentation · Draft Terms Structure
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#f8fafc] light:text-[#07192D]">
              Terms of Service
            </h1>
            <p className="text-sm text-[#94a3b8] light:text-slate-600">
              Applies to {settings.brandName} ({settings.legalBrandName}) ·
              Draft structure subject to legal review prior to commercial launch
            </p>
          </header>

          <DraftNotice
            label="Draft Legal Structure"
            title="For review prior to commercial service agreements"
            description="These draft terms describe the baseline rules for accessing the UWebBox website and interactive previews. Specific commercial software engineering contracts and licensing agreements will govern paid engagements separately."
          />

          <div className="uwb-surface rounded-2xl p-6 sm:p-8 space-y-8 text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                1. Informational & Preview Nature of the Website
              </h2>
              <p>
                Content across the UWebBox website—including service division
                descriptions, draft engagement models, and architecture
                outlines—is provided for general informational and technical
                scoping purposes and does not constitute a binding commercial
                quote or service-level agreement.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                2. Demonstration Tools & Clinical Screening Disclaimer
              </h2>
              <p>
                The Fraud Checker demonstration displays predefined fictional
                sample data only and must never be treated as live customer
                verification or credit/risk screening. The browser Clinical
                Digital Eye Chart is provided as an interactive vision-chart
                software interface and does not replace professional medical
                diagnosis by a qualified optometrist or ophthalmologist.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                3. Acceptable Use & Security Boundaries
              </h2>
              <p>
                Users agree not to attempt unauthorized access to private
                administrative endpoints, bypass API rate limits, inject
                malicious payloads, or misuse interactive demos.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                4. Intellectual Property & Open Source
              </h2>
              <p>
                UWebBox brand assets, original software architecture, and
                proprietary products remain the intellectual property of{' '}
                {settings.brandName} unless explicitly released under an open
                source license (such as community components of the UWebBox Open
                Source 3D Studio).
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                5. Contact
              </h2>
              <p>
                Questions regarding these draft terms may be sent to{' '}
                <a
                  href={`mailto:${settings.supportEmail}`}
                  className="text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] font-medium underline underline-offset-4 transition-colors"
                >
                  {settings.supportEmail}
                </a>
                .
              </p>
            </section>
          </div>
        </article>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
