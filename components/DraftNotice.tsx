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
      className={`rounded-2xl border px-5 py-4 flex items-start gap-3.5 text-sm backdrop-blur-md ${
        isDemo
          ? 'border-amber-400/30 bg-amber-500/10 text-amber-100'
          : 'border-slate-400/20 bg-[rgba(17,24,39,0.72)] text-[#cbd5e1]'
      }`}
    >
      <Info
        className={`w-4 h-4 shrink-0 mt-0.5 ${
          isDemo ? 'text-amber-300' : 'text-[#38bdf8]'
        }`}
      />
      <div className="space-y-1">
        <p
          className={`text-xs font-semibold tracking-wide ${
            isDemo ? 'text-amber-200' : 'text-[#f8fafc]'
          }`}
        >
          {label} — {title}
        </p>
        <p className={isDemo ? 'text-amber-100/85 leading-relaxed' : 'text-[#94a3b8] leading-relaxed'}>
          {description}
        </p>
      </div>
    </div>
  );
}
