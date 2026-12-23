import assert from 'node:assert/strict';
import test from 'node:test';
import { createEuchreMatch } from './euchreEngine';
import {
  clampStatusNote,
  computeMemberUids,
  findUserSeat,
  generateRoomCode,
  getCanonicalSeatAtView,
  getLiveTeamLabel,
  hydrateEuchreStateForSeat,
  makeBotSeatSlot,
  rotateSeatToView,
  toPublicEuchreState,
  type LiveSeatSlot,
} from './liveEuchreModel';

test('perspective rotation places every player at bottom and maps partners accurately', () => {
  assert.equal(rotateSeatToView('south', 'south'), 'bottom');
  assert.equal(rotateSeatToView('west', 'south'), 'left');
  assert.equal(rotateSeatToView('north', 'south'), 'top');
  assert.equal(rotateSeatToView('east', 'south'), 'right');

  // When seated at North, North sits at bottom, East at left, South partner at top, West at right
  assert.equal(rotateSeatToView('north', 'north'), 'bottom');
  assert.equal(rotateSeatToView('east', 'north'), 'left');
  assert.equal(rotateSeatToView('south', 'north'), 'top');
  assert.equal(rotateSeatToView('west', 'north'), 'right');

  // Inverse mapping round-trips cleanly for all perspectives
  for (const perspective of ['south', 'west', 'north', 'east'] as const) {
    for (const view of ['bottom', 'left', 'top', 'right'] as const) {
      const canonical = getCanonicalSeatAtView(view, perspective);
      assert.equal(rotateSeatToView(canonical, perspective), view);
    }
  }
});

test('room code generation excludes ambiguous 0/O/1/I characters and enforces bounds', () => {
  const code = generateRoomCode(5, () => 0.42);
  assert.equal(code.length, 5);
  assert.match(code, /^[A-Z0-9]{5}$/);
  assert.equal(/[0O1I]/.test(code), false);
});

test('toPublicEuchreState & hydrateEuchreStateForSeat preserve orderedUpcard for dealer_discard', () => {
  const match = createEuchreMatch({ initialDealer: 'east' });
  const dealer = match.dealer;
  const upcard = match.upcard!;
  const publicState = toPublicEuchreState(
    {
      ...match,
      phase: 'dealer_discard',
      turnSeat: dealer,
      trump: upcard.suit as 'Spades' | 'Hearts' | 'Clubs' | 'Diamonds',
      upcard: null,
    },
    { orderedUpcard: upcard }
  );

  const hydrated = hydrateEuchreStateForSeat(publicState, {
    east: {
      roomId: 'TEST5',
      seat: 'east',
      ownerUid: 'u-dealer',
      hand: match.hands.east,
      kitty: match.kitty,
    },
  });

  assert.equal(hydrated.hands.east.length, 6);
  assert.equal(hydrated.hands.east.some((c) => c.id === upcard.id), true);
  assert.equal(hydrated.hands.south.length, 0);
});

test('memberUids and team labels reflect live seat roster', () => {
  const seats: Record<'south' | 'west' | 'north' | 'east', LiveSeatSlot> = {
    south: { uid: 'u1', displayName: 'Alice', isBot: false, accountKind: 'google' },
    west: makeBotSeatSlot('west'),
    north: { uid: 'u2', displayName: 'Bob', isBot: false, accountKind: 'guest' },
    east: makeBotSeatSlot('east'),
  };

  assert.deepEqual(computeMemberUids(seats), ['u1', 'u2']);
  assert.equal(findUserSeat(seats, 'u2'), 'north');
  assert.equal(getLiveTeamLabel('us', seats, 'north'), 'You & Alice');
  assert.equal(getLiveTeamLabel('them', seats, 'north'), 'Silas Pike & Mrs. Vale');
  assert.equal(clampStatusNote('a'.repeat(220)).length, 180);
});
