import assert from 'node:assert/strict';
import test from 'node:test';
import { createMexicanTrainMatch } from './mexicanTrainEngine';
import {
  createInitialDominoSeats,
  extractDominoPublicState,
  findDominoUserSeat,
  getOrderedSeatsFromPerspective,
  hydrateMtStateFromRoom,
  type LiveDominoRoomDoc,
} from './liveMexicanTrainModel';

test('extractDominoPublicState strips concealed hands and boneyard tiles', () => {
  const state = createMexicanTrainMatch({ setId: 'double-6' });
  const pub = extractDominoPublicState(state);
  assert.equal('hands' in pub, false);
  assert.equal('boneyard' in pub, false);
  assert.equal(pub.handCounts.south, 5);
  assert.equal(pub.boneyardCount, state.boneyard.length);
});

test('hydrateMtStateFromRoom merges only provided private seat hands', () => {
  const state = createMexicanTrainMatch({ setId: 'double-6' });
  const pub = extractDominoPublicState(state);
  const seats = createInitialDominoSeats({
    uid: 'host-1',
    displayName: 'Host',
    isBot: false,
    accountKind: 'guest',
  });
  const room: LiveDominoRoomDoc = {
    roomCode: 'MT77K',
    gameType: 'mexican-train',
    hostUid: 'host-1',
    status: 'active',
    visibility: 'private',
    memberUids: ['host-1'],
    seats,
    version: 1,
    publicState: pub,
  };

  const hydrated = hydrateMtStateFromRoom(
    room,
    { south: { roomId: 'MT77K', seat: 'south', ownerUid: 'host-1', hand: state.hands.south } },
    []
  );
  assert.equal(hydrated.hands.south.length, 5);
  assert.equal(hydrated.hands.west.length, 0);
  assert.equal(hydrated.handCounts.west, 5);
  assert.equal(hydrated.boneyard.length, 0);
  assert.equal(hydrated.boneyardCount, state.boneyard.length);
  assert.equal(findDominoUserSeat(room.seats, 'host-1'), 'south');
  assert.equal(findDominoUserSeat(room.seats, 'nobody'), null);
});

test('getOrderedSeatsFromPerspective always puts perspective seat first', () => {
  assert.deepEqual(getOrderedSeatsFromPerspective('north'), ['north', 'east', 'south', 'west']);
  assert.deepEqual(getOrderedSeatsFromPerspective('west'), ['west', 'north', 'east', 'south']);
});
