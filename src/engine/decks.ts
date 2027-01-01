import type { TableThemeId } from './tableThemes';

export type DeckType = 'standard' | 'adirondack' | 'thousand-islands' | 'tarija' | 'la-tigra' | 'mizan' | 'edo' | 'venetia' | 'providence' | 'cimarron' | 'masorah' | 'observatory-52' | 'grimm' | 'wonderland' | 'encore' | 'wilder' | 'ben-day' | 'quiet-hours' | 'audubon' | 'amenhotep' | 'urnes' | 'sweetgrass' | 'harvey' | 'hesse' | 'north-country' | 'spanish' | 'tarot' | 'thoth' | 'euchre';

export const IN_DEVELOPMENT_DECK_IDS: ReadonlySet<DeckType> = new Set<DeckType>([
  'la-tigra',
  'edo',
  'masorah',
  'observatory-52',
  'grimm',
  'encore',
  'wilder',
  'quiet-hours',
  'audubon',
  'amenhotep',
  'urnes',
  'sweetgrass',
  'harvey',
  'hesse',
  'north-country',
]);

export const STAGE_I_DECK_IDS: ReadonlySet<DeckType> = new Set<DeckType>(['hesse', 'north-country']);

export function isStageIDeck(deckType: DeckType): boolean {
  return STAGE_I_DECK_IDS.has(deckType);
}

export function isInDevelopmentDeck(deckType: DeckType): boolean {
  return IN_DEVELOPMENT_DECK_IDS.has(deckType);
}

export function resolvePublicDeckType(deckType: DeckType): DeckType {
  return isInDevelopmentDeck(deckType) ? 'standard' : deckType;
}

export function isTarotDeck(deckType: DeckType): boolean {
  return (
    deckType === 'tarot' ||
    deckType === 'thoth' ||
    deckType === 'venetia' ||
    deckType === 'ben-day'
  );
}

export function isBarajaDeck(deckType: DeckType): boolean {
  return deckType === 'spanish' || deckType === 'tarija' || deckType === 'mizan';
}

export function isEuchreDeck(deckType: DeckType): boolean {
  return deckType === 'euchre' || deckType === 'adirondack' || deckType === 'providence' || deckType === 'north-country';
}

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
  esotericTitle?: string;
  esotericGlyphId?: string;
  uprightMeaning?: string;
  reversedMeaning?: string;
  reversed?: boolean;
  isJoker?: boolean;
  jokerIndex?: number;
  jokerVariant?: 'grand' | 'harlequin';
}

export const MAX_JOKERS = 12;
export type CardReturnPosition = 'top' | 'middle' | 'bottom';

/**
 * Returns the authentic maximum number of Jokers selectable for a deck on the tabletop.
 * Every edition ships with 2 bespoke Jokers (Grand + Harlequin), keeping deck totals grounded
 * (e.g. Standard 52 → max 54, Baraja 48 → max 50, Euchre 24 → max 26, Tarot 78 → max 80).
 */
export function getMaxJokersForDeck(_deckType: DeckType): number {
  return 2;
}

const ROMAN_JOKERS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

