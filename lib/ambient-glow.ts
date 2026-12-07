export interface GlowVector {
  x: number;
  y: number;
  opacity: number;
  scale: number;
}

export interface AmbientGlowState {
  top: GlowVector;
  bottom: GlowVector;
  cursorX: number;
  cursorY: number;
  cursorOpacity: number;
}

export interface PointerTarget {
  /** Normalized horizontal position in [-1, 1], where 0 is viewport center */
  nx: number;
  /** Normalized vertical position in [-1, 1], where 0 is viewport center */
  ny: number;
  /** Viewport X coordinate in CSS pixels */
  px: number;
  /** Viewport Y coordinate in CSS pixels */
  py: number;
  /** Whether the pointer is currently active inside the viewport */
  active: boolean;
}

export const RESTING_GLOW_STATE: AmbientGlowState = {
  top: { x: 0, y: 0, opacity: 0.36, scale: 1 },
  bottom: { x: 0, y: 0, opacity: 0.34, scale: 1 },
  cursorX: 0,
  cursorY: 0,
  cursorOpacity: 0,
};

export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function normalizePointer(
  clientX: number,
  clientY: number,
  viewportWidth: number,
  viewportHeight: number
): PointerTarget {
  const safeW = Math.max(1, viewportWidth);
  const safeH = Math.max(1, viewportHeight);
  const nx = clamp((clientX / safeW) * 2 - 1, -1, 1);
  const ny = clamp((clientY / safeH) * 2 - 1, -1, 1);
  return {
    nx,
    ny,
    px: clamp(clientX, 0, safeW),
    py: clamp(clientY, 0, safeH),
    active: true,
  };
}

/**
 * Computes the subtle target transforms for the upper-left blue/cyan glow
 * and lower-right purple/indigo glow so both respond organically without
 * aggressively snapping to the pointer.
 */
export function computeAmbientGlowTargets(
  target: PointerTarget
): AmbientGlowState {
  if (!target.active) {
    return {
      ...RESTING_GLOW_STATE,
      cursorX: target.px,
      cursorY: target.py,
      cursorOpacity: 0,
    };
  }

  // Upper-left proximity (higher near top-left quadrant)
  const topLeftAffinity = clamp((1 - target.nx) * 0.5 * ((1 - target.ny) * 0.5), 0, 1);
  // Lower-right proximity (higher near bottom-right quadrant)
  const bottomRightAffinity = clamp((1 + target.nx) * 0.5 * ((1 + target.ny) * 0.5), 0, 1);

  return {
    top: {
      x: target.nx * 96,
      y: target.ny * 74,
      opacity: clamp(0.34 + topLeftAffinity * 0.14, 0.32, 0.48),
      scale: clamp(1 + topLeftAffinity * 0.06, 0.98, 1.08),
    },
    bottom: {
      x: target.nx * 72 - target.ny * 18,
      y: target.ny * 62 + target.nx * 14,
      opacity: clamp(0.32 + bottomRightAffinity * 0.14, 0.3, 0.46),
      scale: clamp(1 + bottomRightAffinity * 0.06, 0.98, 1.08),
    },
    cursorX: target.px,
    cursorY: target.py,
    cursorOpacity: 1,
  };
}

export function lerp(current: number, target: number, factor: number): number {
  return current + (target - current) * clamp(factor, 0, 1);
}

/**
 * Advances the smoothed glow state by one animation frame and reports
 * whether the animation has converged so the rAF loop can stop cleanly.
 */
export function stepAmbientGlowState(
  current: AmbientGlowState,
  goal: AmbientGlowState,
  factor = 0.065,
  epsilon = 0.2
): { next: AmbientGlowState; settled: boolean } {
  const next: AmbientGlowState = {
    top: {
      x: lerp(current.top.x, goal.top.x, factor),
      y: lerp(current.top.y, goal.top.y, factor),
      opacity: lerp(current.top.opacity, goal.top.opacity, factor),
      scale: lerp(current.top.scale, goal.top.scale, factor),
    },
    bottom: {
      x: lerp(current.bottom.x, goal.bottom.x, factor),
      y: lerp(current.bottom.y, goal.bottom.y, factor),
      opacity: lerp(current.bottom.opacity, goal.bottom.opacity, factor),
      scale: lerp(current.bottom.scale, goal.bottom.scale, factor),
    },
    cursorX: lerp(current.cursorX, goal.cursorX, factor * 1.35),
    cursorY: lerp(current.cursorY, goal.cursorY, factor * 1.35),
    cursorOpacity: lerp(current.cursorOpacity, goal.cursorOpacity, factor * 1.2),
  };

  const maxDelta = Math.max(
    Math.abs(next.top.x - goal.top.x),
    Math.abs(next.top.y - goal.top.y),
    Math.abs(next.bottom.x - goal.bottom.x),
    Math.abs(next.bottom.y - goal.bottom.y),
    Math.abs(next.cursorX - goal.cursorX),
    Math.abs(next.cursorY - goal.cursorY),
    Math.abs(next.cursorOpacity - goal.cursorOpacity) * 100
  );

  if (maxDelta <= epsilon) {
    return { next: goal, settled: true };
  }

  return { next, settled: false };
}

export function shouldEnablePointerGlow(options: {
  hasFinePointer: boolean;
  canHover: boolean;
  prefersReducedMotion: boolean;
  viewportWidth: number;
}): boolean {
  return (
    options.hasFinePointer &&
    options.canHover &&
    !options.prefersReducedMotion &&
    options.viewportWidth >= 768
  );
}
