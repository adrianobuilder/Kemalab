export const WHATSAPP_NUMBER = '5511966524658';
export const WHATSAPP_DISPLAY = '(11) 96652-4658';
export const AGENCY_EMAIL = 'contato.kemalab@gmail.com';

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export function invLerp(start: number, end: number, value: number): number {
  if (end === start) return 0;
  return clamp((value - start) / (end - start), 0, 1);
}

export function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export interface SpringState {
  value: number;
  velocity: number;
}

/**
 * Analytical critically damped spring integrator (zero overshoot).
 * ω = 6.4 for cinematic scroll smoothness, ω = 40 under prefers-reduced-motion.
 */
export function stepCriticallyDampedSpring(
  state: SpringState,
  target: number,
  dt: number,
  omega: number
): SpringState {
  const safeDt = clamp(dt, 0.0001, 0.05);
  const diff = state.value - target;
  const exp = Math.exp(-omega * safeDt);
  const nextValue = target + (diff + (state.velocity + omega * diff) * safeDt) * exp;
  const nextVelocity = (state.velocity - (state.velocity + omega * diff) * omega * safeDt) * exp;

  if (Math.abs(nextValue - target) < 0.05 && Math.abs(nextVelocity) < 0.05) {
    return { value: target, velocity: 0 };
  }
  return { value: nextValue, velocity: nextVelocity };
}

/**
 * Frame-rate independent trailing inertia for portfolio tile straightening.
 */
export function stepTrailingInertia(
  current: number,
  target: number,
  dt: number,
  baseFactor = 0.14
): number {
  const safeDt = clamp(dt, 0.0001, 0.05);
  const trail = 1 - Math.pow(1 - baseFactor, safeDt * 60);
  const next = lerp(current, target, trail);
  return Math.abs(next - target) < 0.005 ? target : next;
}

export function computeIntroClipPath(growProgress: number, isMobile: boolean): string {
  const eased = easeInOutCubic(clamp(growProgress, 0, 1));
  const startV = isMobile ? 28 : 26;
  const startH = isMobile ? 22 : 39;
  const v = lerp(startV, 0, eased);
  const h = lerp(startH, 0, eased);
  const r = lerp(8, 0, eased);
  return `inset(${v.toFixed(3)}% ${h.toFixed(3)}% ${v.toFixed(3)}% ${h.toFixed(3)}% round ${r.toFixed(2)}px)`;
}

export type HeaderTheme = 'light' | 'dark';

export interface OpeningStageState {
  progress: number;
  openingHeaderTheme: HeaderTheme;
  heroUiY: number;
  heroUiOpacity: number;
  heroPointerEvents: 'auto' | 'none';
  giantWordY: number;
  giantWordOpacity: number;
  heroBgScale: number;
  heroBgDim: number;
  panelYVh: number;
  panelOpacity: number;
  panelPointerEvents: 'auto' | 'none';
  panelRadiusPx: number;
  panelHeaderOpacity: number;
  panelHeaderY: number;
  portfolioGridOpacity: number;
  portfolioGridY: number;
  tileLeftRotTarget: number;
  tileRightRotTarget: number;
  tileDarkX: number;
  tileDarkOpacity: number;
}

/**
 * Maps normalized progress P ∈ [0, 1] of the pinned opening sequence
 * (Hero Cinema -> Rising Alabaster Portfolio Panel) to GPU transforms.
 */
