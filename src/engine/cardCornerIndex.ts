import type { DeckType } from './decks';
import { isBarajaDeck, isEuchreDeck } from './decks';
import { getDeckFaceGroundColor, getTarotSealTokens, isTarot78Format } from './cardFormat';

/**
 * Canonical card silhouettes across Riffleroller's 5-layer card builds.
 * - S52: Standard 52 (French suits, 176×248)
 * - B48: Baraja 48 (Spanish suits with la pinta border breaks, 176×248)
 * - E24: Euchre 24 (9–A partnership pack, 176×248)
 * - T78: Tarot 78 (2.75"×4.75" / 11:19 tall silhouette, 176×304)
 */
export type CornerIndexSilhouette = 'S52' | 'B48' | 'E24' | 'T78';

/**
 * Restrained backing patch mode for Layer 4 corner indices:
 * - 'none': transparent (programmatic number cards over open paper stock)
 * - 'parchment': deck-matched cardstock chip with hairline rule (Courts & full-bleed illustrated plates)
 */
export type CornerIndexBacking = 'none' | 'parchment';

/**
 * Edge label treatment for Joker cards:
 * - 'code': compact rank code (e.g. 'JKR')
 * - 'vertical': full word JOKER stacked vertically along the top-left & 180° bottom-right edge
 */
export type JokerEdgeLabel = 'code' | 'vertical';

/**
 * Shared percentage-based anchor and typographic scale tokens for a card silhouette.
 * Coordinates (`indexInsetX`, `indexInsetY`, `columnWidthPct`) are percentages of the
 * card face box; typography and spacing use `cqi` (percentage of container inline width)
 * so indices stay locked in geometric proportion across table fans and Loupe View.
 */
export interface SilhouetteCornerIndexSpec {
  silhouette: CornerIndexSilhouette;
  /** Percentage inset from left edge (top-left) and right edge (180°-rotated bottom-right twin). */
  indexInsetX: number;
  /** Percentage inset from top edge (top-left) and bottom edge (180°-rotated bottom-right twin). */
  indexInsetY: number;
  /** Shared column width (% of card width) so A, K, 9, and 10 share the exact same optical center X. */
  columnWidthPct: number;
  /** Standard rank font size in `cqi` (% of card inline width). */
  rankFontSizeCqi: number;
  /** Jumbo-index rank font size in `cqi` (used on tabletop hands for effortless fan scanning). */
  jumboRankFontSizeCqi: number;
  /** Multiplier applied to two-digit ranks (10, 11, 12) so they fit inside the same column width. */
  twoDigitRankScale: number;
  /** Multiplier applied to Joker ranks (e.g. JK) so they stay balanced inside the column. */
  jokerRankScale: number;
  /** Standard suit pip size in `cqi`. */
  suitPipSizeCqi: number;
  /** Jumbo-index suit pip size in `cqi`. */
  jumboSuitPipSizeCqi: number;
  /** Vertical gap between rank glyph and suit pip in `cqi`. */
  rankPipGapCqi: number;
  /** Horizontal internal chip padding in `cqi` (applied equally to 'none' and 'parchment' for zero shift). */
  padXCqi: number;
  /** Vertical internal chip padding in `cqi` (applied equally to 'none' and 'parchment' for zero shift). */
  padYCqi: number;
}

/**
 * Optional per-deck anchor nudge (% of card width/height) reserved strictly for rare
 * decks whose bespoke outer frame requires a slight shift from the silhouette default.
 */
export interface CornerIndexOffset {
  dxPct?: number;
  dyPct?: number;
}

export const SILHOUETTE_CORNER_INDEX_TOKENS: Record<
  CornerIndexSilhouette,
  SilhouetteCornerIndexSpec
