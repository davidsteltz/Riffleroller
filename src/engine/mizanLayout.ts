import type { PlayingCard } from './decks';

export type MizanBarajaSuit = 'Oros' | 'Copas' | 'Espadas' | 'Bastos';

export type MizanAbbasidSuitName = 'Coins' | 'Goblets' | 'Scimitars' | 'Polo Sticks';

export interface MizanSuitSpec {
  /** Canonical Baraja 48 suit key preserved for engine & Truco compatibility. */
  barajaSuit: MizanBarajaSuit;
  /** Abbasid House of Wisdom suit equivalent shown across indices, Gallery & Rules Folio. */
  abbasidName: MizanAbbasidSuitName;
  /** Arabic manuscript term (transliterated) for subtle collector metadata. */
  arabicTerm: string;
  /** High-contrast primary manuscript ink hex for indices & suit legibility on warm parchment. */
  inkHex: string;
  /** Secondary jewel/mineral accent hex harmonized with the illuminated Ace plates. */
  accentHex: string;
  /** Antique brass/gold trim hex. */
  giltHex: string;
  /** Traditional Spanish Baraja la pinta border breaks (0=Oros, 1=Copas, 2=Espadas, 3=Bastos). */
  pintaBreaks: 0 | 1 | 2 | 3;
  /** Concise craft note honoring aniconic Abbasid geometry. */
  craftNote: string;
}

/**
 * Sampled Layer 1 manuscript paper ground harmonized with Mīzān's Shamsa & Girih back
 * and recessed plaster-parchment panels across the four illuminated Ace plates.
 */
export const MIZAN_FACE_PAPER_HEX = '#F2E5CE';

/** Oiled walnut-leather frame tone sampled from the four illuminated Ace plates. */
export const MIZAN_LEATHER_HEX = '#4C3526';

/** Single canonical URL for the strictly 180°-symmetrical Shamsa & Girih card back. */
export const MIZAN_CARD_BACK_URL = '/assets/aistudio/Card_Back_Depth_Final_9cab7306.png';

/**
 * Abbasid suit equivalents mapped cleanly onto the canonical Baraja 48 suit keys:
 * - Oros    -> Coins (Burnished Brass & Lapis Astrolabe Dinar)
 * - Copas   -> Goblets (Persian Turquoise & Lapis Enameled Chalice)
 * - Espadas -> Scimitars (Damascus Steel & Crimson-Gold Guard)
 * - Bastos  -> Polo Sticks (Oiled Walnut, Emerald & Lapis Mallet)
 */
export const MIZAN_SUIT_SPECS: Record<MizanBarajaSuit, MizanSuitSpec> = {
  Oros: {
    barajaSuit: 'Oros',
    abbasidName: 'Coins',
    arabicTerm: 'Danānīr',
    inkHex: '#8E6418',
    accentHex: '#203F75',
    giltHex: '#C59A42',
    pintaBreaks: 0,
    craftNote: 'Hammered brass astrolabe dinar with inlaid lapis rosette',
  },
  Copas: {
    barajaSuit: 'Copas',
    abbasidName: 'Goblets',
    arabicTerm: 'Kūʾūs',
    inkHex: '#1A5E63',
    accentHex: '#2E8684',
    giltHex: '#B89246',
    pintaBreaks: 1,
    craftNote: 'Enameled brass vessel with Persian turquoise & lapis lobes',
  },
  Espadas: {
    barajaSuit: 'Espadas',
    abbasidName: 'Scimitars',
    arabicTerm: 'Suyūf',
    inkHex: '#8A2332',
    accentHex: '#224173',
    giltHex: '#B99145',
    pintaBreaks: 2,
    craftNote: 'Watered Damascus steel blade over an astrolabe-arc hilt',
  },
  Bastos: {
    barajaSuit: 'Bastos',
    abbasidName: 'Polo Sticks',
    arabicTerm: 'Ṣawālij',
    inkHex: '#1D5744',
    accentHex: '#6A4427',
    giltHex: '#B99244',
    pintaBreaks: 3,
    craftNote: 'Turned walnut mallet bound in leather, gold filigree & lapis',
  },
};

