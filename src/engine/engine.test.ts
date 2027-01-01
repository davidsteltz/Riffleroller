import test from 'node:test';
import assert from 'node:assert/strict';
import { createDeck } from './decks';
import {
  buildRifflePlan,
  applyOverhandPass,
  cutDeckAtIndex,
  washShuffle,
  estimateDeckDisorder,
  createManualRiffleSession,
  advanceDualThumbRiffle,
  evaluateRiffleEvenness,
  stepManualRiffleSide,
  stepManualRiffleBalanced,
  finishManualRiffle,
  bridgePartialManualRiffle,
} from './shuffleEngine';
import {
  createDiceFromSides,
  castDicePool,
  summarizeDicePool,
} from './diceEngine';

function makeSeededRng(seed = 42): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

test('createDeck produces exact counts and unique ids for all deck types', () => {
  const std = createDeck('standard');
  assert.equal(std.length, 52);
  assert.equal(new Set(std.map((c) => c.id)).size, 52);

  const esp = createDeck('spanish');
  assert.equal(esp.length, 48);
  assert.equal(new Set(esp.map((c) => c.id)).size, 48);
  assert.ok(esp.some((c) => c.suit === 'Oros' && c.name === 'Rey de Oros'));

  const tarot = createDeck('tarot');
  assert.equal(tarot.length, 78);
  assert.equal(tarot.filter((c) => c.isMajorArcana).length, 22);
  assert.equal(tarot.filter((c) => !c.isMajorArcana).length, 56);
  assert.equal(new Set(tarot.map((c) => c.id)).size, 78);

  const euchre = createDeck('euchre');
  assert.equal(euchre.length, 24);
  assert.equal(new Set(euchre.map((c) => c.id)).size, 24);
});

test('buildRifflePlan conserves every card and genuinely interleaves packets', () => {
  const deck = createDeck('standard');
  const rng = makeSeededRng(101);
  const plan = buildRifflePlan(deck, { splitRatio: 0.5, handBias: 0, rng });

  assert.equal(plan.leftPacket.length, 26);
  assert.equal(plan.rightPacket.length, 26);
  assert.equal(plan.dropSequence.length, 52);
  assert.equal(plan.resultDeck.length, 52);

  const originalIds = new Set(deck.map((c) => c.id));
  const resultIds = new Set(plan.resultDeck.map((c) => c.id));
  assert.deepEqual(resultIds, originalIds);

  // Order must change noticeably after a riffle
  const disorder = estimateDeckDisorder(plan.resultDeck, deck);
  assert.ok(disorder >= 40, `Expected meaningful disorder, got ${disorder}%`);
});

test('manual leaf-by-leaf riffle session respects custom left/right drops and conserves all cards', () => {
  const deck = createDeck('standard');
  const rng = makeSeededRng(99);
  let session = createManualRiffleSession(deck, 0.4, false, rng);

  assert.equal(session.leftRemaining.length, 21);
  assert.equal(session.rightRemaining.length, 31);

  // Drop 2 specifically from left, then 3 from right, then 4 balanced
  const step1 = stepManualRiffleSide(session, 'left', 2);
  session = step1.session;
  assert.deepEqual(step1.dropped, ['left', 'left']);
  assert.equal(session.leftRemaining.length, 19);
  assert.equal(session.interleaved.length, 2);

  const step2 = stepManualRiffleSide(session, 'right', 3);
  session = step2.session;
  assert.deepEqual(step2.dropped, ['right', 'right', 'right']);
  assert.equal(session.rightRemaining.length, 28);
  assert.equal(session.interleaved.length, 5);

  const step3 = stepManualRiffleBalanced(session, 4, rng);
  session = step3.session;
  assert.equal(session.interleaved.length, 9);

  const finalDeck = finishManualRiffle(session, rng);
  assert.equal(finalDeck.length, 52);
  assert.deepEqual(new Set(finalDeck.map((c) => c.id)), new Set(deck.map((c) => c.id)));
  assert.equal(finalDeck[0].id, deck[0].id);
  assert.equal(finalDeck[2].id, deck[21].id);
});

test('bridgePartialManualRiffle preserves the woven portion and stacks un-woven clumps intact', () => {
  const deck = createDeck('standard');
  let session = createManualRiffleSession(deck, 0.5, false);
  // Manually weave 14 cards (7L + 7R alternating) leaving 19L + 19R un-woven
  for (let i = 0; i < 7; i++) {
    session = stepManualRiffleSide(session, 'left', 1).session;
    session = stepManualRiffleSide(session, 'right', 1).session;
  }
  assert.equal(session.interleaved.length, 14);
  assert.equal(session.leftRemaining.length, 19);
  assert.equal(session.rightRemaining.length, 19);

  const bridged = bridgePartialManualRiffle(session);
  assert.equal(bridged.wovenCount, 14);
  assert.equal(bridged.unWovenCount, 38);
  assert.equal(bridged.resultDeck.length, 52);
  assert.deepEqual(new Set(bridged.resultDeck.map((c) => c.id)), new Set(deck.map((c) => c.id)));

  // First 14 cards must match exact interleaved order
  for (let i = 0; i < 14; i++) {
    assert.equal(bridged.resultDeck[i].id, session.interleaved[i].id);
  }
  // Remaining 38 cards must remain intact left clump then right clump (NOT artificially interleaved)
  for (let i = 0; i < 19; i++) {
    assert.equal(bridged.resultDeck[14 + i].id, session.leftRemaining[i].id);
    assert.equal(bridged.resultDeck[33 + i].id, session.rightRemaining[i].id);
  }

  // Honest evenness reflects the un-woven clump tail (never falsely claiming Perfect Faro)
  assert.equal(bridged.dropHistory.length, 52);
  const metrics = evaluateRiffleEvenness(bridged.dropHistory);
  assert.equal(metrics.isPerfectFaro, false);
  assert.ok(metrics.alternatingPercent < 40, `Expected sloppy partial bridge evenness < 40%, got ${metrics.alternatingPercent}%`);
});

test('advanceDualThumbRiffle produces a perfect 1:1 Faro weave when both thumbs move evenly and clumps when uneven', () => {
  // 1. Even movement across all 78 Tarot cards (39 left, 39 right) in 120 analog steps
  const tarot = createDeck('tarot');
  let evenSession = createManualRiffleSession(tarot, 0.5, false);
  for (let step = 1; step <= 120; step++) {
    const p = step / 120;
    evenSession = advanceDualThumbRiffle(evenSession, p, p).session;
  }
  assert.equal(evenSession.leftRemaining.length, 0);
  assert.equal(evenSession.rightRemaining.length, 0);
  assert.equal(evenSession.interleaved.length, 78);
  assert.deepEqual(new Set(evenSession.interleaved.map((c) => c.id)), new Set(tarot.map((c) => c.id)));

  const evenMetrics = evaluateRiffleEvenness(evenSession.dropHistory);
  assert.equal(evenMetrics.isPerfectFaro, true);
  assert.equal(evenMetrics.alternatingPercent, 100);
  // First 4 cards must alternate cleanly L0, R0, L1, R1
  assert.equal(evenSession.interleaved[0].id, tarot[0].id);
  assert.equal(evenSession.interleaved[1].id, tarot[39].id);
  assert.equal(evenSession.interleaved[2].id, tarot[1].id);
  assert.equal(evenSession.interleaved[3].id, tarot[40].id);

  // 2. Uneven movement: Right thumb surges ahead (50%) while Left stays at 10%, plus ratchet check
  const std = createDeck('standard');
  let uneven = createManualRiffleSession(std, 0.5, false);
  uneven = advanceDualThumbRiffle(uneven, 0.0, 0.25).session; // ~6 right cards drop first
  const rightClumpCount = uneven.dropHistory.filter((s) => s === 'right').length;
  assert.ok(rightClumpCount >= 6, `Expected right clump >= 6, got ${rightClumpCount}`);
  assert.equal(uneven.dropHistory.filter((s) => s === 'left').length, 0);

  // Pulling stick back toward 0 must NOT un-drop cards (monotonic ratchet)
  const ratcheted = advanceDualThumbRiffle(uneven, 0.0, 0.05);
  assert.equal(ratcheted.dropped.length, 0);
  assert.equal(ratcheted.session.interleaved.length, uneven.interleaved.length);
  assert.equal(ratcheted.session.rightProgress, 0.25);

  // Finish both thumbs to 100%
  uneven = advanceDualThumbRiffle(ratcheted.session, 1, 1).session;
  assert.equal(uneven.interleaved.length, 52);
  assert.deepEqual(new Set(uneven.interleaved.map((c) => c.id)), new Set(std.map((c) => c.id)));
  const unevenMetrics = evaluateRiffleEvenness(uneven.dropHistory);
  assert.equal(unevenMetrics.isPerfectFaro, false);
  assert.ok(unevenMetrics.alternatingPercent < 100);
});

test('applyOverhandPass, cutDeckAtIndex, and washShuffle preserve all cards', () => {
  const tarot = createDeck('tarot');
  const rng = makeSeededRng(77);

  const cut = cutDeckAtIndex(tarot, 20);
  assert.equal(cut.length, 78);
  assert.equal(cut[0].id, tarot[20].id);
  assert.equal(cut[cut.length - 1].id, tarot[19].id);

  const overhand = applyOverhandPass(tarot, 0.7, true, rng);
  assert.equal(overhand.length, 78);
  assert.equal(new Set(overhand.map((c) => c.id)).size, 78);

  const washed = washShuffle(tarot, true, rng);
  assert.equal(washed.length, 78);
  assert.equal(new Set(washed.map((c) => c.id)).size, 78);
  assert.ok(washed.some((c) => c.reversed), 'Tarot wash should reverse some cards');
});

test('diceEngine rolls valid ranges, preserves held dice, and sums accurately', () => {
  const rng = makeSeededRng(2026);
  const pool = createDiceFromSides([4, 6, 8, 20, 100], rng);
  assert.equal(pool.length, 5);

  // Lock the d20
  pool[3].held = true;
  const lockedValue = pool[3].value;
  const lockedX = pool[3].x;

  const rolled = castDicePool(pool, 0.85, rng);
  assert.equal(rolled.length, 5);
  assert.equal(rolled[3].value, lockedValue);
  assert.equal(rolled[3].x, lockedX);

  for (const die of rolled) {
    assert.ok(die.value >= 1 && die.value <= die.sides, `Out of bounds: ${die.value} for d${die.sides}`);
  }

  const summary = summarizeDicePool(rolled);
  const expectedSum = rolled.reduce((acc, d) => acc + d.value, 0);
  assert.equal(summary.total, expectedSum);
  assert.equal(summary.heldCount, 1);
  assert.equal(summary.notation, '1d4 + 1d6 + 1d8 + 1d20 + 1d100');
});

test('custom die sides validate cleanly (2..1000) and roll in exact bounds', async () => {
  const { sanitizeDieSides } = await import('./diceEngine');
  assert.equal(sanitizeDieSides(2), 2);
  assert.equal(sanitizeDieSides(30), 30);
  assert.equal(sanitizeDieSides(1000), 1000);
  assert.equal(sanitizeDieSides(1), null);
  assert.equal(sanitizeDieSides(0), null);
  assert.equal(sanitizeDieSides(-6), null);
  assert.equal(sanitizeDieSides(1001), null);
  assert.equal(sanitizeDieSides(Number.NaN), null);
  assert.equal(sanitizeDieSides(6.5), null);

  const rng = makeSeededRng(777);
  const customPool = createDiceFromSides([2, 7, 30, 1000], rng);
  const cast = castDicePool(customPool, 0.8, rng);
  for (const die of cast) {
    assert.ok(die.value >= 1 && die.value <= die.sides);
  }
  assert.equal(summarizeDicePool(cast).notation, '1d2 + 1d7 + 1d30 + 1d1000');

  // Adding dice to a 6-die preset must never overlap an existing die
  const { appendDieToPool } = await import('./diceEngine');
  let expanded = createDiceFromSides([4, 6, 8, 10, 12, 20], rng);
  expanded = appendDieToPool(expanded, 2, rng);
  expanded = appendDieToPool(expanded, 30, rng);
  for (let i = 0; i < expanded.length; i++) {
    for (let j = i + 1; j < expanded.length; j++) {
      const dist = Math.hypot((expanded[i].x - expanded[j].x) / 10, (expanded[i].y - expanded[j].y) / 27);
      assert.ok(dist >= 0.95, `Dice ${i} and ${j} overlapped: normDist=${dist.toFixed(2)}`);
    }
  }
});