> = {
  S52: {
    silhouette: 'S52',
    indexInsetX: 5.0,
    indexInsetY: 3.9,
    columnWidthPct: 12.6,
    rankFontSizeCqi: 10.2,
    jumboRankFontSizeCqi: 12.0,
    twoDigitRankScale: 0.85,
    jokerRankScale: 0.72,
    suitPipSizeCqi: 7.4,
    jumboSuitPipSizeCqi: 8.6,
    rankPipGapCqi: 1.1,
    padXCqi: 1.0,
    padYCqi: 1.0,
  },
  E24: {
    silhouette: 'E24',
    indexInsetX: 5.0,
    indexInsetY: 3.9,
    columnWidthPct: 12.6,
    rankFontSizeCqi: 10.2,
    jumboRankFontSizeCqi: 12.0,
    twoDigitRankScale: 0.85,
    jokerRankScale: 0.72,
    suitPipSizeCqi: 7.4,
    jumboSuitPipSizeCqi: 8.6,
    rankPipGapCqi: 1.1,
    padXCqi: 1.0,
    padYCqi: 1.0,
  },
  B48: {
    silhouette: 'B48',
    indexInsetX: 5.6,
    indexInsetY: 4.8,
    columnWidthPct: 13.0,
    rankFontSizeCqi: 9.8,
    jumboRankFontSizeCqi: 11.4,
    twoDigitRankScale: 0.84,
    jokerRankScale: 0.72,
    suitPipSizeCqi: 7.2,
    jumboSuitPipSizeCqi: 8.4,
    rankPipGapCqi: 1.1,
    padXCqi: 1.0,
    padYCqi: 1.0,
  },
  T78: {
    silhouette: 'T78',
    indexInsetX: 5.8,
    indexInsetY: 3.4,
    columnWidthPct: 13.2,
    rankFontSizeCqi: 9.4,
    jumboRankFontSizeCqi: 10.8,
    twoDigitRankScale: 0.84,
    jokerRankScale: 0.72,
    suitPipSizeCqi: 7.0,
    jumboSuitPipSizeCqi: 8.2,
    rankPipGapCqi: 1.0,
    padXCqi: 1.35,
    padYCqi: 0.9,
  },
};

/**
 * Per-deck offset registry. Defaults remain empty so every deck honors its silhouette's
 * shared anchor geometry; only add an entry for a rare bespoke outer frame that truly
 * requires a tiny nudge.
 */
export const DECK_CORNER_INDEX_OFFSETS: Partial<Record<DeckType, CornerIndexOffset>> = {};

export function resolveCornerIndexSilhouette(
  deckType: DeckType | string | null | undefined,
): CornerIndexSilhouette {
  if (!deckType) return 'S52';
  if (isTarot78Format(deckType)) return 'T78';
  if (isBarajaDeck(deckType as DeckType)) return 'B48';
  if (isEuchreDeck(deckType as DeckType)) return 'E24';
  return 'S52';
}

export interface ResolvedCornerIndexGeometry {
  silhouette: CornerIndexSilhouette;
  insetX: number;
  insetY: number;
  columnWidthPct: number;
  rankFontSizeCqi: number;
  suitPipSizeCqi: number;
  rankPipGapCqi: number;
  padXCqi: number;
  padYCqi: number;
  jokerEdgeLabel: JokerEdgeLabel;
  verticalLetterSizeCqi: number;
  verticalLetterGapCqi: number;
  topLeftAnchor: { top: string; left: string; width: string };
  bottomRightAnchor: { bottom: string; right: string; width: string; transform: 'rotate(180deg)' };
}

function clampPct(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.round(Math.min(max, Math.max(min, value)) * 100) / 100;
}

export function resolveCornerIndexRankScale(
  spec: SilhouetteCornerIndexSpec,
  params: { isJoker?: boolean; isTwoDigit?: boolean; rankLength?: number },
): number {
  if (params.isJoker) return spec.jokerRankScale;
  const len = params.rankLength ?? (params.isTwoDigit ? 2 : 1);
  if (len >= 5) return 0.5;
  if (len === 4) return 0.58;
  if (len === 3) return 0.7;
  if (len === 2 || params.isTwoDigit) return spec.twoDigitRankScale;
  return 1;
}

