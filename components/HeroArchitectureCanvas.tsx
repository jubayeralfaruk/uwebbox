'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Bot,
  Box,
  Code2,
  Cpu,
  LineChart,
} from 'lucide-react';

interface EcosystemNode {
  id: string;
  index: string;
  label: string;
  href: string;
  headline: string;
  description: string;
  layers: { step: string; detail: string }[];
  statusText: string;
}

const ECOSYSTEM_NODES: EcosystemNode[] = [
  {
    id: 'software-engineering',
    index: '01',
    label: 'Next.js Web',
    href: '/software',
    headline: 'Website & E-Commerce Ecosystem',
    description:
      'High-speed Next.js websites delivered with built-in Meta Pixel + Server-Side CAPI, custom admin dashboard, and courier delivery automation.',
    layers: [
      { step: 'Next.js Speed', detail: 'SSR/ISR rendering & Google SEO ready' },
      { step: 'Pixel & CAPI', detail: 'Included automatically for website buyers' },
      { step: 'Admin Panel', detail: 'Orders, products & courier dispatch' },
    ],
    statusText: 'Flagship platform · Live demos ready',
  },
  {
    id: 'ai-automation',
    index: '02',
    label: 'Meta & WhatsApp',
    href: '/services/ai-automation',
    headline: 'Comment-to-Inbox & WhatsApp Orders',
    description:
      'Auto-hide spam or negative comments on Facebook posts, move buyers straight into Messenger, capture WhatsApp numbers, and confirm orders.',
    layers: [
      { step: 'Comment Shield', detail: 'Auto-hide spam & competitor poaching' },
      { step: 'Inbox Flow', detail: 'Instant Messenger reply & buyer triage' },
      { step: 'Order Sync', detail: 'WhatsApp capture & order confirmation' },
    ],
    statusText: 'Interactive workflow demo available',
  },
  {
    id: 'ai-calling',
    index: '03',
    label: 'AI Calling',
    href: '/services/ai-calling',
    headline: 'AI Voice Order Confirmation',
    description:
      'Automated voice calling workflows that confirm cash-on-delivery orders and follow up incoming ad leads 24/7 without manual call bottlenecks.',
    layers: [
      { step: 'Instant Call', detail: 'Triggered right after order checkout' },
      { step: 'COD Check', detail: 'Verifies buyer address & delivery intent' },
      { step: 'Status Sync', detail: 'Updates confirmed or retry queue live' },
    ],
    statusText: 'Individual service or ecosystem add-on',
  },
  {
    id: 'commerce-intelligence',
    index: '04',
    label: 'Fraud & Courier',
    href: '/services/fraud-tracking',
    headline: 'Order Risk & Courier Delivery API',
    description:
      'Screen COD return ratios inside your order screen and dispatch confirmed parcels to Steadfast, Pathao, RedX, and Paperfly in one click.',
    layers: [
      { step: 'Risk Screen', detail: 'Delivery-ratio check before dispatch' },
      { step: '1-Click API', detail: 'Steadfast, Pathao, RedX & Paperfly' },
      { step: 'Live Tracking', detail: 'Delivery & return alerts in dashboard' },
    ],
    statusText: 'Integrated merchant protection',
  },
  {
    id: 'digital-products',
    index: '05',
    label: '3D & Eye Chart',
    href: '/products',
    headline: 'Specialized Software & Demos',
    description:
      'Explore UWebBox standalone software including our Clinical Digital Eye Chart, 3D Animation Showcase Studio, and upcoming AR/VR showrooms.',
    layers: [
      { step: 'Eye Chart', detail: 'Snellen, Tumbling E & Landolt C suite' },
      { step: '3D Animation', detail: '16:9 & 9:16 browser turntable studio' },
      { step: 'AR/VR Web', detail: 'Upcoming interactive spatial showrooms' },
    ],
    statusText: 'Test live in your browser',
  },
];

