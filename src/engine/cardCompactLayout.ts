import { isTarotDeck, type DeckType, type PlayingCard } from './decks';

/**
 * Container inline-size threshold (in CSS px) at or below which programmatic
 * number cards switch from their multi-pip field to a compact single-emblem
 * layout so pips never collide or clip on small table stacks (Stock, Discard,
 * 9-Card Golf grids, compact trick piles).
 */
export const COMPACT_PIP_MAX_WIDTH_PX = 108;

/**
 * Micro-card threshold (in CSS px) at or below which ALL non-Tarot playing
 * cards (numbers, courts, aces, jokers) switch to a single upright centered
 * rank stacked neatly over a crisp suit pip in high-contrast ink on cream stock
 * (e.g., 32px–44px opponent mini-tableau grids in 9-Card Golf).
 */
export const MICRO_CARD_MAX_WIDTH_PX = 48;

/** Alias kept for compatibility with existing callers/tests. */
export const MICRO_PIP_MAX_WIDTH_PX = MICRO_CARD_MAX_WIDTH_PX;

export type CardPipRenderMode = 'full' | 'compact' | 'micro';

type CompactCandidateCard = Pick<PlayingCard, 'deckType' | 'numericValue' | 'isJoker'>;

/**
 * Returns true when a card uses a programmatic pip grid (2–10 on French/Euchre
 * decks, 2–9 on Spanish/Tarija Baraja decks) rather than a full-plate
 * illustration (Aces, Courts, Jokers, Tarot/Thoth/Venetia).
 */
export function isProgrammaticNumberCard(card: CompactCandidateCard): boolean {
  if (card.isJoker) return false;
  if (isTarotDeck(card.deckType)) return false;

  const isBaraja = card.deckType === 'spanish' || card.deckType === 'tarija';
  const maxNumberRank = isBaraja ? 9 : 10;
  return card.numericValue >= 2 && card.numericValue <= maxNumberRank;
}

/**
 * Returns true when a card is eligible for the <=48px upright rank-over-suit
 * micro tier (all playing-card decks, including numbers, courts, aces, jokers;
 * excludes Tarot 78 art plates).
 */
export function isMicroCardEligible(card: Pick<PlayingCard, 'deckType'>): boolean {
  return !isTarotDeck(card.deckType);
}

/**
 * Determines which presentation mode should apply for a card rendered at
 * the given visual width (used both for unit verification and transform-scaled
 * card wrappers whose internal DOM width exceeds their visual width).
 */
export function resolveCardPipRenderMode(
  visualWidthPx: number,
  card: CompactCandidateCard
): CardPipRenderMode {
  if (!Number.isFinite(visualWidthPx) || visualWidthPx <= 0) return 'full';
  if (isMicroCardEligible(card) && visualWidthPx <= MICRO_CARD_MAX_WIDTH_PX) {
    return 'micro';
  }
  if (!isProgrammaticNumberCard(card)) return 'full';
  if (visualWidthPx <= COMPACT_PIP_MAX_WIDTH_PX) return 'compact';
  return 'full';
}

/**
 * Helper for transform-scaled card components (`scale * baseWidth`): returns
 * the explicit `compactPips` prop override needed when visual width drops into
 * the compact or micro tier despite a full-size inner DOM box.
 */
export function resolveScaledCardCompactProp(
  baseWidthPx: number,
  scale: number,
  card: CompactCandidateCard
): CardPipRenderMode | undefined {
  const visualWidth = Math.round(baseWidthPx * scale);
  const mode = resolveCardPipRenderMode(visualWidth, card);
  return mode === 'full' ? undefined : mode;
}

/**
 * Convenience helper for tests and diagnostics verifying whether a given deck
 * uses Baraja 1–9 number cards vs. French 2–10 number cards.
 */
export function getMaxNumberPipRank(deckType: DeckType): number {
  if (isTarotDeck(deckType)) return 0;
  return deckType === 'spanish' || deckType === 'tarija' ? 9 : 10;
}