test('binaural ITD/ILD spatializer and material acoustic profiles behave physically', async () => {
  const { computeBinauralParams, getMaterialAcousticProfile } = await import('./soundEngine');

  const center = computeBinauralParams(0);
  assert.equal(center.leftDelaySec, 0);
  assert.equal(center.rightDelaySec, 0);
  assert.ok(Math.abs(center.leftGain - center.rightGain) < 0.0001);
  assert.equal(center.leftCutoffHz, 18000);
  assert.equal(center.rightCutoffHz, 18000);

  const left = computeBinauralParams(-0.6);
  assert.equal(left.leftDelaySec, 0);
  assert.ok(left.rightDelaySec > 0.0001 && left.rightDelaySec < 0.0005);
  assert.ok(left.leftGain > left.rightGain);
  assert.ok(left.rightCutoffHz < left.leftCutoffHz, 'Contralateral right ear should have head-shadow rolloff');

  const right = computeBinauralParams(0.6);
  assert.equal(right.rightDelaySec, 0);
  assert.ok(right.leftDelaySec > 0.0001);
  assert.ok(right.rightGain > right.leftGain);
  assert.ok(right.leftCutoffHz < right.rightCutoffHz);

  const brass = getMaterialAcousticProfile('brass');
  const ivory = getMaterialAcousticProfile('ivory');
  assert.ok(brass.decaySec > ivory.decaySec, 'Machined brass should ring longer than carved ivory');
  assert.ok(brass.baseFreqMin > ivory.baseFreqMin);
});

test('riffleKinematics models independent hand curl, diamond interlock, seam bias, and bow-up bridge', async () => {
  const { computeRiffleKinematics } = await import('./riffleKinematics');

  // 1. Splitting with left-heavy splitRatio emphasizes left split seam glint
  const splitLeftHeavy = computeRiffleKinematics({
    splitProgress: 0.8,
    cascadeProgress: 0,
    splitRatio: 0.68,
    leftThumbProgress: 0,
    rightThumbProgress: 0,
    phase: 'splitting',
    bridgeProgress: 0,
  });
  assert.ok(splitLeftHeavy.left.seamGlintOpacity > splitLeftHeavy.right.seamGlintOpacity);
  assert.ok(splitLeftHeavy.left.curlTension > 0.7);
  assert.ok(splitLeftHeavy.left.thumbShadowOpacity > 0.5);

  // 2. Releasing only left thumb relaxes left curl while right remains bent in tension
  const weavingAsym = computeRiffleKinematics({
    splitProgress: 0.75,
    cascadeProgress: 0.4,
    splitRatio: 0.5,
    leftThumbProgress: 0.85,
    rightThumbProgress: 0.1,
    phase: 'cascading',
    bridgeProgress: 0,
  });
  assert.ok(weavingAsym.left.curlTension < weavingAsym.right.curlTension);
  assert.ok(Math.abs(weavingAsym.left.spreadFactor) < 0.75, 'Packets tuck inward for corner-to-corner diamond overlap');

  // 3. Bridging beats: bow-up spine peak around 0.36, waterfall active mid-bridge, settle at 1.0
  const bowPeak = computeRiffleKinematics({
    splitProgress: 0.4,
    cascadeProgress: 1,
    splitRatio: 0.5,
    leftThumbProgress: 1,
    rightThumbProgress: 1,
    phase: 'bridging',
    bridgeProgress: 0.35,
  });
  assert.ok(bowPeak.bridgeSpineGlow > 0.9);
  assert.ok(bowPeak.bridgeLiftPx < -10);
  assert.ok(bowPeak.left.rotateYDeg > 20 && bowPeak.right.rotateYDeg < -20);

  const bridgeEnd = computeRiffleKinematics({
    splitProgress: 0.4,
    cascadeProgress: 1,
    splitRatio: 0.5,
    leftThumbProgress: 1,
    rightThumbProgress: 1,
    phase: 'bridging',
    bridgeProgress: 1,
  });
  assert.equal(bridgeEnd.waterfallProgress, 1);
  assert.equal(bridgeEnd.left.opacity, 0);
  assert.equal(bridgeEnd.bridgeSpineGlow, 0);
});

test('tableThemes exposes 8 dark-to-light textured surfaces, light-surface flags, and authentic default deck pairings', async () => {
  const {
    TABLE_THEME_LIST,
    TABLE_THEMES,
    DECK_DEFAULT_THEMES,
    GLOBAL_DEFAULT_TABLE_THEME,
    isValidTableThemeId,
    resolveTableThemeForDeck,
  } = await import('./tableThemes');
  const { DECK_DEFINITIONS, getDeckDefaultSurfaceId, isInDevelopmentDeck } = await import('./decks');
  const { getSurfaceAudioTuning } = await import('./tactileEffects');

  assert.equal(TABLE_THEME_LIST.length, 8);
  assert.equal(GLOBAL_DEFAULT_TABLE_THEME, 'emerald');
  assert.deepEqual(
    TABLE_THEME_LIST.map((t) => t.id),
    ['smoked', 'midnight', 'claret', 'emerald', 'leather', 'cognac', 'ash', 'stone']
  );
  assert.deepEqual(
    TABLE_THEME_LIST.map((t) => t.label),
    [
      'Smoked Velvet',
      'Midnight Navy',
      'Oxblood Burgundy',
      'Deep Forest Baize',
      'Espresso Mahogany',
      'Burnished Saddle Leather',
      'Pale Ash',
      'Pentelic Stone',
    ]
  );

  const materialCounts = TABLE_THEME_LIST.reduce<Record<string, number>>((acc, t) => {
    acc[t.material] = (acc[t.material] ?? 0) + 1;
    return acc;
  }, {});
  assert.deepEqual(materialCounts, { velvet: 1, baize: 3, leather: 2, wood: 1, stone: 1 });

  // Light-surface contrast flag is true strictly for Pale Ash and Pentelic Stone
  assert.deepEqual(
    TABLE_THEME_LIST.filter((t) => t.isLightSurface).map((t) => t.id),
    ['ash', 'stone']
  );
  assert.equal(TABLE_THEMES.smoked.isLightSurface, false);
  assert.equal(TABLE_THEMES.cognac.isLightSurface, false);
  assert.equal(TABLE_THEMES.ash.isLightSurface, true);
  assert.equal(TABLE_THEMES.stone.isLightSurface, true);

  assert.equal(isValidTableThemeId('claret'), true);
  assert.equal(isValidTableThemeId('smoked'), true);
  assert.equal(isValidTableThemeId('cognac'), true);
  assert.equal(isValidTableThemeId('ash'), true);
  assert.equal(isValidTableThemeId('stone'), true);
  assert.equal(isValidTableThemeId('unknown'), false);
  assert.equal(isValidTableThemeId(42), false);

  // Acoustic tuning supports wood and stone materials cleanly
  const woodTuning = getSurfaceAudioTuning('wood');
  const stoneTuning = getSurfaceAudioTuning('stone');
  assert.ok(stoneTuning.cardCutoffMult > woodTuning.cardCutoffMult);
  assert.ok(stoneTuning.feltWarmthMult < woodTuning.feltWarmthMult);

  assert.deepEqual(DECK_DEFAULT_THEMES, {
    standard: 'emerald',
    adirondack: 'emerald',
    'thousand-islands': 'midnight',
    tarija: 'claret',
    'la-tigra': 'emerald',
    edo: 'emerald',
    venetia: 'claret',
    providence: 'midnight',
    cimarron: 'leather',
    masorah: 'emerald',
    mizan: 'midnight',
    'observatory-52': 'emerald',
    grimm: 'emerald',
    wonderland: 'emerald',
    encore: 'emerald',
    wilder: 'emerald',
    'ben-day': 'emerald',
    'quiet-hours': 'emerald',
    audubon: 'emerald',
    amenhotep: 'emerald',
    urnes: 'emerald',
    sweetgrass: 'emerald',
    harvey: 'emerald',
    hesse: 'emerald',
    'north-country': 'midnight',
    spanish: 'leather',
    tarot: 'midnight',
    thoth: 'smoked',
    euchre: 'claret',
  });

  // Per-deck manifest defaultSurfaceId stays aligned with DECK_DEFAULT_THEMES & global parlor fallback
  for (const deck of DECK_DEFINITIONS) {
    if (deck.defaultSurfaceId) {
      assert.equal(isValidTableThemeId(deck.defaultSurfaceId), true);
    }
    if (!isInDevelopmentDeck(deck.id) && deck.id !== 'standard') {
      assert.ok(deck.defaultSurfaceId, `Live deck ${deck.id} should define a sensible defaultSurfaceId`);
    }
    assert.equal(getDeckDefaultSurfaceId(deck.id), DECK_DEFAULT_THEMES[deck.id]);
  }
  assert.equal(getDeckDefaultSurfaceId('adirondack'), 'emerald');
  assert.equal(getDeckDefaultSurfaceId('providence'), 'midnight');
  assert.equal(getDeckDefaultSurfaceId('tarot'), 'midnight');
  assert.equal(getDeckDefaultSurfaceId('thousand-islands'), 'midnight');
  assert.equal(getDeckDefaultSurfaceId('venetia'), 'claret');
  assert.equal(getDeckDefaultSurfaceId('standard'), GLOBAL_DEFAULT_TABLE_THEME);
  assert.equal(getDeckDefaultSurfaceId(null), GLOBAL_DEFAULT_TABLE_THEME);

  // Auto-pairing on: follows deck default
  assert.equal(resolveTableThemeForDeck('spanish', 'cognac', true), 'leather');
  assert.equal(resolveTableThemeForDeck('euchre', 'emerald', true), 'claret');
  assert.equal(resolveTableThemeForDeck('tarot', 'smoked', true), 'midnight');
  assert.equal(resolveTableThemeForDeck('standard', 'ash', true), 'emerald');

  // Auto-pairing off (sticky default): switching decks never overwrites user's manual surface
  assert.equal(resolveTableThemeForDeck('spanish', 'cognac', false), 'cognac');
  assert.equal(resolveTableThemeForDeck('euchre', 'ash', false), 'ash');
  assert.equal(resolveTableThemeForDeck('standard', 'stone', false), 'stone');
  assert.equal(resolveTableThemeForDeck('providence', 'ash', false), 'ash');
});

