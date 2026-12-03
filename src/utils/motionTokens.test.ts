import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MODAL_ENTRY_SCALE,
  MOTION_DURATIONS,
  MOTION_EASINGS,
  MOTION_SPRINGS,
  PRESS_ACTIVE_SCALE,
  resolveIndicatorTransition,
  resolveSurfaceEntry,
  resolveUiTransition,
} from './motionTokens';

test('UI animation durations remain snappy (< 300ms) while editorial stays restrained', () => {
  assert.ok(MOTION_DURATIONS.micro < 0.2);
  assert.ok(MOTION_DURATIONS.fast <= 0.22);
  assert.ok(MOTION_DURATIONS.ui < 0.3);
  assert.ok(MOTION_DURATIONS.editorial <= 0.55);
});

test('primary entrance easing is a strong ease-out curve (y1 >= 0.9, x1 <= 0.35)', () => {
  const [x1, y1, x2, y2] = MOTION_EASINGS.easeOutStrong;
  assert.ok(x1 <= 0.35);
  assert.ok(y1 >= 0.9);
  assert.ok(x2 <= 0.4);
  assert.equal(y2, 1);
});

test('modals and press feedback never scale from zero', () => {
  assert.ok(MODAL_ENTRY_SCALE >= 0.94 && MODAL_ENTRY_SCALE < 1);
  assert.ok(PRESS_ACTIVE_SCALE >= 0.95 && PRESS_ACTIVE_SCALE < 1);
});

test('resolveUiTransition collapses duration under prefers-reduced-motion', () => {
  const normal = resolveUiTransition('ui', false);
  const reduced = resolveUiTransition('ui', true);
  assert.equal(normal.duration, MOTION_DURATIONS.ui);
  assert.equal(reduced.duration, 0.01);
});

test('resolveIndicatorTransition returns spring normally and instant fallback under reduced motion', () => {
  const normal = resolveIndicatorTransition(false);
  const reduced = resolveIndicatorTransition(true);
  assert.equal(normal, MOTION_SPRINGS.indicator);
  assert.deepEqual(reduced, { duration: 0.01 });
});

test('resolveSurfaceEntry removes spatial travel under reduced motion', () => {
  const normal = resolveSurfaceEntry(false, 12);
  const reduced = resolveSurfaceEntry(true, 12);
  assert.deepEqual(normal.initial, { opacity: 0, y: 12, scale: MODAL_ENTRY_SCALE });
  assert.deepEqual(reduced.initial, { opacity: 0 });
});
