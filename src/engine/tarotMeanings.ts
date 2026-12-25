import { isTarotDeck, type PlayingCard } from './decks';

const MINOR_SUIT_THEMES: Record<string, { element: string; domain: string }> = {
  Wands: { element: 'Fire', domain: 'drive, craft, and momentum' },
  Cups: { element: 'Water', domain: 'emotion, connection, and intuition' },
  Swords: { element: 'Air', domain: 'thought, candor, and decisive choices' },
  Pentacles: { element: 'Earth', domain: 'stewardship, work, and material footing' },
  Disks: { element: 'Earth', domain: 'craft, circulation, and enduring form' },
};

const THOTH_COURT_MEANINGS: Record<number, { element: string; upright: string; reversed: string }> = {
  11: { element: 'Earth', upright: 'Grounded spark, embodied apprenticeship', reversed: 'Hesitant start, unanchored zeal' },
  12: { element: 'Air', upright: 'Swift intellect, bold vector in motion', reversed: 'Restless haste, wavering course' },
  13: { element: 'Water', upright: 'Deep composure, magnetic receptivity', reversed: 'Brittle poise, guarded inward turn' },
  14: { element: 'Fire', upright: 'Charging mastery, incandescent command', reversed: 'Fiery excess, abrupt burnout' },
};

const MINOR_RANK_MEANINGS: Record<number, { upright: string; reversed: string }> = {
  1: { upright: 'Fresh spark, clear opening', reversed: 'Delayed start, untapped potential' },
  2: { upright: 'Poised balance, weighing two paths', reversed: 'Indecision, shifting footing' },
  3: { upright: 'Early growth, shared momentum', reversed: 'Friction, scattered collaboration' },
  4: { upright: 'Rest, consolidation, holding ground', reversed: 'Restlessness, loosening grip' },
  5: { upright: 'Friction, testing limits, honest turn', reversed: 'Recovery, moving past tension' },
  6: { upright: 'Harmony, steady progress, goodwill', reversed: 'Lingering imbalance, recalibrating' },
  7: { upright: 'Assessment, patience, standing firm', reversed: 'Impatience, rethinking approach' },
  8: { upright: 'Focused effort, brisk movement', reversed: 'Stalled pace, stepping back' },
  9: { upright: 'Self-reliance, near culmination', reversed: 'Guard dropped, needing perspective' },
  10: { upright: 'Completion, full weight carried', reversed: 'Lightening load, releasing excess' },
  11: { upright: 'Curiosity, apprentice energy, news', reversed: 'Scattered focus, hesitant message' },
  12: { upright: 'Swift pursuit, bold action', reversed: 'Impulsive detour, cooling pace' },
  13: { upright: 'Composed mastery, quiet command', reversed: 'Overextended care, inward reset' },
  14: { upright: 'Seasoned authority, steady vision', reversed: 'Rigid posture, softening control' },
};

export interface TarotCardReading {
  orientation: 'Upright' | 'Reversed';
  tag: string;
  meaning: string;
}

/**
 * Returns concise upright or reversed keyword readings for both the 22 Major Arcana
 * and all 56 Minor Arcana cards.
 */
export function getTarotCardReading(card: PlayingCard): TarotCardReading | null {
  if (card.isJoker) {
    return {
      orientation: 'Upright',
      tag: card.jokerVariant === 'harlequin' ? 'Wild Card · Harlequin' : 'Wild Card · Court Jester',
      meaning: 'Unexpected turn, humor, and unbound possibility entering the hand',
    };
  }
  if (!isTarotDeck(card.deckType)) return null;

  const isReversed = Boolean(card.reversed);
  if (card.isMajorArcana) {
    return {
      orientation: isReversed ? 'Reversed' : 'Upright',
      tag: `Major Arcana · ${card.arcanaNumeral ?? card.shortRank}`,
      meaning:
        (isReversed ? card.reversedMeaning : card.uprightMeaning) ??
        'Archetypal turning point on the table.',
    };
  }

  const suitMeta = MINOR_SUIT_THEMES[card.suit];
  if (card.deckType === 'thoth' && card.numericValue >= 11 && suitMeta) {
    const courtMeta = THOTH_COURT_MEANINGS[card.numericValue];
    if (courtMeta) {
      return {
        orientation: isReversed ? 'Reversed' : 'Upright',
        tag: `${card.suit} · ${courtMeta.element} of ${suitMeta.element}`,
        meaning: `${isReversed ? courtMeta.reversed : courtMeta.upright} — ${suitMeta.domain}`,
      };
    }
  }

  const rankMeta = MINOR_RANK_MEANINGS[card.numericValue];
  if (!suitMeta || !rankMeta) return null;

  const titleSuffix = card.esotericTitle ? ` · ${card.esotericTitle}` : '';
  return {
    orientation: isReversed ? 'Reversed' : 'Upright',
    tag: `${card.suit} · ${suitMeta.element}${titleSuffix}`,
    meaning: `${isReversed ? rankMeta.reversed : rankMeta.upright} — ${suitMeta.domain}`,
  };
}
