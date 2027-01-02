import { createDeck, isInDevelopmentDeck, type DeckType, type PlayingCard } from './decks';
import { CARD_LORE, DECK_LORE_META, getCardLore } from '../data/lore';
import {
  CARD_RELATIONSHIPS,
  RELATIONSHIP_CATEGORY_LABELS,
  findActiveTablePairings,
  type CardRelationship,
  type RelationshipCategory,
} from '../data/relationships';

export type WitnessToneId = 'hushed' | 'dry' | 'ominous' | 'tender' | 'wry' | 'chronicle';

export interface WitnessToneMeta {
  id: WitnessToneId;
  dieFace: 1 | 2 | 3 | 4 | 5 | 6;
  label: string;
  descriptor: string;
  openingPrefix: string;
  closingLine: string;
  reversalPivot: string;
}

export const WITNESS_TONES: readonly WitnessToneMeta[] = [
  {
    id: 'hushed',
    dieFace: 1,
    label: 'Hushed',
    descriptor: 'Held breath & quiet parlor ink',
    openingPrefix: 'Keep your voice low beneath the lamps.',
    closingLine: 'When the cards settled, nobody reached for the decanter.',
    reversalPivot: 'Turned upside down, the promise stayed inside its envelope.',
  },
  {
    id: 'dry',
    dieFace: 2,
    label: 'Dry',
    descriptor: 'Ledger-keeper restraint',
    openingPrefix: 'Entered in the margin after midnight, without commentary.',
    closingLine: 'The balance did not close; the clerk blotted the line anyway.',
    reversalPivot: 'Inverted in the record, the sum reads in the other party’s favor.',
  },
  {
    id: 'ominous',
    dieFace: 3,
    label: 'Ominous',
    descriptor: 'Rising tide & shadowed brass',
    openingPrefix: 'The candle bent eastward before the first plate touched baize.',
    closingLine: 'Something beneath the floorboard shifted a quiet quarter-inch.',
    reversalPivot: 'Set inverted, what offered shelter begins to keep count.',
  },
  {
    id: 'tender',
    dieFace: 4,
    label: 'Tender',
    descriptor: 'Unmailed letters & warm linen',
    openingPrefix: 'Someone left the spare saucer out, just in case.',
    closingLine: 'Still, the hand stayed warm long after the ink dried.',
    reversalPivot: 'Inverted on the cloth, affection waits on the wrong side of pride.',
  },
  {
    id: 'wry',
    dieFace: 5,
    label: 'Wry',
    descriptor: 'Crooked smile & borrowed hour',
    openingPrefix: 'Strictly speaking, no one admitted to knowing this table.',
    closingLine: 'As arrangements go, it was polite right up to the door.',
    reversalPivot: 'Upside down, the alibi turns out to be signed in the wrong hand.',
  },
  {
    id: 'chronicle',
    dieFace: 6,
    label: 'Chronicle',
    descriptor: 'Broadside historian in stately brass',
    openingPrefix: 'From the gallery folio, attested by the green felt and three witnesses.',
    closingLine: 'Thus the plate was returned to the stack, neither cleared nor forgotten.',
    reversalPivot: 'By inverted omen, the chronicle records what the house declined to print.',
  },
] as const;

export function getToneById(id: WitnessToneId): WitnessToneMeta {
  return WITNESS_TONES.find((t) => t.id === id) ?? WITNESS_TONES[0];
}

export function getToneByDieFace(face: number): WitnessToneMeta {
  const clamped = Math.max(1, Math.min(6, Math.round(face)));
  return WITNESS_TONES[clamped - 1] ?? WITNESS_TONES[0];
}

export type BeatRole =
  | 'Omen'
  | 'Approach'
  | 'Complication'
  | 'Turn'
  | 'Escalation'
  | 'Reckoning'
  | 'Aftermath';

export interface VignetteBeat {
  index: number;
  roman: string;
  role: BeatRole;
  cardId: string;
  card: PlayingCard;
  domain: string;
  actorName?: string;
  rankLabel: string;
  heading: string;
  prose: string;
  isReversed: boolean;
  isJoker: boolean;
  linkedTieTitle?: string;
  linkedCategory?: RelationshipCategory;
}

export interface BroadsideTieHighlight {
  id: string;
  title: string;
  category: RelationshipCategory;
  categoryLabel: string;
  cardAId: string;
  cardBId: string;
  nameA: string;
  nameB: string;
  fromLabel: string;
  toLabel: string;
  scene: string;
}

export interface BroadsideJokerNote {
  id: string;
  jokerId: string;
  jokerName: string;
  courtName: string;
  title: string;
  line: string;
}

export interface WeekdayKindredTerm {
  term: string;
  gloss: string;
}

export interface WeekdayEtymology {
  weekday: string;
  oldEnglish: string;
  gloss: string;
  french: WeekdayKindredTerm;
  japanese: WeekdayKindredTerm;
  hebrew: WeekdayKindredTerm;
}

export const WEEKDAY_ETYMOLOGY: Readonly<Record<string, WeekdayEtymology>> = {
  Sunday: {
    weekday: 'Sunday',
    oldEnglish: 'Sunnandæg',
    gloss: "Sun's Day",
    french: { term: 'Dimanche', gloss: "Lord's Day" },
    japanese: { term: '日曜日', gloss: 'Sun Day' },
    hebrew: { term: 'יום ראשון', gloss: 'First Day' },
  },
  Monday: {
    weekday: 'Monday',
    oldEnglish: 'Mōnandæg',
    gloss: "Moon's Day",
    french: { term: 'Lundi', gloss: 'Moon' },
    japanese: { term: '月曜日', gloss: 'Moon Day' },
    hebrew: { term: 'יום שני', gloss: 'Second Day' },
  },
  Tuesday: {
    weekday: 'Tuesday',
    oldEnglish: 'Tīwesdæg',
    gloss: "Tiw's Day",
    french: { term: 'Mardi', gloss: 'Mars' },
    japanese: { term: '火曜日', gloss: 'Fire Day' },
    hebrew: { term: 'יום שלישי', gloss: 'Third Day' },
  },
  Wednesday: {
    weekday: 'Wednesday',
    oldEnglish: 'Wōdnesdæg',
    gloss: "Odin's Day",
    french: { term: 'Mercredi', gloss: 'Mercury' },
    japanese: { term: '水曜日', gloss: 'Water Day' },
    hebrew: { term: 'יום רביעי', gloss: 'Fourth Day' },
  },
  Thursday: {
    weekday: 'Thursday',
    oldEnglish: 'Þūnresdæg',
    gloss: "Thor's Day",
    french: { term: 'Jeudi', gloss: 'Jupiter' },
    japanese: { term: '木曜日', gloss: 'Wood Day' },
    hebrew: { term: 'יום חמישי', gloss: 'Fifth Day' },
  },
  Friday: {
    weekday: 'Friday',
    oldEnglish: 'Frīġedæg',
    gloss: "Frigg's Day",
    french: { term: 'Vendredi', gloss: 'Venus' },
    japanese: { term: '金曜日', gloss: 'Gold Day' },
    hebrew: { term: 'יום שישי', gloss: 'Sixth Day' },
  },
  Saturday: {
    weekday: 'Saturday',
    oldEnglish: 'Sæternesdæg',
    gloss: "Saturn's Day",
    french: { term: 'Samedi', gloss: 'Sabbath' },
    japanese: { term: '土曜日', gloss: 'Earth Day' },
    hebrew: { term: 'שבת', gloss: 'Shabbat' },
  },
} as const;

