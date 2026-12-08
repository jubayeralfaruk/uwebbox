import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  Layers,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { getSiteSettings, listServices } from '@/lib/server/mongodb';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import ContactBriefForm from '@/components/ContactBriefForm';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/software/ar-vr-environment',
  title: 'AR/VR Interactive Web Environments — Coming Soon',
  description:
    'Upcoming browser-based AR product previews and interactive 3D virtual showroom environments by UWebBox. Reserve early access or discuss a custom spatial project.',
});

const SPATIAL_CAPABILITIES = [
  {
    icon: Smartphone,
    title: 'App-Free Mobile AR Product Placement',
    detail:
      'Let shoppers inspect furniture, electronics, or retail products at real scale through mobile web browsers without installing an app.',
  },
  {
    icon: Layers,
    title: 'Interactive Virtual Showrooms',
    detail:
      'Walkable 3D spaces for real estate, exhibitions, and flagship retail stores optimized for fast streaming on desktop and mobile.',
  },
  {
    icon: Sparkles,
    title: 'Seamless Next.js Storefront Integration',
    detail:
      'Connects directly with UWebBox e-commerce product pages, inquiry booking forms, and conversion tracking.',
  },
];

export default async function ArVrEnvironmentPage() {
  const [services, settings] = await Promise.all([
    listServices(),
    getSiteSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        <section className="bg-[#070b14]/55 border-b border-slate-400/15 light:bg-[#0C335A] light:text-white light:border-[#195996]/35">
          <div className="max-w-[1200px] mx-auto px-6 py-16 lg:py-20 space-y-6">
            <Link
              href="/software"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#38bdf8] hover:text-sky-200 light:text-sky-200 light:hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Software Hub</span>
            </Link>

            <div className="max-w-3xl space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-xs font-semibold text-amber-300 light:bg-white/15 light:border-white/25 light:text-sky-100">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Coming Soon · Early Access Open</span>
              </span>
              <h1 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] light:text-white [text-wrap:balance]">
                AR/VR Interactive Showroom &amp; Spatial Web Environments
              </h1>
              <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed max-w-2xl">
                We are preparing interactive browser-based AR product previews and virtual showroom experiences. Reserve early access or book a consultation for a custom brand environment.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <a
                  href="#inquiry"
                  className="uwb-btn-primary inline-flex items-center gap-2 h-12 px-6 rounded-xl light:rounded-lg light:!bg-white light:hover:!bg-sky-50 light:!text-[#0C335A] text-sm font-semibold"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>Book Early Access Consultation</span>
                </a>
                <Link
                  href="/software/3d-animation"
                  className="inline-flex items-center gap-2 h-12 px-5 rounded-xl light:rounded-lg border border-slate-400/25 light:border-white/30 text-sm font-semibold text-[#f8fafc] light:text-white hover:bg-white/10"
                >
                  <span>Try Live 3D Studio Now</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {SPATIAL_CAPABILITIES.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                    className="uwb-surface rounded-2xl p-6 space-y-3"
                  >
                    <Icon className="w-5 h-5 text-[#38bdf8] light:text-[#0C335A]" />
                    <h2 className="font-display text-lg font-bold text-[#f8fafc] light:text-[#07192D]">
                      {item.title}
                    </h2>
                    <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                      {item.detail}
                    </p>
                  </article>
                );
              })}
            </div>

            <div className="uwb-surface rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  Custom Spatial Builds Available
                </p>
                <h3 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                  Planning a 3D product configurator or virtual property tour?
                </h3>
                <p className="text-sm text-[#94a3b8] light:text-slate-600">
                  While our public AR/VR demo environment is being finalized, our engineering team accepts custom WebGL and 3D storefront commissions today.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300 light:text-emerald-800 shrink-0">
                <CheckCircle2 className="w-4 h-4" />
                <span>Custom Scoping Open</span>
              </div>
            </div>
          </div>
        </section>

        <section
          id="inquiry"
          className="py-16 lg:py-20 bg-[#070b14]/50 border-t border-slate-400/15 light:bg-white light:border-slate-200"
        >
          <div className="max-w-[1200px] mx-auto px-6">
            <ContactBriefForm
              services={services}
              settings={settings}
              defaultService="3D Animation & AR/VR Showcase"
              heading="Reserve early access or discuss a custom AR/VR showcase."
            />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
