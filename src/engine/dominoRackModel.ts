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

export interface OrientedDominoTile {
  tile: DominoTileSpec;
  top: number;
  bottom: number;
  inverted: boolean;
}

export interface RackChainRun {
  id: string;
  tileIds: string[];
  tiles: OrientedDominoTile[];
  startPip: number;
  endPip: number;
  length: number;
  matchesOpenEnd: number | null;
  isSingle: boolean;
}

export interface RackChainLink {
  pip: number;
  leftId: string;
  rightId: string;
}

export interface RackTileLinkInfo {
  prevId: string | null;
  prevLabel: string | null;
  nextId: string | null;
  nextLabel: string | null;
  runId: string;
  runLength: number;
  isLinked: boolean;
}

export interface RackChainAnalysis {
  runs: RackChainRun[];
  linkedPairs: Record<string, RackChainLink>;
  tileLinks: Record<string, RackTileLinkInfo>;
  chainCount: number;
  totalLinkedEdges: number;
}

export function getRackPairKey(leftId: string, rightId: string): string {
  return `${leftId}::${rightId}`;
}

export function getOrientedTileEnds(
  tile: DominoTileSpec,
  invertedIds?: Readonly<Record<string, boolean>>
): OrientedDominoTile {
  const inverted = Boolean(invertedIds?.[tile.id]);
  return {
    tile,
    top: inverted ? tile.b : tile.a,
    bottom: inverted ? tile.a : tile.b,
    inverted,
  };
}

/**
 * Analyzes adjacent dominoes inside an ordered rack row or full hand to detect
 * head-to-tail matching chains (left.bottom === right.top) unless explicitly broken.
 */
export function analyzeRackChains(
  orderedTiles: readonly DominoTileSpec[],
  invertedIds?: Readonly<Record<string, boolean>>,
  openEnds: readonly number[] = [],
  brokenPairKeys?: Readonly<Record<string, boolean>>
): RackChainAnalysis {
  const uniqueOpen = new Set<number>(openEnds);
  const runs: RackChainRun[] = [];
  const linkedPairs: Record<string, RackChainLink> = {};
  const tileLinks: Record<string, RackTileLinkInfo> = {};

  if (orderedTiles.length === 0) {
    return { runs, linkedPairs, tileLinks, chainCount: 0, totalLinkedEdges: 0 };
  }

  const oriented = orderedTiles.map((t) => getOrientedTileEnds(t, invertedIds));
  let curGroup: OrientedDominoTile[] = [oriented[0]];

  const flushGroup = () => {
    const first = curGroup[0];
    const last = curGroup[curGroup.length - 1];
    const runId = first.tile.id;
    const matchesOpenEnd = uniqueOpen.has(first.top) ? first.top : null;
    runs.push({
      id: runId,
      tileIds: curGroup.map((o) => o.tile.id),
      tiles: curGroup,
      startPip: first.top,
      endPip: last.bottom,
      length: curGroup.length,
      matchesOpenEnd,
      isSingle: curGroup.length === 1,
    });
    for (let i = 0; i < curGroup.length; i += 1) {
      const cur = curGroup[i];
      const prev = i > 0 ? curGroup[i - 1] : null;
      const next = i < curGroup.length - 1 ? curGroup[i + 1] : null;
      tileLinks[cur.tile.id] = {
        prevId: prev ? prev.tile.id : null,
        prevLabel: prev ? `${prev.top}|${prev.bottom}` : null,
        nextId: next ? next.tile.id : null,
        nextLabel: next ? `${next.top}|${next.bottom}` : null,
        runId,
        runLength: curGroup.length,
        isLinked: curGroup.length > 1,
      };
    }
  };

  for (let i = 1; i < oriented.length; i += 1) {
    const prev = oriented[i - 1];
    const cur = oriented[i];
    const pairKey = getRackPairKey(prev.tile.id, cur.tile.id);
    const isBroken = Boolean(brokenPairKeys?.[pairKey]);

    if (!isBroken && prev.bottom === cur.top) {
      linkedPairs[pairKey] = {
        pip: prev.bottom,
        leftId: prev.tile.id,
        rightId: cur.tile.id,
      };
      curGroup.push(cur);
    } else {
      flushGroup();
      curGroup = [cur];
    }
  }
  flushGroup();

  return {
    runs,
    linkedPairs,
    tileLinks,
    chainCount: runs.filter((r) => !r.isSingle).length,
    totalLinkedEdges: Object.keys(linkedPairs).length,
  };
}

/**
 * Formats a concise Braille-friendly aria-label for a tile inside Rack View.
 */
export function formatRackTileAriaLabel(params: {
  oriented: OrientedDominoTile;
  linkInfo?: RackTileLinkInfo;
  isPlayable?: boolean;
  isSelected?: boolean;
  isGrabbed?: boolean;
  matchesOpenEnd?: number | null;
}): string {
  const { oriented, linkInfo, isPlayable, isSelected, isGrabbed, matchesOpenEnd } = params;
  const parts: string[] = [`${oriented.top}|${oriented.bottom}`];

  if (linkInfo?.prevLabel) {
    parts.push(`linked to ${linkInfo.prevLabel}`);
  } else if (linkInfo?.nextLabel) {
    parts.push(`links to ${linkInfo.nextLabel}`);
  }

  if (linkInfo && linkInfo.runLength >= 2) {
    parts.push(`chain of ${linkInfo.runLength}`);
  }
  if (matchesOpenEnd !== null && matchesOpenEnd !== undefined) {
    parts.push(`matches train ${matchesOpenEnd}`);
  } else if (isPlayable) {
    parts.push('playable');
  }
  if (isGrabbed) {
    parts.push('grabbed for moving');
  } else if (isSelected) {
    parts.push('selected');
  }
  return parts.join(' · ');
}

