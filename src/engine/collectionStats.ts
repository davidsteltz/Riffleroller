import {
  CARD_RELATIONSHIPS,
  MARKED_HANDS,
} from '../data/relationships';
import { EXHIBITION_WALKS } from '../data/exhibitions';
import {
  PREVIEW_CARD_BACK_LIST,
  PUBLIC_CARD_BACK_LIST,
  STANDARD_CARD_BACK_LIST,
} from './cardBacks';
import {
  DECK_DEFINITIONS,
  IN_DEVELOPMENT_DECK_IDS,
  PUBLIC_DECK_DEFINITIONS,
  createDeck,
  isBarajaDeck,
  isTarotDeck,
  type DeckType,
  type PlayingCard,
} from './decks';
import {
  getCompatibleDeckGroups,
  getGroupedCardBacks,
} from './deckSwitchModel';

export const EXHIBITION_JOKERS_PER_DECK = 2;

/**
 * Playable editions excluded from Wing I exhibition Joker counts:
 * - 'ben-day': pure 78-card edition with no Jokers (verified in relationships.test.ts)
 * - 'mizan': lore/interruptions exist, but no Joker raster plate assets exist on disk yet
 */
export const DECKS_WITHOUT_EXHIBITION_JOKERS: ReadonlySet<DeckType> = new Set<DeckType>([
  'mizan',
  'ben-day',
]);

export interface CollectionStats {
  /** Selectable, fully playable editions available at the Card Table */
  playableDecks: number;
  /** Playable standard/baraja/euchre playing-card editions */
  playingDecks: number;
  /** Playable Tarot 78 editions */
  tarotDecks: number;
  /** Classic House Editions across Standard 52, Baraja 48, Euchre 24, Tarot 78 */
  houseDecks: number;
  /** Released Signature Editions */
  releasedSignatureDecks: number;
  /** Editions in development whose reverse backs are previewable */
  inDevelopmentDecks: number;
  /** Total editions registered across playable + in-development catalog */
  totalCatalogDecks: number;

  /** Sum of deck card fronts across playable playing-card editions (excluding Jokers) */
  playingDeckCardFaces: number;
  /** Number of court portraits across playable playing-card editions */
  playingCourts: number;
  /** Number of bespoke Aces across playable playing-card editions */
  playingAces: number;

  /** Sum of deck card fronts across playable Tarot 78 editions (excluding Jokers) */
  tarotDeckCardFaces: number;
  /** Major Arcana plates across playable Tarot editions */
  tarotMajors: number;
  /** Court portraits across playable Tarot editions */
  tarotCourts: number;
  /** Minor Arcana Aces across playable Tarot editions */
  tarotAces: number;

  /** Bespoke woodblock Aces across all playable editions */
  bespokeAces: number;
  /** Unique Court portraits across all playable editions */
  uniqueCourts: number;
  /** Major Arcana plates across all playable Tarot editions */
  majorArcana: number;
  /** Deck-specific Jokers (2 per playable edition) */
  jokers: number;

  /** Total card fronts across all playable decks plus their deck-specific Jokers */
  uniqueFaces: number;
  /** Bespoke illustrated front centerpiece plates (Aces + Courts + Major Arcana + Jokers) */
  bespokeFrontPlates: number;
  /** Numbered/pip card faces completing the playable decks */
  minorPipFaces: number;

  /** Released card back plates (House + released Signature + Alternate Plates) */
  releasedBacks: number;
  /** Alternate reverse plates across the four deck families */
  alternateBackPlates: number;
  /** In-development teaser card backs selectable at tables */
  previewBacks: number;
  /** All selectable card backs in Backs & Plates */
  selectableBacks: number;

  /** Total front + reverse plates (unique card faces + selectable card backs) */
  totalPlates: number;

  /** Curatorial exhibition walks, ledger ties, and Marked Hands */
  walksCount: number;
  walkPlatesCount: number;
  relationshipsCount: number;
  markedHandsCount: number;
}

function isDeckCourtCard(card: PlayingCard): boolean {
  if (card.isMajorArcana || card.isJoker) return false;
  return isBarajaDeck(card.deckType) ? card.numericValue >= 10 : card.numericValue >= 11;
}

