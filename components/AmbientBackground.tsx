'use client';

import { useEffect, useRef } from 'react';
import {
  RESTING_GLOW_STATE,
  computeAmbientGlowTargets,
  normalizePointer,
  shouldEnablePointerGlow,
  stepAmbientGlowState,
  type AmbientGlowState,
} from '@/lib/ambient-glow';

/**
 * Lightweight, compositor-only background layer rendering:
 * 1. The subtle 48px masked architectural grid from the UWebBox demo.
 * 2. Interactive upper-left cyan/blue and lower-right purple/indigo glows
 *    that glide smoothly with cursor movement on fine-pointer desktops.
 *
 * Automatically disables interactive tracking on touch devices, small screens,
 * and prefers-reduced-motion, and stops its single rAF loop once settled.
 */
export default function AmbientBackground() {
  const topGlowRef = useRef<HTMLDivElement | null>(null);
  const bottomGlowRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const finePointerMq = window.matchMedia('(pointer: fine)');
    const hoverMq = window.matchMedia('(hover: hover)');
    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    let current: AmbientGlowState = { ...RESTING_GLOW_STATE };
    let goal: AmbientGlowState = { ...RESTING_GLOW_STATE };
    let rafId: number | null = null;
    let enabled = shouldEnablePointerGlow({
      hasFinePointer: finePointerMq.matches,
      canHover: hoverMq.matches,
      prefersReducedMotion: reducedMotionMq.matches,
      viewportWidth: window.innerWidth,
    });

    function applyState(state: AmbientGlowState) {
      const topEl = topGlowRef.current;
      const bottomEl = bottomGlowRef.current;
      const sheenEl = sheenRef.current;

      if (topEl) {
        topEl.style.transform = `translate3d(${state.top.x.toFixed(2)}px, ${state.top.y.toFixed(2)}px, 0) scale(${state.top.scale.toFixed(4)})`;
        topEl.style.opacity = state.top.opacity.toFixed(3);
      }

      if (bottomEl) {
        bottomEl.style.transform = `translate3d(${state.bottom.x.toFixed(2)}px, ${state.bottom.y.toFixed(2)}px, 0) scale(${state.bottom.scale.toFixed(4)})`;
        bottomEl.style.opacity = state.bottom.opacity.toFixed(3);
      }

      if (sheenEl) {
        sheenEl.style.transform = `translate3d(${(state.cursorX - 240).toFixed(1)}px, ${(state.cursorY - 240).toFixed(1)}px, 0)`;
        sheenEl.style.opacity = (state.cursorOpacity * 0.24).toFixed(3);
      }
    }

    function stopLoop() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function tick() {
      const { next, settled } = stepAmbientGlowState(current, goal, 0.065, 0.2);
      current = next;
      applyState(current);

      if (settled) {
        rafId = null;
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    }

    function scheduleTick() {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function resetToResting() {
      stopLoop();
      current = { ...RESTING_GLOW_STATE };
      goal = { ...RESTING_GLOW_STATE };
      applyState(current);
    }

    function handlePointerMove(event: PointerEvent) {
      if (!enabled || event.pointerType !== 'mouse') return;
      const normalized = normalizePointer(
        event.clientX,
        event.clientY,
        window.innerWidth,
        window.innerHeight
      );
      goal = computeAmbientGlowTargets(normalized);
      scheduleTick();
    }

    function handlePointerLeave() {
      if (!enabled) return;
      goal = computeAmbientGlowTargets({
        nx: 0,
        ny: 0,
        px: current.cursorX,
        py: current.cursorY,
        active: false,
      });
      scheduleTick();
    }

    function updateCapability() {
      const nextEnabled = shouldEnablePointerGlow({
        hasFinePointer: finePointerMq.matches,
        canHover: hoverMq.matches,
        prefersReducedMotion: reducedMotionMq.matches,
        viewportWidth: window.innerWidth,
      });
      enabled = nextEnabled;
      if (!enabled) {
        resetToResting();
      }
    }

    applyState(current);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('blur', handlePointerLeave, { passive: true });
    window.addEventListener('resize', updateCapability, { passive: true });
    reducedMotionMq.addEventListener('change', updateCapability);
    finePointerMq.addEventListener('change', updateCapability);
    hoverMq.addEventListener('change', updateCapability);

    return () => {
      stopLoop();
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      window.removeEventListener('resize', updateCapability);
      reducedMotionMq.removeEventListener('change', updateCapability);
      finePointerMq.removeEventListener('change', updateCapability);
      hoverMq.removeEventListener('change', updateCapability);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-testid="uwb-ambient-background"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none"
    >
      <div className="uwb-bg-grid" />
      <div ref={topGlowRef} className="uwb-bg-glow uwb-bg-glow--top" />
      <div ref={bottomGlowRef} className="uwb-bg-glow uwb-bg-glow--bottom" />
      <div ref={sheenRef} className="uwb-bg-sheen" />
    </div>
  );
}
