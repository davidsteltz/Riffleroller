import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MIN_LOUPE_ZOOM,
  MAX_LOUPE_ZOOM,
  clampLoupeZoom,
  getNextLoupeZoomCycle,
  computeLoupePanLimits,
  clampLoupePan,
  computeAnchoredLoupePan,
  computeDoubleTapLoupeZoom,
  formatLoupeZoomPercentage,
  resolveLoupeSwipeLock,
  computeLoupeSwipeDragState,
  evaluateLoupeSwipe,
  didLoupeSwipeHitBoundary,
} from './cardPanZoom';

test('clampLoupeZoom enforces 100% (1.0x) to 500% (5.0x) range', () => {
  assert.equal(clampLoupeZoom(0.5), 1.0);
  assert.equal(clampLoupeZoom(1.0), 1.0);
  assert.equal(clampLoupeZoom(2.5), 2.5);
  assert.equal(clampLoupeZoom(5.0), 5.0);
  assert.equal(clampLoupeZoom(6.5), 5.0);
  assert.equal(clampLoupeZoom(Number.NaN), 1.0);
});

test('getNextLoupeZoomCycle cycles cleanly 100% -> 250% -> 500% -> 100%', () => {
  assert.equal(getNextLoupeZoomCycle(1.0), 2.5);
  assert.equal(getNextLoupeZoomCycle(1.5), 2.5);
  assert.equal(getNextLoupeZoomCycle(2.5), 5.0);
  assert.equal(getNextLoupeZoomCycle(3.5), 5.0);
  assert.equal(getNextLoupeZoomCycle(5.0), 1.0);
  assert.equal(getNextLoupeZoomCycle(4.8), 1.0);
});

test('computeLoupePanLimits calculates exact bounds per zoom factor', () => {
  // At 100% zoom: no pan room
  const at1x = computeLoupePanLimits(275, 387, 1.0);
  assert.equal(at1x.maxPanX, 0);
  assert.equal(at1x.maxPanY, 0);

  // At 250% zoom (2.5x): max pan is (width * 1.5)/2
  const at25x = computeLoupePanLimits(200, 300, 2.5);
  assert.equal(at25x.maxPanX, 150); // (200 * 1.5)/2 = 150
  assert.equal(at25x.maxPanY, 225); // (300 * 1.5)/2 = 225

  // At 500% zoom (5.0x): max pan is (width * 4.0)/2
  const at5x = computeLoupePanLimits(200, 300, 5.0);
  assert.equal(at5x.maxPanX, 400); // (200 * 4)/2 = 400
  assert.equal(at5x.maxPanY, 600); // (300 * 4)/2 = 600
});

test('clampLoupePan prevents panning outside card boundaries', () => {
  const frameWidth = 200;
  const frameHeight = 300;
  const zoom = 2.5; // limits are 150, 225

  // Inside bounds
  assert.deepEqual(clampLoupePan(50, -50, frameWidth, frameHeight, zoom), { x: 50, y: -50 });

  // Beyond positive limits
  assert.deepEqual(clampLoupePan(200, 300, frameWidth, frameHeight, zoom), { x: 150, y: 225 });

  // Beyond negative limits
  assert.deepEqual(clampLoupePan(-200, -300, frameWidth, frameHeight, zoom), { x: -150, y: -225 });

  // At 1.0x zoom: always 0,0
  assert.deepEqual(clampLoupePan(100, 100, frameWidth, frameHeight, 1.0), { x: 0, y: 0 });
});

