import type { Metadata } from 'next';
import { getSiteSettings, listServices } from '@/lib/server/mongodb';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import ContactBriefForm from '@/components/ContactBriefForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPageMetadata({
  path: '/contact',
  title: 'Contact UWebBox',
  description:
    'Start a technical conversation with the UWebBox engineering desk for custom software, AI workflow automation, commerce tooling, or digital product licensing.',
});

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Brief Review',
    detail:
      'Your submission is validated server-side and routed directly to the UWebBox engineering desk.',
  },
  {
    step: '02',
    title: 'Technical Clarification',
    detail:
      'We clarify architecture constraints, required integrations, and whether existing products or custom engineering fit best.',
  },
  {
    step: '03',
    title: 'Clear Proposal & Next Steps',
    detail:
      'You receive an honest scope outline, phased milestones, and clear ownership terms before any build begins.',
  },
];

export default async function ContactPage() {
  const [services, settings] = await Promise.all([
    listServices(),
    getSiteSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-[#0C335A] light:text-white light:border-[#195996]/35">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 space-y-4">
            <p className="text-xs font-medium text-[#38bdf8] light:text-sky-300 tracking-wide">
              Contact UWebBox
            </p>
            <h1 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] light:text-white max-w-3xl [text-wrap:balance]">
              Start a direct technical conversation with our engineering team.
            </h1>
            <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed max-w-2xl">
              Share your software requirements, product inquiry, or partnership
              question below. No automated sales scripts—every brief is reviewed
              directly.
            </p>
          </div>
        </section>

        <section className="py-16 lg:py-20 border-b border-slate-400/15 light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6">
            <ContactBriefForm
              services={services}
              settings={settings}
              heading="Send a project or product brief."
            />
          </div>
        </section>

        <section className="py-14 lg:py-16 light:bg-white">
          <div className="max-w-[1200px] mx-auto px-6 space-y-8">
            <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
              What happens after you submit
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-slate-400/15 light:border-slate-200 pt-8">
              {PROCESS_STEPS.map((item) => (
                <div key={item.step} className="space-y-2">
                  <span className="font-mono text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                    {item.step}.
                  </span>
                  <h3 className="font-display text-base font-semibold text-[#f8fafc] light:text-[#07192D]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
