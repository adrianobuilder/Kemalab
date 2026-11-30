import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLumenProcessState,
  easeOutCubicLumen,
  lerpRect,
} from './lumenProcessEngine.ts';

test('computeLumenProcessState rises from offscreen to peek to full docked editorial grid', () => {
  const start = computeLumenProcessState(0, false);
  assert.equal(start.panelTopVh, 100);
  assert.equal(start.gridProgress, 0);
  assert.equal(start.tileLeftRotTarget, -12);
  assert.equal(start.tileRightRotTarget, 12);
  assert.equal(start.textCardTargetK, 0);
  assert.equal(start.panelCoversHeader, false);

  const peek = computeLumenProcessState(0.375, false);
  assert.ok(peek.panelTopVh > 55 && peek.panelTopVh < 70, 'Panel should peek over bottom ~37.5%');
  assert.equal(peek.gridProgress, 0);
  assert.equal(peek.copyCenteredOpacity, 1);
  assert.equal(peek.copyLeftOpacity, 0);

  const midGrid = computeLumenProcessState(0.65, false);
  assert.ok(midGrid.gridProgress > 0.45 && midGrid.gridProgress < 0.6);
  assert.ok(midGrid.tileLeftRotTarget > -12 && midGrid.tileLeftRotTarget < 0);
  assert.ok(midGrid.textCardTargetK > 0.3 && midGrid.textCardTargetK < 0.6);
  assert.equal(midGrid.copyLeftOpacity, 1);

  const docked = computeLumenProcessState(0.95, false);
  assert.equal(docked.panelTopVh, 0);
  assert.equal(docked.panelRadiusPx, 0);
  assert.equal(docked.gridProgress, 1);
  assert.equal(docked.titleScale, 1);
  assert.equal(docked.tileLeftRotTarget, 0);
  assert.equal(docked.tileRightRotTarget, 0);
  assert.equal(docked.textCardTargetK, 1);
  assert.equal(docked.panelCoversHeader, true);
});

test('computeLumenProcessState disables tile tilt on mobile', () => {
  const mobileStart = computeLumenProcessState(0.375, true);
  assert.equal(mobileStart.tileLeftRotTarget, 0);
  assert.equal(mobileStart.tileRightRotTarget, 0);
});

test('lerpRect interpolates panel-local tile geometry accurately', () => {
  const from = { left: 100, top: 120, width: 144, height: 144 };
  const to = { left: 24, top: 128, width: 774, height: 600 };
  const half = lerpRect(from, to, 0.5);
  assert.equal(half.left, 62);
  assert.equal(half.top, 124);
  assert.equal(half.width, 459);
  assert.equal(half.height, 372);
  assert.equal(easeOutCubicLumen(1), 1);
});