export function computeOpeningState(rawProgress: number, isMobile: boolean): OpeningStageState {
  const P = clamp(rawProgress, 0, 1);

  // Header turns dark ink as soon as the alabaster panel reaches the top bar
  const openingHeaderTheme: HeaderTheme = P >= 0.44 ? 'dark' : 'light';

  // Hero exit (0.02 -> 0.46)
  const heroExit = invLerp(0.02, 0.46, P);
  const heroExitEased = easeOutCubic(heroExit);
  const heroUiY = lerp(0, -84, heroExitEased);
  const heroUiOpacity = clamp(1 - heroExit * 1.25, 0, 1);
  const heroPointerEvents = P < 0.34 ? 'auto' : 'none';
  const giantWordY = lerp(0, -54, heroExitEased);
  const giantWordOpacity = clamp(1 - heroExit * 1.15, 0, 1);
  const heroBgScale = lerp(1, 1.07, invLerp(0, 0.65, P));
  const heroBgDim = lerp(1, 0.32, invLerp(0.10, 0.56, P));

  // Alabaster Panel rise (0.06 -> 0.58), docking seamlessly at 0vh
  const panelEnter = easeOutCubic(invLerp(0.06, 0.58, P));
  const panelYVh = lerp(102, 0, panelEnter);
  const panelOpacity = P < 0.04 ? 0 : 1;
  const panelPointerEvents = P >= 0.38 ? 'auto' : 'none';
  const panelRadiusPx = lerp(28, 0, invLerp(0.46, 0.62, P));

  // Staggered inner fade-in for .panel-header (0.24 -> 0.50) and .portfolio-grid (0.32 -> 0.60)
  const panelHeaderReveal = easeOutCubic(invLerp(0.24, 0.50, P));
  const panelHeaderOpacity = clamp(panelHeaderReveal, 0, 1);
  const panelHeaderY = lerp(24, 0, panelHeaderReveal);

  const portfolioGridReveal = easeOutCubic(invLerp(0.32, 0.60, P));
  const portfolioGridOpacity = clamp(portfolioGridReveal, 0, 1);
  const portfolioGridY = lerp(30, 0, portfolioGridReveal);

  // Portfolio tiles straighten (0.30 -> 0.64) & dark manifesto block slides in
  const settle = easeOutCubic(invLerp(0.30, 0.64, P));
  const tileLeftRotTarget = isMobile ? 0 : lerp(-8, 0, settle);
  const tileRightRotTarget = isMobile ? 0 : lerp(8, 0, settle);
  const tileDarkX = isMobile ? 0 : lerp(76, 0, settle);
  const tileDarkOpacity = clamp(invLerp(0.30, 0.56, P), 0, 1);

  return {
    progress: P,
    openingHeaderTheme,
    heroUiY,
    heroUiOpacity,
    heroPointerEvents,
    giantWordY,
    giantWordOpacity,
    heroBgScale,
    heroBgDim,
    panelYVh,
    panelOpacity,
    panelPointerEvents,
    panelRadiusPx,
    panelHeaderOpacity,
    panelHeaderY,
    portfolioGridOpacity,
    portfolioGridY,
    tileLeftRotTarget,
    tileRightRotTarget,
    tileDarkX,
    tileDarkOpacity,
  };
}

export interface SectionSurfaceBand {
  id: string;
  top: number;
  bottom: number;
  surface: 'obsidian' | 'alabaster';
}

/**
 * Resolves header contrast theme ('light' ink on obsidian, 'dark' ink on alabaster)
 * based on whichever band spans the header probe line (default y = 38px).
 */
export function resolveHeaderThemeFromBands(
  bands: SectionSurfaceBand[],
  probeY = 38
): HeaderTheme {
  for (const band of bands) {
    if (band.top <= probeY && band.bottom > probeY) {
      return band.surface === 'alabaster' ? 'dark' : 'light';
    }
  }
  return 'light';
}

const SCRAMBLE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/**
 * Deterministic left-to-right scramble/decode character animation over totalFrames (default 16).
 */
export function getScrambledText(target: string, frame: number, totalFrames = 16): string {
  if (frame >= totalFrames) return target;
  const clampedFrame = clamp(frame, 0, totalFrames);
  const revealCount = Math.floor((clampedFrame / totalFrames) * target.length);

  let out = '';
  for (let i = 0; i < target.length; i++) {
    const ch = target[i];
    if (ch === ' ' || ch === '&' || ch === '—' || ch === '-' || i < revealCount) {
      out += ch;
    } else {
      const idx = (i * 11 + clampedFrame * 7 + target.charCodeAt(i)) % SCRAMBLE_ALPHABET.length;
      out += SCRAMBLE_ALPHABET[idx];
    }
  }
  return out;
}

export interface DiagnosticFormInput {
  name: string;
  company: string;
  scope: string;
}

export interface DiagnosticValidationResult {
  valid: boolean;
  errors: {
    name?: string;
    company?: string;
  };
}

export function validateDiagnosticForm(input: DiagnosticFormInput): DiagnosticValidationResult {
  const errors: DiagnosticValidationResult['errors'] = {};
  if (!input.name.trim()) {
    errors.name = 'Informe seu nome para iniciarmos o diagnóstico.';
  } else if (input.name.trim().length < 2) {
    errors.name = 'Digite ao menos 2 caracteres no seu nome.';
  }

  if (!input.company.trim()) {
    errors.company = 'Informe sua empresa ou segmento de atuação.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildDiagnosticWhatsAppUrl(input: DiagnosticFormInput): string {
  const name = input.name.trim();
  const company = input.company.trim();
  const scope = input.scope.trim();
  const message = `Olá, Agência KemaLab! Meu nome é ${name}, da ${company}. Gostaria de solicitar um diagnóstico comercial para: ${scope}.`;
  return buildWhatsAppUrl(message);
}
