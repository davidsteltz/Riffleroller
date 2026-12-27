import { isInDevelopmentDeck, type DeckType } from './decks';

/**
 * Extensible card back identifier.
 * Includes the native deck classics plus bespoke variant engravings,
 * selectable freely across solo and live card tables.
 */
export type CardBackId =
  | 'standard'
  | 'guilloche'
  | 'marbled'
  | 'adirondack'
  | 'thousand-islands'
  | 'tarija'
  | 'la-tigra'
  | 'edo'
  | 'venetia'
  | 'providence'
  | 'cimarron'
  | 'masorah'
  | 'observatory-52'
  | 'grimm'
  | 'wonderland'
  | 'encore'
  | 'spanish'
  | 'azulejo'
  | 'courtyard'
  | 'euchre'
  | 'observatory'
  | 'damask'
  | 'tarot'
  | 'armillary'
  | 'botanical'
  | 'thoth'
  | 'rose'
  | 'alchemical'
  | 'ziggurat';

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
  // Deck 1: French · Standard 52
  standard: {
    id: 'standard',
    label: 'Emerald Filigree',
    shortName: 'Filigree',
    deckOrigin: 'standard',
    originLabel: 'French · Standard 52',
    subtitle: 'Classic emerald parlor lattice & gold-foil R seal',
    swatchHex: '#0E2B21',
  },
  guilloche: {
    id: 'guilloche',
    label: 'Guilloché Banknote',
    shortName: 'Guilloché',
    deckOrigin: 'standard',
    originLabel: 'French · Standard 52',
    subtitle: 'Watermarked cream stock, blue lathework & gold foil',
    swatchHex: '#142B47',
  },
  marbled: {
    id: 'marbled',
    label: 'Marbled Endpaper',
    shortName: 'Marbled',
    deckOrigin: 'standard',
    originLabel: 'French · Standard 52',
    subtitle: 'Hand-marbled sage, peacock mineral flecks & brass',
    swatchHex: '#35534B',
  },

  // Deck 1B: Adirondack · Standard 52 (Charcoal & Ink Monochrome)
  adirondack: {
    id: 'adirondack',
    label: 'Snowshoe & Birch',
    shortName: 'Birch',
    deckOrigin: 'adirondack',
    originLabel: 'Adirondack · Standard 52',
    subtitle: '180° symmetrical charcoal linocut, High Peaks skyline & surveyor’s compass on birchwood stock',
    swatchHex: '#1F1B17',
  },

  // Deck 1C: Thousand Islands · Standard 52 (Freshwater River-Atlas Lithograph)
  'thousand-islands': {
    id: 'thousand-islands',
    label: 'Heron & Span',
    shortName: 'Mille-Îles',
    deckOrigin: 'thousand-islands',
    originLabel: 'Thousand Islands · Standard 52',
    subtitle: '180° symmetrical river-atlas lithograph of twin Great Blue Herons, steel span & cedar',
    swatchHex: '#1D3347',
  },

  // Deck 1D: Tarija · Standard 52 (Bolivian Andes & Chapaco Textile Edition)
  tarija: {
    id: 'tarija',
    label: 'Aguayo & Toqapu',
    shortName: 'Aguayo',
    deckOrigin: 'tarija',
    originLabel: 'Tarija · Standard 52',
    subtitle: '180° symmetrical hand-loomed alpaca wool, Andean peaks, saddle-leather Bolivian stones & threaded filigree',
    swatchHex: '#A62639',
  },

  // Deck 1E: La Tigra · Standard 52 (Honduran Cloud-Forest Botanical Lithograph Edition)
  'la-tigra': {
    id: 'la-tigra',
    label: 'Quetzal & Fern',
    shortName: 'La Tigra',
    deckOrigin: 'la-tigra',
    originLabel: 'La Tigra · Standard 52',
    subtitle: '180° symmetrical botanical lithograph of limestone step-fretwork, tree ferns, macaw & quetzal plumes, leafy gold embroidery & cerulean sky window',
    swatchHex: '#0B2A1F',
  },

  // Deck 1F: Edo · Standard 52 (Silk-Road by Midnight Lacquer Edition)
  edo: {
    id: 'edo',
    label: 'Raden Urushi',
    shortName: 'Edo',
    deckOrigin: 'edo',
    originLabel: 'Edo · Standard 52',
    subtitle: '180° symmetrical mirror obsidian lacquer inlaid with iridescent raden cranes, pines, bamboo & raised maki-e gold',
    swatchHex: '#060606',
  },

  // Deck 1G: Venetia · Standard 52 (Candlelit Venetian Lagoon Mystery Edition)
  venetia: {
    id: 'venetia',
    label: 'Lagoon & Mirror',
    shortName: 'Venetia',
    deckOrigin: 'venetia',
    originLabel: 'Venetia · Standard 52',
    subtitle: '180° symmetrical Gothic canal arches, Murano millefiori rosettes, velvet oxblood drapes & mercury bezel on aged plaster',
    swatchHex: '#4F171A',
  },

  // Deck 1H: Providence · Standard 52 (New England Artisan, Gilded Newport & Wampum Heritage)
  providence: {
    id: 'providence',
    label: 'Wampum & Cupola',
    shortName: 'Providence',
    deckOrigin: 'providence',
    originLabel: 'Providence · Standard 52',
    subtitle: '180° symmetrical storm-navy conservatory arches, tubular quahog wampum, copper-bronze rosettes & ornate top-down gilded carousel ring',
    swatchHex: '#4E2441',
  },

  // Deck 1I: Cimarron · Standard 52 (Sun-Bleached CO/NM High Desert to Alpine Kaleidoscope)
  cimarron: {
    id: 'cimarron',
    label: 'Tooth & Starfield',
    shortName: 'Cimarron',
    deckOrigin: 'cimarron',
    originLabel: 'Cimarron · Standard 52',
    subtitle: '180° symmetrical risograph contours inverting sandstone mesas into a peeled-back Milky Way, Tooth of Time, turquoise & bison',
    swatchHex: '#261D4C',
  },

  // Deck 1J: Masorah · Standard 52 (Illuminated Sefer Torah & Sephardic Carpet-Page Edition)
  masorah: {
    id: 'masorah',
    label: 'Carpet & Seal',
    shortName: 'Masorah',
    deckOrigin: 'masorah',
    originLabel: 'Masorah · Standard 52',
    subtitle: '180° symmetrical Sephardic carpet-page geometry, split pomegranates, micrographic lace & chased silver seal on klaf vellum',
    swatchHex: '#122A56',
  },

  // Deck 1K: Observatory · Standard 52 (Acid-Washed 1960s California Space-Age Edition)
  'observatory-52': {
    id: 'observatory-52',
    label: 'Orbit & Breeze-Block',
    shortName: 'Observatory',
    deckOrigin: 'observatory-52',
    originLabel: 'Observatory · Standard 52',
    subtitle: '180° symmetrical 1960s California lithograph of sunlit breeze-blocks, Googie radar pavilions, palms, Joshua trees, halftone dunes, subtle sky anomalies & malachite transit dial',
    swatchHex: '#2C4464',
  },

  // Deck 1L: Grimm · Standard 52 (Classic Black Forest Woodcut Engraving Edition)
  grimm: {
    id: 'grimm',
    label: 'Blackthorn & Clasp',
    shortName: 'Grimm',
    deckOrigin: 'grimm',
    originLabel: 'Grimm · Standard 52',
    subtitle: '180° symmetrical 19th-century German woodcut engraving of blackthorn arches, oxblood roses, ravens, lanterns, moths, skeleton keys, faint sky glyphs, sculpted Gothic iron clasp & shimmering platinum-gold filigree',
    swatchHex: '#172621',
  },

  // Deck 1M: Wonderland · Standard 52 (Classic Victorian Pen-and-Ink Wood Engraving Edition)
  wonderland: {
    id: 'wonderland',
    label: 'Topiary & Pocket-Watch',
    shortName: 'Wonderland',
    deckOrigin: 'wonderland',
    originLabel: 'Wonderland · Standard 52',
    subtitle: '180° symmetrical Victorian pen-and-ink wood engraving of paradoxical boxwood mazes, impossible staircases, gravity-defying tea, half-painted white roses, concealed Cheshire grin, keyhole worlds, intricate White Rabbit horological watchwork & subtle shimmering filigree threading',
    swatchHex: '#0E282E',
  },

  // Deck 1N: Midnight Encore · Standard 52 (Korean Royal Najeonchilgi Lacquerware & Celestial Astronomer Edition)
  encore: {
    id: 'encore',
    label: 'Giwa & Norigae',
    shortName: 'Encore',
    deckOrigin: 'encore',
    originLabel: 'Midnight Encore · Standard 52',
    subtitle: '180° symmetrical Korean royal najeonchilgi lacquerware & astronomical artifact: mineral-painted dancheong giwa eaves, carved changhoji lattice with mother-of-pearl clouds, woven maedeup silk tassels, flowing Eunhasu celestial river & constellations, engraved twin swords behind pearl peony-hibiscus crests, ceremonial gilt-bronze mirror seal & subtle iridescent hairline occult-glamour foil marks',
    swatchHex: '#130B2B',
  },

  // Deck 2: Spanish · Baraja 48
  spanish: {
    id: 'spanish',
    label: 'Crimson Alhambra',
    shortName: 'Crimson',
    deckOrigin: 'spanish',
    originLabel: 'Spanish · Baraja 48',
    subtitle: 'Deep crimson woodblock ornament & gilt border',
    swatchHex: '#460B12',
  },
  azulejo: {
    id: 'azulejo',
    label: 'Azulejo Tilework',
    shortName: 'Azulejo',
    deckOrigin: 'spanish',
    originLabel: 'Spanish · Baraja 48',
    subtitle: 'Kiln-glazed cobalt & ochre ceramic star-rosettes',
    swatchHex: '#164682',
  },
  courtyard: {
    id: 'courtyard',
    label: 'Courtyard Iron',
    shortName: 'Ironwork',
    deckOrigin: 'spanish',
    originLabel: 'Spanish · Baraja 48',
    subtitle: 'Burnished-bronze ironwork over earthy terracotta',
    swatchHex: '#9C4B26',
  },

  // Deck 3: Victorian · Euchre 24
  euchre: {
    id: 'euchre',
    label: 'Royal Plum',
    shortName: 'Plum',
    deckOrigin: 'euchre',
    originLabel: 'Victorian · Euchre 24',
    subtitle: 'Brocade plum damask & antique gold crest',
    swatchHex: '#260D2E',
  },
  observatory: {
    id: 'observatory',
    label: 'Brass Observatory',
    shortName: 'Observatory',
    deckOrigin: 'euchre',
    originLabel: 'Victorian · Euchre 24',
    subtitle: 'Brass sextants & spyglasses on turquoise-flecked granite',
    swatchHex: '#1A3437',
  },
  damask: {
    id: 'damask',
    label: 'Parlor Damask',
    shortName: 'Damask',
    deckOrigin: 'euchre',
    originLabel: 'Victorian · Euchre 24',
    subtitle: 'Plum-charcoal woven damask & four-seat compass roses',
    swatchHex: '#3B2D37',
  },

  // Deck 4: Pastoral · Tarot 78
  tarot: {
    id: 'tarot',
    label: 'Astral Indigo',
    shortName: 'Astral',
    deckOrigin: 'tarot',
    originLabel: 'Pastoral · Tarot 78',
    subtitle: '180° symmetrical celestial indigo starfield, pierced brass astrolabe bezel & raised gold R',
    swatchHex: '#081A38',
  },
  armillary: {
    id: 'armillary',
    label: 'Armillary Astrolabe',
    shortName: 'Armillary',
    deckOrigin: 'tarot',
    originLabel: 'Pastoral · Tarot 78',
    subtitle: 'Hammered gold-foil celestial rings on midnight linen',
    swatchHex: '#0B1324',
  },
  botanical: {
    id: 'botanical',
    label: 'Botanical Knotwork',
    shortName: 'Botanical',
    deckOrigin: 'tarot',
    originLabel: 'Pastoral · Tarot 78',
    subtitle: '180° symmetrical carved garden-stone sundial, entwined laurel & wild-thorn knotwork',
    swatchHex: '#252F22',
  },

  // Deck 5: Deco · Tarot 78
  thoth: {
    id: 'thoth',
    label: 'Solar Lithograph',
    shortName: 'Solar',
    deckOrigin: 'thoth',
    originLabel: 'Deco · Tarot 78',
    subtitle: '180° symmetrical stepped Art Deco ziggurat dial, brass meridian rings & obsidian chevrons',
    swatchHex: '#0B0C0E',
  },
  rose: {
    id: 'rose',
    label: 'Stained-Glass Rose',
    shortName: 'Rose',
    deckOrigin: 'thoth',
    originLabel: 'Deco · Tarot 78',
    subtitle: 'Cathedral rose-window facets in vermilion, lapis, teal & ochre over ink-black',
    swatchHex: '#0F0F12',
  },
  alchemical: {
    id: 'alchemical',
    label: 'Alchemical Armillary',
    shortName: 'Armillary',
    deckOrigin: 'thoth',
    originLabel: 'Deco · Tarot 78',
    subtitle: 'Abstract hexagrams, mineral prism arcs, braided ribbons & alchemical glyphs on plum',
    swatchHex: '#271A31',
  },
  ziggurat: {
    id: 'ziggurat',
    label: "Draftsman's Ziggurat",
    shortName: 'Ziggurat',
    deckOrigin: 'thoth',
    originLabel: 'Deco · Tarot 78',
    subtitle: 'Mirrored five-tier ziggurat temples, laurels, Escher colonnades & coded ticks',
    swatchHex: '#232F2D',
  },
};

