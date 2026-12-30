import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MICRO_CARD_MAX_WIDTH_PX } from './cardCompactLayout.ts';
import {
  computeFiveBySevenWidthPx,
  getGolfWidescreenLayoutMetrics,
  resolveGolfOpponentBandTier,
} from './golfLayout.ts';

describe('golfLayout adaptive widescreen geometry', () => {
  it('maps player headcounts to spotlight, duo, and compact opponent tiers', () => {
    assert.equal(resolveGolfOpponentBandTier(1), 'spotlight');
    assert.equal(resolveGolfOpponentBandTier(2), 'duo');
    assert.equal(resolveGolfOpponentBandTier(3), 'compact');
    assert.equal(resolveGolfOpponentBandTier(5), 'compact');
  });

  it('scales 2-player (1 opponent) spotlight cards strictly above the 48px micro threshold for deck art clarity', () => {
    const metrics = getGolfWidescreenLayoutMetrics(1);
    assert.equal(metrics.opponentTier, 'spotlight');
    assert.equal(metrics.opponentShowsDeckArtworkOnWidescreen, true);
    assert.ok(computeFiveBySevenWidthPx(metrics.opponentCardHeightBoundsPx.min) > MICRO_CARD_MAX_WIDTH_PX);
    assert.ok(computeFiveBySevenWidthPx(metrics.opponentCardHeightBoundsPx.max) >= 64);
  });

  it('keeps 3-player (2 opponents) in a balanced medium duo tier between spotlight and compact', () => {
    const spotlight = getGolfWidescreenLayoutMetrics(1);
    const duo = getGolfWidescreenLayoutMetrics(2);
    const compact = getGolfWidescreenLayoutMetrics(3);

    assert.equal(duo.opponentTier, 'duo');
    assert.ok(duo.opponentCardHeightBoundsPx.min > compact.opponentCardHeightBoundsPx.min);
    assert.ok(duo.opponentCardHeightBoundsPx.min < spotlight.opponentCardHeightBoundsPx.min);
    assert.ok(duo.opponentCardHeightBoundsPx.max < spotlight.opponentCardHeightBoundsPx.max);
    assert.ok(duo.opponentRailLayoutClass.includes('xl:gap-8'));
  });

  it('steps 4+ player (3+ opponents) down to the <=48px micro rank-over-suit tier', () => {
    const metrics = getGolfWidescreenLayoutMetrics(3);
    assert.equal(metrics.opponentTier, 'compact');
    assert.equal(metrics.opponentShowsDeckArtworkOnWidescreen, false);
    assert.ok(computeFiveBySevenWidthPx(metrics.opponentCardHeightBoundsPx.max) <= MICRO_CARD_MAX_WIDTH_PX);
  });

  it('preserves exact below-xl fallback variables while upgrading xl variables', () => {
    for (const count of [1, 2, 3, 4]) {
      const m = getGolfWidescreenLayoutMetrics(count);
      assert.ok(m.opponentCardHeightVarClass.includes('[--golf-opp-h:clamp(34px,4.8dvh,48px)]'));
      assert.ok(m.viewerCardHeightVarClass.includes('[--golf-slot-h:clamp(78px,calc((100dvh-460px)/3),132px)]'));
      assert.ok(m.pileCardHeightVarClass.includes('[--golf-pile-h:clamp(74px,11dvh,112px)]'));
    }
  });
});
