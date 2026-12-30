import {
  createDeck,
  getDeckDefinition,
  isTarotDeck,
  type DeckType,
  type PlayingCard,
} from './decks';
import type { CardBackConfig } from './cardBacks';

export type FolioGroup = 'back' | 'trumps' | 'aces' | 'courts' | 'jokers' | 'pips';

export interface FolioItem {
  id: string;
  kind: 'back' | 'card';
  card?: PlayingCard;
  title: string;
  subtitle: string;
  group: FolioGroup;
  groupLabel: string;
}

export interface FolioGroupChip {
  id: FolioGroup;
  label: string;
  startIndex: number;
  count: number;
}

const SUIT_ORDER: Record<string, number> = {
  // French / Euchre
  Spades: 0,
  Hearts: 1,
  Diamonds: 2,
  Clubs: 3,
  // Baraja 48
  Oros: 0,
  Copas: 1,
  Espadas: 2,
  Bastos: 3,
  // Tarot 78
  Wands: 0,
  Cups: 1,
  Swords: 2,
  Pentacles: 3,
  Disks: 3,
};

function getSuitOrder(suit: string): number {
  return SUIT_ORDER[suit] ?? 99;
}

/**
 * Returns the number of bespoke finished Jokers to include in Folio View for a deck.
 */
export function getFolioJokerCount(_deckType: DeckType): number {
  return 2;
}

/**
 * Builds the canonical ordered Folio stack for the public Deck Inspector:
 * - Standard 52 / Baraja 48 / Euchre 24: Card Back → Aces → Courts → Jokers → Pips
 * - Tarot 78: Card Back → Major Arcana (Trumps) → Aces → Courts → Jokers → Pips
 */
