import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeTrickCardScatter,
  computeTrickCardVisualState,
  getEuchreTrickStageLayout,
  getTrucoTrickStageLayout,
  computeHeroFanLayout,
} from './tableCardGeometry';

describe('Trick showdown scatter and highlight hierarchy', () => {
  it('produces deterministic subtle rotational and positional scatter within safe parlor bounds', () => {
    const a = computeTrickCardScatter('euc-spades-A', 0);
    const b = computeTrickCardScatter('euc-spades-A', 0);
    assert.deepEqual(a, b);
    assert.ok(Math.abs(a.rotationDeg) <= 4.4 && Math.abs(a.rotationDeg) >= 1.5);
    assert.ok(Math.abs(a.offsetX) <= 4);
    assert.ok(Math.abs(a.offsetY) <= 4);
  });

  it('zeroes out scatter when reducedMotion is enabled', () => {
    const scatter = computeTrickCardScatter('truco-espadas-1', 2, { reducedMotion: true });
    assert.deepEqual(scatter, { rotationDeg: 0, offsetX: 0, offsetY: 0 });
  });

  it('establishes clear winning-card hierarchy over non-winning cards on trick completion', () => {
    const winner = computeTrickCardVisualState({
      cardId: 'euc-hearts-J',
      seatIndex: 2,
      playOrder: 3,
      trickComplete: true,
      isWinner: true,
    });
    const loser = computeTrickCardVisualState({
      cardId: 'euc-clubs-9',
      seatIndex: 0,
      playOrder: 0,
      trickComplete: true,
      isWinner: false,
    });
    const inProgress = computeTrickCardVisualState({
      cardId: 'euc-clubs-9',
      seatIndex: 0,
      playOrder: 0,
      trickComplete: false,
      isWinner: false,
    });

    assert.equal(winner.role, 'winner');
    assert.equal(winner.showWinnerCue, true);
    assert.equal(loser.role, 'non_winner');
    assert.equal(loser.showWinnerCue, false);
    assert.ok(winner.zIndex > loser.zIndex);
    assert.ok(winner.scale > loser.scale);
    assert.ok(winner.opacity > loser.opacity);
    assert.equal(inProgress.opacity, 1);
    assert.equal(inProgress.scale, 1);
  });

  it('keeps tied (parda) showdown cards balanced without a false single winner cue', () => {
    const tied = computeTrickCardVisualState({
      cardId: 'truco-oros-3',
      seatIndex: 1,
      playOrder: 1,
      trickComplete: true,
      isWinner: false,
      isTie: true,
    });
    assert.equal(tied.role, 'tied_high');
    assert.equal(tied.showWinnerCue, false);
    assert.ok(tied.opacity > 0.9);
  });

  it('sizes Euchre 4-card trick diamond cleanly without colliding slots on desktop and mobile', () => {
    const mobile = getEuchreTrickStageLayout('mobile', 350);
    assert.ok(mobile.stageWidth <= 350, `Expected mobile stageWidth ${mobile.stageWidth} <= 350`);
    assert.equal(mobile.stageWidth, mobile.cardWidth * 3 + mobile.gapX * 2);
    assert.equal(mobile.stageHeight, mobile.cardHeight * 2 + mobile.gapY);
    assert.ok(mobile.gapX >= 12 && mobile.gapY >= 12);

    const wide = getEuchreTrickStageLayout('wide', 920);
    assert.ok(wide.cardScale >= 0.66);
    assert.ok(wide.gapX >= 18);

    const compactWide = getEuchreTrickStageLayout('wide', 422);
    assert.equal(compactWide.cardScale, 0.68);
    assert.ok(compactWide.stageWidth <= 422);
  });

  it('sizes Truco baza stage cleanly for 1v1 and 2v2 across viewports', () => {
    const mobile1v1 = getTrucoTrickStageLayout('mobile', 340, 2);
    assert.equal(mobile1v1.useTwoByTwoGrid, false);
    assert.ok(mobile1v1.cardWidth * 2 + mobile1v1.gapPx <= 340);

    const mobile2v2 = getTrucoTrickStageLayout('mobile', 340, 4);
    assert.equal(mobile2v2.useTwoByTwoGrid, true);
    assert.ok(mobile2v2.cardWidth * 2 + mobile2v2.gapPx <= 340);

    const wide2v2 = getTrucoTrickStageLayout('wide', 720, 4);
    assert.equal(wide2v2.useTwoByTwoGrid, false);
    assert.ok(wide2v2.cardWidth * 4 + wide2v2.gapPx * 3 <= 720);
  });
});

