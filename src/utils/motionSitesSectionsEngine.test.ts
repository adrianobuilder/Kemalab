import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseMetricSpec,
  formatAnimatedMetric,
  computeMarqueeVelocity,
  computeStrataDeckTransforms,
  computeTimelineSpineProgress,
  computeManifestoWordOpacity,
  computeCronogramaRuler,
  computeAtelierDeckTransforms,
} from './motionSitesSectionsEngine';

test('parseMetricSpec and formatAnimatedMetric interpolate Portuguese agency metrics cleanly', () => {
  const m1 = parseMetricSpec('42+');
  assert.equal(formatAnimatedMetric(m1, 0), '0+');
  assert.equal(formatAnimatedMetric(m1, 1), '42+');

  const m2 = parseMetricSpec('3,1×');
  assert.equal(formatAnimatedMetric(m2, 0), '0,0×');
  assert.equal(formatAnimatedMetric(m2, 1), '3,1×');

  const m3 = parseMetricSpec('< 10s');
  assert.equal(formatAnimatedMetric(m3, 0), '< 0s');
  assert.equal(formatAnimatedMetric(m3, 1), '< 10s');

  const m4 = parseMetricSpec('7 dias');
  assert.equal(formatAnimatedMetric(m4, 1), '7 dias');
});

test('computeMarqueeVelocity slows on hover, boosts with scroll, and stops under reduced motion', () => {
  const normal = computeMarqueeVelocity(-44, 0, false, false);
  const hovered = computeMarqueeVelocity(-44, 0, true, false);
  const boosted = computeMarqueeVelocity(-44, 600, false, false);
  const reduced = computeMarqueeVelocity(-44, 600, false, true);

  assert.equal(normal, -44);
  assert.ok(Math.abs(hovered) < Math.abs(normal));
  assert.ok(Math.abs(boosted) > Math.abs(normal));
  assert.equal(reduced, 0);
});

test('computeStrataDeckTransforms elevates active layer and parts neighboring planes in 3D space', () => {
  const deck = computeStrataDeckTransforms(1, 0.5, -0.5, false);
  assert.equal(deck.layers[1].isActive, true);
  assert.equal(deck.layers[1].opacity, 1);
  assert.ok(deck.layers[0].opacity < 1);
  assert.ok(deck.layers[2].opacity < 1);
  assert.ok(deck.layers[0].translateZ > deck.layers[2].translateZ);
  assert.ok(deck.stageRotateY > 0);

  const reduced = computeStrataDeckTransforms(0, 1, 1, true);
  assert.equal(reduced.stageRotateY, 0);
});

test('computeTimelineSpineProgress maps viewport scroll into [0, 1] and phase index 0..3', () => {
  const start = computeTimelineSpineProgress(900, 900, 600, 4);
  assert.equal(start.progress, 0);
  assert.equal(start.activePhaseIndex, 0);

  const mid = computeTimelineSpineProgress(477, 900, 600, 4);
  assert.ok(mid.progress > 0.4 && mid.progress < 0.6);
  assert.equal(mid.activePhaseIndex, 2);

  const end = computeTimelineSpineProgress(-200, 900, 600, 4);
  assert.equal(end.progress, 1);
  assert.equal(end.activePhaseIndex, 3);
});

test('computeManifestoWordOpacity sweeps smoothly from 0.22 to 1.0 across words', () => {
  const firstAtStart = computeManifestoWordOpacity(0, 20, 0);
  const lastAtStart = computeManifestoWordOpacity(19, 20, 0);
  const firstAtMid = computeManifestoWordOpacity(0, 20, 0.5);
  const lastAtEnd = computeManifestoWordOpacity(19, 20, 1);

  assert.equal(firstAtStart, 0.22);
  assert.equal(lastAtStart, 0.22);
  assert.equal(firstAtMid, 1);
  assert.equal(lastAtEnd, 1);
});

test('computeCronogramaRuler maps project day ranges to clean Gantt percentages', () => {
  const p1 = computeCronogramaRuler(1, 2, 16);
  assert.equal(p1.startPct, 0);
  assert.equal(p1.widthPct, 12.5);
  assert.equal(p1.completionPct, 12.5);

  const p3 = computeCronogramaRuler(6, 14, 16);
  assert.equal(p3.startPct, 31.25);
  assert.equal(p3.completionPct, 87.5);
  assert.equal(p3.widthPct, 56.25);

  const p4 = computeCronogramaRuler(14, 16, 16);
  assert.equal(p4.completionPct, 100);
});

test('computeAtelierDeckTransforms puts active photo plate in front and fans trailing plates', () => {
  const plates = computeAtelierDeckTransforms(1, 3, false);
  assert.equal(plates[1].isFront, true);
  assert.equal(plates[1].zIndex, 3);
  assert.equal(plates[1].rotateDeg, 0);
  assert.equal(plates[1].scale, 1);

  assert.equal(plates[2].stackDepth, 1);
  assert.equal(plates[2].zIndex, 2);
  assert.ok(plates[2].rotateDeg > 0);

  assert.equal(plates[0].stackDepth, 2);
  assert.equal(plates[0].zIndex, 1);
  assert.ok(plates[0].scale < plates[2].scale);

  const reduced = computeAtelierDeckTransforms(0, 3, true);
  assert.equal(reduced[1].rotateDeg, 0);
  assert.equal(reduced[2].rotateDeg, 0);
});