test('navHeadroom hides sticky header on scroll down, reveals on scroll up, and filters jitter', async () => {
  const { createNavHeadroomState, stepNavHeadroom } = await import('./navHeadroom');

  let state = createNavHeadroomState(0);
  assert.equal(state.visible, true);

  // Near top of page stays visible
  state = stepNavHeadroom(state, 40);
  assert.equal(state.visible, true);

  // Scrolling down past threshold hides header
  state = stepNavHeadroom(state, 120);
  assert.equal(state.visible, false);

  // Tiny 3px upward jitter should NOT flash the header back
  state = stepNavHeadroom(state, 117);
  assert.equal(state.visible, false);

  // Intentional upward scroll (>= 6px cumulative) reveals header
  state = stepNavHeadroom(state, 110);
  assert.equal(state.visible, true);

  // Tiny 4px downward jitter should keep it visible
  state = stepNavHeadroom(state, 114);
  assert.equal(state.visible, true);

  // Larger downward scroll hides it again
  state = stepNavHeadroom(state, 150);
  assert.equal(state.visible, false);

  // Pinned overlay forces visible even deep down the page
  state = stepNavHeadroom(state, 180, { pinned: true });
  assert.equal(state.visible, true);

  // Returning to top (or negative iOS bounce) always reveals
  state = stepNavHeadroom({ visible: false, anchorY: 200, lastY: 200 }, -8);
  assert.equal(state.visible, true);
});

test('surface acoustic profiles differentiate baize, velvet, and leather physically', async () => {
  const { getSurfaceAcousticProfile } = await import('./soundEngine');

  const baize = getSurfaceAcousticProfile('baize');
  const velvet = getSurfaceAcousticProfile('velvet');
  const leather = getSurfaceAcousticProfile('leather');

  assert.ok(leather.tableCutoffHz > baize.tableCutoffHz, 'Leather should strike brighter than wool baize');
  assert.ok(baize.tableCutoffHz > velvet.tableCutoffHz, 'Velvet pile should damp high frequencies more than baize');
  assert.ok(leather.thumpGainMult > velvet.thumpGainMult);
  assert.ok(velvet.wetMixMult < baize.wetMixMult, 'Velvet should absorb more room reflections');
});

test('getTarotCardReading covers all 22 Major and all 56 Minor Arcana upright and reversed', async () => {
  const { getTarotCardReading } = await import('./tarotMeanings');
  const tarot = createDeck('tarot');
  assert.equal(tarot.length, 78);

  for (const card of tarot) {
    const upright = getTarotCardReading({ ...card, reversed: false });
    assert.ok(upright, `Missing upright reading for ${card.name}`);
    assert.equal(upright.orientation, 'Upright');
    assert.ok(upright.meaning.length > 6);

    const reversed = getTarotCardReading({ ...card, reversed: true });
    assert.ok(reversed, `Missing reversed reading for ${card.name}`);
    assert.equal(reversed.orientation, 'Reversed');
    assert.ok(reversed.meaning.length > 6);
    assert.notEqual(reversed.meaning, upright.meaning, `Reversed should differ from upright for ${card.name}`);
  }

  // Non-tarot cards return null cleanly
  const std = createDeck('standard')[0];
  assert.equal(getTarotCardReading(std), null);
});

test('summarizeDicePool handles RPG rules, modifiers, ties, and rerollSingleDie isolates target die', async () => {
  const { rerollSingleDie, clampDiceModifier } = await import('./diceEngine');
  const pool = createDiceFromSides([6, 6, 6, 6], makeSeededRng(11));
  pool[0].value = 2;
  pool[1].value = 5;
  pool[2].value = 2; // Tie for lowest
  pool[3].value = 6;

  assert.equal(clampDiceModifier(150), 99);
  assert.equal(clampDiceModifier(-150), -99);
  assert.equal(clampDiceModifier(Number.NaN), 0);

  const sumWithMod = summarizeDicePool(pool, { rule: 'sum', modifier: 3 });
  assert.equal(sumWithMod.keptTotal, 15);
  assert.equal(sumWithMod.finalTotal, 18);
  assert.equal(sumWithMod.droppedIds.length, 0);

  const dropLow = summarizeDicePool(pool, { rule: 'drop-lowest', modifier: 2 });
  assert.deepEqual(dropLow.droppedIds, [pool[0].id], 'Tie drops only the single first lowest die');
  assert.equal(dropLow.keptTotal, 13);
  assert.equal(dropLow.finalTotal, 15);

  const adv = summarizeDicePool(pool, { rule: 'advantage', modifier: -1 });
  assert.equal(adv.droppedIds.length, 3);
  assert.equal(adv.keptTotal, 6);
  assert.equal(adv.finalTotal, 5);

  const dis = summarizeDicePool(pool, { rule: 'disadvantage', modifier: 0 });
  assert.equal(dis.droppedIds.length, 3);
  assert.equal(dis.keptTotal, 2);
  assert.equal(dis.finalTotal, 2);

  // Single-die reroll must only change the targeted die
  const beforeValues = pool.map((d) => d.value);
  const rerolled = rerollSingleDie(pool, pool[1].id, () => 0.99);
  assert.equal(rerolled[0].value, beforeValues[0]);
  assert.equal(rerolled[2].value, beforeValues[2]);
  assert.equal(rerolled[3].value, beforeValues[3]);
  assert.equal(rerolled[1].value, 6);
  assert.equal(rerolled[1].held, false);
});

test('Jokers sync cleanly across deck + drawn and insertCardsIntoDeck handles top, middle, bottom', async () => {
  const { createJokerCard, countJokers, insertCardsIntoDeck, syncJokerCount, MAX_JOKERS } = await import('./decks');

  const base = createDeck('standard', 2);
  assert.equal(base.length, 54);
  assert.equal(countJokers(base), 2);
  assert.equal(createJokerCard('standard', 1).jokerVariant, 'grand');
  assert.equal(createJokerCard('standard', 2).jokerVariant, 'harlequin');

  // Split deck + drawn, then add 3 Jokers and verify conservation invariant
  const deck = base.slice(4);
  const drawn = base.slice(0, 4).map((card) => ({ card }));
  const added = syncJokerCount(deck, drawn, base, 5, 'standard', makeSeededRng(12));
  assert.equal(added.delta, 3);
  assert.equal(countJokers(added.nextCanonical), 5);
  assert.equal(added.nextDeck.length + added.nextDrawn.length, added.nextCanonical.length);

  // Clamp beyond MAX_JOKERS
  const clamped = syncJokerCount(added.nextDeck, added.nextDrawn, added.nextCanonical, 99, 'standard', makeSeededRng(13));
  assert.equal(countJokers(clamped.nextCanonical), MAX_JOKERS);
  assert.equal(clamped.nextDeck.length + clamped.nextDrawn.length, clamped.nextCanonical.length);

  // Removing back to 0 cleans up both deck and drawn jokers
  const cleared = syncJokerCount(clamped.nextDeck, clamped.nextDrawn, clamped.nextCanonical, 0, 'standard');
  assert.equal(countJokers(cleared.nextDeck), 0);
  assert.equal(countJokers(cleared.nextDrawn.map((d) => d.card)), 0);
  assert.equal(cleared.nextCanonical.length, 52);

  // Per-deck authentic tabletop Joker cap
  const { getMaxJokersForDeck } = await import('./decks');
  assert.equal(getMaxJokersForDeck('standard'), 2);
  assert.equal(getMaxJokersForDeck('thoth'), 2);
  assert.equal(getMaxJokersForDeck('tarot'), 2);
  assert.equal(getMaxJokersForDeck('euchre'), 2);
  assert.equal(getMaxJokersForDeck('tarija'), 2);
  assert.equal(createDeck('thoth', getMaxJokersForDeck('thoth')).length, 80);

  // insertCardsIntoDeck positions
  const small = createDeck('euchre').slice(0, 6);
  const returning = [createDeck('euchre')[10], createDeck('euchre')[11]];

  const top = insertCardsIntoDeck(small, returning, 'top');
  assert.equal(top[0].id, returning[0].id);
  assert.equal(top[1].id, returning[1].id);

  const middle = insertCardsIntoDeck(small, returning, 'middle');
  assert.equal(middle[3].id, returning[0].id);
  assert.equal(middle[4].id, returning[1].id);

  const bottom = insertCardsIntoDeck(small, returning, 'bottom');
  assert.equal(bottom[6].id, returning[0].id);
  assert.equal(bottom[7].id, returning[1].id);
});

test('manual OverhandSession strips authentic chunks and Wash helpers conserve all cards', async () => {
  const {
    createOverhandSession,
    stripOverhandPacket,
    finishOverhandSession,
    computeWashScatterLayout,
    swapWashIndices,
  } = await import('./shuffleEngine');

  const deck = createDeck('euchre');
  let session = createOverhandSession(deck, false);
  assert.equal(session.remaining.length, 24);
  assert.equal(session.built.length, 0);

  // First peel of 5 puts top 5 cards onto receiving pile front
  session = stripOverhandPacket(session, 5, makeSeededRng(7));
  assert.equal(session.lastChunkSize, 5);
  assert.equal(session.remaining.length, 19);
  assert.equal(session.built.length, 5);
  assert.equal(session.built[0].id, deck[0].id);

  // Second peel of 4 puts deck[5..8] ahead of deck[0..4]
  session = stripOverhandPacket(session, 4, makeSeededRng(8));
  assert.equal(session.stripCount, 2);
  assert.equal(session.built.length, 9);
  assert.equal(session.built[0].id, deck[5].id);
  assert.equal(session.built[4].id, deck[0].id);

  const finalDeck = finishOverhandSession(session);
  assert.equal(finalDeck.length, 24);
  assert.deepEqual(new Set(finalDeck.map((c) => c.id)), new Set(deck.map((c) => c.id)));

  // Wash scatter bounds & exact card swap
  const poses = computeWashScatterLayout(16, makeSeededRng(19));
  assert.equal(poses.length, 16);
  for (const pose of poses) {
    assert.ok(pose.xPct >= 14 && pose.xPct <= 86);
    assert.ok(pose.yPct >= 20 && pose.yPct <= 78);
    assert.ok(pose.rotation >= -48 && pose.rotation <= 48);
  }

  const swapped = swapWashIndices(deck, 2, 17, false);
  assert.equal(swapped[2].id, deck[17].id);
  assert.equal(swapped[17].id, deck[2].id);
  assert.equal(swapped.length, 24);
});

test('fanLayout keeps cards inside container width across desktop and mobile and balances multi-row fans', async () => {
  const { partitionFanRows, computeFanRowLayout } = await import('./fanLayout');

  assert.deepEqual(partitionFanRows(0), []);
  assert.deepEqual(partitionFanRows(8, 11), [8]);
  assert.deepEqual(partitionFanRows(14, 11), [7, 7]);
  assert.deepEqual(partitionFanRows(15, 11), [8, 7]);

  for (const [containerW, cardW, count] of [
    [1260, 176, 11],
    [960, 176, 9],
    [680, 176, 7],
    [360, 158, 6],
  ]) {
    const layout = computeFanRowLayout(count, containerW, cardW);
    assert.equal(layout.cards.length, count);
    assert.ok(
      layout.rowWidthPx <= containerW,
      `Fan width ${layout.rowWidthPx}px exceeded container ${containerW}px for ${count} cards`
    );
  }
});

test('deck acoustic stock profiles differentiate Tarot heavy rag, Euchre brisk linen, Spanish, and Standard', async () => {
  const { getDeckAcousticProfile } = await import('./soundEngine');
  const standard = getDeckAcousticProfile('standard');
  const euchre = getDeckAcousticProfile('euchre');
  const spanish = getDeckAcousticProfile('spanish');
  const tarot = getDeckAcousticProfile('tarot');

  assert.ok(tarot.thumpGainMult > standard.thumpGainMult, 'Tarot should settle with deeper rag-stock weight');
  assert.ok(tarot.snapFreqMult < standard.snapFreqMult, 'Tarot should sit warmer/lower in snap frequency');
  assert.ok(euchre.snapFreqMult > standard.snapFreqMult, 'Euchre should snap brisker than standard');
  assert.ok(euchre.decayMult < tarot.decayMult, 'Euchre tail should decay crisper than Tarot');
  assert.ok(spanish.thumpGainMult > euchre.thumpGainMult, 'Spanish card stock should have slightly heavier body than Euchre');
});

