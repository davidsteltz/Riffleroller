import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLiveRoomInviteHash } from './liveRoomRouting';

test('parseLiveRoomInviteHash parses valid Euchre, Golf, Truco, and Domino invite hashes', () => {
  assert.deepEqual(parseLiveRoomInviteHash('#/euchre/ab3k9p'), {
    game: 'euchre',
    roomCode: 'AB3K9P',
  });
  assert.deepEqual(parseLiveRoomInviteHash('#/golf/GOLF42'), {
    game: 'golf',
    roomCode: 'GOLF42',
  });
  assert.deepEqual(parseLiveRoomInviteHash('#/truco/tr99'), {
    game: 'truco',
    roomCode: 'TR99',
  });
  assert.deepEqual(parseLiveRoomInviteHash('#/dominoes/MT8877'), {
    game: 'dominoes',
    roomCode: 'MT8877',
  });
  assert.deepEqual(parseLiveRoomInviteHash('#/mexican-train/mt1234'), {
    game: 'dominoes',
    roomCode: 'MT1234',
  });
  assert.deepEqual(parseLiveRoomInviteHash('#/yacht/ycht99'), {
    game: 'yacht',
    roomCode: 'YCHT99',
  });
});

test('parseLiveRoomInviteHash ignores non-invite hashes and invalid room codes', () => {
  assert.equal(parseLiveRoomInviteHash(''), null);
  assert.equal(parseLiveRoomInviteHash('#/privacy'), null);
  assert.equal(parseLiveRoomInviteHash('#/broadside'), null);
  assert.equal(parseLiveRoomInviteHash('#/euchre/ab'), null);
  assert.equal(parseLiveRoomInviteHash('#/unknown/ABCD12'), null);
});