function isDeckAceCard(card: PlayingCard): boolean {
  return !card.isMajorArcana && !card.isJoker && card.numericValue === 1;
}

export function computeCollectionStats(): CollectionStats {
  const cardTableGroups = getCompatibleDeckGroups('cards');
  const playableOptions = cardTableGroups.flatMap((g) => g.options).filter((o) => o.playable);

  const publicPlayingDefs = PUBLIC_DECK_DEFINITIONS.filter((d) => !isTarotDeck(d.id));
  const publicTarotDefs = PUBLIC_DECK_DEFINITIONS.filter((d) => isTarotDeck(d.id));

  let playingDeckCardFaces = 0;
  let playingCourts = 0;
  let playingAces = 0;
  for (const def of publicPlayingDefs) {
    const cards = createDeck(def.id);
    playingDeckCardFaces += cards.length;
    playingCourts += cards.filter(isDeckCourtCard).length;
    playingAces += cards.filter(isDeckAceCard).length;
  }

  let tarotDeckCardFaces = 0;
  let tarotMajors = 0;
  let tarotCourts = 0;
  let tarotAces = 0;
  for (const def of publicTarotDefs) {
    const cards = createDeck(def.id);
    tarotDeckCardFaces += cards.length;
    tarotMajors += cards.filter((c) => Boolean(c.isMajorArcana)).length;
    tarotCourts += cards.filter(isDeckCourtCard).length;
    tarotAces += cards.filter(isDeckAceCard).length;
  }

  const playableDecks = playableOptions.length;
  const houseDecks = PUBLIC_DECK_DEFINITIONS.filter((d) => d.editionTier === 'House Edition').length;
  const releasedSignatureDecks = PUBLIC_DECK_DEFINITIONS.filter(
    (d) => d.editionTier === 'Signature Edition'
  ).length;

  const bespokeAces = playingAces + tarotAces;
  const uniqueCourts = playingCourts + tarotCourts;
  const majorArcana = tarotMajors;
  const jokerBearingDecks = playableOptions.filter(
    (o) => !DECKS_WITHOUT_EXHIBITION_JOKERS.has(o.deck.id)
  ).length;
  const jokers = jokerBearingDecks * EXHIBITION_JOKERS_PER_DECK;

  const uniqueFaces = playingDeckCardFaces + tarotDeckCardFaces + jokers;
  const bespokeFrontPlates = bespokeAces + uniqueCourts + majorArcana + jokers;
  const minorPipFaces = uniqueFaces - bespokeFrontPlates;

  const { alternatePlates } = getGroupedCardBacks();
  const releasedBacks = STANDARD_CARD_BACK_LIST.length;
  const previewBacks = PREVIEW_CARD_BACK_LIST.length;
  const selectableBacks = PUBLIC_CARD_BACK_LIST.length;

  return {
    playableDecks,
    playingDecks: publicPlayingDefs.length,
    tarotDecks: publicTarotDefs.length,
    houseDecks,
    releasedSignatureDecks,
    inDevelopmentDecks: IN_DEVELOPMENT_DECK_IDS.size,
    totalCatalogDecks: DECK_DEFINITIONS.length,
    playingDeckCardFaces,
    playingCourts,
    playingAces,
    tarotDeckCardFaces,
    tarotMajors,
    tarotCourts,
    tarotAces,
    bespokeAces,
    uniqueCourts,
    majorArcana,
    jokers,
    uniqueFaces,
    bespokeFrontPlates,
    minorPipFaces,
    releasedBacks,
    alternateBackPlates: alternatePlates.length,
    previewBacks,
    selectableBacks,
    totalPlates: uniqueFaces + selectableBacks,
    walksCount: EXHIBITION_WALKS.length,
    walkPlatesCount: EXHIBITION_WALKS.reduce((sum, walk) => sum + walk.cardIds.length, 0),
    relationshipsCount: CARD_RELATIONSHIPS.length,
    markedHandsCount: MARKED_HANDS.length,
  };
}

export const COLLECTION_STATS: CollectionStats = computeCollectionStats();