export function getWeekdayEtymology(weekday?: string | null): WeekdayEtymology | undefined {
  if (!weekday) return undefined;
  const trimmed = weekday.trim();
  if (!trimmed) return undefined;
  const direct = WEEKDAY_ETYMOLOGY[trimmed];
  if (direct) return direct;
  const lower = trimmed.toLowerCase();
  const normalizedKey = lower.charAt(0).toUpperCase() + lower.slice(1);
  return WEEKDAY_ETYMOLOGY[normalizedKey];
}

export interface BroadsideAlmanacDates {
  weekday: string;
  gregorian: string;
  hebrew: string;
  hebrewNative: string;
  hebrewCompact: string;
  chinese: string;
  chineseNative: string;
  chineseCompact: string;
  line: string;
}

export interface BroadsideVignette {
  id: string;
  serial: string;
  title: string;
  subtitle: string;
  deckType: DeckType;
  cycleTitle: string;
  tone: WitnessToneMeta;
  epigraph: string;
  beats: VignetteBeat[];
  tieHighlights: BroadsideTieHighlight[];
  jokerNotes: BroadsideJokerNote[];
  coda: string;
  cardIds: string[];
  createdAt: string;
  source: 'table' | 'daily';
  dateKey?: string;
  almanacDates?: BroadsideAlmanacDates;
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

function hashString(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function getBeatRoles(count: number): BeatRole[] {
  if (count <= 1) return ['Omen'];
  if (count === 2) return ['Omen', 'Reckoning'];
  if (count === 3) return ['Omen', 'Turn', 'Reckoning'];
  if (count === 4) return ['Omen', 'Approach', 'Turn', 'Reckoning'];
  if (count === 5) return ['Omen', 'Approach', 'Turn', 'Escalation', 'Reckoning'];
  const roles: BeatRole[] = ['Omen', 'Approach', 'Complication', 'Turn', 'Escalation'];
  while (roles.length < count - 1) roles.push('Escalation');
  roles.push('Aftermath');
  return roles;
}

const DECK_JOKER_NAMES: Record<DeckType, { grand: string; harlequin: string }> = {
  standard: { grand: 'Grand Joker', harlequin: 'Harlequin Joker' },
  adirondack: { grand: 'Ratirón:taks (Barkeater)', harlequin: 'Ahkwesáhsne Partridge' },
  'thousand-islands': { grand: 'The River Skiff', harlequin: 'The Channel Light' },
  tarija: { grand: 'El Diablo Chapaco', harlequin: "La Alpaca T’ika" },
  'la-tigra': { grand: 'El Mono Araña', harlequin: 'El Colibrí Esmeralda' },
  mizan: { grand: "Al-Jabr’s Paradox", harlequin: 'The Eccentric Shamsa' },
  edo: { grand: 'Midnight Watchman', harlequin: 'Rain-Eave Lantern' },
  venetia: { grand: 'The Unmasked Prompter', harlequin: 'The Canal Courier' },
  providence: { grand: 'The Broadsheet Devil', harlequin: 'The Weir-Keeper' },
  cimarron: { grand: 'Hourglass Raven', harlequin: 'Mirage Boot' },
  masorah: { grand: 'The Master Sofer', harlequin: 'Keeper of the Rimonim' },
  'observatory-52': { grand: 'The Trajectory Clerk', harlequin: 'Echoes on the Dish' },
  grimm: { grand: 'The Lantern Keeper', harlequin: 'The Hollow Key' },
  wonderland: { grand: 'The Brass Watchman', harlequin: 'The Crimson Gardener' },
  encore: { grand: 'The Spotlight Blade', harlequin: 'The Silk Norigae' },
  wilder: { grand: 'The Fawn of Bramble', harlequin: 'The Forest Piper' },
  'ben-day': { grand: 'The Wild Panel', harlequin: 'Plot Twist!' },
  'quiet-hours': { grand: 'The Lantern Keeper', harlequin: 'The Night Vine' },
  audubon: { grand: 'The Marsh Naturalist', harlequin: 'The Plumage Keeper' },
  amenhotep: { grand: 'The Scarab Carver', harlequin: 'Keeper of the Nilometer' },
  urnes: { grand: 'The Timber Wright', harlequin: 'The Iron Riveter' },
  sweetgrass: { grand: 'The Basket Maker', harlequin: 'The Three-Sisters Keeper' },
  harvey: { grand: 'The Quilt Piecer', harlequin: 'The Silk Dyer' },
  hesse: { grand: 'The Blind Debosser', harlequin: 'The Rag Rule' },
  'north-country': { grand: 'The Valley Surveyor', harlequin: 'The Black-Ice Lantern' },
  euchre: { grand: 'The Borrowed Bell', harlequin: 'Beneath the Plumwood' },
  spanish: { grand: 'Seventh Gate', harlequin: 'Lantern in the Alley' },
  tarot: { grand: 'Unlisted Trump', harlequin: 'Fallen Stars' },
  thoth: { grand: 'Unlisted Degree', harlequin: 'Solstice Cipher' },
};

const DECK_JOKER_INTRUSIONS: Record<DeckType, { grand: string; harlequin: string }> = {
  standard: {
    grand: 'A bell stolen from an earlier hand strikes once across the slate.',
    harlequin: 'A brass lantern slips below the cloth, counting fallen stars out of order.',
  },
  adirondack: {
    grand: 'Inner bark and cedar wind cross the high pass, remembering how hard winters are survived.',
    harlequin: 'A ruffed grouse drums twice along the birch log, waking snow from every hemlock limb.',
  },
  'thousand-islands': {
    grand: 'Steel-shod punt runners hiss across the Wolfe Island ice bridge, carrying mail past frozen buoys.',
    harlequin: 'A river otter surfaces beside a pink-granite shoal, slipping a brass divider under the cedar dock.',
  },
  tarija: {
    grand: 'A single sweeping note from the curved erke carries down the valley, scattering sweet basil across the loom.',
    harlequin: 'A tassel-crowned alpaca pauses beside the stone apacheta, trading one cochineal thread for another.',
  },
  'la-tigra': {
    grand: 'A spider monkey drops from the mossy mahogany canopy, swinging a carved cedar bell through El Hatillo fog.',
    harlequin: 'An emerald hummingbird hovers inside a shaft of cloud-forest rainlight, flashing like struck brass before vanishing.',
  },
  mizan: {
    grand: 'A hovering lapis-and-emerald star tips the suspended brass scale off-level against cobalt girih tilework.',
    harlequin: 'A pierced-brass rosette slips slightly off its center pin over turquoise and cream strapwork.',
  },
  edo: {
    grand: 'A lacquered iron tsuba rings softly beneath rain-dark cedar eaves as the midnight watch passes without footsteps.',
    harlequin: 'A paper chochin lantern sways above black water, catching a fleeting flash of inlaid mother-of-pearl.',
  },
  venetia: {
    grand: 'Velvet curtain cords tremble behind an empty balcony rail as a single broken wax seal lands squarely on the marble.',
    harlequin: 'A hooded oar stroke parts the lagoon mist beneath the trefoil arch, leaving one tarnished brass spyglass on the wet step.',
  },
  providence: {
    grand: 'Lead type clicks once against the iron chase as an unnumbered broadsheet proof dries salt-rimed on the composing stone.',
    harlequin: 'At slack tide, a cedar float bobs inside the tidewater weir while sea-fret gathers across the cordgrass.',
  },
  cimarron: {
    grand: 'A sleek black raven sets a brass trail bell onto the rim of a sandstone hourglass as turquoise sand pours past the Tooth of Time.',
    harlequin: 'A saddle-tooled trail boot softens above red-mesa shimmer, spilling prickly-pear bloom, cosmic ribbon, and a collared rattler into thin air.',
  },
  masorah: {
    grand: 'Iron-gall ink settles neatly along ruled klaf margins as burnished gold leaf answers the quiet geometry of the carpet page.',
    harlequin: 'Chased Torah silver chimes once softly beside the cedar rollers while pomegranate seeds catch the evening lamp.',
  },
  'observatory-52': {
    grand: 'A punch-card ticker drops clean across the drafting table as an eccentric cobalt ellipse locks on noon azimuth.',
    harlequin: 'Warm cathode glow rises off the oscilloscope dish while breeze-block shadows turn slowly across dune sand.',
  },
  grimm: {
    grand: 'A tallow lantern sways beneath dark spruce spires as iron briar thorns close cleanly around the last open gate.',
    harlequin: 'An antique skeleton key turns softly inside the book clasp while a single raven lifts across the moonlit slate.',
  },
  wonderland: {
    grand: 'An antique brass pocket watch ticks backward beneath clipped boxwood arches while porcelain tea cools beside the hedge.',
    harlequin: 'A slender sable brush touches wet carmine paint to a half-finished English rose just before footsteps cross the lawn.',
  },
  encore: {
    grand: 'Twin silver stage-blades chime behind blooming peonies as twin indigo spotlights cross beneath curved palace eaves.',
    harlequin: 'An iridescent braided norigae tassel sways past changhoji latticework just as the midnight curtain parts for one final chorus.',
  },
  wilder: {
    grand: 'A sleeping fawn curls motionless among mossy blackberry brambles as woodland thrushes call across the clearing.',
    harlequin: 'A carved elderberry reed pipe sounds twice through damp ferns, answering a breeze that carries wild rose scent.',
  },
  'ben-day': {
    grand: 'A faceless diamond-check mask snaps out of shattered panel lightning as CMYK halftone shockwaves shake the margin.',
    harlequin: 'A tipped ink bottle flings wet black arcs past a skewed yellow exclamation mark across comic speed-lines.',
  },
  'quiet-hours': {
    grand: 'A warm amber lantern bud brightens inside curling gold vines long after the rest of the parlor has gone dark.',
    harlequin: 'Blue-teal blossoms stir along the navy border as a single pinprick star crosses the outer rule.',
  },
  audubon: {
    grand: 'A trumpeter swan lifts off slate marsh water, scattering pale water droplets across hand-ruled chart lines.',
    harlequin: 'A sparrow alights on a pine cone bough as fanned wild plumage settles softly beside a blooming white magnolia.',
  },
  amenhotep: {
    grand: 'A winged lapis scarab clicks shut inside its gold cloisonné setting as desert dust settles along the papyrus border.',
    harlequin: 'Blue lotus stems sway in carved limestone relief while faience glaze catches the low lantern beam.',
  },
  urnes: {
    grand: 'A leaping bone stag parts interlaced stave-church serpents while smoked pine creaks once beneath iron straps.',
    harlequin: 'A carved raven folds its wings inside a riveted knotwork corner as forge ash cools on the bench.',
  },
  sweetgrass: {
    grand: 'A coiled sweetgrass plait tightens beside an open ash-splint basket as warm dried clover scent lifts from the birchbark table.',
    harlequin: 'White trillium petals and climbing bean tendrils stir across woven quillwork bands as late sun warms the meadow border.',
  },
  harvey: {
    grand: 'A bone needle draws champagne-gold thread cleanly through pressed silk seams, joining vermilion and indigo along the compass line.',
    harlequin: 'Eight naturally dyed skeins dry above slubbed charcoal linen while tiny diamond-knot eyelets catch the quiet gallery light.',
  },
  hesse: {
    grand: 'A brass rule drops along wet bone cotton rag, pressing concentric circles without a whisper of ink.',
    harlequin: 'Champagne-brass hairlines measure four corner crosses while the compass core stays strictly silent.',
  },
  'north-country': {
    grand: 'A burnished brass compass needle settles dead north above frozen Black River bends while lake-effect snow erases every pasture fence.',
    harlequin: 'Hairline black-ice cracks sing once across the midnight basin beside an oxide-red dairy barn tucked below the Tug Hill ridge.',
  },
  euchre: {
    grand: 'The borrowed bell answers a stroke the mantel clock never struck.',
    harlequin: 'Beneath the plumwood table, a fifth chair scrapes politely into place.',
  },
  spanish: {
    grand: 'A seventh hinge creaks open between two chalked arches that share no wall.',
    harlequin: 'A narrow lantern halts in the alley long enough to trade one seal for another.',
  },
  tarot: {
    grand: 'An unlisted trump drops face-up where no major numeral was meant to fall.',
    harlequin: 'Fallen brass stars scatter across the felt, refusing every charted latitude.',
  },
  thoth: {
    grand: 'An unlisted meridian degree cuts diagonally across the engraved plate.',
    harlequin: 'A solstice brass prism splits one quiet candle into seven rival angles.',
  },
};

function getRankRegister(card: PlayingCard): { label: string; clause: string } {
  if (card.isJoker) {
    return {
      label: 'Intrusion',
      clause: 'The sequence breaks without apology.',
    };
  }
  if (card.isMajorArcana) {
    return {
      label: `Trump ${card.arcanaNumeral ?? card.shortRank}`,
      clause: 'The whole room shifts beneath an older law.',
    };
  }
  const sr = card.shortRank.toUpperCase();
  if (sr === 'A' || card.numericValue === 1) {
    return {
      label: 'Sign',
      clause: 'First seal broken; nothing after it reads plainly.',
    };
  }
  if (['J', 'Q', 'K', 'S', 'C', 'R', 'P', 'PR', 'PN', 'KN'].includes(sr)) {
    return {
      label: 'Witness',
      clause: 'A named figure steps directly into the candlelight.',
    };
  }
  if (card.numericValue >= 2 && card.numericValue <= 5) {
    return {
      label: 'Stirring',
      clause: 'Small enough to miss unless you know where to listen.',
    };
  }
  if (card.numericValue >= 6 && card.numericValue <= 7) {
    return {
      label: 'Hinge',
      clause: 'The ledger tilts toward whichever hand moves next.',
    };
  }
  return {
    label: 'Pressure',
    clause: 'What waited in the quiet room asks to be settled.',
  };
}

function getSuitDomain(card: PlayingCard): string {
  if (card.isJoker) {
    return 'After Closing';
  }
  const meta = DECK_LORE_META[card.deckType];
  return meta?.suitSubtitles[card.suit] ?? card.suit;
}

function getCardDisplayName(card: PlayingCard): string {
  if (card.isJoker) {
    const names = DECK_JOKER_NAMES[card.deckType];
    return card.jokerVariant === 'harlequin' ? names.harlequin : names.grand;
  }
  const lore = getCardLore(card.id);
  return lore?.character ?? card.name;
}

function pickBroadsideTitle(
  deckType: DeckType,
  cards: PlayingCard[],
  ties: CardRelationship[],
  seed: number
): string {
  if (ties.length > 0) {
    const lead = ties[0];
    return lead.title;
  }
  const actors = cards
    .map((c) => getCardLore(c.id)?.character)
    .filter((n): n is string => Boolean(n));
  if (actors.length >= 2) {
    return `${actors[0]} & ${actors[1]}`;
  }
  const domains = Array.from(new Set(cards.map((c) => getSuitDomain(c)))).filter(
    (d) => d && d !== 'After Closing'
  );
  if (domains.length >= 2) {
    return `${domains[0]} & ${domains[1]}`;
  }
  if (actors.length === 1 && domains.length >= 1) {
    return `${actors[0]} at ${domains[0]}`;
  }
  const fallbackTitles: Record<DeckType, readonly string[]> = {
    standard: ['The River Margin', 'Notes from the Tollhouse', 'After the Timber Settled'],
    adirondack: ['High Ridge in Charcoal', 'Wawôbadenik Mist', 'Notes from Long Lake'],
    'thousand-islands': ['Soundings off Île Wolfe', 'Channel Dusk at Gananoque', 'Heron Above Pink Granite'],
    tarija: ['Erke Over Guadalquivir', 'Snowlight on Illimani', 'Threads of the Aguayo'],
    'la-tigra': ['Mist Along El Hatillo', 'Plumes in the Mahogany Canopy', 'Amber Below the Cloud Line'],
    mizan: ['Girih Over Lapis', 'Where Chance Meets Measure', 'The Architecture of Wisdom'],
    edo: ['Rain on Sumi Cedar', 'Lanterns by the Canal', 'Gold Vein in Black Lacquer'],
    venetia: ['Mist Under the Trefoil Arch', 'The Broken Wax Seal', 'First Light on the Lagoon'],
    providence: ['Slack Tide at the Weir', 'Sea-Fret Over the Salt Pan', 'Ink on Rag Paper'],
    cimarron: ['Tooth of Time After Midnight', 'Cedar Smoke on Baldy Scree', 'Turquoise Under Starlight'],
    masorah: ['Carpet Page on Klaf', 'Lapis & Pomegranate', 'Chased Silver Margin'],
    'observatory-52': ['Azimuth on Newsprint', 'Halftone Eclipse', 'Breeze-Block Noon'],
    grimm: ['Blackthorn & Tallow', 'Keys Under the Root', 'Clasp of the Folio'],
    wonderland: ['Topiary & Checkered Lawn', 'Half-Painted Rose', 'Behind the Brass Keyhole'],
    encore: ['Spotlights Under Giwa Eaves', 'Peony & Twin Silver Blades', 'Norigae at Midnight'],
    wilder: ['Fawn in the Blackberry Bramble', 'Wild Rose at Dusk', 'The Woodland Clearing'],
    'ben-day': ['Magenta & Cyan Columns', 'The Winged Hexagram', 'Stairs in Halftone'],
    'quiet-hours': ['Lantern After Closing', 'Navy Vines & Starlight', 'The Amber Bud'],
    audubon: ['Swans on Marsh Water', 'White Magnolia & Pine', 'Sparrows on the Chart'],
    amenhotep: ['Lapis Scarabs in Flight', 'Blue Lotus on Limestone', 'Cloisonné at Noon'],
    urnes: ['Stags in the Knotwork', 'Ravens on Smoked Pine', 'Riveted Iron Corner'],
    sweetgrass: ['Braid & Birchbark', 'Three Sisters at Dusk', 'Trillium in the Clearing'],
    harvey: ['Starburst on Charcoal Linen', 'Eight Skeins at Dusk', 'Running Stitch & Binding'],
    hesse: ['Blind Deboss on Cotton Rag', 'Diamond Cross & Hairline', 'Compass Core in Quiet Light'],
    'north-country': ['Black River Beneath Black Ice', 'Tug Hill Drift & Balsam Ridge', 'Compass Rose in Hoarfrost'],
    euchre: ['The Uncounted Trick', 'Plumwood After Twelve', 'A Second Glass'],
    spanish: ['Chalk on the Arch', 'Between Two Gates', 'Lantern Before Bell'],
    tarot: ['An Uncharted Latitude', 'Below the Astral Line', 'The Plate Turned Late'],
    thoth: ['The Brass Meridian', 'Across the Diagonal Axis', 'Prism Before Noon'],
  };
  const pool = fallbackTitles[deckType];
  return pool[seed % pool.length];
}

const NON_PROPER_CHARACTER_TOKENS: ReadonlySet<string> = new Set([
  'The', 'El', 'La', 'Los', 'Las', 'of', 'the', 'del', 'de',
  'Acrobat', 'Admiral', 'Amber', 'Ancient', 'Apex', 'Apprentice', 'Arbiter', 'Architect', 'Arm', 'Arsenal', 'Astrolabe',
  'Bald', 'Banner', 'Barley', 'Basketmaker', 'Bay', 'Bear', 'Bearer', 'Belted', 'Bench', 'Black', 'Blue', 'Boot', 'Botanist', 'Brass',
  'Camelid', 'Canal', 'Canopy', 'Cantor', 'Canyon', 'Cavalier', 'Cedar', 'Channel', 'Cinder', 'Clarity', 'Clerk', 'Clockmaker', 'Collector', 'Comadre', 'Common', 'Completed', 'Cooper', 'Cormorant', 'Courier', 'Cross', 'Cub', 'Cupbearer',
  'Diablo', 'Double', 'Duck', 'Duende',
  'Eagle', 'Eddies', 'Elk', 'Engraver', 'Envoy',
  'Fawn', 'Flash', 'Flywheel', 'Foundry',
  'Gale', 'Gate', 'Glassblower', 'Golden', 'Goose', 'Grand', 'Great', 'Guardian', 'Guide', 'Guild',
  'Herald', 'Herder', 'Heron', 'High', 'Hollow', 'Horned', 'Horologist', 'Hourglass',
  'Inverted', 'Iron',
  'Jay', 'Joinery',
  'Keeper', 'Kingfisher',
  'Lagoon', 'Lake', 'Lantern', 'Light', 'Lignum', 'Loom', 'Loon',
  'Magistrate', 'Maize', 'Mask', 'Master', 'Measures', 'Melting', 'Merchant', 'Meridian', 'Mesa', 'Midnight', 'Minnow', 'Mint', 'Mirage', 'Mist', 'Monarch', 'Mono', 'Morpho', 'Muskellunge', 'Muskrat', 'Mustang',
  'Nacre', 'Northern',
  'Ochre', 'Orchard', 'Orchids', 'Otter', 'Owl',
  'Painted', 'Partridge', 'Patroness', 'Peaks', 'Pearls', 'Peony', 'Perch', 'Piper', 'Plumb', 'Prism', 'Prompter', 'Pronghorn', 'Puma',
  'Rail', 'Raven', 'Ravine', 'Reeds', 'Refraction', 'Ridge', 'Ring', 'River', 'Runner',
  'Scout', 'Scythe', 'Seal', 'Seer', 'Sentinel', 'Shallows', 'Shoal', 'Silk', 'Silversmith', 'Sirocco', 'Skiff', 'Snapping', 'Solar', 'Southern', 'Sovereign', 'Span', 'Spar', 'Spinner', 'Spire', 'Split', 'Stag', 'Steward', 'Sturgeon', 'Sun', 'Surveyor',
  'Tassel', 'Tern', 'Timber', 'Timberman', 'Trickster', 'Turtle', 'Twin',
  'Unmasked',
  'Valley', 'Vermilion', 'Vineyard',
  'Wanderer', 'Warden', 'Watcher', 'Watchman', 'Weaver', 'Whiskey', 'Wild', 'Wire', 'Wood', 'Wrangler',
  'Yellow', 'Zephyr',
]);

const PROPER_FIRST_WORDS: ReadonlySet<string> = (() => {
  const set = new Set<string>([
    'I', 'God',
    'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December',
    'Granada', 'Andalusia', 'Honduras', 'Tarija', 'Venice', 'Rialto', 'Kingston', 'Canada', 'Kanien', 'Ahkwesáhsne', 'Abenaki', 'Haudenosaunee', 'Western', 'Northeastern', 'Milky',
    'Doctor', 'Professor', 'Mrs', 'Mr', 'Aunt', 'Uncle', 'Don', 'Doña', 'Señora', 'San', 'St', 'Bellini',
    'King', 'Queen', 'Jack', 'Page', 'Knight', 'Rey', 'Sota', 'Caballo',
  ]);
  for (const entry of Object.values(CARD_LORE)) {
    if (entry.character) {
      for (const token of entry.character.split(/[\s·—-]+/)) {
        const cleaned = token.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, '');
        if (cleaned && !NON_PROPER_CHARACTER_TOKENS.has(cleaned)) {
          set.add(cleaned);
        }
      }
    }
  }
  return set;
})();

function stripTrailingPunct(text: string): string {
  return text.trim().replace(/[.,;:]+$/, '');
}

function smartLowerFirst(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;
  // Preserve quotes, "I", acronyms, and known character/proper names
  if (trimmed.startsWith('“') || trimmed.startsWith('"')) return trimmed;
  const firstWord = trimmed.split(/[\s,.;:!?'"’—-]+/)[0] ?? '';
  if (firstWord === 'I' || PROPER_FIRST_WORDS.has(firstWord)) {
    return trimmed;
  }
  if (/^[A-Z]{2,}$/.test(firstWord)) {
    return trimmed;
  }
  return trimmed.charAt(0).toLowerCase() + trimmed.slice(1);
}

function isFirstPersonText(text: string): boolean {
  // Ignore words strictly inside quotation marks
  const outsideQuotes = text.replace(/“[^”]*”|"[^"]*"/g, '');
  return /\b(I|I’m|I’ve|I’d|I’ll|me|my|mine|myself)\b/.test(outsideQuotes);
}

function ensureSentenceEnd(text: string): string {
  const t = text.trim();
  if (!t) return t;
  if (/[.!?…”"]$/.test(t)) return t;
  return `${t}.`;
}

function normalizeProse(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\.\s*\./g, '.')
    .replace(/,\s*\./g, '.')
    .replace(/:\s+([a-z])/g, ': $1')
    .replace(/\s+([,.;!?])/g, '$1')
    .trim();
}

function stitchBridgeAndLore(bridge: string, loreText: string): string {
  const cleanBridge = bridge.trim();
  const cleanLore = loreText.trim();
  const firstPerson = isFirstPersonText(cleanLore);

  if (firstPerson) {
    const quoted = `“${ensureSentenceEnd(cleanLore)}”`;
    if (cleanBridge.endsWith(',')) {
      return `${cleanBridge} a voice on the plate remembers, ${quoted}`;
    }
    return `${ensureSentenceEnd(cleanBridge)} One witness margin reads, ${quoted}`;
  }

  if (cleanBridge.endsWith(',')) {
    return `${cleanBridge} ${smartLowerFirst(cleanLore)}`;
  }

  return `${ensureSentenceEnd(cleanBridge)} ${cleanLore}`;
}

function stitchTieSentence(
  card: PlayingCard,
  actorName: string | undefined,
  otherName: string,
  stance: string
): string {
  const body = smartLowerFirst(stripTrailingPunct(stance));
  if (!body) return '';
  const normalizedOther = otherName.startsWith('The ') ? `the ${otherName.slice(4)}` : otherName;
  if (actorName) {
    const normalizedActor = actorName.startsWith('The ') ? `the ${actorName.slice(4)}` : actorName;
    return `Beside ${normalizedOther}, ${normalizedActor} ${body}.`;
  }
  const plateRef = card.isMajorArcana
    ? card.name.startsWith('The ')
      ? `the ${card.name.slice(4)}`
      : card.name
    : 'this plate';
  return `Beside ${normalizedOther}, ${plateRef} ${body}.`;
}

function extractContentWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3);
}

function hasHighProseOverlap(loreSentence: string, stance: string): boolean {
  const loreWords = new Set(extractContentWords(loreSentence));
  const stanceWords = extractContentWords(stance);
  if (stanceWords.length === 0) return false;
  const matches = stanceWords.filter((w) => loreWords.has(w)).length;
  return matches >= 4 && matches / stanceWords.length >= 0.55;
}

function stitchBridgeWithTieSentence(bridge: string, tieSentence: string): string {
  const cleanBridge = bridge.trim();
  if (cleanBridge.endsWith(',')) {
    return `${cleanBridge} ${tieSentence.charAt(0).toLowerCase()}${tieSentence.slice(1)}`;
  }
  return `${ensureSentenceEnd(cleanBridge)} ${tieSentence}`;
}

function getBeatBridge(role: BeatRole, tone: WitnessToneMeta, seed: number): string {
  const bridges: Record<BeatRole, readonly string[]> = {
    Omen: [
      'It opened with quiet ink.',
      'First to touch the green cloth was this sign.',
      'Before any wager stood,',
    ],
    Approach: [
      'Soon after, the margin narrowed.',
      'A step closer to the lamp,',
      'Across the second turn,',
    ],
    Complication: [
      'Then the record tangled.',
      'A second hand laid claim beside the first.',
      'What looked settled began to drift.',
    ],
    Turn: [
      'Here the evening pivoted.',
      'At the center of the spread,',
      'Everything turned on a single mark.',
    ],
    Escalation: [
      'The weight doubled before anyone spoke.',
      'Still the plate refused to yield.',
      'Past the safe hour,',
    ],
    Reckoning: [
      'What remained to be answered landed plainly.',
      'In the end, the balance chose its shape.',
      'By closing time,',
    ],
    Aftermath: [
      'Only the watermark lingered once the chairs cleared.',
      'By morning, only this margin remained.',
      'Long after the lamps cooled,',
    ],
  };
  const pool = bridges[role];
  return pool[(seed + tone.dieFace) % pool.length];
}

function composeBeatProse(
  card: PlayingCard,
  role: BeatRole,
  tone: WitnessToneMeta,
  domain: string,
  seed: number,
  tie?: CardRelationship
): string {
  const loreEntry = getCardLore(card.id);
  const rankReg = getRankRegister(card);

  if (card.isJoker) {
    const line =
      card.jokerVariant === 'harlequin'
        ? DECK_JOKER_INTRUSIONS[card.deckType].harlequin
        : DECK_JOKER_INTRUSIONS[card.deckType].grand;
    const base = loreEntry?.lore;
    if (!base || base === line) return line;
    return normalizeProse(isFirstPersonText(base) ? `${line} “${ensureSentenceEnd(base)}”` : `${line} ${base}`);
  }

  const bridge = getBeatBridge(role, tone, seed);
  let loreText =
    loreEntry?.lore ??
    `A plate from ${domain} arrives with the quiet gravity of ${card.name}.`;

  let tieSentence = '';
  if (tie && (role === 'Turn' || role === 'Escalation' || role === 'Reckoning')) {
    const otherId = tie.cards[0] === card.id ? tie.cards[1] : tie.cards[0];
    const stance = tie.cards[0] === card.id ? tie.fromLabel : tie.toLabel;
    const otherChar = getCardLore(otherId)?.character;
    if (otherChar) {
      tieSentence = stitchTieSentence(card, loreEntry?.character, otherChar, stance);
      if (tieSentence && !isFirstPersonText(loreText)) {
        const sents = loreText.split(/(?<=[.!?])\s+/).filter(Boolean);
        const nonRedundant = sents.filter((s) => !hasHighProseOverlap(s, stance));
        if (nonRedundant.length < sents.length) {
          loreText = nonRedundant.join(' ').trim();
        }
      }
    }
  }

  const parts: string[] = [];
  if (!loreText && tieSentence) {
    if (role === 'Omen' && seed % 2 === 0) {
      parts.push(tieSentence);
    } else {
      parts.push(stitchBridgeWithTieSentence(bridge, tieSentence));
    }
  } else {
    if (role === 'Omen' && seed % 2 === 0) {
      parts.push(
        isFirstPersonText(loreText)
          ? `The opening plate speaks in its own voice, “${ensureSentenceEnd(loreText)}”`
          : ensureSentenceEnd(loreText)
      );
    } else {
      parts.push(stitchBridgeAndLore(bridge, loreText));
    }

    if (tieSentence) {
      parts.push(tieSentence);
    } else if (role === 'Omen' || role === 'Reckoning') {
      if (tone.id === 'dry' || tone.id === 'chronicle') {
        parts.push(rankReg.clause);
      }
    }
  }

  if (card.reversed) {
    const pivotClause = tone.reversalPivot.replace(/^[^,]+,\s*/, '');
    const revLine = card.reversedMeaning
      ? `Yet turned upside down, the plate speaks of ${smartLowerFirst(stripTrailingPunct(card.reversedMeaning))}; ${smartLowerFirst(pivotClause)}`
      : tone.reversalPivot;
    parts.push(revLine);
  }

  return normalizeProse(parts.join(' '));
}

function getDominantDeckType(cards: PlayingCard[]): DeckType {
  if (cards.length === 0) return 'standard';
  const counts = new Map<DeckType, number>();
  for (const c of cards) {
    counts.set(c.deckType, (counts.get(c.deckType) ?? 0) + 1);
  }
  let best: DeckType = cards[0].deckType;
  let max = 0;
  for (const [dt, count] of counts) {
    if (count > max) {
      max = count;
      best = dt;
    }
  }
  return best;
}

export function generateBroadsideVignette(
  cards: PlayingCard[],
  options: {
    toneId?: WitnessToneId;
    dieFace?: number;
    source?: 'table' | 'daily';
    dateKey?: string;
    almanacDates?: BroadsideAlmanacDates;
  } = {}
): BroadsideVignette {
  const safeCards = cards.length > 0 ? cards : [];
  const deckType = getDominantDeckType(safeCards);
  const cycleTitle = DECK_LORE_META[deckType].cycleTitle;
  const seedBase = hashString(
    `${options.dateKey ?? 'live'}|${safeCards.map((c) => `${c.id}:${c.reversed ? 'r' : 'u'}`).join(',')}`
  );
  const tone = options.toneId
    ? getToneById(options.toneId)
    : options.dieFace !== undefined
    ? getToneByDieFace(options.dieFace)
    : getToneByDieFace((seedBase % 6) + 1);

  const activeTiesResult = findActiveTablePairings(
    safeCards.map((card) => ({ card, faceUp: true }))
  );
  const matchedRels = activeTiesResult.pairings.map((p) => p.relationship);

  // Map card id -> first matched tie touching it so beats can nod to the tie
  const tieByCardId = new Map<string, CardRelationship>();
  for (const rel of matchedRels) {
    if (!tieByCardId.has(rel.cards[0])) tieByCardId.set(rel.cards[0], rel);
    if (!tieByCardId.has(rel.cards[1])) tieByCardId.set(rel.cards[1], rel);
  }

  const roles = getBeatRoles(safeCards.length);
  const beats: VignetteBeat[] = safeCards.map((card, idx) => {
    const role = roles[idx] ?? 'Escalation';
    const domain = getSuitDomain(card);
    const rankReg = getRankRegister(card);
    const lore = getCardLore(card.id);
    const actorName = card.isJoker ? getCardDisplayName(card) : lore?.character;
    const rel = tieByCardId.get(card.id);
    const heading = actorName
      ? `${actorName} · ${domain}`
      : card.isMajorArcana
      ? `${card.name}`
      : `${card.name} · ${domain}`;

    return {
      index: idx,
      roman: ROMAN[idx] ?? String(idx + 1),
      role,
      cardId: card.id,
      card,
      domain,
      actorName,
      rankLabel: rankReg.label,
      heading,
      prose: composeBeatProse(card, role, tone, domain, seedBase + idx * 17, rel),
      isReversed: Boolean(card.reversed),
      isJoker: Boolean(card.isJoker),
      linkedTieTitle: rel?.title,
      linkedCategory: rel?.category,
    };
  });

  const tieHighlights: BroadsideTieHighlight[] = activeTiesResult.pairings.map((p) => {
    const rel = p.relationship;
    return {
      id: rel.id,
      title: rel.title,
      category: rel.category,
      categoryLabel: RELATIONSHIP_CATEGORY_LABELS[rel.category],
      cardAId: p.cardA.id,
      cardBId: p.cardB.id,
      nameA: getCardDisplayName(p.cardA),
      nameB: getCardDisplayName(p.cardB),
      fromLabel: rel.fromLabel,
      toLabel: rel.toLabel,
      scene: rel.scene,
    };
  });

  const jokerNotes: BroadsideJokerNote[] = activeTiesResult.jokerNotes.map((jn) => ({
    id: jn.id,
    jokerId: jn.joker.id,
    jokerName: getCardDisplayName(jn.joker),
    courtName: getCardDisplayName(jn.courtCard),
    title: jn.title,
    line: jn.line,
  }));

  const serialNum = String((seedBase % 889) + 111);
  const title = pickBroadsideTitle(deckType, safeCards, matchedRels, seedBase);
  const domains = Array.from(new Set(safeCards.map((c) => getSuitDomain(c)))).slice(0, 3);
  const subtitle = `${cycleTitle} · ${domains.join(' / ')}`;
  const coda = tone.closingLine;

  const resolvedAlmanacDates =
    options.almanacDates ??
    (options.dateKey ? formatAlmanacDatesFromKey(options.dateKey) : undefined);

  return {
    id: `${options.source ?? 'table'}-${serialNum}-${seedBase.toString(36).slice(0, 6)}`,
    serial: `NO. ${serialNum}`,
    title,
    subtitle,
    deckType,
    cycleTitle,
    tone,
    epigraph: tone.openingPrefix,
    beats,
    tieHighlights,
    jokerNotes,
    coda,
    cardIds: safeCards.map((c) => c.id),
    createdAt: new Date().toISOString(),
    source: options.source ?? 'table',
    dateKey: options.dateKey,
    almanacDates: resolvedAlmanacDates,
  };
}

const HEAVENLY_STEMS = [
  'Jia',
  'Yi',
  'Bing',
  'Ding',
  'Wu',
  'Ji',
  'Geng',
  'Xin',
  'Ren',
  'Gui',
] as const;

const EARTHLY_BRANCHES = [
  'Zi',
  'Chou',
  'Yin',
  'Mao',
  'Chen',
  'Si',
  'Wu',
  'Wei',
  'Shen',
  'You',
  'Xu',
  'Hai',
] as const;

const HEAVENLY_STEMS_HANZI = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const;
const EARTHLY_BRANCHES_HANZI = [
  '子',
  '丑',
  '寅',
  '卯',
  '辰',
  '巳',
  '午',
  '未',
  '申',
  '酉',
  '戌',
  '亥',
] as const;
const CHINESE_MONTH_NAMES = [
  '正月',
  '二月',
  '三月',
  '四月',
  '五月',
  '六月',
  '七月',
  '八月',
  '九月',
  '十月',
  '十一月',
  '十二月',
] as const;
const CHINESE_ONES = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'] as const;

const HEBREW_MONTH_NAMES: Record<string, string> = {
  tishri: 'תשרי',
  tishrei: 'תשרי',
  heshvan: 'חשוון',
  cheshvan: 'חשוון',
  kislev: 'כסלו',
  tevet: 'טבת',
  shevat: 'שבט',
  adar: 'אדר',
  'adar i': 'אדר א׳',
  'adar ii': 'אדר ב׳',
  nisan: 'ניסן',
  iyar: 'אייר',
  iyyar: 'אייר',
  sivan: 'סיון',
  tamuz: 'תמוז',
  tammuz: 'תמוז',
  av: 'אב',
  elul: 'אלול',
};

const HEBREW_HUNDREDS = ['', 'ק', 'ר', 'ש', 'ת'] as const;
const HEBREW_TENS = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'] as const;
const HEBREW_ONES = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'] as const;
const HEBREW_GERESH = '׳';
const HEBREW_GERSHAYIM = '״';

/** Formats a positive integer (day 1–30 or calendar year mod 1000) in traditional Hebrew gematria. */
export function formatHebrewGematria(num: number): string {
  let n = Math.floor(Math.abs(num));
  if (n === 0) return '';
  if (n >= 1000) n %= 1000;

  const letters: string[] = [];
  while (n >= 400) {
    letters.push('ת');
    n -= 400;
  }
  const h = Math.floor(n / 100);
  if (h > 0) {
    letters.push(HEBREW_HUNDREDS[h]);
    n -= h * 100;
  }
  if (n === 15) {
    letters.push('ט', 'ו');
  } else if (n === 16) {
    letters.push('ט', 'ז');
  } else {
    const t = Math.floor(n / 10);
    if (t > 0) {
      letters.push(HEBREW_TENS[t]);
      n -= t * 10;
    }
    if (n > 0) {
      letters.push(HEBREW_ONES[n]);
    }
  }

  if (letters.length === 1) return `${letters[0]}${HEBREW_GERESH}`;
  return `${letters.slice(0, -1).join('')}${HEBREW_GERSHAYIM}${letters[letters.length - 1]}`;
}

function formatChineseDay(dayNum: number): string {
  if (dayNum >= 1 && dayNum <= 9) return `初${CHINESE_ONES[dayNum]}`;
  if (dayNum === 10) return '初十';
  if (dayNum >= 11 && dayNum <= 19) return `十${CHINESE_ONES[dayNum - 10]}`;
  if (dayNum === 20) return '二十';
  if (dayNum >= 21 && dayNum <= 29) return `廿${CHINESE_ONES[dayNum - 20]}`;
  if (dayNum === 30) return '三十';
  return String(dayNum);
}

function formatOrdinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

function formatChineseStemBranch(relatedYear: number): string {
  const idx = (((relatedYear - 4) % 60) + 60) % 60;
  return `${HEAVENLY_STEMS[idx % 10]}-${EARTHLY_BRANCHES[idx % 12]}`;
}

function formatChineseStemBranchHanzi(relatedYear: number): string {
  const idx = (((relatedYear - 4) % 60) + 60) % 60;
  return `${HEAVENLY_STEMS_HANZI[idx % 10]}${EARTHLY_BRANCHES_HANZI[idx % 12]}`;
}

export function parseDateKey(dateKey: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day, 12, 0, 0);
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
}

function formatAlmanacDatesFromKey(dateKey: string): BroadsideAlmanacDates | undefined {
  const parsed = parseDateKey(dateKey);
  return parsed ? formatAlmanacDates(parsed) : undefined;
}

/**
 * Computes parallel Gregorian, Hebrew, and traditional Chinese lunisolar dates
 * for an almanac dateline using native Intl calendars and sexagenary stem-branch years.
 */
export function formatAlmanacDates(dateInput: Date): BroadsideAlmanacDates {
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(dateInput);
  const gregorian = dateInput.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  let hebrew = '';
  let hebrewNative = '';
  let hebrewCompact = '';
  try {
    const parts = new Intl.DateTimeFormat('en-US-u-ca-hebrew', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).formatToParts(dateInput);
    const day = parts.find((p) => p.type === 'day')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    const year = parts.find((p) => p.type === 'year')?.value;
    if (day && month && year) {
      hebrew = `${day} ${month} ${year}`;
      const dayNum = Number.parseInt(day, 10);
      const yearNum = Number.parseInt(year, 10);
      const nativeMonth = HEBREW_MONTH_NAMES[month.trim().toLowerCase()];
      if (nativeMonth && Number.isFinite(dayNum) && Number.isFinite(yearNum)) {
        const dayHeb = formatHebrewGematria(dayNum);
        const yearHeb = formatHebrewGematria(yearNum);
        hebrewCompact = `${dayHeb} ${nativeMonth}`;
        hebrewNative = `${dayHeb} ${nativeMonth} ${yearHeb}`;
      }
    }
  } catch {
    hebrew = '';
    hebrewNative = '';
    hebrewCompact = '';
  }

  let chinese = '';
  let chineseNative = '';
  let chineseCompact = '';
  try {
    const parts = new Intl.DateTimeFormat('en-US-u-ca-chinese', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    }).formatToParts(dateInput);
    const monthRaw = parts.find((p) => p.type === 'month')?.value ?? '';
    const dayRaw = parts.find((p) => p.type === 'day')?.value ?? '';
    const relatedYearRaw =
      parts.find((p) => (p.type as string) === 'relatedYear')?.value ??
      parts.find((p) => p.type === 'year')?.value ??
      '';

    const isLeap = /bis/i.test(monthRaw);
    const monthNum = Number.parseInt(monthRaw.replace(/\D+/g, ''), 10);
    const dayNum = Number.parseInt(dayRaw.replace(/\D+/g, ''), 10);
    const relatedYear = Number.parseInt(relatedYearRaw.replace(/\D+/g, ''), 10);

    if (
      Number.isFinite(monthNum) &&
      monthNum >= 1 &&
      monthNum <= 12 &&
      Number.isFinite(dayNum) &&
      dayNum >= 1 &&
      dayNum <= 30
    ) {
      const monthLabel = `${isLeap ? 'Leap ' : ''}${formatOrdinal(monthNum)} Month`;
      const stemBranch = Number.isFinite(relatedYear)
        ? formatChineseStemBranch(relatedYear)
        : '';
      chinese = stemBranch
        ? `${monthLabel} ${dayNum}, ${stemBranch}`
        : `${monthLabel} ${dayNum}`;

      const monthHanzi = `${isLeap ? '閏' : ''}${CHINESE_MONTH_NAMES[monthNum - 1]}`;
      const dayHanzi = formatChineseDay(dayNum);
      const sbHanzi = Number.isFinite(relatedYear)
        ? formatChineseStemBranchHanzi(relatedYear)
        : '';
      chineseCompact = sbHanzi ? `${sbHanzi} ${monthHanzi}${dayHanzi}` : `${monthHanzi}${dayHanzi}`;
      chineseNative = sbHanzi ? `${sbHanzi}年${monthHanzi}${dayHanzi}` : `${monthHanzi}${dayHanzi}`;
    }
  } catch {
    chinese = '';
    chineseNative = '';
    chineseCompact = '';
  }

