export interface MetricSpec {
  raw: string;
  prefix: string;
  target: number;
  decimals: number;
  suffix: string;
  barRatio: number;
}

export interface StrataLayerTransform {
  index: 0 | 1 | 2;
  translateZ: number;
  translateY: number;
  opacity: number;
  isActive: boolean;
}

export interface StrataDeckState {
  stageRotateX: number;
  stageRotateY: number;
  stageRotateZ: number;
  layers: [StrataLayerTransform, StrataLayerTransform, StrataLayerTransform];
}

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function easeOutExpo(t: number): number {
  const x = clamp01(t);
  return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

/**
 * Parses a Portuguese display metric string (e.g. "42+", "7 dias", "3,1×", "< 10s")
 * and formats its interpolated odometer value at progress t in [0, 1].
 */
export function parseMetricSpec(raw: string, barRatio = 0.85): MetricSpec {
  const match = raw.match(/^([^0-9]*)([0-9]+(?:[.,][0-9]+)?)(.*)$/);
  if (!match) {
    return { raw, prefix: '', target: 0, decimals: 0, suffix: raw, barRatio };
  }
  const [, prefix, numStr, suffix] = match;
  const normalized = numStr.replace(',', '.');
  const decimalPart = normalized.split('.')[1];
  return {
    raw,
    prefix,
    target: Number.parseFloat(normalized) || 0,
    decimals: decimalPart ? decimalPart.length : 0,
    suffix,
    barRatio,
  };
}

export function formatAnimatedMetric(spec: MetricSpec, progress: number): string {
  const eased = easeOutExpo(progress);
  if (eased >= 0.999) {
    return spec.raw;
  }
  const current = spec.target * eased;
  const formattedNum =
    spec.decimals > 0
      ? current.toFixed(spec.decimals).replace('.', ',')
      : String(Math.round(current));
  return `${spec.prefix}${formattedNum}${spec.suffix}`;
}

/**
 * Computes velocity-reactive marquee speed (px/s) responding smoothly to scroll velocity and hover.
 */
export function computeMarqueeVelocity(
  baseSpeedPxPerSec: number,
  scrollVelocityPxPerSec: number,
  isHovered: boolean,
  reducedMotion: boolean,
): number {
  if (reducedMotion) return 0;
  const hoverFactor = isHovered ? 0.22 : 1;
  const clampedScrollBoost = Math.max(-220, Math.min(220, scrollVelocityPxPerSec * 0.14));
  const direction = baseSpeedPxPerSec >= 0 ? 1 : -1;
  const boostMagnitude = Math.abs(clampedScrollBoost) * direction;
  const result = (baseSpeedPxPerSec + boostMagnitude) * hoverFactor;
  return result === 0 ? 0 : result;
}

/**
 * Computes 3D exploded isometric glass plane transforms for the 3 KemaLab architecture layers.
 */
export function computeStrataDeckTransforms(
  activeStep: 0 | 1 | 2,
  pointerX: number,
  pointerY: number,
  reducedMotion: boolean,
): StrataDeckState {
  const clampedX = Math.max(-1, Math.min(1, pointerX));
  const clampedY = Math.max(-1, Math.min(1, pointerY));

  const tiltX = reducedMotion ? 0 : -clampedY * 6;
  const tiltY = reducedMotion ? 0 : clampedX * 7;

  // Base isometric camera angle shifted subtly by active layer focus
  const baseRotX = 56 - activeStep * 2.2;
  const baseRotZ = -34 + activeStep * 2.5;

  const buildLayer = (index: 0 | 1 | 2): StrataLayerTransform => {
    const isActive = index === activeStep;
    const distance = index - activeStep;
    // Layer 0 sits highest visually, Layer 2 at base; selecting a layer explodes neighbors far apart
    const baseZ = (2 - index) * 76;
    const explodeOffset = isActive ? 18 : distance < 0 ? 74 : -66;
    const translateZ = baseZ + explodeOffset;
    const translateY = isActive ? 0 : distance < 0 ? -56 : 56;
    const opacity = isActive ? 1 : Math.abs(distance) === 1 ? 0.34 : 0.22;

    return {
      index,
      translateZ: translateZ === 0 ? 0 : translateZ,
      translateY,
      opacity,
      isActive,
    };
  };

  return {
    stageRotateX: Number((baseRotX + tiltX).toFixed(2)),
    stageRotateY: Number(tiltY.toFixed(2)),
    stageRotateZ: Number(baseRotZ.toFixed(2)),
    layers: [buildLayer(0), buildLayer(1), buildLayer(2)],
  };
}

/**
 * Computes scroll-drawn timeline progress [0, 1] and active phase index (0..phaseCount-1).
 */
export function computeTimelineSpineProgress(
  rectTop: number,
  viewportHeight: number,
  sectionHeight: number,
  phaseCount = 4,
): { progress: number; activePhaseIndex: number } {
  const startY = viewportHeight * 0.78;
  const travel = Math.max(1, sectionHeight * 0.75);
  const progress = clamp01((startY - rectTop) / travel);
  const activePhaseIndex = Math.min(
    phaseCount - 1,
    Math.max(0, Math.floor(progress * phaseCount)),
  );
  return { progress, activePhaseIndex };
}

/**
 * Computes per-word ink fill opacity [0.22, 1.0] for the Studio Kinetic Manifesto reveal.
 */
export function computeManifestoWordOpacity(
  wordIndex: number,
  totalWords: number,
  scrollProgress: number,
): number {
  if (totalWords <= 0) return 1;
  const p = clamp01(scrollProgress);
  const start = (wordIndex / totalWords) * 0.82;
  const span = Math.max(0.08, 1 / Math.max(4, totalWords * 0.32));
  const local = clamp01((p - start) / span);
  return Number((0.22 + local * 0.78).toFixed(3));
}

export interface CronogramaRulerSpan {
  startPct: number;
  widthPct: number;
  completionPct: number;
}

/**
 * Computes the active span percentages on the Day-Scale Architectural Gantt Ruler (Days 1..16).
 */
export function computeCronogramaRuler(
  dayStart: number,
  dayEnd: number,
  totalDays = 16,
): CronogramaRulerSpan {
  const safeTotal = Math.max(1, totalDays);
  const clampedStart = Math.max(1, Math.min(safeTotal, dayStart));
  const clampedEnd = Math.max(clampedStart, Math.min(safeTotal, dayEnd));
  const startPct = Number((((clampedStart - 1) / safeTotal) * 100).toFixed(2));
  const endPct = Number(((clampedEnd / safeTotal) * 100).toFixed(2));
  const widthPct = Number(Math.max(8, endPct - startPct).toFixed(2));
  return {
    startPct,
    widthPct,
    completionPct: endPct,
  };
}

export interface AtelierPlateTransform {
  index: number;
  stackDepth: number;
  translateX: number;
  translateY: number;
  rotateDeg: number;
  scale: number;
  opacity: number;
  zIndex: number;
  isFront: boolean;
}

/**
 * Computes tactile 3D physical photo plate transforms for the Studio Atelier Deck.
 */
export function computeAtelierDeckTransforms(
  activeIndex: number,
  totalCards: number,
  reducedMotion: boolean,
): AtelierPlateTransform[] {
  const count = Math.max(1, totalCards);
  const safeActive = ((activeIndex % count) + count) % count;

  return Array.from({ length: count }, (_, index) => {
    const stackDepth = (index - safeActive + count) % count;
    const isFront = stackDepth === 0;
    const translateX = isFront ? 0 : stackDepth * (reducedMotion ? 8 : 22);
    const translateY = isFront ? 0 : stackDepth * (reducedMotion ? 6 : 14);
    const rotateDeg = isFront ? 0 : reducedMotion ? 0 : stackDepth === 1 ? 3.2 : -2.6;
    const scale = Number((1 - stackDepth * 0.045).toFixed(3));
    const opacity = isFront ? 1 : stackDepth === 1 ? 0.78 : 0.56;
    const zIndex = count - stackDepth;

    return {
      index,
      stackDepth,
      translateX,
      translateY,
      rotateDeg,
      scale,
      opacity,
      zIndex,
      isFront,
    };
  });
}

