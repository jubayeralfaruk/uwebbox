import type { Metadata } from 'next';
import { getCmsContent, getSiteSettings, listServices } from '@/lib/server/mongodb';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import ContactBriefForm from '@/components/ContactBriefForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildPageMetadata({
  path: '/contact',
  title: 'Contact & Start 7-Day Free Trial',
  description:
    'Start a 7-day free trial or talk directly with the UWebBox team about Next.js websites, Meta & WhatsApp automation, AI voice calling, and courier fraud protection.',
});

export default async function ContactPage() {
  const [services, settings, cms] = await Promise.all([
    listServices(),
    getSiteSettings(),
    getCmsContent(),
  ]);
  const contact = cms.contactPage;
  const dynamicChoices = [
    ...cms.products.filter((p) => p.visible).map((p) => p.name),
    ...cms.coreServices.filter((s) => s.visible).map((s) => s.title),
  ];

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-[#0C335A] light:text-white light:border-[#195996]/35">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 space-y-4">
            <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300 tracking-wide">
              {contact.eyebrow}
            </p>
            <h1 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] light:text-white max-w-3xl [text-wrap:balance]">
              {contact.headline}
            </h1>
            <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed max-w-2xl">
              {contact.subheadline}
            </p>
          </div>
        </section>

        <section className="py-16 lg:py-20 border-b border-slate-400/15 light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6">
            <ContactBriefForm
              services={services}
              settings={settings}
              additionalPhones={contact.additionalPhones}
              dynamicOptions={dynamicChoices}
            />
          </div>
        </section>

        {contact.processSteps.length > 0 && (
          <section className="py-14 lg:py-16 light:bg-white">
            <div className="max-w-[1200px] mx-auto px-6 space-y-8">
              <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                {contact.processHeading}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-slate-400/15 light:border-slate-200 pt-8">
                {contact.processSteps.map((item, idx) => (
                  <div key={item.id} className="space-y-2">
                    <span className="font-mono text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                      {String(idx + 1).padStart(2, '0')}.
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
        )}
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