/**
 * Resolves exact CSS coordinates and proportional typographic tokens for a Layer 4 corner index.
 * Always produces symmetric top-left (`top`, `left`) and 180°-rotated bottom-right (`bottom`, `right`)
 * anchors from the same inset values.
 */
export function resolveCornerIndexGeometry(params: {
  deckType?: DeckType | null;
  silhouette?: CornerIndexSilhouette;
  indexOffset?: CornerIndexOffset;
  jumboIndex?: boolean;
  isTwoDigit?: boolean;
  rankLength?: number;
  isJoker?: boolean;
  jokerEdgeLabel?: JokerEdgeLabel;
}): ResolvedCornerIndexGeometry {
  const silhouette = params.silhouette ?? resolveCornerIndexSilhouette(params.deckType);
  const spec = SILHOUETTE_CORNER_INDEX_TOKENS[silhouette];
  const deckOverride = params.deckType ? DECK_CORNER_INDEX_OFFSETS[params.deckType] : undefined;
  const effectiveOffset = params.indexOffset ?? deckOverride;
  const jokerEdgeLabel: JokerEdgeLabel =
    params.isJoker && params.jokerEdgeLabel === 'vertical' ? 'vertical' : 'code';

  const insetX = clampPct(spec.indexInsetX + (effectiveOffset?.dxPct ?? 0), 0, 25);
  const insetY = clampPct(spec.indexInsetY + (effectiveOffset?.dyPct ?? 0), 0, 25);

  const baseRankCqi = params.jumboIndex ? spec.jumboRankFontSizeCqi : spec.rankFontSizeCqi;
  const rankScale = resolveCornerIndexRankScale(spec, params);
  const rankFontSizeCqi = Math.round(baseRankCqi * rankScale * 100) / 100;

  const suitPipSizeCqi = params.jumboIndex ? spec.jumboSuitPipSizeCqi : spec.suitPipSizeCqi;
  const verticalLetterSizeCqi = params.jumboIndex ? 6.6 : 5.9;
  const verticalLetterGapCqi = params.jumboIndex ? 0.35 : 0.25;

  const widthCss = `${spec.columnWidthPct}%`;

  return {
    silhouette,
    insetX,
    insetY,
    columnWidthPct: spec.columnWidthPct,
    rankFontSizeCqi,
    suitPipSizeCqi,
    rankPipGapCqi: spec.rankPipGapCqi,
    padXCqi: spec.padXCqi,
    padYCqi: spec.padYCqi,
    jokerEdgeLabel,
    verticalLetterSizeCqi,
    verticalLetterGapCqi,
    topLeftAnchor: {
      top: `${insetY}%`,
      left: `${insetX}%`,
      width: widthCss,
    },
    bottomRightAnchor: {
      bottom: `${insetY}%`,
      right: `${insetX}%`,
      width: widthCss,
      transform: 'rotate(180deg)',
    },
  };
}

export interface CornerIndexBackingStyle {
  /** Deck-matched Layer 1 parchment stock hex (never bright pure white). */
  paperHex: string;
  /** Semi-opaque parchment fill for the backing chip. */
  backgroundColor: string;
  /** Restrained hairline rule matching vintage engraved card stock. */
  borderColor: string;
  /** Subtle grounding shadow keeping the chip integrated into the plate. */
  boxShadow: string;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(245, 238, 224, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Returns the deck-matched parchment chip styling for Courts and full-bleed illustrated plates.
 */
export function getCornerIndexBackingStyle(
  deckType?: DeckType | null,
): CornerIndexBackingStyle {
  const paperHex =
    deckType && isTarot78Format(deckType)
      ? getTarotSealTokens(deckType).cardstockBg
      : getDeckFaceGroundColor(deckType);

  return {
    paperHex,
    backgroundColor: hexToRgba(paperHex, 0.94),
    borderColor: 'rgba(123, 95, 60, 0.36)',
    boxShadow: '0 1px 2px rgba(24, 17, 10, 0.14)',
  };
}
