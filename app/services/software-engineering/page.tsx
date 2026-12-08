import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Code2, Database, Layers, ShieldCheck } from 'lucide-react';
import { getSiteSettings, listServices } from '@/lib/server/mongodb';
import { buildPageMetadata } from '@/lib/site-settings';
import Navbar from '@/components/Navbar';
import SiteFooter from '@/components/SiteFooter';
import DraftNotice from '@/components/DraftNotice';
import ContactBriefForm from '@/components/ContactBriefForm';

export const revalidate = 300;

export const metadata: Metadata = buildPageMetadata({
  path: '/services/software-engineering',
  title: 'Software & Web Engineering',
  description:
    'Division 02: Full-stack Next.js, React, TypeScript, Node.js APIs, role-separated client portals, and scalable database systems built by UWebBox.',
});

const CAPABILITY_TRACKS = [
  {
    icon: Code2,
    title: 'Next.js & React Web Platforms',
    summary:
      'Server-rendered and App Router web applications engineered for fast initial paint, crisp typography, responsive layouts, and clean SEO markup.',
    points: [
      'TypeScript-first React 19 component architecture',
      'Design systems built with Tailwind CSS tokens',
      'Accessible semantic HTML & keyboard navigation',
    ],
  },
  {
    icon: Database,
    title: 'Backend APIs & Data Modeling',
    summary:
      'Typed REST API routes, strict request validation, and clean database schemas ready for Mongoose/MongoDB or future relational engines.',
    points: [
      'Zod input validation & NoSQL injection guards',
      'Sliding-window rate limiting & error sanitization',
      'Modular repository boundaries for easy evolution',
    ],
  },
  {
    icon: ShieldCheck,
    title: 'Portals, Auth & Access Control',
    summary:
      'Role-separated customer portals and internal administrative workspaces built around server-verified sessions and least-privilege rules.',
    points: [
      'Isolated public, client, and admin route boundaries',
      'Password hashing & server-side JWT verification',
      'Ready for future Firebase Auth or SSO migration',
    ],
  },
  {
    icon: Layers,
    title: 'Modular CMS & Multi-Division Scaling',
    summary:
      'Content structures built so business teams can manage services, products, pricing, articles, and SEO settings without code rewrites.',
    points: [
      'Structured draft vs published content workflows',
      'Centralized site settings & JSON-LD schema control',
      'Extensible data contracts across all divisions',
    ],
  },
];

export default async function SoftwareEngineeringPage() {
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
              href="/services"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#38bdf8] hover:text-sky-200 light:text-sky-200 light:hover:text-white transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Divisions & Services</span>
            </Link>

            <div className="max-w-3xl space-y-4">
              <p className="text-xs font-medium text-[#38bdf8] light:text-sky-300 tracking-wide">
                Division 02 · Software & Web Engineering
              </p>
              <h1 className="font-display text-[clamp(2rem,3.6vw,3.2rem)] font-bold tracking-tight leading-[1.08] text-[#f8fafc] light:text-white [text-wrap:balance]">
                Full-stack software and web platforms engineered for long-term
                reliability.
              </h1>
              <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed max-w-2xl">
                UWebBox builds custom Next.js web ecosystems, typed API
                backends, client portals, and internal management systems with a
                focus on maintainable architecture, security, and clear
                documentation.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 lg:py-20">
          <div className="max-w-[1200px] mx-auto px-6 space-y-12">
            <DraftNotice
              label="Draft Service Scope"
              title="Custom technical scoping active — standardized packages TBD"
              description="Final commercial packages and fixed rate cards are intentionally deferred. Share your technical requirements below for an honest architecture and delivery scope."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {CAPABILITY_TRACKS.map((track) => {
                const Icon = track.icon;
                return (
                  <article
                    key={track.title}
                    className="uwb-surface rounded-2xl p-7 space-y-4"
                  >
                    <Icon className="w-5 h-5 text-[#38bdf8] light:text-[#0C335A]" />
                    <h2 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
                      {track.title}
                    </h2>
                    <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                      {track.summary}
                    </p>
                    <ul className="space-y-1.5 pt-2 border-t border-slate-400/15 light:border-slate-200 text-sm text-slate-300 light:text-slate-700">
                      {track.points.map((point) => (
                        <li key={point} className="flex items-baseline gap-2.5">
                          <span
                            aria-hidden="true"
                            className="font-mono text-xs text-[#38bdf8] light:text-[#0C335A]"
                          >
                            —
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>

            {/* Cross-Division Link Strip */}
            <div className="uwb-surface rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="font-display text-base font-semibold text-[#f8fafc] light:text-[#07192D]">
                  Need commerce telemetry or courier risk tooling alongside your
                  storefront?
                </p>
                <p className="text-sm text-[#94a3b8] light:text-slate-600">
                  Explore Division 03 (Commerce Intelligence) and our
                  interactive fictional Fraud Checker demo.
                </p>
              </div>
              <Link
                href="/services/commerce-intelligence"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-sky-200 light:text-[#0C335A] light:hover:text-[#124476] whitespace-nowrap shrink-0 transition-colors"
              >
                <span>Open Commerce Intelligence</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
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
              defaultService="Software & Web Engineering"
              heading="Scope your custom web application or backend architecture."
            />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
