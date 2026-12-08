'use client';

import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Contrast,
  Eye,
  RefreshCw,
} from 'lucide-react';
import {
  ACUITY_LINES,
  computeOptotypePixelHeight,
  generateOptotypeRow,
  type OptotypeMode,
} from '@/lib/eyechart';

const DISTANCES = [1, 2, 3, 6] as const;

export default function EyeChartTool() {
  const [mode, setMode] = useState<OptotypeMode>('snellen');
  const [lineIndex, setLineIndex] = useState<number>(3); // 20/50 starting row
  const [distance, setDistance] = useState<number>(3);
  const [seed, setSeed] = useState<number>(17);
  const [highContrastDark, setHighContrastDark] = useState<boolean>(false);

  const currentLine = ACUITY_LINES[lineIndex] ?? ACUITY_LINES[0];

  const optotypes = useMemo(
    () => generateOptotypeRow(currentLine.optotypeCount, mode, seed + lineIndex),
    [currentLine.optotypeCount, mode, seed, lineIndex]
  );

  const fontSizePx = useMemo(
    () => computeOptotypePixelHeight(currentLine, distance),
    [currentLine, distance]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Interactive Clinical Optotype Viewport */}
      <div className="lg:col-span-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Optotype mode"
            className="inline-flex items-center gap-1 p-1 bg-slate-950/75 border border-slate-400/15 light:bg-slate-100 light:border-transparent rounded-xl light:rounded-lg"
          >
            {(
              [
                { id: 'snellen', label: 'Snellen Letters' },
                { id: 'tumbling-e', label: 'Tumbling E' },
                { id: 'landolt-c', label: 'Landolt C' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMode(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg light:rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === opt.id
                    ? 'bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/35 light:bg-white light:text-[#0E3B6E] light:border-transparent light:shadow-sm'
                    : 'text-[#94a3b8] hover:text-[#f8fafc] border border-transparent light:text-slate-600 light:hover:text-[#081629]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSeed((s) => s + 1)}
              className="uwb-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Randomize
            </button>
            <button
              type="button"
              onClick={() => setHighContrastDark((v) => !v)}
              aria-pressed={highContrastDark}
              className="uwb-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Contrast className="w-3.5 h-3.5" />
              {highContrastDark ? 'Light Chart' : 'Dark Chart'}
            </button>
          </div>
        </div>

        {/* Calibrated Chart Display */}
        <div
          data-testid="eyechart-display"
          className={`rounded-xl border transition-colors min-h-[290px] flex flex-col justify-between p-6 sm:p-8 ${
            highContrastDark
              ? 'bg-[#081629] border-[#0E3B6E] text-white'
              : 'bg-white border-slate-200 text-[#081629]'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-mono tabular-nums opacity-75">
            <span>
              Line {currentLine.lineNumber} of {ACUITY_LINES.length}
            </span>
            <span>
              {currentLine.snellenFeet} · {currentLine.snellenMetric} · LogMAR{' '}
              {currentLine.logMar.toFixed(2)}
            </span>
          </div>

          <div className="my-8 flex items-center justify-center gap-5 sm:gap-8 flex-wrap select-none">
            {optotypes.map((item, idx) => (
              <span
                key={`${seed}-${lineIndex}-${idx}`}
                style={{
                  fontSize: `${fontSizePx}px`,
                  lineHeight: 1,
                  transform: `rotate(${item.rotation}deg)`,
                }}
                className="font-mono font-bold inline-block tracking-widest transition-transform duration-150"
              >
                {item.symbol}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between gap-4 pt-4 border-t border-current/10">
            <button
              type="button"
              onClick={() => setLineIndex((i) => Math.max(0, i - 1))}
              disabled={lineIndex === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-current/20 disabled:opacity-35 hover:bg-current/5 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              Larger Line
            </button>

            <div className="flex items-center gap-1.5 text-xs">
              <span className="opacity-70 mr-1">Distance:</span>
              {DISTANCES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDistance(d)}
                  className={`px-2.5 py-1 rounded font-mono tabular-nums transition-colors cursor-pointer ${
                    distance === d
                      ? highContrastDark
                        ? 'bg-white text-[#081629] font-semibold'
                        : 'bg-[#0E3B6E] text-white font-semibold'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {d}m
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setLineIndex((i) => Math.min(ACUITY_LINES.length - 1, i + 1))
              }
              disabled={lineIndex === ACUITY_LINES.length - 1}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-current/20 disabled:opacity-35 hover:bg-current/5 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Smaller Line
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Right: Clinical Calibration Specs (Zero-JPG) */}
      <div className="lg:col-span-4 space-y-5">
        <div className="uwb-surface rounded-2xl light:rounded-xl light:!bg-[#031831] light:!border-[#0B56B3]/25 text-[#f8fafc] light:text-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#38bdf8] light:text-[#00B4FF]">
              Clinical Calibration Profile
            </span>
            <Eye className="w-4 h-4 text-[#38bdf8] light:text-[#00B4FF]" />
          </div>
          <dl className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-400/15 light:border-white/15 font-mono text-xs tabular-nums">
            <div>
              <dt className="text-[#94a3b8] light:text-slate-300">Active Acuity</dt>
              <dd className="text-base font-bold text-[#f8fafc] light:text-white mt-0.5">
                {currentLine.snellenFeet}
              </dd>
            </div>
            <div>
              <dt className="text-[#94a3b8] light:text-slate-300">Metric / LogMAR</dt>
              <dd className="text-base font-bold text-[#38bdf8] light:text-[#00B4FF] mt-0.5">
                {currentLine.snellenMetric}
              </dd>
            </div>
            <div>
              <dt className="text-[#94a3b8] light:text-slate-300">Exam Distance</dt>
              <dd className="text-sm font-semibold text-[#f8fafc] light:text-white mt-0.5">
                {distance}.0 meters
              </dd>
            </div>
            <div>
              <dt className="text-[#94a3b8] light:text-slate-300">Optotype Mode</dt>
              <dd className="text-sm font-semibold text-[#f8fafc] light:text-white mt-0.5 capitalize">
                {mode.replace('-', ' ')}
              </dd>
            </div>
          </dl>
        </div>

        <div className="uwb-surface rounded-2xl light:rounded-xl p-6 space-y-2.5">
          <p className="text-xs font-medium text-[#38bdf8] light:text-[#0B56B3]">
            Proprietary UWebBox Product · Optical Diagnostics
          </p>
          <h3 className="font-display text-xl font-semibold text-[#f8fafc] light:text-[#031831] tracking-tight">
            UWebBox Clinical EyeChart
          </h3>
          <p className="text-sm text-[#94a3b8] light:text-slate-600 leading-relaxed">
            Built originally by our engineering team for optometry practices and
            vision screening lanes. Supports distance calibration from 1m to 6m,
            Sloan Snellen, Tumbling E, and Landolt C optotypes without
            memorization bias.
          </p>
          <p className="text-xs text-slate-400 light:text-slate-500 pt-1">
            Note: Interactive preview is calibrated for demonstration. Full
            clinic licensing includes wireless remote control and duochrome
            astigmatism panels.
          </p>
        </div>
      </div>
    </div>
  );
}
