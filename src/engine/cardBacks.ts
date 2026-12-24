import type { DeckType } from './decks';

/**
 * Extensible card back identifier.
 * Includes the 4 native deck classics plus 8 bespoke variant engravings
 * (2 per deck), selectable freely across solo and live card tables.
 */
export type CardBackId =
  | 'standard'
  | 'guilloche'
  | 'marbled'
  | 'spanish'
  | 'azulejo'
  | 'courtyard'
  | 'euchre'
  | 'observatory'
  | 'damask'
  | 'tarot'
  | 'armillary'
  | 'botanical';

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
  // Deck 1: Standard 52
  standard: {
    id: 'standard',
    label: 'Emerald Filigree',
    shortName: 'Filigree',
    deckOrigin: 'standard',
    originLabel: 'Standard 52',
    subtitle: 'Classic emerald parlor lattice & gold-foil R seal',
    swatchHex: '#0E2B21',
  },
  guilloche: {
    id: 'guilloche',
    label: 'Guilloché Banknote',
    shortName: 'Guilloché',
    deckOrigin: 'standard',
    originLabel: 'Standard 52',
    subtitle: 'Engraved Prussian-blue lathe rosettes on cream stock',
    swatchHex: '#142B47',
  },
  marbled: {
    id: 'marbled',
    label: 'Marbled Endpaper',
    shortName: 'Marbled',
    deckOrigin: 'standard',
    originLabel: 'Standard 52',
    subtitle: 'Hand-marbled sage, slate teal & antique brass veins',
    swatchHex: '#35534B',
  },

  // Deck 2: Spanish 48 (Truco)
  spanish: {
    id: 'spanish',
    label: 'Crimson Alhambra',
    shortName: 'Crimson',
    deckOrigin: 'spanish',
    originLabel: 'Spanish 48',
    subtitle: 'Deep crimson woodblock ornament & gilt border',
    swatchHex: '#460B12',
  },
  azulejo: {
    id: 'azulejo',
    label: 'Azulejo Tilework',
    shortName: 'Azulejo',
    deckOrigin: 'spanish',
    originLabel: 'Spanish 48',
    subtitle: 'Iberian cobalt & burnt-ochre ceramic star-rosettes',
    swatchHex: '#164682',
  },
  courtyard: {
    id: 'courtyard',
    label: 'Courtyard Iron',
    shortName: 'Ironwork',
    deckOrigin: 'spanish',
    originLabel: 'Spanish 48',
    subtitle: 'Andalusian wrought-iron lattice on terracotta crimson',
    swatchHex: '#6D2416',
  },

  // Deck 3: Euchre 24
  euchre: {
    id: 'euchre',
    label: 'Royal Plum',
    shortName: 'Plum',
    deckOrigin: 'euchre',
    originLabel: 'Euchre 24',
    subtitle: 'Brocade plum damask & antique gold crest',
    swatchHex: '#260D2E',
  },
  observatory: {
    id: 'observatory',
    label: 'Brass Observatory',
    shortName: 'Star Chart',
    deckOrigin: 'euchre',
    originLabel: 'Euchre 24',
    subtitle: 'Engraved gold meridian arcs & constellations on navy',
    swatchHex: '#0C1A34',
  },
  damask: {
    id: 'damask',
    label: 'Parlor Damask',
    shortName: 'Damask',
    deckOrigin: 'euchre',
    originLabel: 'Euchre 24',
    subtitle: 'Plum-charcoal woven damask & four-seat compass roses',
    swatchHex: '#3B2D37',
  },

  // Deck 4: Tarot 78
  tarot: {
    id: 'tarot',
    label: 'Astral Indigo',
    shortName: 'Astral',
    deckOrigin: 'tarot',
    originLabel: 'Tarot 78',
    subtitle: 'Celestial indigo starfield & gilded compass frame',
    swatchHex: '#081A38',
  },
  armillary: {
    id: 'armillary',
    label: 'Armillary Astrolabe',
    shortName: 'Armillary',
    deckOrigin: 'tarot',
    originLabel: 'Tarot 78',
    subtitle: 'Interlocking brass celestial rings & mirrored crescents',
    swatchHex: '#0B1324',
  },
  botanical: {
    id: 'botanical',
    label: 'Botanical Knotwork',
    shortName: 'Botanical',
    deckOrigin: 'tarot',
    originLabel: 'Tarot 78',
    subtitle: 'Gilded olive, laurel & wildflower symmetrical knotwork',
    swatchHex: '#1D2216',
  },
};

export const CARD_BACK_LIST: CardBackConfig[] = [
  CARD_BACKS.standard,
  CARD_BACKS.guilloche,
  CARD_BACKS.marbled,
  CARD_BACKS.spanish,
  CARD_BACKS.azulejo,
  CARD_BACKS.courtyard,
  CARD_BACKS.euchre,
  CARD_BACKS.observatory,
  CARD_BACKS.damask,
  CARD_BACKS.tarot,
  CARD_BACKS.armillary,
  CARD_BACKS.botanical,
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