  const hebrewFull = hebrewNative ? `${hebrewNative} (${hebrew})` : hebrew;
  const chineseFull = chineseNative ? `${chineseNative} (${chinese})` : chinese;
  const line = [gregorian, hebrewFull, chineseFull].filter(Boolean).join(' · ');
  return {
    weekday,
    gregorian,
    hebrew,
    hebrewNative,
    hebrewCompact,
    chinese,
    chineseNative,
    chineseCompact,
    line,
  };
}

function assembleDailyBroadsideFromRel(
  effectiveCardsById: Map<string, PlayingCard>,
  rel: CardRelationship,
  dateInput: Date,
  dateKey: string,
  seed: number
): {
  vignette: BroadsideVignette;
  cards: PlayingCard[];
  dateLabel: string;
  almanacDates: BroadsideAlmanacDates;
} {
  const cardA = effectiveCardsById.get(rel.cards[0]);
  const cardB = effectiveCardsById.get(rel.cards[1]);

  // Pick a third resonant plate from the same deck (preferably an Ace, Major Arcana, or numbered omen)
  const sameDeck = Array.from(effectiveCardsById.values())
    .filter(
      (c) =>
        c.deckType === rel.deckType &&
        c.id !== rel.cards[0] &&
        c.id !== rel.cards[1] &&
        !c.isJoker
    )
    .sort((a, b) => a.id.localeCompare(b.id));
  const omens = sameDeck.filter(
    (c) => c.shortRank === 'A' || c.isMajorArcana || c.numericValue === 7 || c.numericValue === 9
  );
  const pool = omens.length > 0 ? omens : sameDeck;
  const thirdCard = pool.length > 0 ? pool[(seed >>> 5) % pool.length] : undefined;

  const picked: PlayingCard[] = [];
  if (thirdCard) picked.push(thirdCard);
  if (cardA) picked.push(cardA);
  if (cardB) picked.push(cardB);

  const almanacDates = formatAlmanacDates(dateInput);
  const dateLabel = almanacDates.gregorian;

  const vignette = generateBroadsideVignette(picked, {
    source: 'daily',
    dateKey,
    almanacDates,
  });

  return { vignette, cards: picked, dateLabel, almanacDates };
}

