import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatTeamScore,
  getEuchreHudSummary,
  getGolfHudSummary,
  getMexicanTrainHudSummary,
  getTrucoHudSummary,
  shouldCollapseHudOnKey,
} from './gameplayHudModel';

test('formatTeamScore formats compact paired scores with optional target', () => {
  assert.equal(formatTeamScore('Us', 6, 'Them', 4, 10), 'Us 6–4 Them / 10');
  assert.equal(formatTeamScore('You', 12, 'Don Facundo', 9), 'You 12–9 Don Facundo');
});

test('getEuchreHudSummary reflects trump, lead suit, trick progress, and alone status', () => {
  const playing = getEuchreHudSummary({
    myTeamLabel: 'Us',
    myScore: 4,
    oppTeamLabel: 'Them',
    oppScore: 3,
    targetScore: 10,
    handNumber: 3,
    phase: 'playing',
    completedTricksCount: 2,
    tricksWonMyTeam: 1,
    tricksWonOppTeam: 1,
    trump: 'Hearts',
    ledSuit: 'Spades',
    dealerName: 'Silas',
    turnSeatName: 'You',
    isMyTurn: true,
    aloneSeatName: 'You',
    makerTeamLabel: 'Us',
  });

  assert.equal(playing.scoreText, 'Us 4–3 Them / 10');
  assert.equal(playing.trickStatus, 'Trick 3/5');
  assert.equal(playing.trumpStatus, '♥ Hearts');
  assert.equal(playing.leadStatus, 'Led ♠ Spades');
  assert.equal(playing.tricksWonText, '1–1');
  assert.ok(playing.metrics.some((m) => m.id === 'alone' && m.value === 'You'));

  const bidding = getEuchreHudSummary({
    myTeamLabel: 'Us',
    myScore: 0,
    oppTeamLabel: 'Them',
    oppScore: 0,
    targetScore: 10,
    handNumber: 1,
    phase: 'bidding_r1',
    completedTricksCount: 0,
    tricksWonMyTeam: 0,
    tricksWonOppTeam: 0,
    trump: null,
    ledSuit: null,
    dealerName: 'Aunt Rue',
    turnSeatName: 'You',
    isMyTurn: true,
  });

  assert.equal(bidding.trickStatus, 'Bid R1');
  assert.equal(bidding.trumpStatus, 'No trump yet');
  assert.equal(bidding.leadStatus, 'Your call');
});

test('getTrucoHudSummary reports hand, trick, stake, lead, and Envido/Flor accurately', () => {
  const summary = getTrucoHudSummary({
    myTeamLabel: 'You',
    myScore: 8,
    oppTeamLabel: 'Don Facundo',
    oppScore: 6,
    targetScore: 15,
    handNumber: 4,
    phase: 'playing',
    completedTricksCount: 1,
    currentTrickLeaderName: 'Don Facundo',
    manoName: 'You',
    turnSeatName: 'You',
    isMyTurn: true,
    trucoLevel: 2,
    envidoCount: 31,
    hasFlor: true,
    florEnabled: true,
  });

  assert.equal(summary.trickStatus, 'Trick 2/3');
  assert.equal(summary.stakeShort, 'Retruco');
  assert.equal(summary.stakeFull, 'Retruco (3 pts)');
  assert.equal(summary.leadStatus, 'Led by Don Facundo');
  assert.equal(summary.envidoStatus, 'Envido 31 · Flor');
  assert.equal(summary.metrics.find((m) => m.id === 'stake')?.tone, 'gold');
});

test('getGolfHudSummary tracks hole progress, final round alerts, and leader', () => {
  const summary = getGolfHudSummary({
    holeNumber: 5,
    totalHoles: 9,
    phase: 'turn_choose',
    viewerScore: 14,
    viewerHasCompletedHoles: true,
    leaderName: 'Clara',
    leaderScore: 9,
    finalRoundTriggered: true,
    deckCount: 2,
    isLobbyWaiting: false,
  });

  assert.equal(summary.holeStatus, 'Hole 5/9');
  assert.equal(summary.phaseStatus, 'Final Round');
  assert.equal(summary.scoreStatus, '14 pts');
  assert.equal(summary.leaderStatus, 'Clara (9)');
  assert.equal(summary.metrics.find((m) => m.id === 'phase')?.tone, 'alert');
  assert.equal(summary.metrics.find((m) => m.id === 'decks')?.value, '2 Decks');
});

test('getMexicanTrainHudSummary captures round, engine, boneyard, and pending double alerts', () => {
  const summary = getMexicanTrainHudSummary({
    setLabelShort: 'Double-12',
    roundNumber: 3,
    enginePip: 10,
    boneyardCount: 24,
    viewerScore: 19,
    viewerTilesLeft: 7,
    isMyTurn: true,
    turnSeatName: 'You',
    hasPendingDouble: true,
    mustSatisfyOwnDouble: true,
    phase: 'playing',
  });

  assert.equal(summary.roundStatus, 'Round 3');
  assert.equal(summary.engineStatus, 'Engine 10·10');
  assert.equal(summary.turnStatus, 'Cover your double');
  assert.equal(summary.metrics.find((m) => m.id === 'turn')?.tone, 'alert');
});

test('shouldCollapseHudOnKey collapses only on Escape when expanded and outside text inputs', () => {
  assert.equal(shouldCollapseHudOnKey('Escape', true, 'BUTTON'), true);
  assert.equal(shouldCollapseHudOnKey('Escape', true, 'BODY'), true);
  assert.equal(shouldCollapseHudOnKey('Escape', false, 'BODY'), false);
  assert.equal(shouldCollapseHudOnKey('Enter', true, 'BODY'), false);
  assert.equal(shouldCollapseHudOnKey('Escape', true, 'INPUT'), false);
  assert.equal(shouldCollapseHudOnKey('Escape', true, 'TEXTAREA'), false);
});
