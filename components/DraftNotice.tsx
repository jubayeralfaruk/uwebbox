import { Info } from 'lucide-react';

interface DraftNoticeProps {
  label?: string;
  title: string;
  description: string;
  tone?: 'neutral' | 'demo';
}

/**
 * Clean, hairline-bordered transparency notice used to mark draft commercial
 * structures or fictional demonstration interfaces without decorative clutter.
 */
export default function DraftNotice({
  label = 'Editable Draft Structure',
  title,
  description,
  tone = 'neutral',
}: DraftNoticeProps) {
  const isDemo = tone === 'demo';
  return (
    <div
      role="note"
      className={`rounded-2xl light:rounded-xl border px-5 py-4 flex items-start gap-3.5 text-sm backdrop-blur-md light:backdrop-blur-none ${
        isDemo
          ? 'border-amber-400/30 bg-amber-500/10 text-amber-100 light:border-amber-300 light:bg-amber-50/90 light:text-amber-950'
          : 'border-slate-400/20 bg-[rgba(17,24,39,0.72)] text-[#cbd5e1] light:border-slate-200 light:bg-slate-50 light:text-slate-700'
      }`}
    >
      <Info
        className={`w-4 h-4 shrink-0 mt-0.5 ${
          isDemo
            ? 'text-amber-300 light:text-amber-700'
            : 'text-[#38bdf8] light:text-[#0C335A]'
        }`}
      />
      <div className="space-y-1">
        <p
          className={`text-xs font-semibold tracking-wide ${
            isDemo
              ? 'text-amber-200 light:text-amber-900'
              : 'text-[#f8fafc] light:text-[#0C335A]'
          }`}
        >
          {label} — {title}
        </p>
        <p
          className={
            isDemo
              ? 'text-amber-100/85 light:text-amber-900/90 leading-relaxed'
              : 'text-[#94a3b8] light:text-slate-600 leading-relaxed'
          }
        >
          {description}
        </p>
      </div>
    </div>
  );
}