export function buildCanonicalFolioItems(
  deckType: DeckType,
  backConfig: CardBackConfig
): FolioItem[] {
  const deckDef = getDeckDefinition(deckType);
  const items: FolioItem[] = [];

  // 1. Card Back Specimen
  items.push({
    id: `folio-back-${deckType}-${backConfig.id}`,
    kind: 'back',
    title: backConfig.label,
    subtitle: `${backConfig.tier ?? 'Card Back'} · ${deckDef.fullLabel}`,
    group: 'back',
    groupLabel: 'Back',
  });

  const jokerCount = getFolioJokerCount(deckType);
  const fullDeck = createDeck(deckType, jokerCount);

  if (isTarotDeck(deckType)) {
    // Major Arcana / Trumps (0 to XXI)
    const majors = fullDeck
      .filter((c) => c.isMajorArcana)
      .sort((a, b) => a.numericValue - b.numericValue);
    for (const card of majors) {
      items.push({
        id: card.id,
        kind: 'card',
        card,
        title: card.name,
        subtitle: `Major Arcana ${card.arcanaNumeral ?? card.shortRank} · Trumps`,
        group: 'trumps',
        groupLabel: 'Major Arcana',
      });
    }

    // Minor Arcana Aces
    const aces = fullDeck
      .filter((c) => !c.isMajorArcana && !c.isJoker && c.shortRank === 'A')
      .sort((a, b) => getSuitOrder(a.suit) - getSuitOrder(b.suit));
    for (const card of aces) {
      items.push({
        id: card.id,
        kind: 'card',
        card,
        title: card.name,
        subtitle: `Minor Arcana · ${card.suit}`,
        group: 'aces',
        groupLabel: 'Aces',
      });
    }

    // Minor Arcana Courts (highest rank first: King/Knight=14, Queen=13, Knight/Prince=12, Page/Princess=11)
    const courts = fullDeck
      .filter((c) => !c.isMajorArcana && !c.isJoker && c.numericValue >= 11)
      .sort((a, b) => {
        if (b.numericValue !== a.numericValue) return b.numericValue - a.numericValue;
        return getSuitOrder(a.suit) - getSuitOrder(b.suit);
      });
    for (const card of courts) {
      items.push({
        id: card.id,
        kind: 'card',
        card,
        title: card.name,
        subtitle: `Minor Arcana Court · ${card.suit}`,
        group: 'courts',
        groupLabel: 'Courts',
      });
    }

    // Jokers
    const jokers = fullDeck
      .filter((c) => c.isJoker)
      .sort((a, b) => (a.jokerIndex ?? 0) - (b.jokerIndex ?? 0));
    for (const card of jokers) {
      items.push({
        id: card.id,
        kind: 'card',
        card,
        title: card.name,
        subtitle: `${deckDef.label} · Parlor Joker`,
        group: 'jokers',
        groupLabel: 'Jokers',
      });
    }

    // Minor Arcana Pips (2 through 10 in canonical suit order)
    const pips = fullDeck
      .filter((c) => !c.isMajorArcana && !c.isJoker && c.numericValue >= 2 && c.numericValue <= 10)
      .sort((a, b) => {
        const suitDiff = getSuitOrder(a.suit) - getSuitOrder(b.suit);
        if (suitDiff !== 0) return suitDiff;
        return a.numericValue - b.numericValue;
      });
    for (const card of pips) {
      items.push({
        id: card.id,
        kind: 'card',
        card,
        title: card.name,
        subtitle: card.esotericTitle
          ? `${card.esotericTitle} · ${card.suit}`
          : `Minor Arcana Pip · ${card.suit}`,
        group: 'pips',
        groupLabel: 'Pips',
      });
    }
  } else {
    // Standard 52, Baraja 48, Euchre 24
    const isBaraja = deckType === 'spanish' || deckType === 'tarija' || deckType === 'mizan';
    const courtCutoff = isBaraja ? 10 : 11;

    // Aces
    const aces = fullDeck
      .filter((c) => !c.isJoker && c.numericValue === 1)
      .sort((a, b) => getSuitOrder(a.suit) - getSuitOrder(b.suit));
    for (const card of aces) {
      items.push({
        id: card.id,
        kind: 'card',
        card,
        title: card.name,
        subtitle: `${deckDef.label} · Ace Plate`,
        group: 'aces',
        groupLabel: 'Aces',
      });
    }

    // Courts (Kings/Reyes → Queens/Caballos → Jacks/Sotas in canonical suit order)
    const courts = fullDeck
      .filter((c) => !c.isJoker && c.numericValue >= courtCutoff)
      .sort((a, b) => {
        if (b.numericValue !== a.numericValue) return b.numericValue - a.numericValue;
        return getSuitOrder(a.suit) - getSuitOrder(b.suit);
      });
    for (const card of courts) {
      items.push({
        id: card.id,
        kind: 'card',
        card,
        title: card.name,
        subtitle: `${deckDef.label} · Court Portrait`,
        group: 'courts',
        groupLabel: 'Courts',
      });
    }

    // Jokers (omitted if 0, e.g., Chapaco)
    const jokers = fullDeck
      .filter((c) => c.isJoker)
      .sort((a, b) => (a.jokerIndex ?? 0) - (b.jokerIndex ?? 0));
    for (const card of jokers) {
      items.push({
        id: card.id,
        kind: 'card',
        card,
        title: card.name,
        subtitle: `${deckDef.label} · Parlor Joker`,
        group: 'jokers',
        groupLabel: 'Jokers',
      });
    }

    // Pips (ascending by canonical suit then rank)
    const pips = fullDeck
      .filter((c) => !c.isJoker && c.numericValue >= 2 && c.numericValue < courtCutoff)
      .sort((a, b) => {
        const suitDiff = getSuitOrder(a.suit) - getSuitOrder(b.suit);
        if (suitDiff !== 0) return suitDiff;
        return a.numericValue - b.numericValue;
      });
    for (const card of pips) {
      items.push({
        id: card.id,
        kind: 'card',
        card,
        title: card.name,
        subtitle: `${deckDef.label} · ${card.suit}`,
        group: 'pips',
        groupLabel: 'Pips',
      });
    }
  }

  return items;
}

/**
 * Extracts ordered jump chips from a canonical Folio stack.
 */
export function getFolioGroupChips(items: FolioItem[]): FolioGroupChip[] {
  const chips: FolioGroupChip[] = [];
  items.forEach((item, index) => {
    const existing = chips.find((c) => c.id === item.group);
    if (existing) {
      existing.count += 1;
    } else {
      chips.push({
        id: item.group,
        label: item.groupLabel,
        startIndex: index,
        count: 1,
      });
    }
  });
  return chips;
}

/**
 * Formats a clean, plain-language screen-reader announcement (strictly free of Unicode Braille).
 */
export function formatFolioAnnouncement(
  index: number,
  items: FolioItem[],
  options?: { flipped?: boolean; rotated180?: boolean; backLabel?: string }
): string {
  const item = items[index];
  if (!item) return '';
  const parts = [`Plate ${index + 1} of ${items.length}: ${item.title}`];
  if (options?.flipped && item.kind === 'card') {
    parts.push(
      options.backLabel
        ? `showing paired ${options.backLabel} card back`
        : 'showing paired card back'
    );
  }
  if (options?.rotated180) {
    parts.push('rotated 180 degrees');
  }
  return `${parts.join(', ')}.`;
}
