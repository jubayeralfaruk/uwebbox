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
                2. Client Portal Accounts
              </h2>
              <p>
                If you create a client account in the Client Portal, passwords are encrypted on the server using bcrypt prior to storage, and session tokens are verified server-side.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                3. Interactive Browser Software
              </h2>
              <p>
                Interactive browser software such as the Clinical Digital Eye Chart and 3D Animation Studio run directly in your browser without storing personal patient or scene files on external servers.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                4. Advertising &amp; Conversion Measurement
              </h2>
              <p>
                Where configured, UWebBox uses standard page-view and inquiry conversion measurement (such as Meta Pixel) to measure advertising effectiveness and improve consultation booking flows.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                5. Privacy Inquiries &amp; Data Removal Requests
              </h2>
              <p>
                To request correction or deletion of an inquiry or client account, contact{' '}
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