test('Barkeater · Adirondack, Euchre 24 is publicly released and builds 24 linocut cards (9-A), red/dark suit tones, native back, lore, and Braille cleanly', async () => {
  const { isInDevelopmentDeck, PUBLIC_DECK_DEFINITIONS } = await import('./decks');
  assert.equal(isInDevelopmentDeck('adirondack'), false);
  const barkeaterDef = PUBLIC_DECK_DEFINITIONS.find((d) => d.id === 'adirondack');
  assert.equal(barkeaterDef?.label, 'Barkeater');
  assert.equal(barkeaterDef?.fullLabel, 'Barkeater · Adirondack, Euchre 24');

  const adk = createDeck('adirondack');
  assert.equal(adk.length, 24);
  assert.equal(new Set(adk.map((c) => c.id)).size, 24);
  assert.ok(adk.every((c) => c.deckType === 'adirondack'));
  assert.ok(adk.filter((c) => c.suit === 'Hearts' || c.suit === 'Diamonds').every((c) => c.colorTone === 'red'));
  assert.ok(adk.filter((c) => c.suit === 'Spades' || c.suit === 'Clubs').every((c) => c.colorTone === 'dark'));

  const ranks = new Set(adk.map((c) => c.shortRank));
  assert.deepEqual(ranks, new Set(['9', '10', 'J', 'Q', 'K', 'A']));

  const suits = new Set(adk.map((c) => c.suit));
  assert.deepEqual(suits, new Set(['Spades', 'Hearts', 'Clubs', 'Diamonds']));

  const { DECK_DEFAULT_CARD_BACKS, isValidCardBackId, STANDARD_CARD_BACK_LIST, PREVIEW_CARD_BACK_LIST } = await import('./cardBacks');
  assert.equal(DECK_DEFAULT_CARD_BACKS.adirondack, 'adirondack');
  assert.equal(isValidCardBackId('adirondack'), true);
  assert.equal(STANDARD_CARD_BACK_LIST.some((b) => b.id === 'adirondack'), true);
  assert.equal(PREVIEW_CARD_BACK_LIST.some((b) => b.id === 'adirondack'), false);

  const { DECK_LORE_META, getBackLore, getCardLore } = await import('../data/lore');
  assert.ok(DECK_LORE_META.adirondack);
  assert.ok(getBackLore('adirondack'));
  assert.ok(getCardLore('joker-adirondack-grand'));
  assert.ok(getCardLore('joker-adirondack-harlequin'));

  const featuredCards = adk.filter((c) => c.shortRank === 'A' || c.numericValue >= 11);
  assert.equal(featuredCards.length, 16);
  for (const card of featuredCards) {
    assert.ok(getCardLore(card.id), `Missing bespoke lore for ${card.id}`);
  }

  const { encodeCardBrailleCells, formatCardAriaLabel } = await import('./brailleAccessibility');
  const kingHearts = adk.find((c) => c.id === 'adk-hearts-k')!;
  const braille = encodeCardBrailleCells(kingHearts);
  assert.equal(braille.cells.length, 2);
  assert.equal(braille.code.toLowerCase(), 'kh');
  const label = formatCardAriaLabel({ card: kingHearts, faceUp: true });
  assert.equal(label, 'K♥');
  assert.equal(/[\u2800-\u28FF]/.test(label), false);
});

test('Thousand Islands · Standard 52 is publicly released and builds 52 river-atlas cards, indigo/red suit tones, native back, lore, and Braille cleanly', async () => {
  const { isInDevelopmentDeck, PUBLIC_DECK_DEFINITIONS } = await import('./decks');
  assert.equal(isInDevelopmentDeck('thousand-islands'), false);
  const tiDef = PUBLIC_DECK_DEFINITIONS.find((d) => d.id === 'thousand-islands');
  assert.equal(tiDef?.label, 'River Rat');
  assert.equal(tiDef?.fullLabel, 'River Rat · Thousand Islands, Standard 52');
  assert.equal(PUBLIC_DECK_DEFINITIONS.some((d) => d.id === 'thousand-islands'), true);

  const ti = createDeck('thousand-islands');
  assert.equal(ti.length, 52);
  assert.equal(new Set(ti.map((c) => c.id)).size, 52);
  assert.ok(ti.every((c) => c.deckType === 'thousand-islands'));

  const redCards = ti.filter((c) => c.suit === 'Hearts' || c.suit === 'Diamonds');
  const indigoCards = ti.filter((c) => c.suit === 'Spades' || c.suit === 'Clubs');
  assert.equal(redCards.length, 26);
  assert.equal(indigoCards.length, 26);
  assert.ok(redCards.every((c) => c.colorTone === 'red'));
  assert.ok(indigoCards.every((c) => c.colorTone === 'indigo'));

  const {
    DECK_DEFAULT_CARD_BACKS,
    isValidCardBackId,
    STANDARD_CARD_BACK_LIST,
    PREVIEW_CARD_BACK_LIST,
    PUBLIC_CARD_BACK_LIST,
    resolvePublicCardBackId,
  } = await import('./cardBacks');
  assert.equal(DECK_DEFAULT_CARD_BACKS['thousand-islands'], 'thousand-islands');
  assert.equal(isValidCardBackId('thousand-islands'), true);
  assert.equal(STANDARD_CARD_BACK_LIST.some((b) => b.id === 'thousand-islands'), true);
  assert.equal(PREVIEW_CARD_BACK_LIST.some((b) => b.id === 'thousand-islands'), false);
  assert.equal(PUBLIC_CARD_BACK_LIST.some((b) => b.id === 'thousand-islands'), true);
  assert.equal(resolvePublicCardBackId('thousand-islands'), 'thousand-islands');

  const { DECK_LORE_META, getBackLore, getCardLore } = await import('../data/lore');
  assert.ok(DECK_LORE_META['thousand-islands']);
  assert.ok(getBackLore('thousand-islands'));
  assert.equal(getCardLore('joker-thousand-islands-1')?.character, 'The River Skiff');
  assert.equal(getCardLore('joker-thousand-islands-2')?.character, 'The Channel Light');

  const featuredCards = ti.filter((c) => c.shortRank === 'A' || c.numericValue >= 11);
  assert.equal(featuredCards.length, 16);
  for (const card of featuredCards) {
    assert.ok(getCardLore(card.id), `Missing bespoke lore for ${card.id}`);
  }

  const { encodeCardBrailleCells, formatCardAriaLabel } = await import('./brailleAccessibility');
  const jackSpades = ti.find((c) => c.id === 'ti-spades-j')!;
  const braille = encodeCardBrailleCells(jackSpades);
  assert.equal(braille.cells.length, 2);
  assert.equal(braille.code.toLowerCase(), 'js');
  const label = formatCardAriaLabel({ card: jackSpades, faceUp: true });
  assert.equal(label, 'J♠');
  assert.equal(/[\u2800-\u28FF]/.test(label), false);
});

test('Chapaco · Baraja 48 is publicly released and builds 48 Chapaco & Andean Baraja cards, native back, lore, and Braille cleanly', async () => {
  const { isInDevelopmentDeck, PUBLIC_DECK_DEFINITIONS } = await import('./decks');
  assert.equal(isInDevelopmentDeck('tarija'), false);
  const chapacoDef = PUBLIC_DECK_DEFINITIONS.find((d) => d.id === 'tarija');
  assert.equal(chapacoDef?.label, 'Chapaco');
  assert.equal(chapacoDef?.fullLabel, 'Chapaco · Tarija, Baraja 48');

  const tarija = createDeck('tarija');
  assert.equal(tarija.length, 48);
  assert.equal(new Set(tarija.map((c) => c.id)).size, 48);
  assert.ok(tarija.every((c) => c.deckType === 'tarija'));

  const suits = new Set(tarija.map((c) => c.suit));
  assert.deepEqual(suits, new Set(['Oros', 'Copas', 'Espadas', 'Bastos']));
  assert.equal(tarija.find((c) => c.id === 'tar-oros-1')?.name, 'As de Oros');
  assert.equal(tarija.find((c) => c.id === 'tar-copas-1')?.name, 'As de Copas');
  assert.equal(tarija.find((c) => c.id === 'tar-espadas-1')?.name, 'As de Espadas');
  assert.equal(tarija.find((c) => c.id === 'tar-bastos-1')?.name, 'As de Bastos');

  const { DECK_DEFAULT_CARD_BACKS, isValidCardBackId, STANDARD_CARD_BACK_LIST } = await import('./cardBacks');
  assert.equal(DECK_DEFAULT_CARD_BACKS.tarija, 'tarija');
  assert.equal(isValidCardBackId('tarija'), true);
  assert.equal(STANDARD_CARD_BACK_LIST.some((b) => b.id === 'tarija'), true);

  const { DECK_LORE_META, getBackLore, getCardLore } = await import('../data/lore');
  assert.ok(DECK_LORE_META.tarija);
  assert.ok(getBackLore('tarija'));
  assert.equal(getCardLore('joker-tarija-1')?.character, 'El Diablo Chapaco · Carnaval Mask');
  assert.equal(getCardLore('joker-tarija-2')?.character, 'La Alpaca T’ika · Tassel Bearer');

  const featuredCards = tarija.filter((c) => c.numericValue === 1 || c.numericValue >= 10);
  assert.equal(featuredCards.length, 16);
  for (const card of featuredCards) {
    assert.ok(getCardLore(card.id), `Missing bespoke lore for ${card.id}`);
  }

  const { encodeCardBrailleCells, formatCardAriaLabel } = await import('./brailleAccessibility');
  const reyCopas = tarija.find((c) => c.id === 'tar-copas-12')!;
  const braille = encodeCardBrailleCells(reyCopas);
  assert.equal(braille.code.toLowerCase(), '12c');
  const label = formatCardAriaLabel({ card: reyCopas, faceUp: true });
  assert.equal(label, '12 Copas');
  assert.equal(/[\u2800-\u28FF]/.test(label), false);
});

test('La Tigra · Standard 52 builds 52 Honduran cloud-forest cards, emerald/red suit tones, native back, lore, and Braille cleanly', async () => {
  const laTigra = createDeck('la-tigra');
  assert.equal(laTigra.length, 52);
  assert.equal(new Set(laTigra.map((c) => c.id)).size, 52);
  assert.ok(laTigra.every((c) => c.deckType === 'la-tigra'));

  const redCards = laTigra.filter((c) => c.suit === 'Hearts' || c.suit === 'Diamonds');
  const emeraldCards = laTigra.filter((c) => c.suit === 'Spades' || c.suit === 'Clubs');
  assert.equal(redCards.length, 26);
  assert.equal(emeraldCards.length, 26);
  assert.ok(redCards.every((c) => c.colorTone === 'red'));
  assert.ok(emeraldCards.every((c) => c.colorTone === 'emerald'));

  const { DECK_DEFAULT_CARD_BACKS, isValidCardBackId } = await import('./cardBacks');
  assert.equal(DECK_DEFAULT_CARD_BACKS['la-tigra'], 'la-tigra');
  assert.equal(isValidCardBackId('la-tigra'), true);

  const { DECK_LORE_META, getBackLore, getCardLore } = await import('../data/lore');
  assert.ok(DECK_LORE_META['la-tigra']);
  assert.ok(getBackLore('la-tigra'));
  assert.equal(getCardLore('joker-la-tigra-1')?.character, 'El Mono Araña · Canopy Acrobat');
  assert.equal(getCardLore('joker-la-tigra-2')?.character, 'El Colibrí Esmeralda · Mist Flash');

  const featuredCards = laTigra.filter((c) => c.shortRank === 'A' || c.numericValue >= 11);
  assert.equal(featuredCards.length, 16);
  for (const card of featuredCards) {
    assert.ok(getCardLore(card.id), `Missing bespoke lore for ${card.id}`);
  }

  const { encodeCardBrailleCells, formatCardAriaLabel } = await import('./brailleAccessibility');
  const aceHearts = laTigra.find((c) => c.id === 'ltg-hearts-a')!;
  const braille = encodeCardBrailleCells(aceHearts);
  assert.equal(braille.cells.length, 2);
  assert.equal(braille.code.toLowerCase(), 'ah');
  const label = formatCardAriaLabel({ card: aceHearts, faceUp: true });
  assert.equal(label, 'A♥');
  assert.equal(/[\u2800-\u28FF]/.test(label), false);
});

