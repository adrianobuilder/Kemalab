/**
 * Lumen & Wick Scroll-Linked Process Panel Engine
 * Pure deterministic math for the 2-step rising cream panel, tilted growing photo
 * tiles with trailing inertia (-12°/+12° -> 0°), and right-sliding editorial card.
 */

export interface RectBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface LumenProcessState {
  progress: number;
  /** Panel translateY in vh: 100vh -> 62.5vh (peek) -> 0vh (docked) */
  panelTopVh: number;
  /** Panel top border radius in px: 28 -> 0 as it docks */
  panelRadiusPx: number;
  /** Backdrop foreground fade & vertical lift */
  backdropShiftPx: number;
  backdropOpacity: number;
  /** Grid morph progress g ∈ [0, 1] between Step 1 (peek) and Step 2 (full editorial grid) */
  gridProgress: number;
  /** Title scale factor (88/104 -> 1.0) */
  titleScale: number;
  /** Copy crossfade between centered (Step 1) and left-aligned (Step 2) over g ∈ [0.38, 0.46] */
  copyCenteredOpacity: number;
  copyLeftOpacity: number;
  /** Target tile rotations: -12° -> 0° (left) and +12° -> 0° (right) */
  tileLeftRotTarget: number;
  tileRightRotTarget: number;
  /** Target dark card slide progress k ∈ [0, 1] over g ∈ [0.30, 0.90] */
  textCardTargetK: number;
  /** Whether the cream panel has reached the top navigation probe line */
  panelCoversHeader: boolean;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function invLerp(a: number, b: number, v: number): number {
  if (b === a) return 0;
  return clamp((v - a) / (b - a), 0, 1);
}

export function easeOutCubicLumen(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

export function lerpRect(a: RectBox, b: RectBox, t: number): RectBox {
  const c = clamp(t, 0, 1);
  return {
    left: lerp(a.left, b.left, c),
    top: lerp(a.top, b.top, c),
    width: lerp(a.width, b.width, c),
    height: lerp(a.height, b.height, c),
  };
}

/**
 * Computes the Lumen & Wick two-step scroll state for P ∈ [0, 1]:
 * - P ∈ [0.00, 0.375]: Cream panel rises from 100vh to 62.5vh (Step 1 Peek covering bottom 37.5%)
 * - P ∈ [0.375, 0.91]: Panel rises from 62.5vh to 0vh while gridProgress g goes 0 -> 1
 * - P ∈ [0.91, 1.00]: Panel holds docked cleanly in full editorial grid state
 */
export function computeLumenProcessState(
  rawProgress: number,
  isMobile: boolean
): LumenProcessState {
  const P = clamp(rawProgress, 0, 1);

  // Panel travels smoothly from 100vh down to 0vh over P ∈ [0.04, 0.90]
  const panelTravel = invLerp(0.04, 0.90, P);
  const panelTopVh = lerp(100, 0, panelTravel);
  const panelRadiusPx = lerp(28, 0, invLerp(0.76, 0.90, P));

  // Hero-like dark process backdrop rises & softly fades as cream panel covers it
  const backdropShiftPx = -panelTravel * 120 || 0;
  const backdropOpacity = clamp(1 - invLerp(0.18, 0.68, P), 0, 1);

  // Step 1 (peek at ~37.5% panel height) -> Step 2 (full editorial grid)
  const gridProgress = invLerp(0.375, 0.90, P);

  // Title scales smoothly from 88/104 (0.846) -> 1.0
  const titleScale = lerp(88 / 104, 1, gridProgress);

  // Copy cross-fades from centered to left-aligned over g ∈ [0.38, 0.46]
  const copySwap = invLerp(0.38, 0.46, gridProgress);
  const copyCenteredOpacity = 1 - copySwap;
  const copyLeftOpacity = copySwap;

  // Tilted tiles straighten from ±12° to 0° (0° on narrow mobile)
  const tileLeftRotTarget = isMobile ? 0 : -12 * (1 - gridProgress) || 0;
  const tileRightRotTarget = isMobile ? 0 : 12 * (1 - gridProgress) || 0;

  // Dark editorial card slides in from right over g ∈ [0.30, 0.90]
  const textCardTargetK = clamp((gridProgress - 0.3) / 0.6, 0, 1);

  // Header turns dark ink once cream panel reaches the top bar (~6vh)
  const panelCoversHeader = panelTopVh <= 7;

  return {
    progress: P,
    panelTopVh,
    panelRadiusPx,
    backdropShiftPx,
    backdropOpacity,
    gridProgress,
    titleScale,
    copyCenteredOpacity,
    copyLeftOpacity,
    tileLeftRotTarget,
    tileRightRotTarget,
    textCardTargetK,
    panelCoversHeader,
  };
}