/**
 * Generates Today's Broadside deterministically from the local calendar date (YYYY-MM-DD).
 * Picks a linked pair from the Parlor Ledger + one resonant plate from the same
 * edition so every morning's Archive drawing guarantees a real story.
 */
export function generateDailyBroadside(
  cardsById: Map<string, PlayingCard>,
  dateInput: Date = new Date()
): {
  vignette: BroadsideVignette;
  cards: PlayingCard[];
  dateLabel: string;
  almanacDates: BroadsideAlmanacDates;
} {
  const yyyy = dateInput.getFullYear();
  const mm = String(dateInput.getMonth() + 1).padStart(2, '0');
  const dd = String(dateInput.getDate()).padStart(2, '0');
  const dateKey = `${yyyy}-${mm}-${dd}`;
  const seed = hashString(`riffleroller-daily-${dateKey}`);

  const resolvedRels = CARD_RELATIONSHIPS.filter(
    (r) => cardsById.has(r.cards[0]) && cardsById.has(r.cards[1])
  );
  const publicResolved = resolvedRels.filter((r) => !isInDevelopmentDeck(r.deckType));
  const candidateRels = publicResolved.length > 0 ? publicResolved : resolvedRels;

  if (candidateRels.length > 0) {
    const rel = candidateRels[seed % candidateRels.length];
    return assembleDailyBroadsideFromRel(cardsById, rel, dateInput, dateKey, seed);
  }

  // Graceful fallback if the provided catalog had no matching relationships:
  // synthesize the chosen public edition's cards directly instead of returning empty cards.
  const publicPool = CARD_RELATIONSHIPS.filter((r) => !isInDevelopmentDeck(r.deckType));
  const fallbackPool = publicPool.length > 0 ? publicPool : CARD_RELATIONSHIPS;
  const rel = fallbackPool[seed % fallbackPool.length];
  const fallbackDeck = createDeck(rel.deckType, 2);
  const fallbackMap = new Map<string, PlayingCard>(fallbackDeck.map((c) => [c.id, c]));
  return assembleDailyBroadsideFromRel(fallbackMap, rel, dateInput, dateKey, seed);
}

