import type { Metadata } from 'next';
import { getSiteSettings } from '@/lib/server/mongodb';
import { buildPageMetadata, formatDisplayBrandName } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/terms',
  title: 'Terms of Service',
  description:
    'Terms of Service governing use of the UWebBox website, interactive software demos, and service consultations.',
});

export default async function TermsOfServicePage() {
  const settings = await getSiteSettings();

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1 py-16 lg:py-20">
        <article className="max-w-[820px] mx-auto px-6 space-y-10">
          <header className="space-y-3 border-b border-slate-400/15 light:border-slate-200 pb-8">
            <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
              Legal Documentation
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#f8fafc] light:text-[#07192D]">
              Terms of Service
            </h1>
            <p className="text-sm text-[#94a3b8] light:text-slate-600">
              Applies to{' '}
              {formatDisplayBrandName(
                settings.brandName,
                settings.legalBrandName
              )}
            </p>
          </header>

          <div className="uwb-surface rounded-2xl p-6 sm:p-8 space-y-8 text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                1. Scope of Website &amp; Consultations
              </h2>
              <p>
                Service descriptions, interactive demos, and architecture overviews on the UWebBox website are provided to help prospective clients evaluate our solutions. Commercial software builds, API integrations, and subscriptions are governed by mutual written project agreements.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                2. Commerce AI, Meta APIs, Courier Fraud Lookup &amp; iChart Notice
              </h2>
              <p>
                UWebBox Commerce AI integrates with Messenger, Instagram, WhatsApp Business APIs, and courier fraud lookup services exclusively under each merchant&apos;s authorized credentials and Meta Platform Terms. Data deletion requests are processed via{' '}
                <code className="text-xs font-mono text-[#38bdf8] light:text-[#0C335A]">
                  https://api.uwebbox.com/api/webhooks/meta/data-deletion
                </code>
                . The Smart Digital Eye Chart (iChart) is a visual-acuity chart interface and does not replace professional medical diagnosis by a qualified optometrist or ophthalmologist.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                3. Acceptable Use &amp; Security
              </h2>
              <p>
                Users agree not to attempt unauthorized access to private administrative endpoints, bypass API rate limits, inject malicious payloads, or misuse interactive software previews.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                4. Subscriptions, Cancellation &amp; Refund Policy
              </h2>
              <p>
                SaaS subscriptions and wallet top-ups billed via bKash, Nagad, or authorized payment gateways may be cancelled prior to the next monthly billing cycle directly from your billing settings or by contacting support. Refunds are issued within 7 business days for duplicate charges or verified service non-provisioning reported to{' '}
                <a
                  href={`mailto:${settings.supportEmail}`}
                  className="text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] font-medium underline underline-offset-4 transition-colors"
                >
                  {settings.supportEmail}
                </a>{' '}
                within 7 days of transaction. Consumed AI message credits and completed custom web builds are non-refundable once delivered.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                5. Intellectual Property
              </h2>
              <p>
                UWebBox brand assets, original software architecture, and proprietary products remain the intellectual property of {settings.brandName} unless explicitly delivered under a client ownership contract or open-source license.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                6. Contact
              </h2>
              <p>
                Questions regarding these terms may be sent to{' '}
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
