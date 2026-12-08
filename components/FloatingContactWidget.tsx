'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  Mail,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import {
  PRIMARY_PHONE_DISPLAY,
  PRIMARY_SUPPORT_EMAIL,
  PRIMARY_WHATSAPP_DIGITS,
} from '@/lib/site-settings';

type DockPosition = {
  side: 'left' | 'right';
  vertical: 'top' | 'bottom';
  offsetY: number;
};

const STORAGE_KEY = 'uwebbox-contact-widget-pos';

const DEFAULT_POS: DockPosition = {
  side: 'right',
  vertical: 'bottom',
  offsetY: 16,
};
const DEFAULT_POS_JSON = JSON.stringify(DEFAULT_POS);
const POS_CHANGE_EVENT = 'uwebbox-widget-pos';

function subscribePos(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(POS_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(POS_CHANGE_EVENT, callback);
  };
}

function getPosSnapshot(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) || DEFAULT_POS_JSON;
  } catch {
    return DEFAULT_POS_JSON;
  }
}

function getPosServerSnapshot(): string {
  return DEFAULT_POS_JSON;
}

function parseDockPosition(raw: string): DockPosition {
  try {
    const parsed = JSON.parse(raw) as Partial<DockPosition>;
    if (
      (parsed.side === 'left' || parsed.side === 'right') &&
      (parsed.vertical === 'top' || parsed.vertical === 'bottom') &&
      typeof parsed.offsetY === 'number' &&
      Number.isFinite(parsed.offsetY)
    ) {
      return {
        side: parsed.side,
        vertical: parsed.vertical,
        offsetY: Math.max(12, Math.min(260, parsed.offsetY)),
      };
    }
  } catch {
    // Ignore parse errors
  }
  return DEFAULT_POS;
}

function extractPhoneDigits(phone?: string): string {
  const digits = (phone || '').replace(/[^\d]/g, '');
  if (digits.length >= 10) return digits;
  return PRIMARY_WHATSAPP_DIGITS;
}

