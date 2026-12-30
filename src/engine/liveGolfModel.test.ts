import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';
import {
  DEFAULT_GOLF_OPTIONS,
  cancelGolfDiscardTake,
  createGolfMatch,
  discardDrawnGolfCard,
  drawGolfFromStock,
  flipGolfSlotAfterDiscard,
  flipOpeningGolfCard,
  swapDrawnGolfCard,
  takeGolfFromDiscard,
  type GolfOnDiscardRule,
  type GolfState,
} from './golfEngine';
import { OPEN_LIVE_ROOM_STATUSES } from './liveEuchreModel';
import {
  computeChangedLiveGolfPrivatePlayers,
  getExpectedLiveGolfPrivateDrawnCard,
  type LiveGolfPlayerMeta,
} from './liveGolfModel';

const FOUR_PLAYERS: LiveGolfPlayerMeta[] = [
  { id: 'p-0', uid: 'uid-host', displayName: 'Host', isBot: false },
  { id: 'p-1', uid: 'uid-guest', displayName: 'Guest', isBot: false },
  { id: 'p-2', uid: null, displayName: 'Bot A', isBot: true },
  { id: 'p-3', uid: null, displayName: 'Bot B', isBot: true },
];

function createTurnReadyGolfMatch(onDiscard: GolfOnDiscardRule = 'optional-flip'): GolfState {
  let state = createGolfMatch(
    { ...DEFAULT_GOLF_OPTIONS, onDiscard },
    FOUR_PLAYERS.map((p) => ({
      id: p.id,
      name: p.displayName,
      isBot: p.isBot,
      uid: p.uid,
    }))
  );
  for (const player of FOUR_PLAYERS) {
    state = flipOpeningGolfCard(state, player.id, 0);
    state = flipOpeningGolfCard(state, player.id, 1);
  }
  assert.equal(state.phase, 'turn_choose');
  return state;
}

