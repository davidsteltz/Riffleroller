export type DeckType = 'standard' | 'spanish' | 'tarot' | 'euchre';

export type CardColorTone = 'dark' | 'red' | 'gold' | 'emerald' | 'indigo' | 'crimson';

export interface PlayingCard {
  id: string;
  deckType: DeckType;
  name: string;
  shortRank: string;
  suit: string;
  suitSymbol: string;
  colorTone: CardColorTone;
  numericValue: number;
  isMajorArcana?: boolean;
  arcanaNumeral?: string;
  uprightMeaning?: string;
  reversedMeaning?: string;
  reversed?: boolean;
  isJoker?: boolean;
  jokerIndex?: number;
  jokerVariant?: 'grand' | 'harlequin';
}

export const MAX_JOKERS = 12;
export type CardReturnPosition = 'top' | 'middle' | 'bottom';

const ROMAN_JOKERS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

export function createJokerCard(deckType: DeckType, index: number): PlayingCard {
  const safeIdx = Math.max(1, Math.min(MAX_JOKERS, Math.trunc(index)));
  const variant: 'grand' | 'harlequin' = safeIdx % 2 === 1 ? 'grand' : 'harlequin';
  const numeral = ROMAN_JOKERS[safeIdx - 1] ?? String(safeIdx);
  return {
    id: `joker-${deckType}-${safeIdx}`,
    deckType,
    name: `${variant === 'grand' ? 'Grand Joker' : 'Harlequin Joker'} ${numeral}`,
    shortRank: 'JKR',
    suit: variant === 'grand' ? 'Grand' : 'Harlequin',
    suitSymbol: variant === 'grand' ? '✦' : '☽',
    colorTone: variant === 'grand' ? 'crimson' : 'indigo',
    numericValue: 0,
    isJoker: true,
    jokerIndex: safeIdx,
    jokerVariant: variant,
  };
}

export function countJokers(cards: PlayingCard[]): number {
  let count = 0;
  for (const card of cards) {
    if (card.isJoker) count++;
  }
  return count;
}

/**
 * Inserts cards back into the deck at the exact requested position ('top', 'middle', or 'bottom').
 */
export function insertCardsIntoDeck(
  deck: PlayingCard[],
  cardsToReturn: PlayingCard[],
  position: CardReturnPosition
): PlayingCard[] {
  if (cardsToReturn.length === 0) return [...deck];
  if (position === 'top') {
    return [...cardsToReturn, ...deck];
  }
  if (position === 'middle') {
    const mid = Math.floor(deck.length / 2);
    return [...deck.slice(0, mid), ...cardsToReturn, ...deck.slice(mid)];
  }
  return [...deck, ...cardsToReturn];
}

/**
 * Adjusts total Jokers in the active deck + canonicalDeck (+ drawn if removing) to match targetCount (0..MAX_JOKERS).
 * Preserves exact card conservation invariant: nextDeck.length + nextDrawn.length === nextCanonical.length.
 */
export function syncJokerCount<T extends { card: PlayingCard }>(
  deck: PlayingCard[],
  drawn: T[],
  canonicalDeck: PlayingCard[],
  targetCount: number,
  deckType: DeckType,
  rng: () => number = Math.random
): {
  nextDeck: PlayingCard[];
  nextDrawn: T[];
  nextCanonical: PlayingCard[];
  delta: number;
} {
  const clamped = Math.max(0, Math.min(MAX_JOKERS, Math.trunc(targetCount)));
  const currentCount = countJokers(canonicalDeck);
  const delta = clamped - currentCount;

  if (delta === 0) {
    return { nextDeck: deck, nextDrawn: drawn, nextCanonical: canonicalDeck, delta: 0 };
  }

  if (delta > 0) {
    const nextDeck = [...deck];
    const nextCanonical = [...canonicalDeck];
    for (let i = 1; i <= delta; i++) {
      const joker = createJokerCard(deckType, currentCount + i);
      const insertAt = nextDeck.length === 0 ? 0 : Math.floor(rng() * (nextDeck.length + 1));
      nextDeck.splice(insertAt, 0, joker);
      nextCanonical.push(joker);
    }
    return { nextDeck, nextDrawn: drawn, nextCanonical, delta };
  }

  // Removing highest-indexed Jokers first (prefers removing from undealt deck before drawn spread)
  let toRemove = Math.abs(delta);
  const nextDeck = [...deck];
  const nextDrawn = [...drawn];
  const removedIds = new Set<string>();

  const deckJokers = nextDeck
    .filter((c) => c.isJoker)
    .sort((a, b) => (b.jokerIndex ?? 0) - (a.jokerIndex ?? 0));

  for (const joker of deckJokers) {
    if (toRemove === 0) break;
    const idx = nextDeck.findIndex((c) => c.id === joker.id);
    if (idx !== -1) {
      nextDeck.splice(idx, 1);
      removedIds.add(joker.id);
      toRemove--;
    }
  }

  if (toRemove > 0) {
    const drawnJokers = nextDrawn
      .filter((d) => d.card.isJoker)
      .sort((a, b) => (b.card.jokerIndex ?? 0) - (a.card.jokerIndex ?? 0));
    for (const item of drawnJokers) {
      if (toRemove === 0) break;
      const idx = nextDrawn.findIndex((d) => d.card.id === item.card.id);
      if (idx !== -1) {
        nextDrawn.splice(idx, 1);
        removedIds.add(item.card.id);
        toRemove--;
      }
    }
  }

  const nextCanonical = canonicalDeck.filter((c) => !removedIds.has(c.id));
  return { nextDeck, nextDrawn, nextCanonical, delta };
}

