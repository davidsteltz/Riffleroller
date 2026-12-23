export type DominoSetId = 'double-6' | 'double-9' | 'double-12';
export type DominoFinishId = 'bone' | 'polychrome' | 'obsidian' | 'porcelain';
export type DominoScoringMode = 'freeform' | 'draw' | 'block' | 'all-fives' | 'mexican-train';
export type DominoSeatId = 'seat-1' | 'seat-2' | 'seat-3' | 'seat-4';
export type DominoPosture = 'flat' | 'standing' | 'fallen';
export type DominoPatternId = 'spiral' | 'wave' | 'rosette' | 'herringbone';

export const DOMINO_BOARD_WIDTH = 1000;
export const DOMINO_BOARD_HEIGHT = 560;
export const DOMINO_TILE_W = 42;
export const DOMINO_TILE_H = 84;
export const DOMINO_SNAP_GAP = 1.5;

export interface DominoSetDefinition {
  id: DominoSetId;
  label: string;
  shortLabel: string;
  maxPip: number;
  tileCount: number;
  defaultDrawCount: number;
}

export const DOMINO_SETS: readonly DominoSetDefinition[] = [
  { id: 'double-6', label: 'Double-Six (28)', shortLabel: 'Double-6', maxPip: 6, tileCount: 28, defaultDrawCount: 7 },
  { id: 'double-9', label: 'Double-Nine (55)', shortLabel: 'Double-9', maxPip: 9, tileCount: 55, defaultDrawCount: 10 },
  { id: 'double-12', label: 'Double-Twelve (91)', shortLabel: 'Double-12', maxPip: 12, tileCount: 91, defaultDrawCount: 12 },
];

export interface DominoFinishDefinition {
  id: DominoFinishId;
  label: string;
  subtitle: string;
}

export const DOMINO_FINISHES: readonly DominoFinishDefinition[] = [
  { id: 'bone', label: 'Carved Bone', subtitle: 'Warm ivory & brass pin' },
  { id: 'polychrome', label: 'Polychrome', subtitle: 'Color-coded tournament pips' },
  { id: 'obsidian', label: 'Ebony & Gilt', subtitle: 'Charcoal lacquer & gold' },
  { id: 'porcelain', label: 'Delft Cobalt', subtitle: 'Kiln-glazed blue & white' },
];

export const DOMINO_SEATS: readonly { id: DominoSeatId; label: string }[] = [
  { id: 'seat-1', label: 'Rack 1 (You)' },
  { id: 'seat-2', label: 'Rack 2' },
  { id: 'seat-3', label: 'Rack 3' },
  { id: 'seat-4', label: 'Rack 4' },
];

export interface DominoTileSpec {
  id: string;
  a: number;
  b: number;
}

export interface BoneyardTile {
  tile: DominoTileSpec;
  x: number;
  y: number;
  rotation: number;
}

export interface BoardDominoTile {
  tile: DominoTileSpec;
  x: number;
  y: number;
  rotation: number; // Degrees clockwise; 0 has half A up (-Y), half B down (+Y)
  faceUp: boolean;
  posture: DominoPosture;
  z: number;
  ownerSeat?: DominoSeatId;
  isEngine?: boolean;
}

export interface DominoSnapCandidate {
  x: number;
  y: number;
  rotation: number;
  targetTileId: string;
  pipMatch: boolean;
  matchedPip: number | null;
  distance: number;
}

export interface DominoChainAnalysis {
  connectedCount: number;
  openEndsCount: number;
  openPipSum: number;
  allFivesScore: number;
  endValues: number[];
}

export interface ToppleStep {
  tileId: string;
  delayMs: number;
  x: number;
  y: number;
  rotation: number;
  triggeredBy: string | null;
}

export interface DominoTableState {
  setId: DominoSetId;
  finishId: DominoFinishId;
  scoringMode: DominoScoringMode;
  smartSnap: boolean;
  boneyard: BoneyardTile[];
  board: BoardDominoTile[];
  racks: Record<DominoSeatId, DominoTileSpec[]>;
  rackConcealed: Record<DominoSeatId, boolean>;
  activeSeat: DominoSeatId;
  scores: Record<DominoSeatId, number>;
  trainsOpen: Record<DominoSeatId | 'mexican', boolean>;
  nextZ: number;
}

export function getDominoSetDefinition(setId: DominoSetId): DominoSetDefinition {
  return DOMINO_SETS.find((s) => s.id === setId) ?? DOMINO_SETS[0];
}

