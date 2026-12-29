import type { TableThemeId } from './tableThemes';

export const CONTEXT_MENU_VIEWPORT_MARGIN = 10;

export type ContextMenuIconId =
  | 'inspect'
  | 'flip'
  | 'play'
  | 'return'
  | 'mark'
  | 'rules'
  | 'reset'
  | 'peek'
  | 'draw'
  | 'discard'
  | 'palette';

export interface ContextMenuActionItem {
  id: string;
  label: string;
  /** Optional short right-aligned cue (e.g., keyboard hint or status note). */
  hint?: string;
  icon?: ContextMenuIconId;
  disabled?: boolean;
  separatorBefore?: boolean;
  onSelect: () => void;
}

export interface TableContextMenuPayload {
  /** Scope identifier for testing & styling ('card' vs 'felt'). */
  scope: 'card' | 'felt';
  /** Pointer X coordinate in viewport pixels. */
  x: number;
  /** Pointer Y coordinate in viewport pixels. */
  y: number;
  /** Small-caps or serif header label (e.g. card name or table name). */
  title?: string;
  /** Quiet secondary state label (e.g. "Face Down", "Emerald Baize"). */
  subtitle?: string;
  /** Action rows shown in the menu. */
  actions: ContextMenuActionItem[];
  /** When true, displays the compact inline Table Surface swatch row. */
  showFeltSwatches?: boolean;
}

export interface ClampedMenuPositionInput {
  pointerX: number;
  pointerY: number;
  menuWidth: number;
  menuHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  margin?: number;
}

export interface ClampedMenuPosition {
  left: number;
  top: number;
}

/**
 * Appends a subtle "Match Table to Deck" item below a hairline divider on card menus
 * ONLY when a recommended surface exists and differs from the active table surface.
 */
export function buildEffectiveContextMenuActions(params: {
  scope: TableContextMenuPayload['scope'];
  actions: ContextMenuActionItem[];
  tableTheme: TableThemeId;
  recommendedTableTheme?: TableThemeId;
  recommendedThemeShortName?: string;
  onMatchDeckSurface?: () => void;
}): ContextMenuActionItem[] {
  const {
    scope,
    actions,
    tableTheme,
    recommendedTableTheme,
    recommendedThemeShortName,
    onMatchDeckSurface,
  } = params;

  if (
    scope !== 'card' ||
    !recommendedTableTheme ||
    tableTheme === recommendedTableTheme ||
    !onMatchDeckSurface
  ) {
    return actions;
  }

  return [
    ...actions,
    {
      id: 'match-table-to-deck',
      label: 'Match Table to Deck',
      hint: recommendedThemeShortName,
      icon: 'palette',
      separatorBefore: true,
      onSelect: onMatchDeckSurface,
    },
  ];
}

/**
 * Selector for elements inside a tabletop where the native browser context menu
 * must remain intact (links, inputs, reading folios, dialogs, selectable copy blocks).
 */
export const NATIVE_CONTEXT_MENU_SELECTOR =
  'a, input, textarea, select, [contenteditable="true"], [role="dialog"], [data-native-context-menu="true"], [data-testid="deck-examine-folio"]';

/**
 * Returns true when the native browser context menu should be preserved rather
 * than replaced by Riffleroller's tabletop context menu.
 */
export function shouldAllowNativeContextMenu(params: {
  shiftKey: boolean;
  isExcludedTarget?: boolean;
  hasTextSelection?: boolean;
}): boolean {
  if (params.shiftKey) return true;
  if (params.isExcludedTarget) return true;
  if (params.hasTextSelection) return true;
  return false;
}

/**
 * Computes a viewport-clamped (left, top) coordinate for a floating context menu.
 * Opens down-right from the pointer by default, flips left/up near the right or
 * bottom edge, and clamps strictly inside [margin, viewport - size - margin].
 */
export function computeClampedContextMenuPosition({
  pointerX,
  pointerY,
  menuWidth,
  menuHeight,
  viewportWidth,
  viewportHeight,
  margin = CONTEXT_MENU_VIEWPORT_MARGIN,
}: ClampedMenuPositionInput): ClampedMenuPosition {
  const safeMargin = Math.max(0, margin);
  const maxLeft = Math.max(safeMargin, viewportWidth - menuWidth - safeMargin);
  const maxTop = Math.max(safeMargin, viewportHeight - menuHeight - safeMargin);

  let left = pointerX;
  if (pointerX + menuWidth + safeMargin > viewportWidth) {
    left = pointerX - menuWidth;
  }

  let top = pointerY;
  if (pointerY + menuHeight + safeMargin > viewportHeight) {
    top = pointerY - menuHeight;
  }

  return {
    left: Math.round(Math.min(maxLeft, Math.max(safeMargin, left))),
    top: Math.round(Math.min(maxTop, Math.max(safeMargin, top))),
  };
}