/**
 * Lightweight standalone generator for Today's Broadside — constructs only the single
 * relevant public deck edition instead of indexing the entire Woodblock Archive exhibition.
 */
export function generateStandaloneDailyBroadside(dateInput: Date = new Date()): {
  vignette: BroadsideVignette;
  cards: PlayingCard[];
  deckCards: PlayingCard[];
  dateLabel: string;
  almanacDates: BroadsideAlmanacDates;
} {
  const yyyy = dateInput.getFullYear();
  const mm = String(dateInput.getMonth() + 1).padStart(2, '0');
  const dd = String(dateInput.getDate()).padStart(2, '0');
  const dateKey = `${yyyy}-${mm}-${dd}`;
  const seed = hashString(`riffleroller-daily-${dateKey}`);

  const publicRels = CARD_RELATIONSHIPS.filter((r) => !isInDevelopmentDeck(r.deckType));
  const candidateRels = publicRels.length > 0 ? publicRels : CARD_RELATIONSHIPS;
  const rel = candidateRels[seed % candidateRels.length];

  const deckCards = createDeck(rel.deckType, 2);
  const deckById = new Map<string, PlayingCard>(deckCards.map((c) => [c.id, c]));
  const result = assembleDailyBroadsideFromRel(deckById, rel, dateInput, dateKey, seed);

  return { ...result, deckCards };
}

