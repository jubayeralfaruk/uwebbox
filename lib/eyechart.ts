export type OptotypeMode = 'snellen' | 'tumbling-e' | 'landolt-c';

export interface AcuityLine {
  lineNumber: number;
  snellenFeet: string;
  snellenMetric: string;
  logMar: number;
  optotypeCount: number;
  relativeScale: number;
}

export const ACUITY_LINES: AcuityLine[] = [
  { lineNumber: 1, snellenFeet: '20/200', snellenMetric: '6/60', logMar: 1.0, optotypeCount: 1, relativeScale: 10.0 },
  { lineNumber: 2, snellenFeet: '20/100', snellenMetric: '6/30', logMar: 0.7, optotypeCount: 2, relativeScale: 5.0 },
  { lineNumber: 3, snellenFeet: '20/70', snellenMetric: '6/21', logMar: 0.54, optotypeCount: 3, relativeScale: 3.5 },
  { lineNumber: 4, snellenFeet: '20/50', snellenMetric: '6/15', logMar: 0.4, optotypeCount: 4, relativeScale: 2.5 },
  { lineNumber: 5, snellenFeet: '20/40', snellenMetric: '6/12', logMar: 0.3, optotypeCount: 5, relativeScale: 2.0 },
  { lineNumber: 6, snellenFeet: '20/30', snellenMetric: '6/9', logMar: 0.18, optotypeCount: 5, relativeScale: 1.5 },
  { lineNumber: 7, snellenFeet: '20/25', snellenMetric: '6/7.5', logMar: 0.1, optotypeCount: 5, relativeScale: 1.25 },
  { lineNumber: 8, snellenFeet: '20/20', snellenMetric: '6/6', logMar: 0.0, optotypeCount: 5, relativeScale: 1.0 },
  { lineNumber: 9, snellenFeet: '20/15', snellenMetric: '6/4.5', logMar: -0.12, optotypeCount: 5, relativeScale: 0.75 },
];

export const SLOAN_LETTERS = ['C', 'D', 'H', 'K', 'N', 'O', 'R', 'S', 'V', 'Z'] as const;
export const ORIENTATION_ANGLES = [0, 90, 180, 270] as const;

/**
 * Calculates on-screen optotype height in CSS pixels for a given Snellen line
 * and calibrated viewing distance in meters (default 3m clinic lane).
 * Based on 5 arcminutes subtended angle for 20/20 acuity: h = d * 2 * tan(2.5').
 */
export function computeOptotypePixelHeight(
  line: AcuityLine,
  distanceMeters: number,
  pxPerMm = 3.78
): number {
  const clampedDistance = Math.min(6, Math.max(0.5, distanceMeters));
  // 5 arcminutes in radians = (5 / 60) * (pi / 180) ≈ 0.00145444
  const heightMmAt2020 = clampedDistance * 1000 * 0.00145444;
  const scaledHeightMm = heightMmAt2020 * line.relativeScale;
  const rawPx = scaledHeightMm * pxPerMm;
  return Math.round(Math.min(144, Math.max(12, rawPx)));
}

/**
 * Deterministically generates a line of Sloan optotypes or Tumbling-E / Landolt-C
 * orientations from a seed so lines can be randomized cleanly on demand.
 */
export function generateOptotypeRow(
  count: number,
  mode: OptotypeMode,
  seed: number
): Array<{ symbol: string; rotation: number }> {
  const items: Array<{ symbol: string; rotation: number }> = [];
  let state = Math.abs(seed * 9301 + 49297) % 233280;

  for (let i = 0; i < count; i++) {
    state = (state * 9301 + 49297) % 233280;
    if (mode === 'snellen') {
      const letter = SLOAN_LETTERS[state % SLOAN_LETTERS.length];
      items.push({ symbol: letter, rotation: 0 });
    } else if (mode === 'tumbling-e') {
      const angle = ORIENTATION_ANGLES[state % ORIENTATION_ANGLES.length];
      items.push({ symbol: 'E', rotation: angle });
    } else {
      const angle = ORIENTATION_ANGLES[state % ORIENTATION_ANGLES.length];
      items.push({ symbol: 'C', rotation: angle });
    }
  }
  return items;
}
