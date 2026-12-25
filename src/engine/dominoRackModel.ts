import type { DominoTileSpec } from './dominoEngine';

export interface RackViewDimensions {
  maxPerRow: number;
  rows: 1 | 2;
  tileWidthPx: number;
  tileHeightPx: number;
  gapPx: number;
}

export function applyCustomTileOrder(
  tiles: readonly DominoTileSpec[],
  customOrder: readonly string[]
): DominoTileSpec[] {
  if (customOrder.length === 0) return [...tiles];
  const orderMap = new Map<string, number>();
  customOrder.forEach((id, idx) => orderMap.set(id, idx));
  return [...tiles].sort((a, b) => {
    const idxA = orderMap.get(a.id) ?? Number.MAX_SAFE_INTEGER;
    const idxB = orderMap.get(b.id) ?? Number.MAX_SAFE_INTEGER;
    return idxA - idxB;
  });
}

export function sortRackTilesByPips(tiles: readonly DominoTileSpec[]): string[] {
  return [...tiles]
    .sort((a, b) => {
      const diff = a.a + a.b - (b.a + b.b);
      if (diff !== 0) return diff;
      const hiDiff = Math.max(a.a, a.b) - Math.max(b.a, b.b);
      if (hiDiff !== 0) return hiDiff;
      return a.id.localeCompare(b.id);
    })
    .map((t) => t.id);
}

/**
 * Places doubles first (highest double first so opening boneyard/train leads are easy to scan),
 * followed by remaining bones ordered descending by pip count.
 */
export function groupRackTilesWithDoublesFirst(tiles: readonly DominoTileSpec[]): string[] {
  return [...tiles]
    .sort((a, b) => {
      const aDouble = a.a === a.b ? 1 : 0;
      const bDouble = b.a === b.b ? 1 : 0;
      if (aDouble !== bDouble) return bDouble - aDouble;
      const sumDiff = b.a + b.b - (a.a + a.b);
      if (sumDiff !== 0) return sumDiff;
      return a.id.localeCompare(b.id);
    })
    .map((t) => t.id);
}

export function moveRackOrderItem(
  currentIds: readonly string[],
  fromIndex: number,
  toIndex: number
): string[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= currentIds.length ||
    toIndex >= currentIds.length ||
    fromIndex === toIndex
  ) {
    return [...currentIds];
  }
  const next = [...currentIds];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function nudgeRackOrderByTileId(
  orderedTiles: readonly DominoTileSpec[],
  tileId: string,
  delta: -1 | 1
): string[] {
  const ids = orderedTiles.map((t) => t.id);
  const idx = ids.indexOf(tileId);
  if (idx === -1) return ids;
  const target = idx + delta;
  if (target < 0 || target >= ids.length) return ids;
  return moveRackOrderItem(ids, idx, target);
}

/**
 * Computes comfortable 1-row or 2-row channel sizing scaling gracefully across
 * Double-6, Double-9, and Double-12 hands on desktop and mobile.
 */
export function computeRackViewDimensions(
  tileCount: number,
  viewportWidth: number
): RackViewDimensions {
  const safeCount = Math.max(1, tileCount);
  const safeWidth = Math.max(320, viewportWidth);
  const isCompact = safeWidth < 680;
  const rows: 1 | 2 = safeCount <= (isCompact ? 5 : 8) ? 1 : 2;
  const maxPerRow = rows === 1 ? safeCount : Math.ceil(safeCount / 2);

  const horizontalChrome = isCompact ? 56 : 128;
  const availableWidth = Math.max(240, safeWidth - horizontalChrome);
  const gapPx = isCompact ? 10 : maxPerRow > 8 ? 12 : 16;

  const rawTileW = Math.floor((availableWidth - gapPx * Math.max(0, maxPerRow - 1)) / maxPerRow);
  const minW = isCompact ? 46 : 58;
  const maxW = isCompact ? 76 : 96;
  const tileWidthPx = Math.max(minW, Math.min(maxW, rawTileW));
  const tileHeightPx = tileWidthPx * 2;

  return {
    maxPerRow,
    rows,
    tileWidthPx,
    tileHeightPx,
    gapPx,
  };
}

export function splitRackIntoRows<T>(items: readonly T[], maxPerRow: number): T[][] {
  if (items.length === 0) return [];
  const safeMax = Math.max(1, maxPerRow);
  if (items.length <= safeMax) return [[...items]];
  const splitPoint = Math.ceil(items.length / 2);
  return [items.slice(0, splitPoint), items.slice(splitPoint)];
}

export function formatRackTurnStatus(params: {
  isMyTurn: boolean;
  openEnds?: readonly number[];
  opponentName?: string;
  isFreeform?: boolean;
}): string {
  const { isMyTurn, openEnds = [], opponentName, isFreeform = false } = params;
  if (isFreeform) {
    return openEnds.length > 0
      ? `Freeform rack · open ${openEnds.join(' & ')}`
      : 'Freeform rack · arranging locally';
  }
  const uniqueEnds = Array.from(new Set(openEnds)).slice(0, 4);
  if (isMyTurn) {
    if (uniqueEnds.length === 1) {
      return `Your turn · open end ${uniqueEnds[0]}`;
    }
    if (uniqueEnds.length > 1) {
      return `Your turn · open ends ${uniqueEnds.join(', ')}`;
    }
    return 'Your turn · ready to play';
  }
  if (opponentName) {
    return `Waiting for ${opponentName}`;
  }
  return 'Opponent turn · arranging locally';
}