export const CARD_BACK_LIST: CardBackConfig[] = [
  CARD_BACKS.standard,
  CARD_BACKS.guilloche,
  CARD_BACKS.marbled,
  CARD_BACKS.adirondack,
  CARD_BACKS['thousand-islands'],
  CARD_BACKS.tarija,
  CARD_BACKS['la-tigra'],
  CARD_BACKS.edo,
  CARD_BACKS.venetia,
  CARD_BACKS.providence,
  CARD_BACKS.cimarron,
  CARD_BACKS.masorah,
  CARD_BACKS['observatory-52'],
  CARD_BACKS.grimm,
  CARD_BACKS.wonderland,
  CARD_BACKS.encore,
  CARD_BACKS.spanish,
  CARD_BACKS.azulejo,
  CARD_BACKS.courtyard,
  CARD_BACKS.euchre,
  CARD_BACKS.observatory,
  CARD_BACKS.damask,
  CARD_BACKS.tarot,
  CARD_BACKS.armillary,
  CARD_BACKS.botanical,
  CARD_BACKS.thoth,
  CARD_BACKS.rose,
  CARD_BACKS.alchemical,
  CARD_BACKS.ziggurat,
];

export const PREVIEW_EDITION_CARD_BACK_ORDER: ReadonlyArray<CardBackId> = [
  'wonderland',
  'grimm',
  'la-tigra',
  'observatory-52',
  'masorah',
  'cimarron',
  'providence',
  'venetia',
  'edo',
  'tarija',
  'thousand-islands',
  'adirondack',
];