test('Edo · Standard 52 registers 52 placeholder cards, exposes Urushi back for parlor play, and keeps deck hidden in development', async () => {
  const { isInDevelopmentDeck, PUBLIC_DECK_DEFINITIONS } = await import('./decks');
  assert.equal(isInDevelopmentDeck('edo'), true);
  assert.equal(PUBLIC_DECK_DEFINITIONS.some((d) => d.id === 'edo'), false);

  const edo = createDeck('edo');
  assert.equal(edo.length, 52);
  assert.equal(new Set(edo.map((c) => c.id)).size, 52);
  assert.ok(edo.every((c) => c.deckType === 'edo'));

  const { DECK_DEFAULT_CARD_BACKS, isValidCardBackId, PUBLIC_CARD_BACK_LIST, resolvePublicCardBackId } = await import('./cardBacks');
  assert.equal(DECK_DEFAULT_CARD_BACKS.edo, 'edo');
  assert.equal(isValidCardBackId('edo'), true);
  assert.equal(PUBLIC_CARD_BACK_LIST.some((b) => b.id === 'edo'), true);
  assert.equal(resolvePublicCardBackId('edo'), 'edo');

  const { DECK_LORE_META, getBackLore } = await import('../data/lore');
  assert.ok(DECK_LORE_META.edo);
  assert.ok(getBackLore('edo'));
});

test('Venetia · Tarot 78 (Bauta) registers 78 Tarot cards, exposes Lagoon & Mirror back, and is live in public catalogs', async () => {
  const { isInDevelopmentDeck, isTarotDeck, PUBLIC_DECK_DEFINITIONS } = await import('./decks');
  assert.equal(isInDevelopmentDeck('venetia'), false);
  assert.equal(isTarotDeck('venetia'), true);
  assert.equal(PUBLIC_DECK_DEFINITIONS.some((d) => d.id === 'venetia'), true);

  const venetia = createDeck('venetia');
  assert.equal(venetia.length, 78);
  assert.equal(new Set(venetia.map((c) => c.id)).size, 78);
  assert.ok(venetia.every((c) => c.deckType === 'venetia'));
  assert.equal(venetia.filter((c) => c.isMajorArcana).length, 22);
  assert.equal(venetia.filter((c) => !c.isMajorArcana).length, 56);
  assert.ok(venetia.some((c) => c.id === 'bauta-major-2'));
  assert.ok(venetia.some((c) => c.id === 'bauta-king-pentacles'));
  assert.ok(venetia.some((c) => c.id === 'bauta-swords-7'));

  const { DECK_DEFAULT_CARD_BACKS, isValidCardBackId, PUBLIC_CARD_BACK_LIST, resolvePublicCardBackId } = await import('./cardBacks');
  assert.equal(DECK_DEFAULT_CARD_BACKS.venetia, 'venetia');
  assert.equal(isValidCardBackId('venetia'), true);
  assert.equal(PUBLIC_CARD_BACK_LIST.some((b) => b.id === 'venetia'), true);
  assert.equal(resolvePublicCardBackId('venetia'), 'venetia');

  const { DECK_LORE_META, getBackLore, getCardLore } = await import('../data/lore');
  assert.ok(DECK_LORE_META.venetia);
  assert.ok(getBackLore('venetia'));
  assert.ok(getCardLore('bauta-major-0'));
  assert.ok(getCardLore('bauta-king-wands'));
});

test('Providence · Euchre 24 / Standard 52 (Looff) is publicly released and builds 52 cards, exposes Carousel & Wampum back for parlor play, and includes bespoke 5-layer plates', async () => {
  const { isInDevelopmentDeck, PUBLIC_DECK_DEFINITIONS } = await import('./decks');
  assert.equal(isInDevelopmentDeck('providence'), false);
  const provDef = PUBLIC_DECK_DEFINITIONS.find((d) => d.id === 'providence');
  assert.ok(provDef);
  assert.equal(provDef.label, 'Looff');
  assert.equal(PUBLIC_DECK_DEFINITIONS.some((d) => d.id === 'providence'), true);

  const providence = createDeck('providence');
  assert.equal(providence.length, 52);
  assert.equal(new Set(providence.map((c) => c.id)).size, 52);
  assert.ok(providence.every((c) => c.deckType === 'providence'));
  assert.ok(providence.filter((c) => c.suit === 'Hearts' || c.suit === 'Diamonds').every((c) => c.colorTone === 'crimson'));
  assert.ok(providence.filter((c) => c.suit === 'Spades' || c.suit === 'Clubs').every((c) => c.colorTone === 'dark'));

  const { DECK_DEFAULT_CARD_BACKS, isValidCardBackId, PUBLIC_CARD_BACK_LIST, resolvePublicCardBackId } = await import('./cardBacks');
  assert.equal(DECK_DEFAULT_CARD_BACKS.providence, 'providence');
  assert.equal(isValidCardBackId('providence'), true);
  assert.equal(PUBLIC_CARD_BACK_LIST.some((b) => b.id === 'providence'), true);
  assert.equal(resolvePublicCardBackId('providence'), 'providence');

  const { DECK_LORE_META, getBackLore } = await import('../data/lore');
  assert.ok(DECK_LORE_META.providence);
  assert.ok(getBackLore('providence'));
});

test('Cimarron · Standard 52 is live and gallery-visible with Espresso Mahogany surface and Tooth & Starfield back', async () => {
  const { getDeckDefaultSurfaceId, isInDevelopmentDeck, PUBLIC_DECK_DEFINITIONS } = await import('./decks');
  assert.equal(isInDevelopmentDeck('cimarron'), false);
  assert.equal(PUBLIC_DECK_DEFINITIONS.some((d) => d.id === 'cimarron'), true);
  assert.equal(getDeckDefaultSurfaceId('cimarron'), 'leather');

  const cimarron = createDeck('cimarron');
  assert.equal(cimarron.length, 52);
  assert.equal(new Set(cimarron.map((c) => c.id)).size, 52);
  assert.ok(cimarron.every((c) => c.deckType === 'cimarron'));
  assert.ok(cimarron.filter((c) => c.suit === 'Hearts' || c.suit === 'Diamonds').every((c) => c.colorTone === 'crimson'));
  assert.ok(cimarron.filter((c) => c.suit === 'Spades' || c.suit === 'Clubs').every((c) => c.colorTone === 'dark'));

  const { DECK_DEFAULT_CARD_BACKS, isValidCardBackId, PUBLIC_CARD_BACK_LIST, resolvePublicCardBackId, STANDARD_CARD_BACK_LIST } = await import('./cardBacks');
  assert.equal(DECK_DEFAULT_CARD_BACKS.cimarron, 'cimarron');
  assert.equal(isValidCardBackId('cimarron'), true);
  assert.equal(STANDARD_CARD_BACK_LIST.some((b) => b.id === 'cimarron'), true);
  assert.equal(PUBLIC_CARD_BACK_LIST.some((b) => b.id === 'cimarron'), true);
  assert.equal(resolvePublicCardBackId('cimarron'), 'cimarron');

  const { DECK_LORE_META, getBackLore } = await import('../data/lore');
  assert.ok(DECK_LORE_META.cimarron);
  assert.ok(getBackLore('cimarron'));
});

test('Masorah · Tarot 78 registers 78 Tarot cards, exposes Carpet & Seal back, and keeps deck in development while face batches arrive', async () => {
  const { isInDevelopmentDeck, PUBLIC_DECK_DEFINITIONS } = await import('./decks');
  assert.equal(isInDevelopmentDeck('masorah'), true);
  assert.equal(PUBLIC_DECK_DEFINITIONS.some((d) => d.id === 'masorah'), false);

  const masorah = createDeck('masorah');
  assert.equal(masorah.length, 78);
  assert.equal(new Set(masorah.map((c) => c.id)).size, 78);
  assert.ok(masorah.every((c) => c.deckType === 'masorah'));
  assert.equal(masorah.filter((c) => c.isMajorArcana).length, 22);
  assert.equal(masorah.filter((c) => c.suit === 'Wands').length, 14);
  assert.equal(masorah.filter((c) => c.suit === 'Cups').length, 14);
  assert.equal(masorah.filter((c) => c.suit === 'Swords').length, 14);
  assert.equal(masorah.filter((c) => c.suit === 'Pentacles').length, 14);

  const { DECK_DEFAULT_CARD_BACKS, isValidCardBackId, PUBLIC_CARD_BACK_LIST, resolvePublicCardBackId } = await import('./cardBacks');
  assert.equal(DECK_DEFAULT_CARD_BACKS.masorah, 'masorah');
  assert.equal(isValidCardBackId('masorah'), true);
  assert.equal(PUBLIC_CARD_BACK_LIST.some((b) => b.id === 'masorah'), true);
  assert.equal(resolvePublicCardBackId('masorah'), 'masorah');

  const { DECK_LORE_META, getBackLore } = await import('../data/lore');
  assert.ok(DECK_LORE_META.masorah);
  assert.ok(getBackLore('masorah'));
});

test('Observatory · Standard 52 registers 52 placeholder cards, exposes Orbit & Breezeblock back for parlor play, and keeps deck hidden in development', async () => {
  const { isInDevelopmentDeck, PUBLIC_DECK_DEFINITIONS } = await import('./decks');
  assert.equal(isInDevelopmentDeck('observatory-52'), true);
  assert.equal(PUBLIC_DECK_DEFINITIONS.some((d) => d.id === 'observatory-52'), false);

  const obs = createDeck('observatory-52');
  assert.equal(obs.length, 52);
  assert.equal(new Set(obs.map((c) => c.id)).size, 52);
  assert.ok(obs.every((c) => c.deckType === 'observatory-52'));
  assert.ok(obs.filter((c) => c.suit === 'Hearts' || c.suit === 'Diamonds').every((c) => c.colorTone === 'crimson'));
  assert.ok(obs.filter((c) => c.suit === 'Spades' || c.suit === 'Clubs').every((c) => c.colorTone === 'dark'));

  const { DECK_DEFAULT_CARD_BACKS, isValidCardBackId, PUBLIC_CARD_BACK_LIST, resolvePublicCardBackId } = await import('./cardBacks');
  assert.equal(DECK_DEFAULT_CARD_BACKS['observatory-52'], 'observatory-52');
  assert.equal(isValidCardBackId('observatory-52'), true);
  assert.equal(PUBLIC_CARD_BACK_LIST.some((b) => b.id === 'observatory-52'), true);
  assert.equal(resolvePublicCardBackId('observatory-52'), 'observatory-52');

  const { DECK_LORE_META, getBackLore } = await import('../data/lore');
  assert.ok(DECK_LORE_META['observatory-52']);
  assert.ok(getBackLore('observatory-52'));
});

