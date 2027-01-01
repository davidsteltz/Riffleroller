import { getDeckDefinition, isInDevelopmentDeck, type DeckType } from './decks';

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
  | 'mizan'
  | 'edo'
  | 'venetia'
  | 'providence'
  | 'cimarron'
  | 'masorah'
  | 'observatory-52'
  | 'grimm'
  | 'wonderland'
  | 'encore'
  | 'wilder'
  | 'ben-day'
  | 'quiet-hours'
  | 'audubon'
  | 'amenhotep'
  | 'urnes'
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
  | 'ziggurat'
  | 'sweetgrass'
  | 'harvey'
  | 'hesse'
  | 'north-country';

export type CardBackTier = 'House Edition' | 'Signature Edition' | 'Alternate Plate';

export interface CardBackConfig {
  id: CardBackId;
  label: string;
  shortName: string;
  deckOrigin: DeckType;
  originLabel: string;
  tier?: CardBackTier;
  subtitle: string;
  swatchHex: string;
}

function buildOriginLabel(deckOrigin: DeckType, tier: CardBackTier): string {
  const def = getDeckDefinition(deckOrigin);
  return `${def.fullLabel} (${tier})`;
}

export const CARD_BACKS: Record<CardBackId, CardBackConfig> = {
  // --- Standard 52: House Edition & Alternate Plates ---
  standard: {
    id: 'standard',
    label: 'Emerald Filigree',
    shortName: 'Lyon',
    deckOrigin: 'standard',
    originLabel: buildOriginLabel('standard', 'House Edition'),
    tier: 'House Edition',
    subtitle: 'Classic emerald parlor lattice & gold-foil R seal',
    swatchHex: '#0E2B21',
  },
  guilloche: {
    id: 'guilloche',
    label: 'Guilloché Banknote',
    shortName: 'Guilloché',
    deckOrigin: 'standard',
    originLabel: buildOriginLabel('standard', 'Alternate Plate'),
    tier: 'Alternate Plate',
    subtitle: 'Watermarked cream stock, blue lathework & gold foil',
    swatchHex: '#142B47',
  },
  marbled: {
    id: 'marbled',
    label: 'Marbled Endpaper',
    shortName: 'Marbled',
    deckOrigin: 'standard',
    originLabel: buildOriginLabel('standard', 'Alternate Plate'),
    tier: 'Alternate Plate',
    subtitle: 'Hand-marbled sage, peacock mineral flecks & brass',
    swatchHex: '#35534B',
  },

  // --- Standard 52: Signature Editions ---
  wonderland: {
    id: 'wonderland',
    label: 'Watch & Topiary',
    shortName: 'Carroll',
    deckOrigin: 'wonderland',
    originLabel: buildOriginLabel('wonderland', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical Victorian pen-and-ink wood engraving of paradoxical boxwood mazes, impossible staircases, gravity-defying tea, half-painted white roses, concealed Cheshire grin, keyhole worlds, intricate White Rabbit horological watchwork & subtle shimmering filigree threading',
    swatchHex: '#0E282E',
  },
  'thousand-islands': {
    id: 'thousand-islands',
    label: 'Heron & Span',
    shortName: 'River Rat',
    deckOrigin: 'thousand-islands',
    originLabel: buildOriginLabel('thousand-islands', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical river-atlas lithograph of twin Great Blue Herons, steel span & cedar',
    swatchHex: '#1D3347',
  },
  edo: {
    id: 'edo',
    label: 'Lacquer & Pearl',
    shortName: 'Kōrin',
    deckOrigin: 'edo',
    originLabel: buildOriginLabel('edo', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical mirror obsidian lacquer inlaid with iridescent raden cranes, pines, bamboo & raised maki-e gold',
    swatchHex: '#060606',
  },
  cimarron: {
    id: 'cimarron',
    label: 'Tooth & Starfield',
    shortName: 'Cimarron',
    deckOrigin: 'cimarron',
    originLabel: buildOriginLabel('cimarron', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical risograph contours inverting sandstone mesas into a peeled-back Milky Way, Tooth of Time, turquoise & bison',
    swatchHex: '#261D4C',
  },
  'observatory-52': {
    id: 'observatory-52',
    label: 'Orbit & Breezeblock',
    shortName: 'Hale',
    deckOrigin: 'observatory-52',
    originLabel: buildOriginLabel('observatory-52', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical 1960s California lithograph of sunlit breeze-blocks, Googie radar pavilions, palms, Joshua trees, halftone dunes, subtle sky anomalies & malachite transit dial',
    swatchHex: '#2C4464',
  },
  encore: {
    id: 'encore',
    label: 'Giwa & Norigae',
    shortName: 'Dokkaebi',
    deckOrigin: 'encore',
    originLabel: buildOriginLabel('encore', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical Korean giwa eaves, dancheong, dokkaebi mask, white tiger & magpie with plum blossoms, twin ceremonial daggers, silk norigae tassels, luminous waveform horizon & pearlescent lotus medallion',
    swatchHex: '#130B2B',
  },
  wilder: {
    id: 'wilder',
    label: 'Fauna & Bramble',
    shortName: 'Wilder',
    deckOrigin: 'wilder',
    originLabel: buildOriginLabel('wilder', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical woodland fauna & botanical engraving: nesting birds, sleeping fawn, brambles & briar roses · Wild Motherhood',
    swatchHex: '#253523',
  },
  'quiet-hours': {
    id: 'quiet-hours',
    label: 'Lumenfruit & Vine',
    shortName: 'Quiet Hours',
    deckOrigin: 'quiet-hours',
    originLabel: buildOriginLabel('quiet-hours', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical midnight navy botanical vine scrollwork, subtle starlight & glowing amber lantern blossom',
    swatchHex: '#18283B',
  },
  audubon: {
    id: 'audubon',
    label: 'Swan & Magnolia',
    shortName: 'Audubon',
    deckOrigin: 'audubon',
    originLabel: buildOriginLabel('audubon', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical naturalist copperplate & watercolor: trumpeter swans, magnolia blossoms, cattails, sparrows & fanned plumage on laid parchment',
    swatchHex: '#3B563D',
  },
  amenhotep: {
    id: 'amenhotep',
    label: 'Scarab & Lotus',
    shortName: 'Amenhotep',
    deckOrigin: 'amenhotep',
    originLabel: buildOriginLabel('amenhotep', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical Egyptian cloisonné & gilded relief: blue lotus bouquets, winged lapis scarabs, papyrus reeds & turquoise rosette on warm limestone',
    swatchHex: '#265363',
  },
  urnes: {
    id: 'urnes',
    label: 'Stag & Serpent',
    shortName: 'Urnes',
    deckOrigin: 'urnes',
    originLabel: buildOriginLabel('urnes', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical Norse Urnes-style woodcarving & riveted ironwork: leaping bone stags, interlaced serpents, ravens & central knotwork ring on smoked timber',
    swatchHex: '#2B231D',
  },

  // --- Baraja 48: House Edition & Alternate Plates ---
  spanish: {
    id: 'spanish',
    label: 'Crimson Alhambra',
    shortName: 'Majo',
    deckOrigin: 'spanish',
    originLabel: buildOriginLabel('spanish', 'House Edition'),
    tier: 'House Edition',
    subtitle: 'Deep crimson woodblock ornament & gilt border',
    swatchHex: '#460B12',
  },
  azulejo: {
    id: 'azulejo',
    label: 'Azulejo Tilework',
    shortName: 'Azulejo',
    deckOrigin: 'spanish',
    originLabel: buildOriginLabel('spanish', 'Alternate Plate'),
    tier: 'Alternate Plate',
    subtitle: 'Kiln-glazed cobalt & ochre ceramic star-rosettes',
    swatchHex: '#164682',
  },
  courtyard: {
    id: 'courtyard',
    label: 'Courtyard Iron',
    shortName: 'Ironwork',
    deckOrigin: 'spanish',
    originLabel: buildOriginLabel('spanish', 'Alternate Plate'),
    tier: 'Alternate Plate',
    subtitle: 'Burnished-bronze ironwork over earthy terracotta',
    swatchHex: '#9C4B26',
  },

  // --- Baraja 48: Signature Editions ---
  tarija: {
    id: 'tarija',
    label: 'Aguayo & Toqapu',
    shortName: 'Chapaco',
    deckOrigin: 'tarija',
    originLabel: buildOriginLabel('tarija', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical hand-loomed alpaca wool, Andean peaks, saddle-leather Bolivian stones & threaded filigree',
    swatchHex: '#A62639',
  },
  'la-tigra': {
    id: 'la-tigra',
    label: 'Quetzal & Fern',
    shortName: 'Catracho',
    deckOrigin: 'la-tigra',
    originLabel: buildOriginLabel('la-tigra', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical botanical lithograph of limestone step-fretwork, tree ferns, macaw & quetzal plumes, leafy gold embroidery & cerulean sky window',
    swatchHex: '#0B2A1F',
  },
  mizan: {
    id: 'mizan',
    label: 'Shamsa & Girih',
    shortName: 'ميزان',
    deckOrigin: 'mizan',
    originLabel: buildOriginLabel('mizan', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical Abbasid girih strapwork, stepped muqarnas arches & pierced 12-pointed smoked-bronze astrolabe shamsa rosette on bone-ivory cotton-rag margins',
    swatchHex: '#2B5B6E',
  },

  // --- Euchre 24: House Edition & Alternate Plates ---
  euchre: {
    id: 'euchre',
    label: 'Plum Medallion',
    shortName: 'Victoria',
    deckOrigin: 'euchre',
    originLabel: buildOriginLabel('euchre', 'House Edition'),
    tier: 'House Edition',
    subtitle: 'Brocade plum damask & antique gold crest',
    swatchHex: '#260D2E',
  },
  observatory: {
    id: 'observatory',
    label: 'Brass Sextant',
    shortName: 'Sextant',
    deckOrigin: 'euchre',
    originLabel: buildOriginLabel('euchre', 'Alternate Plate'),
    tier: 'Alternate Plate',
    subtitle: 'Brass sextants & spyglasses on turquoise-flecked granite',
    swatchHex: '#1A3437',
  },
  damask: {
    id: 'damask',
    label: 'Parlor Damask',
    shortName: 'Damask',
    deckOrigin: 'euchre',
    originLabel: buildOriginLabel('euchre', 'Alternate Plate'),
    tier: 'Alternate Plate',
    subtitle: 'Plum-charcoal woven damask & four-seat compass roses',
    swatchHex: '#3B2D37',
  },

  // --- Euchre 24: Signature Editions ---
  adirondack: {
    id: 'adirondack',
    label: 'Snowshoe & Birch',
    shortName: 'Barkeater',
    deckOrigin: 'adirondack',
    originLabel: buildOriginLabel('adirondack', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical charcoal linocut, High Peaks skyline & surveyor’s compass on birchwood stock',
    swatchHex: '#1F1B17',
  },
  providence: {
    id: 'providence',
    label: 'Carousel & Wampum',
    shortName: 'Looff',
    deckOrigin: 'providence',
    originLabel: buildOriginLabel('providence', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical storm-navy conservatory arches, tubular quahog wampum, copper-bronze rosettes & ornate top-down gilded carousel ring',
    swatchHex: '#4E2441',
  },

  // --- Tarot 78: House Edition & Alternate Plates ---
  tarot: {
    id: 'tarot',
    label: 'Astral Indigo',
    shortName: 'Virgil',
    deckOrigin: 'tarot',
    originLabel: buildOriginLabel('tarot', 'House Edition'),
    tier: 'House Edition',
    subtitle: '180° symmetrical Arcadian indigo starfield, pierced brass astrolabe bezel & raised gold R',
    swatchHex: '#081A38',
  },
  armillary: {
    id: 'armillary',
    label: 'Armillary Astrolabe',
    shortName: 'Armillary',
    deckOrigin: 'tarot',
    originLabel: buildOriginLabel('tarot', 'Alternate Plate'),
    tier: 'Alternate Plate',
    subtitle: 'Hammered gold-foil celestial rings on midnight linen',
    swatchHex: '#0B1324',
  },
  botanical: {
    id: 'botanical',
    label: 'Botanical Knotwork',
    shortName: 'Botanical',
    deckOrigin: 'tarot',
    originLabel: buildOriginLabel('tarot', 'Alternate Plate'),
    tier: 'Alternate Plate',
    subtitle: '180° symmetrical carved garden-stone sundial, entwined laurel & wild-thorn knotwork',
    swatchHex: '#252F22',
  },

  // --- Tarot 78: Signature Editions & Alternate Plates ---
  thoth: {
    id: 'thoth',
    label: 'Solar Lithograph',
    shortName: 'Ferriss',
    deckOrigin: 'thoth',
    originLabel: buildOriginLabel('thoth', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical stepped brass meridian dial, architectural ziggurat rings & obsidian chevrons',
    swatchHex: '#0B0C0E',
  },
  rose: {
    id: 'rose',
    label: 'Stained-Glass Rose',
    shortName: 'Rose',
    deckOrigin: 'thoth',
    originLabel: buildOriginLabel('thoth', 'Alternate Plate'),
    tier: 'Alternate Plate',
    subtitle: 'Cathedral rose-window facets in vermilion, lapis, teal & ochre over ink-black',
    swatchHex: '#0F0F12',
  },
  alchemical: {
    id: 'alchemical',
    label: 'Prismatic Hexagram',
    shortName: 'Hexagram',
    deckOrigin: 'thoth',
    originLabel: buildOriginLabel('thoth', 'Alternate Plate'),
    tier: 'Alternate Plate',
    subtitle: 'Meridian hexagrams, mineral prism arcs, braided ribbons & elemental marks on plum',
    swatchHex: '#271A31',
  },
  ziggurat: {
    id: 'ziggurat',
    label: "Draftsman's Ziggurat",
    shortName: 'Ziggurat',
    deckOrigin: 'thoth',
    originLabel: buildOriginLabel('thoth', 'Alternate Plate'),
    tier: 'Alternate Plate',
    subtitle: 'Mirrored five-tier ziggurat temples, laurels, colonnades & fine degree ticks',
    swatchHex: '#232F2D',
  },
  venetia: {
    id: 'venetia',
    label: 'Lagoon & Mirror',
    shortName: 'Bauta',
    deckOrigin: 'venetia',
    originLabel: buildOriginLabel('venetia', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical 15th-century Venetian canal arches, Murano millefiori rosettes, oxblood velvet drapes & mercury bezel on aged plaster',
    swatchHex: '#4F171A',
  },
  grimm: {
    id: 'grimm',
    label: 'Raven & Briar',
    shortName: 'Grimm',
    deckOrigin: 'grimm',
    originLabel: buildOriginLabel('grimm', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical 19th-century manuscript folklore woodcut of blackthorn arches, oxblood roses, ravens, lanterns, moths, skeleton keys, sculpted Gothic iron clasp & platinum-gold filigree',
    swatchHex: '#172621',
  },
  masorah: {
    id: 'masorah',
    label: 'Carpet & Seal',
    shortName: 'דוד',
    deckOrigin: 'masorah',
    originLabel: buildOriginLabel('masorah', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical Masoretic carpet-page craft, split pomegranates, micrographic lace & chased silver seal on klaf vellum',
    swatchHex: '#122A56',
  },
  'ben-day': {
    id: 'ben-day',
    label: 'Heroes & Halftone',
    shortName: 'Ben-Day',
    deckOrigin: 'ben-day',
    originLabel: buildOriginLabel('ben-day', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical halftone comic dot columns, ascending heroes & winged gold R hexagram on warm newsprint stock',
    swatchHex: '#B63B6C',
  },
  sweetgrass: {
    id: 'sweetgrass',
    label: 'Braid & Basket',
    shortName: 'Sweetgrass',
    deckOrigin: 'sweetgrass',
    originLabel: buildOriginLabel('sweetgrass', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical braided sweetgrass, Three Sisters, white trillium, wild strawberries, fiddleheads & quillwork basket rosette on birchbark parchment',
    swatchHex: '#5A6D3C',
  },
  harvey: {
    id: 'harvey',
    label: 'Quilt & Silk',
    shortName: 'Harvey',
    deckOrigin: 'harvey',
    originLabel: buildOriginLabel('harvey', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: '180° symmetrical hand-pieced silk starburst in naturally dyed eight-stripe spectrum, stitched ivory-and-gold compass-prism hub, corner sprigs & chevron binding on charcoal-slate linen',
    swatchHex: '#2D2C32',
  },
  hesse: {
    id: 'hesse',
    label: 'Cotton & Line',
    shortName: 'Hesse',
    deckOrigin: 'hesse',
    originLabel: buildOriginLabel('hesse', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: 'Strict 180° blind-deboss compass geometry, champagne-brass hairlines & diamond corner crosses on warm bone cotton rag',
    swatchHex: '#F4F0E6',
  },
  'north-country': {
    id: 'north-country',
    label: 'North Country',
    shortName: 'North Country',
    deckOrigin: 'north-country',
    originLabel: buildOriginLabel('north-country', 'Signature Edition'),
    tier: 'Signature Edition',
    subtitle: 'Midnight Winter Cartography: Black River Valley, Tug Hill bluffs, Adirondack foothills, S-curve river spine, sugar maple & pinecone medallion, 16-point brass compass rose',
    swatchHex: '#0C1422',
  },
};

export const CARD_BACK_LIST: CardBackConfig[] = [
  // Standard 52: House Edition, Alternate Plates, Signature Editions
  CARD_BACKS.standard,
  CARD_BACKS.guilloche,
  CARD_BACKS.marbled,
  CARD_BACKS.wonderland,
  CARD_BACKS['thousand-islands'],
  CARD_BACKS.edo,
  CARD_BACKS.cimarron,
  CARD_BACKS['observatory-52'],
  CARD_BACKS.encore,
  CARD_BACKS.wilder,
  CARD_BACKS['quiet-hours'],
  CARD_BACKS.audubon,
  CARD_BACKS.amenhotep,
  CARD_BACKS.urnes,

  // Baraja 48: House Edition, Alternate Plates, Signature Editions
  CARD_BACKS.spanish,
  CARD_BACKS.azulejo,
  CARD_BACKS.courtyard,
  CARD_BACKS.tarija,
  CARD_BACKS['la-tigra'],
  CARD_BACKS.mizan,

  // Euchre 24: House Edition, Alternate Plates, Signature Editions
  CARD_BACKS.euchre,
  CARD_BACKS.observatory,
  CARD_BACKS.damask,
  CARD_BACKS.adirondack,
  CARD_BACKS.providence,
  CARD_BACKS['north-country'],

  // Tarot 78: House Edition, Alternate Plates, Signature Editions
  CARD_BACKS.tarot,
  CARD_BACKS.armillary,
  CARD_BACKS.botanical,
  CARD_BACKS.thoth,
  CARD_BACKS.rose,
  CARD_BACKS.alchemical,
  CARD_BACKS.ziggurat,
  CARD_BACKS.venetia,
  CARD_BACKS.grimm,
  CARD_BACKS.masorah,
  CARD_BACKS['ben-day'],
  CARD_BACKS.sweetgrass,
  CARD_BACKS.harvey,
  CARD_BACKS.hesse,
];

export const PREVIEW_EDITION_CARD_BACK_ORDER: ReadonlyArray<CardBackId> = [
  // Standard 52
  'edo',
  'observatory-52',
  'encore',
  'wilder',
  'quiet-hours',
  'audubon',
  'amenhotep',
  'urnes',
  // Baraja 48
  'la-tigra',
  // Euchre 24
  'north-country',
  // Tarot 78
  'grimm',
  'masorah',
  'sweetgrass',
  'harvey',
  'hesse',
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
  mizan: 'mizan',
  edo: 'edo',
  venetia: 'venetia',
  providence: 'providence',
  cimarron: 'cimarron',
  masorah: 'masorah',
  'observatory-52': 'observatory-52',
  grimm: 'grimm',
  wonderland: 'wonderland',
  encore: 'encore',
  wilder: 'wilder',
  'ben-day': 'ben-day',
  'quiet-hours': 'quiet-hours',
  audubon: 'audubon',
  amenhotep: 'amenhotep',
  urnes: 'urnes',
  sweetgrass: 'sweetgrass',
  harvey: 'harvey',
  hesse: 'hesse',
  'north-country': 'north-country',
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
