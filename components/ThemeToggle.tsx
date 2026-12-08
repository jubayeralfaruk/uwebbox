'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';

interface ThemeToggleProps {
  variant?: 'footer' | 'mobile';
}

export default function ThemeToggle({ variant = 'footer' }: ThemeToggleProps) {
  const { theme, mounted, setTheme } = useTheme();
  const activeTheme = mounted ? theme : 'dark';

  if (variant === 'mobile') {
    return (
      <div
        role="group"
        aria-label="Theme mode"
        className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-900/80 border border-slate-400/20 light:bg-slate-100 light:border-slate-200"
      >
        <button
          type="button"
          onClick={() => setTheme('light')}
          aria-pressed={activeTheme === 'light'}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
            activeTheme === 'light'
              ? 'bg-white text-[#0C335A] shadow-sm'
              : 'text-[#94a3b8] hover:text-[#f8fafc] light:text-slate-600 light:hover:text-[#07192D]'
          }`}
        >
          <Sun className="w-3.5 h-3.5" />
          <span>Light</span>
        </button>
        <button
          type="button"
          onClick={() => setTheme('dark')}
          aria-pressed={activeTheme === 'dark'}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
            activeTheme === 'dark'
              ? 'bg-[#38bdf8]/15 text-[#38bdf8] border border-[#38bdf8]/35'
              : 'text-[#94a3b8] hover:text-[#f8fafc] light:text-slate-600 light:hover:text-[#07192D]'
          }`}
        >
          <Moon className="w-3.5 h-3.5" />
          <span>Dark</span>
        </button>
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Color theme"
      className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-900/75 border border-slate-400/20 light:bg-white/10 light:border-white/15"
    >
      <button
        type="button"
        onClick={() => setTheme('light')}
        aria-pressed={activeTheme === 'light'}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
          activeTheme === 'light'
            ? 'bg-white text-[#0C335A] shadow-xs'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        <Sun className="w-3.5 h-3.5" />
        <span>Light</span>
      </button>
      <button
        type="button"
        onClick={() => setTheme('dark')}
        aria-pressed={activeTheme === 'dark'}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
          activeTheme === 'dark'
            ? 'bg-[#38bdf8]/20 text-[#38bdf8] border border-[#38bdf8]/35'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        <Moon className="w-3.5 h-3.5" />
        <span>Dark</span>
      </button>
    </div>
  );
}