test('Grimm · Standard 52 registers 52 placeholder cards, exposes Raven & Briar back for parlor play, and keeps deck hidden in development', async () => {
  const { isInDevelopmentDeck, PUBLIC_DECK_DEFINITIONS } = await import('./decks');
  assert.equal(isInDevelopmentDeck('grimm'), true);
  assert.equal(PUBLIC_DECK_DEFINITIONS.some((d) => d.id === 'grimm'), false);

  const grimm = createDeck('grimm');
  assert.equal(grimm.length, 52);
  assert.equal(new Set(grimm.map((c) => c.id)).size, 52);
  assert.ok(grimm.every((c) => c.deckType === 'grimm'));
  assert.ok(grimm.filter((c) => c.suit === 'Hearts' || c.suit === 'Diamonds').every((c) => c.colorTone === 'crimson'));
  assert.ok(grimm.filter((c) => c.suit === 'Spades' || c.suit === 'Clubs').every((c) => c.colorTone === 'dark'));

  const { DECK_DEFAULT_CARD_BACKS, isValidCardBackId, PUBLIC_CARD_BACK_LIST, resolvePublicCardBackId } = await import('./cardBacks');
  assert.equal(DECK_DEFAULT_CARD_BACKS.grimm, 'grimm');
  assert.equal(isValidCardBackId('grimm'), true);
  assert.equal(PUBLIC_CARD_BACK_LIST.some((b) => b.id === 'grimm'), true);
  assert.equal(resolvePublicCardBackId('grimm'), 'grimm');

  const { DECK_LORE_META, getBackLore } = await import('../data/lore');
  assert.ok(DECK_LORE_META.grimm);
  assert.ok(getBackLore('grimm'));
});

test('Wonderland · Standard 52 is publicly released and builds 52 cards, exposes Topiary & Pocket-Watch back for parlor play, and includes bespoke Jokers', async () => {
  const { isInDevelopmentDeck, PUBLIC_DECK_DEFINITIONS } = await import('./decks');
  assert.equal(isInDevelopmentDeck('wonderland'), false);
  const wonderlandDef = PUBLIC_DECK_DEFINITIONS.find((d) => d.id === 'wonderland');
  assert.equal(wonderlandDef?.label, 'Carroll');
  assert.equal(wonderlandDef?.fullLabel, 'Carroll · Wonderland, Standard 52');
  assert.equal(PUBLIC_DECK_DEFINITIONS.some((d) => d.id === 'wonderland'), true);

  const wonderland = createDeck('wonderland');
  assert.equal(wonderland.length, 52);
  assert.equal(new Set(wonderland.map((c) => c.id)).size, 52);
  assert.ok(wonderland.every((c) => c.deckType === 'wonderland'));
  assert.ok(wonderland.filter((c) => c.suit === 'Hearts' || c.suit === 'Diamonds').every((c) => c.colorTone === 'crimson'));
  assert.ok(wonderland.filter((c) => c.suit === 'Spades' || c.suit === 'Clubs').every((c) => c.colorTone === 'dark'));

  const { DECK_DEFAULT_CARD_BACKS, isValidCardBackId, STANDARD_CARD_BACK_LIST, PUBLIC_CARD_BACK_LIST, resolvePublicCardBackId } = await import('./cardBacks');
  assert.equal(DECK_DEFAULT_CARD_BACKS.wonderland, 'wonderland');
  assert.equal(isValidCardBackId('wonderland'), true);
  assert.equal(STANDARD_CARD_BACK_LIST.some((b) => b.id === 'wonderland'), true);
  assert.equal(PUBLIC_CARD_BACK_LIST.some((b) => b.id === 'wonderland'), true);
  assert.equal(resolvePublicCardBackId('wonderland'), 'wonderland');

  const { DECK_LORE_META, getBackLore, getCardLore } = await import('../data/lore');
  assert.ok(DECK_LORE_META.wonderland);
  assert.ok(getBackLore('wonderland'));
  assert.equal(getCardLore('joker-wonderland-1')?.character, 'The Engraver');
  assert.equal(getCardLore('joker-wonderland-2')?.character, 'The Looking-Glass Clockmaker');
});

test('Midnight Encore · Standard 52 registers 52 placeholder cards, exposes Giwa & Norigae back for parlor play, and keeps deck hidden in development', async () => {
  const { isInDevelopmentDeck, PUBLIC_DECK_DEFINITIONS } = await import('./decks');
  assert.equal(isInDevelopmentDeck('encore'), true);
  assert.equal(PUBLIC_DECK_DEFINITIONS.some((d) => d.id === 'encore'), false);

  const encore = createDeck('encore');
  assert.equal(encore.length, 52);
  assert.equal(new Set(encore.map((c) => c.id)).size, 52);
  assert.ok(encore.every((c) => c.deckType === 'encore'));
  assert.ok(encore.filter((c) => c.suit === 'Hearts' || c.suit === 'Diamonds').every((c) => c.colorTone === 'crimson'));
  assert.ok(encore.filter((c) => c.suit === 'Spades' || c.suit === 'Clubs').every((c) => c.colorTone === 'dark'));

  const { DECK_DEFAULT_CARD_BACKS, isValidCardBackId, PUBLIC_CARD_BACK_LIST, resolvePublicCardBackId } = await import('./cardBacks');
  assert.equal(DECK_DEFAULT_CARD_BACKS.encore, 'encore');
  assert.equal(isValidCardBackId('encore'), true);
  assert.equal(PUBLIC_CARD_BACK_LIST.some((b) => b.id === 'encore'), true);
  assert.equal(resolvePublicCardBackId('encore'), 'encore');

  const { DECK_LORE_META, getBackLore } = await import('../data/lore');
  assert.ok(DECK_LORE_META.encore);
  assert.ok(getBackLore('encore'));
});

test('isChunkLoadError accurately classifies stale dynamic-import errors without false positives', async () => {
  const { isChunkLoadError } = await import('./lazyWithRetry');
  assert.equal(
    isChunkLoadError(new TypeError('Failed to fetch dynamically imported module: /assets/LiveEuchreModal-abc123.js')),
    true
  );
  assert.equal(isChunkLoadError(new Error('Importing a module script failed.')), true);
  assert.equal(isChunkLoadError(new SyntaxError("Unexpected token '<'")), true);
  const chunkErr = new Error('Chunk missing');
  chunkErr.name = 'ChunkLoadError';
  assert.equal(isChunkLoadError(chunkErr), true);
  assert.equal(isChunkLoadError(new Error('Cannot read properties of undefined')), false);
  assert.equal(isChunkLoadError(null), false);
});

test('Deck persona roster enforces canonical names, ASCII slugs, Hebrew & Arabic bidi metadata, and Single Source of Truth card-back origin labels', async () => {
  const { DECK_DEFINITIONS, getDeckBySlug, getDeckDefinition } = await import('./decks');
  const { CARD_BACK_LIST } = await import('./cardBacks');

  assert.equal(DECK_DEFINITIONS.length, 29);

  const expectedRoster: Record<string, { label: string; slug: string; originName: string; formatSubtitle: string; editionTier: string }> = {
    standard: { label: 'Lyon', slug: 'lyon', originName: 'French', formatSubtitle: 'Standard 52', editionTier: 'House Edition' },
    spanish: { label: 'Majo', slug: 'majo', originName: 'Spanish', formatSubtitle: 'Baraja 48', editionTier: 'House Edition' },
    euchre: { label: 'Victoria', slug: 'victoria', originName: 'Victorian', formatSubtitle: 'Euchre 24', editionTier: 'House Edition' },
    tarot: { label: 'Virgil', slug: 'virgil', originName: 'Arcadian', formatSubtitle: 'Tarot 78', editionTier: 'House Edition' },
    wonderland: { label: 'Carroll', slug: 'carroll', originName: 'Wonderland', formatSubtitle: 'Standard 52', editionTier: 'Signature Edition' },
    edo: { label: 'Kōrin', slug: 'korin', originName: 'Edo', formatSubtitle: 'Standard 52', editionTier: 'Signature Edition' },
    cimarron: { label: 'Cimarron', slug: 'cimarron', originName: 'Cimarron', formatSubtitle: 'Standard 52', editionTier: 'Signature Edition' },
    'observatory-52': { label: 'Hale', slug: 'hale', originName: 'Observatory', formatSubtitle: 'Standard 52', editionTier: 'Signature Edition' },
    'thousand-islands': { label: 'River Rat', slug: 'river-rat', originName: 'Thousand Islands', formatSubtitle: 'Standard 52', editionTier: 'Signature Edition' },
    encore: { label: 'Dokkaebi', slug: 'dokkaebi', originName: 'Midnight Encore', formatSubtitle: 'Standard 52', editionTier: 'Signature Edition' },
    wilder: { label: 'Wilder', slug: 'wilder', originName: 'Wilder', formatSubtitle: 'Standard 52', editionTier: 'Signature Edition' },
    'ben-day': { label: 'Ben-Day', slug: 'ben-day', originName: 'Golden Age', formatSubtitle: 'Tarot 78', editionTier: 'Signature Edition' },
    'quiet-hours': { label: 'Quiet Hours', slug: 'quiet-hours', originName: 'Quiet Hours', formatSubtitle: 'Standard 52', editionTier: 'Signature Edition' },
    audubon: { label: 'Audubon', slug: 'audubon', originName: 'Audubon', formatSubtitle: 'Standard 52', editionTier: 'Signature Edition' },
    amenhotep: { label: 'Amenhotep', slug: 'amenhotep', originName: 'Amenhotep', formatSubtitle: 'Standard 52', editionTier: 'Signature Edition' },
    urnes: { label: 'Urnes', slug: 'urnes', originName: 'Urnes', formatSubtitle: 'Standard 52', editionTier: 'Signature Edition' },
    sweetgrass: { label: 'Sweetgrass', slug: 'sweetgrass', originName: 'Sweetgrass', formatSubtitle: 'Tarot 78', editionTier: 'Signature Edition' },
    harvey: { label: 'Harvey', slug: 'harvey', originName: 'Harvey', formatSubtitle: 'Tarot 78', editionTier: 'Signature Edition' },
    hesse: { label: 'Hesse', slug: 'hesse', originName: 'Cotton & Line', formatSubtitle: 'Tarot 78', editionTier: 'Signature Edition' },
    tarija: { label: 'Chapaco', slug: 'chapaco', originName: 'Tarija', formatSubtitle: 'Baraja 48', editionTier: 'Signature Edition' },
    'la-tigra': { label: 'Catracho', slug: 'catracho', originName: 'La Tigra', formatSubtitle: 'Baraja 48', editionTier: 'Signature Edition' },
    mizan: { label: 'Mīzān', slug: 'mizan', originName: 'Abbasid Baghdad', formatSubtitle: 'Baraja 48', editionTier: 'Signature Edition' },
    adirondack: { label: 'Barkeater', slug: 'barkeater', originName: 'Adirondack', formatSubtitle: 'Euchre 24', editionTier: 'Signature Edition' },
    providence: { label: 'Looff', slug: 'looff', originName: 'Providence', formatSubtitle: 'Euchre 24', editionTier: 'Signature Edition' },
    'north-country': { label: 'North Country', slug: 'north-country', originName: 'Midnight Winter Cartography', formatSubtitle: 'Euchre 24', editionTier: 'Signature Edition' },
    venetia: { label: 'Bauta', slug: 'bauta', originName: 'Venetia', formatSubtitle: 'Tarot 78', editionTier: 'Signature Edition' },
    grimm: { label: 'Grimm', slug: 'grimm', originName: 'Folklore', formatSubtitle: 'Tarot 78', editionTier: 'Signature Edition' },
    masorah: { label: 'דוד', slug: 'david', originName: 'Masorah', formatSubtitle: 'Tarot 78', editionTier: 'Signature Edition' },
    thoth: { label: 'Ferriss', slug: 'ferriss', originName: 'Meridian', formatSubtitle: 'Tarot 78', editionTier: 'Signature Edition' },
  };

  assert.equal(Object.keys(expectedRoster).length, 29);

  const slugs = new Set<string>();
  for (const def of DECK_DEFINITIONS) {
    const exp = expectedRoster[def.id];
    assert.ok(exp, `Unexpected deck id ${def.id}`);
    assert.equal(def.label, exp.label);
    assert.equal(def.slug, exp.slug);
    assert.equal(def.originName, exp.originName);
    assert.equal(def.formatSubtitle, exp.formatSubtitle);
    assert.equal(def.editionTier, exp.editionTier);
    assert.match(def.slug, /^[a-z0-9-]+$/, `Slug ${def.slug} must be ASCII`);
    slugs.add(def.slug);
    assert.equal(getDeckBySlug(def.slug)?.id, def.id);
    assert.equal(getDeckBySlug(def.id)?.id, def.id);
  }
  assert.equal(slugs.size, 29);

  // Hebrew typography & discoverability guarantees for דוד (Masorah)
  const masorah = getDeckDefinition('masorah');
  assert.equal(masorah.slug, 'david');
  assert.equal(masorah.label, 'דוד');
  assert.equal(masorah.transliteration, 'David');
  assert.equal(masorah.lang, 'he');
  assert.equal(masorah.dir, 'rtl');
  assert.ok(masorah.ariaLabel.includes('David'));
  assert.ok(masorah.contextSubtitle.includes('David'));

  // Arabic typography & discoverability guarantees for Mīzān (ميزان)
  const mizan = getDeckDefinition('mizan');
  assert.equal(mizan.slug, 'mizan');
  assert.equal(mizan.label, 'Mīzān');
  assert.equal(mizan.nativeLabel, 'ميزان');
  assert.equal(mizan.transliteration, 'Mizan');
  assert.equal(mizan.lang, 'ar');
  assert.equal(mizan.dir, 'rtl');
  assert.ok(mizan.ariaLabel.includes('Mīzān'));
  assert.ok(mizan.contextSubtitle.includes('Abbasid Baghdad'));

  // Macron ASCII slug guarantee for Kōrin (Edo)
  const edo = getDeckDefinition('edo');
  assert.equal(edo.slug, 'korin');
  assert.equal(edo.label, 'Kōrin');
  assert.equal(edo.transliteration, 'Korin');

  // Single Source of Truth parity across all card backs
  for (const back of CARD_BACK_LIST) {
    const owner = getDeckDefinition(back.deckOrigin);
    assert.ok(
      back.originLabel.startsWith(owner.fullLabel),
      `Card back ${back.id} originLabel "${back.originLabel}" should derive from "${owner.fullLabel}"`
    );
  }
});

