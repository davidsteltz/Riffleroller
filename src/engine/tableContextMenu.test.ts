import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONTEXT_MENU_VIEWPORT_MARGIN,
  buildEffectiveContextMenuActions,
  computeClampedContextMenuPosition,
  shouldAllowNativeContextMenu,
  type ContextMenuActionItem,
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

test('buildEffectiveContextMenuActions appends Match Table to Deck below hairline divider only when card menu surface mismatches deck default', () => {
  let matchedCalls = 0;
  const baseActions: ContextMenuActionItem[] = [
    { id: 'inspect', label: 'Inspect Card', icon: 'inspect', onSelect: () => {} },
    { id: 'flip', label: 'Flip Over', icon: 'flip', onSelect: () => {} },
  ];

  // Card scope with mismatched surface includes divider + Match Table to Deck at bottom
  const mismatched = buildEffectiveContextMenuActions({
    scope: 'card',
    actions: baseActions,
    tableTheme: 'ash',
    recommendedTableTheme: 'midnight',
    recommendedThemeShortName: 'Midnight',
    onMatchDeckSurface: () => {
      matchedCalls += 1;
    },
  });
  assert.equal(mismatched.length, 3);
  assert.equal(mismatched[0].id, 'inspect');
  assert.equal(mismatched[1].id, 'flip');
  assert.equal(mismatched[2].id, 'match-table-to-deck');
  assert.equal(mismatched[2].label, 'Match Table to Deck');
  assert.equal(mismatched[2].hint, 'Midnight');
  assert.equal(mismatched[2].separatorBefore, true);
  mismatched[2].onSelect();
  assert.equal(matchedCalls, 1);

  // Card scope already matched omits Match Table to Deck completely
  const alreadyMatched = buildEffectiveContextMenuActions({
    scope: 'card',
    actions: baseActions,
    tableTheme: 'midnight',
    recommendedTableTheme: 'midnight',
    recommendedThemeShortName: 'Midnight',
    onMatchDeckSurface: () => {},
  });
  assert.equal(alreadyMatched.length, 2);

  // Felt scope never appends card-menu Match Table to Deck (felt uses inline Match Deck link)
  const feltScope = buildEffectiveContextMenuActions({
    scope: 'felt',
    actions: baseActions,
    tableTheme: 'ash',
    recommendedTableTheme: 'midnight',
    recommendedThemeShortName: 'Midnight',
    onMatchDeckSurface: () => {},
  });
  assert.equal(feltScope.length, 2);
});