export function formatBroadsidePlainText(v: BroadsideVignette): string {
  const mastheadHeader =
    v.source === 'daily' && v.almanacDates?.weekday
      ? `${v.almanacDates.weekday.toUpperCase()} · TODAY’S BROADSIDE`
      : v.almanacDates?.weekday
      ? v.almanacDates.weekday.toUpperCase()
      : null;

  const lines: string[] = [
    ...(mastheadHeader ? [mastheadHeader] : []),
    `${v.title.toUpperCase()} — ${v.serial}`,
    ...(v.almanacDates ? [v.almanacDates.line] : []),
    `${v.subtitle} · ${v.tone.label} Register`,
    '',
    v.epigraph,
    '',
  ];
  for (const b of v.beats) {
    lines.push(`${b.roman}. ${b.role.toUpperCase()} — ${b.heading}`);
    lines.push(b.prose);
    lines.push('');
  }
  if (v.tieHighlights.length > 0) {
    for (const t of v.tieHighlights) {
      lines.push(`[${t.categoryLabel.toUpperCase()}] ${t.title}: ${t.nameA} & ${t.nameB}`);
      lines.push(t.scene);
      lines.push('');
    }
  }
  lines.push(v.coda);
  lines.push('— Pressed by Riffleroller™ · The Woodblock Gallery');
  const etymology =
    v.source === 'daily' ? getWeekdayEtymology(v.almanacDates?.weekday) : undefined;
  if (etymology) {
    lines.push(
      `${etymology.weekday} · ${etymology.gloss} · ${etymology.french.term} · ${etymology.japanese.term} · ${etymology.hebrew.term}`
    );
  }
  return lines.join('\n');
}