export interface AutoChainResult {
  orderIds: string[];
  invertedIds: Record<string, boolean>;
  chainCount: number;
  longestChain: number;
}

/**
 * Builds greedy local combo chains (pure, never mutating the hand), preferring to
 * begin runs from open table ends and automatically orienting matching ends head-to-tail.
 */
export function buildAutoChainedRack(
  tiles: readonly DominoTileSpec[],
  openEnds: readonly number[] = []
): AutoChainResult {
  if (tiles.length === 0) {
    return { orderIds: [], invertedIds: {}, chainCount: 0, longestChain: 0 };
  }

  const remaining = new Map<string, DominoTileSpec>();
  for (const t of tiles) {
    remaining.set(t.id, t);
  }
  const openSet = new Set<number>(openEnds);

  const countMatches = (pip: number, excludeId: string): number => {
    let count = 0;
    for (const candidate of remaining.values()) {
      if (candidate.id === excludeId) continue;
      if (candidate.a === pip || candidate.b === pip) count += 1;
    }
    return count;
  };

  const ordered: OrientedDominoTile[] = [];
  const invertedIds: Record<string, boolean> = {};
  let chainCount = 0;
  let longestChain = 0;

  while (remaining.size > 0) {
    // Pick best seed tile: open-end match first, then highest remaining connectivity, then pip sum
    const pool = [...remaining.values()];
    const candidateSeeds: { tile: DominoTileSpec; inverted: boolean; score: number }[] = [];

    for (const tile of pool) {
      const orientations = tile.a === tile.b ? [false] : [false, true];
      for (const inv of orientations) {
        const top = inv ? tile.b : tile.a;
        const bottom = inv ? tile.a : tile.b;
        const matchesOpen = openSet.has(top) ? 1000 : 0;
        const isDouble = tile.a === tile.b ? 15 : 0;
        const reach = countMatches(bottom, tile.id) * 100;
        const sum = tile.a + tile.b;
        candidateSeeds.push({
          tile,
          inverted: inv,
          score: matchesOpen + reach + isDouble + sum,
        });
      }
    }

    candidateSeeds.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.tile.id.localeCompare(b.tile.id);
    });

    const seed = candidateSeeds[0];
    let currentLen = 1;
    remaining.delete(seed.tile.id);
    ordered.push(getOrientedTileEnds(seed.tile, seed.inverted ? { [seed.tile.id]: true } : undefined));
    if (seed.inverted) invertedIds[seed.tile.id] = true;

    let tailPip = seed.inverted ? seed.tile.a : seed.tile.b;

    // Greedily extend chain forward from tailPip
    while (remaining.size > 0) {
      const nextCandidates: { tile: DominoTileSpec; inverted: boolean; score: number }[] = [];
      for (const candidate of remaining.values()) {
        if (candidate.a !== tailPip && candidate.b !== tailPip) continue;
        const inv = candidate.a !== tailPip;
        const nextBottom = inv ? candidate.a : candidate.b;
        const isDouble = candidate.a === candidate.b ? 500 : 0;
        const followUp = countMatches(nextBottom, candidate.id) * 50;
        const sum = candidate.a + candidate.b;
        nextCandidates.push({
          tile: candidate,
          inverted: inv,
          score: isDouble + followUp + sum,
        });
      }
      if (nextCandidates.length === 0) break;

      nextCandidates.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return a.tile.id.localeCompare(b.tile.id);
      });
      const chosen = nextCandidates[0];
      remaining.delete(chosen.tile.id);
      ordered.push(
        getOrientedTileEnds(chosen.tile, chosen.inverted ? { [chosen.tile.id]: true } : undefined)
      );
      if (chosen.inverted) invertedIds[chosen.tile.id] = true;
      tailPip = chosen.inverted ? chosen.tile.a : chosen.tile.b;
      currentLen += 1;
    }

    if (currentLen >= 2) chainCount += 1;
    if (currentLen > longestChain) longestChain = currentLen;
  }

  return {
    orderIds: ordered.map((o) => o.tile.id),
    invertedIds,
    chainCount,
    longestChain,
  };
}

/**
 * Splits a row of ordered tiles into contiguous visual chain clusters so rows can
 * tighten linked spacing while leaving wider breathing room between distinct chains.
 */
export function groupRowIntoChainClusters(
  rowTiles: readonly DominoTileSpec[],
  invertedIds?: Readonly<Record<string, boolean>>,
  openEnds: readonly number[] = [],
  brokenPairKeys?: Readonly<Record<string, boolean>>
): RackChainRun[] {
  return analyzeRackChains(rowTiles, invertedIds, openEnds, brokenPairKeys).runs;
}