describe('computeChangedLiveGolfPrivatePlayers', () => {
  it('writes zero private player docs on match start and opening flips', () => {
    const initial = createGolfMatch(
      DEFAULT_GOLF_OPTIONS,
      FOUR_PLAYERS.map((p) => ({
        id: p.id,
        name: p.displayName,
        isBot: p.isBot,
        uid: p.uid,
      }))
    );

    assert.deepEqual(computeChangedLiveGolfPrivatePlayers(FOUR_PLAYERS, null, initial), []);

    const afterFlip = flipOpeningGolfCard(initial, 'p-0', 0);
    assert.notEqual(afterFlip, initial);
    assert.deepEqual(computeChangedLiveGolfPrivatePlayers(FOUR_PLAYERS, initial, afterFlip), []);
  });

  it('writes zero private player docs when taking or cancelling the public discard', () => {
    const before = createTurnReadyGolfMatch();
    const activeId = before.players[before.turnIndex].id;

    const afterTake = takeGolfFromDiscard(before, activeId);
    assert.equal(afterTake.drawnSource, 'discard');
    assert.deepEqual(computeChangedLiveGolfPrivatePlayers(FOUR_PLAYERS, before, afterTake), []);

    const afterCancel = cancelGolfDiscardTake(afterTake, activeId);
    assert.equal(afterCancel.drawnSource, null);
    assert.deepEqual(computeChangedLiveGolfPrivatePlayers(FOUR_PLAYERS, afterTake, afterCancel), []);

    const afterTakeAgain = takeGolfFromDiscard(afterCancel, activeId);
    const afterSwap = swapDrawnGolfCard(afterTakeAgain, activeId, 2);
    assert.deepEqual(computeChangedLiveGolfPrivatePlayers(FOUR_PLAYERS, afterTakeAgain, afterSwap), []);
  });

  it('writes only the active player doc when drawing from stock and when swapping it away', () => {
    const before = createTurnReadyGolfMatch();
    const activeId = before.players[before.turnIndex].id;

    const afterDraw = drawGolfFromStock(before, activeId);
    assert.equal(afterDraw.drawnSource, 'stock');
    assert.ok(afterDraw.drawnCard);

    const drawWrites = computeChangedLiveGolfPrivatePlayers(FOUR_PLAYERS, before, afterDraw);
    assert.equal(drawWrites.length, 1);
    assert.equal(drawWrites[0].player.id, activeId);
    assert.equal(drawWrites[0].drawnCard?.id, afterDraw.drawnCard.id);

    const afterSwap = swapDrawnGolfCard(afterDraw, activeId, 2);
    assert.equal(afterSwap.drawnSource, null);
    assert.notEqual(afterSwap.turnIndex, afterDraw.turnIndex);

    const swapWrites = computeChangedLiveGolfPrivatePlayers(FOUR_PLAYERS, afterDraw, afterSwap);
    assert.equal(swapWrites.length, 1);
    assert.equal(swapWrites[0].player.id, activeId);
    assert.equal(swapWrites[0].drawnCard, null);
    assert.equal(getExpectedLiveGolfPrivateDrawnCard(afterSwap, activeId), null);
  });

  it('writes only the active player doc on discard_drawn and zero docs on subsequent flip', () => {
    const before = createTurnReadyGolfMatch('must-flip');
    const activeId = before.players[before.turnIndex].id;

    const afterDraw = drawGolfFromStock(before, activeId);
    const afterDiscard = discardDrawnGolfCard(afterDraw, activeId);
    assert.equal(afterDiscard.phase, 'turn_flip_after_discard');

    const discardWrites = computeChangedLiveGolfPrivatePlayers(FOUR_PLAYERS, afterDraw, afterDiscard);
    assert.equal(discardWrites.length, 1);
    assert.equal(discardWrites[0].player.id, activeId);
    assert.equal(discardWrites[0].drawnCard, null);

    const afterFlip = flipGolfSlotAfterDiscard(afterDiscard, activeId, 4);
    assert.deepEqual(computeChangedLiveGolfPrivatePlayers(FOUR_PLAYERS, afterDiscard, afterFlip), []);
  });

  it('includes a single player doc when ownerUid changed after a mid-match departure', () => {
    const before = createTurnReadyGolfMatch();
    const activeId = before.players[before.turnIndex].id;
    const afterTake = takeGolfFromDiscard(before, activeId);

    const updatedPlayers = FOUR_PLAYERS.map((p) =>
      p.id === 'p-1' ? { ...p, uid: null, isBot: true, displayName: 'Guest (Bot)' } : p
    );
    const syncedOwners = new Map<string, string | null>(FOUR_PLAYERS.map((p) => [p.id, p.uid]));

    const writes = computeChangedLiveGolfPrivatePlayers(
      updatedPlayers,
      before,
      afterTake,
      syncedOwners
    );
    assert.equal(writes.length, 1);
    assert.equal(writes[0].player.id, 'p-1');
    assert.equal(writes[0].player.uid, null);
    assert.equal(writes[0].drawnCard, null);
  });
});

describe('server-side open room discovery configuration', () => {
  it('filters strictly for lobby and active statuses', () => {
    assert.deepEqual([...OPEN_LIVE_ROOM_STATUSES], ['lobby', 'active']);
  });

  it('declares matching composite indexes for golfRooms, rooms, and trucoRooms in firestore.indexes.json', () => {
    const indexesPath = resolve(process.cwd(), 'firestore.indexes.json');
    const firebaseConfigPath = resolve(process.cwd(), 'firebase.json');

    const indexesJson = JSON.parse(readFileSync(indexesPath, 'utf8')) as {
      indexes: Array<{
        collectionGroup: string;
        queryScope: string;
        fields: Array<{ fieldPath: string; order: string }>;
      }>;
    };
    const firebaseJson = JSON.parse(readFileSync(firebaseConfigPath, 'utf8')) as {
      firestore?: { rules?: string; indexes?: string };
    };

    assert.equal(firebaseJson.firestore?.indexes, 'firestore.indexes.json');

    for (const collectionGroup of ['golfRooms', 'rooms', 'trucoRooms']) {
      const match = indexesJson.indexes.find((idx) => idx.collectionGroup === collectionGroup);
      assert.ok(match, `Missing composite index for ${collectionGroup}`);
      assert.equal(match.queryScope, 'COLLECTION');
      assert.deepEqual(match.fields, [
        { fieldPath: 'visibility', order: 'ASCENDING' },
        { fieldPath: 'status', order: 'ASCENDING' },
        { fieldPath: 'updatedAt', order: 'DESCENDING' },
      ]);
    }
  });
});