export interface DeckDefinition {
  id: DeckType;
  label: string;
  cardCount: number;
  subtitle: string;
  backStyle: 'filigree' | 'tarot' | 'spanish' | 'euchre';
  supportsReversal: boolean;
}

export const DECK_DEFINITIONS: DeckDefinition[] = [
  {
    id: 'standard',
    label: 'Standard 52',
    cardCount: 52,
    subtitle: 'French suits · A through K',
    backStyle: 'filigree',
    supportsReversal: false,
  },
  {
    id: 'spanish',
    label: 'Spanish 48',
    cardCount: 48,
    subtitle: 'Baraja Española · Oros, Copas, Espadas, Bastos',
    backStyle: 'spanish',
    supportsReversal: false,
  },
  {
    id: 'tarot',
    label: 'Tarot 78',
    cardCount: 78,
    subtitle: '22 Major Arcana & 56 Minor Arcana',
    backStyle: 'tarot',
    supportsReversal: true,
  },
  {
    id: 'euchre',
    label: 'Euchre 24',
    cardCount: 24,
    subtitle: 'Short trick-taking deck · 9 through A',
    backStyle: 'euchre',
    supportsReversal: false,
  },
];

const STANDARD_SUITS: Array<{ name: string; symbol: string; tone: CardColorTone }> = [
  { name: 'Spades', symbol: '♠', tone: 'dark' },
  { name: 'Hearts', symbol: '♥', tone: 'red' },
  { name: 'Clubs', symbol: '♣', tone: 'dark' },
  { name: 'Diamonds', symbol: '♦', tone: 'red' },
];

const STANDARD_RANKS: Array<{ short: string; label: string; value: number }> = [
  { short: 'A', label: 'Ace', value: 1 },
  { short: '2', label: 'Two', value: 2 },
  { short: '3', label: 'Three', value: 3 },
  { short: '4', label: 'Four', value: 4 },
  { short: '5', label: 'Five', value: 5 },
  { short: '6', label: 'Six', value: 6 },
  { short: '7', label: 'Seven', value: 7 },
  { short: '8', label: 'Eight', value: 8 },
  { short: '9', label: 'Nine', value: 9 },
  { short: '10', label: 'Ten', value: 10 },
  { short: 'J', label: 'Jack', value: 11 },
  { short: 'Q', label: 'Queen', value: 12 },
  { short: 'K', label: 'King', value: 13 },
];

const SPANISH_SUITS: Array<{ name: string; symbol: string; tone: CardColorTone }> = [
  { name: 'Oros', symbol: '☀', tone: 'gold' },
  { name: 'Copas', symbol: '🍷', tone: 'crimson' },
  { name: 'Espadas', symbol: '⚔', tone: 'indigo' },
  { name: 'Bastos', symbol: '🌿', tone: 'emerald' },
];

