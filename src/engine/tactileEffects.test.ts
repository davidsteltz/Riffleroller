import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_IMPACT_DUST_MOTES,
  computeCardLandingJitter,
  createImpactDustMotes,
  getCardDealTiming,
  getDieBounceClassName,
  getDieBounceVariant,
  getSurfaceAudioTuning,
} from './tactileEffects';

test('computeCardLandingJitter gives bounded deterministic offsets and zeroes when aligned or reduced motion', () => {
  const jitterA = computeCardLandingJitter('card-ace-spades');
  const jitterB = computeCardLandingJitter('card-ace-spades');
  assert.deepEqual(jitterA, jitterB);
  assert.ok(Math.abs(jitterA.xPx) >= 0.9 && Math.abs(jitterA.xPx) <= 2);
  assert.ok(Math.abs(jitterA.yPx) >= 0.9 && Math.abs(jitterA.yPx) <= 2);
  assert.ok(Math.abs(jitterA.rotateDeg) >= 0.5 && Math.abs(jitterA.rotateDeg) <= 1.5);

  assert.deepEqual(computeCardLandingJitter('card-ace-spades', { aligned: true }), {
    xPx: 0,
    yPx: 0,
    rotateDeg: 0,
  });
  assert.deepEqual(computeCardLandingJitter('card-ace-spades', { reducedMotion: true }), {
    xPx: 0,
    yPx: 0,
    rotateDeg: 0,
  });
});

test('getCardDealTiming stays brisk (~210ms arc) and completes batch spreads under 1 second', () => {
  const single = getCardDealTiming(0, 1);
  assert.equal(single.durationMs, 210);
  assert.equal(single.delayMs, 0);

  const golfBatchLast = getCardDealTiming(8, 9);
  assert.ok(golfBatchLast.staggerMs >= 45 && golfBatchLast.staggerMs <= 65);
  assert.ok(golfBatchLast.delayMs + golfBatchLast.durationMs < 1000);

  const celticCrossLast = getCardDealTiming(9, 10);
  assert.ok(celticCrossLast.delayMs + celticCrossLast.durationMs < 1000);

  const largeGridLast = getCardDealTiming(25, 26);
  assert.ok(largeGridLast.delayMs + largeGridLast.durationMs < 1000);

  assert.deepEqual(getCardDealTiming(4, 9, true), { durationMs: 0, staggerMs: 0, delayMs: 0 });
});

test('getDieBounceVariant maps material presets and finishes accurately', () => {
  assert.equal(getDieBounceVariant('ivory', 'mixed'), 'ivory');
  assert.equal(getDieBounceVariant('emerald', 'brass'), 'brass');
  assert.equal(getDieBounceVariant('cobalt', 'obsidian'), 'obsidian');
  assert.equal(getDieBounceVariant('crimson', 'mixed'), 'classic');
  assert.equal(getDieBounceClassName('brass'), 'die-bounce-brass');
  assert.equal(getDieBounceClassName('ivory'), 'die-bounce-ivory');
  assert.equal(getDieBounceClassName('obsidian'), 'die-bounce-obsidian');
});

test('getSurfaceAudioTuning differentiates leather snap vs plush baize/velvet', () => {
  const leather = getSurfaceAudioTuning('leather');
  const baize = getSurfaceAudioTuning('baize');
  const velvet = getSurfaceAudioTuning('velvet');

  assert.ok(leather.cardCutoffMult > baize.cardCutoffMult);
  assert.ok(baize.cardCutoffMult > velvet.cardCutoffMult);
  assert.ok(velvet.feltWarmthMult > leather.feltWarmthMult);
});

test('createImpactDustMotes emits 2–4 capped motes strictly on high-velocity impacts and skips reducedMotion', () => {
  // Low velocity should emit nothing
  assert.equal(createImpactDustMotes(50, 50, 0.35, []).length, 0);

  // Reduced motion should emit nothing
  assert.equal(
    createImpactDustMotes(50, 50, 0.95, [], { reducedMotion: true }).length,
    0
  );

  const hit = createImpactDustMotes(42, 58, 0.88, [], { seed: 'die-cast-1' });
  assert.ok(hit.length >= 2 && hit.length <= 4);
  assert.equal(hit[0].ring, true);

  // Strictly enforces MAX_IMPACT_DUST_MOTES cap across bursts
  let pool = hit;
  for (let i = 0; i < 6; i++) {
    pool = createImpactDustMotes(20 + i * 5, 45, 0.92, pool, { seed: `burst-${i}` });
  }
  assert.equal(pool.length, MAX_IMPACT_DUST_MOTES);
});
