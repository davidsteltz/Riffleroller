import {
  DECK_DEFINITIONS,
  getDeckDefinition,
  isInDevelopmentDeck,
  type DeckDefinition,
  type DeckType,
} from './decks';
import {
  PUBLIC_CARD_BACK_LIST,
  type CardBackConfig,
} from './cardBacks';

export type DeckFormatCode = 'S52' | 'B48' | 'E24' | 'T78';

export type TableDeckContext = 'cards' | 'freestyle' | 'golf' | 'euchre' | 'truco';

export interface CompatibleDeckOption {
  deck: DeckDefinition;
  formatCode: DeckFormatCode;
  playable: boolean;
  inDevelopment: boolean;
}

export interface CompatibleDeckGroup {
  formatCode: DeckFormatCode;
  formatLabel: string;
  options: CompatibleDeckOption[];
}

export interface GroupedCardBacks {
  baseBacks: CardBackConfig[];
  alternatePlates: CardBackConfig[];
}

export interface DeckPlayTarget {
  tableMode: 'golf' | 'euchre' | 'truco' | 'cards';
  deckType: DeckType;
  label: string;
}

export const FORMAT_LABELS: Record<DeckFormatCode, string> = {
  S52: 'Standard 52',
  B48: 'Baraja 48',
  E24: 'Euchre 24',
  T78: 'Tarot 78',
};

const FORMAT_ORDER: ReadonlyArray<DeckFormatCode> = ['S52', 'B48', 'E24', 'T78'];

const TABLE_DEFAULT_DECKS: Record<Exclude<TableDeckContext, 'cards' | 'freestyle'>, DeckType> = {
  golf: 'standard',
  euchre: 'euchre',
  truco: 'spanish',
};

export function getDeckFormatCode(deck: DeckDefinition | DeckType): DeckFormatCode {
  const def = typeof deck === 'string' ? getDeckDefinition(deck) : deck;
  if (def.formatSubtitle === 'Euchre 24' || def.cardCount === 24) return 'E24';
  if (def.formatSubtitle === 'Baraja 48' || def.cardCount === 48) return 'B48';
  if (def.formatSubtitle === 'Tarot 78' || def.cardCount === 78) return 'T78';
  return 'S52';
}

export function getCompatibleFormatForTable(tableContext: TableDeckContext): DeckFormatCode | null {
  switch (tableContext) {
    case 'euchre':
      return 'E24';
    case 'truco':
      return 'B48';
    case 'golf':
      return 'S52';
    case 'cards':
    case 'freestyle':
    default:
      return null;
  }
}

export function getTableDeckFormatLabel(tableContext: TableDeckContext): string {
  const format = getCompatibleFormatForTable(tableContext);
  return format ? FORMAT_LABELS[format] : 'All Formats';
}

/**
 * Returns compatible decks for the given table context, sourced strictly from
 * DECK_DEFINITIONS. Released (playable) decks appear before in-development decks
 * within each format group so game tables never silently deal unbuilt artwork.
 */
export function getCompatibleDecksForTable(tableContext: TableDeckContext): CompatibleDeckOption[] {
  const requiredFormat = getCompatibleFormatForTable(tableContext);
  const matching = DECK_DEFINITIONS.filter((def) =>
    requiredFormat ? getDeckFormatCode(def) === requiredFormat : true
  ).map<CompatibleDeckOption>((def) => {
    const inDev = isInDevelopmentDeck(def.id);
    return {
      deck: def,
      formatCode: getDeckFormatCode(def),
      playable: !inDev,
      inDevelopment: inDev,
    };
  });

  // Sort playable first, preserving authoritative registry order inside each bucket
  return matching.sort((a, b) => {
    const fmtDiff = FORMAT_ORDER.indexOf(a.formatCode) - FORMAT_ORDER.indexOf(b.formatCode);
    if (fmtDiff !== 0) return fmtDiff;
    if (a.playable !== b.playable) return a.playable ? -1 : 1;
    const tierRank = (def: DeckDefinition) => (def.editionTier === 'House Edition' ? 0 : 1);
    return tierRank(a.deck) - tierRank(b.deck);
  });
}

export function getCompatibleDeckGroups(tableContext: TableDeckContext): CompatibleDeckGroup[] {
  const options = getCompatibleDecksForTable(tableContext);
  const groups: CompatibleDeckGroup[] = [];
  for (const code of FORMAT_ORDER) {
    const bucket = options.filter((opt) => opt.formatCode === code);
    if (bucket.length > 0) {
      groups.push({
        formatCode: code,
        formatLabel: FORMAT_LABELS[code],
        options: bucket,
      });
    }
  }
  return groups;
}

/**
 * Splits public card backs into House/Signature base backs and Alternate Plates.
 * Strictly sourced from PUBLIC_CARD_BACK_LIST so unpublished backs remain hidden.
 */
export function getGroupedCardBacks(): GroupedCardBacks {
  const baseBacks: CardBackConfig[] = [];
  const alternatePlates: CardBackConfig[] = [];
  for (const back of PUBLIC_CARD_BACK_LIST) {
    if (back.tier === 'Alternate Plate') {
      alternatePlates.push(back);
    } else {
      baseBacks.push(back);
    }
  }
  return { baseBacks, alternatePlates };
}

/**
 * Resolves a table-safe playable DeckType for the active table context.
 * Incompatible or in-development decks fall back to the table's House Edition deck.
 */
export function resolveDeckForTable(tableContext: TableDeckContext, deckType: DeckType): DeckType {
  const inDev = isInDevelopmentDeck(deckType);
  if (tableContext === 'cards' || tableContext === 'freestyle') {
    return inDev ? 'standard' : deckType;
  }
  const required = getCompatibleFormatForTable(tableContext);
  if (!inDev && getDeckFormatCode(deckType) === required) {
    return deckType;
  }
  return TABLE_DEFAULT_DECKS[tableContext];
}

/**
 * Resolves the best compatible game table when clicking "Play" on a deck in the Gallery Hall.
 */
export function getPlayTargetForDeck(deckType: DeckType): DeckPlayTarget {
  const format = getDeckFormatCode(deckType);
  switch (format) {
    case 'E24':
      return { tableMode: 'euchre', deckType, label: 'Euchre' };
    case 'B48':
      return { tableMode: 'truco', deckType, label: 'Truco' };
    case 'S52':
      return { tableMode: 'golf', deckType, label: '9-Card Golf' };
    case 'T78':
    default:
      return { tableMode: 'cards', deckType, label: 'Card Table' };
  }
}

export function getDeckSubtitleText(def: DeckDefinition): string {
  if (def.lang === 'he' && def.transliteration) {
    return `(${def.transliteration}) · ${def.originName}, ${def.formatSubtitle}`;
  }
  if (def.lang === 'ar' && def.nativeLabel) {
    return `(${def.nativeLabel}) · ${def.originName}, ${def.formatSubtitle}`;
  }
  if (def.label === def.originName) {
    return def.formatSubtitle;
  }
  return `${def.originName} · ${def.formatSubtitle}`;
}
