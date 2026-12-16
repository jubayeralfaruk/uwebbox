import type { Metadata } from 'next';
import { getSiteSettings } from '@/lib/server/mongodb';
import { buildPageMetadata, formatDisplayBrandName } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/data-deletion',
  title: 'User Data Deletion Instructions',
  description:
    'Step-by-step instructions to disconnect Meta accounts or permanently delete your UWebBox workspace and customer conversation data.',
});

export default async function DataDeletionPage() {
  const settings = await getSiteSettings();

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1 py-16 lg:py-20">
        <article className="max-w-[820px] mx-auto px-6 space-y-10">
          <header className="space-y-3 border-b border-slate-400/15 light:border-slate-200 pb-8">
            <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
              Meta Platform Compliance
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#f8fafc] light:text-[#07192D]">
              User Data Deletion Instructions
            </h1>
            <p className="text-sm text-[#94a3b8] light:text-slate-600">
              Applies to{' '}
              {formatDisplayBrandName(
                settings.brandName,
                settings.legalBrandName
              )}{' '}
              &amp; app.uwebbox.com
            </p>
          </header>

          <div className="uwb-surface rounded-2xl p-6 sm:p-8 space-y-8 text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                1. Self-Service Channel Disconnect
              </h2>
              <ol className="list-decimal list-inside space-y-1.5">
                <li>
                  Sign in to your merchant portal at{' '}
                  <a
                    href="https://app.uwebbox.com/login"
                    className="text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] underline underline-offset-4"
                  >
                    https://app.uwebbox.com
                  </a>
                  .
                </li>
                <li>
                  Open <strong>Channels &amp; AI Studio → Connected Pages &amp; Accounts</strong>.
                </li>
                <li>
                  Click <strong>Disconnect</strong> on any Facebook Page, Instagram Business account, or WhatsApp number to immediately revoke and delete its encrypted access token.
                </li>
              </ol>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                2. Remove via Facebook Account Settings
              </h2>
              <p>
                You can also revoke app access directly from Meta by visiting{' '}
                <strong>
                  Facebook Settings &amp; Privacy &rarr; Settings &rarr; Apps and Websites &rarr; UWebBox &rarr; Remove
                </strong>
                . Meta sends an automated removal callback to{' '}
                <code className="text-xs font-mono text-[#38bdf8] light:text-[#0C335A]">
                  https://api.uwebbox.com/api/webhooks/meta/data-deletion
                </code>
                .
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                3. Full Workspace &amp; Record Deletion (Within 72 Hours)
              </h2>
              <p>
                To permanently erase all conversation logs, orders, fraud checks, and user records, email{' '}
                <a
                  href={`mailto:${settings.supportEmail}`}
                  className="text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] font-medium underline underline-offset-4 transition-colors"
                >
                  {settings.supportEmail}
                </a>{' '}
                with subject line <code>Data Deletion Request - [Your Registered Email]</code>. Confirmed deletion requests are completed within 72 hours.
              </p>
            </section>
          </div>
        </article>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
