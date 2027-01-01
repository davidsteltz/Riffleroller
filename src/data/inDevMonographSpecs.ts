import type { DeckType } from '../engine/decks';

export type InDevDeckType =
  | 'edo'
  | 'observatory-52'
  | 'encore'
  | 'wilder'
  | 'quiet-hours'
  | 'audubon'
  | 'amenhotep'
  | 'urnes'
  | 'la-tigra'
  | 'grimm'
  | 'masorah'
  | 'sweetgrass'
  | 'harvey'
  | 'hesse'
  | 'north-country';

export interface MonographPaletteToken {
  name: string;
  role: string;
  hex: string;
  textDark: boolean;
}

export interface MonographSuitGlyphSpec {
  suit: string;
  summary: string;
}

export interface InDevMonographSpec {
  deckType: InDevDeckType;
  slug: string;
  title: string;
  format: string;
  stage: 'I' | 'II';
  statusLabel: string;
  shortBadge: string;
  backAssetPath: string;
  backDimensions: string;
  conceptBlurb: string;
  suitSectionHeading: string;
  palette: ReadonlyArray<MonographPaletteToken>;
  suits: ReadonlyArray<MonographSuitGlyphSpec>;
}

export const IN_DEV_MONOGRAPH_SPECS: Record<InDevDeckType, InDevMonographSpec> = {
  edo: {
    deckType: 'edo',
    slug: 'korin',
    title: 'Kōrin — Lacquer & Pearl',
    format: 'Standard 52 (S52)',
    stage: 'II',
    statusLabel: 'In Development · Stage II (Faces Pending)',
    shortBadge: 'Stage II · Faces Pending',
    backAssetPath: '/assets/aistudio/Card_Back_afb34b71.png',
    backDimensions: '1024×1536 (2:3) · 180° Symmetrical · Mirror Obsidian',
    conceptBlurb:
      'Iridescent raden shell cranes, weeping pines, and openwork taiko-bashi bridges inlaid in mirror-black urushi lacquer around a raised gold maki-e seal.',
    suitSectionHeading: 'Raden & Maki-e Suit Glyphs',
    palette: [
      { name: 'Urushi', role: 'Mirror black lacquer', hex: '#080808', textDark: false },
      { name: 'Maki-e', role: 'Raised gold lacquer', hex: '#D9B25F', textDark: true },
      { name: 'Raden', role: 'Inlaid abalone shell', hex: '#8FD3C7', textDark: true },
      { name: 'Vermilion', role: 'Hanko & crane seal', hex: '#C23B2B', textDark: false },
    ],
    suits: [
      { suit: 'Spades', summary: 'Tapered blade + gold crane rib' },
      { suit: 'Hearts', summary: 'Vermilion lantern + gold calyx' },
      { suit: 'Clubs', summary: 'Three-node bamboo + pine trefoil' },
      { suit: 'Diamonds', summary: 'Cut abalone + maki-e moon ring' },
    ],
  },
  'observatory-52': {
    deckType: 'observatory-52',
    slug: 'hale',
    title: 'Hale — Orbit & Breezeblock',
    format: 'Standard 52 (S52)',
    stage: 'II',
    statusLabel: 'In Development · Stage II (Faces Pending)',
    shortBadge: 'Stage II · Faces Pending',
    backAssetPath: 'src/assets/images/observatory_card_back.svg',
    backDimensions: '848×1264 Vector SVG · 180° Symmetrical · Dune Sand',
    conceptBlurb:
      'Acid-washed 1960s California offset lithograph & Ben-Day halftone — cast breeze-block geometry, Googie radar arches, and orbital ellipses around a malachite dial.',
    suitSectionHeading: 'Googie & Transit Suit Glyphs',
    palette: [
      { name: 'Dune Sand', role: 'Sun-bleached stock', hex: '#F6E6C8', textDark: true },
      { name: 'Chalk Cobalt', role: 'Desert night & R seal', hex: '#2C4464', textDark: false },
      { name: 'Terracotta', role: 'Clay mesa & coral ink', hex: '#C86D51', textDark: false },
      { name: 'Malachite', role: 'Enamel vernier dial', hex: '#4AA095', textDark: true },
    ],
    suits: [
      { suit: 'Spades', summary: 'Parabolic dish + transit tripod' },
      { suit: 'Hearts', summary: 'Desert dome + starburst flare' },
      { suit: 'Clubs', summary: 'Interlocked breezeblock rings' },
      { suit: 'Diamonds', summary: 'Eccentric orbit + vernier core' },
    ],
  },
  encore: {
    deckType: 'encore',
    slug: 'dokkaebi',
    title: 'Dokkaebi — Giwa & Norigae',
    format: 'Standard 52 (S52)',
    stage: 'II',
    statusLabel: 'In Development · Stage II (Faces Pending)',
    shortBadge: 'Stage II · Faces Pending',
    backAssetPath: '/assets/aistudio/Card_Back_84674634.png',
    backDimensions: '1024×1536 (2:3) · 180° Symmetrical · Plum Obsidian',
    conceptBlurb:
      'Metallic foil-stamped nocturnal screenprint on midnight-plum obsidian — curved dancheong giwa eaves, baekho tiger, braided norigae silk, and pearlescent lotus heart.',
    suitSectionHeading: 'Dancheong & Norigae Suit Glyphs',
    palette: [
      { name: 'Obsidian', role: 'Midnight-plum stock', hex: '#180929', textDark: false },
      { name: 'Pearl Foil', role: 'Iridescent lotus seal', hex: '#E4DCF0', textDark: true },
      { name: 'Dancheong', role: 'Norigae magenta silk', hex: '#D64586', textDark: false },
      { name: 'Celadon', role: 'Teal wave & brackets', hex: '#52B7C8', textDark: true },
    ],
    suits: [
      { suit: 'Spades', summary: 'Twin ritual blade + norigae loop' },
      { suit: 'Hearts', summary: 'Peony & hibiscus silk chalice' },
      { suit: 'Clubs', summary: 'Curved giwa eave + cloud trefoil' },
      { suit: 'Diamonds', summary: 'Maedeup knot + horizon spark' },
    ],
  },
  wilder: {
    deckType: 'wilder',
    slug: 'wilder',
    title: 'Wilder — Fauna & Bramble',
    format: 'Standard 52 (S52)',
    stage: 'II',
    statusLabel: 'In Development · Stage II (Faces Pending)',
    shortBadge: 'Stage II · Faces Pending',
    backAssetPath: '/assets/aistudio/Wilder_Card_Back_Final_0d092b3d.png',
    backDimensions: '1084×1416 · 180° Symmetrical · Woodland Rag',
    conceptBlurb:
      'Woodland fauna & botanical copperplate in forest ink, warm vellum, and antique bronze — sleeping fawns and nesting songbirds framed in briar roses and oak.',
    suitSectionHeading: 'Woodland Engraving Suit Glyphs',
    palette: [
      { name: 'Cream Rag', role: 'Woodland vellum', hex: '#F8F6EA', textDark: true },
      { name: 'Thicket', role: 'Deep pine & oak ink', hex: '#253523', textDark: false },
      { name: 'Briar Rose', role: 'Wild blossom pigment', hex: '#9B4A4A', textDark: false },
      { name: 'Bronze', role: 'Engraved crest & rule', hex: '#A68246', textDark: true },
    ],
    suits: [
      { suit: 'Spades', summary: 'Serrated oak leaf + acorn cap' },
      { suit: 'Hearts', summary: 'Wild briar rose + cupped stem' },
      { suit: 'Clubs', summary: 'Three-frond moss clover twig' },
      { suit: 'Diamonds', summary: 'Thorn lozenge + fern fiddlehead' },
    ],
  },
  'quiet-hours': {
    deckType: 'quiet-hours',
    slug: 'quiet-hours',
    title: 'Quiet Hours — Lumenfruit & Vine',
    format: 'Standard 52 (S52)',
    stage: 'II',
    statusLabel: 'In Development · Stage II (Faces Pending)',
    shortBadge: 'Stage II · Faces Pending',
    backAssetPath: '/assets/aistudio/Quiet_Hours_Card_Back_1ddfe1d0.jpeg',
    backDimensions: '832×1248 (2:3) · 180° Symmetrical · Warm Ivory',
    conceptBlurb:
      'Nocturnal botanical plate on warm ivory borders — deep midnight-navy scrollwork, pinprick starlight, and a single warm amber lantern bud glowing at center.',
    suitSectionHeading: 'Nocturne & Lantern Suit Glyphs',
    palette: [
      { name: 'Ivory', role: 'Matte margin stock', hex: '#F6EEDB', textDark: true },
      { name: 'Night Navy', role: 'Deep indigo sky', hex: '#18283B', textDark: false },
      { name: 'Slate Bloom', role: 'Muted twilight petal', hex: '#5E7D9A', textDark: true },
      { name: 'Lumen', role: 'Amber lantern core', hex: '#E2A242', textDark: true },
    ],
    suits: [
      { suit: 'Spades', summary: 'Night leaf + amber seed core' },
      { suit: 'Hearts', summary: 'Lumenfruit bud + vine calyx' },
      { suit: 'Clubs', summary: 'Three-bud twilight vine spray' },
      { suit: 'Diamonds', summary: 'Four-point starlight lantern' },
    ],
  },
  audubon: {
    deckType: 'audubon',
    slug: 'audubon',
    title: 'Audubon — Swan & Magnolia',
    format: 'Standard 52 (S52)',
    stage: 'II',
    statusLabel: 'In Development · Stage II (Faces Pending)',
    shortBadge: 'Stage II · Faces Pending',
    backAssetPath: '/assets/aistudio/Card_Back_049f5b66.png',
    backDimensions: '1024×1536 (2:3) · 180° Symmetrical · Laid Parchment',
    conceptBlurb:
      'Naturalist copperplate engraving & watercolor wash on ruled laid parchment — twin trumpeter swans, pine-cone boughs, cattails, and a luminous central magnolia.',
    suitSectionHeading: 'Naturalist Plate Suit Glyphs',
    palette: [
      { name: 'Parchment', role: 'Laid survey rag', hex: '#FAE4C1', textDark: true },
      { name: 'Marsh Pine', role: 'Botanical wash ink', hex: '#2E4731', textDark: false },
      { name: 'Iron Ink', role: 'Etched plate line', hex: '#2B2520', textDark: false },
      { name: 'Cone Ochre', role: 'Plumage & gilt border', hex: '#C28848', textDark: true },
    ],
    suits: [
      { suit: 'Spades', summary: 'Swan quill + survey crosshair' },
      { suit: 'Hearts', summary: 'Magnolia bud + pine needles' },
      { suit: 'Clubs', summary: 'Cattail reed + maidenhair fern' },
      { suit: 'Diamonds', summary: 'Compass rose + latitude ticks' },
    ],
  },
  amenhotep: {
    deckType: 'amenhotep',
    slug: 'amenhotep',
    title: 'Amenhotep — Scarab & Lotus',
    format: 'Standard 52 (S52)',
    stage: 'II',
    statusLabel: 'In Development · Stage II (Faces Pending)',
    shortBadge: 'Stage II · Faces Pending',
    backAssetPath: '/assets/aistudio/Card_Back_7d9abb05.png',
    backDimensions: '832×1248 (2:3) · 180° Symmetrical · Papyrus Limestone',
    conceptBlurb:
      'Gilded Egyptian cloisonné and carved relief on warm papyrus limestone — bound blue-lotus bouquets, winged lapis-lazuli scarabs, and a spoked turquoise rosette.',
    suitSectionHeading: 'Cloisonné & Inlay Suit Glyphs',
    palette: [
      { name: 'Papyrus', role: 'Limestone relief', hex: '#DAC5A7', textDark: true },
      { name: 'Lapis', role: 'Winged scarab inlay', hex: '#1F4A78', textDark: false },
      { name: 'Faience', role: 'Turquoise core rosette', hex: '#2F8B96', textDark: true },
      { name: 'Carnelian', role: 'Cloisonné sun border', hex: '#B6462C', textDark: false },
    ],
    suits: [
      { suit: 'Spades', summary: 'Scarab carapace + sun wing arc' },
      { suit: 'Hearts', summary: 'Carnelian vessel + incised collar' },
      { suit: 'Clubs', summary: 'Bound three-petal blue lotus' },
      { suit: 'Diamonds', summary: 'Faience cartouche + gold eye' },
    ],
  },
  urnes: {
    deckType: 'urnes',
    slug: 'urnes',
    title: 'Urnes — Stag & Serpent',
    format: 'Standard 52 (S52)',
    stage: 'II',
    statusLabel: 'In Development · Stage II (Faces Pending)',
    shortBadge: 'Stage II · Faces Pending',
    backAssetPath: '/assets/aistudio/Card_Back_ed555527.png',
    backDimensions: '832×1248 (2:3) · 180° Symmetrical · Smoked Timber',
    conceptBlurb:
      'Norse Urnes stave-church carving & forged hardware — leaping ash-bone stags entwined with slender serpents, perched ravens, and riveted iron corner straps.',
    suitSectionHeading: 'Stave-Carved Suit Glyphs',
    palette: [
      { name: 'Timber', role: 'Smoked stave pine', hex: '#2E261F', textDark: false },
      { name: 'Ash Bone', role: 'Carved stag & vine', hex: '#D9CDB8', textDark: true },
      { name: 'Forged Iron', role: 'Riveted corner strap', hex: '#52565C', textDark: false },
      { name: 'Aged Brass', role: 'Knotwork rivet pin', hex: '#B58F4B', textDark: true },
    ],
    suits: [
      { suit: 'Spades', summary: 'Urnes spear-leaf + iron cross-pin' },
      { suit: 'Hearts', summary: 'Twin-serpent knotwork heart' },
      { suit: 'Clubs', summary: 'Triple-looped stave vine trefoil' },
      { suit: 'Diamonds', summary: 'Interlaced lozenge + four rivets' },
    ],
  },
  'la-tigra': {
    deckType: 'la-tigra',
    slug: 'catracho',
    title: 'Catracho — Quetzal & Fern',
    format: 'Baraja 48 · Standard Suits',
    stage: 'II',
    statusLabel: 'In Development · Stage II (Faces Pending)',
    shortBadge: 'Stage II · Faces Pending',
    backAssetPath: 'src/assets/images/la_tigra_card_back.svg',
    backDimensions: '848×1264 Vector SVG · 180° Symmetrical · Cotton Rag',
    conceptBlurb:
      'Honduran cloud-forest woodblock & copperplate on ivory cotton rag — Copán limestone step-frets, tree ferns, scarlet macaw feathers, and emerald quetzal plumes.',
    suitSectionHeading: 'Hardwood & Plume Suit Glyphs',
    palette: [
      { name: 'Cotton Rag', role: 'Warm ivory ground', hex: '#F5EFE0', textDark: true },
      { name: 'Mahogany', role: 'Carved rosewood ink', hex: '#2A1812', textDark: false },
      { name: 'Quetzal', role: 'Cloud-forest emerald', hex: '#166143', textDark: false },
      { name: 'Macaw Red', role: 'Scarlet & copper ink', hex: '#C42C22', textDark: false },
    ],
    suits: [
      { suit: 'Spades', summary: 'Rosewood & quetzal plume' },
      { suit: 'Hearts', summary: 'Scarlet macaw feather & cobalt' },
      { suit: 'Clubs', summary: 'Cloud-forest woodcut trefoil' },
      { suit: 'Diamonds', summary: 'Copper rain-prism & gold core' },
    ],
  },
  grimm: {
    deckType: 'grimm',
    slug: 'grimm',
    title: 'Grimm — Raven & Briar',
    format: 'Tarot 78 (T78)',
    stage: 'II',
    statusLabel: 'In Development · Stage II (Faces Pending)',
    shortBadge: 'Stage II · Faces Pending',
    backAssetPath: 'src/assets/images/grimm_card_back.svg',
    backDimensions: '848×1465 Vector SVG · 180° Symmetrical · Ivory Parchment',
    conceptBlurb:
      '19th-century Black Forest woodcut & steel-plate bookplate on ivory parchment — blackthorn brambles, oxblood wild roses, soaring ravens, and a forged Gothic iron clasp.',
    suitSectionHeading: 'Black Forest Woodcut Suit Glyphs',
    palette: [
      { name: 'Parchment', role: 'Aged manuscript rag', hex: '#F4ECD6', textDark: true },
      { name: 'Blackthorn', role: 'Midnight forest ink', hex: '#1C2B25', textDark: false },
      { name: 'Oxblood', role: 'Briar rose & wax seal', hex: '#7C2424', textDark: false },
      { name: 'Forged Brass', role: 'Riveted iron clasp', hex: '#8E6A38', textDark: true },
    ],
    suits: [
      { suit: 'Spades', summary: 'Iron thorn finial + crescent cut' },
      { suit: 'Hearts', summary: 'Oxblood briar + tallow stem' },
      { suit: 'Clubs', summary: 'Spruce crown + twisted oak root' },
      { suit: 'Diamonds', summary: 'Skeleton-key bow + lantern moon' },
    ],
  },
  masorah: {
    deckType: 'masorah',
    slug: 'david',
    title: 'דוד (David) — Carpet & Seal',
    format: 'Tarot 78 (T78)',
    stage: 'II',
    statusLabel: 'In Development · Stage II (Faces Pending)',
    shortBadge: 'Stage II · Faces Pending',
    backAssetPath: '/assets/aistudio/Masorah_Carpet_Seal_Extended_T78_4680de21.png',
    backDimensions: '848×1465 · 180° Symmetrical · Klaf Vellum',
    conceptBlurb:
      'Aniconic Masoretic carpet-page craft on warm klaf vellum — tekhelet lapis tessellation, gilded split pomegranates, micrographic borders, and a chased silver R seal.',
    suitSectionHeading: 'Carpet-Page & Klaf Suit Glyphs',
    palette: [
      { name: 'Klaf Vellum', role: 'Illuminated ground', hex: '#F5E8C8', textDark: true },
      { name: 'Tekhelet', role: 'Ceremonial lapis ink', hex: '#142A54', textDark: false },
      { name: 'Rimonim', role: 'Pomegranate carmine', hex: '#7A2228', textDark: false },
      { name: 'Torah Silver', role: 'Chased bezel & gold', hex: '#C29438', textDark: true },
    ],
    suits: [
      { suit: 'Wands', summary: 'Cedar & pomegranate staff' },
      { suit: 'Cups', summary: 'Chased silver & tekhelet goblet' },
      { suit: 'Swords', summary: 'Manuscript blade + brass guard' },
      { suit: 'Pentacles', summary: 'Six-point carpet-page coin' },
    ],
  },
  sweetgrass: {
    deckType: 'sweetgrass',
    slug: 'sweetgrass',
    title: 'Sweetgrass — Braid & Basket',
    format: 'Tarot 78 (T78)',
    stage: 'II',
    statusLabel: 'In Development · Stage II (Faces Pending)',
    shortBadge: 'Stage II · Faces Pending',
    backAssetPath: '/assets/aistudio/Card_Back_BASE_LOCKED_c3778d17.png',
    backDimensions: '756×1344 · 180° Symmetrical · Birchbark Rag',
    conceptBlurb:
      'Braided sweetgrass and birchbark basketry on warm parchment — Three Sisters corn tassels, bean vines, white trillium, and strawberries around a crimson quillwork rosette.',
    suitSectionHeading: 'Basketry & Botanical Suit Glyphs',
    palette: [
      { name: 'Birchbark', role: 'Warm parchment ground', hex: '#F5DDBC', textDark: true },
      { name: 'Cedar Moss', role: 'Wax seal & forest ink', hex: '#485A42', textDark: false },
      { name: 'Quill Red', role: 'Strawberry & rosette', hex: '#9E342C', textDark: false },
      { name: 'Sweetgrass', role: 'Braided goldenrod hue', hex: '#B89242', textDark: true },
    ],
    suits: [
      { suit: 'Wands', summary: 'Corn tassel + sweetgrass braid' },
      { suit: 'Cups', summary: 'White trillium + wild berry' },
      { suit: 'Swords', summary: 'Braided blade + cedar leaf guard' },
      { suit: 'Pentacles', summary: 'Woven basket + four-way quill star' },
    ],
  },
  harvey: {
    deckType: 'harvey',
    slug: 'harvey',
    title: 'Harvey — Quilt & Silk',
    format: 'Tarot 78 (T78)',
    stage: 'II',
    statusLabel: 'In Development · Stage II (Faces Pending)',
    shortBadge: 'Stage II · Faces Pending',
    backAssetPath: '/assets/aistudio/Quilt_Silk_Card_Back_T78_Final_87a0d255.png',
    backDimensions: '968×1672 · 180° Symmetrical · Charcoal Linen',
    conceptBlurb:
      'Hand-pieced heirloom quilt & naturally dyed woven silk on slubbed charcoal linen — eight spectrum twill stripes radiating from an ivory-and-brass compass-prism hub.',
    suitSectionHeading: 'Pieced Silk & Stitch Suit Glyphs',
    palette: [
      { name: 'Cotton Border', role: 'Unbleached quilt trim', hex: '#E2CCAE', textDark: true },
      { name: 'Slate Linen', role: 'Charcoal-indigo ground', hex: '#2D2C32', textDark: false },
      { name: 'Madder Silk', role: 'Warm vermilion & rose', hex: '#B84336', textDark: false },
      { name: 'Saffron Brass', role: 'Running stitch & hub', hex: '#C69D48', textDark: true },
    ],
    suits: [
      { suit: 'Wands', summary: 'Pieced spindle + running chevron' },
      { suit: 'Cups', summary: 'Mitered rose & teal chalice' },
      { suit: 'Swords', summary: 'Prism needle + stitched crossguard' },
      { suit: 'Pentacles', summary: 'Eight-rayed quilt compass ring' },
    ],
  },
  hesse: {
    deckType: 'hesse',
    slug: 'hesse',
    title: 'Hesse — Cotton & Line',
    format: 'Tarot 78 (T78)',
    stage: 'I',
    statusLabel: 'In Development · Stage I (Overture Locked)',
    shortBadge: 'Stage I · Overture Locked',
    backAssetPath: '/assets/aistudio/Card_Back_Final_8022a550.png',
    backDimensions: '1024×1536 (2:3) · 180° Symmetrical · Square Full-Bleed',
    conceptBlurb:
      'Pure-symbol letterpress & blind-deboss tarot with no figurative illustration — cotton-rag margins and tactile geometry echoing Hermann Hesse’s The Glass Bead Game and Eva Hesse’s line and fiber.',
    suitSectionHeading: 'Uniform-Hairline Suit Glyphs',
    palette: [
      { name: 'Stock', role: 'Warm bone rag', hex: '#F4F0E6', textDark: true },
      { name: 'Deboss', role: 'Relief shadow', hex: '#DCD5C7', textDark: true },
      { name: 'Ink', role: 'Charcoal-graphite', hex: '#24221F', textDark: false },
      { name: 'Foil', role: 'Champagne brass', hex: '#B6985C', textDark: true },
    ],
    suits: [
      { suit: 'Wands', summary: 'Tapered stem + upward chevron' },
      { suit: 'Cups', summary: 'Crescent arc + water line' },
      { suit: 'Swords', summary: 'Needle + diamond crossguard' },
      { suit: 'Pentacles', summary: 'Double ring + compass cross' },
    ],
  },
  'north-country': {
    deckType: 'north-country',
    slug: 'north-country',
    title: 'North Country — Midnight Winter Cartography',
    format: 'Euchre 24 (E24)',
    stage: 'I',
    statusLabel: 'In Development · Stage I (Overture Locked)',
    shortBadge: 'Stage I · Overture Locked',
    backAssetPath: '/assets/aistudio/Card_Back_Final_04b3057b.png',
    backDimensions: '1024×1536 (2:3) · 180° Symmetrical · Midnight Indigo',
    conceptBlurb:
      'A love letter to the Black River Valley between Tug Hill and the Adirondacks — copperplate topographic engraving on midnight navy-indigo with frost white, glacier silver, balsam green, and barn red.',
    suitSectionHeading: 'Topographic & Valley Suit Glyphs',
    palette: [
      { name: 'Midnight Indigo', role: 'Ground & river water', hex: '#0C1422', textDark: false },
      { name: 'Frost White', role: 'Snowdrifts & contours', hex: '#F4F8FC', textDark: true },
      { name: 'Glacier Silver', role: 'Hoarfrost linework', hex: '#B8CDE0', textDark: true },
      { name: 'Balsam Green', role: 'Evergreens & foothills', hex: '#1C3124', textDark: false },
      { name: 'Barn Red', role: 'Dairy barns & silos', hex: '#A83226', textDark: false },
    ],
    suits: [
      { suit: 'Spades', summary: 'Black River S-curve & Tug Hill bluffs' },
      { suit: 'Hearts', summary: 'Stone-wall pasture & red dairy silo' },
      { suit: 'Clubs', summary: 'Balsam sprig & sugar maple leaf' },
      { suit: 'Diamonds', summary: 'Brass compass rose & frost rosette' },
    ],
  },
};

export function getInDevMonographSpec(
  deckType: DeckType | string | null | undefined,
): InDevMonographSpec | null {
  if (!deckType) return null;
  return (IN_DEV_MONOGRAPH_SPECS as Record<string, InDevMonographSpec>)[String(deckType)] ?? null;
}