export const MIZAN_COURT_META: Record<10 | 11 | 12, { spanishRank: string; title: string; symbol: string }> = {
  10: { spanishRank: 'Sota', title: 'Sota · Scholar’s Instrument', symbol: '10' },
  11: { spanishRank: 'Caballo', title: 'Caballo · Brass Astrolabe', symbol: '11' },
  12: { spanishRank: 'Rey', title: 'Rey · House of Wisdom Seal', symbol: '12' },
};

/**
 * Single canonical URLs per raster plate (Wave 2B compliant — served directly from
 * `/assets/aistudio/...` with matching ~420px WebP thumbnails under `/assets/aistudio/thumbs/`
 * and 300px WebP table-LODs under `/table-lod/`).
 *
 * The 12 court slots (`Oros:10`..`Bastos:12`) are pre-wired as `null` until their raster
 * plates are attached; while null, `MizanCardPlate` renders a crisp aniconic Abbasid
 * geometric manuscript medallion so zero broken image requests occur.
 */
export const MIZAN_RASTER_PLATES: Record<string, string | null> = {
  // Four illuminated Aces (shipped)
  'Oros:1': '/assets/aistudio/Ace_of_Coins_Concept_v2_91c3a1b4.jpg',
  'Copas:1': '/assets/aistudio/Ace_of_Goblets_Concept_v2_bc020400.jpg',
  'Espadas:1': '/assets/aistudio/Ace_of_Scimitars_Concept_v2_6597df84.jpg',
  'Bastos:1': '/assets/aistudio/Ace_of_Polo_Sticks_Concept_v3_21c139c9.jpg',
  // Four Sotas (10) (shipped)
  'Oros:10': '/assets/aistudio/Sota_of_Coins_10_0511d730.jpg',
  'Copas:10': '/assets/aistudio/Sota_of_Goblets_10_b46b850e.jpg',
  'Espadas:10': '/assets/aistudio/Sota_of_Scimitars_10_4a93ffd0.jpg',
  'Bastos:10': '/assets/aistudio/Sota_of_Polo_Sticks_10_8f0371d8.jpg',
  // Four Caballos (11) (shipped)
  'Oros:11': '/assets/aistudio/Caballo_of_Coins_11_7c607871.jpg',
  'Copas:11': '/assets/aistudio/Caballo_of_Goblets_11_11800d35.jpg',
  'Espadas:11': '/assets/aistudio/Caballo_of_Scimitars_11_b5aca0a5.jpg',
  'Bastos:11': '/assets/aistudio/Caballo_of_Polo_Sticks_11_87b678de.jpg',
  // Four Reys (12) (shipped)
  'Oros:12': '/assets/aistudio/Rey_of_Coins_12_v2_d303948e.jpg',
  'Copas:12': '/assets/aistudio/Rey_of_Goblets_12_v2_8ca5ed1c.jpg',
  'Espadas:12': '/assets/aistudio/Rey_of_Scimitars_12_4be71d86.jpg',
  'Bastos:12': '/assets/aistudio/Rey_of_Polo_Sticks_12_62367ff9.jpg',
};

/** Returns all currently shipped non-null Mīzān face plate URLs. */
export function getShippedMizanFacePlateUrls(): string[] {
  return Object.values(MIZAN_RASTER_PLATES).filter((url): url is string => typeof url === 'string' && url.length > 0);
}

/** Returns the list of court plate keys (`Suit:Rank`) currently awaiting raster artwork. */
export function getPendingMizanCourtKeys(): string[] {
  return Object.entries(MIZAN_RASTER_PLATES)
    .filter(([, url]) => url === null)
    .map(([key]) => key);
}

export function isMizanBarajaSuit(suit: string): suit is MizanBarajaSuit {
  return suit === 'Oros' || suit === 'Copas' || suit === 'Espadas' || suit === 'Bastos';
}

export function getMizanSuitSpec(suit: string): MizanSuitSpec {
  if (isMizanBarajaSuit(suit)) {
    return MIZAN_SUIT_SPECS[suit];
  }
  return MIZAN_SUIT_SPECS.Oros;
}

