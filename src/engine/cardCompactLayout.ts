import { isTarotDeck, type DeckType, type PlayingCard } from './decks';

/**
 * Container inline-size threshold (in CSS px) at or below which programmatic
 * number cards switch from their multi-pip field to a compact single-emblem
 * layout so pips never collide or clip on small table stacks (Stock, Discard,
 * 9-Card Golf grids, compact trick piles).
 */
export const COMPACT_PIP_MAX_WIDTH_PX = 108;

/**
 * Ultra-compact threshold (in CSS px) at or below which even the single
 * centered suit emblem is hidden, relying solely on the crisp corner indices
 * (e.g., 24px–48px opponent mini-tableau cards).
 */
export const MICRO_PIP_MAX_WIDTH_PX = 56;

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
 * Determines which pip presentation mode should apply for a card rendered at
 * the given visual width (used both for unit verification and transform-scaled
 * card wrappers whose internal DOM width exceeds their visual width).
 */
export function resolveCardPipRenderMode(
  visualWidthPx: number,
  card: CompactCandidateCard
): CardPipRenderMode {
  if (!isProgrammaticNumberCard(card)) return 'full';
  if (!Number.isFinite(visualWidthPx) || visualWidthPx <= 0) return 'full';
  if (visualWidthPx <= MICRO_PIP_MAX_WIDTH_PX) return 'micro';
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
