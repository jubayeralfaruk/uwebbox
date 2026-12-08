import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getSiteSettings } from '@/lib/server/mongodb';
import { getPublicAiStatus } from '@/lib/server/ai-provider';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import AiEngineeringLab from '@/components/AiEngineeringLab';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPageMetadata({
  path: '/ai-lab',
  title: 'AI Lab — Provider-Agnostic Architecture Preview',
  description:
    'Preview UWebBox AI Lab architecture. Live paid AI APIs are intentionally inactive on the public website while provider-agnostic boundaries stay ready for future activation.',
});

export default async function AiLabPage() {
  const settings = await getSiteSettings();
  const aiStatus = getPublicAiStatus();

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-[#0C335A] light:text-white light:border-[#195996]/35">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 space-y-6">
            <Link
              href="/services/ai-automation"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#38bdf8] hover:text-sky-200 light:text-sky-200 light:hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>AI & Business Automation</span>
            </Link>

            <div className="max-w-3xl space-y-4">
              <p className="text-xs font-medium text-[#38bdf8] light:text-sky-300 tracking-wide">
                UWebBox AI Lab · Controlled Architecture Preview (Live AI Inactive)
              </p>
              <h1 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] light:text-white [text-wrap:balance]">
                Provider-agnostic AI workspace architecture.
              </h1>
              <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed max-w-2xl">
                Live AI model execution is intentionally paused on the public
                website so UWebBox carries zero forced dependency on paid
                external AI APIs. Explore our planned provider boundary and
                security safeguards below.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6">
            <AiEngineeringLab aiStatus={aiStatus} />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