export default function FloatingContactWidget({
  phoneDisplay,
  supportEmail,
}: {
  phoneDisplay?: string;
  supportEmail?: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const rawPos = useSyncExternalStore(
    subscribePos,
    getPosSnapshot,
    getPosServerSnapshot
  );
  const pos = parseDockPosition(rawPos);
  const [dragCoords, setDragCoords] = useState<{ x: number; y: number } | null>(
    null
  );
  const dragState = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerOutside = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (containerRef.current && target && !containerRef.current.contains(target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (pathname?.startsWith('/admin-uwebbox')) {
    return null;
  }

  const displayPhone = (phoneDisplay || PRIMARY_PHONE_DISPLAY).trim();
  const digits = extractPhoneDigits(displayPhone);
  const email = (supportEmail || PRIMARY_SUPPORT_EMAIL).trim();
  const whatsappUrl = `https://wa.me/${digits}?text=${encodeURIComponent(
    'Hello UWebBox, I would like to discuss a project.'
  )}`;

  const savePos = (next: DockPosition) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(POS_CHANGE_EVENT));
    } catch {
      // Ignore storage errors
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    dragState.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect.left,
      originY: rect.top,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState.current.active) return;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    if (!dragState.current.moved && Math.hypot(dx, dy) < 6) return;

    dragState.current.moved = true;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const nextX = Math.max(10, Math.min(vw - 54, dragState.current.originX + dx));
    const nextY = Math.max(72, Math.min(vh - 58, dragState.current.originY + dy));
    setDragCoords({ x: nextX, y: nextY });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragState.current.active) return;
    const wasMoved = dragState.current.moved;
    dragState.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if not captured
    }

    if (wasMoved && dragCoords) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const side: 'left' | 'right' =
        dragCoords.x + 22 < vw / 2 ? 'left' : 'right';
      const vertical: 'top' | 'bottom' =
        dragCoords.y + 22 < vh / 2 ? 'top' : 'bottom';
      const rawOffset =
        vertical === 'top'
          ? Math.max(76, dragCoords.y)
          : Math.max(16, vh - (dragCoords.y + 44));
      savePos({
        side,
        vertical,
        offsetY: Math.min(Math.round(rawOffset), Math.round(vh * 0.42)),
      });
      setDragCoords(null);
      return;
    }

    setDragCoords(null);
    setOpen((prev) => !prev);
  };

  const toggleVertical = () => {
    savePos({
      ...pos,
      vertical: pos.vertical === 'bottom' ? 'top' : 'bottom',
      offsetY: pos.vertical === 'bottom' ? 80 : 16,
    });
  };

  const toggleSide = () => {
    savePos({
      ...pos,
      side: pos.side === 'right' ? 'left' : 'right',
    });
  };

  const wrapperStyle: React.CSSProperties = dragCoords
    ? {
        position: 'fixed',
        left: `${dragCoords.x}px`,
        top: `${dragCoords.y}px`,
        zIndex: 45,
      }
    : {
        position: 'fixed',
        [pos.side]: '14px',
        [pos.vertical]: `${pos.offsetY}px`,
        zIndex: 45,
      };

  const panelPositionClass =
    pos.vertical === 'bottom' ? 'bottom-14' : 'top-14';
  const panelAlignClass = pos.side === 'right' ? 'right-0' : 'left-0';

  return (
    <div ref={containerRef} style={wrapperStyle} className="select-none">
      {open && !dragCoords && (
        <div
          role="dialog"
          aria-label="Quick Contact Options"
          className={`absolute ${panelPositionClass} ${panelAlignClass} w-64 rounded-2xl border border-slate-400/20 bg-[#0b1220]/95 backdrop-blur-xl shadow-2xl p-3 space-y-2 text-[#f8fafc] light:bg-white/95 light:border-slate-200 light:text-[#07192D]`}
        >
          <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-400/15 light:border-slate-200">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#94a3b8] light:text-slate-500">
              Quick Contact
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleVertical}
                title={
                  pos.vertical === 'bottom'
                    ? 'Move widget to top'
                    : 'Move widget to bottom'
                }
                aria-label={
                  pos.vertical === 'bottom'
                    ? 'Move widget to top'
                    : 'Move widget to bottom'
                }
                className="p-1 rounded-md text-[#94a3b8] hover:text-[#38bdf8] hover:bg-slate-400/10 light:text-slate-500 light:hover:text-[#0C335A] light:hover:bg-slate-100 transition-colors"
              >
                {pos.vertical === 'bottom' ? (
                  <ArrowUp className="w-3.5 h-3.5" />
                ) : (
                  <ArrowDown className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={toggleSide}
                title="Switch left / right side"
                aria-label="Switch left / right side"
                className="p-1 rounded-md text-[#94a3b8] hover:text-[#38bdf8] hover:bg-slate-400/10 light:text-slate-500 light:hover:text-[#0C335A] light:hover:bg-slate-100 transition-colors"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close quick contact"
                className="p-1 rounded-md text-[#94a3b8] hover:text-white hover:bg-slate-400/10 light:text-slate-500 light:hover:text-[#07192D] light:hover:bg-slate-100 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 hover:bg-emerald-500/25 light:bg-emerald-50 light:text-emerald-800 light:border-emerald-200 light:hover:bg-emerald-100 transition-colors"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>WhatsApp Chat</span>
          </a>

          <a
            href={`tel:+${digits}`}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium bg-slate-400/10 text-[#f8fafc] border border-slate-400/15 hover:border-[#38bdf8]/40 light:bg-slate-50 light:text-[#07192D] light:border-slate-200 light:hover:border-[#0C335A]/30 transition-colors"
          >
            <Phone className="w-4 h-4 shrink-0 text-[#38bdf8] light:text-[#0C335A]" />
            <span className="truncate">{displayPhone}</span>
          </a>

          <a
            href={`mailto:${email}`}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium bg-slate-400/10 text-[#f8fafc] border border-slate-400/15 hover:border-[#38bdf8]/40 light:bg-slate-50 light:text-[#07192D] light:border-slate-200 light:hover:border-[#0C335A]/30 transition-colors"
          >
            <Mail className="w-4 h-4 shrink-0 text-[#38bdf8] light:text-[#0C335A]" />
            <span className="truncate">{email}</span>
          </a>
        </div>
      )}

      <button
        ref={btnRef}
        type="button"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        aria-label="Contact UWebBox on WhatsApp, Phone or Email (drag to move)"
        aria-expanded={open}
        title="WhatsApp / Call / Email (drag to move)"
        style={{ touchAction: 'none' }}
        className="w-11 h-11 rounded-full flex items-center justify-center shadow-lg border border-emerald-400/35 bg-[#0C335A] text-white hover:bg-[#0f4172] active:scale-95 transition-transform cursor-grab active:cursor-grabbing light:bg-[#0C335A] light:text-white light:border-[#0C335A]/20"
      >
        {open ? (
          <X className="w-5 h-5" />
        ) : (
          <MessageCircle className="w-5 h-5 text-emerald-300" />
        )}
      </button>
    </div>
  );
}
