'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { DEFAULT_CMS_CONTENT, type CmsHeroTab } from '@/lib/cms-content';
import CmsIcon from './CmsIcon';

export default function HeroArchitectureCanvas({
  tabs,
}: {
  tabs?: CmsHeroTab[];
}) {
  const visibleTabs = (tabs ?? DEFAULT_CMS_CONTENT.home.heroTabs).filter(
    (t) => t.visible
  );
  const resolvedTabs =
    visibleTabs.length > 0 ? visibleTabs : DEFAULT_CMS_CONTENT.home.heroTabs;

  const [activeId, setActiveId] = useState<string>(resolvedTabs[0].id);
  const current =
    resolvedTabs.find((node) => node.id === activeId) ?? resolvedTabs[0];
  const currentIndexNum = String(
    resolvedTabs.findIndex((n) => n.id === current.id) + 1
  ).padStart(2, '0');
  const totalNum = String(resolvedTabs.length).padStart(2, '0');

  return (
    <div className="relative uwb-surface rounded-[20px] light:rounded-xl light:!bg-[#071F3A]/90 light:!border-white/15 light:backdrop-blur-none light:!shadow-none p-6 sm:p-7 flex flex-col justify-between gap-6 h-full">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <p className="text-xs font-semibold text-[#38bdf8] light:text-sky-300 tracking-wide">
            UWebBox Ecosystem Architecture
          </p>
          <span className="font-mono text-xs text-[#94a3b8] light:text-slate-300 tabular-nums">
            {currentIndexNum} / {totalNum}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="UWebBox ecosystem capabilities"
          className="grid grid-cols-2 gap-1.5"
        >
          {resolvedTabs.map((node, idx) => {
            const selected = node.id === current.id;
            const idxStr = String(idx + 1).padStart(2, '0');
            return (
              <button
                key={node.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveId(node.id)}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl light:rounded-lg text-left text-xs font-medium transition-colors cursor-pointer ${
                  idx === resolvedTabs.length - 1 && resolvedTabs.length % 2 === 1
                    ? 'col-span-2'
                    : ''
                } ${
                  selected
                    ? 'bg-[#38bdf8]/18 text-[#f8fafc] border border-[#38bdf8]/45 light:bg-[#195996] light:text-white light:border-sky-300/35'
                    : 'bg-slate-900/40 text-[#94a3b8] border border-slate-400/15 hover:text-[#f8fafc] hover:border-slate-400/30 light:bg-white/5 light:text-slate-300 light:border-white/10 light:hover:bg-white/10 light:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <CmsIcon name={node.icon} className="w-4 h-4 shrink-0" />
                  <span className="truncate">{node.label}</span>
                </span>
                <span className="font-mono text-[11px] opacity-75 tabular-nums shrink-0">
                  {idxStr}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <motion.div
        key={current.id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="space-y-4"
      >
        <div className="space-y-1.5">
          <h2 className="font-display text-lg font-bold text-[#f8fafc] light:text-white tracking-tight">
            {current.headline}
          </h2>
          <p className="text-xs text-[#94a3b8] light:text-slate-300 leading-relaxed">
            {current.description}
          </p>
        </div>

        <div className="divide-y divide-slate-400/15 light:divide-white/10 border-t border-b border-slate-400/15 light:border-white/10 text-xs">
          {current.layers.map((layer, idx) => (
            <div
              key={`${layer.step}-${idx}`}
              className="py-2 flex items-center justify-between gap-3"
            >
              <span className="font-mono text-[11px] text-[#38bdf8] light:text-sky-300 shrink-0">
                0{idx + 1} · {layer.step}
              </span>
              <span className="text-[#cbd5e1] light:text-slate-200 text-right truncate">
                {layer.detail}
              </span>
            </div>
          ))}
        </div>
      </motion.div>

      <div className="flex items-center justify-between gap-3 pt-1 text-xs">
        <span className="text-[#94a3b8] light:text-slate-300 truncate">
          {current.statusText}
        </span>
        <Link
          href={current.href}
          className="inline-flex items-center gap-1 font-semibold text-[#38bdf8] hover:text-sky-200 light:text-sky-300 light:hover:text-white whitespace-nowrap shrink-0 transition-colors"
        >
          <span>Explore</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