test('Tarot 78 decks share aligned world-and-tradition subtitles and grounded printshop lore', async () => {
  const { getDeckDefinition } = await import('./decks');
  const { CARD_BACK_LIST } = await import('./cardBacks');
  const { DECK_LORE_META } = await import('../data/lore');

  const tarotIds = ['tarot', 'thoth', 'venetia', 'grimm', 'masorah', 'ben-day', 'sweetgrass', 'harvey', 'hesse'] as const;
  const expectedPairs: Record<(typeof tarotIds)[number], { label: string; originName: string; slug: string }> = {
    tarot: { label: 'Virgil', originName: 'Arcadian', slug: 'virgil' },
    thoth: { label: 'Ferriss', originName: 'Meridian', slug: 'ferriss' },
    venetia: { label: 'Bauta', originName: 'Venetia', slug: 'bauta' },
    grimm: { label: 'Grimm', originName: 'Folklore', slug: 'grimm' },
    masorah: { label: 'דוד', originName: 'Masorah', slug: 'david' },
    'ben-day': { label: 'Ben-Day', originName: 'Golden Age', slug: 'ben-day' },
    sweetgrass: { label: 'Sweetgrass', originName: 'Sweetgrass', slug: 'sweetgrass' },
    harvey: { label: 'Harvey', originName: 'Harvey', slug: 'harvey' },
    hesse: { label: 'Hesse', originName: 'Cotton & Line', slug: 'hesse' },
  };

  const forbidden = /\b(esoteric|occult|horoscope|fortune-telling|geometric lithograph|flawless)\b/i;

  for (const id of tarotIds) {
    const def = getDeckDefinition(id);
    const exp = expectedPairs[id];
    assert.equal(def.label, exp.label);
    assert.equal(def.originName, exp.originName);
    assert.equal(def.slug, exp.slug);
    assert.equal(def.formatSubtitle, 'Tarot 78');
    assert.ok(!forbidden.test(def.subtitle), `Unexpected forbidden phrasing in ${id} subtitle: ${def.subtitle}`);
    assert.ok(!forbidden.test(def.fullLabel), `Unexpected forbidden phrasing in ${id} fullLabel: ${def.fullLabel}`);

    const meta = DECK_LORE_META[id];
    assert.ok(meta.cycleTitle.length > 0);
    assert.ok(!forbidden.test(meta.cycleTitle), `Unexpected forbidden phrasing in ${id} cycleTitle: ${meta.cycleTitle}`);
  }

  for (const back of CARD_BACK_LIST) {
    assert.ok(!forbidden.test(back.subtitle), `Unexpected forbidden phrasing in back ${back.id}: ${back.subtitle}`);
  }
});

test('Ben-Day · Tarot 78 (Signature Edition) is publicly released and live in public catalogs', async () => {
  const { createDeck, getDeckDefinition, isInDevelopmentDeck, isTarotDeck, PUBLIC_DECK_DEFINITIONS } = await import('./decks');
  const {
    DECK_DEFAULT_CARD_BACKS,
    isValidCardBackId,
    PREVIEW_EDITION_CARD_BACK_ORDER,
    PUBLIC_CARD_BACK_LIST,
    STANDARD_CARD_BACK_LIST,
    resolvePublicCardBackId,
  } = await import('./cardBacks');
  const { DECK_LORE_META, getBackLore } = await import('../data/lore');

  assert.equal(getDeckDefinition('ben-day').formatSubtitle, 'Tarot 78');
  assert.equal(getDeckDefinition('ben-day').cardCount, 78);
  assert.equal(isInDevelopmentDeck('ben-day'), false);
  assert.equal(isTarotDeck('ben-day'), true);
  assert.equal(PUBLIC_DECK_DEFINITIONS.some((d) => d.id === 'ben-day'), true);

  const benDayDeck = createDeck('ben-day');
  assert.equal(benDayDeck.length, 78);
  assert.equal(new Set(benDayDeck.map((c) => c.id)).size, 78);
  assert.ok(benDayDeck.every((c) => c.deckType === 'ben-day' && c.id.startsWith('bnd-')));
  assert.equal(benDayDeck.filter((c) => c.isMajorArcana).length, 22);
  assert.equal(benDayDeck.filter((c) => !c.isMajorArcana).length, 56);
  assert.equal(DECK_DEFAULT_CARD_BACKS['ben-day'], 'ben-day');
  assert.equal(isValidCardBackId('ben-day'), true);
  assert.equal(PREVIEW_EDITION_CARD_BACK_ORDER.includes('ben-day'), false);
  assert.equal(STANDARD_CARD_BACK_LIST.some((b) => b.id === 'ben-day'), true);
  assert.equal(PUBLIC_CARD_BACK_LIST.some((b) => b.id === 'ben-day'), true);
  assert.equal(resolvePublicCardBackId('ben-day'), 'ben-day');
  assert.ok(DECK_LORE_META['ben-day']);
  assert.ok(getBackLore('ben-day').length > 0);
});

test('Quiet Hours, Audubon, Amenhotep, and Urnes join the dev shelf cleanly as preview backs', async () => {
  const { createDeck, isInDevelopmentDeck, PUBLIC_DECK_DEFINITIONS } = await import('./decks');
  const {
    DECK_DEFAULT_CARD_BACKS,
    isValidCardBackId,
    PREVIEW_EDITION_CARD_BACK_ORDER,
    PUBLIC_CARD_BACK_LIST,
  } = await import('./cardBacks');
  const { DECK_LORE_META, getBackLore } = await import('../data/lore');

  for (const [id, prefix] of [
    ['quiet-hours', 'qhr-'],
    ['audubon', 'aud-'],
    ['amenhotep', 'amn-'],
    ['urnes', 'urn-'],
  ] as const) {
    assert.equal(isInDevelopmentDeck(id), true);
    assert.equal(PUBLIC_DECK_DEFINITIONS.some((d) => d.id === id), false);

    const deck = createDeck(id);
    assert.equal(deck.length, 52);
    assert.equal(new Set(deck.map((c) => c.id)).size, 52);
    assert.ok(deck.every((c) => c.deckType === id && c.id.startsWith(prefix)));

    assert.equal(DECK_DEFAULT_CARD_BACKS[id], id);
    assert.equal(isValidCardBackId(id), true);
    assert.equal(PREVIEW_EDITION_CARD_BACK_ORDER.includes(id), true);
    assert.equal(PUBLIC_CARD_BACK_LIST.some((b) => b.id === id), true);

    assert.ok(DECK_LORE_META[id]);
    assert.ok(getBackLore(id).length > 0);
  }
});

test('Card back renames and Mīzān (ميزان) Baraja 48 dev-shelf registration hold cleanly', async () => {
  const { createDeck, isBarajaDeck, isInDevelopmentDeck, PUBLIC_DECK_DEFINITIONS } = await import('./decks');
  const {
    CARD_BACKS,
    DECK_DEFAULT_CARD_BACKS,
    isValidCardBackId,
    PREVIEW_EDITION_CARD_BACK_ORDER,
    PUBLIC_CARD_BACK_LIST,
  } = await import('./cardBacks');
  const { DECK_LORE_META, getBackLore, getCardLore } = await import('../data/lore');

  // Requested card-back renames
  assert.equal(CARD_BACKS.edo.label, 'Lacquer & Pearl');
  assert.equal(CARD_BACKS['quiet-hours'].label, 'Lumenfruit & Vine');
  assert.equal(CARD_BACKS['observatory-52'].label, 'Orbit & Breezeblock');
  assert.equal(CARD_BACKS['ben-day'].label, 'Heroes & Halftone');
  assert.equal(CARD_BACKS.providence.label, 'Carousel & Wampum');
  assert.equal(CARD_BACKS.grimm.label, 'Raven & Briar');
  assert.equal(CARD_BACKS.wonderland.label, 'Watch & Topiary');
  assert.equal(DECK_LORE_META['quiet-hours'].cycleTitle, 'Quiet Hours · Lumenfruit & Vine');
  assert.equal(DECK_LORE_META['ben-day'].cycleTitle, 'Golden Age · Heroes & Halftone');

  // Mīzān public Signature Edition & Baraja 48 guarantees
  assert.equal(isInDevelopmentDeck('mizan'), false);
  assert.equal(isBarajaDeck('mizan'), true);
  assert.equal(PUBLIC_DECK_DEFINITIONS.some((d) => d.id === 'mizan'), true);

  const mizanDeck = createDeck('mizan');
  assert.equal(mizanDeck.length, 48);
  assert.equal(new Set(mizanDeck.map((c) => c.id)).size, 48);
  assert.ok(mizanDeck.every((c) => c.deckType === 'mizan' && c.id.startsWith('miz-')));
  assert.deepEqual(new Set(mizanDeck.map((c) => c.suit)), new Set(['Oros', 'Copas', 'Espadas', 'Bastos']));

  assert.equal(DECK_DEFAULT_CARD_BACKS.mizan, 'mizan');
  assert.equal(isValidCardBackId('mizan'), true);
  assert.equal(CARD_BACKS.mizan.label, 'Shamsa & Girih');
  assert.equal(CARD_BACKS.mizan.shortName, 'ميزان');
  assert.equal(PREVIEW_EDITION_CARD_BACK_ORDER.includes('mizan'), false);
  assert.equal(PUBLIC_CARD_BACK_LIST.some((b) => b.id === 'mizan'), true);

  assert.equal(DECK_LORE_META.mizan.cycleTitle, 'The Architecture of Wisdom');
  assert.match(getBackLore('mizan'), /where chance meets measure/i);
  assert.ok(getCardLore('miz-espadas-1')?.lore.includes('Where chance meets measure'));
});