function NodeIcon({ id }: { id: string }) {
  switch (id) {
    case 'ai-automation':
      return <Bot className="w-4 h-4 shrink-0" />;
    case 'software-engineering':
      return <Cpu className="w-4 h-4 shrink-0" />;
    case 'commerce-intelligence':
      return <LineChart className="w-4 h-4 shrink-0" />;
    case 'digital-products':
      return <Box className="w-4 h-4 shrink-0" />;
    default:
      return <Code2 className="w-4 h-4 shrink-0" />;
  }
}

export default function HeroArchitectureCanvas() {
  const [activeId, setActiveId] = useState<string>(ECOSYSTEM_NODES[0].id);
  const current =
    ECOSYSTEM_NODES.find((node) => node.id === activeId) ?? ECOSYSTEM_NODES[0];

  return (
    <div className="relative uwb-surface rounded-[20px] light:rounded-xl light:!bg-[#071F3A]/90 light:!border-white/15 light:backdrop-blur-none light:!shadow-none p-6 sm:p-7 flex flex-col justify-between gap-6 h-full">
      {/* Header & Division Tabs */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300 tracking-wide">
            UWebBox Ecosystem Architecture
          </p>
          <span className="font-mono text-xs text-[#94a3b8] light:text-slate-300 tabular-nums">
            {current.index} / 05
          </span>
        </div>

        <div
          role="tablist"
          aria-label="UWebBox five business divisions"
          className="grid grid-cols-2 gap-1.5"
        >
          {ECOSYSTEM_NODES.map((node, index) => {
            const active = node.id === current.id;
            const isFullRow = index === ECOSYSTEM_NODES.length - 1;
            return (
              <button
                key={node.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveId(node.id)}
                className={`relative inline-flex items-center justify-between gap-2 px-3 py-2 rounded-xl light:rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
                  isFullRow ? 'col-span-2' : ''
                } ${
                  active
                    ? 'text-[#f8fafc] light:text-white border-transparent'
                    : 'text-[#94a3b8] border-slate-400/15 bg-slate-900/50 hover:text-[#f8fafc] hover:border-slate-400/30 light:text-slate-300 light:border-white/10 light:bg-transparent light:hover:text-white light:hover:bg-white/6 light:hover:border-white/20'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="uwebbox-ecosystem-tab"
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 rounded-xl light:rounded-lg bg-[#38bdf8]/15 border border-[#38bdf8]/45 light:bg-[#195996] light:border-sky-400/40"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-2 min-w-0">
                  <NodeIcon id={node.id} />
                  <span className="truncate">{node.label}</span>
                </span>
                <span
                  className={`relative z-10 font-mono text-[10px] tabular-nums shrink-0 ${
                    active ? 'text-[#38bdf8] light:text-sky-200/80' : 'text-[#94a3b8] light:text-sky-200/80'
                  }`}
                >
                  {node.index}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Division Specification */}
      <motion.div
        key={current.id}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-5 flex-1 flex flex-col justify-between"
      >
        <div className="space-y-2.5">
          <h2 className="font-display text-lg font-bold text-[#f8fafc] light:text-white tracking-tight">
            {current.headline}
          </h2>
          <p className="text-sm text-[#94a3b8] light:text-slate-300 leading-relaxed">
            {current.description}
          </p>
        </div>

        <ol className="space-y-2.5 border-t border-slate-400/15 light:border-white/12 pt-4">
          {current.layers.map((item, idx) => (
            <li
              key={item.step}
              className="flex items-start justify-between gap-4 text-xs"
            >
              <div className="flex items-center gap-2.5 text-[#f8fafc] light:text-white font-medium shrink-0">
                <span className="font-mono text-[#38bdf8] light:text-sky-300 tabular-nums">
                  0{idx + 1}
                </span>
                <span>{item.step}</span>
              </div>
              <span className="text-[#94a3b8] light:text-slate-300 text-right">{item.detail}</span>
            </li>
          ))}
        </ol>

        <div className="pt-4 border-t border-slate-400/15 light:border-white/12 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#94a3b8] light:text-slate-300">{current.statusText}</span>

          <Link
            href={current.href}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38bdf8] hover:text-[#f8fafc] light:text-sky-200 light:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <span>Explore division</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
