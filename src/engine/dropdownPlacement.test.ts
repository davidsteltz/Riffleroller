import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveDropdownPlacement } from './dropdownPlacement';

test('flips to left-align when button wraps to left edge of TableFrame on mobile', () => {
  // 390px mobile screen: TableFrame inner bounds [24..366], Patterns button at [24..122], menu width 192
  const res = resolveDropdownPlacement({
    anchorLeft: 24,
    anchorRight: 122,
    menuWidth: 192,
    boundLeft: 16,
    boundRight: 374,
  });
  assert.equal(res.align, 'left');
  assert.equal(res.shiftX, 0);
});

test('keeps right-align when button sits on right side of desktop toolbar', () => {
  const res = resolveDropdownPlacement({
    anchorLeft: 1180,
    anchorRight: 1280,
    menuWidth: 192,
    boundLeft: 60,
    boundRight: 1380,
  });
  assert.equal(res.align, 'right');
  assert.equal(res.shiftX, 0);
});

test('nudges horizontally when wide menu exceeds remaining right space on narrow viewport', () => {
  // 360px screen, 264px Spreads menu anchored mid-right at [180..270]
  const res = resolveDropdownPlacement({
    anchorLeft: 180,
    anchorRight: 270,
    menuWidth: 264,
    boundLeft: 0,
    boundRight: 360,
  });
  // Right-aligned left would be 270 - 264 = 6 (< safeLeft 8); left-aligned right would be 444 (> 352)
  assert.equal(res.align, 'left');
  const finalLeft = 180 + res.shiftX;
  const finalRight = finalLeft + 264;
  assert.ok(finalLeft >= 8, `expected left >= 8, got ${finalLeft}`);
  assert.ok(finalRight <= 352, `expected right <= 352, got ${finalRight}`);
});