const SPANISH_RANKS: Array<{ short: string; label: string; value: number }> = [
  { short: '1', label: 'As', value: 1 },
  { short: '2', label: 'Dos', value: 2 },
  { short: '3', label: 'Tres', value: 3 },
  { short: '4', label: 'Cuatro', value: 4 },
  { short: '5', label: 'Cinco', value: 5 },
  { short: '6', label: 'Seis', value: 6 },
  { short: '7', label: 'Siete', value: 7 },
  { short: '8', label: 'Ocho', value: 8 },
  { short: '9', label: 'Nueve', value: 9 },
  { short: '10', label: 'Sota', value: 10 },
  { short: '11', label: 'Caballo', value: 11 },
  { short: '12', label: 'Rey', value: 12 },
];

const MAJOR_ARCANA: Array<{
  numeral: string;
  name: string;
  upright: string;
  reversed: string;
}> = [
  { numeral: '0', name: 'The Fool', upright: 'Beginnings, leap of faith, openness', reversed: 'Hesitation, recklessness, holding back' },
  { numeral: 'I', name: 'The Magician', upright: 'Resourcefulness, focus, manifestation', reversed: 'Scattered energy, untapped talent' },
  { numeral: 'II', name: 'The High Priestess', upright: 'Intuition, quiet knowledge, mystery', reversed: 'Secrets surfaced, ignoring inner voice' },
  { numeral: 'III', name: 'The Empress', upright: 'Abundance, craft, nurturing growth', reversed: 'Creative block, overextension' },
  { numeral: 'IV', name: 'The Emperor', upright: 'Structure, authority, steady foundation', reversed: 'Rigidity, control friction' },
  { numeral: 'V', name: 'The Hierophant', upright: 'Tradition, mentorship, shared wisdom', reversed: 'Unconventional path, questioning rules' },
  { numeral: 'VI', name: 'The Lovers', upright: 'Alignment, conscious choice, harmony', reversed: 'Misalignment, delayed decision' },
  { numeral: 'VII', name: 'The Chariot', upright: 'Momentum, resolve, steered direction', reversed: 'Loss of traction, competing pulls' },
  { numeral: 'VIII', name: 'Strength', upright: 'Calm courage, patience, inner steadiness', reversed: 'Self-doubt, fatigue, raw impulse' },
  { numeral: 'IX', name: 'The Hermit', upright: 'Reflection, solitude, careful inquiry', reversed: 'Isolation, resisting quiet counsel' },
  { numeral: 'X', name: 'Wheel of Fortune', upright: 'Turning cycle, chance, timely shift', reversed: 'Resistance to change, uneven streak' },
  { numeral: 'XI', name: 'Justice', upright: 'Clarity, fairness, honest reckoning', reversed: 'Imbalance, avoiding accountability' },
  { numeral: 'XII', name: 'The Hanged Man', upright: 'Pause, fresh perspective, surrender', reversed: 'Stalling, clinging to old framing' },
  { numeral: 'XIII', name: 'Death', upright: 'Clean transition, closing a chapter', reversed: 'Lingering attachment, slow release' },
  { numeral: 'XIV', name: 'Temperance', upright: 'Measure, alchemy, patient blending', reversed: 'Excess, haste, out of sync' },
  { numeral: 'XV', name: 'The Devil', upright: 'Temptation, tether, shadow awareness', reversed: 'Detachment, breaking a habit' },
  { numeral: 'XVI', name: 'The Tower', upright: 'Sudden clarity, structural shake-up', reversed: 'Averted upheaval, gradual rebuild' },
  { numeral: 'XVII', name: 'The Star', upright: 'Renewal, quiet hope, clear bearings', reversed: 'Dimmed confidence, needing rest' },
  { numeral: 'XVIII', name: 'The Moon', upright: 'Subtext, dreams, navigating mist', reversed: 'Clearing fog, lifting illusions' },
  { numeral: 'XIX', name: 'The Sun', upright: 'Warmth, vitality, unmistakable joy', reversed: 'Modest win, temporary cloud' },
  { numeral: 'XX', name: 'Judgement', upright: 'Awakening, calling, decisive renewal', reversed: 'Second-guessing, harsh self-critique' },
  { numeral: 'XXI', name: 'The World', upright: 'Completion, integration, full circle', reversed: 'Loose ends, final stretch ahead' },
];

