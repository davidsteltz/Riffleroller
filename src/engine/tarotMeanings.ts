import type { PlayingCard } from './decks';

const MINOR_SUIT_THEMES: Record<string, { element: string; domain: string }> = {
  Wands: { element: 'Fire', domain: 'drive, craft, and momentum' },
  Cups: { element: 'Water', domain: 'emotion, connection, and intuition' },
  Swords: { element: 'Air', domain: 'thought, candor, and decisive choices' },
  Pentacles: { element: 'Earth', domain: 'stewardship, work, and material footing' },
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
  if (card.deckType !== 'tarot') return null;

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
  const rankMeta = MINOR_RANK_MEANINGS[card.numericValue];
  if (!suitMeta || !rankMeta) return null;

  return {
    orientation: isReversed ? 'Reversed' : 'Upright',
    tag: `${card.suit} · ${suitMeta.element}`,
    meaning: `${isReversed ? rankMeta.reversed : rankMeta.upright} — ${suitMeta.domain}`,
  };
}