test('computeAnchoredLoupePan preserves the content point under the cursor', () => {
  const frameWidth = 300;
  const frameHeight = 400;

  // Zooming in anchored at center (0, 0)
  const centered = computeAnchoredLoupePan({
    currentPan: { x: 0, y: 0 },
    currentZoom: 1.0,
    targetZoom: 2.0,
    anchorX: 0,
    anchorY: 0,
    frameWidth,
    frameHeight,
  });
  assert.deepEqual(centered, { x: 0, y: 0 });

  // Zooming in anchored towards top-left (-50, -50)
  const anchored = computeAnchoredLoupePan({
    currentPan: { x: 0, y: 0 },
    currentZoom: 1.0,
    targetZoom: 2.0,
    anchorX: -50,
    anchorY: -50,
    frameWidth,
    frameHeight,
  });
  // newX = -50 - (-50 - 0) * (2/1) = -50 + 100 = 50
  assert.equal(anchored.x, 50);
  assert.equal(anchored.y, 50);

  // Zooming back out to 1.0x resets pan to 0,0
  const reset = computeAnchoredLoupePan({
    currentPan: { x: 50, y: 50 },
    currentZoom: 2.0,
    targetZoom: 1.0,
    anchorX: -50,
    anchorY: -50,
    frameWidth,
    frameHeight,
  });
  assert.deepEqual(reset, { x: 0, y: 0 });
});

test('computeDoubleTapLoupeZoom centers on the tapped position', () => {
  const frameWidth = 300;
  const frameHeight = 400;

  // Double tap at 1x on point (50, 60) relative to center -> steps to 2.5x and centers on it
  const step1 = computeDoubleTapLoupeZoom({
    currentPan: { x: 0, y: 0 },
    currentZoom: 1.0,
    anchorX: 50,
    anchorY: 60,
    frameWidth,
    frameHeight,
  });
  assert.equal(step1.zoom, 2.5);
  // targetPanX = -50 * 2.5 = -125 (limits for 2.5x are 300 * 1.5 / 2 = 225)
  assert.equal(step1.pan.x, -125);
  // targetPanY = -60 * 2.5 = -150 (limits for 2.5x are 400 * 1.5 / 2 = 300)
  assert.equal(step1.pan.y, -150);

  // Double tap at 2.5x -> steps to 5.0x
  const step2 = computeDoubleTapLoupeZoom({
    currentPan: step1.pan,
    currentZoom: step1.zoom,
    anchorX: 0,
    anchorY: 0,
    frameWidth,
    frameHeight,
  });
  assert.equal(step2.zoom, 5.0);

  // Double tap at 5.0x -> resets to 1.0x and 0,0
  const step3 = computeDoubleTapLoupeZoom({
    currentPan: step2.pan,
    currentZoom: step2.zoom,
    anchorX: 20,
    anchorY: 20,
    frameWidth,
    frameHeight,
  });
  assert.equal(step3.zoom, 1.0);
  assert.deepEqual(step3.pan, { x: 0, y: 0 });
});

test('formatLoupeZoomPercentage formats clean percentages', () => {
  assert.equal(formatLoupeZoomPercentage(1.0), '100%');
  assert.equal(formatLoupeZoomPercentage(2.5), '250%');
  assert.equal(formatLoupeZoomPercentage(5.0), '500%');
});

test('resolveLoupeSwipeLock distinguishes horizontal swipes from vertical scrolling', () => {
  assert.equal(resolveLoupeSwipeLock(4, 3), 'undecided');
  assert.equal(resolveLoupeSwipeLock(-24, 6), 'horizontal');
  assert.equal(resolveLoupeSwipeLock(24, -6), 'horizontal');
  assert.equal(resolveLoupeSwipeLock(8, 22), 'vertical');
  assert.equal(resolveLoupeSwipeLock(16, 16), 'vertical');
  assert.equal(resolveLoupeSwipeLock(18, 13), 'undecided');
});