export function getMizanAbbasidSuitName(suit: string): MizanAbbasidSuitName {
  return getMizanSuitSpec(suit).abbasidName;
}

/**
 * Formats a concise human-readable Mīzān card title honoring the Abbasid suit equivalents
 * (e.g. "Ace of Coins", "7 of Scimitars", "Sota of Goblets (10)", "Rey of Polo Sticks (12)").
 */
export function getMizanCardDisplayTitle(card: Pick<PlayingCard, 'suit' | 'numericValue' | 'shortRank' | 'name'>): string {
  const suitName = getMizanAbbasidSuitName(card.suit);
  if (card.numericValue === 1) {
    return `Ace of ${suitName}`;
  }
  if (card.numericValue === 10) {
    return `Sota of ${suitName}`;
  }
  if (card.numericValue === 11) {
    return `Caballo of ${suitName}`;
  }
  if (card.numericValue === 12) {
    return `Rey of ${suitName}`;
  }
  if (card.numericValue >= 2 && card.numericValue <= 9) {
    return `${card.numericValue} of ${suitName}`;
  }
  return card.name;
}

/**
 * Resolves the canonical raster plate URL for a Mīzān card, or null for programmatic
 * 2–9 pip cards and any court slot awaiting its raster plate.
 */
export function getMizanRasterPlate(
  card: Pick<PlayingCard, 'deckType' | 'suit' | 'numericValue' | 'isJoker'>,
): string | null {
  if (card.deckType !== 'mizan' || card.isJoker) return null;
  return MIZAN_RASTER_PLATES[`${card.suit}:${card.numericValue}`] ?? null;
}

/**
 * [x%, y%, inverted] pip coordinates for Mīzān Baraja 48 ranks 2–9.
 * Calibrated for the 176×248 B48 silhouette inside the girih inner frame so every pip
 * clears the top-left and 180°-rotated bottom-right corner indices cleanly.
 */
export type MizanPipCoord = readonly [xPct: number, yPct: number, inverted: boolean];

export const MIZAN_PIP_LAYOUTS: Record<number, readonly MizanPipCoord[]> = {
  2: [
    [50, 27, false],
    [50, 73, true],
  ],
  3: [
    [50, 24, false],
    [50, 50, false],
    [50, 76, true],
  ],
  4: [
    [33, 27, false],
    [67, 27, false],
    [33, 73, true],
    [67, 73, true],
  ],
  5: [
    [33, 25, false],
    [67, 25, false],
    [50, 50, false],
    [33, 75, true],
    [67, 75, true],
  ],
  6: [
    [33, 24, false],
    [67, 24, false],
    [33, 50, false],
    [67, 50, false],
    [33, 76, true],
    [67, 76, true],
  ],
  7: [
    [33, 23, false],
    [67, 23, false],
    [50, 36.5, false],
    [33, 50, false],
    [67, 50, false],
    [33, 77, true],
    [67, 77, true],
  ],
  8: [
    [33, 22, false],
    [67, 22, false],
    [50, 36, false],
    [33, 50, false],
    [67, 50, false],
    [50, 64, true],
    [33, 78, true],
    [67, 78, true],
  ],
  9: [
    [32, 21.5, false],
    [68, 21.5, false],
    [32, 40.5, false],
    [68, 40.5, false],
    [50, 50, false],
    [32, 59.5, true],
    [68, 59.5, true],
    [32, 78.5, true],
    [68, 78.5, true],
  ],
};

export function getMizanPipCoordinates(rankValue: number): readonly MizanPipCoord[] {
  return MIZAN_PIP_LAYOUTS[rankValue] ?? [];
}

/**
 * Container-query-scaled pip sizing (`cqi`) tuned so Coins, Goblets, Scimitars,
 * and Polo Sticks stay crisp and unmistakable from small tabletop piles to Loupe View.
 */
export function getMizanPipSizeClass(rankValue: number): string {
  if (rankValue <= 3) return 'h-[20cqi] w-[20cqi]';
  if (rankValue <= 5) return 'h-[17.5cqi] w-[17.5cqi]';
  if (rankValue <= 7) return 'h-[15.5cqi] w-[15.5cqi]';
  return 'h-[14cqi] w-[14cqi]';
}