describe('Responsive hero peek fan geometry', () => {
  it('fits 5-card and 6-card Euchre hands inside narrow mobile viewports with zero corner clipping', () => {
    for (const width of [346, 320]) {
      for (const count of [1, 3, 5, 6]) {
        const layout = computeHeroFanLayout({
          cardCount: count,
          availableWidth: width,
          viewportTier: 'mobile',
          variant: 'euchre',
          activeIndex: null,
        });
        assert.ok(
          layout.estimatedTotalWidth <= width - 20,
          `Euchre ${count} cards at width ${width}: ${layout.estimatedTotalWidth} exceeded safe bound`
        );
        if (count <= 5 && count > 1 && width >= 346) {
          assert.ok(
            layout.stepPx >= 44,
            `Expected tappable exposed width >= 44px for ${count} cards, got ${layout.stepPx}`
          );
        }
      }
    }
  });

  it('fits 3-card Truco hand smoothly inside narrow mobile viewports with generous tap targets', () => {
    const layout = computeHeroFanLayout({
      cardCount: 3,
      availableWidth: 346,
      viewportTier: 'mobile',
      variant: 'truco',
      activeIndex: null,
    });
    assert.ok(layout.estimatedTotalWidth <= 326);
    assert.ok(layout.stepPx >= 80, `Expected wide Truco tap target, got ${layout.stepPx}`);
    // Symmetric bottom-edge parabolic arc: center highest (0), outer cards dropped equally
    assert.equal(layout.cards[1].translateY, 0);
    assert.equal(layout.cards[0].translateY, layout.cards[2].translateY);
    assert.ok(layout.cards[0].translateY > 0);
    assert.equal(layout.cards[0].rotationDeg, -layout.cards[2].rotationDeg);
  });

  it('lifts the active peeked card and parts neighboring cards outward cleanly', () => {
    const layout = computeHeroFanLayout({
      cardCount: 5,
      availableWidth: 920,
      viewportTier: 'wide',
      variant: 'euchre',
      activeIndex: 2,
    });

    const leftOuter = layout.cards[0];
    const leftAdj = layout.cards[1];
    const active = layout.cards[2];
    const rightAdj = layout.cards[3];
    const rightOuter = layout.cards[4];

    assert.equal(active.isActive, true);
    assert.ok(active.translateY < -15);
    assert.equal(active.rotationDeg, 0);
    assert.ok(active.scale > 1.03);
    assert.ok(active.zIndex > leftAdj.zIndex && active.zIndex > rightAdj.zIndex);

    // Neighboring cards part symmetrically and monotonically so inner siblings never telescope under outer siblings
    assert.ok(leftAdj.translateX < 0);
    assert.ok(rightAdj.translateX > 0);
    assert.equal(leftAdj.translateX, -rightAdj.translateX);
    assert.ok(Math.abs(leftOuter.translateX) >= Math.abs(leftAdj.translateX));
    assert.ok(Math.abs(rightOuter.translateX) >= Math.abs(rightAdj.translateX));
  });

  it('respects reducedMotion by eliminating rotation and horizontal parting while keeping lift readable', () => {
    const layout = computeHeroFanLayout({
      cardCount: 5,
      availableWidth: 920,
      viewportTier: 'wide',
      variant: 'euchre',
      activeIndex: 1,
      reducedMotion: true,
    });

    for (const card of layout.cards) {
      assert.equal(card.rotationDeg, 0);
      assert.equal(card.translateX, 0);
    }
    assert.ok(layout.cards[1].translateY < 0);
  });
});