test('computeLoupeSwipeDragState computes 1:1 drag, ±5° tilt clamp, edge fade, and soft rubber-band resistance', () => {
  assert.deepEqual(
    computeLoupeSwipeDragState({ dx: 0, canSwipePrev: true, canSwipeNext: true }),
    { offsetX: 0, tiltDeg: 0, opacity: 1, blocked: false }
  );

  const mid = computeLoupeSwipeDragState({ dx: -100, canSwipePrev: true, canSwipeNext: true });
  assert.equal(mid.offsetX, -100);
  assert.equal(mid.tiltDeg, -2.5);
  assert.equal(mid.blocked, false);
  assert.ok(mid.opacity < 1 && mid.opacity > 0.68);

  const far = computeLoupeSwipeDragState({ dx: 400, canSwipePrev: true, canSwipeNext: true });
  assert.equal(far.offsetX, 400);
  assert.equal(far.tiltDeg, 5);
  assert.equal(far.opacity, 0.68);

  const blocked = computeLoupeSwipeDragState({ dx: 180, canSwipePrev: false, canSwipeNext: true });
  assert.equal(blocked.blocked, true);
  assert.ok(blocked.offsetX > 0 && blocked.offsetX < 42);
  assert.ok(blocked.tiltDeg > 0 && blocked.tiltDeg < 1.5);
  assert.ok(blocked.opacity >= 0.86 && blocked.opacity < 1);
});

test('evaluateLoupeSwipe enforces 1x zoom, single touch, distance/velocity thresholds, ratio, and bounds', () => {
  // Deliberate swipe left -> next; swipe right -> prev
  assert.equal(evaluateLoupeSwipe({ dx: -60, dy: 10, zoom: 1.0, multiTouchOccurred: false }), 'next');
  assert.equal(evaluateLoupeSwipe({ dx: 60, dy: -12, zoom: 1.0, multiTouchOccurred: false }), 'prev');

  // Quick flick velocity triggers even below 55px (as long as >= 28px and horizontal ratio holds)
  assert.equal(
    evaluateLoupeSwipe({ dx: -36, dy: 4, durationMs: 60, zoom: 1.0, multiTouchOccurred: false }),
    'next'
  );
  // Slow short drag does NOT trigger
  assert.equal(
    evaluateLoupeSwipe({ dx: -36, dy: 4, durationMs: 300, zoom: 1.0, multiTouchOccurred: false }),
    null
  );

  // Short or diagonal / vertical drags never flip cards
  assert.equal(evaluateLoupeSwipe({ dx: -54, dy: 0, zoom: 1.0, multiTouchOccurred: false }), null);
  assert.equal(evaluateLoupeSwipe({ dx: -70, dy: 50, zoom: 1.0, multiTouchOccurred: false }), null);
  assert.equal(evaluateLoupeSwipe({ dx: -90, dy: 5, zoom: 1.0, multiTouchOccurred: false, lockAxis: 'vertical' }), null);

  // Zoomed-in, pinch multi-touch, or cancelled touches never flip cards
  assert.equal(evaluateLoupeSwipe({ dx: -120, dy: 0, zoom: 1.25, multiTouchOccurred: false }), null);
  assert.equal(evaluateLoupeSwipe({ dx: -120, dy: 0, zoom: 2.5, multiTouchOccurred: false }), null);
  assert.equal(evaluateLoupeSwipe({ dx: -120, dy: 0, zoom: 1.0, multiTouchOccurred: true }), null);
  assert.equal(evaluateLoupeSwipe({ dx: -120, dy: 0, zoom: 1.0, multiTouchOccurred: false, cancelled: true }), null);

  // Respects non-wrapping bounds and detects hard boundary bumps
  assert.equal(
    evaluateLoupeSwipe({ dx: 90, dy: 0, zoom: 1.0, multiTouchOccurred: false, canSwipePrev: false, canSwipeNext: true }),
    null
  );
  assert.equal(
    evaluateLoupeSwipe({ dx: -90, dy: 0, zoom: 1.0, multiTouchOccurred: false, canSwipePrev: true, canSwipeNext: false }),
    null
  );
  assert.equal(
    didLoupeSwipeHitBoundary({ dx: 90, dy: 0, zoom: 1.0, multiTouchOccurred: false, canSwipePrev: false, canSwipeNext: true }),
    true
  );
  assert.equal(
    didLoupeSwipeHitBoundary({ dx: -90, dy: 0, zoom: 1.0, multiTouchOccurred: false, canSwipePrev: false, canSwipeNext: true }),
    false
  );
});