export function createJokerCard(deckType: DeckType, index: number): PlayingCard {
  const safeIdx = Math.max(1, Math.min(MAX_JOKERS, Math.trunc(index)));
  const variant: 'grand' | 'harlequin' = safeIdx % 2 === 1 ? 'grand' : 'harlequin';
  const numeral = ROMAN_JOKERS[safeIdx - 1] ?? String(safeIdx);
  const isRiverRat = deckType === 'thousand-islands';
  const name = isRiverRat
    ? variant === 'grand'
      ? 'The River Skiff'
      : 'The Channel Light'
    : `${variant === 'grand' ? 'Grand Joker' : 'Harlequin Joker'} ${numeral}`;
  const suit = isRiverRat
    ? variant === 'grand'
      ? 'Skiff'
      : 'Light'
    : variant === 'grand'
    ? 'Grand'
    : 'Harlequin';
  return {
    id: `joker-${deckType}-${safeIdx}`,
    deckType,
    name,
    shortRank: 'JKR',
    suit,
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

export type DeckEditionTier = 'House Edition' | 'Signature Edition';

export interface DeckDefinition {
  id: DeckType;
  /** ASCII URL / catalog slug (e.g. 'lyon', 'korin', 'david', 'river-rat') */
  slug: string;
  /** Primary persona display name (e.g. 'Lyon', 'Kōrin', 'דוד', 'Barkeater') */
  label: string;
  /** Origin / artistic tradition label (e.g. 'French', 'Edo', 'Masorah', 'La Tigra') */
  originName: string;
  /** Format / card-count family (e.g. 'Standard 52', 'Baraja 48', 'Euchre 24', 'Tarot 78') */
  formatSubtitle: string;
  /** Secondary context line pairing origin and deck format (includes 'David' for Hebrew דוד) */
  contextSubtitle: string;
  /** Canonical combined label (e.g. 'Catracho · La Tigra, Baraja 48', with Unicode RLI/PDI isolation for דוד) */
  fullLabel: string;
  /** Plain-English accessible label for screen readers & ARIA attributes */
  ariaLabel: string;
  /** Optional native script display label (e.g. 'ميزان' for Mīzān) */
  nativeLabel?: string;
  /** Optional ASCII transliteration for search metadata & discoverability (e.g. 'David', 'Korin', 'Mizan') */
  transliteration?: string;
  /** Optional BCP-47 script tag ('he' for דוד, 'ar' for ميزان) */
  lang?: string;
  /** Optional explicit text direction ('rtl' for Hebrew/Arabic) */
  dir?: 'rtl' | 'ltr';
  /** Edition tier classification */
  editionTier: DeckEditionTier;
  cardCount: number;
  subtitle: string;
  backStyle: 'filigree' | 'adirondack' | 'thousand-islands' | 'tarija' | 'la-tigra' | 'mizan' | 'edo' | 'venetia' | 'providence' | 'cimarron' | 'masorah' | 'observatory-52' | 'grimm' | 'wonderland' | 'encore' | 'wilder' | 'ben-day' | 'quiet-hours' | 'audubon' | 'amenhotep' | 'urnes' | 'sweetgrass' | 'harvey' | 'hesse' | 'north-country' | 'tarot' | 'thoth' | 'spanish' | 'euchre';
  supportsReversal: boolean;
  /** Recommended Table Surface ID for this deck; falls back to global parlor default when omitted. */
  defaultSurfaceId?: TableThemeId;
  /** Optional tuck-box artwork URL for Gallery presentation (e.g. Box_Art.jpg). */
  boxArtUrl?: string;
}

export const DECK_DEFINITIONS: DeckDefinition[] = [
  // --- Standard 52 (House Edition first, then Signature Editions) ---
  {
    id: 'standard',
    slug: 'lyon',
    label: 'Lyon',
    originName: 'French',
    formatSubtitle: 'Standard 52',
    contextSubtitle: 'French · Standard 52',
    fullLabel: 'Lyon · French, Standard 52',
    ariaLabel: 'Lyon — French, Standard 52',
    editionTier: 'House Edition',
    cardCount: 52,
    subtitle: 'Parlor woodcut suits · A through K',
    backStyle: 'filigree',
    supportsReversal: false,
  },
  {
    id: 'wonderland',
    slug: 'carroll',
    label: 'Carroll',
    originName: 'Wonderland',
    formatSubtitle: 'Standard 52',
    contextSubtitle: 'Wonderland · Standard 52',
    fullLabel: 'Carroll · Wonderland, Standard 52',
    ariaLabel: 'Carroll — Wonderland, Standard 52',
    editionTier: 'Signature Edition',
    cardCount: 52,
    subtitle: 'Victorian pen-and-ink wood engraving, topiary hedges & pocket-watch seal',
    backStyle: 'wonderland',
    supportsReversal: false,
    defaultSurfaceId: 'emerald',
  },
  {
    id: 'edo',
    slug: 'korin',
    label: 'Kōrin',
    transliteration: 'Korin',
    originName: 'Edo',
    formatSubtitle: 'Standard 52',
    contextSubtitle: 'Edo · Standard 52',
    fullLabel: 'Kōrin · Edo, Standard 52',
    ariaLabel: 'Kōrin — Edo, Standard 52',
    editionTier: 'Signature Edition',
    cardCount: 52,
    subtitle: 'Silk-Road by midnight lacquer · Maki-e & raden',
    backStyle: 'edo',
    supportsReversal: false,
  },
  {
    id: 'cimarron',
    slug: 'cimarron',
    label: 'Cimarron',
    originName: 'Cimarron',
    formatSubtitle: 'Standard 52',
    contextSubtitle: 'Cimarron · Standard 52',
    fullLabel: 'Cimarron · Standard 52',
    ariaLabel: 'Cimarron — Standard 52',
    editionTier: 'Signature Edition',
    cardCount: 52,
    subtitle: 'High-desert to alpine kaleidoscope · Risograph & contour',
    backStyle: 'cimarron',
    defaultSurfaceId: 'leather',
    supportsReversal: false,
  },
  {
    id: 'observatory-52',
    slug: 'hale',
    label: 'Hale',
    originName: 'Observatory',
    formatSubtitle: 'Standard 52',
    contextSubtitle: 'Observatory · Standard 52',
    fullLabel: 'Hale · Observatory, Standard 52',
    ariaLabel: 'Hale — Observatory, Standard 52',
    editionTier: 'Signature Edition',
    cardCount: 52,
    subtitle: 'Acid-washed 1960s California Space-Age lithograph & halftone',
    backStyle: 'observatory-52',
    supportsReversal: false,
  },
  {
    id: 'thousand-islands',
    slug: 'river-rat',
    label: 'River Rat',
    originName: 'Thousand Islands',
    formatSubtitle: 'Standard 52',
    contextSubtitle: 'Thousand Islands · Standard 52',
    fullLabel: 'River Rat · Thousand Islands, Standard 52',
    ariaLabel: 'River Rat — Thousand Islands, Standard 52',
    editionTier: 'Signature Edition',
    cardCount: 52,
    subtitle: 'Freshwater river-atlas lithograph · Les Mille-Îles',
    backStyle: 'thousand-islands',
    supportsReversal: false,
    defaultSurfaceId: 'midnight',
  },
  {
    id: 'encore',
    slug: 'dokkaebi',
    label: 'Dokkaebi',
    originName: 'Midnight Encore',
    formatSubtitle: 'Standard 52',
    contextSubtitle: 'Midnight Encore · Standard 52',
    fullLabel: 'Dokkaebi · Midnight Encore, Standard 52',
    ariaLabel: 'Dokkaebi — Midnight Encore, Standard 52',
    editionTier: 'Signature Edition',
    cardCount: 52,
    subtitle: 'Metallic foil-stamped screenprint, Korean giwa eaves, norigae & lotus-star seal',
    backStyle: 'encore',
    supportsReversal: false,
  },
  {
    id: 'wilder',
    slug: 'wilder',
    label: 'Wilder',
    originName: 'Wilder',
    formatSubtitle: 'Standard 52',
    contextSubtitle: 'Wilder · Standard 52',
    fullLabel: 'Wilder · Standard 52',
    ariaLabel: 'Wilder — Standard 52',
    editionTier: 'Signature Edition',
    cardCount: 52,
    subtitle: '180° symmetrical woodland fauna & botanical engraving · Wild Motherhood',
    backStyle: 'wilder',
    supportsReversal: false,
  },
  {
    id: 'quiet-hours',
    slug: 'quiet-hours',
    label: 'Quiet Hours',
    originName: 'Quiet Hours',
    formatSubtitle: 'Standard 52',
    contextSubtitle: 'Quiet Hours · Standard 52',
    fullLabel: 'Quiet Hours · Standard 52',
    ariaLabel: 'Quiet Hours — Standard 52',
    editionTier: 'Signature Edition',
    cardCount: 52,
    subtitle: 'Midnight navy vine scrollwork, tiny starlight & glowing amber lantern blossom',
    backStyle: 'quiet-hours',
    supportsReversal: false,
  },
  {
    id: 'audubon',
    slug: 'audubon',
    label: 'Audubon',
    originName: 'Audubon',
    formatSubtitle: 'Standard 52',
    contextSubtitle: 'Audubon · Standard 52',
    fullLabel: 'Audubon · Standard 52',
    ariaLabel: 'Audubon — Standard 52',
    editionTier: 'Signature Edition',
    cardCount: 52,
    subtitle: 'Hand-tinted copperplate trumpeter swans, magnolia blossoms & marshland fauna',
    backStyle: 'audubon',
    supportsReversal: false,
  },
  {
    id: 'amenhotep',
    slug: 'amenhotep',
    label: 'Amenhotep',
    originName: 'Amenhotep',
    formatSubtitle: 'Standard 52',
    contextSubtitle: 'Amenhotep · Standard 52',
    fullLabel: 'Amenhotep · Standard 52',
    ariaLabel: 'Amenhotep — Standard 52',
    editionTier: 'Signature Edition',
    cardCount: 52,
    subtitle: 'Gilded cloisonné blue lotus, winged lapis scarabs & papyrus-limestone relief',
    backStyle: 'amenhotep',
    supportsReversal: false,
  },
  {
    id: 'urnes',
    slug: 'urnes',
    label: 'Urnes',
    originName: 'Urnes',
    formatSubtitle: 'Standard 52',
    contextSubtitle: 'Urnes · Standard 52',
    fullLabel: 'Urnes · Standard 52',
    ariaLabel: 'Urnes — Standard 52',
    editionTier: 'Signature Edition',
    cardCount: 52,
    subtitle: 'Carved bone stags, stave-church serpents, ravens & riveted iron knotwork',
    backStyle: 'urnes',
    supportsReversal: false,
  },

  // --- Baraja 48 (House Edition first, then Signature Editions) ---
  {
    id: 'spanish',
    slug: 'majo',
    label: 'Majo',
    originName: 'Spanish',
    formatSubtitle: 'Baraja 48',
    contextSubtitle: 'Spanish · Baraja 48',
    fullLabel: 'Majo · Spanish, Baraja 48',
    ariaLabel: 'Majo — Spanish, Baraja 48',
    editionTier: 'House Edition',
    cardCount: 48,
    subtitle: 'Oros, Copas, Espadas, Bastos',
    backStyle: 'spanish',
    supportsReversal: false,
    defaultSurfaceId: 'leather',
  },
  {
    id: 'tarija',
    slug: 'chapaco',
    label: 'Chapaco',
    originName: 'Tarija',
    formatSubtitle: 'Baraja 48',
    contextSubtitle: 'Tarija · Baraja 48',
    fullLabel: 'Chapaco · Tarija, Baraja 48',
    ariaLabel: 'Chapaco — Tarija, Baraja 48',
    editionTier: 'Signature Edition',
    cardCount: 48,
    subtitle: 'Bolivian Andes & Chapaco textile · Oros, Copas, Espadas, Bastos',
    backStyle: 'tarija',
    supportsReversal: false,
    defaultSurfaceId: 'claret',
  },
  {
    id: 'la-tigra',
    slug: 'catracho',
    label: 'Catracho',
    originName: 'La Tigra',
    formatSubtitle: 'Baraja 48',
    contextSubtitle: 'La Tigra · Baraja 48',
    fullLabel: 'Catracho · La Tigra, Baraja 48',
    ariaLabel: 'Catracho — La Tigra, Baraja 48',
    editionTier: 'Signature Edition',
    cardCount: 48,
    subtitle: 'Honduran cloud-forest & hardwood lithograph · El Hatillo',
    backStyle: 'la-tigra',
    supportsReversal: false,
  },
  {
    id: 'mizan',
    slug: 'mizan',
    label: 'Mīzān',
    nativeLabel: 'ميزان',
    transliteration: 'Mizan',
    lang: 'ar',
    dir: 'rtl',
    originName: 'Abbasid Baghdad',
    formatSubtitle: 'Baraja 48',
    contextSubtitle: 'Mīzān · Abbasid Baghdad · Baraja 48',
    fullLabel: 'Mīzān (\u2067ميزان\u2069) · Abbasid Baghdad, Baraja 48',
    ariaLabel: 'Mīzān (Mizan) — Abbasid Baghdad, Baraja 48',
    editionTier: 'Signature Edition',
    cardCount: 48,
    subtitle: 'Abbasid / House of Wisdom · Where chance meets measure',
    backStyle: 'mizan',
    supportsReversal: false,
    defaultSurfaceId: 'midnight',
    boxArtUrl: undefined,
  },

  // --- Euchre 24 (House Edition first, then Signature Editions) ---
  {
    id: 'euchre',
    slug: 'victoria',
    label: 'Victoria',
    originName: 'Victorian',
    formatSubtitle: 'Euchre 24',
    contextSubtitle: 'Victorian · Euchre 24',
    fullLabel: 'Victoria · Victorian, Euchre 24',
    ariaLabel: 'Victoria — Victorian, Euchre 24',
    editionTier: 'House Edition',
    cardCount: 24,
    subtitle: 'Short trick-taking deck · 9 through A',
    backStyle: 'euchre',
    supportsReversal: false,
    defaultSurfaceId: 'claret',
  },
  {
    id: 'adirondack',
    slug: 'barkeater',
    label: 'Barkeater',
    originName: 'Adirondack',
    formatSubtitle: 'Euchre 24',
    contextSubtitle: 'Adirondack · Euchre 24',
    fullLabel: 'Barkeater · Adirondack, Euchre 24',
    ariaLabel: 'Barkeater — Adirondack, Euchre 24',
    editionTier: 'Signature Edition',
    cardCount: 24,
    subtitle: 'Charcoal linocut & brick-crimson · 9 through A',
    backStyle: 'adirondack',
    supportsReversal: false,
    defaultSurfaceId: 'emerald',
  },
  {
    id: 'north-country',
    slug: 'north-country',
    label: 'North Country',
    originName: 'Midnight Winter Cartography',
    formatSubtitle: 'Euchre 24',
    contextSubtitle: 'North Country · Euchre 24',
    fullLabel: 'North Country · Midnight Winter Cartography, Euchre 24',
    ariaLabel: 'North Country — Midnight Winter Cartography, Euchre 24',
    editionTier: 'Signature Edition',
    cardCount: 24,
    subtitle: 'Black River Valley, Tug Hill bluffs, Adirondack foothills & midnight copperplate',
    backStyle: 'north-country',
    supportsReversal: false,
    defaultSurfaceId: 'midnight',
  },
  {
    id: 'providence',
    slug: 'looff',
    label: 'Looff',
    originName: 'Providence',
    formatSubtitle: 'Euchre 24',
    contextSubtitle: 'Providence · Euchre 24',
    fullLabel: 'Looff · Providence, Euchre 24',
    ariaLabel: 'Looff — Providence, Euchre 24',
    editionTier: 'Signature Edition',
    cardCount: 52,
    subtitle: 'Gilded Newport, broadsheet slate & wampum beadwork',
    backStyle: 'providence',
    supportsReversal: false,
    defaultSurfaceId: 'midnight',
  },

  // --- Tarot 78 (House Edition first, then Signature Editions) ---
  {
    id: 'tarot',
    slug: 'virgil',
    label: 'Virgil',
    originName: 'Arcadian',
    formatSubtitle: 'Tarot 78',
    contextSubtitle: 'Arcadian · Tarot 78',
    fullLabel: 'Virgil · Arcadian, Tarot 78',
    ariaLabel: 'Virgil — Arcadian, Tarot 78',
    editionTier: 'House Edition',
    cardCount: 78,
    subtitle: 'Eclogues-inspired woodblock & warm rag-paper engraving',
    backStyle: 'tarot',
    supportsReversal: true,
    defaultSurfaceId: 'midnight',
  },
  {
    id: 'thoth',
    slug: 'ferriss',
    label: 'Ferriss',
    originName: 'Meridian',
    formatSubtitle: 'Tarot 78',
    contextSubtitle: 'Meridian · Tarot 78',
    fullLabel: 'Ferriss · Meridian, Tarot 78',
    ariaLabel: 'Ferriss — Meridian, Tarot 78',
    editionTier: 'Signature Edition',
    cardCount: 78,
    subtitle: 'Architectural meridian drafting, chased brass & weathered pigment',
    backStyle: 'thoth',
    supportsReversal: true,
    defaultSurfaceId: 'smoked',
  },
  {
    id: 'venetia',
    slug: 'bauta',
    label: 'Bauta',
    originName: 'Venetia',
    formatSubtitle: 'Tarot 78',
    contextSubtitle: 'Venetia · Tarot 78',
    fullLabel: 'Bauta · Venetia, Tarot 78',
    ariaLabel: 'Bauta — Venetia, Tarot 78',
    editionTier: 'Signature Edition',
    cardCount: 78,
    subtitle: '15th-century Venetian tarocchi · Gilded fresco & intaglio engraving',
    backStyle: 'venetia',
    supportsReversal: false,
    defaultSurfaceId: 'claret',
  },
  {
    id: 'grimm',
    slug: 'grimm',
    label: 'Grimm',
    originName: 'Folklore',
    formatSubtitle: 'Tarot 78',
    contextSubtitle: 'Folklore · Tarot 78',
    fullLabel: 'Grimm · Folklore, Tarot 78',
    ariaLabel: 'Grimm — Folklore, Tarot 78',
    editionTier: 'Signature Edition',
    cardCount: 78,
    subtitle: '19th-century manuscript folklore · Black Forest woodcut & oxblood briar-rose',
    backStyle: 'grimm',
    supportsReversal: false,
  },
  {
    id: 'masorah',
    slug: 'david',
    label: 'דוד',
    transliteration: 'David',
    lang: 'he',
    dir: 'rtl',
    originName: 'Masorah',
    formatSubtitle: 'Tarot 78',
    contextSubtitle: 'David · Masorah · Tarot 78',
    fullLabel: '\u2067דוד\u2069 (David) · Masorah, Tarot 78',
    ariaLabel: 'David — Masorah, Tarot 78',
    editionTier: 'Signature Edition',
    cardCount: 78,
    subtitle: 'Masoretic carpet-page craft on illuminated klaf parchment',
    backStyle: 'masorah',
    supportsReversal: false,
  },
  {
    id: 'ben-day',
    slug: 'ben-day',
    label: 'Ben-Day',
    originName: 'Golden Age',
    formatSubtitle: 'Tarot 78',
    contextSubtitle: 'Golden Age · Tarot 78',
    fullLabel: 'Ben-Day · Golden Age, Tarot 78',
    ariaLabel: 'Ben-Day — Golden Age, Tarot 78',
    editionTier: 'Signature Edition',
    cardCount: 78,
    subtitle: 'Halftone comic dots, magenta-and-cyan columns & winged gold R seal',
    backStyle: 'ben-day',
    supportsReversal: false,
    defaultSurfaceId: 'emerald',
  },
  {
    id: 'sweetgrass',
    slug: 'sweetgrass',
    label: 'Sweetgrass',
    originName: 'Sweetgrass',
    formatSubtitle: 'Tarot 78',
    contextSubtitle: 'Sweetgrass · Tarot 78',
    fullLabel: 'Sweetgrass · Tarot 78',
    ariaLabel: 'Sweetgrass — Tarot 78',
    editionTier: 'Signature Edition',
    cardCount: 78,
    subtitle: '180° symmetrical braided sweetgrass, Three Sisters, white trillium & birchbark basketry',
    backStyle: 'sweetgrass',
    supportsReversal: false,
  },
  {
    id: 'harvey',
    slug: 'harvey',
    label: 'Harvey',
    originName: 'Harvey',
    formatSubtitle: 'Tarot 78',
    contextSubtitle: 'Harvey · Tarot 78',
    fullLabel: 'Harvey · Tarot 78',
    ariaLabel: 'Harvey — Tarot 78',
    editionTier: 'Signature Edition',
    cardCount: 78,
    subtitle: '180° symmetrical hand-pieced silk quilt starburst, stitched compass-prism hub & charcoal-slate linen',
    backStyle: 'harvey',
    supportsReversal: false,
  },
  {
    id: 'hesse',
    slug: 'hesse',
    label: 'Hesse',
    originName: 'Cotton & Line',
    formatSubtitle: 'Tarot 78',
    contextSubtitle: 'Cotton & Line · Tarot 78',
    fullLabel: 'Hesse · Cotton & Line, Tarot 78',
    ariaLabel: 'Hesse — Cotton & Line, Tarot 78',
    editionTier: 'Signature Edition',
    cardCount: 78,
    subtitle: 'Pure-symbol letterpress & blind-deboss tarot on warm bone cotton rag · Stage I (Overture Locked)',
    backStyle: 'hesse',
    supportsReversal: false,
  },
];

export const PUBLIC_DECK_DEFINITIONS: DeckDefinition[] = DECK_DEFINITIONS.filter(
  (def) => !isInDevelopmentDeck(def.id)
);

/**
 * Resolves a DeckDefinition by its ASCII persona slug (e.g. 'lyon', 'korin', 'david', 'river-rat')
 * or legacy registry DeckType id (e.g. 'standard', 'edo', 'masorah', 'thousand-islands').
 */
export function getDeckBySlug(slugOrId: string): DeckDefinition | undefined {
  const raw = slugOrId.trim().toLowerCase();
  const normalized = raw === 'loof' ? 'looff' : raw;
  return DECK_DEFINITIONS.find((d) => d.slug === normalized || d.id === normalized);
}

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

export const THOTH_MAJOR_ARCANA: Array<{
  numeral: string;
  name: string;
  glyphId: string;
  upright: string;
  reversed: string;
}> = [
  { numeral: '0', name: 'The Fool', glyphId: 'air', upright: 'Unbound breath, leap into uncharted geometry', reversed: 'Scattered aim, ungrounded risk' },
  { numeral: 'I', name: 'The Magus', glyphId: 'mercury', upright: 'Measured speech, nimble craft, focused signal', reversed: 'Clever illusion, crossed wires' },
  { numeral: 'II', name: 'The Priestess', glyphId: 'moon', upright: 'Silver stillness, veiled memory, lunar poise', reversed: 'Hidden murmur, clouded reception' },
  { numeral: 'III', name: 'The Empress', glyphId: 'venus', upright: 'Radiant harvest, woven bounty, living cadence', reversed: 'Overripe excess, creative stall' },
  { numeral: 'IV', name: 'The Emperor', glyphId: 'aries', upright: 'Compass line, sovereign command, forged order', reversed: 'Brittle edict, clenched rule' },
  { numeral: 'V', name: 'The Hierophant', glyphId: 'taurus', upright: 'Stewarded rite, brass key, enduring vow', reversed: 'Dogma fraying, solitary study' },
  { numeral: 'VI', name: 'The Lovers', glyphId: 'gemini', upright: 'Twin vectors, magnetic union, deliberate pact', reversed: 'Diverging arcs, deferred consent' },
  { numeral: 'VII', name: 'The Chariot', glyphId: 'cancer', upright: 'Armored will, balanced reins, forward vault', reversed: 'Strained axle, halted march' },
  { numeral: 'VIII', name: 'Adjustment', glyphId: 'libra', upright: 'Balanced counterpoise, poised blade, true calibration', reversed: 'Tilted beam, postponed reckoning' },
  { numeral: 'IX', name: 'The Hermit', glyphId: 'virgo', upright: 'Lantern bearing, honed solitude, quiet harvest', reversed: 'Guarded retreat, dimmed beacon' },
  { numeral: 'X', name: 'Fortune', glyphId: 'jupiter', upright: 'Turning meridian, ascending arc, timely grace', reversed: 'Stalled gear, cyclical friction' },
  { numeral: 'XI', name: 'Lust', glyphId: 'leo', upright: 'Solar ardor, untamed joy, fearless vitality', reversed: 'Spent ember, unruly appetite' },
  { numeral: 'XII', name: 'The Hanged Man', glyphId: 'water', upright: 'Inverted sight, buoyant pause, willing yield', reversed: 'Suspended drift, resisted turn' },
  { numeral: 'XIII', name: 'Death', glyphId: 'scorpio', upright: 'Clean molt, forged renewal, severed tether', reversed: 'Stubborn husk, delayed clearing' },
  { numeral: 'XIV', name: 'Art', glyphId: 'sagittarius', upright: 'Crucible fusion, tempered fire, luminous alloy', reversed: 'Uneven pour, volatile blend' },
  { numeral: 'XV', name: 'The Devil', glyphId: 'capricorn', upright: 'Fierce appetite, raw drive, candid laughter', reversed: 'Unclasped chain, sober clarity' },
  { numeral: 'XVI', name: 'The Tower', glyphId: 'mars', upright: 'Lightning breach, fallen facade, sudden truth', reversed: 'Shaken pillar, overdue repair' },
  { numeral: 'XVII', name: 'The Star', glyphId: 'aquarius', upright: 'Radiant channel, steady draught, bright horizon', reversed: 'Dry basin, wavering trust' },
  { numeral: 'XVIII', name: 'The Moon', glyphId: 'pisces', upright: 'Tidal gate, twilight passage, deep instinct', reversed: 'Ebbing fog, quiet dawn' },
  { numeral: 'XIX', name: 'The Sun', glyphId: 'sun', upright: 'Zenith flare, clear triumph, generous warmth', reversed: 'Veiled noon, tempered glow' },
  { numeral: 'XX', name: 'The Aeon', glyphId: 'fire', upright: 'New horizon, winged dawn, waking era', reversed: 'Echoed past, hesitant step' },
  { numeral: 'XXI', name: 'The Universe', glyphId: 'saturn', upright: 'Sealed ring, cosmic cadence, whole design', reversed: 'Unfinished rim, patient closure' },
];

const THOTH_MINOR_SUITS: Array<{ name: string; symbol: string; tone: CardColorTone }> = [
  { name: 'Wands', symbol: '△', tone: 'gold' },
  { name: 'Cups', symbol: '▽', tone: 'indigo' },
  { name: 'Swords', symbol: '◇', tone: 'dark' },
  { name: 'Disks', symbol: '◉', tone: 'emerald' },
];

const THOTH_MINOR_RANKS: Array<{ short: string; label: string; value: number }> = [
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
  { short: 'Pr', label: 'Princess', value: 11 },
  { short: 'Pn', label: 'Prince', value: 12 },
  { short: 'Q', label: 'Queen', value: 13 },
  { short: 'Kn', label: 'Knight', value: 14 },
];

export const THOTH_PIP_TITLES: Record<string, Record<number, string>> = {
  Wands: {
    2: 'Dominion',
    3: 'Virtue',
    4: 'Completion',
    5: 'Strife',
    6: 'Victory',
    7: 'Valour',
    8: 'Swiftness',
    9: 'Strength',
    10: 'Oppression',
  },
  Cups: {
    2: 'Love',
    3: 'Abundance',
    4: 'Luxury',
    5: 'Disappointment',
    6: 'Pleasure',
    7: 'Debauch',
    8: 'Indolence',
    9: 'Happiness',
    10: 'Satiety',
  },
  Swords: {
    2: 'Peace',
    3: 'Sorrow',
    4: 'Truce',
    5: 'Defeat',
    6: 'Science',
    7: 'Futility',
    8: 'Interference',
    9: 'Cruelty',
    10: 'Ruin',
  },
  Disks: {
    2: 'Change',
    3: 'Work',
    4: 'Power',
    5: 'Worry',
    6: 'Success',
    7: 'Failure',
    8: 'Prudence',
    9: 'Gain',
    10: 'Wealth',
  },
};

export const THOTH_PIP_GLYPHS: Record<string, Record<number, string>> = {
  Wands: { 1: 'fire', 2: 'mars', 3: 'sun', 4: 'venus', 5: 'saturn', 6: 'jupiter', 7: 'mars', 8: 'mercury', 9: 'moon', 10: 'saturn', 11: 'earth', 12: 'air', 13: 'water', 14: 'fire' },
  Cups: { 1: 'water', 2: 'venus', 3: 'mercury', 4: 'moon', 5: 'mars', 6: 'sun', 7: 'venus', 8: 'saturn', 9: 'jupiter', 10: 'mars', 11: 'earth', 12: 'air', 13: 'water', 14: 'fire' },
  Swords: { 1: 'air', 2: 'moon', 3: 'saturn', 4: 'jupiter', 5: 'venus', 6: 'mercury', 7: 'moon', 8: 'jupiter', 9: 'mars', 10: 'sun', 11: 'earth', 12: 'air', 13: 'water', 14: 'fire' },
  Disks: { 1: 'earth', 2: 'jupiter', 3: 'mars', 4: 'sun', 5: 'mercury', 6: 'moon', 7: 'saturn', 8: 'sun', 9: 'venus', 10: 'mercury', 11: 'earth', 12: 'air', 13: 'water', 14: 'fire' },
};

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

  if (deckType === 'adirondack') {
    const euchreRanks = STANDARD_RANKS.filter((r) => r.value === 1 || r.value >= 9);
    const cards: PlayingCard[] = [];
    for (const suit of STANDARD_SUITS) {
      const isRedSuit = suit.name === 'Hearts' || suit.name === 'Diamonds';
      for (const rank of euchreRanks) {
        cards.push({
          id: `adk-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'adirondack',
          name: `${rank.label} of ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: isRedSuit ? 'red' : 'dark',
          numericValue: rank.value,
        });
      }
    }
    return withJokers(cards);
  }

  if (deckType === 'north-country') {
    const euchreRanks = STANDARD_RANKS.filter((r) => r.value === 1 || r.value >= 9);
    const cards: PlayingCard[] = [];
    for (const suit of STANDARD_SUITS) {
      const isRedSuit = suit.name === 'Hearts' || suit.name === 'Diamonds';
      for (const rank of euchreRanks) {
        cards.push({
          id: `nc-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'north-country',
          name: `${rank.label} of ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: isRedSuit ? 'red' : 'dark',
          numericValue: rank.value,
        });
      }
    }
    return withJokers(cards);
  }

  if (deckType === 'thousand-islands') {
    const cards: PlayingCard[] = [];
    for (const suit of STANDARD_SUITS) {
      const isRedSuit = suit.name === 'Hearts' || suit.name === 'Diamonds';
      for (const rank of STANDARD_RANKS) {
        cards.push({
          id: `ti-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'thousand-islands',
          name: `${rank.label} of ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: isRedSuit ? 'red' : 'indigo',
          numericValue: rank.value,
        });
      }
    }
    return withJokers(cards);
  }

  if (deckType === 'tarija') {
    const cards: PlayingCard[] = [];
    for (const suit of SPANISH_SUITS) {
      for (const rank of SPANISH_RANKS) {
        cards.push({
          id: `tar-${suit.name.toLowerCase()}-${rank.value}`,
          deckType: 'tarija',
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

  if (deckType === 'mizan') {
    const cards: PlayingCard[] = [];
    for (const suit of SPANISH_SUITS) {
      for (const rank of SPANISH_RANKS) {
        cards.push({
          id: `miz-${suit.name.toLowerCase()}-${rank.value}`,
          deckType: 'mizan',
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

  if (deckType === 'la-tigra') {
    const cards: PlayingCard[] = [];
    for (const suit of STANDARD_SUITS) {
      const isRedSuit = suit.name === 'Hearts' || suit.name === 'Diamonds';
      for (const rank of STANDARD_RANKS) {
        cards.push({
          id: `ltg-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'la-tigra',
          name: `${rank.label} of ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: isRedSuit ? 'red' : 'emerald',
          numericValue: rank.value,
        });
      }
    }
    return withJokers(cards);
  }

  if (deckType === 'edo') {
    const cards: PlayingCard[] = [];
    for (const suit of STANDARD_SUITS) {
      const isRedSuit = suit.name === 'Hearts' || suit.name === 'Diamonds';
      for (const rank of STANDARD_RANKS) {
        cards.push({
          id: `edo-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'edo',
          name: `${rank.label} of ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: isRedSuit ? 'red' : 'dark',
          numericValue: rank.value,
        });
      }
    }
    return withJokers(cards);
  }

  if (deckType === 'venetia') {
    const cards: PlayingCard[] = [];
    MAJOR_ARCANA.forEach((arc, index) => {
      cards.push({
        id: `bauta-major-${index}`,
        deckType: 'venetia',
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
        const suitSlug = suit.name.toLowerCase();
        const id =
          rank.short === 'A'
            ? `bauta-ace-${suitSlug}`
            : rank.value >= 11
              ? `bauta-${rank.label.toLowerCase()}-${suitSlug}`
              : `bauta-${suitSlug}-${rank.value}`;
        cards.push({
          id,
          deckType: 'venetia',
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

  if (deckType === 'providence') {
    const cards: PlayingCard[] = [];
    for (const suit of STANDARD_SUITS) {
      const isRedSuit = suit.name === 'Hearts' || suit.name === 'Diamonds';
      for (const rank of STANDARD_RANKS) {
        cards.push({
          id: `prov-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'providence',
          name: `${rank.label} of ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: isRedSuit ? 'crimson' : 'dark',
          numericValue: rank.value,
        });
      }
    }
    return withJokers(cards);
  }

  if (deckType === 'cimarron') {
    const cards: PlayingCard[] = [];
    for (const suit of STANDARD_SUITS) {
      const isRedSuit = suit.name === 'Hearts' || suit.name === 'Diamonds';
      for (const rank of STANDARD_RANKS) {
        cards.push({
          id: `cim-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'cimarron',
          name: `${rank.label} of ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: isRedSuit ? 'crimson' : 'dark',
          numericValue: rank.value,
        });
      }
    }
    return withJokers(cards);
  }

  if (deckType === 'masorah') {
    const cards: PlayingCard[] = [];
    MAJOR_ARCANA.forEach((arc, index) => {
      cards.push({
        id: `mas-major-${index}`,
        deckType: 'masorah',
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
          id: `mas-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'masorah',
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

  if (deckType === 'observatory-52') {
    const cards: PlayingCard[] = [];
    for (const suit of STANDARD_SUITS) {
      const isRedSuit = suit.name === 'Hearts' || suit.name === 'Diamonds';
      for (const rank of STANDARD_RANKS) {
        cards.push({
          id: `obs-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'observatory-52',
          name: `${rank.label} of ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: isRedSuit ? 'crimson' : 'dark',
          numericValue: rank.value,
        });
      }
    }
    return withJokers(cards);
  }

  if (deckType === 'grimm') {
    const cards: PlayingCard[] = [];
    for (const suit of STANDARD_SUITS) {
      const isRedSuit = suit.name === 'Hearts' || suit.name === 'Diamonds';
      for (const rank of STANDARD_RANKS) {
        cards.push({
          id: `grm-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'grimm',
          name: `${rank.label} of ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: isRedSuit ? 'crimson' : 'dark',
          numericValue: rank.value,
        });
      }
    }
    return withJokers(cards);
  }

  if (deckType === 'wonderland') {
    const cards: PlayingCard[] = [];
    for (const suit of STANDARD_SUITS) {
      const isRedSuit = suit.name === 'Hearts' || suit.name === 'Diamonds';
      for (const rank of STANDARD_RANKS) {
        cards.push({
          id: `wnd-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'wonderland',
          name: `${rank.label} of ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: isRedSuit ? 'crimson' : 'dark',
          numericValue: rank.value,
        });
      }
    }
    return withJokers(cards);
  }

  if (deckType === 'encore') {
    const cards: PlayingCard[] = [];
    for (const suit of STANDARD_SUITS) {
      const isRedSuit = suit.name === 'Hearts' || suit.name === 'Diamonds';
      for (const rank of STANDARD_RANKS) {
        cards.push({
          id: `enc-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'encore',
          name: `${rank.label} of ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: isRedSuit ? 'crimson' : 'dark',
          numericValue: rank.value,
        });
      }
    }
    return withJokers(cards);
  }

  if (deckType === 'wilder') {
    const cards: PlayingCard[] = [];
    for (const suit of STANDARD_SUITS) {
      const isRedSuit = suit.name === 'Hearts' || suit.name === 'Diamonds';
      for (const rank of STANDARD_RANKS) {
        cards.push({
          id: `wld-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'wilder',
          name: `${rank.label} of ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: isRedSuit ? 'crimson' : 'dark',
          numericValue: rank.value,
        });
      }
    }
    return withJokers(cards);
  }

  if (deckType === 'ben-day') {
    const cards: PlayingCard[] = [];
    MAJOR_ARCANA.forEach((arc, index) => {
      cards.push({
        id: `bnd-major-${index}`,
        deckType: 'ben-day',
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
          id: `bnd-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'ben-day',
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

  if (deckType === 'sweetgrass') {
    const cards: PlayingCard[] = [];
    MAJOR_ARCANA.forEach((arc, index) => {
      cards.push({
        id: `swg-major-${index}`,
        deckType: 'sweetgrass',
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
          id: `swg-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'sweetgrass',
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

  if (deckType === 'harvey') {
    const cards: PlayingCard[] = [];
    MAJOR_ARCANA.forEach((arc, index) => {
      cards.push({
        id: `hrv-major-${index}`,
        deckType: 'harvey',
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
          id: `hrv-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'harvey',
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

  if (deckType === 'hesse') {
    const cards: PlayingCard[] = [];
    MAJOR_ARCANA.forEach((arc, index) => {
      cards.push({
        id: `hes-major-${index}`,
        deckType: 'hesse',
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
          id: `hes-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'hesse',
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

  if (deckType === 'quiet-hours') {
    const cards: PlayingCard[] = [];
    for (const suit of STANDARD_SUITS) {
      const isRedSuit = suit.name === 'Hearts' || suit.name === 'Diamonds';
      for (const rank of STANDARD_RANKS) {
        cards.push({
          id: `qhr-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'quiet-hours',
          name: `${rank.label} of ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: isRedSuit ? 'crimson' : 'dark',
          numericValue: rank.value,
        });
      }
    }
    return withJokers(cards);
  }

  if (deckType === 'audubon') {
    const cards: PlayingCard[] = [];
    for (const suit of STANDARD_SUITS) {
      const isRedSuit = suit.name === 'Hearts' || suit.name === 'Diamonds';
      for (const rank of STANDARD_RANKS) {
        cards.push({
          id: `aud-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'audubon',
          name: `${rank.label} of ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: isRedSuit ? 'crimson' : 'dark',
          numericValue: rank.value,
        });
      }
    }
    return withJokers(cards);
  }

  if (deckType === 'amenhotep') {
    const cards: PlayingCard[] = [];
    for (const suit of STANDARD_SUITS) {
      const isRedSuit = suit.name === 'Hearts' || suit.name === 'Diamonds';
      for (const rank of STANDARD_RANKS) {
        cards.push({
          id: `amn-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'amenhotep',
          name: `${rank.label} of ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: isRedSuit ? 'crimson' : 'dark',
          numericValue: rank.value,
        });
      }
    }
    return withJokers(cards);
  }

  if (deckType === 'urnes') {
    const cards: PlayingCard[] = [];
    for (const suit of STANDARD_SUITS) {
      const isRedSuit = suit.name === 'Hearts' || suit.name === 'Diamonds';
      for (const rank of STANDARD_RANKS) {
        cards.push({
          id: `urn-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'urnes',
          name: `${rank.label} of ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: isRedSuit ? 'crimson' : 'dark',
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

  if (deckType === 'thoth') {
    const cards: PlayingCard[] = [];
    THOTH_MAJOR_ARCANA.forEach((arc, index) => {
      cards.push({
        id: `thoth-major-${index}`,
        deckType: 'thoth',
        name: arc.name,
        shortRank: arc.numeral,
        suit: 'Major Arcana',
        suitSymbol: '◈',
        colorTone: 'gold',
        numericValue: index,
        isMajorArcana: true,
        arcanaNumeral: arc.numeral,
        esotericGlyphId: arc.glyphId,
        uprightMeaning: arc.upright,
        reversedMeaning: arc.reversed,
        reversed: false,
      });
    });

    for (const suit of THOTH_MINOR_SUITS) {
      for (const rank of THOTH_MINOR_RANKS) {
        const title = THOTH_PIP_TITLES[suit.name]?.[rank.value];
        const glyphId = THOTH_PIP_GLYPHS[suit.name]?.[rank.value];
        cards.push({
          id: `thoth-${suit.name.toLowerCase()}-${rank.short.toLowerCase()}`,
          deckType: 'thoth',
          name: `${rank.label} of ${suit.name}`,
          shortRank: rank.short,
          suit: suit.name,
          suitSymbol: suit.symbol,
          colorTone: suit.tone,
          numericValue: rank.value,
          isMajorArcana: false,
          esotericTitle: title,
          esotericGlyphId: glyphId,
          reversed: false,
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

export function getDeckDefaultSurfaceId(deckType?: DeckType | null): TableThemeId {
  if (!deckType) return 'emerald';
  return getDeckDefinition(deckType).defaultSurfaceId ?? 'emerald';
}
