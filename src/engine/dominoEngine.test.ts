import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DOMINO_TILE_H,
  DOMINO_TILE_W,
  DOMINO_SNAP_GAP,
  analyzeDominoBoard,
  computeToppleCascade,
  createDominoSet,
  createDominoTableState,
  findBestDominoSnap,
  generateDominoPattern,
  scatterBoneyardTiles,
  type BoardDominoTile,
} from './dominoEngine';

function makeSeededRng(seed = 808): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

test('createDominoSet builds exact Double-6 (28), Double-9 (55), and Double-12 (91) unique sets', () => {
  const d6 = createDominoSet('double-6');
  assert.equal(d6.length, 28);
  assert.equal(new Set(d6.map((t) => t.id)).size, 28);
  assert.ok(d6.some((t) => t.a === 0 && t.b === 0));
  assert.ok(d6.some((t) => t.a === 6 && t.b === 6));

  const d9 = createDominoSet('double-9');
  assert.equal(d9.length, 55);
  assert.equal(new Set(d9.map((t) => t.id)).size, 55);
  assert.ok(d9.some((t) => t.a === 9 && t.b === 9));

  const d12 = createDominoSet('double-12');
  assert.equal(d12.length, 91);
  assert.equal(new Set(d12.map((t) => t.id)).size, 91);
  assert.ok(d12.some((t) => t.a === 12 && t.b === 12));

  const table = createDominoTableState('double-9', 'polychrome', makeSeededRng(42));
  assert.equal(table.boneyard.length, 55);
  const reswarmed = scatterBoneyardTiles(d6, makeSeededRng(7));
  assert.equal(reswarmed.length, 28);
});

test('findBestDominoSnap aligns matching pip ends and spinner doubles cleanly without forcing distant drops', () => {
  const anchor: BoardDominoTile = {
    tile: { id: 'dom-4-6', a: 4, b: 6 },
    x: 400,
    y: 280,
    rotation: 270, // A (4) left at 358, B (6) right at 442
    faceUp: true,
    posture: 'flat',
    z: 1,
  };

  // Dragging 2-6 near B-end (442, 280) should snap aligned horizontally with B(6) kissing B(6)
  const matchingDrag: BoardDominoTile = {
    tile: { id: 'dom-2-6', a: 2, b: 6 },
    x: 492,
    y: 288,
    rotation: 90,
    faceUp: true,
    posture: 'flat',
    z: 2,
  };

  const snap = findBestDominoSnap(matchingDrag, [anchor]);
  assert.ok(snap, 'Expected matching pip snap candidate');
  assert.equal(snap.pipMatch, true);
  assert.equal(snap.matchedPip, 6);
  assert.equal(snap.rotation, 90);
  assert.ok(Math.abs(snap.x - (400 + DOMINO_TILE_H + DOMINO_SNAP_GAP)) < 0.2);
  assert.ok(Math.abs(snap.y - 280) < 0.2);

  // Dragging Double-6 near B-end (442, 280) snaps upright as spinner (center x = 400 + 42 + 21 + gap)
  const spinnerDrag: BoardDominoTile = {
    tile: { id: 'dom-6-6', a: 6, b: 6 },
    x: 468,
    y: 284,
    rotation: 0,
    faceUp: true,
    posture: 'flat',
    z: 3,
  };
  const spinnerSnap = findBestDominoSnap(spinnerDrag, [anchor]);
  assert.ok(spinnerSnap, 'Expected spinner double perpendicular snap');
  assert.equal(spinnerSnap.pipMatch, true);
  assert.ok(
    Math.abs(spinnerSnap.x - (400 + DOMINO_TILE_H / 2 + DOMINO_TILE_W / 2 + DOMINO_SNAP_GAP)) < 0.5
  );

  // Distant placement returns null so creative freeform placement stays unhindered
  const farDrag: BoardDominoTile = {
    ...matchingDrag,
    x: 820,
    y: 450,
  };
  assert.equal(findBestDominoSnap(farDrag, [anchor]), null);
});

test('analyzeDominoBoard computes open chain ends and All Fives multiples accurately', () => {
  // Single Double-5 -> open sum 10 (All Fives = 10)
  const d5: BoardDominoTile = {
    tile: { id: 'dom-5-5', a: 5, b: 5 },
    x: 500,
    y: 280,
    rotation: 0,
    faceUp: true,
    posture: 'flat',
    z: 1,
  };
  const singleAnalysis = analyzeDominoBoard([d5]);
  assert.equal(singleAnalysis.openPipSum, 10);
  assert.equal(singleAnalysis.allFivesScore, 10);

  // Double-5 with 5-0 snapped on right (ends = 10 from Double-5 + 0 from 5-0 -> 10)
  const fiveZero: BoardDominoTile = {
    tile: { id: 'dom-0-5', a: 0, b: 5 },
    x: 500 + DOMINO_TILE_W / 2 + DOMINO_TILE_H / 2 + DOMINO_SNAP_GAP,
    y: 280,
    rotation: 90, // A(0) is right (+X), B(5) is left (-X) touching Double-5
    faceUp: true,
    posture: 'flat',
    z: 2,
  };
  const twoAnalysis = analyzeDominoBoard([d5, fiveZero]);
  assert.equal(twoAnalysis.openPipSum, 10);
  assert.equal(twoAnalysis.allFivesScore, 10);
});

test('generateDominoPattern conserves set tiles and computeToppleCascade knocks down full standing spiral', () => {
  const spiral = generateDominoPattern('spiral', 'double-9', makeSeededRng(33));
  assert.ok(spiral.board.length >= 25);
  assert.equal(spiral.board.length + spiral.boneyard.length, 55);
  assert.ok(spiral.board.every((t) => t.posture === 'standing'));

  const startId = spiral.board[0].tile.id;
  const cascade = computeToppleCascade(spiral.board, startId);
  assert.ok(
    cascade.length >= spiral.board.length - 2,
    `Expected nearly all standing spiral tiles to topple, got ${cascade.length}/${spiral.board.length}`
  );
  assert.equal(cascade[0].tileId, startId);
  assert.equal(cascade[0].delayMs, 0);
  for (let i = 1; i < cascade.length; i++) {
    assert.ok(cascade[i].delayMs >= cascade[i - 1].delayMs);
  }
});
