export default function Loading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading page"
      className="min-h-[60vh] flex items-center justify-center px-6"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-[#38bdf8]/25 border-t-[#38bdf8] light:border-[#0C335A]/20 light:border-t-[#0C335A] animate-spin" />
        <span className="text-xs font-mono tracking-wider uppercase text-[#94a3b8] light:text-slate-500">
          Loading UWebBox...
        </span>
      </div>
    </div>
  );
}
