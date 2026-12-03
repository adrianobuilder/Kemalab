import test from 'node:test';
import assert from 'node:assert/strict';
import {
  KEMALAB_LETTER_DELAYS,
  KEMALAB_WORD,
  buildGlideKeyframes,
  cleanGreenFringePixel,
  computeEmbersDiveState,
  computeGlideSettleFraction,
  isMobileViewport,
  parseMp4VideoTrack,
  shouldLoadDeferredHeroMedia,
  smoothstep,
} from './embersEngine.ts';

test('smoothstep bounds and midpoint are exact', () => {
  assert.equal(smoothstep(0.1, 0.38, 0.05), 0);
  assert.equal(smoothstep(0.1, 0.38, 0.4), 1);
  assert.ok(Math.abs(smoothstep(0.1, 0.38, 0.24) - 0.5) < 0.001);
});

test('cleanGreenFringePixel removes green matting spill while preserving charcoal rock pixels', () => {
  // Neutral dark charcoal rock (g <= max(r, b)) should remain untouched
  const rock = cleanGreenFringePixel(40, 35, 38, 255);
  assert.deepEqual(rock, [40, 35, 38, 255]);

  // Strong green fringe pixel should lose alpha and clamp green channel
  const fringe = cleanGreenFringePixel(20, 220, 20, 255);
  assert.equal(fringe[3], 0);
  assert.ok(fringe[1] <= Math.round(20 * 0.96));

  // Transparent pixel stays transparent
  assert.deepEqual(cleanGreenFringePixel(0, 255, 0, 0), [0, 255, 0, 0]);
});

test('computeGlideSettleFraction follows exact Embers Foundry piecewise glide-then-settle curve', () => {
  assert.equal(computeGlideSettleFraction(0), 1);
  assert.ok(Math.abs(computeGlideSettleFraction(0.2) - (1 - 1.506 * 0.2)) < 0.0001);
  assert.ok(Math.abs(computeGlideSettleFraction(0.47) - 0.293) < 0.001);
  assert.ok(computeGlideSettleFraction(1.0) < 0.05);
  assert.equal(computeGlideSettleFraction(1.8), 0);
});

test('buildGlideKeyframes produces 55 frames with exact 0 terminal transform on enter and full offset on reverse', () => {
  const enter = buildGlideKeyframes(900, false);
  assert.equal(enter.length, 55);
  assert.equal(enter[0].offset, 0);
  assert.equal(enter[54].offset, 1);
  assert.equal(enter[0].transform, 'translate3d(0, 900.00px, 0)');
  assert.equal(enter[54].transform, 'translate3d(0, 0.00px, 0)');

  const exit = buildGlideKeyframes(900, true);
  assert.equal(exit.length, 55);
  assert.equal(exit[0].transform, 'translate3d(0, 0.00px, 0)');
  assert.equal(exit[54].transform, 'translate3d(0, 900.00px, 0)');
});

test('KEMALAB wordmark letters and staggered delays align 1:1', () => {
  assert.equal(KEMALAB_WORD.join(''), 'KEMALAB');
  assert.equal(KEMALAB_WORD.length, KEMALAB_LETTER_DELAYS.length);
  assert.equal(KEMALAB_LETTER_DELAYS[0], 0);
  assert.ok(KEMALAB_LETTER_DELAYS[4] < KEMALAB_LETTER_DELAYS[2]);
});

test('computeEmbersDiveState drives continuous exponential inward zoom from Hero into Section 2', () => {
  const start = computeEmbersDiveState(0, 900);
  assert.equal(start.heroPlateScale, 1);
  assert.equal(start.heroPlateOpacity, 1);
  assert.equal(start.moundLeftX, 0);
  assert.equal(start.moundRightX, 0);
  assert.equal(start.s2PlateOpacity, 0);
  assert.equal(start.h1Interactive, true);
  assert.equal(start.s2Interactive, false);

  const mid = computeEmbersDiveState(0.38, 900);
  assert.ok(mid.heroPlateScale > 1.8, 'Hero background should zoom significantly inward mid-dive');
  assert.ok(mid.moundLeftX < -30 && mid.moundRightX > 30, 'Mounds should part outward during dive');
  assert.ok(mid.s2PlateOpacity > 0.3 && mid.s2PlateScale > 0.42 && mid.s2PlateScale < 1);

  const end = computeEmbersDiveState(1, 900);
  assert.ok(end.heroPlateScale > 4.2);
  assert.equal(end.heroPlateOpacity, 0);
  assert.ok(Math.abs(end.s2PlateScale - 1) < 0.002);
  assert.equal(end.s2PlateOpacity, 1);
  assert.equal(end.s2TitleOpacity, 1);
  assert.equal(end.s2CardOpacities[2], 1);
  assert.equal(end.s2Interactive, true);
  assert.equal(end.h1Interactive, false);
});

test('parseMp4VideoTrack safely returns null on empty or malformed buffers', () => {
  assert.equal(parseMp4VideoTrack(new ArrayBuffer(8)), null);
  assert.equal(parseMp4VideoTrack(new ArrayBuffer(128)), null);
});

test('mobile lazy media gating defers high-res hero assets until the first scroll frame on mobile', () => {
  assert.equal(isMobileViewport(1440, false), false);
  assert.equal(isMobileViewport(390, false), true);
  assert.equal(isMobileViewport(768, false), true);
  assert.equal(isMobileViewport(1024, true), true);

  // Desktop loads high-res secondary assets eagerly at scrollY = 0
  assert.equal(
    shouldLoadDeferredHeroMedia({
      viewportWidth: 1440,
      isCoarsePointer: false,
      scrollY: 0,
      hasDetectedScrollFrame: false,
    }),
    true
  );

  // Mobile defers high-res secondary assets before the first scroll frame
  assert.equal(
    shouldLoadDeferredHeroMedia({
      viewportWidth: 390,
      isCoarsePointer: true,
      scrollY: 0,
      hasDetectedScrollFrame: false,
    }),
    false
  );

  // Mobile unlocks immediately once the first scroll frame is detected
  assert.equal(
    shouldLoadDeferredHeroMedia({
      viewportWidth: 390,
      isCoarsePointer: true,
      scrollY: 0,
      hasDetectedScrollFrame: true,
    }),
    true
  );

  // Mobile restores immediately when loaded mid-page (scrollY > 0)
  assert.equal(
    shouldLoadDeferredHeroMedia({
      viewportWidth: 390,
      isCoarsePointer: false,
      scrollY: 24,
      hasDetectedScrollFrame: false,
    }),
    true
  );
});
