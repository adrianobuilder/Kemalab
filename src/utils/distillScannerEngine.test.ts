import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DISTILL_TESTIMONIAL_CARDS,
  DISSOLVE_PALETTE,
  distillHash,
  wrapCardX,
  computeScannerLineX,
  computeInitialBeltOffset,
  computeBeltOffsetForCard,
  computeBeltStep,
  computeCardSlice,
  computePixelDissolveProbability,
  pickDissolvePaletteColor,
  formatSavedCounter,
  computeSavedPercent,
} from './distillScannerEngine';

test('distillHash is deterministic and strictly bounded in [0, 1)', () => {
  const a = distillHash(12, 34, 2);
  const b = distillHash(12, 34, 2);
  const c = distillHash(13, 34, 2);
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.ok(a >= 0 && a < 1);
  assert.ok(c >= 0 && c < 1);
});

test('wrapCardX wraps cards seamlessly around the full conveyor period', () => {
  const span = 730;
  const count = DISTILL_TESTIMONIAL_CARDS.length;
  const initialOff = computeInitialBeltOffset(1440, 662);
  const x0 = wrapCardX(initialOff, 0, span, count);
  assert.ok(x0 > 0 && x0 < 720, 'Card 0 starts partially past the center scanner line');

  // Moving far left wraps back around to the right side cleanly
  const wrapped = wrapCardX(initialOff - span * count, 0, span, count);
  assert.ok(Math.abs(wrapped - x0) < 0.001);
});

test('computeBeltOffsetForCard positions any target card cleanly on the scanner sweet spot', () => {
  const span = 730;
  const count = DISTILL_TESTIMONIAL_CARDS.length;
  const targetIdx = 6;
  const targetOff = computeBeltOffsetForCard(targetIdx, 1440, 662, span);
  const x = wrapCardX(targetOff, targetIdx, span, count);
  const slice = computeCardSlice(x, 662, 720);
  assert.equal(slice.cut, 0);
  assert.equal(slice.isCrossing, false);
  assert.ok(x > 720 && x < 760);
});

test('responsive scanner framing keeps focused cards unobstructed inside phone and tablet viewports', () => {
  const count = DISTILL_TESTIMONIAL_CARDS.length;

  // Small phone (360px, card 310px wide)
  const phoneLine = computeScannerLineX(360);
  assert.equal(phoneLine, 29);
  const phoneSpan = 310 + 25.2;
  const phoneOff = computeBeltOffsetForCard(3, 360, 310, phoneSpan);
  const phoneX = wrapCardX(phoneOff, 3, phoneSpan, count);
  assert.ok(phoneX > phoneLine, 'Phone card starts right of scanner beam');
  assert.ok(phoneX + 310 <= 360, 'Phone card fits completely inside 360px viewport');
  assert.equal(computeCardSlice(phoneX, 310, phoneLine).cut, 0);

  // Tablet portrait (768px, card 522px wide)
  const tabletLine = computeScannerLineX(768);
  assert.equal(tabletLine, 154);
  const tabletSpan = 522 + 42.24;
  const tabletOff = computeBeltOffsetForCard(5, 768, 522, tabletSpan);
  const tabletX = wrapCardX(tabletOff, 5, tabletSpan, count);
  assert.ok(tabletX > tabletLine, 'Tablet card starts right of scanner beam');
  assert.ok(tabletX + 522 <= 768, 'Tablet card fits completely inside 768px viewport');
  assert.equal(computeCardSlice(tabletX, 522, tabletLine).cut, 0);

  // Desktop (>1024px) stays centered at 50%
  assert.equal(computeScannerLineX(1440), 720);
});

test('computeBeltStep slows down on hover and halts auto-drift under reduced motion', () => {
  const base = computeBeltStep(
    { off: 0, vel: -108, hover: 0 },
    { dt: 0.016, viewportWidth: 1440, isHovered: false, isDragging: false, reducedMotion: false },
  );
  assert.ok(base.off < 0);
  assert.equal(base.hover, 0);

  // Under sustained hover, velocity eases toward 35% of auto speed (-37.8 px/s at 1440)
  let state = { off: 0, vel: -108, hover: 0 };
  for (let i = 0; i < 180; i++) {
    state = computeBeltStep(state, {
      dt: 0.016,
      viewportWidth: 1440,
      isHovered: true,
      isDragging: false,
      reducedMotion: false,
    });
  }
  assert.ok(state.hover > 0.99);
  assert.ok(Math.abs(state.vel - -108 * 0.35) < 1.5);

  // Reduced motion has zero auto speed
  const rm = computeBeltStep(
    { off: 120, vel: 0, hover: 0 },
    { dt: 0.016, viewportWidth: 1440, isHovered: false, isDragging: false, reducedMotion: true },
  );
  assert.equal(rm.vel, 0);
  assert.equal(rm.off, 120);
});

test('computeCardSlice measures exact cut, crossing state, and right-edge bounds', () => {
  const before = computeCardSlice(800, 660, 720);
  assert.equal(before.cut, 0);
  assert.equal(before.isCrossing, false);
  assert.equal(before.hasLeftReveal, false);

  const mid = computeCardSlice(500, 660, 720);
  assert.equal(mid.cut, 220);
  assert.equal(mid.isCrossing, true);
  assert.equal(mid.rightEdgePastLine, true);
  assert.ok(Math.abs(mid.progress - 220 / 660) < 0.0001);

  const after = computeCardSlice(0, 660, 720);
  assert.equal(after.cut, 660);
  assert.equal(after.isCrossing, false);
  assert.equal(after.rightEdgePastLine, false);
});

test('pixel dissolve probability and white-hot edge palette match Distill curve', () => {
  assert.equal(computePixelDissolveProbability(0, 200), 1);
  assert.equal(computePixelDissolveProbability(200, 200), 0);
  assert.ok(computePixelDissolveProbability(100, 200) < 0.5);

  const hotEdgeColor = pickDissolvePaletteColor(4, 0.1);
  assert.ok(
    hotEdgeColor === DISSOLVE_PALETTE[4] ||
      hotEdgeColor === DISSOLVE_PALETTE[5] ||
      hotEdgeColor === DISSOLVE_PALETTE[6],
  );

  const deepColor = pickDissolvePaletteColor(80, 0.1);
  assert.equal(deepColor, DISSOLVE_PALETTE[0]);
});

test('counter formatter uses true Unicode minus and verifies all 8 attributable testimonials', () => {
  assert.equal(formatSavedCounter(48193), '\u221248,193');
  assert.equal(formatSavedCounter(0), '\u22120');

  assert.equal(DISTILL_TESTIMONIAL_CARDS.length, 8);
  const first = DISTILL_TESTIMONIAL_CARDS[0];
  assert.equal(computeSavedPercent(first.originalTokens, first.distilledTokens), 91);

  for (const card of DISTILL_TESTIMONIAL_CARDS) {
    assert.ok(card.author.trim().length > 3);
    assert.ok(card.role.trim().length > 2);
    assert.ok(card.company.trim().length > 2);
    assert.ok(card.quote.trim().length > 40);
    assert.ok(card.outcome.trim().length > 10);
    assert.ok(card.originalTokens > card.distilledTokens);
  }
});
