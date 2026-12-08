import type { Metadata } from 'next';
import { getSiteSettings } from '@/lib/server/mongodb';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import DraftNotice from '@/components/DraftNotice';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/privacy',
  title: 'Privacy Policy',
  description:
    'Draft Privacy Policy outline for UWebBox explaining inquiry handling, client portal authentication, and demo-only data boundaries.',
});

export default async function PrivacyPolicyPage() {
  const settings = await getSiteSettings();

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1 py-16 lg:py-20">
        <article className="max-w-[820px] mx-auto px-6 space-y-10">
          <header className="space-y-3 border-b border-slate-400/15 light:border-slate-200 pb-8">
            <p className="text-xs font-medium text-[#38bdf8] light:text-[#0C335A]">
              Legal Documentation · Draft Policy Structure
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#f8fafc] light:text-[#07192D]">
              Privacy Policy
            </h1>
            <p className="text-sm text-[#94a3b8] light:text-slate-600">
              Applies to {settings.brandName} ({settings.legalBrandName}) ·
              Draft structure subject to legal review prior to commercial launch
            </p>
          </header>

          <DraftNotice
            label="Draft Legal Structure"
            title="For review prior to full commercial launch"
            description="This policy outlines how the current UWebBox web application handles user-submitted data and demo boundaries. Have qualified legal counsel review and finalize these terms before commercial billing or regulated data processing."
          />

          <div className="uwb-surface rounded-2xl p-6 sm:p-8 space-y-8 text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                1. Information Submitted Voluntarily
              </h2>
              <p>
                When you submit a project inquiry through our Contact forms,
                UWebBox records the name, email address, phone/WhatsApp number,
                optional organization name, selected interest area, and message
                you provide solely so our engineering desk can respond to your
                request.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                2. Client Portal Accounts
              </h2>
              <p>
                If you create a client account in the Client Portal, passwords
                are hashed on the server using bcrypt prior to storage. Active
                session tokens are kept in browser memory rather than persistent
                browser local storage.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                3. Demonstration Tools & Fictional Sample Data
              </h2>
              <p>
                The public Fraud Checker demonstration operates strictly on
                predefined fictional sample phone numbers and illustrative
                courier records. It does not query live courier APIs, third-party
                databases, or real customer histories. Interactive browser tools
                such as the Clinical Digital Eye Chart and 3D Studio execute
                locally in your browser.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                4. Third-Party AI & Analytics Status
              </h2>
              <p>
                No public paid AI provider or third-party behavioral analytics
                tracker is activated on this website at this stage. If analytics
                or additional third-party services are introduced before public
                launch, this policy will be updated accordingly.
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                5. Privacy Inquiries & Data Removal Requests
              </h2>
              <p>
                To request correction or deletion of an inquiry or client
                account, contact{' '}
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
