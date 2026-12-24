import type { DeckType } from './decks';

/**
 * Extensible card back identifier.
 * Future bespoke variant backs for any deck can be added here alongside
 * matching artwork entries in `CardVisual.tsx`.
 */
export type CardBackId = 'standard' | 'spanish' | 'tarot' | 'euchre';

export interface CardBackConfig {
  id: CardBackId;
  label: string;
  shortName: string;
  deckOrigin: DeckType;
  originLabel: string;
  subtitle: string;
  swatchHex: string;
}

export const CARD_BACKS: Record<CardBackId, CardBackConfig> = {
  standard: {
    id: 'standard',
    label: 'Emerald Filigree',
    shortName: 'Filigree',
    deckOrigin: 'standard',
    originLabel: 'Standard 52',
    subtitle: 'Classic emerald parlor lattice & gold-foil R seal',
    swatchHex: '#0E2B21',
  },
  spanish: {
    id: 'spanish',
    label: 'Crimson Alhambra',
    shortName: 'Crimson',
    deckOrigin: 'spanish',
    originLabel: 'Spanish 48',
    subtitle: 'Deep crimson woodblock ornament & gilt border',
    swatchHex: '#460B12',
  },
  tarot: {
    id: 'tarot',
    label: 'Astral Indigo',
    shortName: 'Astral',
    deckOrigin: 'tarot',
    originLabel: 'Tarot 78',
    subtitle: 'Celestial indigo starfield & gilded compass frame',
    swatchHex: '#081A38',
  },
  euchre: {
    id: 'euchre',
    label: 'Royal Plum',
    shortName: 'Plum',
    deckOrigin: 'euchre',
    originLabel: 'Euchre 24',
    subtitle: 'Brocade plum damask & antique gold crest',
    swatchHex: '#260D2E',
  },
};

export const CARD_BACK_LIST: CardBackConfig[] = [
  CARD_BACKS.standard,
  CARD_BACKS.spanish,
  CARD_BACKS.tarot,
  CARD_BACKS.euchre,
];

export const DECK_DEFAULT_CARD_BACKS: Record<DeckType, CardBackId> = {
  standard: 'standard',
  spanish: 'spanish',
  tarot: 'tarot',
  euchre: 'euchre',
};

export function isValidCardBackId(value: unknown): value is CardBackId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(CARD_BACKS, value);
}

export function resolveCardBackForDeck(
  deckType: DeckType,
  manualCardBack: CardBackId,
  matchDeckCardBack: boolean
): CardBackId {
  return matchDeckCardBack ? DECK_DEFAULT_CARD_BACKS[deckType] : manualCardBack;
}
