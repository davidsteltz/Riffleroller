import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONTEXT_MENU_VIEWPORT_MARGIN,
  computeClampedContextMenuPosition,
  shouldAllowNativeContextMenu,
} from './tableContextMenu';

test('computeClampedContextMenuPosition keeps standard interior clicks at pointer', () => {
  const pos = computeClampedContextMenuPosition({
    pointerX: 320,
    pointerY: 240,
    menuWidth: 220,
    menuHeight: 180,
    viewportWidth: 1280,
    viewportHeight: 800,
  });
  assert.deepEqual(pos, { left: 320, top: 240 });
});

test('computeClampedContextMenuPosition flips left and up near bottom-right corner without clipping', () => {
  const pos = computeClampedContextMenuPosition({
    pointerX: 1250,
    pointerY: 780,
    menuWidth: 220,
    menuHeight: 200,
    viewportWidth: 1280,
    viewportHeight: 800,
  });
  assert.equal(pos.left, 1030);
  assert.equal(pos.top, 580);
  assert.ok(pos.left + 220 <= 1280 - CONTEXT_MENU_VIEWPORT_MARGIN);
  assert.ok(pos.top + 200 <= 800 - CONTEXT_MENU_VIEWPORT_MARGIN);
});

test('computeClampedContextMenuPosition clamps strictly within tiny viewports and negative pointer coords', () => {
  const topLeft = computeClampedContextMenuPosition({
    pointerX: -20,
    pointerY: 2,
    menuWidth: 220,
    menuHeight: 160,
    viewportWidth: 1280,
    viewportHeight: 800,
  });
  assert.deepEqual(topLeft, { left: 10, top: 10 });

  const narrow = computeClampedContextMenuPosition({
    pointerX: 360,
    pointerY: 410,
    menuWidth: 240,
    menuHeight: 220,
    viewportWidth: 380,
    viewportHeight: 420,
  });
  assert.equal(narrow.left, 120);
  assert.equal(narrow.top, 190);
  assert.ok(narrow.left >= 10 && narrow.left + 240 <= 370);
  assert.ok(narrow.top >= 10 && narrow.top + 220 <= 410);
});

test('shouldAllowNativeContextMenu preserves native menu on Shift+Right-Click, excluded targets, and active text selection', () => {
  assert.equal(shouldAllowNativeContextMenu({ shiftKey: true }), true);
  assert.equal(shouldAllowNativeContextMenu({ shiftKey: false, isExcludedTarget: true }), true);
  assert.equal(shouldAllowNativeContextMenu({ shiftKey: false, hasTextSelection: true }), true);
  assert.equal(
    shouldAllowNativeContextMenu({
      shiftKey: false,
      isExcludedTarget: false,
      hasTextSelection: false,
    }),
    false
  );
});
