import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDiagnosticWhatsAppUrl,
  computeIntroClipPath,
  computeOpeningState,
  getScrambledText,
  resolveHeaderThemeFromBands,
  stepCriticallyDampedSpring,
  stepTrailingInertia,
  validateDiagnosticForm,
} from './choreography';

test('critically damped spring converges smoothly toward target without overshoot', () => {
  let state = { value: 0, velocity: 0 };
  const target = 1000;
  for (let i = 0; i < 180; i++) {
    state = stepCriticallyDampedSpring(state, target, 1 / 60, 6.4);
    assert.ok(state.value <= target + 0.01, `expected no overshoot, got ${state.value}`);
  }
  assert.ok(Math.abs(state.value - target) < 1, `expected convergence near ${target}, got ${state.value}`);
});

test('reduced motion spring (omega=40) converges rapidly', () => {
  let state = { value: 0, velocity: 0 };
  for (let i = 0; i < 20; i++) {
    state = stepCriticallyDampedSpring(state, 500, 1 / 60, 40);
  }
  assert.ok(Math.abs(state.value - 500) < 0.5);
});

test('trailing inertia smoothly approaches target angle', () => {
  let angle = -8;
  for (let i = 0; i < 45; i++) {
    angle = stepTrailingInertia(angle, 0, 1 / 60);
  }
  assert.ok(Math.abs(angle) < 0.05);
});

test('intro clip-path expands from centered inset to full-bleed 0%', () => {
  const startDesktop = computeIntroClipPath(0, false);
  const startMobile = computeIntroClipPath(0, true);
  const endDesktop = computeIntroClipPath(1, false);
  assert.equal(startDesktop, 'inset(26.000% 39.000% 26.000% 39.000% round 8.00px)');
  assert.equal(startMobile, 'inset(28.000% 22.000% 28.000% 22.000% round 8.00px)');
  assert.equal(endDesktop, 'inset(0.000% 0.000% 0.000% 0.000% round 0.00px)');
});

test('opening choreography transitions cleanly from monumental Hero to docked Alabaster Portfolio panel', () => {
  const hero = computeOpeningState(0, false);
  assert.equal(hero.openingHeaderTheme, 'light');
  assert.equal(hero.heroUiOpacity, 1);
  assert.equal(hero.giantWordOpacity, 1);
  assert.equal(hero.panelYVh, 102);

  const mid = computeOpeningState(0.42, false);
  assert.ok(mid.panelHeaderOpacity > mid.portfolioGridOpacity, 'header fades in ahead of portfolio grid');
  assert.ok(mid.panelHeaderOpacity > 0 && mid.panelHeaderOpacity < 1);
  assert.ok(mid.portfolioGridOpacity > 0 && mid.portfolioGridOpacity < 1);

  const docked = computeOpeningState(0.75, false);
  assert.equal(docked.openingHeaderTheme, 'dark');
  assert.equal(docked.panelYVh, 0);
  assert.equal(docked.panelRadiusPx, 0);
  assert.equal(docked.panelHeaderOpacity, 1);
  assert.equal(docked.portfolioGridOpacity, 1);
  assert.equal(docked.tileLeftRotTarget, 0);
  assert.equal(docked.tileRightRotTarget, 0);
});

test('mobile opening choreography disables desktop tile rotation tilt', () => {
  const enteringPortfolio = computeOpeningState(0.36, true);
  assert.equal(enteringPortfolio.tileLeftRotTarget, 0);
  assert.equal(enteringPortfolio.tileRightRotTarget, 0);
  assert.equal(enteringPortfolio.tileDarkX, 0);
});

test('header theme resolves dynamically from light alabaster and dark obsidian section bands', () => {
  const bands = [
    { id: 'proof', top: -400, bottom: 260, surface: 'alabaster' as const },
    { id: 'strata', top: 260, bottom: 1100, surface: 'obsidian' as const },
  ];
  assert.equal(resolveHeaderThemeFromBands(bands, 38), 'dark');

  const scrolledBands = [
    { id: 'proof', top: -800, bottom: -10, surface: 'alabaster' as const },
    { id: 'strata', top: -10, bottom: 820, surface: 'obsidian' as const },
  ];
  assert.equal(resolveHeaderThemeFromBands(scrolledBands, 38), 'light');
});

test('scramble decoder preserves spaces and resolves cleanly at final frame', () => {
  const target = 'DESIGN EDITORIAL & CONVERSÃO';
  const mid = getScrambledText(target, 6, 16);
  assert.equal(mid.length, target.length);
  assert.notEqual(mid, target);
  assert.equal(getScrambledText(target, 16, 16), target);
});

test('diagnostic form validation rejects empty fields and formats exact WhatsApp URL when valid', () => {
  const invalid = validateDiagnosticForm({ name: ' ', company: '', scope: 'Automação & CRM' });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.company);

  const valid = validateDiagnosticForm({
    name: 'Mariana Costa',
    company: 'Clínica Aurum',
    scope: 'Automação & CRM',
  });
  assert.equal(valid.valid, true);

  const url = buildDiagnosticWhatsAppUrl({
    name: 'Mariana Costa',
    company: 'Clínica Aurum',
    scope: 'Automação & CRM',
  });
  assert.ok(url.startsWith('https://wa.me/5511966524658?text='));
  assert.ok(decodeURIComponent(url).includes('Mariana Costa'));
  assert.ok(decodeURIComponent(url).includes('Clínica Aurum'));
  assert.ok(decodeURIComponent(url).includes('Automação & CRM'));
});
