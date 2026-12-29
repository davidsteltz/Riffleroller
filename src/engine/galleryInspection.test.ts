import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGalleryDeckSequence,
  buildTarotGalleryDeckSequence,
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

  it('resolves exact silhouette viewport dimensions for Tarot, card back, and standard plates', () => {
    assert.ok(resolveGalleryLightboxViewportClass({ isBack: false, isTarot78: true }).includes('lg:h-[547px]'));
    assert.ok(resolveGalleryLightboxViewportClass({ isBack: true, isTarot78: true }).includes('lg:h-[547px]'));
    assert.ok(resolveGalleryLightboxViewportClass({ isBack: true, isTarot78: false }).includes('lg:h-[472px]'));
    assert.ok(resolveGalleryLightboxViewportClass({ isBack: false, isTarot78: false }).includes('lg:h-[446px]'));
  });
});
