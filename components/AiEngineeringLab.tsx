'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Cpu,
  Info,
  Layers,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import type { PublicAiStatus } from '@/lib/server/ai-provider';

interface AiEngineeringLabProps {
  aiStatus: PublicAiStatus;
}

const ARCHITECTURE_BLUEPRINTS = [
  {
    id: 'provider-layer',
    label: 'Provider-Agnostic Adapter',
    title: 'Swappable Model Providers Without Frontend Rewrites',
    summary:
      'UWebBox isolates AI model calls behind a typed server adapter (lib/server/ai-provider.ts). When live AI is approved in a future phase, Gemini, OpenAI, Anthropic, or a private VPC model can be connected without changing client interfaces.',
    checks: [
      'Zero client-side AI API keys or browser SDK exposure',
      'Standardized completion request & response interfaces',
      'No paid external AI provider activated in Phase 02',
    ],
  },
  {
    id: 'security-controls',
    label: 'Server Security Controls',
    title: 'Hardened Authentication, Rate Limits & Input Guards Already Built',
    summary:
      'All internal AI API endpoints already enforce bearer-token authentication, per-IP and per-user sliding-window rate limits, Zod schema validation, NoSQL operator checks, and interaction ownership verification.',
    checks: [
      'Unauthenticated requests rejected server-side with HTTP 401',
      'Per-user & per-IP sliding-window quotas prevent runaway billing',
      'Sanitized error mapping prevents upstream provider detail leaks',
    ],
  },
  {
    id: 'honest-ux',
    label: 'Honest Preview Policy',
    title: 'Zero Simulated or Fabricated AI Answers',
    summary:
      'Rather than generating canned mock text and presenting it as live AI reasoning, UWebBox clearly labels this lab as an inactive preview until an official AI provider and commercial budget are approved.',
    checks: [
      'No GEMINI_API_KEY, OpenAI key, or Anthropic key required',
      'Existing Phase 1A backend security infrastructure preserved intact',
      'Direct human engineering scoping available via /contact',
    ],
  },
] as const;

export default function AiEngineeringLab({ aiStatus }: AiEngineeringLabProps) {
  const [selectedBlueprintId, setSelectedBlueprintId] = useState<string>(
    ARCHITECTURE_BLUEPRINTS[0].id
  );

  const activeBlueprint =
    ARCHITECTURE_BLUEPRINTS.find((b) => b.id === selectedBlueprintId) ??
    ARCHITECTURE_BLUEPRINTS[0];

  return (
    <div className="space-y-10">
      {/* Unmistakable Non-Active Status Notice */}
      <div
        role="note"
        data-testid="ai-lab-inactive-banner"
        className="uwb-surface rounded-[20px] light:rounded-xl light:border-slate-300 px-6 py-5 flex items-start gap-4"
      >
        <Info className="w-5 h-5 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
        <div className="space-y-1.5">
          <p className="font-display text-sm font-bold text-[#f8fafc] light:text-[#07192D]">
            Live AI Processing Is Not Active Yet (Public Preview Mode)
          </p>
          <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
            {aiStatus.policyNote}
          </p>
        </div>
      </div>

      {/* Interactive Architecture Explorer */}
      <div className="uwb-surface rounded-[20px] light:rounded-2xl overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-slate-400/15 light:border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
              Controlled Architecture Walkthrough
            </p>
            <h2 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D] tracking-tight">
              Inspect how UWebBox prepares AI features responsibly.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="AI Lab architecture layers"
            className="flex flex-wrap items-center gap-1 p-1 uwb-surface-inset light:bg-slate-100 light:border-transparent rounded-xl light:rounded-lg w-fit shrink-0"
          >
            {ARCHITECTURE_BLUEPRINTS.map((item) => {
              const selected = item.id === activeBlueprint.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedBlueprintId(item.id)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg light:rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/35 light:bg-white light:text-[#0C335A] light:border-transparent light:shadow-sm'
                      : 'text-[#94a3b8] hover:text-[#f8fafc] border border-transparent light:text-slate-600 light:hover:text-[#07192D]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-display text-xl font-bold text-[#f8fafc] light:text-[#07192D]">
              {activeBlueprint.title}
            </h3>
            <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
              {activeBlueprint.summary}
            </p>
            <ul className="space-y-2.5 pt-2 text-sm text-[#cbd5e1] light:text-slate-700">
              {activeBlueprint.checks.map((check) => (
                <li key={check} className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-0.5" />
                  <span>{check}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 uwb-surface-inset rounded-2xl light:rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#38bdf8] light:text-[#0C335A]">
                Runtime AI Status
              </span>
              <span className="font-mono text-[#94a3b8] light:text-slate-600">
                Provider: {aiStatus.activeProvider}
              </span>
            </div>
            <dl className="divide-y divide-slate-400/15 light:divide-slate-200 text-xs">
              <div className="py-2.5 first:pt-0 flex justify-between gap-3">
                <dt className="text-[#94a3b8] light:text-slate-500">Live Public Inference</dt>
                <dd className="font-mono font-medium text-[#f8fafc] light:text-[#07192D]">
                  Inactive
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <dt className="text-[#94a3b8] light:text-slate-500">Paid API Keys Required</dt>
                <dd className="font-mono font-medium text-[#f8fafc] light:text-[#07192D]">None</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-3">
                <dt className="text-[#94a3b8] light:text-slate-500">Auth & Rate-Limit Guards</dt>
                <dd className="font-mono font-medium text-[#34d399] light:text-[#0C335A]">
                  Preserved
                </dd>
              </div>
              <div className="py-2.5 last:pb-0 flex justify-between gap-3">
                <dt className="text-[#94a3b8] light:text-slate-500">Simulated AI Outputs</dt>
                <dd className="font-mono font-medium text-[#f8fafc] light:text-[#07192D]">
                  Disabled
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Future Provider Compatibility Matrix */}
      <div className="space-y-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#38bdf8] light:text-[#0C335A]">
            <Layers className="w-4 h-4" />
            <span>Future Provider Roadmap (Deferred)</span>
          </div>
          <h3 className="font-display text-2xl font-bold text-[#f8fafc] light:text-[#07192D]">
            Prepared for multi-vendor AI selection when needed.
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {aiStatus.supportedFutureProviders.map((provider) => (
            <article
              key={provider.id}
              className="uwb-surface rounded-[20px] light:rounded-xl p-5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <Cpu className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A]" />
                <span className="font-mono text-[11px] text-[#94a3b8] light:text-slate-500">
                  Deferred
                </span>
              </div>
              <h4 className="font-display text-base font-semibold text-[#f8fafc] light:text-[#07192D]">
                {provider.name}
              </h4>
              <p className="text-xs text-[#94a3b8] light:text-slate-600 leading-relaxed">
                {provider.role}
              </p>
            </article>
          ))}
        </div>
      </div>

      {/* Direct Action Footer Strip */}
      <div className="uwb-surface rounded-[20px] light:rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Lock className="w-4 h-4 text-[#38bdf8] light:text-[#0C335A] shrink-0 mt-1" />
          <div className="space-y-0.5">
            <p className="font-display text-sm font-semibold text-[#f8fafc] light:text-[#07192D]">
              Need custom AI or workflow engineering for your organization?
            </p>
            <p className="text-xs text-[#94a3b8] light:text-slate-600">
              Speak directly with the UWebBox engineering team to scope private,
              provider-flexible automation systems.
            </p>
          </div>
        </div>

        <Link
          href="/contact"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl light:rounded-lg uwb-btn-primary text-sm whitespace-nowrap shrink-0"
        >
          <span>Discuss AI Architecture</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
