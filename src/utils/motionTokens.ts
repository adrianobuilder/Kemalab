/**
 * Design-Engineering Motion Tokens calibrated after emilkowalski/skills:
 * - Strong ease-out curves for entrances/exits (never ease-in for UI reveals)
 * - Snappy duration caps (< 300ms for frequent UI controls, <= 520ms for editorial anchors)
 * - Non-zero entry scales (modals/popovers start at 0.96, never 0)
 * - Strictly GPU-composited properties (transform, opacity, clip-path)
 * - Full prefers-reduced-motion compliance
 */

export const MOTION_EASINGS = {
  /** Primary UI ease-out (Emil's signature crisp deceleration) */
  easeOutStrong: [0.23, 1, 0.32, 1] as const,
  /** Drawer / sheet / accordion curve (Vaul/iOS-inspired) */
  easeDrawer: [0.32, 0.72, 0, 1] as const,
  /** Smooth in-out for on-screen sliding indicators */
  easeInOutUI: [0.645, 0.045, 0.355, 1] as const,
} as const;

export const MOTION_DURATIONS = {
  /** Micro press/hover feedback */
  micro: 0.14,
  /** Tabs, pills, toggles, text swaps */
  fast: 0.2,
  /** Modals, accordions, drawers, preview crossfades */
  ui: 0.24,
  /** Restrained editorial section anchor reveal (once-only) */
  editorial: 0.48,
} as const;

export const MOTION_SPRINGS = {
  /** Interruptible sliding indicator (tabs, nav active underline, studio card) */
  indicator: {
    type: 'spring' as const,
    stiffness: 480,
    damping: 38,
    mass: 0.7,
  },
  /** Tactile modal/toast surface settle (zero rubbery overshoot) */
  surface: {
    type: 'spring' as const,
    stiffness: 420,
    damping: 36,
    mass: 0.85,
  },
} as const;

export const MODAL_ENTRY_SCALE = 0.96;
export const PRESS_ACTIVE_SCALE = 0.97;

export interface ResolvedTransition {
  duration: number;
  ease: readonly [number, number, number, number];
}

export function resolveUiTransition(
  kind: keyof typeof MOTION_DURATIONS,
  reducedMotion: boolean,
): ResolvedTransition {
  if (reducedMotion) {
    return {
      duration: 0.01,
      ease: MOTION_EASINGS.easeOutStrong,
    };
  }

  return {
    duration: MOTION_DURATIONS[kind],
    ease: kind === 'ui' ? MOTION_EASINGS.easeDrawer : MOTION_EASINGS.easeOutStrong,
  };
}

export function resolveIndicatorTransition(reducedMotion: boolean) {
  if (reducedMotion) {
    return { duration: 0.01 };
  }
  return MOTION_SPRINGS.indicator;
}

export function resolveSurfaceEntry(reducedMotion: boolean, yOffset = 10) {
  if (reducedMotion) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
    };
  }
  return {
    initial: { opacity: 0, y: yOffset, scale: MODAL_ENTRY_SCALE },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: Math.round(yOffset * 0.6), scale: MODAL_ENTRY_SCALE },
  };
}