test('Sweetgrass joins the dev shelf cleanly as a Tarot 78 edition with Braid & Basket preview back', async () => {
  const { createDeck, getDeckDefinition, isInDevelopmentDeck, PUBLIC_DECK_DEFINITIONS } = await import('./decks');
  const {
    CARD_BACKS,
    DECK_DEFAULT_CARD_BACKS,
    isValidCardBackId,
    PREVIEW_EDITION_CARD_BACK_ORDER,
    PUBLIC_CARD_BACK_LIST,
    resolvePublicCardBackId,
  } = await import('./cardBacks');
  const { isTarot78Format } = await import('./cardFormat');
  const { DECK_LORE_META, getBackLore } = await import('../data/lore');

  const def = getDeckDefinition('sweetgrass');
  assert.equal(def.label, 'Sweetgrass');
  assert.equal(def.formatSubtitle, 'Tarot 78');
  assert.equal(def.cardCount, 78);
  assert.equal(def.editionTier, 'Signature Edition');
  assert.equal(isInDevelopmentDeck('sweetgrass'), true);
  assert.equal(isTarot78Format('sweetgrass'), true);
  assert.equal(PUBLIC_DECK_DEFINITIONS.some((d) => d.id === 'sweetgrass'), false);

  const deck = createDeck('sweetgrass');
  assert.equal(deck.length, 78);
  assert.equal(new Set(deck.map((c) => c.id)).size, 78);
  assert.ok(deck.every((c) => c.deckType === 'sweetgrass' && c.id.startsWith('swg-')));
  assert.equal(deck.filter((c) => c.isMajorArcana).length, 22);
  assert.equal(deck.filter((c) => !c.isMajorArcana).length, 56);

  assert.equal(DECK_DEFAULT_CARD_BACKS.sweetgrass, 'sweetgrass');
  assert.equal(isValidCardBackId('sweetgrass'), true);
  assert.equal(CARD_BACKS.sweetgrass.label, 'Braid & Basket');
  assert.equal(CARD_BACKS.sweetgrass.shortName, 'Sweetgrass');
  assert.equal(PREVIEW_EDITION_CARD_BACK_ORDER.includes('sweetgrass'), true);
  assert.equal(PUBLIC_CARD_BACK_LIST.some((b) => b.id === 'sweetgrass'), true);
  assert.equal(resolvePublicCardBackId('sweetgrass'), 'sweetgrass');

  assert.ok(DECK_LORE_META.sweetgrass);
  assert.ok(getBackLore('sweetgrass').length > 0);
});

test('Harvey · Tarot 78 registers 78 placeholder cards, exposes Quilt & Silk back for parlor play, and stays in development', async () => {
  const {
    createDeck,
    getDeckDefinition,
    isInDevelopmentDeck,
    PUBLIC_DECK_DEFINITIONS,
  } = await import('./decks');
  const {
    CARD_BACKS,
    DECK_DEFAULT_CARD_BACKS,
    isValidCardBackId,
    PREVIEW_EDITION_CARD_BACK_ORDER,
    PUBLIC_CARD_BACK_LIST,
    resolvePublicCardBackId,
  } = await import('./cardBacks');
  const { isTarot78Format } = await import('./cardFormat');
  const { DECK_LORE_META, getBackLore } = await import('../data/lore');

  const def = getDeckDefinition('harvey');
  assert.equal(def.label, 'Harvey');
  assert.equal(def.formatSubtitle, 'Tarot 78');
  assert.equal(def.cardCount, 78);
  assert.equal(def.editionTier, 'Signature Edition');
  assert.equal(isInDevelopmentDeck('harvey'), true);
  assert.equal(isTarot78Format('harvey'), true);
  assert.equal(PUBLIC_DECK_DEFINITIONS.some((d) => d.id === 'harvey'), false);

  const deck = createDeck('harvey');
  assert.equal(deck.length, 78);
  assert.equal(new Set(deck.map((c) => c.id)).size, 78);
  assert.ok(deck.every((c) => c.deckType === 'harvey' && c.id.startsWith('hrv-')));
  assert.equal(deck.filter((c) => c.isMajorArcana).length, 22);
  assert.equal(deck.filter((c) => !c.isMajorArcana).length, 56);

  assert.equal(DECK_DEFAULT_CARD_BACKS.harvey, 'harvey');
  assert.equal(isValidCardBackId('harvey'), true);
  assert.equal(CARD_BACKS.harvey.label, 'Quilt & Silk');
  assert.equal(CARD_BACKS.harvey.shortName, 'Harvey');
  assert.equal(PREVIEW_EDITION_CARD_BACK_ORDER.includes('harvey'), true);
  assert.equal(PUBLIC_CARD_BACK_LIST.some((b) => b.id === 'harvey'), true);
  assert.equal(resolvePublicCardBackId('harvey'), 'harvey');

  assert.ok(DECK_LORE_META.harvey);
  assert.equal(DECK_LORE_META.harvey.cycleTitle, 'Harvey · Quilt & Silk');
  assert.ok(getBackLore('harvey').length > 0);
});

test('Hesse — Cotton & Line · Stage I (Overture Locked) registers Tarot 78 placeholder cards, card back, and keeps faces/ties unbuilt', async () => {
  const {
    createDeck,
    getDeckDefinition,
    isInDevelopmentDeck,
    isStageIDeck,
    PUBLIC_DECK_DEFINITIONS,
  } = await import('./decks');
  const {
    CARD_BACKS,
    DECK_DEFAULT_CARD_BACKS,
    isValidCardBackId,
    PREVIEW_EDITION_CARD_BACK_ORDER,
    PUBLIC_CARD_BACK_LIST,
    resolvePublicCardBackId,
  } = await import('./cardBacks');
  const { isTarot78Format } = await import('./cardFormat');
  const { CARD_LORE, DECK_LORE_META, getBackLore } = await import('../data/lore');
  const { CARD_RELATIONSHIPS } = await import('../data/relationships');

  const def = getDeckDefinition('hesse');
  assert.equal(def.label, 'Hesse');
  assert.equal(def.slug, 'hesse');
  assert.equal(def.originName, 'Cotton & Line');
  assert.equal(def.formatSubtitle, 'Tarot 78');
  assert.equal(def.cardCount, 78);
  assert.equal(def.editionTier, 'Signature Edition');
  assert.equal(isInDevelopmentDeck('hesse'), true);
  assert.equal(isStageIDeck('hesse'), true);
  assert.equal(isTarot78Format('hesse'), true);
  assert.equal(PUBLIC_DECK_DEFINITIONS.some((d) => d.id === 'hesse'), false);

  const deck = createDeck('hesse');
  assert.equal(deck.length, 78);
  assert.equal(new Set(deck.map((c) => c.id)).size, 78);
  assert.ok(deck.every((c) => c.deckType === 'hesse' && c.id.startsWith('hes-')));
  assert.equal(deck.filter((c) => c.isMajorArcana).length, 22);
  assert.equal(deck.filter((c) => !c.isMajorArcana).length, 56);

  assert.equal(DECK_DEFAULT_CARD_BACKS.hesse, 'hesse');
  assert.equal(isValidCardBackId('hesse'), true);
  assert.equal(CARD_BACKS.hesse.label, 'Cotton & Line');
  assert.equal(CARD_BACKS.hesse.shortName, 'Hesse');
  assert.equal(CARD_BACKS.hesse.swatchHex, '#F4F0E6');
  assert.equal(PREVIEW_EDITION_CARD_BACK_ORDER.includes('hesse'), true);
  assert.equal(PUBLIC_CARD_BACK_LIST.some((b) => b.id === 'hesse'), true);
  assert.equal(resolvePublicCardBackId('hesse'), 'hesse');

  assert.ok(DECK_LORE_META.hesse);
  assert.equal(DECK_LORE_META.hesse.cycleTitle, 'Hesse · Cotton & Line');
  assert.ok(getBackLore('hesse').length > 0);
  assert.equal(
    Object.keys(CARD_LORE).some((k) => k.startsWith('hes-')),
    false,
    'Stage I Hesse deck must not contain fabricated CARD_LORE entries'
  );
  assert.equal(
    CARD_RELATIONSHIPS.some((r) => r.deckType === 'hesse'),
    false,
    'Stage I Hesse deck must not contain fabricated CARD_RELATIONSHIPS entries'
  );
});

test('North Country joins the dev shelf cleanly as a Stage I Euchre 24 edition with Midnight Winter Cartography preview back', async () => {
  const { createDeck, getDeckDefinition, isInDevelopmentDeck, isStageIDeck, isEuchreDeck, PUBLIC_DECK_DEFINITIONS } = await import('./decks');
  const {
    CARD_BACKS,
    DECK_DEFAULT_CARD_BACKS,
    isValidCardBackId,
    PREVIEW_EDITION_CARD_BACK_ORDER,
    PUBLIC_CARD_BACK_LIST,
    resolvePublicCardBackId,
  } = await import('./cardBacks');
  const { DECK_LORE_META, getBackLore } = await import('../data/lore');

  const def = getDeckDefinition('north-country');
  assert.equal(def.label, 'North Country');
  assert.equal(def.slug, 'north-country');
  assert.equal(def.originName, 'Midnight Winter Cartography');
  assert.equal(def.formatSubtitle, 'Euchre 24');
  assert.equal(def.cardCount, 24);
  assert.equal(def.editionTier, 'Signature Edition');
  assert.equal(isInDevelopmentDeck('north-country'), true);
  assert.equal(isStageIDeck('north-country'), true);
  assert.equal(isEuchreDeck('north-country'), true);
  assert.equal(PUBLIC_DECK_DEFINITIONS.some((d) => d.id === 'north-country'), false);

  const deck = createDeck('north-country');
  assert.equal(deck.length, 24);
  assert.equal(new Set(deck.map((c) => c.id)).size, 24);
  assert.ok(deck.every((c) => c.deckType === 'north-country' && c.id.startsWith('nc-')));

  assert.equal(DECK_DEFAULT_CARD_BACKS['north-country'], 'north-country');
  assert.equal(isValidCardBackId('north-country'), true);
  assert.equal(CARD_BACKS['north-country'].label, 'North Country');
  assert.equal(CARD_BACKS['north-country'].shortName, 'North Country');
  assert.equal(CARD_BACKS['north-country'].swatchHex, '#0C1422');
  assert.equal(PREVIEW_EDITION_CARD_BACK_ORDER.includes('north-country'), true);
  assert.equal(PUBLIC_CARD_BACK_LIST.some((b) => b.id === 'north-country'), true);
  assert.equal(resolvePublicCardBackId('north-country'), 'north-country');

  assert.ok(DECK_LORE_META['north-country']);
  assert.equal(DECK_LORE_META['north-country'].cycleTitle, 'North Country · Midnight Winter Cartography');
  assert.ok(getBackLore('north-country').length > 0);

  const { getCardBackPlateSpec, shouldSuppressBackMonogram } = await import('./cardFormat');
  const plateSpec = getCardBackPlateSpec('north-country', 'north-country');
  assert.equal(plateSpec.groundColor, '#0C1422');
  assert.equal(plateSpec.isDarkStock, true);
  assert.equal(shouldSuppressBackMonogram('north-country', 'north-country'), true);
});






