import type { Metadata } from 'next';
import { getSiteSettings } from '@/lib/server/mongodb';
import { buildPageMetadata, formatDisplayBrandName } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/privacy',
  title: 'Privacy Policy',
  description:
    'Privacy Policy for UWebBox — how inquiries, client portal accounts, and interactive software tools handle user information.',
});

export default async function PrivacyPolicyPage() {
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
              Privacy Policy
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
                1. Information Submitted Voluntarily
              </h2>
              <p>
                When you book a demo, consultation, or project quote through our forms, UWebBox records your name, email address, phone/WhatsApp number, optional organization name, selected service, and message solely so our team can respond and schedule your request.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                2. Meta Messenger, Instagram &amp; WhatsApp Business API Processing
              </h2>
              <p>
                UWebBox Commerce AI (operated via app.uwebbox.com) connects to authorized merchant Facebook Pages, Instagram Business accounts, and WhatsApp Business API numbers solely to automate customer replies, comment moderation, order capture, and support workflows configured by the merchant. Page Access Tokens and API credentials are encrypted at rest using AES-256-GCM. We do not sell, rent, or transfer Meta platform user data to third-party data brokers or advertising networks.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                3. AI Inference Processing &amp; Data Retention
              </h2>
              <p>
                To generate automated sales and support replies on behalf of authorized merchants, incoming chat and comment text may be transmitted securely to the merchant&apos;s configured AI inference provider (such as Google Gemini, Groq, or OpenRouter) strictly for real-time response generation. Conversation context, product catalogs, and order records are retained only while the merchant workspace remains active and are permanently purged within 72 hours upon workspace deletion or verified user request.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                4. Courier Fraud Lookup &amp; Interactive Software
              </h2>
              <p>
                Merchant courier fraud lookup tools (such as Steadfast, Pathao, and RedX delivery risk checks) process recipient phone numbers exclusively on behalf of authorized merchants to prevent fraudulent Cash-on-Delivery (COD) returns. Interactive browser software such as the Smart Digital Eye Chart (iChart) runs directly in your browser or Android TV device without storing personal patient files on external servers.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                5. Advertising &amp; Conversion Measurement
              </h2>
              <p>
                Where configured, UWebBox uses standard page-view and inquiry conversion measurement (such as Meta Pixel) to measure advertising effectiveness and improve consultation booking flows.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                6. Privacy Inquiries &amp; Meta Data Deletion Instructions
              </h2>
              <p>
                Automated Meta App Data Deletion callbacks are processed at{' '}
                <code className="text-xs font-mono text-[#38bdf8] light:text-[#0C335A]">
                  https://api.uwebbox.com/api/webhooks/meta/data-deletion
                </code>{' '}
                and full step-by-step instructions are published at{' '}
                <a
                  href="/data-deletion"
                  className="text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] font-medium underline underline-offset-4 transition-colors"
                >
                  uwebbox.com/data-deletion
                </a>
                . Users may disconnect channels inside the portal, remove UWebBox permissions directly from Facebook Settings &rarr; Apps and Websites, or request full account and message deletion by emailing{' '}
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