export function createDominoSet(setId: DominoSetId): DominoTileSpec[] {
  const { maxPip } = getDominoSetDefinition(setId);
  const tiles: DominoTileSpec[] = [];
  for (let a = 0; a <= maxPip; a++) {
    for (let b = a; b <= maxPip; b++) {
      tiles.push({
        id: `dom-${a}-${b}`,
        a,
        b,
      });
    }
  }
  return tiles;
}

export function getTilePipSum(tile: DominoTileSpec): number {
  return tile.a + tile.b;
}

export function isDoubleTile(tile: DominoTileSpec): boolean {
  return tile.a === tile.b;
}

export function normalizeDeg(deg: number): number {
  let d = deg % 360;
  if (d < 0) d += 360;
  return Number(d.toFixed(2));
}

export function shortestAngleDiffDeg(a: number, b: number): number {
  const diff = ((a - b + 540) % 360) - 180;
  return Math.abs(diff);
}

/**
 * Unit forward direction corresponding to CSS clockwise rotation (0 deg = Up / -Y, 90 deg = Right / +X).
 */
export function getDirectionVector(rotationDeg: number): { dx: number; dy: number } {
  const rad = (rotationDeg * Math.PI) / 180;
  return {
    dx: Math.sin(rad),
    dy: -Math.cos(rad),
  };
}

