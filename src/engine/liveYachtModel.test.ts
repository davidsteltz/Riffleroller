import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it } from 'node:test';
import { getYachtCategories } from './yachtEngine';
import {
  MAX_LIVE_YACHT_PLAYERS,
  applyLiveYachtBotHoldsAndRoll,
  applyLiveYachtCommitCategory,
  applyLiveYachtPlayerDeparture,
  applyLiveYachtReleaseAllHolds,
  applyLiveYachtRoll,
  applyLiveYachtToggleHold,
  computeLiveYachtStandings,
  computeYachtMemberUids,
  createInitialLiveYachtPublicState,
  decideLiveYachtBotStep,
  rollSecureD6,
  type LiveYachtPlayerMeta,
  type LiveYachtRoomDoc,
} from './liveYachtModel';

const SAMPLE_PLAYERS: LiveYachtPlayerMeta[] = [
  { id: 'p-0', uid: 'uid-host', displayName: 'Host', isBot: false, accountKind: 'google' },
  { id: 'p-1', uid: 'uid-guest', displayName: 'Guest', isBot: false, accountKind: 'guest' },
  { id: 'p-2', uid: null, displayName: 'Aurelia (Bot)', isBot: true, accountKind: 'bot' },
];

describe('liveYachtModel', () => {
  it('bounds memberUids to unique human UIDs up to MAX_LIVE_YACHT_PLAYERS', () => {
    const manyPlayers: LiveYachtPlayerMeta[] = Array.from({ length: 8 }, (_, idx) => ({
      id: `p-${idx}`,
      uid: `uid-${idx}`,
      displayName: `Player ${idx}`,
      isBot: false,
      accountKind: 'guest',
    }));
    assert.equal(computeYachtMemberUids(manyPlayers).length, MAX_LIVE_YACHT_PLAYERS);
    assert.deepEqual(computeYachtMemberUids(SAMPLE_PLAYERS), ['uid-host', 'uid-guest']);
  });

  it('produces valid 1..6 CSPRNG die rolls and respects held dice across rolls', () => {
    for (let i = 0; i < 40; i += 1) {
      const face = rollSecureD6();
      assert.ok(face >= 1 && face <= 6 && Number.isInteger(face));
    }

    const initial = createInitialLiveYachtPublicState('classic', SAMPLE_PLAYERS);
    // Deterministic rng cycling 1,2,3,4,5 then 6s
    let seq = 0;
    const vals = [0.0, 0.2, 0.4, 0.6, 0.8, 0.99, 0.99, 0.99, 0.99];
    const rng = () => vals[seq++ % vals.length];

    const rolled1 = applyLiveYachtRoll(initial, SAMPLE_PLAYERS, rng);
    assert.equal(rolled1.rollsUsed, 1);
    assert.deepEqual(
      rolled1.dice.map((d) => d.value),
      [1, 2, 3, 4, 5]
    );

    const held0 = applyLiveYachtToggleHold(rolled1, 0);
    assert.equal(held0.dice[0].held, true);
    assert.equal(held0.dice[1].held, false);

    const rolled2 = applyLiveYachtRoll(held0, SAMPLE_PLAYERS, rng);
    assert.equal(rolled2.rollsUsed, 2);
    assert.equal(rolled2.dice[0].value, 1); // held die stays 1
    assert.deepEqual(
      rolled2.dice.slice(1).map((d) => d.value),
      [6, 6, 6, 6]
    );

    const released = applyLiveYachtReleaseAllHolds(rolled2);
    assert.equal(released.dice.every((d) => !d.held), true);
  });

  it('commits Classic & Modern categories, awards Modern +100 Yacht bonus, and finishes cleanly', () => {
    const players = SAMPLE_PLAYERS.slice(0, 2);
    let state = createInitialLiveYachtPublicState('modern', players);
    const categories = getYachtCategories('modern');
    assert.equal(categories.length, 13);

    // Roll five 6s for p-0 and score Yacht (50)
    state = applyLiveYachtRoll(state, players, () => 0.99);
    const r1 = applyLiveYachtCommitCategory(state, players, 'p-0', 'yacht');
    assert.equal(r1.points, 50);
    assert.equal(r1.earnedYachtBonus, false);
    assert.equal(r1.matchFinished, false);
    assert.equal(r1.nextPublicState.turnIndex, 1);
    state = r1.nextPublicState;

    // p-1 scores ones with all 1s
    state = applyLiveYachtRoll(state, players, () => 0.0);
    const r2 = applyLiveYachtCommitCategory(state, players, 'p-1', 'ones');
    assert.equal(r2.points, 5);
    assert.equal(r2.nextPublicState.turnIndex, 0);
    state = r2.nextPublicState;

    // p-0 rolls a second five-of-a-kind (all 6s) and scores Sixes -> +100 Modern Yacht Bonus!
    state = applyLiveYachtRoll(state, players, () => 0.99);
    const r3 = applyLiveYachtCommitCategory(state, players, 'p-0', 'sixes');
    assert.equal(r3.points, 30);
    assert.equal(r3.earnedYachtBonus, true);
    assert.equal(r3.nextPublicState.modernYachtBonuses['p-0'], 1);

    // Finish every remaining box for both players and confirm match completion + winner
    let cur = r3.nextPublicState;
    let finished = false;
    let guard = 0;
    while (!finished && guard < 40) {
      guard += 1;
      const activePlayer = players[cur.turnIndex];
      cur = applyLiveYachtRoll(cur, players, () => 0.5);
      const openCat = categories.find((c) => cur.scorecards[activePlayer.id]?.[c.id] === undefined);
      assert.ok(openCat, 'expected an open category');
      const res = applyLiveYachtCommitCategory(cur, players, activePlayer.id, openCat.id);
      cur = res.nextPublicState;
      finished = res.matchFinished;
    }

    assert.equal(finished, true);
    assert.ok(cur.winnerIds.includes('p-0'));
    const standings = computeLiveYachtStandings(cur, players, true);
    assert.ok(standings[0].totals.grandTotal > standings[1].totals.grandTotal);
  });

  it('handles lobby departure and mid-match bot handoff / empty-room closure cleanly', () => {
    const lobbyRoom: LiveYachtRoomDoc = {
      roomCode: 'YCHT42',
      gameType: 'yacht',
      hostUid: 'uid-host',
      status: 'lobby',
      visibility: 'private',
      memberUids: ['uid-host', 'uid-guest'],
      players: SAMPLE_PLAYERS,
      version: 1,
      publicState: createInitialLiveYachtPublicState('classic', SAMPLE_PLAYERS),
    };

    const afterHostLobbyLeave = applyLiveYachtPlayerDeparture(lobbyRoom, 'uid-host');
    assert.equal(afterHostLobbyLeave.nextHostUid, 'uid-guest');
    assert.equal(afterHostLobbyLeave.nextStatus, 'lobby');
    assert.equal(afterHostLobbyLeave.nextPlayers.length, 2);

    const activeRoom: LiveYachtRoomDoc = {
      ...lobbyRoom,
      status: 'active',
    };
    const afterHostActiveLeave = applyLiveYachtPlayerDeparture(activeRoom, 'uid-host');
    assert.equal(afterHostActiveLeave.nextHostUid, 'uid-guest');
    assert.equal(afterHostActiveLeave.nextStatus, 'active');
    assert.equal(afterHostActiveLeave.nextPlayers.length, 3);
    assert.equal(afterHostActiveLeave.nextPlayers[0].isBot, true);
    assert.equal(afterHostActiveLeave.nextPlayers[0].uid, null);

    // When the final human leaves an active room, status closes to finished
    const afterLastHumanLeave = applyLiveYachtPlayerDeparture(
      {
        ...activeRoom,
        hostUid: afterHostActiveLeave.nextHostUid,
        players: afterHostActiveLeave.nextPlayers,
        memberUids: afterHostActiveLeave.nextMemberUids,
      },
      'uid-guest'
    );
    assert.equal(afterLastHumanLeave.nextMemberUids.length, 0);
    assert.equal(afterLastHumanLeave.nextStatus, 'finished');
  });

  it('bot heuristic rolls, holds, and commits legal categories', () => {
    let state = createInitialLiveYachtPublicState('classic', SAMPLE_PLAYERS);
    state = { ...state, turnIndex: 2 };
    const step1 = decideLiveYachtBotStep(state, 'p-2');
    assert.equal(step1.kind, 'roll');

    // Give bot a non-instant roll on roll 1
    state = {
      ...state,
      rollsUsed: 1,
      dice: [
        { value: 6, held: false },
        { value: 6, held: false },
        { value: 2, held: false },
        { value: 3, held: false },
        { value: 1, held: false },
      ],
    };
    const step2 = decideLiveYachtBotStep(state, 'p-2');
    assert.equal(step2.kind, 'hold_and_roll');
    if (step2.kind === 'hold_and_roll') {
      assert.deepEqual(step2.holds, [true, true, false, false, false]);
      state = applyLiveYachtBotHoldsAndRoll(state, SAMPLE_PLAYERS, step2.holds, () => 0.99);
      assert.equal(state.rollsUsed, 2);
      assert.deepEqual(
        state.dice.map((d) => d.value),
        [6, 6, 6, 6, 6]
      );
    }

    const step3 = decideLiveYachtBotStep(state, 'p-2');
    assert.deepEqual(step3, { kind: 'commit', category: 'yacht' });
  });

  it('declares matching yachtRooms composite index in firestore.indexes.json', () => {
    const raw = readFileSync(resolve(process.cwd(), 'firestore.indexes.json'), 'utf8');
    const parsed = JSON.parse(raw) as {
      indexes?: Array<{
        collectionGroup: string;
        queryScope: string;
        fields: Array<{ fieldPath: string; order?: string }>;
      }>;
    };
    const idx = (parsed.indexes ?? []).find((entry) => entry.collectionGroup === 'yachtRooms');
    assert.ok(idx, 'Expected composite index for yachtRooms');
    assert.equal(idx.queryScope, 'COLLECTION');
    assert.deepEqual(idx.fields, [
      { fieldPath: 'visibility', order: 'ASCENDING' },
      { fieldPath: 'status', order: 'ASCENDING' },
      { fieldPath: 'updatedAt', order: 'DESCENDING' },
    ]);
  });
});
