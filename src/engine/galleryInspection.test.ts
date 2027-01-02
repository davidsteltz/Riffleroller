import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGalleryDeckSequence,
  buildTarotGalleryDeckSequence,
  computeGalleryLightboxFrame,
  dedupeExhibitionItems,
  resolveGalleryLightboxViewportClass,
} from './galleryInspection';

describe('galleryInspection', () => {
  it('deduplicates plates by id while preserving curated first entries', () => {
    const first = { id: 'std-spades-a', note: 'Curated Ace note' };
    const duplicate = { id: 'std-spades-a', note: 'Generic pip note' };
    const second = { id: 'std-spades-2', note: 'Pip' };

    const result = dedupeExhibitionItems([first, second, duplicate]);
    assert.equal(result.length, 2);
    assert.equal(result[0].note, 'Curated Ace note');
    assert.equal(result[1].id, 'std-spades-2');
  });

  it('builds a complete deck inspection sequence spanning back, highlights, courts, pips, and jokers', () => {
    const back = { id: 'back-cimarron', label: 'Back' };
    const altBack = { id: 'back-azulejo', label: 'Alt Back' };
    const ace = { id: 'cim-spades-a', label: 'Ace' };
    const pip = { id: 'cim-spades-7', label: '7' };
    const court = { id: 'cim-spades-k', label: 'King' };
    const joker = { id: 'joker-cimarron-1', label: 'Joker 1' };

    const seq = buildGalleryDeckSequence({
      preferredLead: altBack,
      spotlight: [back, ace],
      courts: [court],
      allCards: [ace, pip, court],
      jokers: [joker],
    });

    assert.deepEqual(
      seq.map((s) => s.id),
      ['back-azulejo', 'back-cimarron', 'cim-spades-a', 'cim-spades-k', 'cim-spades-7', 'joker-cimarron-1']
    );
  });

  it('builds a complete Tarot 78 inspection sequence spanning back, majors, courts, aces, minors, and jokers', () => {
    const back = { id: 'back-venetia' };
    const fool = { id: 'bauta-major-0' };
    const page = { id: 'bauta-page-wands' };
    const ace = { id: 'bauta-ace-wands' };
    const two = { id: 'bauta-2-wands' };
    const joker = { id: 'joker-venetia-1' };

    const seq = buildTarotGalleryDeckSequence({
      back,
      majors: [fool],
      courts: [page],
      aces: [ace],
      minors: [ace, two],
      jokers: [joker],
    });

    assert.deepEqual(
      seq.map((s) => s.id),
      ['back-venetia', 'bauta-major-0', 'bauta-page-wands', 'bauta-ace-wands', 'bauta-2-wands', 'joker-venetia-1']
    );
  });

  it('resolves fallback silhouette viewport classes for Tarot, card back, and standard plates', () => {
    assert.ok(resolveGalleryLightboxViewportClass({ isBack: false, isTarot78: true }).includes('lg:h-[675px]'));
    assert.ok(resolveGalleryLightboxViewportClass({ isBack: true, isTarot78: true }).includes('lg:h-[675px]'));
    assert.ok(resolveGalleryLightboxViewportClass({ isBack: true, isTarot78: false }).includes('lg:w-[453px]'));
    assert.ok(resolveGalleryLightboxViewportClass({ isBack: false, isTarot78: false }).includes('lg:w-[479px]'));
  });

  it('computes larger mobile portrait and desktop inspect frames without overflow or aspect distortion', () => {
    // Mobile portrait (390x844): Tarot hits ~72vh, standard fills safe width with zero horizontal overflow
    const mobileTarot = computeGalleryLightboxFrame({
      viewportWidth: 390,
      viewportHeight: 844,
      isBack: false,
      isTarot78: true,
    });
    assert.ok(mobileTarot.height >= 844 * 0.68 && mobileTarot.height <= 844 * 0.75);
    assert.ok(mobileTarot.width <= 390 - 36);
    assert.ok(Math.abs(mobileTarot.width / mobileTarot.height - 176 / 304) < 0.01);

    const mobileFace = computeGalleryLightboxFrame({
      viewportWidth: 375,
      viewportHeight: 667,
      isBack: false,
      isTarot78: false,
    });
    assert.ok(mobileFace.height >= 667 * 0.68 && mobileFace.height <= 667 * 0.75);
    assert.ok(mobileFace.width <= 375 - 36);
    assert.ok(Math.abs(mobileFace.width / mobileFace.height - 176 / 248) < 0.01);

    // Narrow mobile (320x568): zero horizontal overflow
    const narrowMobile = computeGalleryLightboxFrame({
      viewportWidth: 320,
      viewportHeight: 568,
      isBack: true,
      isTarot78: false,
    });
    assert.ok(narrowMobile.width <= 320 - 36);
    assert.ok(narrowMobile.height <= 568 * 0.75);

    // Desktop (1440x900): fills ~75vh and leaves ample width for metadata column
    const desktopFace = computeGalleryLightboxFrame({
      viewportWidth: 1440,
      viewportHeight: 900,
      isBack: false,
      isTarot78: false,
    });
    assert.ok(desktopFace.height >= 900 * 0.72 && desktopFace.height <= 900 * 0.76);
    assert.ok(desktopFace.width <= 540);
    assert.ok(Math.abs(desktopFace.width / desktopFace.height - 176 / 248) < 0.01);

    // Compact laptop (1280x720): fits card + controls inside 94vh modal
    const laptopTarot = computeGalleryLightboxFrame({
      viewportWidth: 1280,
      viewportHeight: 720,
      isBack: false,
      isTarot78: true,
    });
    assert.ok(laptopTarot.height <= 720 * 0.94 - 135);
    assert.ok(laptopTarot.height >= 520);
  });
});