const TAROT_MINOR_SUITS: Array<{ name: string; symbol: string; tone: CardColorTone }> = [
  { name: 'Wands', symbol: '✦', tone: 'gold' },
  { name: 'Cups', symbol: '☽', tone: 'indigo' },
  { name: 'Swords', symbol: '⚔', tone: 'dark' },
  { name: 'Pentacles', symbol: '❖', tone: 'emerald' },
];

const TAROT_MINOR_RANKS: Array<{ short: string; label: string; value: number }> = [
  { short: 'A', label: 'Ace', value: 1 },
  { short: '2', label: 'Two', value: 2 },
  { short: '3', label: 'Three', value: 3 },
  { short: '4', label: 'Four', value: 4 },
  { short: '5', label: 'Five', value: 5 },
  { short: '6', label: 'Six', value: 6 },
  { short: '7', label: 'Seven', value: 7 },
  { short: '8', label: 'Eight', value: 8 },
  { short: '9', label: 'Nine', value: 9 },
  { short: '10', label: 'Ten', value: 10 },
  { short: 'P', label: 'Page', value: 11 },
  { short: 'Kn', label: 'Knight', value: 12 },
  { short: 'Q', label: 'Queen', value: 13 },
  { short: 'K', label: 'King', value: 14 },
];

export function createDeck(deckType: DeckType, jokerCount = 0): PlayingCard[] {
  const withJokers = (base: PlayingCard[]): PlayingCard[] => {
    const clamped = Math.max(0, Math.min(MAX_JOKERS, Math.trunc(jokerCount)));
    if (clamped === 0) return base;
    const extras: PlayingCard[] = [];
    for (let i = 1; i <= clamped; i++) {
      extras.push(createJokerCard(deckType, i));
    }
    return [...base, ...extras];
  };
  if (deckType === 'standard') {
    const cards: PlayingCard[] = [];
    for (const suit of STANDARD_SUITS) {
      for (const rank of STANDARD_RANKS) {
        cards.push({
          id: `std-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'standard',
          name: `${rank.label} of ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: suit.tone,
          numericValue: rank.value,
        });
      }
    }
    return withJokers(cards);
  }

  if (deckType === 'spanish') {
    const cards: PlayingCard[] = [];
    for (const suit of SPANISH_SUITS) {
      for (const rank of SPANISH_RANKS) {
        cards.push({
          id: `esp-${suit.name.toLowerCase()}-${rank.value}`,
          deckType: 'spanish',
          name: `${rank.label} de ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: suit.tone,
          numericValue: rank.value,
        });
      }
    }
    return withJokers(cards);
  }

  if (deckType === 'euchre') {
    const euchreRanks = STANDARD_RANKS.filter((r) => r.value === 1 || r.value >= 9);
    const cards: PlayingCard[] = [];
    for (const suit of STANDARD_SUITS) {
      for (const rank of euchreRanks) {
        cards.push({
          id: `euc-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'euchre',
          name: `${rank.label} of ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: suit.tone,
          numericValue: rank.value,
        });
      }
    }
    return withJokers(cards);
  }

  // Tarot 78: 22 Major Arcana + 56 Minor Arcana
  const cards: PlayingCard[] = [];
  MAJOR_ARCANA.forEach((arc, index) => {
    cards.push({
      id: `tarot-major-${index}`,
      deckType: 'tarot',
      name: arc.name,
      shortRank: arc.numeral,
      suit: 'Major Arcana',
      suitSymbol: '✧',
      colorTone: 'gold',
      numericValue: index,
      isMajorArcana: true,
      arcanaNumeral: arc.numeral,
      uprightMeaning: arc.upright,
      reversedMeaning: arc.reversed,
      reversed: false,
    });
  });

  for (const suit of TAROT_MINOR_SUITS) {
    for (const rank of TAROT_MINOR_RANKS) {
      cards.push({
        id: `tarot-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
        deckType: 'tarot',
        name: `${rank.label} of ${suit.name}`,
        shortRank: rank.short,
        suit: suit.name,
        suitSymbol: suit.symbol,
        colorTone: suit.tone,
        numericValue: rank.value,
        isMajorArcana: false,
        reversed: false,
      });
    }
  }

  return withJokers(cards);
}

export function getDeckDefinition(deckType: DeckType): DeckDefinition {
  return DECK_DEFINITIONS.find((d) => d.id === deckType) ?? DECK_DEFINITIONS[0];
}
