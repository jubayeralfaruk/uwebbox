'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Box,
  Cpu,
  Eye,
  FlaskConical,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import type { UWebBoxService } from '@/lib/catalog-seed';
import type { ServiceCategory } from '@/lib/security';
import {
  normalizeOptionalExternalUrl,
  type SiteSettings,
} from '@/lib/site-settings';
import {
  BUSINESS_DIVISIONS,
  ENGINEERING_PRINCIPLES,
} from '@/lib/ecosystem-catalog';
import Navbar from './Navbar';
import SiteFooter from './SiteFooter';
import HeroArchitectureCanvas from './HeroArchitectureCanvas';
import CourierCheckerTool from './CourierCheckerTool';
import ContactBriefForm from './ContactBriefForm';

interface HomeShowcaseProps {
  initialServices: UWebBoxService[];
  settings: SiteSettings;
}

type CategoryFilter = 'all' | ServiceCategory;

function getCategoryHref(category: ServiceCategory, slug: string): string {
  if (category === 'ai-automation') return '/services/ai-automation';
  if (category === 'web-commerce') return '/services/commerce-intelligence';
  if (slug.includes('eye')) return '/products/eye-chart';
  return '/products/3d-studio';
}

export default function HomeShowcase({
  initialServices,
  settings,
}: HomeShowcaseProps) {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const subdomainUrl = normalizeOptionalExternalUrl(settings.openSource3dUrl);

  const filteredServices = useMemo(() => {
    if (categoryFilter === 'all') return initialServices;
    return initialServices.filter((s) => s.category === categoryFilter);
  }, [initialServices, categoryFilter]);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#f8fafc] light:bg-[#F8FAFC] light:text-[#07192D]">
      <Navbar />

      <main className="flex-1">
        {/* 1. HERO & INTERACTIVE ECOSYSTEM REPRESENTATION */}
        <section className="relative overflow-hidden bg-transparent text-[#f8fafc] border-b border-slate-400/15 light:bg-[#0C335A] light:text-white light:border-[#195996]/40">
          {/* Restrained architectural grid texture (visible in light theme hero) */}
          <div
            aria-hidden="true"
            className="hidden light:block pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)',
              backgroundSize: '56px 56px',
            }}
          />
          <div className="relative max-w-[1200px] mx-auto px-6 pt-16 pb-16 lg:pt-20 lg:pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-7 flex flex-col justify-between space-y-8"
              >
                <div className="space-y-5">
                  <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300 tracking-wide">
                    {settings.heroEyebrow}
                  </p>
                  <h1 className="font-display text-[clamp(2rem,3.6vw,3.4rem)] font-extrabold tracking-[-0.03em] text-[#f8fafc] light:text-white leading-[1.08] [text-wrap:balance]">
                    {settings.heroHeadline}
                  </h1>
                  <p className="text-base text-[#94a3b8] light:text-slate-200/90 leading-relaxed max-w-xl">
                    {settings.heroSubheadline}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-2">
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 h-12 px-6 rounded-xl uwb-btn-primary light:!bg-white light:hover:!bg-sky-50 light:!text-[#0C335A] light:rounded-lg light:font-semibold text-sm whitespace-nowrap shrink-0"
                  >
                    <span>{settings.heroPrimaryCta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <a
                    href="#divisions"
                    className="text-sm font-medium text-[#cbd5e1] hover:text-[#38bdf8] underline decoration-slate-400/35 underline-offset-4 hover:decoration-[#38bdf8] light:text-sky-200 light:hover:text-white light:decoration-sky-300/40 light:hover:decoration-white transition-colors whitespace-nowrap shrink-0"
                  >
                    {settings.heroSecondaryCta}
                  </a>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.34,
                  delay: 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="lg:col-span-5 flex flex-col"
              >
                <HeroArchitectureCanvas />
              </motion.div>
            </div>

            {/* 2. CLEAR COMPANY POSITIONING STATEMENT STRIP */}
            <div className="mt-14 pt-8 border-t border-slate-400/15 light:border-white/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              <div>
                <p className="font-display text-sm font-semibold text-[#f8fafc] light:text-white">
                  Multi-Division Software House
                </p>
                <p className="text-xs text-[#94a3b8] light:text-slate-300 mt-1.5 leading-relaxed">
                  Five focused divisions spanning web systems, business
                  automation, commerce tooling, products, and open source.
                </p>
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-[#f8fafc] light:text-white">
                  Provider-Agnostic Engineering
                </p>
                <p className="text-xs text-[#94a3b8] light:text-slate-300 mt-1.5 leading-relaxed">
                  Future AI models, auth services, and courier APIs integrate
                  behind clean server interfaces with zero lock-in.
                </p>
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-[#f8fafc] light:text-white">
                  Standalone Digital Products
                </p>
                <p className="text-xs text-[#94a3b8] light:text-slate-300 mt-1.5 leading-relaxed">
                  Browser-native tools built in-house, including the Clinical
                  Digital Eye Chart and Open Source 3D Studio.
                </p>
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-[#f8fafc] light:text-white">
                  Transparent Architecture
                </p>
                <p className="text-xs text-[#94a3b8] light:text-slate-300 mt-1.5 leading-relaxed">
                  Commercial plans and case studies are introduced only as they
                  are confirmed—no fabricated metrics or claims.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. FIVE BUSINESS DIVISIONS — EDITORIAL NUMBERED DIRECTORY */}
        <section
          id="divisions"
          className="py-20 lg:py-24 bg-[#0b1120]/45 border-b border-slate-400/15 light:bg-white light:border-slate-200"
        >
          <div className="max-w-[1200px] mx-auto px-6 space-y-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  Five Strategic Business Divisions
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#f8fafc] light:text-[#07192D] [text-wrap:balance]">
                  Built as a complete software and technology ecosystem.
                </h2>
              </div>

              <Link
                href="/services"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#38bdf8] hover:text-[#f8fafc] light:text-[#0C335A] light:hover:text-[#195996] transition-colors whitespace-nowrap shrink-0"
              >
                <span>View full services overview</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="divide-y divide-slate-400/15 border-t border-b border-slate-400/15 light:divide-slate-200 light:border-slate-200">
              {BUSINESS_DIVISIONS.map((division) => (
                <article
                  key={division.id}
                  className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start"
                >
                  <div className="lg:col-span-4 space-y-2">
                    <div className="flex items-center gap-2 text-xs text-[#94a3b8] light:text-slate-500">
                      <span className="font-mono font-semibold text-[#38bdf8] light:text-[#0C335A] tabular-nums">
                        {division.number}.
                      </span>
                      <span>{division.statusLabel}</span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                      <Link
                        href={division.href}
                        className="hover:text-[#38bdf8] light:hover:text-[#0C335A] transition-colors"
                      >
                        {division.name}
                      </Link>
                    </h3>
                    <p className="text-xs text-[#94a3b8] light:text-slate-500">{division.kicker}</p>
                  </div>

                  <div className="lg:col-span-5 space-y-3">
                    <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                      {division.summary}
                    </p>
                    <ul className="space-y-1.5 text-sm text-[#cbd5e1] light:text-slate-700">
                      {division.focusAreas.slice(0, 3).map((item) => (
                        <li key={item} className="flex items-baseline gap-2.5">
                          <span
                            aria-hidden="true"
                            className="font-mono text-xs text-[#38bdf8] light:text-[#195996]"
                          >
                            —
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lg:col-span-3 lg:text-right flex lg:justify-end items-center">
                    <Link
                      href={division.href}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#38bdf8] hover:text-[#f8fafc] light:text-[#0C335A] light:hover:text-[#195996] transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Open {division.shortName}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. SELECTED PRODUCT SHOWCASES (ASYMMETRIC EDITORIAL LAYOUT) */}
        <section className="py-20 lg:py-24 bg-transparent border-b border-slate-400/15 light:bg-[#F8FAFC] light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 space-y-12">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  Selected Digital Products
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#f8fafc] light:text-[#07192D] [text-wrap:balance]">
                  Interactive browser tools engineered directly by UWebBox.
                </h2>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#38bdf8] hover:text-[#f8fafc] light:text-[#0C335A] light:hover:text-[#195996] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Browse all digital products</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Product 1: Clinical Digital Eye Chart */}
              <div className="lg:col-span-6 uwb-surface rounded-[20px] light:rounded-2xl p-7 sm:p-8 flex flex-col justify-between gap-8">
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs text-[#94a3b8] light:text-slate-500">
                      Healthcare Software · Interactive Web Edition
                    </p>
                    <Eye className="w-5 h-5 text-[#38bdf8] light:text-[#0C335A]" />
                  </div>

                  {/* Clean interface schematic preview */}
                  <div className="uwb-surface-inset rounded-2xl light:rounded-xl p-6 text-center space-y-2">
                    <p className="font-mono text-[11px] text-[#94a3b8] light:text-slate-500">
                      SNELLEN · TUMBLING E · LANDOLT C
                    </p>
                    <div className="font-display text-4xl font-bold tracking-[0.28em] text-[#f8fafc] light:text-[#07192D] pl-3">
                      E F P
                    </div>
                    <div className="font-display text-xl font-semibold tracking-[0.35em] text-[#cbd5e1] light:text-slate-700 pl-2">
                      T O Z L P
                    </div>
                    <p className="font-mono text-[11px] text-[#38bdf8] light:text-[#0C335A] tabular-nums pt-1">
                      20/200 to 20/15 calibrated acuity scale
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
                      UWebBox Clinical Digital Eye Chart
                    </h3>
                    <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                      Distance-calibrated visual acuity chart built for clinic
                      screens and optometry screening workflows—running
                      completely inside the browser with instant row
                      randomization.
                    </p>
                  </div>
                </div>

                <div className="pt-5 border-t border-slate-400/15 light:border-slate-200 flex items-center justify-between gap-4">
                  <span className="text-xs text-[#94a3b8] light:text-slate-500">
                    Proprietary product · Licensing draft
                  </span>
                  <Link
                    href="/products/eye-chart"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-[#f8fafc] light:text-[#0C335A] light:hover:text-[#195996] transition-colors whitespace-nowrap"
                  >
                    <span>Launch Eye Chart</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Product 2: Open Source 3D Studio */}
              <div className="lg:col-span-6 uwb-surface rounded-[20px] light:rounded-2xl light:!bg-[#0C335A] light:!border-[#195996]/25 light:text-white p-7 sm:p-8 flex flex-col justify-between gap-8">
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs text-[#94a3b8] light:text-sky-200">
                      Open Source Project · Dedicated Subdomain
                    </p>
                    <Box className="w-5 h-5 text-[#38bdf8] light:text-sky-300" />
                  </div>

                  {/* Clean spatial viewport schematic preview */}
                  <div className="uwb-surface-inset rounded-2xl light:rounded-xl light:!bg-[#07192D] light:!border-white/12 p-6 space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#38bdf8] light:text-sky-300">
                      <span>VIEWPORT · 16:9 / 9:16</span>
                      <span>PNG &amp; JSON EXPORT</span>
                    </div>
                    <div className="grid grid-cols-3 gap-3 pt-1">
                      <div className="rounded-xl border border-slate-400/15 bg-slate-900/65 light:rounded-lg light:border-white/10 light:bg-white/5 p-3 text-center">
                        <p className="font-mono text-xs text-[#f8fafc] light:text-white">Orbit</p>
                        <p className="text-[11px] text-[#94a3b8] light:text-slate-400 mt-0.5">
                          360° camera
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-400/15 bg-slate-900/65 light:rounded-lg light:border-white/10 light:bg-white/5 p-3 text-center">
                        <p className="font-mono text-xs text-[#f8fafc] light:text-white">Lighting</p>
                        <p className="text-[11px] text-[#94a3b8] light:text-slate-400 mt-0.5">
                          Studio presets
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-400/15 bg-slate-900/65 light:rounded-lg light:border-white/10 light:bg-white/5 p-3 text-center">
                        <p className="font-mono text-xs text-[#f8fafc] light:text-white">Canvas</p>
                        <p className="text-[11px] text-[#94a3b8] light:text-slate-400 mt-0.5">
                          Zero install
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display text-2xl font-bold text-[#f8fafc] light:text-white tracking-tight">
                      {settings.openSource3dLabel}
                    </h3>
                    <p className="text-sm text-[#94a3b8] light:text-slate-200/90 leading-relaxed">
                      Browser-native 3D turntable and promotional scene studio
                      maintained as an open-source UWebBox community tool,
                      with live canvas orbit preview plus PNG frame and JSON
                      scene export directly on this site.
                    </p>
                  </div>
                </div>

                <div className="pt-5 border-t border-slate-400/15 light:border-white/12 flex flex-wrap items-center justify-between gap-4">
                  <Link
                    href="/products/3d-studio"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#38bdf8] hover:text-[#f8fafc] light:text-white light:hover:text-sky-200 transition-colors whitespace-nowrap"
                  >
                    <span>Open Browser Preview</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  {subdomainUrl && (
                    <a
                      href={subdomainUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#cbd5e1] hover:text-[#38bdf8] light:text-sky-300 light:hover:text-white transition-colors whitespace-nowrap"
                    >
                      <span>Visit Subdomain</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. SOFTWARE ENGINEERING & AI AUTOMATION CAPABILITY SPLIT */}
        <section className="py-20 lg:py-24 bg-[#0b1120]/45 border-b border-slate-400/15 light:bg-white light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              {/* Left: Software & Web Engineering */}
              <div className="lg:col-span-6 space-y-6 lg:pr-8 lg:border-r lg:border-slate-400/15 light:lg:border-slate-200">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  <Cpu className="w-4 h-4" />
                  <span>Software & Web Engineering</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#f8fafc] light:text-[#07192D] [text-wrap:balance]">
                  Full-stack architecture built for speed, security, and future
                  growth.
                </h2>
                <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                  We build production TypeScript, Next.js, and Node.js systems
                  with clear separation between public web surfaces, client
                  workspaces, and administrative controls.
                </p>
                <dl className="divide-y divide-slate-400/15 border-t border-b border-slate-400/15 light:divide-slate-200 light:border-slate-200 text-sm">
                  <div className="py-3.5 flex items-baseline justify-between gap-4">
                    <dt className="font-medium text-[#f8fafc] light:text-[#07192D]">
                      Application Stack
                    </dt>
                    <dd className="text-[#94a3b8] light:text-slate-600 text-right">
                      Next.js App Router, React 19, TypeScript
                    </dd>
                  </div>
                  <div className="py-3.5 flex items-baseline justify-between gap-4">
                    <dt className="font-medium text-[#f8fafc] light:text-[#07192D]">
                      Backend & Data
                    </dt>
                    <dd className="text-[#94a3b8] light:text-slate-600 text-right">
                      Typed APIs, Zod schemas, MongoDB/Mongoose
                    </dd>
                  </div>
                  <div className="py-3.5 flex items-baseline justify-between gap-4">
                    <dt className="font-medium text-[#f8fafc] light:text-[#07192D]">
                      Quality Baseline
                    </dt>
                    <dd className="text-[#94a3b8] light:text-slate-600 text-right">
                      Technical SEO, WCAG contrast & automated tests
                    </dd>
                  </div>
                </dl>
                <Link
                  href="/services/software-engineering"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#38bdf8] hover:text-[#f8fafc] light:text-[#0C335A] light:hover:text-[#195996] transition-colors"
                >
                  <span>Explore Software Engineering</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Right: AI & Business Automation */}
              <div className="lg:col-span-6 space-y-6 lg:pl-4">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  <Bot className="w-4 h-4" />
                  <span>AI & Business Automation</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#f8fafc] light:text-[#07192D] [text-wrap:balance]">
                  Practical workflow automation with a provider-agnostic AI
                  foundation.
                </h2>
                <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                  From Facebook comment moderation and Messenger handoffs to
                  structured lead triage, UWebBox separates workflow rules from
                  AI model vendors—so paid external AI APIs are never required
                  unless explicitly approved.
                </p>
                <dl className="divide-y divide-slate-400/15 border-t border-b border-slate-400/15 light:divide-slate-200 light:border-slate-200 text-sm">
                  <div className="py-3.5 flex items-baseline justify-between gap-4">
                    <dt className="font-medium text-[#f8fafc] light:text-[#07192D]">
                      Messaging Preview
                    </dt>
                    <dd className="text-[#94a3b8] light:text-slate-600 text-right">
                      Interactive Meta comment & inbox simulator
                    </dd>
                  </div>
                  <div className="py-3.5 flex items-baseline justify-between gap-4">
                    <dt className="font-medium text-[#f8fafc] light:text-[#07192D]">
                      AI Vendor Policy
                    </dt>
                    <dd className="text-[#94a3b8] light:text-slate-600 text-right">
                      No active public paid AI API dependency
                    </dd>
                  </div>
                  <div className="py-3.5 flex items-baseline justify-between gap-4">
                    <dt className="font-medium text-[#f8fafc] light:text-[#07192D]">
                      Future Readiness
                    </dt>
                    <dd className="text-[#94a3b8] light:text-slate-600 text-right">
                      Adapter ready for Gemini, OpenAI, Claude, VPC
                    </dd>
                  </div>
                </dl>
                <div className="flex flex-wrap items-center gap-6">
                  <Link
                    href="/services/ai-automation"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#38bdf8] hover:text-[#f8fafc] light:text-[#0C335A] light:hover:text-[#195996] transition-colors"
                  >
                    <span>Explore AI & Automation</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/ai-lab"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#cbd5e1] hover:text-[#38bdf8] light:text-slate-600 light:hover:text-[#0C335A] transition-colors"
                  >
                    <FlaskConical className="w-4 h-4" />
                    <span>View AI Lab Architecture</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. COMMERCE INTELLIGENCE & FRAUD CHECKER DEMONSTRATION */}
        <section
          id="commerce-demo"
          className="py-20 lg:py-24 bg-transparent border-b border-slate-400/15 light:bg-[#F8FAFC] light:border-slate-200"
        >
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  Division 03 · Commerce Intelligence Demonstration
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#f8fafc] light:text-[#07192D] [text-wrap:balance]">
                  Fraud Checker & Delivery Risk Interface (Demo Only)
                </h2>
                <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                  Commerce Intelligence is one division within the broader
                  UWebBox ecosystem. Inspect our interactive order-risk report
                  interface below using predefined fictional sample records.
                </p>
              </div>
              <Link
                href="/services/commerce-intelligence"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#38bdf8] hover:text-[#f8fafc] light:text-[#0C335A] light:hover:text-[#195996] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Open Commerce Intelligence</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <CourierCheckerTool />
          </div>
        </section>

        {/* 7. DEVELOPMENT PHILOSOPHY & ENGINEERING APPROACH */}
        <section className="py-20 lg:py-24 bg-[#0b1120]/55 border-b border-slate-400/15 light:bg-[#07192D] light:text-white light:border-[#195996]/35">
          <div className="max-w-[1200px] mx-auto px-6 space-y-12">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300 tracking-wide">
                Development Philosophy & Engineering Approach
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#f8fafc] light:text-white [text-wrap:balance]">
                Disciplined software engineering over short-lived hype.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-slate-400/15 light:border-white/12 pt-10">
              {ENGINEERING_PRINCIPLES.map((principle) => (
                <div key={principle.number} className="space-y-3">
                  <span className="font-mono text-sm font-semibold text-[#38bdf8] light:text-sky-300 tabular-nums">
                    {principle.number}.
                  </span>
                  <h3 className="font-display text-lg font-semibold text-[#f8fafc] light:text-white leading-snug">
                    {principle.title}
                  </h3>
                  <p className="text-sm text-[#94a3b8] light:text-slate-300 leading-relaxed tracking-[0.01em]">
                    {principle.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. COMPANY INTRODUCTION + EDITABLE CATALOG PREVIEW */}
        <section className="py-20 lg:py-24 bg-transparent border-b border-slate-400/15 light:bg-white light:border-slate-200">
          <div className="max-w-[1200px] mx-auto px-6 space-y-14">
            {/* Company Introduction */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pb-14 border-b border-slate-400/15 light:border-slate-200">
              <div className="lg:col-span-5 space-y-3">
                <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                  About UWebBox
                </p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-[#f8fafc] light:text-[#07192D] [text-wrap:balance]">
                  Building a long-term software and AI technology company.
                </h2>
              </div>
              <div className="lg:col-span-7 space-y-5">
                <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                  UWebBox is structured to grow deliberately—from foundational
                  custom web engineering and standalone browser products to
                  future modular subscriptions, client workspaces, and approved
                  automation services. Rather than publishing unverified
                  promises, we build transparent, editable foundations first.
                </p>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium">
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-1.5 text-[#38bdf8] hover:text-[#f8fafc] light:text-[#0C335A] light:hover:text-[#195996] transition-colors"
                  >
                    <span>Read About UWebBox</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/work"
                    className="text-[#cbd5e1] hover:text-[#38bdf8] light:text-slate-600 light:hover:text-[#0C335A] transition-colors"
                  >
                    Portfolio Structure
                  </Link>
                  <Link
                    href="/pricing"
                    className="text-[#cbd5e1] hover:text-[#38bdf8] light:text-slate-600 light:hover:text-[#0C335A] transition-colors"
                  >
                    Draft Pricing Models
                  </Link>
                  <Link
                    href="/insights"
                    className="text-[#cbd5e1] hover:text-[#38bdf8] light:text-slate-600 light:hover:text-[#0C335A] transition-colors"
                  >
                    Engineering Insights
                  </Link>
                </div>
              </div>
            </div>

            {/* Live CMS-Connected Service Catalog (Preserved from Admin CMS) */}
            <div className="space-y-8">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-2 max-w-xl">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
                    <Layers className="w-4 h-4" />
                    <span>CMS-Managed Service Directory (Draft Scope)</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold tracking-tight text-[#f8fafc] light:text-[#07192D]">
                    Modular catalog connected to the UWebBox backend.
                  </h3>
                </div>

                <div
                  role="group"
                  aria-label="Filter catalog entries by category"
                  className="flex flex-wrap items-center gap-1 p-1 uwb-surface-inset light:bg-slate-100 light:border-transparent rounded-xl light:rounded-lg w-fit shrink-0"
                >
                  {(
                    [
                      { id: 'all', label: 'All Entries' },
                      { id: 'ai-automation', label: 'AI & Automation' },
                      { id: 'web-commerce', label: 'Web & Commerce' },
                      { id: 'products-tools', label: 'Products & Tools' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCategoryFilter(tab.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg light:rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        categoryFilter === tab.id
                          ? 'bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/35 light:bg-white light:text-[#0C335A] light:border-transparent light:shadow-sm'
                          : 'text-[#94a3b8] hover:text-[#f8fafc] border border-transparent light:text-slate-600 light:hover:text-[#07192D]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                data-testid="services-grid"
                className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8 border-t border-slate-400/15 light:border-slate-200 pt-8"
              >
                {filteredServices.map((srv) => (
                  <article
                    key={srv.id}
                    className="flex flex-col justify-between pb-7 border-b border-slate-400/15 light:border-slate-200 space-y-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#94a3b8] light:text-slate-500">
                        <span className="font-mono font-semibold text-[#38bdf8] light:text-[#0C335A]">
                          {srv.number}.
                        </span>
                        <span>{srv.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{srv.pricingNote}</span>
                      </div>
                      <h4 className="font-display text-lg font-semibold text-[#f8fafc] light:text-[#07192D]">
                        {srv.title}
                      </h4>
                      <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
                        {srv.summary}
                      </p>
                    </div>

                    <div className="flex items-center gap-6 text-sm">
                      <Link
                        href={getCategoryHref(srv.category, srv.slug)}
                        className="inline-flex items-center gap-1.5 font-semibold text-[#38bdf8] hover:text-[#f8fafc] light:text-[#0C335A] light:hover:text-[#195996] transition-colors"
                      >
                        <span>Inspect workspace</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                      <Link
                        href="/contact"
                        className="text-[#94a3b8] hover:text-[#f8fafc] light:text-slate-500 light:hover:text-[#07192D] transition-colors"
                      >
                        Inquire
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 9. DIRECT CONTACT & INQUIRY CTA */}
        <section id="contact" className="py-20 lg:py-24 bg-[#0b1120]/45 light:bg-[#F8FAFC]">
          <div className="max-w-[1200px] mx-auto px-6 space-y-8">
            <div className="flex items-center gap-2 text-xs text-[#94a3b8] light:text-slate-500">
              <ShieldCheck className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A]" />
              <span>
                Direct UWebBox Engineering Desk · No automated sales spam
              </span>
            </div>
            <ContactBriefForm services={initialServices} settings={settings} />
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