// ── Personal Chapbook (localStorage persistence) ───────────────────────────
const CHAPBOOK_KEY = 'riffleroller_chapbook_v1';
const MAX_CHAPBOOK_ENTRIES = 36;

export interface SavedChapbookEntry {
  id: string;
  serial: string;
  title: string;
  subtitle: string;
  deckType: DeckType;
  toneId: WitnessToneId;
  cardIds: string[];
  reversedIds: string[];
  savedAt: string;
  excerpt: string;
}

export function loadChapbook(): SavedChapbookEntry[] {
  try {
    const raw = localStorage.getItem(CHAPBOOK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveChapbookEntry(vignette: BroadsideVignette): SavedChapbookEntry[] {
  const current = loadChapbook();
  if (current.some((e) => e.id === vignette.id)) return current;
  const entry: SavedChapbookEntry = {
    id: vignette.id,
    serial: vignette.serial,
    title: vignette.title,
    subtitle: vignette.subtitle,
    deckType: vignette.deckType,
    toneId: vignette.tone.id,
    cardIds: vignette.cardIds,
    reversedIds: vignette.beats.filter((b) => b.isReversed).map((b) => b.cardId),
    savedAt: new Date().toISOString(),
    excerpt: vignette.beats[0]?.prose ?? vignette.coda,
  };
  const next = [entry, ...current].slice(0, MAX_CHAPBOOK_ENTRIES);
  try {
    localStorage.setItem(CHAPBOOK_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors gracefully
  }
  return next;
}

export function removeChapbookEntry(id: string): SavedChapbookEntry[] {
  const next = loadChapbook().filter((e) => e.id !== id);
  try {
    localStorage.setItem(CHAPBOOK_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors gracefully
  }
  return next;
}
