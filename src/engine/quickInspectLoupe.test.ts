import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  LOUPE_CARD_ASPECT_RATIO,
  LOUPE_CARD_BASE_WIDTH,
  canTransitionLoupeMode,
  computeLoupeCardDimensions,
  getLoupeDismissHint,
  shouldDismissLoupeOnEvent,
} from './quickInspectLoupe';

describe('quickInspectLoupe', () => {
  it('preserves full intrinsic 176:248 aspect ratio across mobile, split-screen, landscape, and wide desktop', () => {
    const viewports = [
      { name: 'mobile portrait', w: 390, h: 844 },
      { name: 'small phone', w: 360, h: 640 },
      { name: 'narrow split-screen', w: 680, h: 860 },
      { name: 'tablet split-screen', w: 768, h: 900 },
      { name: 'short landscape', w: 844, h: 390 },
      { name: 'desktop wide', w: 1440, h: 900 },
    ];

    for (const vp of viewports) {
      for (const mode of ['hold', 'hover', 'pinned'] as const) {
        const dims = computeLoupeCardDimensions({
          viewportWidth: vp.w,
          viewportHeight: vp.h,
          mode,
        });
        assert.ok(
          Math.abs(dims.aspectRatio - LOUPE_CARD_ASPECT_RATIO) < 0.01,
          `${vp.name} (${mode}) aspect ratio drifted: ${dims.aspectRatio}`
        );
        assert.ok(
          dims.width <= vp.w - 56,
          `${vp.name} (${mode}) width ${dims.width} lacks horizontal safe margin`
        );
        assert.ok(
          dims.height <= vp.h - 116,
          `${vp.name} (${mode}) height ${dims.height} lacks vertical safe margin`
        );
        assert.ok(dims.width > 0 && dims.height > 0);
      }
    }
  });

  it('zooms clearly larger than base card size on desktop and readable on mobile', () => {
    const desktop = computeLoupeCardDimensions({
      viewportWidth: 1440,
      viewportHeight: 900,
      mode: 'pinned',
    });
    const mobile = computeLoupeCardDimensions({
      viewportWidth: 390,
      viewportHeight: 844,
      mode: 'hold',
    });

    assert.ok(desktop.width >= 290 && desktop.width <= 316);
    assert.ok(desktop.scaleFromBase >= 1.65);
    assert.ok(mobile.width >= 240 && mobile.width <= 334);
    assert.ok(mobile.width > LOUPE_CARD_BASE_WIDTH);
  });

  it('enforces clean dismissal rules per trigger mode', () => {
    assert.equal(shouldDismissLoupeOnEvent(null, 'escape'), false);

    // Hold mode closes on release, escape, close_button, card_action — not pointer_leave
    assert.equal(shouldDismissLoupeOnEvent('hold', 'release'), true);
    assert.equal(shouldDismissLoupeOnEvent('hold', 'escape'), true);
    assert.equal(shouldDismissLoupeOnEvent('hold', 'pointer_leave'), false);
    assert.equal(shouldDismissLoupeOnEvent('hold', 'tap_outside'), false);

    // Hover mode closes on pointer_leave, tap_outside, escape, card_action — not release
    assert.equal(shouldDismissLoupeOnEvent('hover', 'pointer_leave'), true);
    assert.equal(shouldDismissLoupeOnEvent('hover', 'escape'), true);
    assert.equal(shouldDismissLoupeOnEvent('hover', 'card_action'), true);
    assert.equal(shouldDismissLoupeOnEvent('hover', 'release'), false);

    // Pinned mode closes on tap_outside, escape, close_button — not release or pointer_leave
    assert.equal(shouldDismissLoupeOnEvent('pinned', 'tap_outside'), true);
    assert.equal(shouldDismissLoupeOnEvent('pinned', 'escape'), true);
    assert.equal(shouldDismissLoupeOnEvent('pinned', 'close_button'), true);
    assert.equal(shouldDismissLoupeOnEvent('pinned', 'release'), false);
    assert.equal(shouldDismissLoupeOnEvent('pinned', 'pointer_leave'), false);
  });

  it('respects mode priority when transitioning', () => {
    assert.equal(canTransitionLoupeMode(null, 'hover'), true);
    assert.equal(canTransitionLoupeMode('hover', 'hold'), true);
    assert.equal(canTransitionLoupeMode('hover', 'pinned'), true);
    assert.equal(canTransitionLoupeMode('hold', 'pinned'), true);
    assert.equal(canTransitionLoupeMode('pinned', 'hover'), false);
    assert.equal(canTransitionLoupeMode('pinned', 'hold'), false);
    assert.equal(canTransitionLoupeMode('hold', 'hover'), false);
  });

  it('provides concise dismissal hints for every mode', () => {
    assert.equal(getLoupeDismissHint('hold'), 'Release to close');
    assert.equal(getLoupeDismissHint('hover'), 'Move away or press Esc');
    assert.equal(getLoupeDismissHint('pinned'), 'Tap outside or press Esc');
  });
});