function localToWorld(
  cx: number,
  cy: number,
  rotationDeg: number,
  lx: number,
  ly: number
): { x: number; y: number } {
  const rad = (rotationDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return {
    x: cx + lx * c - ly * s,
    y: cy + lx * s + ly * c,
  };
}

function rotateVector(rotationDeg: number, vx: number, vy: number): { x: number; y: number } {
  const rad = (rotationDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return {
    x: vx * c - vy * s,
    y: vx * s + vy * c,
  };
}

export function scatterBoneyardTiles(
  tiles: DominoTileSpec[],
  rng: () => number = Math.random
): BoneyardTile[] {
  const copy = [...tiles];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.map((tile, idx) => {
    const angle = (idx * 2.39996 + rng() * 0.65) % (Math.PI * 2);
    const radius = Math.sqrt((idx + 0.5) / Math.max(1, copy.length)) * 38;
    return {
      tile,
      x: Number((50 + Math.cos(angle) * radius * 1.15).toFixed(1)),
      y: Number((50 + Math.sin(angle) * radius * 0.88).toFixed(1)),
      rotation: Number(((rng() - 0.5) * 44).toFixed(1)),
    };
  });
}

export function createDominoTableState(
  setId: DominoSetId = 'double-6',
  finishId: DominoFinishId = 'bone',
  rng: () => number = Math.random
): DominoTableState {
  const tiles = createDominoSet(setId);
  return {
    setId,
    finishId,
    scoringMode: 'freeform',
    smartSnap: true,
    boneyard: scatterBoneyardTiles(tiles, rng),
    board: [],
    racks: {
      'seat-1': [],
      'seat-2': [],
      'seat-3': [],
      'seat-4': [],
    },
    rackConcealed: {
      'seat-1': false,
      'seat-2': true,
      'seat-3': true,
      'seat-4': true,
    },
    activeSeat: 'seat-1',
    scores: {
      'seat-1': 0,
      'seat-2': 0,
      'seat-3': 0,
      'seat-4': 0,
    },
    trainsOpen: {
      'seat-1': false,
      'seat-2': false,
      'seat-3': false,
      'seat-4': false,
      mexican: true,
    },
    nextZ: 1,
  };
}

export function clampBoardPosition(x: number, y: number): { x: number; y: number } {
  return {
    x: Number(Math.max(46, Math.min(DOMINO_BOARD_WIDTH - 46, x)).toFixed(1)),
    y: Number(Math.max(46, Math.min(DOMINO_BOARD_HEIGHT - 46, y)).toFixed(1)),
  };
}

interface TilePortDef {
  id: string;
  lx: number;
  ly: number;
  nx: number;
  ny: number;
  pip: number | null;
  kind: 'end' | 'side' | 'spinner';
}

function getTilePorts(tile: DominoTileSpec): TilePortDef[] {
  const hw = DOMINO_TILE_W / 2;
  const hh = DOMINO_TILE_H / 2;
  const qh = hh / 2;
  const ports: TilePortDef[] = [
    { id: 'A-end', lx: 0, ly: -hh, nx: 0, ny: -1, pip: tile.a, kind: 'end' },
    { id: 'B-end', lx: 0, ly: hh, nx: 0, ny: 1, pip: tile.b, kind: 'end' },
    { id: 'A-left', lx: -hw, ly: -qh, nx: -1, ny: 0, pip: tile.a, kind: 'side' },
    { id: 'A-right', lx: hw, ly: -qh, nx: 1, ny: 0, pip: tile.a, kind: 'side' },
    { id: 'B-left', lx: -hw, ly: qh, nx: -1, ny: 0, pip: tile.b, kind: 'side' },
    { id: 'B-right', lx: hw, ly: qh, nx: 1, ny: 0, pip: tile.b, kind: 'side' },
  ];
  if (isDoubleTile(tile)) {
    ports.push(
      { id: 'M-left', lx: -hw, ly: 0, nx: -1, ny: 0, pip: tile.a, kind: 'spinner' },
      { id: 'M-right', lx: hw, ly: 0, nx: 1, ny: 0, pip: tile.a, kind: 'spinner' }
    );
  }
  return ports;
}

/**
 * Finds subtle magnetic alignment between a dragged flat tile and existing flat tiles.
 * Prefers matching pip ports (end-to-end or spinner T-junctions) and also supports clean mosaic adjacency,
 * while staying within a tight capture radius so creative placement is never restricted.
 */
export function findBestDominoSnap(
  dragged: BoardDominoTile,
  others: BoardDominoTile[],
  options: { snapRadius?: number } = {}
): DominoSnapCandidate | null {
  if (dragged.posture !== 'flat') return null;

  const baseRadius = options.snapRadius ?? 28;
  const draggedPorts = getTilePorts(dragged.tile);

  let best: DominoSnapCandidate | null = null;
  let bestScore = Infinity;

  for (const neighbor of others) {
    if (neighbor.tile.id === dragged.tile.id || neighbor.posture !== 'flat') continue;
    // Quick bounding reject
    if (Math.hypot(dragged.x - neighbor.x, dragged.y - neighbor.y) > DOMINO_TILE_H * 1.9) {
      continue;
    }

    const neighborPorts = getTilePorts(neighbor.tile);

    for (const np of neighborPorts) {
      const worldNPos = localToWorld(neighbor.x, neighbor.y, neighbor.rotation, np.lx, np.ly);
      const worldNNorm = rotateVector(neighbor.rotation, np.nx, np.ny);
      const targetPortAngle = (Math.atan2(-worldNNorm.y, -worldNNorm.x) * 180) / Math.PI;

      for (const dp of draggedPorts) {
        // Only allow side-to-side for mosaic bricks, end-to-end, or spinner-to-end
        const isChainMatch =
          (np.kind === 'end' && dp.kind === 'end') ||
          (np.kind === 'spinner' && dp.kind === 'end') ||
          (np.kind === 'end' && dp.kind === 'spinner') ||
          (np.kind === 'end' && dp.kind === 'side') ||
          (np.kind === 'side' && dp.kind === 'end');
        const isMosaicBrick = np.kind === 'side' && dp.kind === 'side';

        if (!isChainMatch && !isMosaicBrick) continue;

        const localPortAngle = (Math.atan2(dp.ny, dp.nx) * 180) / Math.PI;
        const snappedRot = normalizeDeg(targetPortAngle - localPortAngle);

        // Compute world center of dragged tile so its port kisses neighbor's port
        const rotatedLocal = rotateVector(snappedRot, dp.lx, dp.ly);
        const rawX = worldNPos.x + worldNNorm.x * DOMINO_SNAP_GAP - rotatedLocal.x;
        const rawY = worldNPos.y + worldNNorm.y * DOMINO_SNAP_GAP - rotatedLocal.y;
        const clamped = clampBoardPosition(rawX, rawY);

        const dist = Math.hypot(dragged.x - clamped.x, dragged.y - clamped.y);
        const pipMatch =
          dragged.faceUp &&
          neighbor.faceUp &&
          np.pip !== null &&
          dp.pip !== null &&
          np.pip === dp.pip;

        const effectiveMaxDist = isMosaicBrick
          ? 16
          : pipMatch
            ? baseRadius
            : baseRadius * 0.62;

        if (dist > effectiveMaxDist) continue;

        const rotPenalty = shortestAngleDiffDeg(dragged.rotation, snappedRot) * 0.09;
        // Prefer pip-matching chain snaps, then end-to-end/spinner, then mosaic bricks
        const matchBonus = pipMatch ? -14 : isMosaicBrick ? 4 : 0;
        const score = dist + rotPenalty + matchBonus;

        if (score < bestScore) {
          bestScore = score;
          best = {
            x: clamped.x,
            y: clamped.y,
            rotation: snappedRot,
            targetTileId: neighbor.tile.id,
            pipMatch,
            matchedPip: pipMatch ? dp.pip : null,
            distance: Number(dist.toFixed(1)),
          };
        }
      }
    }
  }

  return best;
}

/**
 * Analyzes connected flat face-up dominoes on the table to compute open ends and All-Fives totals.
 */
export function analyzeDominoBoard(board: BoardDominoTile[]): DominoChainAnalysis {
  const flatUp = board.filter((t) => t.posture === 'flat' && t.faceUp);
  if (flatUp.length === 0) {
    return { connectedCount: 0, openEndsCount: 0, openPipSum: 0, allFivesScore: 0, endValues: [] };
  }

  if (flatUp.length === 1) {
    const t = flatUp[0].tile;
    const sum = isDoubleTile(t) ? t.a + t.b : t.a + t.b;
    return {
      connectedCount: 1,
      openEndsCount: isDoubleTile(t) ? 1 : 2,
      openPipSum: sum,
      allFivesScore: sum > 0 && sum % 5 === 0 ? sum : 0,
      endValues: isDoubleTile(t) ? [sum] : [t.a, t.b],
    };
  }

  // Detect which ports on each tile are connected to any other tile
  const portCoords = flatUp.map((b) => ({
    tile: b,
    aEnd: localToWorld(b.x, b.y, b.rotation, 0, -DOMINO_TILE_H / 2),
    bEnd: localToWorld(b.x, b.y, b.rotation, 0, DOMINO_TILE_H / 2),
    mLeft: localToWorld(b.x, b.y, b.rotation, -DOMINO_TILE_W / 2, 0),
    mRight: localToWorld(b.x, b.y, b.rotation, DOMINO_TILE_W / 2, 0),
  }));

  const isPortCovered = (px: number, py: number, selfId: string): boolean => {
    for (const other of portCoords) {
      if (other.tile.tile.id === selfId) continue;
      // Check against all main ports of other tiles
      const pts = [other.aEnd, other.bEnd, other.mLeft, other.mRight];
      for (const p of pts) {
        if (Math.hypot(px - p.x, py - p.y) <= 10) return true;
      }
      // Also check if point lies inside/against another tile's bounding box edge
      const rad = (-other.tile.rotation * Math.PI) / 180;
      const dx = px - other.tile.x;
      const dy = py - other.tile.y;
      const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
      const ly = dx * Math.sin(rad) + dy * Math.cos(rad);
      if (Math.abs(lx) <= DOMINO_TILE_W / 2 + 6 && Math.abs(ly) <= DOMINO_TILE_H / 2 + 6) {
        return true;
      }
    }
    return false;
  };

  const endValues: number[] = [];
  let connectedCount = 0;

  for (const item of portCoords) {
    const id = item.tile.tile.id;
    const dbl = isDoubleTile(item.tile.tile);
    const aCovered = isPortCovered(item.aEnd.x, item.aEnd.y, id);
    const bCovered = isPortCovered(item.bEnd.x, item.bEnd.y, id);
    const mlCovered = isPortCovered(item.mLeft.x, item.mLeft.y, id);
    const mrCovered = isPortCovered(item.mRight.x, item.mRight.y, id);

    const anyCovered = aCovered || bCovered || mlCovered || mrCovered;
    if (anyCovered) connectedCount++;

    if (dbl) {
      // A double played in-line / spinner exposes 2*pip when acting as a terminal end
      const sideLinks = (mlCovered ? 1 : 0) + (mrCovered ? 1 : 0);
      const endLinks = (aCovered ? 1 : 0) + (bCovered ? 1 : 0);
      if (sideLinks === 1 && endLinks === 0) {
        endValues.push(item.tile.tile.a * 2);
      } else if (endLinks === 1 && sideLinks === 0) {
        endValues.push(item.tile.tile.a * 2);
      }
    } else {
      if (!aCovered) endValues.push(item.tile.tile.a);
      if (!bCovered) endValues.push(item.tile.tile.b);
    }
  }

  const openPipSum = endValues.reduce((acc, v) => acc + v, 0);
  return {
    connectedCount,
    openEndsCount: endValues.length,
    openPipSum,
    allFivesScore: openPipSum > 0 && openPipSum % 5 === 0 ? openPipSum : 0,
    endValues,
  };
}

/**
 * Generates artistic geometric mosaics or standing topple chains from the set's tiles.
 */
export function generateDominoPattern(
  patternId: DominoPatternId,
  setId: DominoSetId,
  rng: () => number = Math.random
): { board: BoardDominoTile[]; boneyard: BoneyardTile[] } {
  const allTiles = createDominoSet(setId);
  const shuffled = [...allTiles];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const placed: BoardDominoTile[] = [];
  const usedIds = new Set<string>();

  if (patternId === 'spiral') {
    const count = Math.min(shuffled.length, 36);
    const cx = DOMINO_BOARD_WIDTH / 2;
    const cy = DOMINO_BOARD_HEIGHT / 2;
    // Generate evenly spaced Archimedean spiral points by arc length
    let theta = 0.7;
    let lastX = cx + 22 * Math.cos(theta);
    let lastY = cy + 22 * Math.sin(theta);
    const points: Array<{ x: number; y: number }> = [{ x: lastX, y: lastY }];

    while (points.length < count && theta < 24) {
      theta += 0.04;
      const r = 18 + theta * 14.5;
      const px = cx + r * Math.cos(theta);
      const py = cy + r * Math.sin(theta) * 0.72;
      if (Math.hypot(px - lastX, py - lastY) >= 27) {
        if (px > 75 && px < DOMINO_BOARD_WIDTH - 75 && py > 65 && py < DOMINO_BOARD_HEIGHT - 65) {
          points.push({ x: px, y: py });
          lastX = px;
          lastY = py;
        }
      }
    }

    // Orient from outer -> inner so tipping outer tile cascades cleanly to center
    const ordered = [...points].reverse();
    ordered.forEach((pt, idx) => {
      const next = ordered[idx + 1] ?? ordered[idx - 1];
      const angleDeg = next
        ? normalizeDeg(
            (Math.atan2(next.y - pt.y, next.x - pt.x) * 180) / Math.PI + 90
          )
        : 0;
      const tile = shuffled[idx];
      usedIds.add(tile.id);
      placed.push({
        tile,
        x: Number(pt.x.toFixed(1)),
        y: Number(pt.y.toFixed(1)),
        rotation: ordered[idx + 1] ? angleDeg : normalizeDeg(angleDeg + 180),
        faceUp: true,
        posture: 'standing',
        z: idx + 1,
      });
    });
  } else if (patternId === 'wave') {
    const count = Math.min(shuffled.length, 28);
    const pts: Array<{ x: number; y: number }> = [];
    for (let x = 110; x <= 890 && pts.length < count; x += 4) {
      const progress = (x - 110) / 780;
      const y = DOMINO_BOARD_HEIGHT / 2 + Math.sin(progress * Math.PI * 3.1) * 145;
      const prev = pts[pts.length - 1];
      if (!prev || Math.hypot(x - prev.x, y - prev.y) >= 28) {
        pts.push({ x, y });
      }
    }
    pts.forEach((pt, idx) => {
      const next = pts[idx + 1];
      const prev = pts[idx - 1];
      const dirTarget = next ? { dx: next.x - pt.x, dy: next.y - pt.y } : { dx: pt.x - prev.x, dy: pt.y - prev.y };
      const angleDeg = normalizeDeg((Math.atan2(dirTarget.dy, dirTarget.dx) * 180) / Math.PI + 90);
      const tile = shuffled[idx];
      usedIds.add(tile.id);
      placed.push({
        tile,
        x: Number(pt.x.toFixed(1)),
        y: Number(pt.y.toFixed(1)),
        rotation: angleDeg,
        faceUp: true,
        posture: 'standing',
        z: idx + 1,
      });
    });
  } else if (patternId === 'rosette') {
    const cx = DOMINO_BOARD_WIDTH / 2;
    const cy = DOMINO_BOARD_HEIGHT / 2;
    const maxDouble = allTiles.find((t) => t.a === 6 && t.b === 6) ?? shuffled[0];
    usedIds.add(maxDouble.id);
    placed.push({
      tile: maxDouble,
      x: cx,
      y: cy,
      rotation: 0,
      faceUp: true,
      posture: 'flat',
      z: 1,
    });

    const pool = shuffled.filter((t) => t.id !== maxDouble.id);
    let cursor = 0;
    // Inner 8-ray mandala + outer 12-petal crown
    for (let i = 0; i < 8 && cursor < pool.length; i++) {
      const deg = i * 45;
      const dir = getDirectionVector(deg);
      const tile = pool[cursor++];
      usedIds.add(tile.id);
      placed.push({
        tile,
        x: Number((cx + dir.dx * 102).toFixed(1)),
        y: Number((cy + dir.dy * 102).toFixed(1)),
        rotation: deg,
        faceUp: true,
        posture: 'flat',
        z: placed.length + 1,
      });
    }
    for (let i = 0; i < 12 && cursor < pool.length; i++) {
      const deg = i * 30 + 15;
      const dir = getDirectionVector(deg);
      const tile = pool[cursor++];
      usedIds.add(tile.id);
      placed.push({
        tile,
        x: Number((cx + dir.dx * 195).toFixed(1)),
        y: Number((cy + dir.dy * 195).toFixed(1)),
        rotation: normalizeDeg(deg + 90),
        faceUp: true,
        posture: 'flat',
        z: placed.length + 1,
      });
    }
  } else {
    // Parlor Herringbone brick weave
    const cx = DOMINO_BOARD_WIDTH / 2;
    const cy = DOMINO_BOARD_HEIGHT / 2;
    const offsets: Array<{ dx: number; dy: number; rot: number }> = [];
    for (let col = -3; col <= 3; col++) {
      for (let row = -1; row <= 1; row++) {
        const isVert = (col + row) % 2 === 0;
        offsets.push({
          dx: col * 66,
          dy: row * 66 + (col % 2 === 0 ? 0 : 22),
          rot: isVert ? 0 : 90,
        });
      }
    }
    offsets.slice(0, shuffled.length).forEach((o, idx) => {
      const tile = shuffled[idx];
      usedIds.add(tile.id);
      const pos = clampBoardPosition(cx + o.dx, cy + o.dy);
      placed.push({
        tile,
        x: pos.x,
        y: pos.y,
        rotation: o.rot,
        faceUp: true,
        posture: 'flat',
        z: idx + 1,
      });
    });
  }

  const remaining = allTiles.filter((t) => !usedIds.has(t.id));
  return {
    board: placed,
    boneyard: scatterBoneyardTiles(remaining, rng),
  };
}

/**
 * Computes the causal wave schedule for tipping a standing domino tile.
 * Handles straight runs, smooth curves, spirals, and Y-branch splits.
 */
export function computeToppleCascade(
  board: BoardDominoTile[],
  startTileId: string
): ToppleStep[] {
  const standing = board.filter((t) => t.posture === 'standing');
  const start = standing.find((t) => t.tile.id === startTileId);
  if (!start) return [];

  const byId = new Map<string, BoardDominoTile>(standing.map((t) => [t.tile.id, t]));
  const scheduledDelay = new Map<string, number>();
  const steps: ToppleStep[] = [];
  const queue: Array<{ tile: BoardDominoTile; delayMs: number; triggeredBy: string | null }> = [
    { tile: start, delayMs: 0, triggeredBy: null },
  ];
  scheduledDelay.set(start.tile.id, 0);

  while (queue.length > 0) {
    queue.sort((a, b) => a.delayMs - b.delayMs);
    const current = queue.shift()!;
    const { tile, delayMs, triggeredBy } = current;
    const dir = getDirectionVector(tile.rotation);
    const fallenPos = clampBoardPosition(tile.x + dir.dx * 22, tile.y + dir.dy * 22);

    steps.push({
      tileId: tile.tile.id,
      delayMs,
      x: fallenPos.x,
      y: fallenPos.y,
      rotation: tile.rotation,
      triggeredBy,
    });

    // Find any standing tiles inside the forward fall cone
    for (const candidate of byId.values()) {
      if (candidate.tile.id === tile.tile.id) continue;
      const vx = candidate.x - tile.x;
      const vy = candidate.y - tile.y;
      const forwardDist = vx * dir.dx + vy * dir.dy;
      const sideDist = Math.abs(vx * -dir.dy + vy * dir.dx);

      if (forwardDist >= 10 && forwardDist <= 64 && sideDist <= 28) {
        const nextDelay = Math.round(delayMs + Math.max(55, Math.min(130, forwardDist * 2.5)));
        const existing = scheduledDelay.get(candidate.tile.id);
        if (existing === undefined || nextDelay < existing) {
          scheduledDelay.set(candidate.tile.id, nextDelay);
          queue.push({ tile: candidate, delayMs: nextDelay, triggeredBy: tile.tile.id });
        }
      }
    }
  }

  return steps.sort((a, b) => a.delayMs - b.delayMs);
}