export function isPreviewEditionCardBack(cardBack: CardBackId): boolean {
  return isInDevelopmentDeck(CARD_BACKS[cardBack].deckOrigin);
}

export const STANDARD_CARD_BACK_LIST: CardBackConfig[] = CARD_BACK_LIST.filter(
  (back) => !isInDevelopmentDeck(back.deckOrigin)
);

export const PREVIEW_CARD_BACK_LIST: CardBackConfig[] = PREVIEW_EDITION_CARD_BACK_ORDER.map(
  (id) => CARD_BACKS[id]
);

export const PUBLIC_CARD_BACK_LIST: CardBackConfig[] = [
  ...STANDARD_CARD_BACK_LIST,
  ...PREVIEW_CARD_BACK_LIST,
];

export const DECK_DEFAULT_CARD_BACKS: Record<DeckType, CardBackId> = {
  standard: 'standard',
  adirondack: 'adirondack',
  'thousand-islands': 'thousand-islands',
  tarija: 'tarija',
  'la-tigra': 'la-tigra',
  edo: 'edo',
  venetia: 'venetia',
  providence: 'providence',
  cimarron: 'cimarron',
  masorah: 'masorah',
  'observatory-52': 'observatory-52',
  grimm: 'grimm',
  wonderland: 'wonderland',
  encore: 'encore',
  spanish: 'spanish',
  tarot: 'tarot',
  thoth: 'thoth',
  euchre: 'euchre',
};

export function isValidCardBackId(value: unknown): value is CardBackId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(CARD_BACKS, value);
}

export function resolvePublicCardBackId(cardBack: CardBackId): CardBackId {
  return PUBLIC_CARD_BACK_LIST.some((b) => b.id === cardBack) ? cardBack : 'standard';
}

export function resolveCardBackForDeck(
  deckType: DeckType,
  manualCardBack: CardBackId,
  matchDeckCardBack: boolean
): CardBackId {
  return matchDeckCardBack ? DECK_DEFAULT_CARD_BACKS[deckType] : manualCardBack;
}
