import { getDeckDefinition, isTarotDeck, type DeckType, type PlayingCard } from '../engine/decks';
import { getCardLore } from './lore';

export type RelationshipCategory = 'debt' | 'vow' | 'rival' | 'unspoken' | 'instrument';

export interface RelationshipCategoryMeta {
  id: RelationshipCategory;
  label: string;
  pluralLabel: string;
}

export const RELATIONSHIP_CATEGORIES: readonly RelationshipCategoryMeta[] = [
  { id: 'debt', label: 'Debt', pluralLabel: 'Debts' },
  { id: 'vow', label: 'Vow', pluralLabel: 'Vows' },
  { id: 'rival', label: 'Rival', pluralLabel: 'Rivals' },
  { id: 'unspoken', label: 'Unspoken', pluralLabel: 'Unspoken' },
  { id: 'instrument', label: 'Instrument', pluralLabel: 'Instruments' },
] as const;

export const RELATIONSHIP_CATEGORY_LABELS: Record<RelationshipCategory, string> = {
  debt: 'Debt',
  vow: 'Vow',
  rival: 'Rival',
  unspoken: 'Unspoken',
  instrument: 'Instrument',
};

export interface CardRelationship {
  id: string;
  deckType: DeckType;
  cards: readonly [string, string];
  category: RelationshipCategory;
  title: string;
  /** How cards[0] stands in relation to cards[1] */
  fromLabel: string;
  /** How cards[1] stands in relation to cards[0] */
  toLabel: string;
  /** Shared micro-scene revealed in the Ledger or when both cards lie face-up on the table */
  scene: string;
}

export interface CardTieView {
  relationship: CardRelationship;
  counterpartId: string;
  /** Label describing this card's stance toward its counterpart */
  stanceLabel: string;
  /** Label describing the counterpart's stance back */
  counterpartLabel: string;
}

export interface JokerInterruptionRule {
  id: string;
  jokerId: 'joker-standard-1' | 'joker-standard-2';
  deckType: DeckType | 'any';
  title: string;
  line: string;
}

export interface ActiveTablePairing {
  id: string;
  kind: 'relationship';
  relationship: CardRelationship;
  cardA: PlayingCard;
  cardB: PlayingCard;
}

export interface ActiveJokerNote {
  id: string;
  kind: 'joker';
  joker: PlayingCard;
  courtCard: PlayingCard;
  title: string;
  line: string;
}

export interface ActiveTableTiesResult {
  pairings: ActiveTablePairing[];
  jokerNotes: ActiveJokerNote[];
  totalCount: number;
}

export interface MarkedHandBeat {
  cardId: string;
  heading: string;
  beat: string;
}

export interface MarkedHand {
  id: string;
  deckType: DeckType;
  title: string;
  subtitle: string;
  epigraph: string;
  beats: readonly MarkedHandBeat[];
}

export const CARD_RELATIONSHIPS: readonly CardRelationship[] = [
  // ── Euchre 24 · The Stolen Hour (Complete 12-Court Web) ──────────────────
  {
    id: 'euc-waltz-hour',
    deckType: 'euchre',
    cards: ['euc-hearts-q', 'euc-hearts-k'],
    category: 'vow',
    title: 'One Trick Before Closing',
    fromLabel: 'Sets two saucers without glancing at the mantel',
    toLabel: 'Raises rye to her before the glass clears',
    scene:
      'They never spend the borrowed hour on grief. Mrs. Lark straightens his wool lapel, August holds the waltz to a slow three-count, and neither checks the brass minute hand.',
  },
  {
    id: 'euc-key-shift',
    deckType: 'euchre',
    cards: ['euc-hearts-j', 'euc-hearts-k'],
    category: 'vow',
    title: 'The Key Shift',
    fromLabel: 'Holds the waltz tempo steady for his father',
    toLabel: 'Taught him to palm a trick without hurrying',
    scene:
      'Kit never interrupts his parents’ turn on the rug; he simply drops the upright piano into a warmer key until August sets the empty tumbler down.',
  },
  {
    id: 'euc-red-bowers',
    deckType: 'euchre',
    cards: ['euc-hearts-j', 'euc-diamonds-j'],
    category: 'instrument',
    title: 'The Red Bowers',
    fromLabel: 'Marks the key change with a knuckle on the mahogany',
    toLabel: 'Draws the fine garnet wire on the downbeat',
    scene:
      'In Euchre the red jacks trade allegiances when trump turns. Across the plumwood table, Kit keeps the time while Jules keeps the stone warm enough to pay for it.',
  },
  {
    id: 'euc-black-bowers',
    deckType: 'euchre',
    cards: ['euc-spades-j', 'euc-clubs-j'],
    category: 'instrument',
    title: 'The Black Bowers',
    fromLabel: 'Carries the spare key to midnight next door',
    toLabel: 'Pins the second hairspring onto the minute hand',
    scene:
      'Silas unlocks the brass bezel; Robin seats the twin hairspring beneath the escapement. Together the black jacks lift sixty clean minutes out from under the parish clock.',
  },
  {
    id: 'euc-thirteenth-chime',
    deckType: 'euchre',
    cards: ['euc-spades-q', 'euc-spades-k'],
    category: 'rival',
    title: 'The Thirteenth Chime',
    fromLabel: 'Waits behind black silk for the stroke he struck from the record',
    toLabel: 'Certified the hour dead at eleven and buttoned his fob',
    scene:
      'Doctor Bell keeps his watch chain tucked tight whenever Mrs. Vale folds her fan. He signed the night closed; she counts the extra stroke aloud just to watch his thumb stiffen.',
  },
  {
    id: 'euc-pot-on-burner',
    deckType: 'euchre',
    cards: ['euc-clubs-q', 'euc-hearts-k'],
    category: 'vow',
    title: 'The Pot on the Burner',
    fromLabel: 'Divides the missing hour into four cups and saves him the warmest',
    toLabel: 'Leaves his coat draped across her fourth plumwood chair',
    scene:
      'Aunt Rue does not ask how long the remedy holds. She measures ten drops into dark glass and leaves the kettle humming until August’s boot heel clears the rug.',
  },
  {
    id: 'euc-plumwood-trefoil',
    deckType: 'euchre',
    cards: ['euc-clubs-q', 'euc-clubs-k'],
    category: 'unspoken',
    title: 'Plumwood & Trefoil',
    fromLabel: 'Steeps cuttings clipped where his workshop meets the belfry',
    toLabel: 'Milled the four chairs so one mortise seam stays loose',
    scene:
      'Gideon claims he cut the plumwood for balance; Rue knows he left one joint unglued so spring could push a pale bud right through the empty chair.',
  },
  {
    id: 'euc-unbought-ring',
    deckType: 'euchre',
    cards: ['euc-diamonds-q', 'euc-hearts-j'],
    category: 'unspoken',
    title: 'The Unbought Ring',
    fromLabel: 'Settled his father’s hour with the garnet meant for her hand',
    toLabel: 'Keeps her velvet case wedged behind the piano ledger',
    scene:
      'Neither names what the stone was meant to seal. When Kit finishes the last bar, Clara checks the empty prong at her collar and pours him rye without a word.',
  },
  {
    id: 'euc-falling-star-ledger',
    deckType: 'euchre',
    cards: ['euc-diamonds-q', 'euc-diamonds-k'],
    category: 'debt',
    title: 'Ledger of the Falling Star',
    fromLabel: 'Set her uncut garnet squarely on his brass caliper',
    toLabel: 'Struck one midnight entry from the observatory almanac',
    scene:
      'Professor Vesper weighs everything twice—first in brass, then in ink. Clara laid the warm stone on his desk, and he closed the shutter over the Larks’ roofline without asking why.',
  },
  {
    id: 'euc-two-watches',
    deckType: 'euchre',
    cards: ['euc-diamonds-k', 'euc-spades-k'],
    category: 'rival',
    title: 'Two Stopped Watches',
    fromLabel: 'Sets a glass star plate beside Bell’s stamped certificate',
    toLabel: 'Refuses to amend the time of death by a single second',
    scene:
      'Two tailored wool coats, two silent pocket watches, one quiet standoff over smoked walnut. Bell insists eleven closed the books; Vesper lets the glass plate argue.',
  },
  {
    id: 'euc-two-level-cups',
    deckType: 'euchre',
    cards: ['euc-spades-q', 'euc-hearts-q'],
    category: 'unspoken',
    title: 'Two Level Cups',
    fromLabel: 'Counts the chimes so the widow never glances at the mantel',
    toLabel: 'Keeps the drapes drawn until Vale folds her black silk fan',
    scene:
      'They sit opposite each other with measured posture. Mrs. Vale keeps watch on the hallway latch while Mrs. Lark finishes her waltz with an absent shoulder.',
  },
  {
    id: 'euc-joiner-horologist',
    deckType: 'euchre',
    cards: ['euc-clubs-k', 'euc-clubs-j'],
    category: 'instrument',
    title: 'Joiner & Horologist',
    fromLabel: 'Built the walnut case thick enough to muffle the second escapement',
    toLabel: 'Calibrated the twin hairspring inside his father’s woodwork',
    scene:
      'Gideon works in wood shavings and linseed oil; Robin works in steel pins and brass loupes. Between them, the mantel clock keeps two separate hours without dropping a tick.',
  },
  {
    id: 'euc-setting-and-wire',
    deckType: 'euchre',
    cards: ['euc-diamonds-j', 'euc-diamonds-q'],
    category: 'debt',
    title: 'Setting & Wire',
    fromLabel: 'Drew the fine wire clean free so his sister’s stone could pay the toll',
    toLabel: 'Trusted only his steady pliers with the velvet clasp',
    scene:
      'Jules asked once whether the Larks’ hour was worth the garnet. Clara laid her palm flat across the box, and he opened all four prongs without scratching the brass.',
  },
  {
    id: 'euc-sugar-bowl-key',
    deckType: 'euchre',
    cards: ['euc-spades-j', 'euc-spades-q'],
    category: 'debt',
    title: 'The Sugar Bowl Key',
    fromLabel: 'Drops the narrow brass key in her porcelain bowl at ten',
    toLabel: 'Pours cream around the key without clinking the spoon',
    scene:
      'Nobody else hears the slight weight settle under the sugar. Silas tips his collar at the door, and Mrs. Vale slides the lid back until the mantel clock clears its throat.',
  },
  {
    id: 'euc-borrowed-transit',
    deckType: 'euchre',
    cards: ['euc-spades-j', 'euc-diamonds-k'],
    category: 'instrument',
    title: 'Borrowed Transit',
    fromLabel: 'Reads the chalk mark on the sill before slipping next door',
    toLabel: 'Logs the precise minute the streetlamp dips below the eaves',
    scene:
      'Vesper never leaves his brass refractor; Silas never carries a lantern. A single chalk line on the slate ledge tells Silas when the Larks’ roof clears the watchman’s eye.',
  },
  {
    id: 'euc-ten-drops-midnight',
    deckType: 'euchre',
    cards: ['euc-clubs-j', 'euc-clubs-q'],
    category: 'vow',
    title: 'Ten Drops at Midnight',
    fromLabel: 'Clips nine dry trefoils where the belfry shadow cuts the stone',
    toLabel: 'Pays him in hot rye and dry woolen gloves',
    scene:
      'Robin climbs the slate eaves with brass calipers in his breast pocket and brings the clippings down before dew sets. Aunt Rue counts them onto the stove before he can warm his hands.',
  },
  {
    id: 'euc-fifth-shadow',
    deckType: 'euchre',
    cards: ['euc-clubs-k', 'euc-spades-k'],
    category: 'rival',
    title: 'The Fifth Shadow',
    fromLabel: 'Refuses to plane the fifth chair’s mark from the floorboards',
    toLabel: 'Counts only four guests in the parlor register',
    scene:
      'Doctor Bell taps the register with an ivory pen and insists four chairs seat four people. Gideon lays a brass square along the plumwood grain and points to the fifth shadow under the lamp.',
  },
  {
    id: 'euc-unspoken-invoice',
    deckType: 'euchre',
    cards: ['euc-hearts-q', 'euc-diamonds-q'],
    category: 'debt',
    title: 'The Unspoken Invoice',
    fromLabel: 'Knows whose empty ring prong paid for the waltz',
    toLabel: 'Slides every black-wax envelope back across the baize untouched',
    scene:
      'Mrs. Lark offered a signed deed twice; twice Clara returned it without breaking the wax. Some parlor debts are settled only by keeping the teacup level.',
  },

  // ── Standard 52 · The River That Left Its Bed (Complete 12-Court Web) ────
  {
    id: 'std-boardroom-survey',
    deckType: 'standard',
    cards: ['std-spades-q', 'std-spades-k'],
    category: 'rival',
    title: 'The Boardroom Survey',
    fromLabel: 'Drove a dark ferrule straight through his district map',
    toLabel: 'Folds the district against his ribs and turns the dry side up',
    scene:
      'Amané left a quarter-inch puncture dead over the old weir. Oren never patched the parchment; he simply keeps the wet crease folded inward until the board adjourns.',
  },
  {
    id: 'std-bedrock-pulse',
    deckType: 'standard',
    cards: ['std-spades-j', 'std-spades-q'],
    category: 'instrument',
    title: 'The Bedrock Pulse',
    fromLabel: 'Counted the tide climbing his ash hatchet shaft below the slate',
    toLabel: 'Plotted the precise boardroom floorboard where the water answered',
    scene:
      'Ketu works six fathoms under the lamp line; Amané works above in wool and pressed linen. One knocked signal against the riveted ceiling keeps both watches synchronized.',
  },
  {
    id: 'std-hatchet-and-deed',
    deckType: 'standard',
    cards: ['std-spades-j', 'std-diamonds-j'],
    category: 'debt',
    title: 'Hatchet & Rain Nib',
    fromLabel: 'Refused to haul the tenth cable until the clay held true',
    toLabel: 'Left the iron-gall deed unsigned on the dry side of the desk',
    scene:
      'Perrin signed away the surface rain, but Ketu owns the pitch beneath the shale. When river silt creeps onto Perrin’s cuffs, he pays Ketu in brass wire rather than silver.',
  },
  {
    id: 'std-dry-side-toll',
    deckType: 'standard',
    cards: ['std-spades-k', 'std-diamonds-k'],
    category: 'rival',
    title: 'The Dry Side Toll',
    fromLabel: 'Claims ownership of every dry acre folded beneath his lapel',
    toLabel: 'Charges passage to any map that refuses to name the current',
    scene:
      'Oren carries the district dry; Azar keeps the ferry landing open anyway. When they meet across smoked walnut, neither speaks until a true verse buys the silence.',
  },
  {
    id: 'std-unmailed-stock',
    deckType: 'standard',
    cards: ['std-hearts-j', 'std-hearts-q'],
    category: 'unspoken',
    title: 'Unmailed Stock',
    fromLabel: 'Flicks coded paper hulls downstream with a gloved wrist',
    toLabel: 'Presses every unanswered line inside heavy cotton stock',
    scene:
      'Ren never signs the dispatches he launches from the weir. Lady Peony recognizes the fold anyway and binds each damp slip between cotton sheets until spring softens the spine.',
  },
  {
    id: 'std-weight-of-silence',
    deckType: 'standard',
    cards: ['std-hearts-q', 'std-hearts-k'],
    category: 'vow',
    title: 'El Peso del Silencio',
    fromLabel: 'Brings the bound cotton ledger once a year before thaw',
    toLabel: 'Reads every absent name aloud until the room grows level',
    scene:
      'Jun never hurries through the drowned margins. Lady Peony holds the spine open with both thumbs while the phonograph stays quiet beneath the parlor floor.',
  },
  {
    id: 'std-contraband-hulls',
    deckType: 'standard',
    cards: ['std-hearts-j', 'std-clubs-j'],
    category: 'instrument',
    title: 'Contraband Hulls',
    fromLabel: 'Launches folded slips along the slack seam beneath the pier',
    toLabel: 'Catches them against a blackened timber pennant facing upstream',
    scene:
      'When the gale turns wrong for lanterns, Ren folds broadsheets four ways into hulls and trusts Rafi’s timber line to snag them dry before the toll gate opens.',
  },
  {
    id: 'std-annual-roll',
    deckType: 'standard',
    cards: ['std-hearts-k', 'std-diamonds-k'],
    category: 'unspoken',
    title: 'The Landing Roll Call',
    fromLabel: 'Speaks the ledger names the toll house left blank',
    toLabel: 'Drops a single copper coin into the chute for each name answered',
    scene:
      'Azar collects passage on everything that crosses the gravel bed. Once a winter, when Jun reads the missing names, Azar lowers the lantern and leaves the iron gate unlatched.',
  },
  {
    id: 'std-upstream-bearings',
    deckType: 'standard',
    cards: ['std-clubs-j', 'std-clubs-q'],
    category: 'instrument',
    title: 'Upstream Bearings',
    fromLabel: 'Reads his blackened pennant against the gale',
    toLabel: 'Maps every unrecorded cistern beneath the floor',
    scene:
      'Rafi’s pennant swings toward the dry timberline; Nilou sets the carved blossom on the floorboards and taps once where hollow stone answers back.',
  },
  {
    id: 'std-orchard-fence',
    deckType: 'standard',
    cards: ['std-clubs-q', 'std-clubs-k'],
    category: 'vow',
    title: 'The Lower Orchard',
    fromLabel: 'Marks the wet plank where the cistern breathes up through clay',
    toLabel: 'Lets the timberline walk straight past his surveyor’s fence',
    scene:
      'Nilou warned Farid the roots would split the lower orchard by thaw. He laid his brass square aside, unlocked the gate, and told her to keep the blossom warm.',
  },
  {
    id: 'std-timber-and-slate',
    deckType: 'standard',
    cards: ['std-clubs-k', 'std-spades-k'],
    category: 'rival',
    title: 'Timberline vs. Blueprint',
    fromLabel: 'Gave the oak leave to pull the stone banks apart',
    toLabel: 'Entered the orchard as drained dry land in the winter book',
    scene:
      'Oren insists the river left permanently; Farid points to the nine-hour pier mark where young grain already stands ankle-deep in cold channel water.',
  },
  {
    id: 'std-blackened-timber',
    deckType: 'standard',
    cards: ['std-clubs-j', 'std-spades-j'],
    category: 'vow',
    title: 'Above & Below the Pilings',
    fromLabel: 'Stakes the wind line above the pier pilings at dusk',
    toLabel: 'Braces the ash timber shafts deep inside the dry bed',
    scene:
      'Rafi watches which way the gale refuses to blow; Ketu listens for the moment the silt sighs back. Between them the whole channel stays mapped in inkless habit.',
  },
  {
    id: 'std-rain-rights',
    deckType: 'standard',
    cards: ['std-diamonds-j', 'std-diamonds-q'],
    category: 'debt',
    title: 'The Rain Rights',
    fromLabel: 'Wears the stiff nib that signed away the channel',
    toLabel: 'Kept the last oxblood seal pressed inside her lapel',
    scene:
      'Perrin’s quill still carries dried iron-gall from the seventh deed. Sabine never demanded the document back; she only rests two fingers over the warm wax whenever he enters the room.',
  },
  {
    id: 'std-oxblood-wax',
    deckType: 'standard',
    cards: ['std-diamonds-q', 'std-hearts-q'],
    category: 'unspoken',
    title: 'Wax Against Cotton',
    fromLabel: 'Carries the seal warm from her own pulse behind wool',
    toLabel: 'Binds the unanswered sheets that never received that stamp',
    scene:
      'Sabine holds the legal wax; Lady Peony holds the private correspondence. Twice a season they trade seats by the frosted glass and drink rye without opening either folio.',
  },
  {
    id: 'std-unclaimed-chute',
    deckType: 'standard',
    cards: ['std-diamonds-j', 'std-diamonds-k'],
    category: 'debt',
    title: 'Nine Weighted Tokens',
    fromLabel: 'Sketches toll balances against the east-bank syndicate',
    toLabel: 'Remembers the calibrated weight of every coin dropped in the chute',
    scene:
      'Perrin calculates the channel at par; Azar weighs what never struck bottom. On fog-heavy nights the clerk stops tallying and lets the ferryman keep the lamp.',
  },
  {
    id: 'std-ferrule-and-wax',
    deckType: 'standard',
    cards: ['std-spades-q', 'std-diamonds-q'],
    category: 'rival',
    title: 'Ferrule & Seal',
    fromLabel: 'Opened the boardroom floor with one clean downward stroke',
    toLabel: 'Pressed eight red seals shut before the water touched her cuff',
    scene:
      'Amané punctures tidy maps; Sabine keeps the wax intact until rain itself breaks the pane. When both sit at the green baize, every glass stays centered off the seams.',
  },
  {
    id: 'std-silent-sluice',
    deckType: 'standard',
    cards: ['std-hearts-j', 'std-hearts-k'],
    category: 'debt',
    title: 'Through the Sluice',
    fromLabel: 'Delivers the damp slips no courier would claim by daylight',
    toLabel: 'Signs the river’s receipts after everyone else goes home',
    scene:
      'Ren never waits for a tip at the door. He slips the wet corner beneath Jun’s candlestick and vanishes back down the brick weir before the phonograph runs down.',
  },
  {
    id: 'std-cedar-and-orchard',
    deckType: 'standard',
    cards: ['std-clubs-k', 'std-hearts-k'],
    category: 'vow',
    title: 'Rings in the Beam',
    fromLabel: 'Saved one walnut notch for the summer missing from the almanac',
    toLabel: 'Keeps the drowned names readable until the floodwall dries',
    scene:
      'Farid reads history in grain rings; Jun reads it in dry ledger ink. Over smoked walnut, the two keep watch on the one year every official book tried to drop.',
  },

  // ── Spanish 48 · The City of Six Gates (Complete 12-Court Web) ───────────
  {
    id: 'esp-harbor-wall',
    deckType: 'spanish',
    cards: ['esp-oros-12', 'esp-copas-12'],
    category: 'rival',
    title: 'The Harbor Wall',
    fromLabel: 'Financed the mortar to shut the harbor out',
    toLabel: 'Made honest thirst sufficient pass for the midnight ferry',
    scene:
      'Don Baltasar pays double now for every dispatch that clears his own limestone wall. Doña Alba simply signs the ferry manifests in dry ink and leaves one gate key on the sill.',
  },
  {
    id: 'esp-groove-in-stone',
    deckType: 'spanish',
    cards: ['esp-oros-10', 'esp-oros-12'],
    category: 'debt',
    title: 'Groove Under the Arch',
    fromLabel: 'Carries every doubled tariff coin beneath his wool cloak',
    toLabel: 'Stamps the gate ledger without meeting the boy’s eyes',
    scene:
      'Tomás has worn a shallow rut straight through the dressed limestone under Baltasar’s western arch. The coins weigh heavier each month; the arch stays narrower.',
  },
  {
    id: 'esp-chalk-on-brick',
    deckType: 'spanish',
    cards: ['esp-oros-10', 'esp-oros-11'],
    category: 'instrument',
    title: 'Chalk Line & Watchcase',
    fromLabel: 'Counts nine stamped pieces resting flat inside his watchcase',
    toLabel: 'Follows the surveyor’s white line climbing straight up the brick',
    scene:
      'Tomás reads the stone at boot height; Estrella reads it from the saddle. When her mare balks at fresh lime, Tomás steps out of the shadow and taps the loose mortar twice.',
  },
  {
    id: 'esp-two-lanes-dusk',
    deckType: 'spanish',
    cards: ['esp-oros-11', 'esp-bastos-11'],
    category: 'vow',
    title: 'Two Lanes at Dusk',
    fromLabel: 'Follows the surveyor’s chalk line climbing the brick',
    toLabel: 'Rides out under smoke and leaves an unlocked gate behind him',
    scene:
      'Estrella’s mare balks wherever fresh mortar hides an old seam; Sancho passes along the outer lane an hour later and slips the iron bolt back with a pruned oak stick.',
  },
  {
    id: 'esp-lamps-past-two',
    deckType: 'spanish',
    cards: ['esp-copas-10', 'esp-copas-11'],
    category: 'unspoken',
    title: 'Lamps Past Two',
    fromLabel: 'Presses her silver cup against the warm brick seam',
    toLabel: 'Salutes every shuttered lamp that stays lit past two',
    scene:
      'Inés listens for her sister’s kettle through the limestone gap. Outside the wall, Beltrán paces the cobbled lane and tips his brim whenever her sill holds light past two.',
  },
  {
    id: 'esp-ferry-watch',
    deckType: 'spanish',
    cards: ['esp-copas-11', 'esp-copas-12'],
    category: 'vow',
    title: 'The Outer Lane Watch',
    fromLabel: 'Walks the mortar blind spot until the midnight ferry docks',
    toLabel: 'Keeps the harbor pass warm in dry ink for late crossings',
    scene:
      'Beltrán never asks who stepped off the plank; Doña Alba never asks why his cuffs smell of bitter orange and smoke. One level cup traded over the parapet settles the night.',
  },
  {
    id: 'esp-cup-and-tile',
    deckType: 'spanish',
    cards: ['esp-copas-10', 'esp-bastos-10'],
    category: 'unspoken',
    title: 'Double Joint & Kettle',
    fromLabel: 'Presses silver to the gap where brick remembers the courtyard',
    toLabel: 'Reads her father’s double joint hidden inside every doorway tile',
    scene:
      'Inés listens for sound through the wall; Aldonza reads the seam by fingertip alone. Between them, the city’s six bolted gates still behave like one open room.',
  },
  {
    id: 'esp-mirror-basin',
    deckType: 'spanish',
    cards: ['esp-espadas-10', 'esp-espadas-11'],
    category: 'instrument',
    title: 'Mirror & Basin',
    fromLabel: 'Watches the stairwell off mirror-honed steel',
    toLabel: 'Answers with one clean heliograph flash across the basin',
    scene:
      'Tavi never turns his head on watch; Cora never raises her voice across the courtyard. One deliberate tilt of honed steel passes the evening dispatch cleanly between them.',
  },
  {
    id: 'esp-dropped-accent',
    deckType: 'spanish',
    cards: ['esp-espadas-11', 'esp-espadas-12'],
    category: 'rival',
    title: 'The Clerk’s Slant',
    fromLabel: 'Flashes the shuttered window count across the rooftops',
    toLabel: 'Compares every margin against the retired clerk’s slant over amber',
    scene:
      'Cora measures speed in daylight; Amaru measures loyalty in pen pressure. When both recognize the same hand in the north packet, the watchhouse stove goes quiet.',
  },
  {
    id: 'esp-stairwell-steel',
    deckType: 'spanish',
    cards: ['esp-espadas-10', 'esp-espadas-12'],
    category: 'debt',
    title: 'Five Inches Recorded',
    fromLabel: 'Holds his blade flat along the gap without glancing back',
    toLabel: 'Inked the slit at five inches and left depth deliberately blank',
    scene:
      'Tavi keeps the stairwell silent; Amaru leaves the depth line empty. Neither officer writes down what bitter-orange wind slips through after curfew.',
  },
  {
    id: 'esp-sap-and-hinge',
    deckType: 'spanish',
    cards: ['esp-bastos-10', 'esp-bastos-12'],
    category: 'vow',
    title: 'The Double Joint',
    fromLabel: 'Traces her father’s hidden joint behind each loose tile',
    toLabel: 'Passes fresh walnut cuttings across the baize each spring',
    scene:
      'Melchor dressed the timber beams before the walls went up; Aldonza found the subtle seam he left on purpose. Each thaw he lays one green shoot beside her cup.',
  },
  {
    id: 'esp-oak-and-bolt',
    deckType: 'spanish',
    cards: ['esp-bastos-11', 'esp-bastos-12'],
    category: 'instrument',
    title: 'Pruned Oak & Hinge',
    fromLabel: 'Slips the rusted bolt with one steady twist of pruned oak',
    toLabel: 'Oils the walnut stock and marks which alley opens cleanly',
    scene:
      'Sancho clears the smoke-hung lane before sunrise; Melchor keeps the inner hinge dressed with warm sap so the iron never cries out in the cold.',
  },
  {
    id: 'esp-seven-loaves',
    deckType: 'spanish',
    cards: ['esp-copas-12', 'esp-espadas-12'],
    category: 'unspoken',
    title: 'Loaves South, Letters North',
    fromLabel: 'Signs honest thirst onto the harbor’s midnight register',
    toLabel: 'Lets the bound packet clear the watchhouse stove unread',
    scene:
      'Doña Alba and Amaru sit on opposite sides of the lime wall yet share the same dry habit: count the loaves honestly, leave the letters sealed.',
  },
  {
    id: 'esp-survey-and-wall',
    deckType: 'spanish',
    cards: ['esp-oros-12', 'esp-bastos-12'],
    category: 'rival',
    title: 'Mortar Against Root',
    fromLabel: 'Paid for dressed limestone thick enough to silence the quay',
    toLabel: 'Watched one live oak crack the bulkhead where mortar dried thin',
    scene:
      'Baltasar weighs the city in brass rivets and gold coin; Melchor watches green shoots pry apart his neatest straight lines without hurrying.',
  },
  {
    id: 'esp-courtyard-flash',
    deckType: 'spanish',
    cards: ['esp-oros-11', 'esp-espadas-11'],
    category: 'instrument',
    title: 'Chalk & Heliograph',
    fromLabel: 'Draws her mare up wherever fresh lime covers a hidden seam',
    toLabel: 'Angles steel sunlight cleanly onto the marked brick Estrella chose',
    scene:
      'One rides the dusty rim of the wall; the other holds the rooftops. Between hoofbeat and steel flash, no sealed courier rides uncounted.',
  },
  {
    id: 'esp-doorway-pass',
    deckType: 'spanish',
    cards: ['esp-oros-10', 'esp-bastos-10'],
    category: 'debt',
    title: 'The Notched Brass Tag',
    fromLabel: 'Brings word from beneath the limestone arch before curfew',
    toLabel: 'Shows the notched brass tag that opens her father’s seam',
    scene:
      'Tomás learned the safe hours from watching the shadow beneath the gate; Aldonza taught him which doorway tile yields without scraping the lime.',
  },
  {
    id: 'esp-kettle-and-flash',
    deckType: 'spanish',
    cards: ['esp-copas-10', 'esp-espadas-10'],
    category: 'vow',
    title: 'Kettle & Stairwell',
    fromLabel: 'Sets her silver cup upright so the warm steam clears the sill',
    toLabel: 'Checks the reflection in his honed blade before knocking twice',
    scene:
      'Tavi guards the stairwell in silence while Inés keeps the grate quiet. A single metallic tap on the banister tells her when the corridor runs clear.',
  },
  {
    id: 'esp-outer-smoke',
    deckType: 'spanish',
    cards: ['esp-copas-11', 'esp-bastos-11'],
    category: 'unspoken',
    title: 'Past Two Under Smoke',
    fromLabel: 'Tips his hat to every shuttered sill still glowing in the dark',
    toLabel: 'Leaves the outer bolt pulled back half an inch behind his horse',
    scene:
      'Beltrán walks the cobbles; Sancho slips through the alleys. Neither ever confirms the favor aloud, yet the lantern always finds an unlocked hinge.',
  },

  // ── Tarot 78 · The Sky Beneath the Table (Complete 16-Court + Major Web) ─
  {
    id: 'tarot-footlights-silence',
    deckType: 'tarot',
    cards: ['tarot-wands-q', 'tarot-wands-k'],
    category: 'unspoken',
    title: 'Footlights & Silence',
    fromLabel: 'Tilts her brass reading lamp toward whichever chair holds the cards',
    toLabel: 'Can hush the entire gallery with a single syllable',
    scene:
      'Bram commands the room with restraint; Marisol decides who sits inside the warm circle of brass light. Neither raises a voice when the velvet rope closes.',
  },
  {
    id: 'tarot-matchbook-wire',
    deckType: 'tarot',
    cards: ['tarot-wands-p', 'tarot-wands-kn'],
    category: 'instrument',
    title: 'Matchbook & Fuse Wire',
    fromLabel: 'Keeps one dry matchbook tucked cleanly inside her cuff',
    toLabel: 'Arrives an hour early carrying warm fuse wire to flooded rooms',
    scene:
      'Sirocco runs ahead of the storm to dry the main switch; Luma holds the spare strike until the room quietly asks for light.',
  },
  {
    id: 'tarot-reading-lamp-strike',
    deckType: 'tarot',
    cards: ['tarot-wands-p', 'tarot-wands-q'],
    category: 'vow',
    title: 'First Light, Quiet Seat',
    fromLabel: 'Waits beside the wings until Marisol tilts the brass hood',
    toLabel: 'Checks the stagehand’s cuff before unlocking the velvet rope',
    scene:
      'Luma never forces a copper arc early. She reads the slight tilt of Marisol’s lamp and strikes clean only when the quietest chair leans forward.',
  },
  {
    id: 'tarot-curtain-locked',
    deckType: 'tarot',
    cards: ['tarot-wands-kn', 'tarot-wands-k'],
    category: 'debt',
    title: 'After Final Curtain',
    fromLabel: 'Carries the spare wire when the parlor surges past seven',
    toLabel: 'Once locked the gallery down with two quiet words',
    scene:
      'Sirocco keeps the bulbs warm for late arrivals; Bram remembers the night two syllables shut the house early. Between them the fuse panel never hums out of tune.',
  },
  {
    id: 'tarot-house-by-sea',
    deckType: 'tarot',
    cards: ['tarot-cups-q', 'tarot-cups-k'],
    category: 'vow',
    title: 'The House by the Sea',
    fromLabel: 'Listens without blinking until old grievances settle smooth',
    toLabel: 'Passes warm broth across the baize before foul-weather deals',
    scene:
      'When harbor fog stalls over the seawall, Pelago takes the head of the table and Nacre takes the quiet chair at his left. No storm deal begins until both cups are warm.',
  },
  {
    id: 'tarot-sealed-tides',
    deckType: 'tarot',
    cards: ['tarot-cups-p', 'tarot-cups-kn'],
    category: 'debt',
    title: 'Tide Tables & Dark Glass',
    fromLabel: 'Trades sealed harbor charts for what the dock pilots drop',
    toLabel: 'Pours slow dark glass from a waxed satchel for homesick clerks',
    scene:
      'Minnow brings the wet timing; Elian brings the quiet drink. On foggy nights they swap news behind the breakwater until the steamer whistle answers.',
  },
  {
    id: 'tarot-shell-and-satchel',
    deckType: 'tarot',
    cards: ['tarot-cups-kn', 'tarot-cups-q'],
    category: 'unspoken',
    title: 'The Unhurried Pour',
    fromLabel: 'Arrives light with one waxed satchel and salt on his collar',
    toLabel: 'Keeps the spare etched tumbler turned upright behind the bar',
    scene:
      'Elian never announces when he is docking. Nacre simply sets a clean glass beside her chair and waits for the grievance to settle smooth.',
  },
  {
    id: 'tarot-harbor-runner',
    deckType: 'tarot',
    cards: ['tarot-cups-p', 'tarot-cups-k'],
    category: 'instrument',
    title: 'Slack Water Watch',
    fromLabel: 'Flags whichever mast cleared the mist with the real manifest',
    toLabel: 'Holds the seawall table until the true runner knocks twice',
    scene:
      'Seven versions of the manifest circulate every squall. Minnow brings the dry copy straight to Pelago before the shutters latch.',
  },
  {
    id: 'tarot-margin-turbine',
    deckType: 'tarot',
    cards: ['tarot-swords-q', 'tarot-swords-k'],
    category: 'rival',
    title: 'Margin & Turbine',
    fromLabel: 'Struck a single adjective and opened twelve sealed doors',
    toLabel: 'Bound the crosswind to the shaft and settled its fee in ink',
    scene:
      'Solon builds rulings meant to hold against gales; Vera reads the margin until one loose word gives way. Both admire the clean cut of the other’s steel.',
  },
  {
    id: 'tarot-draft-and-echo',
    deckType: 'tarot',
    cards: ['tarot-swords-p', 'tarot-swords-kn'],
    category: 'instrument',
    title: 'Beneath the Transom',
    fromLabel: 'Clocked the draft shifting before the brass barometer moved',
    toLabel: 'Outran the echo of his own instruction down the stairwell',
    scene:
      'Pip spots the wind turning early; Gale moves before the ink dries. When both arrive at the bottom landing together, the room knows to keep its voice low.',
  },
  {
    id: 'tarot-transom-margin',
    deckType: 'tarot',
    cards: ['tarot-swords-p', 'tarot-swords-q'],
    category: 'vow',
    title: 'Two Pages Left Behind',
    fromLabel: 'Brings word of what moved behind the transom after midnight',
    toLabel: 'Leaves the five polished alibis and keeps the two true pages',
    scene:
      'Vera trusts Pip’s ear over every sealed statement on the docket. One quick nod under the lamp decides which adjective gets struck before noon.',
  },
  {
    id: 'tarot-crosswind-order',
    deckType: 'tarot',
    cards: ['tarot-swords-kn', 'tarot-swords-k'],
    category: 'rival',
    title: 'Faster Than the Ruling',
    fromLabel: 'Already reached the breakwater before the final signature cooled',
    toLabel: 'Files the fee in ledger ink whether the wind approves or not',
    scene:
      'Solon hates unrecorded speed; Gale hates slow rulings. Each respects the measured moment the other holds still.',
  },
  {
    id: 'tarot-bonded-house',
    deckType: 'tarot',
    cards: ['tarot-pentacles-q', 'tarot-pentacles-k'],
    category: 'debt',
    title: 'The Bonded House',
    fromLabel: 'Keeps brass pruning shears tucked inside her cuff for stray petitions',
    toLabel: 'Stamps every crate leaving the vault—even the unlisted ones',
    scene:
      'Barley’s initials clear customs without a raised brow; Pomona trims the ledger margins so nothing unlisted ever lingers past noon.',
  },
  {
    id: 'tarot-milled-solstice',
    deckType: 'tarot',
    cards: ['tarot-pentacles-p', 'tarot-pentacles-kn'],
    category: 'instrument',
    title: 'Milled Edge & Solstice',
    fromLabel: 'Reads the milled edge of a coin like a cloud ceiling',
    toLabel: 'Clears customs on the measured minute of the solstice',
    scene:
      'Ansel assays weight by thumb; Rowan measures timing by horizon. Together they move every crate without chipping a single brass seal.',
  },
  {
    id: 'tarot-shears-and-coin',
    deckType: 'tarot',
    cards: ['tarot-pentacles-p', 'tarot-pentacles-q'],
    category: 'vow',
    title: 'The Eighth Casting',
    fromLabel: 'Brings every light-weight shilling straight past the conservatory gate',
    toLabel: 'Locks the gate behind him and trims the ledger clean',
    scene:
      'Pomona watches the margin lines; Ansel watches the silver rim. Nothing thin or clipped clears the vault when both chairs are occupied.',
  },
  {
    id: 'tarot-customs-stamp',
    deckType: 'tarot',
    cards: ['tarot-pentacles-kn', 'tarot-pentacles-k'],
    category: 'unspoken',
    title: 'Unlisted Crates',
    fromLabel: 'Rides slow enough that every dock pilot stops asking questions',
    toLabel: 'Stamps the lid once in brass and slides the ledger shut',
    scene:
      'Rowan never rushes a crossing; Barley never asks what lies beneath the packing straw. Their silence has kept the bonded house standing through seven winters.',
  },
  {
    id: 'tarot-stage-and-tide',
    deckType: 'tarot',
    cards: ['tarot-wands-k', 'tarot-cups-k'],
    category: 'unspoken',
    title: 'Gallery & Seawall',
    fromLabel: 'Closes the velvet curtain when the harbor beacon fades',
    toLabel: 'Leaves warm broth steaming at the head of the backbar',
    scene:
      'Bram rules by lamp and hush; Pelago rules by fog and salt. When the squall hits both houses together, they share one unhurried round before dawn.',
  },
  {
    id: 'tarot-lamp-and-shell',
    deckType: 'tarot',
    cards: ['tarot-wands-q', 'tarot-cups-q'],
    category: 'vow',
    title: 'Lamp & Smooth Shell',
    fromLabel: 'Turns the warm brass hood toward the quietest corner chair',
    toLabel: 'Listens without blinking until the room forgets the storm',
    scene:
      'Marisol sets the light; Nacre keeps the silence level. Anyone carrying an unfinished grievance leaves lighter after sitting between them.',
  },
  {
    id: 'tarot-struck-vault',
    deckType: 'tarot',
    cards: ['tarot-swords-q', 'tarot-pentacles-q'],
    category: 'rival',
    title: 'Adjective & Shears',
    fromLabel: 'Opened twelve sealed doors with one stroke of ink',
    toLabel: 'Waited at the desk with brass shears before the wax cooled',
    scene:
      'Vera frees what rulings lock away; Pomona prunes what leaks out too early. Their quiet duels over smoked walnut never raise a glass above a whisper.',
  },
  {
    id: 'tarot-wind-and-crate',
    deckType: 'tarot',
    cards: ['tarot-swords-k', 'tarot-pentacles-k'],
    category: 'debt',
    title: 'Fee in Ink, Stamp in Brass',
    fromLabel: 'Prices the crosswind turning the harbor turbine shaft',
    toLabel: 'Settles the bonded house’s bill before customs opens',
    scene:
      'Solon bills in dry precision; Barley pays in crisp initialed crates. Neither ever owes a line past the solstice.',
  },
  // Key Tarot Major Arcana Bridge Ties
  {
    id: 'tarot-split-dome-marisol',
    deckType: 'tarot',
    cards: ['tarot-major-16', 'tarot-wands-q'],
    category: 'instrument',
    title: 'After the Dome Split',
    fromLabel: 'Opened the roof along its rivet line toward the bay',
    toLabel: 'Tilted her brass reading lamp toward the newly visible beacon',
    scene:
      'When lightning parted the copper observatory dome, Marisol did not move her chair. She simply angled her hood to match the harbor light reaching the bar.',
  },
  {
    id: 'tarot-star-luma',
    deckType: 'tarot',
    cards: ['tarot-major-17', 'tarot-wands-p'],
    category: 'vow',
    title: 'The Surviving Filament',
    fromLabel: 'Kept one vacuum filament burning straight through the blackout',
    toLabel: 'Tucked a spare matchbook behind her cuff just in case',
    scene:
      'The whole harbor set its watches to that single bulb for years. Luma watches its warm amber edge whenever the gallery dips low.',
  },
  {
    id: 'tarot-moon-elian',
    deckType: 'tarot',
    cards: ['tarot-major-18', 'tarot-cups-kn'],
    category: 'unspoken',
    title: 'Half a Minute Ahead',
    fromLabel: 'Reached the far pier wearing the same wool coat before dawn',
    toLabel: 'Left a waxed satchel sitting dry beneath the mooring ring',
    scene:
      'Elian never hurries along the pier anymore; he knows the shadow in his coat always arrives thirty seconds early to test the plank.',
  },
  {
    id: 'tarot-world-barley',
    deckType: 'tarot',
    cards: ['tarot-major-21', 'tarot-pentacles-k'],
    category: 'debt',
    title: 'Blueprint Under the Chip',
    fromLabel: 'Hid the plan of every parlor room left unvisited',
    toLabel: 'Stamped the vault copy before handing back the weighted chip',
    scene:
      'You lift your seat marker and find the entire bonded house sketched cleanly in pale ink beneath the felt.',
  },

  // ── Thoth 78 · The Brass Meridian (Ferriss) ─────────────────────────────
  // Wands — The Kiln of Mirrors
  {
    id: 'thoth-kiln-hearth',
    deckType: 'thoth',
    cards: ['thoth-wands-q', 'thoth-wands-kn'],
    category: 'vow',
    title: 'The Ringed Hearth',
    fromLabel: 'Combs the hearth-draught so drifting sparks settle in quiet rings',
    toLabel: 'Rides straight through the kiln door before the embers cool',
    scene:
      'Vaelor brings raw heat back from the furnace lane; Saffra passes her copper comb once through the air until the cinders line up along the masonry.',
  },
  {
    id: 'thoth-noon-ridge',
    deckType: 'thoth',
    cards: ['thoth-wands-pr', 'thoth-wands-pn'],
    category: 'rival',
    title: 'Lantern & Noon Ridge',
    fromLabel: 'Swings live charcoal past dry thatch whenever the ridge wind turns',
    toLabel: 'Drives a mirrored chariot along the cornice, signing orders in amber',
    scene:
      'Helios likes every beam ruled straight to zenith; Cinder prefers the spark that slips sideways off the bronze rail. Neither lets the other claim the fire.',
  },
  {
    id: 'thoth-copper-comb',
    deckType: 'thoth',
    cards: ['thoth-wands-pr', 'thoth-wands-q'],
    category: 'instrument',
    title: 'Live Coal & Copper Teeth',
    fromLabel: 'Carries live charcoal down the gallery in a pierced brass lantern',
    toLabel: 'Stills the kiln flue before stray ash reaches the drafting linen',
    scene:
      'Whenever Cinder leaves the furnace shutter swinging, Saffra draws her copper comb through the flue. One keeps the fire moving; the other keeps the roof.',
  },
  {
    id: 'thoth-amber-brand',
    deckType: 'thoth',
    cards: ['thoth-wands-pn', 'thoth-wands-kn'],
    category: 'debt',
    title: 'Orders in Scorched Amber',
    fromLabel: 'Signs kiln dispatches by focusing noon light onto amber wax',
    toLabel: 'Hauls a fresh brand through the iron door before the seal cools',
    scene:
      'Helios drafted the mirror grid that doubled the foundry’s draw; Vaelor still pays the balance in fresh brands hauled straight from the lower kiln.',
  },
  // Cups — The Cistern of Indigo
  {
    id: 'thoth-cistern-seal',
    deckType: 'thoth',
    cards: ['thoth-cups-q', 'thoth-cups-kn'],
    category: 'vow',
    title: 'The Sealed Lapis Flask',
    fromLabel: 'Splits salt fog through a curved prism to read submerged blueprints',
    toLabel: 'Carries a sealed lapis flask across rough chop only for proven hands',
    scene:
      'Calder unstoppers the lapis flask only at Nerine’s limestone bench. One pour across her curved glass reveals the tide marks no dry ink will hold.',
  },
  {
    id: 'thoth-breakwater-sluice',
    deckType: 'thoth',
    cards: ['thoth-cups-pr', 'thoth-cups-pn'],
    category: 'instrument',
    title: 'Breakwater to Conservatory',
    fromLabel: 'Carries a tilted glass across wet stone without losing a bead',
    toLabel: 'Chalks moonlight sluice lines so calm water climbs the steps',
    scene:
      'Tidewright cuts the stone channels by night; Lirien walks the lip at first light with a brimming tumbler to test whether a single level drifted.',
  },
  {
    id: 'thoth-curved-prism',
    deckType: 'thoth',
    cards: ['thoth-cups-pr', 'thoth-cups-q'],
    category: 'unspoken',
    title: 'One Bright Bead',
    fromLabel: 'Sets a calm tumbler beside the curved lens before the fog rolls in',
    toLabel: 'Reads wet lines in the prism without asking where the water rose',
    scene:
      'Lirien leaves a single steady glass on the marble sill at dusk. Nerine tilts her prism over the rim, reading tomorrow’s tide before either speaks.',
  },
  {
    id: 'thoth-moonlit-flask',
    deckType: 'thoth',
    cards: ['thoth-cups-pn', 'thoth-cups-kn'],
    category: 'debt',
    title: 'Uphill Against the Chop',
    fromLabel: 'Opens the upper sluice gate whenever a harbor lantern dips twice',
    toLabel: 'Pays for quiet passage with raw lapis brine from the outer pier',
    scene:
      'Tidewright kept the conservatory lock open during the gale that nearly sank Calder’s skiff. Every crossing since leaves one sealed measure on the weir.',
  },
  // Swords — The Draftsman’s Gale
  {
    id: 'thoth-glass-and-gale',
    deckType: 'thoth',
    cards: ['thoth-swords-q', 'thoth-swords-kn'],
    category: 'rival',
    title: 'Load-Bearing Clause',
    fromLabel: 'Turns a cold glass eye until florid rulings shrink to bare beams',
    toLabel: 'Rides the high gale between belltowers, delivering decrees before noon',
    scene:
      'Aurex hands down rulings at the speed of a roof squall; Clarity holds them under her cold lens until only the load-bearing clauses stay standing.',
  },
  {
    id: 'thoth-cupola-draft',
    deckType: 'thoth',
    cards: ['thoth-swords-pr', 'thoth-swords-pn'],
    category: 'instrument',
    title: 'Needles in the Cupola',
    fromLabel: 'Cuts stray rumors out of the transom draft before they reach the slate',
    toLabel: 'Maps every crosswind inside the dome with brass needles and graphite',
    scene:
      'Zephyr charts where the cupola air turns cold; Vespera trims the loose talk out of that current before it reaches the drafting tables below.',
  },
  {
    id: 'thoth-load-bearing',
    deckType: 'thoth',
    cards: ['thoth-swords-pr', 'thoth-swords-q'],
    category: 'vow',
    title: 'Clean Slate Before Noon',
    fromLabel: 'Clears whispered clauses from the stairwell before the docket opens',
    toLabel: 'Tests every remaining line against her cold glass eye and steel rule',
    scene:
      'Vespera clears the corridor of hearsay so Clarity never wastes a lens on noise. Between them, no crooked clause survives past the morning bell.',
  },
  {
    id: 'thoth-belltower-notes',
    deckType: 'thoth',
    cards: ['thoth-swords-pn', 'thoth-swords-kn'],
    category: 'debt',
    title: 'Graphite Between Belltowers',
    fromLabel: 'Pins fresh crosswind sheets to the belfry rail before the squall hits',
    toLabel: 'Owes every safe roof crossing to notes inked in the cupola draft',
    scene:
      'Aurex rides the narrow parapet only after checking Zephyr’s graphite wind-sheet. One missed gust would send both ruling and rider over the cornice.',
  },
  // Disks — The Mint of Angles
  {
    id: 'thoth-cedar-sill',
    deckType: 'thoth',
    cards: ['thoth-disks-q', 'thoth-disks-kn'],
    category: 'vow',
    title: 'Cedar Oil & Corner Seal',
    fromLabel: 'Keeps a cedar-scented ledger where neither coin nor breath goes loose',
    toLabel: 'Bears the heavy corner seal through winter lanes and sets it true',
    scene:
      'Garrick lays the cold brass cornerstone straight across the frost-bound sill; Terracina inks the tally beside it before the clay dries on his boots.',
  },
  {
    id: 'thoth-mortar-mallet',
    deckType: 'thoth',
    cards: ['thoth-disks-pr', 'thoth-disks-pn'],
    category: 'instrument',
    title: 'Seed in the Mortar Seam',
    fromLabel: 'Plants a faceted brass seed inside dressed mortar and waits on stone',
    toLabel: 'Taps every iron girder with a wooden mallet, listening for true ring',
    scene:
      'Ochre knows which hairline seam will open by spring; Bramwell taps the adjacent beam with his mallet to be sure the arch carries the shift.',
  },
  {
    id: 'thoth-clay-and-seed',
    deckType: 'thoth',
    cards: ['thoth-disks-pr', 'thoth-disks-q'],
    category: 'unspoken',
    title: 'Rain-Soaked Clay',
    fromLabel: 'Leaves one faceted brass stud on the corner of the cedar desk',
    toLabel: 'Records the deposit without asking which wall is about to give way',
    scene:
      'Ochre drops a single brass seed onto Terracina’s blotter whenever a foundation softens. Terracina enters the date in wet ink and orders extra lime.',
  },
  {
    id: 'thoth-winter-girder',
    deckType: 'thoth',
    cards: ['thoth-disks-pn', 'thoth-disks-kn'],
    category: 'debt',
    title: 'The Sounding Sill',
    fromLabel: 'Tests the lintel stone with a calm mallet before any seal is laid',
    toLabel: 'Hauls dressed brass through sleet to square the treasury wall',
    scene:
      'Bramwell caught a hollow beam under the north sill before Garrick laid the winter seal. Garrick still leaves his first minted slug on Bramwell’s bench.',
  },
  // Cross-Suit Ferriss Ties
  {
    id: 'thoth-kiln-and-cistern',
    deckType: 'thoth',
    cards: ['thoth-wands-kn', 'thoth-cups-kn'],
    category: 'rival',
    title: 'Ember Against Brine',
    fromLabel: 'Steps through the kiln arch trailing dry sparks and iron heat',
    toLabel: 'Crosses the same courtyard bearing cold salt water under lapis wax',
    scene:
      'Vaelor wants the conservatory furnace stoked higher; Calder guards the cool cistern beneath its floor. When they pass on the stairs, brass fittings sweat.',
  },
  {
    id: 'thoth-sparks-and-fog',
    deckType: 'thoth',
    cards: ['thoth-wands-q', 'thoth-cups-q'],
    category: 'unspoken',
    title: 'Comb & Prism',
    fromLabel: 'Settles loose furnace sparks into quiet rings along the copper rail',
    toLabel: 'Parts salt mist through curved glass until the hidden survey shows',
    scene:
      'Saffra tames dry heat; Nerine reads damp fog. At dusk they trade places on the upper terrace, each leaving the balustrade calm for the other’s watch.',
  },
  {
    id: 'thoth-beam-and-ledger',
    deckType: 'thoth',
    cards: ['thoth-swords-q', 'thoth-disks-q'],
    category: 'rival',
    title: 'Cold Glass & Cedar Ledger',
    fromLabel: 'Strips ornamental language from every deed until bare stone remains',
    toLabel: 'Defends every margin entry paid in rain-soaked clay and stamped brass',
    scene:
      'Clarity cuts clauses down to steel bones; Terracina insists the mortar holding those bones still costs coin. Their audits end only when the lamp oil runs low.',
  },
  {
    id: 'thoth-gale-and-seal',
    deckType: 'thoth',
    cards: ['thoth-swords-kn', 'thoth-disks-kn'],
    category: 'debt',
    title: 'Belltower Ruling, Winter Sill',
    fromLabel: 'Drops decisive rulings from the belfry before the noon chime settles',
    toLabel: 'Carries the heavy brass seal up frozen alleys to make the order bind',
    scene:
      'Aurex can decree a boundary from the high ridge, yet nothing stays built until Garrick hauls the corner seal through snow to lock the sill in place.',
  },
  // Key Ferriss Major Arcana Bridge Ties
  {
    id: 'thoth-heliostat-helios',
    deckType: 'thoth',
    cards: ['thoth-major-19', 'thoth-wands-pn'],
    category: 'instrument',
    title: 'Twelve Petals at Zenith',
    fromLabel: 'Opens twelve brass petals so every table stands clear of shadow',
    toLabel: 'Steers his mirrored chariot along the noon line to catch the glare',
    scene:
      'For one bright hour at zenith the Heliostat holds the courtyard clear of shadow, letting Helios sign every kiln charter straight off the reflected bronze.',
  },
  {
    id: 'thoth-glassblower-nerine',
    deckType: 'thoth',
    cards: ['thoth-major-14', 'thoth-cups-q'],
    category: 'vow',
    title: 'Brine Into Molten Vermilion',
    fromLabel: 'Pours lapis brine into molten vermilion until steam cools to brass',
    toLabel: 'Grinds the cooled lens to split harbor fog into readable blueprints',
    scene:
      'Every curved prism on Nerine’s bench was blown in the Alchemical Glassblower’s furnace—tempered once in lapis brine so salt mist never clouds the glass.',
  },
  {
    id: 'thoth-spire-vespera',
    deckType: 'thoth',
    cards: ['thoth-major-16', 'thoth-swords-pr'],
    category: 'rival',
    title: 'When the Mortar Line Parted',
    fromLabel: 'Flung every locked shutter open toward the clean blue bay at noon',
    toLabel: 'Stood in the sudden transom draft slicing loose rumors out of the air',
    scene:
      'When the noon arc split the spire’s mortar line, every bolted shutter banged wide. Vespera stayed at the transom, trimming the panic before it crossed the floor.',
  },
  {
    id: 'thoth-arbiter-bramwell',
    deckType: 'thoth',
    cards: ['thoth-major-8', 'thoth-disks-pn'],
    category: 'unspoken',
    title: 'Ochre Feather & Lead Plummet',
    fromLabel: 'Sets a feather beside a plummet until the whole room admits its slant',
    toLabel: 'Taps the floor girder with his wooden mallet, checking the same tilt',
    scene:
      'The Arbiter checks the room’s balance in silence; Bramwell checks the steel beneath the floorboards. Neither speaks until the bubble settles dead center.',
  },

  // ── Venetia · Bauta, Tarot 78 (15th-Century Venetian Tarocchi) ──────────
  // Wands — Turned Walnut & Laurel
  {
    id: 'venetia-loggia-joinery',
    deckType: 'venetia',
    cards: ['bauta-queen-wands', 'bauta-king-wands'],
    category: 'vow',
    title: 'Saffron Brocade & Marble Lions',
    fromLabel: 'Holds the walnut staff steady across the sunlit loggia rail',
    toLabel: 'Guards the guildhall bench between twin sculpted marble lions',
    scene:
      'Before any walnut rod leaves the joinery, the Grand Master lays it across the Lady’s saffron sleeve. If the grain stays warm in shade, the contract seals.',
  },
  {
    id: 'venetia-piazza-grain',
    deckType: 'venetia',
    cards: ['bauta-page-wands', 'bauta-knight-wands'],
    category: 'rival',
    title: 'Steps & Battlements',
    fromLabel: 'Reads fresh walnut grain slowly beside warm masonry steps',
    toLabel: 'Gallops past terraced stone with a flame-tipped baton raised',
    scene:
      'The Apprentice insists a baton must season before it bears news; the Courier laughs from the saddle and scorches the piazza cobbles before the varnish dries.',
  },
  {
    id: 'venetia-walnut-steps',
    deckType: 'venetia',
    cards: ['bauta-page-wands', 'bauta-queen-wands'],
    category: 'instrument',
    title: 'Fresh Grain on the Loggia',
    fromLabel: 'Brings newly turned olive-and-walnut staves up the stone stair',
    toLabel: 'Tests each shaft beneath sunflower heraldry before dusk falls',
    scene:
      'Every fresh stave climbs the loggia steps wrapped in oiled linen. The Apprentice listens for sap; the Lady measures its balance against her saffron cuff.',
  },
  {
    id: 'venetia-baton-lions',
    deckType: 'venetia',
    cards: ['bauta-knight-wands', 'bauta-king-wands'],
    category: 'debt',
    title: 'Laurel Rings & Soot',
    fromLabel: 'Rides dispatches straight through afternoon smoke across the square',
    toLabel: 'Cuts replacement laurel rings whenever a baton returns charred',
    scene:
      'The Courier has burned through three guild batons since carnival. Each time, the Grand Master replaces the gilded collar and adds one notch to his bench.',
  },
  // Cups — Verdigris & Gilded Chalice
  {
    id: 'venetia-pearls-arsenal',
    deckType: 'venetia',
    cards: ['bauta-queen-cups', 'bauta-king-cups'],
    category: 'vow',
    title: 'Water-Stone & Trident',
    fromLabel: 'Balances a winged chalice across carved Venetian water-stone',
    toLabel: 'Steers the Arsenal ledger beside bronze cup and gilded trident',
    scene:
      'No hull slides down the Arsenal ways until the Dogaressa dips her pearls into the winged cup. The Admiral drinks the salt rim and signs the launch tide.',
  },
  {
    id: 'venetia-seawall-causeway',
    deckType: 'venetia',
    cards: ['bauta-page-cups', 'bauta-knight-cups'],
    category: 'instrument',
    title: 'Seawall to Marshstone',
    fromLabel: 'Watches silver fish crest inside a chiseled goblet by the wall',
    toLabel: 'Carries a covered verdigris cup steadily across marshstone mist',
    scene:
      'Bellini’s Cupbearer fills the verdigris vessel at slack water and snaps the lid shut. The Envoy rides the causeway without spilling a single brine drop.',
  },
  {
    id: 'venetia-silver-fish',
    deckType: 'venetia',
    cards: ['bauta-page-cups', 'bauta-queen-cups'],
    category: 'unspoken',
    title: 'Crest in the Goblet',
    fromLabel: 'Lingers by the seawall studying the gleam inside chiseled bronze',
    toLabel: 'Keeps her winged chalice tilted toward the afternoon tide line',
    scene:
      'Neither mentions the silver fish that surfaces whenever the lagoon turns glass-still. The Cupbearer brings the cup; the Dogaressa reads its quiet ripples.',
  },
  {
    id: 'venetia-verdigris-trident',
    deckType: 'venetia',
    cards: ['bauta-knight-cups', 'bauta-king-cups'],
    category: 'debt',
    title: 'Causeway Passage',
    fromLabel: 'Delivers sealed lagoon treaties through morning fog and reed beds',
    toLabel: 'Holds open the Arsenal slips whenever an envoy arrives soaked',
    scene:
      'When autumn fog swallowed the marshstone lanterns, the Admiral lit four bronze braziers along the quay. The Envoy still pays that passage in salt-cured news.',
  },
  // Swords — Bell-Tower Forged Steel
  {
    id: 'venetia-seal-bench',
    deckType: 'venetia',
    cards: ['bauta-queen-swords', 'bauta-king-swords'],
    category: 'rival',
    title: 'Poised Candor, Scarlet Mantle',
    fromLabel: 'Holds vertical steel high above cloud-streaked palazzo marble',
    toLabel: 'Presides beneath sculpted arches with bare double-edged iron',
    scene:
      'The Doge favors decrees framed in scarlet ceremony; the Magistrate strips every flourish until bare blade meets parchment. Both respect a clean signature.',
  },
  {
    id: 'venetia-rialto-visor',
    deckType: 'venetia',
    cards: ['bauta-page-swords', 'bauta-knight-swords'],
    category: 'instrument',
    title: 'Sea Wind & Upturned Visor',
    fromLabel: 'Turns into the Rialto crosswind with alert steel across his coat',
    toLabel: 'Charges across cloud-lit arches once the watchman drops his hand',
    scene:
      'The Watchman reads every footstep crossing the Rialto span before fog clears; the Cavalier waits just past the arch, visor up, ready to ride on one whistle.',
  },
  {
    id: 'venetia-candor-wind',
    deckType: 'venetia',
    cards: ['bauta-page-swords', 'bauta-queen-swords'],
    category: 'vow',
    title: 'Before the Bridge Wakes',
    fromLabel: 'Brings cold canal reports straight up the marble stair at dawn',
    toLabel: 'Weighs every watchman’s word before sealing the morning writ',
    scene:
      'Rumor travels faster than gondolas across Rialto. The Watchman brings only what he saw in lantern light, and the Magistrate inks her seal on nothing less.',
  },
  {
    id: 'venetia-iron-mantle',
    deckType: 'venetia',
    cards: ['bauta-knight-swords', 'bauta-king-swords'],
    category: 'debt',
    title: 'Steel Under the Arch',
    fromLabel: 'Broke through storm-swept loggias to recover a stolen charter',
    toLabel: 'Keeps the Cavalier’s commission folded inside his scarlet mantle',
    scene:
      'The Cavalier rode out without a writ and returned with the Republic’s wax seal intact. The Doge forgave the breach and kept the debt inked in red margin.',
  },
  // Pentacles — Compass-Star Coin & Silk
  {
    id: 'venetia-silk-mint',
    deckType: 'venetia',
    cards: ['bauta-queen-pentacles', 'bauta-king-pentacles'],
    category: 'vow',
    title: 'Pomegranates & Stone Bulls',
    fromLabel: 'Balances a compass-star coin inside a crimson orchard bower',
    toLabel: 'Guards the gilded velvet vault flanked by carved stone bulls',
    scene:
      'Silk bales pass the customs barge only after the Patroness weighs a sample thread beside the Master’s newly struck ducat. Neither tolerates clipped gold.',
  },
  {
    id: 'venetia-ducat-murano',
    deckType: 'venetia',
    cards: ['bauta-page-pentacles', 'bauta-knight-pentacles'],
    category: 'instrument',
    title: 'Northern Daylight Assay',
    fromLabel: 'Tilts each newly struck ducat toward the cool San Marco window',
    toLabel: 'Carries antique bronze and glass receipts along terraced farmland',
    scene:
      'The Mint Clerk checks the compass-star strike in northern daylight before handing the leather pouch to Murano’s Merchant for the mainland crossing.',
  },
  {
    id: 'venetia-pomegranate-daylight',
    deckType: 'venetia',
    cards: ['bauta-page-pentacles', 'bauta-queen-pentacles'],
    category: 'unspoken',
    title: 'Crimson Fruit on the Ledger',
    fromLabel: 'Leaves the brightest compass ducat atop the morning tally sheet',
    toLabel: 'Sets one split pomegranate beside his inkhorn before noon chime',
    scene:
      'No words cross the orchard wall between clerk and patroness. One coin tests the light; one crimson fruit marks that the silk shipment cleared the lagoon.',
  },
  {
    id: 'venetia-terrace-bulls',
    deckType: 'venetia',
    cards: ['bauta-knight-pentacles', 'bauta-king-pentacles'],
    category: 'debt',
    title: 'Furnace Credit',
    fromLabel: 'Holds steady reins across terraced roads laden with glass ingots',
    toLabel: 'Advances stamped gold against Murano’s winter annealing kilns',
    scene:
      'When two Murano furnaces cracked in January frost, the Master minted a quiet loan in bronze and gold. The Merchant still settles each quarter in millefiori.',
  },
  // Cross-Suit Venetia Ties
  {
    id: 'venetia-joinery-arsenal',
    deckType: 'venetia',
    cards: ['bauta-king-wands', 'bauta-king-cups'],
    category: 'rival',
    title: 'Walnut Timber, Oak Hulls',
    fromLabel: 'Claims first cut of seasoned upland timber for guild joinery',
    toLabel: 'Bids against every timber raft floating down to the Arsenal',
    scene:
      'Both masters want the straightest mountain trunks before winter rain. Their silent bidding war sets the price of every oar and mantel beam in the lagoon.',
  },
  {
    id: 'venetia-loggia-pearls',
    deckType: 'venetia',
    cards: ['bauta-queen-wands', 'bauta-queen-cups'],
    category: 'unspoken',
    title: 'Saffron & Salt Stone',
    fromLabel: 'Signals from the high loggia with one turn of her walnut staff',
    toLabel: 'Answers across the canal by lifting her winged pearl chalice',
    scene:
      'When carnival masks crowd the bridges below, Lady and Dogaressa hold quiet council across the water—saffron brocade answering sea-washed stone at dusk.',
  },
  {
    id: 'venetia-magistrate-patroness',
    deckType: 'venetia',
    cards: ['bauta-queen-swords', 'bauta-queen-pentacles'],
    category: 'rival',
    title: 'Silk Tariff & Bare Blade',
    fromLabel: 'Audits every velvet manifest under cold northern marble light',
    toLabel: 'Defends orchard silk looms against sudden harbor customs writs',
    scene:
      'The Magistrate believes law must cut clean through silk; the Patroness reminds her that crimson robes still come off her looms. Neither yields an inch.',
  },
  {
    id: 'venetia-bench-mint',
    deckType: 'venetia',
    cards: ['bauta-king-swords', 'bauta-king-pentacles'],
    category: 'debt',
    title: 'Scarlet Mantle, Stamped Gold',
    fromLabel: 'Signs fleet charters beneath the sculpted arches of the Bench',
    toLabel: 'Keeps the compass-star ducats weighed true to fund every writ',
    scene:
      'Every grand decree from the Doge’s bench lands on the Mint Master’s stone table by twilight. Law speaks in scarlet, yet the republic moves on weighed gold.',
  },
  // Key Venetia Major Arcana Bridge Ties
  {
    id: 'venetia-guildhall-keys',
    deckType: 'venetia',
    cards: ['bauta-major-5', 'bauta-king-wands'],
    category: 'vow',
    title: 'Crossed Brass Keys',
    fromLabel: 'Lifts twin brass keys above checkered marble to witness vows',
    toLabel: 'Swears every apprentice’s laurel ring before the guildhall altar',
    scene:
      'No craftsman earns a gilded baton without standing on checkered marble while the twin brass keys cross above the oak charter book.',
  },
  {
    id: 'venetia-midnight-watchtowers',
    deckType: 'venetia',
    cards: ['bauta-major-18', 'bauta-knight-cups'],
    category: 'unspoken',
    title: 'Between Twin Watchtowers',
    fromLabel: 'Lights the midnight canal path with amber crescent ripples',
    toLabel: 'Steers across marshstone mist carrying a covered bronze cup',
    scene:
      'When crescent light doubles between the twin watchtowers, the Envoy lowers his lantern. The lagoon already knows which channel carries the dry landing.',
  },
  {
    id: 'venetia-campanile-rialto',
    deckType: 'venetia',
    cards: ['bauta-major-16', 'bauta-page-swords'],
    category: 'rival',
    title: 'Lightning on the Campanile',
    fromLabel: 'Parts the brick parapet crown in crimson storm-fire and sea mist',
    toLabel: 'Holds the Rialto bridge alone while shutters bang down the canal',
    scene:
      'Storm-fire cracked the crenellated belltower while merchants bolted their doors. Only the Watchman stayed out in the gale, counting who crossed in masks.',
  },
  {
    id: 'venetia-porphyry-folio',
    deckType: 'venetia',
    cards: ['bauta-major-2', 'bauta-page-pentacles'],
    category: 'instrument',
    title: 'Behind Oxblood Damask',
    fromLabel: 'Guards the unsealed folio seated between twin porphyry columns',
    toLabel: 'Brings fresh assay rubbings to verify each compass-star die',
    scene:
      'Before any new ducat enters the square, the Mint Clerk carries a graphite rubbing behind the oxblood damask curtain to match it against the unsealed folio.',
  },

  // ── Adirondack · Ratirón:taks · Notes in Lampblack ──────────────────────
  {
    id: 'adk-hemlock-passes',
    deckType: 'adirondack',
    cards: ['adk-spades-j', 'adk-spades-k'],
    category: 'vow',
    title: 'Birch Bark & Bear Trail',
    fromLabel: 'Clings to peeling white-birch limbs above shadowed hemlock passes',
    toLabel: 'Walks the high ridge line framed by crossed ash canoe paddles',
    scene:
      'Wherever the yearling cub scratches peeling white birch, Ohkwá:ri has already tested the hemlock windfall ahead. Neither leaves the pass before frost settles.',
  },
  {
    id: 'adk-crag-and-raven',
    deckType: 'adirondack',
    cards: ['adk-spades-q', 'adk-spades-k'],
    category: 'instrument',
    title: 'Updrafts on Granite',
    fromLabel: 'Reads winter wind shifts off bare crags alongside circling ravens',
    toLabel: 'Steers by hemlock hollows when snow erases the lower portage',
    scene:
      'The Ridge-Keeper watches where ravens bank over white granite; Ohkwá:ri follows the lee slope below. Between crag and hollow, no winter squall catches them blind.',
  },
  {
    id: 'adk-birch-twigs',
    deckType: 'adirondack',
    cards: ['adk-hearts-j', 'adk-hearts-q'],
    category: 'vow',
    title: 'Winterberries at the Lean-To',
    fromLabel: 'Perches along frosted birch twigs beside bright winterberries',
    toLabel: 'Keeps the open-fronted lean-to lantern burning against dusk wind',
    scene:
      'Before dark turns the hemlock ridge pure charcoal, the chickadee drops to the rough-bark eaves and trades a sharp call for crushed pine seeds by the lantern.',
  },
  {
    id: 'adk-pitawbagw-dusk',
    deckType: 'adirondack',
    cards: ['adk-hearts-q', 'adk-hearts-k'],
    category: 'unspoken',
    title: 'Lantern Over Pitawbagw',
    fromLabel: 'Sets warm evening light against the open-fronted bark timber',
    toLabel: 'Drifts across Pitawbagw with a crimson eye turned toward shore',
    scene:
      'No boat crosses the lake once the loon starts its dusk tremor. The Hearth-Keeper trims the wick low so the reflection stays quiet on the dark water.',
  },
  {
    id: 'adk-spruce-cache',
    deckType: 'adirondack',
    cards: ['adk-clubs-j', 'adk-clubs-k'],
    category: 'rival',
    title: 'Boreal Bogs & Pine Ravine',
    fromLabel: 'Tucks winter caches beneath resinous black-spruce bark by daylight',
    toLabel: 'Claims the silent old-growth pine ravine once twilight drops',
    scene:
      'Whiskey Jack chatters through the spruce bog all afternoon, hiding suet under bark scales; by moonrise the Great Horned Owl glides past the same limbs in silence.',
  },
  {
    id: 'adk-black-ash-splints',
    deckType: 'adirondack',
    cards: ['adk-clubs-q', 'adk-clubs-k'],
    category: 'vow',
    title: 'Annual Rings of Ash',
    fromLabel: 'Pounds felled black-ash logs along growth rings into fine splints',
    toLabel: 'Watches over shaded timber hollows where healthy ash still stands',
    scene:
      'Every ribbon-thin splint peeled by the Basketmaker remembers the wet pine ravine where the Great Horned Owl keeps its perch above the silent snow.',
  },
  {
    id: 'adk-ausable-gravel',
    deckType: 'adirondack',
    cards: ['adk-diamonds-j', 'adk-diamonds-q'],
    category: 'rival',
    title: 'Driftwood Perch, Gravel Bar',
    fromLabel: 'Dives loud off weathered driftwood into cold Ausable brook runs',
    toLabel: 'Stalks northern gravel bars in mist without stirring a ripple',
    scene:
      'The Kingfisher rattles down the Ausable rapids and scatters every minnow in sight; downstream in the mist, the Heron simply waits for the silt to clear.',
  },
  {
    id: 'adk-compass-peaks',
    deckType: 'adirondack',
    cards: ['adk-diamonds-q', 'adk-diamonds-k'],
    category: 'instrument',
    title: 'Watershed Bearing',
    fromLabel: 'Watches river mist lift past glacial boulders near Ahkwesáhsne',
    toLabel: 'Crests the brass compass arc above ice-bound lakes and open bends',
    scene:
      'From the gravel bar the Watcher reads which channel stayed ice-free; high above the granite crest, the Bald Eagle sights the whole watershed against brass bearings.',
  },
  {
    id: 'adk-birch-and-winterberry',
    deckType: 'adirondack',
    cards: ['adk-spades-j', 'adk-hearts-j'],
    category: 'unspoken',
    title: 'Frosted Twigs',
    fromLabel: 'Tests peeling birch branches before the heavy November drifts',
    toLabel: 'Flits beside frosted pinecones, warning of the first hard squall',
    scene:
      'When the chickadee’s call tightens in the winterberry brush, the bear cub drops from the white-birch fork and heads toward deep hemlock cover without looking back.',
  },
  {
    id: 'adk-eastern-door-eagle',
    deckType: 'adirondack',
    cards: ['adk-spades-q', 'adk-diamonds-k'],
    category: 'debt',
    title: 'Keepers of the Ridge',
    fromLabel: 'Reads wind shifts along ancestral corridors with dark ravens',
    toLabel: 'Circles frozen river bends above the jagged High Peaks crest',
    scene:
      'One sharp gust from the north tells the Ridge-Keeper when the passes will close; the Eagle pays that warning back by marking the last open thaw downriver.',
  },
  {
    id: 'adk-packbasket-splint',
    deckType: 'adirondack',
    cards: ['adk-spades-k', 'adk-clubs-q'],
    category: 'debt',
    title: 'Ash Paddle & Packbasket',
    fromLabel: 'Moves through spruce hollows framed by packbasket weave and ash',
    toLabel: 'Peels black-ash splints to bind the sturdy baskets of the trail',
    scene:
      'Every woven packbasket carried through the passes owes its springy ribs to the Basketmaker’s mallet—and to the wetlands Ohkwá:ri’s ridges shield from thaw.',
  },
  {
    id: 'adk-lean-to-cache',
    deckType: 'adirondack',
    cards: ['adk-hearts-j', 'adk-clubs-j'],
    category: 'rival',
    title: 'Crumb & Resin',
    fromLabel: 'Arrives first at frosted lean-to rails for bright morning company',
    toLabel: 'Caches stolen provisions high beneath sticky spruce scales',
    scene:
      'Leave a biscuit on the lean-to bench and the Chickadee takes one polite peck while Whiskey Jack lifts the whole crust into a black-spruce fork.',
  },
  {
    id: 'adk-loon-and-kingfisher',
    deckType: 'adirondack',
    cards: ['adk-hearts-k', 'adk-diamonds-j'],
    category: 'unspoken',
    title: 'Still Water, Cold Rapid',
    fromLabel: 'Holds the deep dusk water between birch shores with steady calls',
    toLabel: 'Claims the mossy boulders where brook water tumbles into lake',
    scene:
      'Where the cold Ausable meets deep Pitawbagw water, kingfisher chatter stops and the loon’s long note takes over the quiet mirror.',
  },
  {
    id: 'adk-wetland-ash',
    deckType: 'adirondack',
    cards: ['adk-clubs-q', 'adk-diamonds-q'],
    category: 'vow',
    title: 'Shaded Wetland Keepers',
    fromLabel: 'Tends black-ash stands whose roots depend on clear northern water',
    toLabel: 'Guards shallow gravel bars beneath the misted northern watershed',
    scene:
      'Black ash thrives only where cold water runs clean past mossy stone. Basketmaker and Watcher share the quiet covenant of keeping both channel and shade intact.',
  },
  {
    id: 'adk-saranac-bezel',
    deckType: 'adirondack',
    cards: ['adk-diamonds-a', 'adk-diamonds-k'],
    category: 'instrument',
    title: 'Brass Bezel Over Saranac',
    fromLabel: 'Sets a crimson diamond inside antique brass above Saranac ripples',
    toLabel: 'Planes along the surveyor’s compass rose above the white crags',
    scene:
      'Surveyors trusted the brass bezel when lake fog swallowed the spruce tips; overhead, the Bald Eagle kept the true line long before ink touched linen.',
  },
  {
    id: 'adk-wawobadenik-wind',
    deckType: 'adirondack',
    cards: ['adk-spades-a', 'adk-spades-q'],
    category: 'debt',
    title: 'Quartz-Lit Peaks',
    fromLabel: 'Lifts white granite and quartz crags above the timberline',
    toLabel: 'Reads every sudden chill dropping off Wawôbadenik at dawn',
    scene:
      'White granite remembers winter longer than the valleys below. The Ridge-Keeper pays her toll in frostbite and patience whenever the high crags clear.',
  },

  // ── Thousand Islands · Les Mille-Îles · River Rat ───────────────────────
  {
    id: 'ti-cedar-spar',
    deckType: 'thousand-islands',
    cards: ['ti-spades-j', 'ti-spades-q'],
    category: 'rival',
    title: 'Who Owns the Dock Spar',
    fromLabel: 'Banks sharply across weathered cedar with coral-red bill flashing',
    toLabel: 'Spreads dark slate-green wings wide to dry along the same spar',
    scene:
      'Common Tern wants the cedar dock spar for quick dives beneath the steel arch; Cormorant claims the whole beam until autumn sun dries its dark wings.',
  },
  {
    id: 'ti-channel-monarch',
    deckType: 'thousand-islands',
    cards: ['ti-spades-q', 'ti-spades-k'],
    category: 'unspoken',
    title: 'Swirling St. Lawrence Teal',
    fromLabel: 'Rides the outer spar watching island silhouettes shift in current',
    toLabel: 'Stands poised beside the carved skiff oar watching every eddy turn',
    scene:
      'Cormorant takes the open wind off the steel-arch span while the Great Blue Heron claims the lee reeds. Neither crosses the other’s tide line.',
  },
  {
    id: 'ti-sedge-and-reeds',
    deckType: 'thousand-islands',
    cards: ['ti-hearts-j', 'ti-hearts-q'],
    category: 'vow',
    title: 'Braided Hemp & Cattails',
    fromLabel: 'Glides through calm marsh reeds past coiled hemp mooring lines',
    toLabel: 'Curves along driftwood stalks amid cattails and granite stones',
    scene:
      'When wakes roll in off the narrows, Wood Duck tucks behind the cattail fringe the Muskrat keeps trimmed along the sheltered granite rocks.',
  },
  {
    id: 'ti-mooring-eddies',
    deckType: 'thousand-islands',
    cards: ['ti-hearts-q', 'ti-hearts-k'],
    category: 'instrument',
    title: 'Lanterns Along the Pilings',
    fromLabel: 'Maps every quiet water-lily backwater behind rounded river rocks',
    toLabel: 'Turns smoothly through teal eddies beside brass boathouse lamps',
    scene:
      'Muskrat knows which sedge cut stays deep in dry August; Otter rides those same pilings after dark, following brass lantern reflections home.',
  },
  {
    id: 'ti-shoal-lilypads',
    deckType: 'thousand-islands',
    cards: ['ti-clubs-j', 'ti-clubs-k'],
    category: 'debt',
    title: 'Kingston Pebbles & Moss',
    fromLabel: 'Darts striped olive-amber across smooth limestone shoal pebbles',
    toLabel: 'Holds the mossy Canadian granite ledge beneath copperplate lilies',
    scene:
      'Yellow Perch shelter under the lily pads when gulls wheel overhead, yet every summer one bold stray pays the armored Snapping Turtle’s quiet shoal toll.',
  },
  {
    id: 'ti-bay-sovereigns',
    deckType: 'thousand-islands',
    cards: ['ti-clubs-q', 'ti-clubs-k'],
    category: 'vow',
    title: 'Cedar Oar & Granite Ledge',
    fromLabel: 'Keeps ivory-cheeked watch beside the aged cedar skiff oar',
    toLabel: 'Anchors the mossy shoal floor beneath autumn maple drift',
    scene:
      'Canada Goose guards the surface bay with loud warning calls while the Snapping Turtle holds the granite floor below. Together no careless skiff surprises the cove.',
  },
  {
    id: 'ti-driftwood-scutes',
    deckType: 'thousand-islands',
    cards: ['ti-diamonds-j', 'ti-diamonds-q'],
    category: 'unspoken',
    title: 'Sunlit Bar, Deep Current',
    fromLabel: 'Basks along weathered driftwood beside crimson-and-gold shell rims',
    toLabel: 'Glides silently past limestone shoal stones with delicate barbels',
    scene:
      'Painted Turtle measures the afternoon by warm sun on driftwood; far below the same bar, armored Lake Sturgeon reads the century-old ferry wake in silence.',
  },
  {
    id: 'ti-apex-current',
    deckType: 'thousand-islands',
    cards: ['ti-diamonds-q', 'ti-diamonds-k'],
    category: 'rival',
    title: 'Between Red and Green Buoys',
    fromLabel: 'Holds the deep limestone trench with sculpted dorsal scutes',
    toLabel: 'Cruises the carved channel edge mottled in slate-teal and brass',
    scene:
      'Sturgeon remembers the river before a single buoy anchored; Muskellunge rules the swift green-and-red channel today. Only winter ice settles their claim.',
  },
  {
    id: 'ti-span-and-reeds',
    deckType: 'thousand-islands',
    cards: ['ti-spades-j', 'ti-hearts-j'],
    category: 'instrument',
    title: 'High Arch, Quiet Narrows',
    fromLabel: 'Calls out approaching squalls banking past the steel-arch span',
    toLabel: 'Tucks beneath crimson sugar maples before chop hits the mooring',
    scene:
      'When the Tern’s sharp pitch drops beneath the bridge span, the Wood Duck slips straight inside the sheltered hemp line before whitecaps crest.',
  },
  {
    id: 'ti-heron-and-perch',
    deckType: 'thousand-islands',
    cards: ['ti-spades-k', 'ti-clubs-j'],
    category: 'rival',
    title: 'Shadow Over Limestone',
    fromLabel: 'Stands motionless beside the carved oar until ripples settle flat',
    toLabel: 'Flashes olive-amber between lily stems along smooth pebbles',
    scene:
      'Heron can wait through an entire tide without blinking; Yellow Perch survives by reading the smallest shift of slate shadow on the shoal pebbles.',
  },
  {
    id: 'ti-otter-and-muskie',
    deckType: 'thousand-islands',
    cards: ['ti-hearts-k', 'ti-diamonds-k'],
    category: 'debt',
    title: 'Eddy Against Driftwood',
    fromLabel: 'Turns clean arcs beneath cedar pilings by boathouse lantern light',
    toLabel: 'Waits motionless beside weathered driftwood along the ferry line',
    scene:
      'Otter chased a silver school straight across the driftwood bar last autumn and left one bruised tail fin behind—a debt the Muskellunge has not forgotten.',
  },
  {
    id: 'ti-goose-and-heron',
    deckType: 'thousand-islands',
    cards: ['ti-clubs-q', 'ti-spades-k'],
    category: 'vow',
    title: 'Maple Canopy Watch',
    fromLabel: 'Sounds the turn of frost across calm bay ripples and granite',
    toLabel: 'Holds the channel reeds until crimson maples shed their last leaves',
    scene:
      'Before the skiffs haul onto winter cradles, Canada Goose circles the granite islands once and dips a wing to the Great Blue Heron standing guard by the reeds.',
  },
  {
    id: 'ti-painted-and-snapping',
    deckType: 'thousand-islands',
    cards: ['ti-diamonds-j', 'ti-clubs-k'],
    category: 'unspoken',
    title: 'Two Shells of the Shoal',
    fromLabel: 'Warms crimson-rimmed carapace high on dry channel driftwood',
    toLabel: 'Rests dark and armored beneath mossy granite and lily roots',
    scene:
      'Painted Turtle slips off the log at the snap of a single oarlock, dropping down into the dark granite shelf where its heavy cousin never bothers to move.',
  },
  {
    id: 'ti-otter-and-duck',
    deckType: 'thousand-islands',
    cards: ['ti-hearts-j', 'ti-hearts-k'],
    category: 'vow',
    title: 'The Braided Mooring Line',
    fromLabel: 'Follows calm ripples where hemp rope dips beneath sugar maples',
    toLabel: 'Keeps the boathouse eddies open long after October frost',
    scene:
      'Along the same braided hemp rope, Wood Duck finds sheltered reeds by day and River Otter keeps the pilings ice-free under brass lampglow at night.',
  },
  {
    id: 'ti-martello-sturgeon',
    deckType: 'thousand-islands',
    cards: ['ti-diamonds-a', 'ti-diamonds-q'],
    category: 'instrument',
    title: 'Kingston Limestone Sightline',
    fromLabel: 'Frames the Wolfe Island ferry wake inside weathered Martello stone',
    toLabel: 'Follows the deep limestone drop-off beneath passing channel buoys',
    scene:
      'Pilots sight off the Kingston Martello tower to clear the granite reef; far below their keel, Lake Sturgeon traces the same dressed limestone drop by touch.',
  },
  {
    id: 'ti-boathouse-otter',
    deckType: 'thousand-islands',
    cards: ['ti-hearts-a', 'ti-diamonds-j'],
    category: 'debt',
    title: 'Shingle Glow on Driftwood',
    fromLabel: 'Casts amber brass lantern light from weathered cedar shingles',
    toLabel: 'Claims the warm driftwood bar where river spray cools at dusk',
    scene:
      'When evening wind chills the open channel, the boathouse lantern throws one steady amber strip across the driftwood bar—bought with autumn maple leaves.',
  },

  // ── Cimarron · High Desert to Thin-Air Starfield ────────────────────────
  {
    id: 'cim-canteen-mirror',
    deckType: 'cimarron',
    cards: ['cim-spades-j', 'cim-spades-q'],
    category: 'instrument',
    title: 'Tin Canteen & Silver Mirror',
    fromLabel: 'Pours starry Milky Way water from a battered tin canteen onto red mesa',
    toLabel: 'Tilts an etched silver hand-mirror fractured open to spiral stars',
    scene:
      'Pronghorn Scout pours one thin silver ribbon onto sandstone slabs; Sovereign Puma catches the reflection in her cracked mirror to sight the night pass.',
  },
  {
    id: 'cim-pueblo-crown',
    deckType: 'cimarron',
    cards: ['cim-spades-q', 'cim-spades-k'],
    category: 'rival',
    title: 'Raven Feathers & Obsidian Lance',
    fromLabel: 'Claims the high canyon rim crowned in raven feathers and flint',
    toLabel: 'Guards the red mesa crest beneath stepped silver and crossed lances',
    scene:
      'Sovereign Puma walks the rim alone after sundown; Mesa Monarch sets obsidian lances across the same ridge. Between them, not even ravens pick sides.',
  },
  {
    id: 'cim-pinon-lantern',
    deckType: 'cimarron',
    cards: ['cim-hearts-j', 'cim-hearts-q'],
    category: 'vow',
    title: 'Piñon Smoke & Golden Briars',
    fromLabel: 'Carries a brass camp lantern cradling the Tooth of Time along the trail',
    toLabel: 'Wears golden aspen leaves and turquoise beads through canyon mist',
    scene:
      'Whenever frost settles early in the draw, Lantern Runner lights the piñon brush so Canyon Stag can bring the herd clear of the dark arroyo.',
  },
  {
    id: 'cim-pocket-compass',
    deckType: 'cimarron',
    cards: ['cim-hearts-q', 'cim-hearts-k'],
    category: 'unspoken',
    title: 'Northern Constellations',
    fromLabel: 'Reads turquoise-beaded dusk above the cleft sandstone mesa',
    toLabel: 'Weighs antique pocket compasses hung beside brass buffalo medallions',
    scene:
      'Canyon Stag and Elk Warden rarely share a ridge at noon, yet both turn their antlers north whenever the red canyon walls peel open to winter stars.',
  },
  {
    id: 'cim-stirrup-concho',
    deckType: 'cimarron',
    cards: ['cim-clubs-j', 'cim-clubs-q'],
    category: 'debt',
    title: 'Heated Iron & Datura Bridle',
    fromLabel: 'Weaves diamondback bone through an antique stirrup and heated brand',
    toLabel: 'Runs wild beneath stamped silver conchos and evening-primrose bloom',
    scene:
      'Iron Wrangler once tried to bridle Midnight Mustang near the dry wash and lost his silver concho strap in the dust—a tally still hanging in twilight smoke.',
  },
  {
    id: 'cim-ponderosa-staff',
    deckType: 'cimarron',
    cards: ['cim-clubs-q', 'cim-clubs-k'],
    category: 'vow',
    title: 'Ponderosa Timberline',
    fromLabel: 'Trails cosmic twilight ribbons past blooming prickly-pear flats',
    toLabel: 'Holds the high pine ridge with crossed ponderosa trail staffs',
    scene:
      'Midnight Mustang brings word of rising desert storms up from the alkali flats; Timber Sovereign answers by keeping the high ponderosa pass clear of snow.',
  },
  {
    id: 'cim-nebula-cairns',
    deckType: 'cimarron',
    cards: ['cim-diamonds-j', 'cim-diamonds-q'],
    category: 'instrument',
    title: 'Melting Brass & Sandstone Shelf',
    fromLabel: 'Sets a cracked melting compass beside stacked sandstone trail cairns',
    toLabel: 'Watches liquid starlight drip from beveled turquoise onto red ledges',
    scene:
      'Melting Surveyor loses half his brass compass dial to desert heat by midday; Owl Sentinel corrects the bearings at midnight from the high canyon shelf.',
  },
  {
    id: 'cim-tooth-timepiece',
    deckType: 'cimarron',
    cards: ['cim-diamonds-q', 'cim-diamonds-k'],
    category: 'debt',
    title: 'Molten Silver in the Canyon',
    fromLabel: 'Guards the crescent halo where beveled glass drips starlight downward',
    toLabel: 'Wears a brass compass-rose timepiece framing the Tooth of Time',
    scene:
      'Canyon Horologist borrowed one beveled turquoise prism from Owl Sentinel to steady his broken escapement; every solstice he pays interest in molten silver.',
  },
  {
    id: 'cim-bells-and-lantern',
    deckType: 'cimarron',
    cards: ['cim-spades-j', 'cim-hearts-j'],
    category: 'vow',
    title: 'Trail Bell & Camp Wick',
    fromLabel: 'Rings brass trail bells along red-mesa switchbacks before moonrise',
    toLabel: 'Lifts a glowing camp lantern so stragglers find the Tooth of Time',
    scene:
      'When thin-air chill drops past dusk, Pronghorn Scout’s trail bells answer Lantern Runner’s brass wick across two miles of sagebrush and scree.',
  },
  {
    id: 'cim-monarch-sovereign',
    deckType: 'cimarron',
    cards: ['cim-spades-k', 'cim-clubs-k'],
    category: 'rival',
    title: 'Mesa Crown, Pine Crown',
    fromLabel: 'Rules open red-rock mesas beneath stepped silver and turquoise',
    toLabel: 'Rules high ponderosa slopes where grizzly tracks cross fallen needles',
    scene:
      'Both wear stepped silver and turquoise crowns, yet Mesa Monarch claims where red stone ends and Timber Sovereign claims where the first pine roots grip.',
  },
  {
    id: 'cim-brand-and-compass',
    deckType: 'cimarron',
    cards: ['cim-clubs-j', 'cim-diamonds-j'],
    category: 'rival',
    title: 'Stirrup Iron Against Cairn',
    fromLabel: 'Marks ranch lines in hot iron and coiled diamondback bone',
    toLabel: 'Stacks sandstone cairns where melting compasses refuse straight lines',
    scene:
      'Iron Wrangler trusts only iron brands and leather tack; Melting Surveyor laughs as mirage heat bends every fence line into drifting topographic rings.',
  },
  {
    id: 'cim-warden-horologist',
    deckType: 'cimarron',
    cards: ['cim-hearts-k', 'cim-diamonds-k'],
    category: 'debt',
    title: 'Two Brass Dials at Altitude',
    fromLabel: 'Carries antique pocket compasses tuned to northern constellations',
    toLabel: 'Sets the canyon’s master timepiece halo above the Tooth of Time',
    scene:
      'Elk Warden calibrated his pocket compass against Canyon Horologist’s brass halo during the dry winter—promising one stamped buffalo medallion per season.',
  },
  {
    id: 'cim-puma-owl',
    deckType: 'cimarron',
    cards: ['cim-spades-q', 'cim-diamonds-q'],
    category: 'unspoken',
    title: 'Mirror & Crescent',
    fromLabel: 'Looks through shattered silver glass into a deep spiral sky',
    toLabel: 'Watches red-rock ledges from inside a still turquoise crescent',
    scene:
      'Sovereign Puma and Owl Sentinel share the quietest hour between moonset and dawn, trading glances across canyon ledges where no boot ever treads.',
  },
  {
    id: 'cim-runner-mustang',
    deckType: 'cimarron',
    cards: ['cim-hearts-j', 'cim-clubs-q'],
    category: 'unspoken',
    title: 'Datura in the Starlight',
    fromLabel: 'Exhales ribbons of violet constellations beside golden aspen',
    toLabel: 'Passes silent in evening-primrose bloom along twilight trails',
    scene:
      'Lantern Runner dims his brass wick whenever datura opens along the wash, letting Midnight Mustang cross the canyon floor in undisturbed starlight.',
  },
  {
    id: 'cim-cerrillos-tooth',
    deckType: 'cimarron',
    cards: ['cim-diamonds-a', 'cim-diamonds-k'],
    category: 'instrument',
    title: 'Cerrillos Turquoise Bearing',
    fromLabel: 'Opens faceted Cerrillos stone onto drifting sage and melting gears',
    toLabel: 'Turns his bighorn compass-rose halo to hold thin-air time level',
    scene:
      'When thin-air glare softens antique brass gears, Canyon Horologist sights straight through Cerrillos turquoise until the Tooth of Time snaps back true.',
  },
  {
    id: 'cim-obsidian-mesa',
    deckType: 'cimarron',
    cards: ['cim-hearts-a', 'cim-spades-k'],
    category: 'debt',
    title: 'Knapped Obsidian Toll',
    fromLabel: 'Clefts layered sandstone to reveal piñon smoke and a knapped arrow',
    toLabel: 'Crosses obsidian lances above a red mesa split open to the sky',
    scene:
      'Every knapped obsidian arrow resting in the sandstone heart was cut from Mesa Monarch’s high ridge—paid back each autumn in golden aspen drift.',
  },

  // ── Tarija · La Chura Tarija · Aguayo & Cordillera ──────────────────────
  {
    id: 'tar-topo-toqapu',
    deckType: 'tarija',
    cards: ['tar-oros-10', 'tar-oros-11'],
    category: 'instrument',
    title: 'Clay Lamp & Stepped Border',
    fromLabel: 'Punches fine solar stars into crescent silver topo shawl pins',
    toLabel: 'Weaves stepped geometric toqapu squares in crimson and saffron',
    scene:
      'Inti Huanca hammers his silver topo pin to match the stepped diamond Nayra Choque locks into her border—metal and wool carrying the same solstice bearing.',
  },
  {
    id: 'tar-solstice-chakana',
    deckType: 'tarija',
    cards: ['tar-oros-11', 'tar-oros-12'],
    category: 'vow',
    title: 'Terraced Shadows, Winter Cross',
    fromLabel: 'Translates solstice ridge shadows into tightly beaten loom rows',
    toLabel: 'Charts the turning Southern Cross to call planting and frost dates',
    scene:
      'Each winter Pachakuti Apaza marks the Southern Cross from the terrace stone, and Nayra Choque weaves that measured shift into the next heirloom toqapu cloth.',
  },
  {
    id: 'tar-san-roque-comadre',
    deckType: 'tarija',
    cards: ['tar-copas-10', 'tar-copas-11'],
    category: 'vow',
    title: 'Sweet Basil & Caña Flute',
    fromLabel: 'Marks every fiesta turn with feathered crown, clapper, and flute',
    toLabel: 'Carries ribboned comadres baskets filled with peaches and basil',
    scene:
      'When Mateo Aramayo’s wooden clapper echoes down the sunny plaza, Valeria Castellanos tucks fresh sweet basil beside his streamers before the dance turns.',
  },
  {
    id: 'tar-erke-plaza',
    deckType: 'tarija',
    cards: ['tar-copas-11', 'tar-copas-12'],
    category: 'unspoken',
    title: 'Guadalquivir Dusk',
    fromLabel: 'Tilts her chapaca hat across warm plazas strewn with valley blooms',
    toLabel: 'Lifts cow-horn erke and hide caja drum to summon the whole valley',
    scene:
      'Valeria never needs to cue the musicians. The moment her embroidered shawl turns the plaza corner, Don Lisandro draws one long note across the erke.',
  },
  {
    id: 'tar-tika-aguayo',
    deckType: 'tarija',
    cards: ['tar-espadas-10', 'tar-espadas-11'],
    category: 'debt',
    title: 'Cochineal Ear-Tassels',
    fromLabel: 'Brings fine highland alpaca wool down past frost-rimmed cairns',
    toLabel: 'Dyes warp threads in cochineal, indigo, and moss on her backstrap',
    scene:
      'Tupac Mamani brings his finest sheared fleece down from the high apacheta; Killa Quispe settles the ledger in bright cochineal t’ika tassels for his herd.',
  },
  {
    id: 'tar-illimani-warp',
    deckType: 'tarija',
    cards: ['tar-espadas-11', 'tar-espadas-12'],
    category: 'vow',
    title: 'Three Glaciers in Indigo',
    fromLabel: 'Counts stepped mountain ridges and camelid paths across her warp',
    toLabel: 'Reads cloud veils crossing Illimani with braided rope and staff',
    scene:
      'Before Anselmo Condori steps onto granite scree, Killa Quispe checks the knot on his braided wool rope—woven in the same indigo she uses for glacier bands.',
  },
  {
    id: 'tar-tinaja-pushka',
    deckType: 'tarija',
    cards: ['tar-bastos-10', 'tar-bastos-11'],
    category: 'unspoken',
    title: 'Moscatel Dusk, Lapacho Spring',
    fromLabel: 'Seals terracotta tinajas as cool mountain air crosses the arbors',
    toLabel: 'Spins raw alpaca fleece smoothly on a carved wooden pushka spindle',
    scene:
      'At dusk Sebastián Orozco seals the last Uriondo tinaja while rosy lapacho petals drift across Rosario Lema’s spindle, neither breaking the valley’s hush.',
  },
  {
    id: 'tar-maize-skeins',
    deckType: 'tarija',
    cards: ['tar-bastos-11', 'tar-bastos-12'],
    category: 'instrument',
    title: 'Pushka Thread & Adobe Sun',
    fromLabel: 'Draws alpaca fleece into even warp thread beneath valley blossoms',
    toLabel: 'Cures natural-dyed skeins beside braided golden maize in San Lorenzo',
    scene:
      'Rosario’s pushka supplies the fine twist; Don Evaristo’s sun-warmed adobe arches cure the dye fast until every skein holds mountain brightness.',
  },
  {
    id: 'tar-two-looms',
    deckType: 'tarija',
    cards: ['tar-oros-11', 'tar-espadas-11'],
    category: 'rival',
    title: 'Toqapu Square, Aguayo Trail',
    fromLabel: 'Locks crisp solstice geometry into crimson-and-saffron borders',
    toLabel: 'Weaves indigo mountain ridges and winding high-pass herd trails',
    scene:
      'Nayra Choque argues a loom should hold sky geometry; Killa Quispe answers that wool remembers hooves and frost. Every fair crowd debates which weave lasts longer.',
  },
  {
    id: 'tar-southern-cross-illimani',
    deckType: 'tarija',
    cards: ['tar-oros-12', 'tar-espadas-12'],
    category: 'instrument',
    title: 'Chakana Over Granite Scree',
    fromLabel: 'Charts winter stars above highland terraces before frost descends',
    toLabel: 'Guides climbers past wind-carved snow beneath Illimani’s three peaks',
    scene:
      'Pachakuti Apaza reads the winter sky so Anselmo Condori knows before dawn which glacier face will turn to glare ice under his cedar staff.',
  },
  {
    id: 'tar-flute-and-erke',
    deckType: 'tarija',
    cards: ['tar-copas-10', 'tar-copas-12'],
    category: 'rival',
    title: 'Caña Flute Against Cow-Horn',
    fromLabel: 'Leads San Roque processions with quick wooden clapper and flute',
    toLabel: 'Shakes the whole Guadalquivir valley with sweeping erke and caja',
    scene:
      'Mateo Aramayo’s nimble flute threads the narrow alleys while Don Lisandro’s deep erke rolls off the hills—a friendly duel every February crowd cheers on.',
  },
  {
    id: 'tar-silver-shawl-pin',
    deckType: 'tarija',
    cards: ['tar-oros-10', 'tar-copas-11'],
    category: 'debt',
    title: 'Crescent Pin for Carnaval',
    fromLabel: 'Forges hammered silver shawl pins beside an amber clay lamp',
    toLabel: 'Fastens her embroidered Carnaval shawl with bright highland silver',
    scene:
      'Inti Huanca stayed up past midnight hammering Valeria’s crescent topo pin before Carnaval; she settled the score with the first basket of valley peaches.',
  },
  {
    id: 'tar-cooper-carnaval',
    deckType: 'tarija',
    cards: ['tar-bastos-10', 'tar-copas-12'],
    category: 'debt',
    title: 'Uriondo Tinaja, Plaza Song',
    fromLabel: 'Ages high-altitude Moscatel inside sealed terracotta above 1,800 meters',
    toLabel: 'Keeps the hide caja beating steady until the last lantern fades',
    scene:
      'No Carnaval band plays dry in Tarija. Sebastián Orozco opens his finest Uriondo tinaja on credit, and Don Lisandro pays in song down the whole arbor.',
  },
  {
    id: 'tar-fleece-and-pass',
    deckType: 'tarija',
    cards: ['tar-espadas-10', 'tar-bastos-12'],
    category: 'vow',
    title: 'Apacheta Stone & Golden Maize',
    fromLabel: 'Lays smooth stones upon high-pass cairns before evening frost hits',
    toLabel: 'Stacks terracotta vessels and braided maize beneath adobe arches',
    scene:
      'Every autumn Tupac Mamani trades highland fleece down in San Lorenzo, and Don Evaristo packs braided golden maize for the cold climb back to the Altiplano.',
  },
  {
    id: 'tar-goblet-uriondo',
    deckType: 'tarija',
    cards: ['tar-copas-1', 'tar-bastos-10'],
    category: 'rival',
    title: 'Silver Rim, Terracotta Clay',
    fromLabel: 'Gleams in hammered silver draped with plum clusters and streamers',
    toLabel: 'Insists true Moscatel breathes best inside cool unglazed clay',
    scene:
      'Plaza hosts prefer pouring into hammered silver and brass, yet Sebastián Orozco swears the terracotta tinaja keeps the valley dusk sharper on the tongue.',
  },
  {
    id: 'tar-inti-frost',
    deckType: 'tarija',
    cards: ['tar-oros-1', 'tar-oros-12'],
    category: 'unspoken',
    title: 'Four Cabochons & Solstice',
    fromLabel: 'Binds lapis, turquoise, crimson, and amber around hammered Inti rays',
    toLabel: 'Measures every winter frost line by starlight from the stone terrace',
    scene:
      'Pachakuti Apaza keeps the stitched Inti medallion turned face down until winter solstice, letting lapis and amber meet sunlight only when the turn begins.',
  },

  // ── La Tigra · Cloud Forest & Hardwood ──────────────────────────────────
  {
    id: 'ltg-storm-felled-grain',
    deckType: 'la-tigra',
    cards: ['ltg-spades-j', 'ltg-spades-k'],
    category: 'debt',
    title: 'Storm-Felled Mahogany',
    fromLabel: 'Harvests only storm-felled cedar and mahogany along misted trails',
    toLabel: 'Carves dense rosewood and lignum vitae in Copán relief latticework',
    scene:
      'Mateo Zúniga never fells a living trunk; he drags wind-dropped hardwood down to Don Aurelio’s bench, paying off an old apprenticeship one clean plank at a time.',
  },
  {
    id: 'ltg-herbarium-relief',
    deckType: 'la-tigra',
    cards: ['ltg-spades-q', 'ltg-spades-k'],
    category: 'instrument',
    title: 'Pressed Fronds & Lignum Vitae',
    fromLabel: 'Presses cloud-forest fronds and bromeliads in linen herbarium pages',
    toLabel: 'Cuts humid latticework borders from mossy limestone relief rubbings',
    scene:
      'Doña Marisol’s pressed tree-fern plates give Don Aurelio the true vein curve he needs before his gouge touches damp lignum vitae.',
  },
  {
    id: 'ltg-morpho-epiphyte',
    deckType: 'la-tigra',
    cards: ['ltg-hearts-j', 'ltg-hearts-q'],
    category: 'unspoken',
    title: 'Blue Flash After Rain',
    fromLabel: 'Follows bright blue morpho wings down damp cedar ravines',
    toLabel: 'Tends mist-washed orchid gardens where emerald hummingbirds drink',
    scene:
      'Andrés Valladares leaves one fallen bromeliad stem on Lucía’s wooden step whenever a new canopy vine blooms; neither speaks while hummingbirds hover near.',
  },
  {
    id: 'ltg-orchid-hollows',
    deckType: 'la-tigra',
    cards: ['ltg-hearts-q', 'ltg-hearts-k'],
    category: 'vow',
    title: 'Orchid Plum & Scarlet Wing',
    fromLabel: 'Guards highland epiphyte gardens wrapped in an orchid-plum shawl',
    toLabel: 'Watches nesting hollows beneath weathered highland cedar eaves',
    scene:
      'Where Lucía Morales keeps the mist-washed orchids flowering, Don Ernesto’s scarlet macaws always return to nest before the dry-season winds climb El Hatillo.',
  },
  {
    id: 'ltg-whistle-spring',
    deckType: 'la-tigra',
    cards: ['ltg-clubs-j', 'ltg-clubs-q'],
    category: 'rival',
    title: 'Cedar Whistle in the Gorge',
    fromLabel: 'Blows three soft whistle notes to lead careless hikers in circles',
    toLabel: 'Moves soundless beside highland tapirs guarding cold limestone springs',
    scene:
      'El Duende delights in braiding bridle knots above the falls, until La Señora del Danto steps out from the giant ferns and sends his whistle echoing uphill.',
  },
  {
    id: 'ltg-gorge-sovereign',
    deckType: 'la-tigra',
    cards: ['ltg-clubs-q', 'ltg-clubs-k'],
    category: 'vow',
    title: 'Cold Spring & Living Moss',
    fromLabel: 'Keeps hidden limestone gorges quiet beside tapirs and spider monkeys',
    toLabel: 'Stands crowned in bromeliads and ancient stone over jaguar trails',
    scene:
      'No logging road has ever crossed the mossy gorge where La Señora del Danto keeps watch—because El Sisimite holds the upper ridge behind her in silent mist.',
  },
  {
    id: 'ltg-resin-prism',
    deckType: 'la-tigra',
    cards: ['ltg-diamonds-j', 'ltg-diamonds-q'],
    category: 'instrument',
    title: 'Liquidambar & Cobalt Prism',
    fromLabel: 'Gathers fragrant golden liquidambar resin beads along damp ridges',
    toLabel: 'Turns a brass-and-cobalt rain prism where afternoon fog parts',
    scene:
      'Diego Castellanos holds fresh resin beads beside Elena Suazo’s rain prism; when both glow antique brass at once, they know the volcanic peaks will clear.',
  },
  {
    id: 'ltg-boundary-sunshaft',
    deckType: 'la-tigra',
    cards: ['ltg-diamonds-q', 'ltg-diamonds-k'],
    category: 'vow',
    title: 'Volcanic Flare Over Boundary Stone',
    fromLabel: 'Catches brief golden sun-shafts breaking through woven canopy vines',
    toLabel: 'Charts every watershed cascade from his mossy carved boundary stone',
    scene:
      'Elena’s prism catches the brief clear break over the ridge so Don Cristóbal can sight the falling cascades before fog closes the valley map again.',
  },
  {
    id: 'ltg-cedar-hollows',
    deckType: 'la-tigra',
    cards: ['ltg-spades-j', 'ltg-hearts-k'],
    category: 'vow',
    title: 'Marked Trunks, Safe Nests',
    fromLabel: 'Reads every ring of fallen Spanish cedar before lifting his gouge',
    toLabel: 'Walks the forested slopes with a Scarlet Macaw perched on his glove',
    scene:
      'Before Mateo Zúniga touches even a storm-downed limb, Don Ernesto checks its hollows for nesting pairs. One nod from the glove settles which cedar stays.',
  },
  {
    id: 'ltg-botanist-orchids',
    deckType: 'la-tigra',
    cards: ['ltg-spades-q', 'ltg-hearts-q'],
    category: 'rival',
    title: 'Pressed Linen vs. Hanging Bloom',
    fromLabel: 'Catalogs rare cloud-forest bromeliads pressed flat between linen',
    toLabel: 'Insists wild orchids belong dripping in living mist, never dried',
    scene:
      'Doña Marisol argues a specimen pressed in linen endures a century; Lucía Morales hides her rarest flowering stems higher in the oak canopy whenever she visits.',
  },
  {
    id: 'ltg-duende-amber',
    deckType: 'la-tigra',
    cards: ['ltg-clubs-j', 'ltg-diamonds-j'],
    category: 'rival',
    title: 'Three Notes & Missing Resin',
    fromLabel: 'Leads careless collectors in playful loops past mossy waterfalls',
    toLabel: 'Tracks translucent liquidambar drops through mist-wet highland bark',
    scene:
      'Diego swears El Duende swaps his best golden resin drops for wet pebbles whenever he whistles back along the ravine trail.',
  },
  {
    id: 'ltg-morpho-watershed',
    deckType: 'la-tigra',
    cards: ['ltg-hearts-j', 'ltg-diamonds-k'],
    category: 'debt',
    title: 'Mapped Ravines After Rain',
    fromLabel: 'Traces flowering canopy vines down slippery ravines after storms',
    toLabel: 'Relies on fresh trail reports to keep his watershed survey current',
    scene:
      'Don Cristóbal pulled Andrés out of a flash-flooded creek two rains ago; ever since, the Morpho Scout brings him the first map of every shifted stream.',
  },
  {
    id: 'ltg-sisimite-lignum',
    deckType: 'la-tigra',
    cards: ['ltg-clubs-k', 'ltg-spades-k'],
    category: 'unspoken',
    title: 'Mossy Stone & Rosewood Grain',
    fromLabel: 'Protects untouched hardwood groves from beneath a crown of living moss',
    toLabel: 'Carves quiet ridge humidity into dense rosewood and limestone rubbings',
    scene:
      'Don Aurelio leaves one uncarved cedar block at the edge of the grove each solstice; by morning only moss and a faint footprint answer beside it.',
  },
  {
    id: 'ltg-steward-sisimite',
    deckType: 'la-tigra',
    cards: ['ltg-diamonds-k', 'ltg-clubs-k'],
    category: 'debt',
    title: 'Where the Survey Stops',
    fromLabel: 'Rests one hand on the mossy boundary stone overlooking the valley',
    toLabel: 'Holds the deepest cloud-forest trails beyond every inked border',
    scene:
      'Don Cristóbal’s watershed map stops cleanly at the carved boundary stone—an old concession to El Sisimite that has kept the upper springs running pure.',
  },
  {
    id: 'ltg-quetzal-herbarium',
    deckType: 'la-tigra',
    cards: ['ltg-spades-a', 'ltg-spades-q'],
    category: 'unspoken',
    title: 'Twin Plumes in Ridge Mist',
    fromLabel: 'Trails emerald-and-brass tail plumes down from mossy mahogany boughs',
    toLabel: 'Closes her linen herbarium gently whenever green plumes part the fog',
    scene:
      'Doña Marisol records every fern and moss in neat ink, yet leaves one blank linen page for the Quetzal whose twin plumes vanish before a pencil can move.',
  },
  {
    id: 'ltg-amber-waterfall',
    deckType: 'la-tigra',
    cards: ['ltg-diamonds-a', 'ltg-diamonds-q'],
    category: 'instrument',
    title: 'Sun-Shaft Over El Hatillo',
    fromLabel: 'Refracts liquidambar amber spray through carved hardwood geometry',
    toLabel: 'Angles her cobalt rain prism straight into the falling mist',
    scene:
      'For three minutes at late afternoon the waterfall catches the sun-shaft; Elena holds her prism in the spray and reads which ridge rain will strike tomorrow.',
  },

  // ── Mīzān (ميزان) · Abbasid Baghdad, Baraja 48 (Strictly Aniconic) ──────
  {
    id: 'miz-balance-dome',
    deckType: 'mizan',
    cards: ['miz-oros-10', 'miz-oros-12'],
    category: 'vow',
    title: 'Braided Cord & Mint Dome',
    fromLabel: 'Weighs each newly minted dinar on twin brass pans over walnut',
    toLabel: 'Strikes the master die beneath muqarnas arches only when level',
    scene:
      'No stamped dinar leaves the lime-washed Mint Dome until the Assay Balance hangs motionless on its braided silk cords above the oiled walnut bench.',
  },
  {
    id: 'miz-caravan-dome',
    deckType: 'mizan',
    cards: ['miz-oros-11', 'miz-oros-12'],
    category: 'debt',
    title: 'Leather Cube & Master Die',
    fromLabel: 'Carries stamped bronze cube weights along the eastern caravan roads',
    toLabel: 'Calls back worn road weights each spring to verify their true mass',
    scene:
      'After two seasons in camel-saddle leather, every Caravan Weight returns beneath the Mint Dome to settle whatever brass dust wore off on the eastern road.',
  },
  {
    id: 'miz-ewer-fountain',
    deckType: 'mizan',
    cards: ['miz-copas-10', 'miz-copas-12'],
    category: 'vow',
    title: 'Rosewater & Lapis Basin',
    fromLabel: 'Pours cool rosewater across the reading hall from damp glazed clay',
    toLabel: 'Divides one rising spring into four quiet tiled channels overhead',
    scene:
      'Before the midday translations begin, the Tin-Glazed Ewer draws fresh water from the octagonal Courtyard Fountain so every desk smells of cool clay and rose.',
  },
  {
    id: 'miz-siphon-fountain',
    deckType: 'mizan',
    cards: ['miz-copas-11', 'miz-copas-12'],
    category: 'instrument',
    title: 'Copper Pipe & Clepsydra',
    fromLabel: 'Steps clear rooftop water down into the astronomer’s water-clock',
    toLabel: 'Mirrors the plaster vaults across four balanced stone channels',
    scene:
      'Hidden beneath turquoise tilework, the Siphon Conduit borrows just enough head from the Courtyard Fountain to keep the water-clock’s bronze float ticking level.',
  },
  {
    id: 'miz-rule-dividers',
    deckType: 'mizan',
    cards: ['miz-espadas-10', 'miz-espadas-11'],
    category: 'instrument',
    title: 'Scored Plaster & Gold Wire',
    fromLabel: 'Scores straight construction lines across damp lime with crucible steel',
    toLabel: 'Steps equal chords around the plaster arch until the polygon closes',
    scene:
      'The Sighting Rule lays down the bare meridian chord; the Damascus Dividers walk its perimeter in fine steel arcs until twelve-fold girih locks into chalk plaster.',
  },
  {
    id: 'miz-dividers-arch',
    deckType: 'mizan',
    cards: ['miz-espadas-11', 'miz-espadas-12'],
    category: 'vow',
    title: 'Equal Chords at Noon',
    fromLabel: 'Measures every pointed voussoir along gold-inlaid crucible steel legs',
    toLabel: 'Frames the midday meridian across the courtyard in dressed limestone',
    scene:
      'Every carved stone set into the Horizon Arch carries two pinhole marks left by the Damascus Dividers before the lime mortar set under summer heat.',
  },
  {
    id: 'miz-mallet-frame',
    deckType: 'mizan',
    cards: ['miz-bastos-10', 'miz-bastos-11'],
    category: 'rival',
    title: 'Maidan Arc, Mortised Cedar',
    fromLabel: 'Swings seasoned mulberry wood across the open dusty polo field',
    toLabel: 'Braces interlocking cedar girih screens without a single iron nail',
    scene:
      'The Turned Mallet celebrates open ground and swift riding; the Cedar Girih Frame answers with quiet joinery that keeps dry desert wind outside the reading hall.',
  },
  {
    id: 'miz-frame-pier',
    deckType: 'mizan',
    cards: ['miz-bastos-11', 'miz-bastos-12'],
    category: 'vow',
    title: 'Screen & Vaulted Shelf',
    fromLabel: 'Filters harsh glare through dry-fitted cedar lattice panels',
    toLabel: 'Holds translated astronomical tables inside fluted brick alcoves',
    scene:
      'Without the Cedar Girih Frame breaking midday glare, dry heat would curl the leather-bound star tables resting inside the fluted Library Pier.',
  },
  {
    id: 'miz-balance-rule',
    deckType: 'mizan',
    cards: ['miz-oros-10', 'miz-espadas-10'],
    category: 'rival',
    title: 'Weight Against Straightedge',
    fromLabel: 'Trusts only what tilts two suspended brass pans on braided silk',
    toLabel: 'Trusts only what aligns cleanly along a beveled steel straightedge',
    scene:
      'Assay Balance measures truth by heft; Sighting Rule measures truth by line. Together on the cedar workbench they leave no room for guesswork.',
  },
  {
    id: 'miz-caravan-mallet',
    deckType: 'mizan',
    cards: ['miz-oros-11', 'miz-bastos-10'],
    category: 'unspoken',
    title: 'Oiled Saddle Leather',
    fromLabel: 'Travels wrapped in oiled camel-saddle leather between caravanserais',
    toLabel: 'Grips seasoned mulberry wood bound in matching leather strips',
    scene:
      'Both Caravan Weight and Turned Mallet wear the same oiled saddle leather—bearing dust from the eastern maidan straight into the quiet house of measure.',
  },
  {
    id: 'miz-ewer-pier',
    deckType: 'mizan',
    cards: ['miz-copas-10', 'miz-bastos-12'],
    category: 'debt',
    title: 'Cool Clay by the Alcove',
    fromLabel: 'Sets damp tin-glazed clay beside leather-bound astronomical tables',
    toLabel: 'Shields dry parchment folios inside fluted brick and plaster bays',
    scene:
      'One careless pour from the Tin-Glazed Ewer once stained a margin table; ever since, it rests on a carved brick ledge three paces clear of the Library Pier.',
  },
  {
    id: 'miz-siphon-arch',
    deckType: 'mizan',
    cards: ['miz-copas-11', 'miz-espadas-12'],
    category: 'instrument',
    title: 'Water-Clock & Noon Shadow',
    fromLabel: 'Regulates copper drops to divide overcast hours inside the hall',
    toLabel: 'Throws one sharp limestone shadow straight down the meridian floor',
    scene:
      'When dust storms veil the Horizon Arch at noon, the Siphon Conduit keeps the clepsydra marking hours until sunlight cuts the limestone sill again.',
  },
  {
    id: 'miz-arch-pier',
    deckType: 'mizan',
    cards: ['miz-espadas-12', 'miz-bastos-12'],
    category: 'unspoken',
    title: 'Shadow Across the Shelves',
    fromLabel: 'Parts noon glare from courtyard shade in dressed pale limestone',
    toLabel: 'Stores star tables in quiet brick vaults facing the north arcade',
    scene:
      'Only at equinox does the Horizon Arch lay a clean white bar straight across the lowest shelf of the Library Pier, lighting the calendar cases without a lamp.',
  },
  {
    id: 'miz-ewer-balance',
    deckType: 'mizan',
    cards: ['miz-copas-10', 'miz-oros-10'],
    category: 'unspoken',
    title: 'Still Surface, Level Beam',
    fromLabel: 'Holds quiet rosewater until not a single ripple disturbs the rim',
    toLabel: 'Waits for its brass pointer to rest dead upright between twin pans',
    scene:
      'Both Ewer and Assay Balance refuse haste: only when courtyard footsteps cease do the water rim and silk-hung beam settle calm at once.',
  },
  {
    id: 'miz-dinar-caravan',
    deckType: 'mizan',
    cards: ['miz-oros-1', 'miz-oros-11'],
    category: 'debt',
    title: 'Twelve-Fold Strapwork Stamp',
    fromLabel: 'Gleams newly struck inside plaster girih and Persian turquoise',
    toLabel: 'Answers for every dinar traded across distant brick caravanserais',
    scene:
      'Whenever a new dinar leaves the twelve-fold girih die, the Caravan Weight carries its stamped counterpart eastward so every tollhouse speaks one standard.',
  },
  {
    id: 'miz-steel-rule',
    deckType: 'mizan',
    cards: ['miz-espadas-1', 'miz-espadas-10'],
    category: 'rival',
    title: 'Crucible Blade, Drafted Edge',
    fromLabel: 'Turns wrought steel and carved stone into austere geometric measure',
    toLabel: 'Prefers the quiet hairline scratch across chalk lime to open clash',
    scene:
      'Forged in the same Abbasid furnace, the Scimitar Ace guards the courtyard gate while the Sighting Rule turns identical steel to dividing plaster stars.',
  },

  // ── Ben-Day · Golden Age, Tarot 78 ──────────────────────────────────────
  {
    id: 'bnd-rose-salamander',
    deckType: 'ben-day',
    cards: ['bnd-wands-q', 'bnd-wands-k'],
    category: 'vow',
    title: 'Elevated Tracks & Foundry Line',
    fromLabel: 'Stills runaway arc lamps along the iron rail with one gloved palm',
    toLabel: 'Holds the basement press line whenever cadmium heat spikes red',
    scene:
      'When overheated rotary presses rattle the elevated tracks above, Captain Salamander anchors the foundry floor while Cadmium Rose steadies every overhead lamp.',
  },
  {
    id: 'bnd-spark-cinder',
    deckType: 'ben-day',
    cards: ['bnd-wands-p', 'bnd-wands-kn'],
    category: 'rival',
    title: 'Basement Proofs, Rooftop Vault',
    fromLabel: 'Races hot wet proofs straight from the basement to street racks',
    toLabel: 'Leaps copper water towers in three panels before sirens finish turning',
    scene:
      'Cinder Dash boasts he clears six blocks before a bell stops ringing; Spark points out her newsstand proofs still reach the street before he lands.',
  },
  {
    id: 'bnd-spark-rose',
    deckType: 'ben-day',
    cards: ['bnd-wands-p', 'bnd-wands-q'],
    category: 'instrument',
    title: 'Smudge-Free Cadmium',
    fromLabel: 'Carries fresh cadmium test sheets past sizzling subway vents',
    toLabel: 'Dims flickering arc bulbs so every bright frame dries without scorch',
    scene:
      'Spark brings hot proofs up to the track platform where Cadmium Rose cools the arc glare just enough for the ink to set crisp on newsprint.',
  },
  {
    id: 'bnd-cinder-salamander',
    deckType: 'ben-day',
    cards: ['bnd-wands-kn', 'bnd-wands-k'],
    category: 'debt',
    title: 'Water Tower Flare',
    fromLabel: 'Answers rooftop flares without waiting for the foundry whistle',
    toLabel: 'Keeps a spare asbestos cape folded behind the press console',
    scene:
      'Captain Salamander dragged Cinder Dash clear of a blown transformer last August—a debt Cinder settles by patrolling every copper tower at dusk.',
  },
  {
    id: 'bnd-marina-cobalt',
    deckType: 'ben-day',
    cards: ['bnd-cups-q', 'bnd-cups-k'],
    category: 'vow',
    title: 'Lighthouse Pier & Outer Channel',
    fromLabel: 'Reads faint ship radios through static from the white breakwater',
    toLabel: 'Charts outer shipping lanes in heavy process blue when fog rolls in',
    scene:
      'No freighter enters the fog-bound harbor until Marina Pearl relays its call sign up the pier and Admiral Cobalt marks a clean cobalt channel.',
  },
  {
    id: 'bnd-nautilus-riptide',
    deckType: 'ben-day',
    cards: ['bnd-cups-p', 'bnd-cups-kn'],
    category: 'instrument',
    title: 'Periscope & Oiled Canvas',
    fromLabel: 'Draws waterproof India-ink swell charts from a brass periscope',
    toLabel: 'Carries sealed coastal dispatches dry straight through storm surf',
    scene:
      'Nautilus spots the sole quiet trough through his brass periscope; Riptide hits that cyan seam headfirst with the oiled dispatch satchel strapped tight.',
  },
  {
    id: 'bnd-nautilus-marina',
    deckType: 'ben-day',
    cards: ['bnd-cups-p', 'bnd-cups-q'],
    category: 'unspoken',
    title: 'Static Before Dawn',
    fromLabel: 'Tucks fresh cobalt tide sketches beneath the lighthouse door latch',
    toLabel: 'Leaves a warm thermos beside the brass hatch before first foghorn',
    scene:
      'Nautilus never lingers in the lighthouse tower; Marina Pearl simply finds dry India-ink tide charts on the sill whenever the barometer drops.',
  },
  {
    id: 'bnd-riptide-cobalt',
    deckType: 'ben-day',
    cards: ['bnd-cups-kn', 'bnd-cups-k'],
    category: 'debt',
    title: 'Breakwater Dispatches',
    fromLabel: 'Brings soaked harbor manifests back across heavy storm-cyan swells',
    toLabel: 'Holds the navy drydock gate open past midnight for returning scouts',
    scene:
      'Admiral Cobalt pulled Riptide’s skiff off the jetty rocks during the equinox squall; ever since, Riptide brings him the harbor ledger before City Hall sees it.',
  },
  {
    id: 'bnd-orchid-winghelm',
    deckType: 'ben-day',
    cards: ['bnd-swords-q', 'bnd-swords-k'],
    category: 'rival',
    title: 'Ruling Pen, Skyway Blotter',
    fromLabel: 'Cuts bloated claims down to bare ink with one turn of her ruling pen',
    toLabel: 'Weighs rival hero deeds atop the skyway parapet in solemn ledger ink',
    scene:
      'Lord Winghelm likes grand civic hearings on the skyway; Orchid Blade slices three pages of speeches down to one clean caption before the gavel falls.',
  },
  {
    id: 'bnd-mercury-jetstream',
    deckType: 'ben-day',
    cards: ['bnd-swords-p', 'bnd-swords-kn'],
    category: 'instrument',
    title: 'Zinc Plate & Morning Extra',
    fromLabel: 'Catches misprinted coordinates off the drafting breeze before etching',
    toLabel: 'Banks past clock-tower gargoyles ahead of the first dawn streetcar',
    scene:
      'Mercury Ink corrects the street coordinate in grease pencil seconds before Jetstream scoops the bundle off the parapet and outruns the morning rail.',
  },
  {
    id: 'bnd-mercury-orchid',
    deckType: 'ben-day',
    cards: ['bnd-swords-p', 'bnd-swords-q'],
    category: 'vow',
    title: 'Before It Hits Zinc',
    fromLabel: 'Flags crooked captions fluttering across the drafting table draft',
    toLabel: 'Strikes every false line cleanly before the engraving bath opens',
    scene:
      'Orchid Blade trusts Mercury Ink’s sharp eye over any syndicate press agent; one blue pencil mark from him stops the whole etching room.',
  },
  {
    id: 'bnd-jetstream-winghelm',
    deckType: 'ben-day',
    cards: ['bnd-swords-kn', 'bnd-swords-k'],
    category: 'debt',
    title: 'Parapet Clearance',
    fromLabel: 'Clears clock-tower arches on sheer momentum and winged steel',
    toLabel: 'Signs airspace warrants keeping skyway lanes open past curfew',
    scene:
      'Every time Jetstream shatters a cornice tile banking past the belfry, Lord Winghelm signs the municipal voucher and adds one night watch to his tab.',
  },
  {
    id: 'bnd-amber-halftone',
    deckType: 'ben-day',
    cards: ['bnd-pentacles-q', 'bnd-pentacles-k'],
    category: 'vow',
    title: 'Process Amber & Composing Stone',
    fromLabel: 'Balances four-color ink tins to the ounce against cheap yellow stock',
    toLabel: 'Stamps the golden house seal once all four registration pins click',
    scene:
      'Master Halftone refuses to drop the composing mallet until Amber Register signs off on the yellow-ochre mix—no muddy sunset ever slips past their stone.',
  },
  {
    id: 'bnd-loupe-runner',
    deckType: 'ben-day',
    cards: ['bnd-pentacles-p', 'bnd-pentacles-kn'],
    category: 'instrument',
    title: 'Eight-Power Brass & Sidecar',
    fromLabel: 'Checks Ben-Day screen dots for registration drift under brass glass',
    toLabel: 'Hauls locked zinc plates across town in a rattling steel sidecar',
    scene:
      'Press-Runner keeps his engine idling at the alley curb until Loupe lifts her eight-power brass glass and taps the zinc crate twice for lockup.',
  },
  {
    id: 'bnd-loupe-amber',
    deckType: 'ben-day',
    cards: ['bnd-pentacles-p', 'bnd-pentacles-q'],
    category: 'unspoken',
    title: 'Dot Density at Dusk',
    fromLabel: 'Leaves one clipped color proof ringed in red pencil on the ink desk',
    toLabel: 'Adjusts the process-amber fountain screw without needing a memo',
    scene:
      'Loupe never lectures the pressroom; one circled Ben-Day margin tells Amber Register that the magenta drum drifted half a hair out of tune.',
  },
  {
    id: 'bnd-runner-halftone',
    deckType: 'ben-day',
    cards: ['bnd-pentacles-kn', 'bnd-pentacles-k'],
    category: 'debt',
    title: 'Thursday Print Lock',
    fromLabel: 'Clears flooded avenues in his sidecar to deliver zinc plates on time',
    toLabel: 'Holds the final golden house stamp until every crate is bolted down',
    scene:
      'Master Halftone staked Press-Runner his first bolted sidecar after the flood of forty-two; since then, not a single Thursday print lock has slipped.',
  },
  {
    id: 'bnd-salamander-cobalt',
    deckType: 'ben-day',
    cards: ['bnd-wands-k', 'bnd-cups-k'],
    category: 'rival',
    title: 'Cadmium Foundry, Cobalt Pier',
    fromLabel: 'Defends the warm industrial skyline where rotary presses roar',
    toLabel: 'Defends the fog-cool harbor channel where cargo barges turn',
    scene:
      'Captain Salamander swears the city runs on furnace heat; Admiral Cobalt insists it floats on cold tidewater. Their arguments rattle every coffee mug on the pier.',
  },
  {
    id: 'bnd-rose-marina',
    deckType: 'ben-day',
    cards: ['bnd-wands-q', 'bnd-cups-q'],
    category: 'unspoken',
    title: 'Arc Lamp & Lighthouse Beam',
    fromLabel: 'Calms humming rail lights along the inland steel viaduct',
    toLabel: 'Keeps the harbor beacon sweeping steady through salty static',
    scene:
      'On blackout nights Cadmium Rose drops the avenue glare so Marina Pearl’s lighthouse beam carries two extra miles past the outer breakwater.',
  },
  {
    id: 'bnd-orchid-amber',
    deckType: 'ben-day',
    cards: ['bnd-swords-q', 'bnd-pentacles-q'],
    category: 'rival',
    title: 'Clean Line, Rich Ink',
    fromLabel: 'Cuts color panels back to stark black ink and brisk white margins',
    toLabel: 'Guards four-color warmth against stingy ink-room trims',
    scene:
      'Orchid Blade wants every panel stripped to sharp linework; Amber Register insists a hero needs full process gold to stand off newsprint.',
  },
  {
    id: 'bnd-winghelm-halftone',
    deckType: 'ben-day',
    cards: ['bnd-swords-k', 'bnd-pentacles-k'],
    category: 'debt',
    title: 'Blotter & Composing Stone',
    fromLabel: 'Certifies civic rulings straight onto the skyway parapet blotter',
    toLabel: 'Casts each ruling into locked metal type beneath the golden seal',
    scene:
      'Lord Winghelm issues the verdict, yet Master Halftone owns the lead that makes it public; both keep a careful ledger of favors printed before dawn.',
  },
  {
    id: 'bnd-separator-loupe',
    deckType: 'ben-day',
    cards: ['bnd-major-1', 'bnd-pentacles-p'],
    category: 'instrument',
    title: 'Four Registration Pins',
    fromLabel: 'Drops cyan, magenta, yellow, and black onto four brass pins',
    toLabel: 'Checks the resulting dot rosette through her eight-power glass',
    scene:
      'The Color Separator aligns four acetate overlays by instinct, then hands the sheet to Loupe whose brass magnifier confirms every screen angle holds clean.',
  },
  {
    id: 'bnd-gutter-orchid',
    deckType: 'ben-day',
    cards: ['bnd-major-16', 'bnd-swords-q'],
    category: 'rival',
    title: 'Cracked Margin',
    fromLabel: 'Splits the central frame with a jagged yellow caption bolt',
    toLabel: 'Draws fresh black border rules straight across the spilled dots',
    scene:
      'Whenever the Split Gutter blows halftone ink across facing pages, Orchid Blade grabs her ruling pen and fences the chaos back inside two crisp lines.',
  },
  {
    id: 'bnd-sun-salamander',
    deckType: 'ben-day',
    cards: ['bnd-major-19', 'bnd-wands-k'],
    category: 'vow',
    title: 'Sixteen Rays Over the Press',
    fromLabel: 'Cuts crisp process-amber rays through early newsprint fog',
    toLabel: 'Steps out onto the foundry roof in his gold cape to meet the bell',
    scene:
      'When the Process Sun clears the morning smoke above the printing district, Captain Salamander opens the shutters so daylight cools the foundry bed.',
  },
  {
    id: 'bnd-coupe-jetstream',
    deckType: 'ben-day',
    cards: ['bnd-major-7', 'bnd-swords-kn'],
    category: 'unspoken',
    title: 'Crimson Fin, Winged Helm',
    fromLabel: 'Cuts cyan speed-lines past paper towers on riveted crimson fins',
    toLabel: 'Matches the coupé’s climb past clock-tower gargoyles without speaking',
    scene:
      'Neither calls it a race, yet every time the Rocket Coupé roars down Fifth, Jetstream drops off the belfry ledge to pace its crimson fin to the bridge.',
  },

  // ── Masorah (דוד) · Carpet-Page & Klaf Craft, Standard 52 ───────────────
  {
    id: 'mas-klaf-masorete',
    deckType: 'masorah',
    cards: ['mas-spades-q', 'mas-spades-k'],
    category: 'vow',
    title: 'North Window Inspection',
    fromLabel: 'Holds scraped calfskin against cool north light to check the grain',
    toLabel: 'Counts every word and marginal note in crisp iron-gall ink',
    scene:
      'The Chief Masorete never touches a sheet until the Mistress of the Klaf lifts it to the north casement and nods that the skin holds steady without a flaw.',
  },
  {
    id: 'mas-quill-masorete',
    deckType: 'masorah',
    cards: ['mas-spades-j', 'mas-spades-k'],
    category: 'instrument',
    title: 'Twelve Trimmed Nibs',
    fromLabel: 'Cuts oblique goose quills against his thumbnail before sunrise',
    toLabel: 'Marks column tallies and vocalization points across quiet parchment',
    scene:
      'When iron-gall ink catches on a rough nib, a whole column stops. The Quill-Cutter sets twelve fresh feathers beside the Chief Masorete before morning prayers end.',
  },
  {
    id: 'mas-wick-gilder',
    deckType: 'masorah',
    cards: ['mas-hearts-j', 'mas-hearts-q'],
    category: 'instrument',
    title: 'Sootless Olive Flame',
    fromLabel: 'Trims olive-oil wicks clean so no dark smoke drifts onto the desk',
    toLabel: 'Burnishes leaf gold over split pomegranates with a smooth agate tooth',
    scene:
      'One speck of lamp soot ruins bole-sized vellum. The Wick-Trimmer keeps the olive flame clear while the Gilder breathes softly onto bright pomegranate leaf.',
  },
  {
    id: 'mas-gilder-warden',
    deckType: 'masorah',
    cards: ['mas-hearts-q', 'mas-hearts-k'],
    category: 'vow',
    title: 'Gold Leaf & Polished Brass',
    fromLabel: 'Lays luminous orchard gold along Sephardic carpet-page borders',
    toLabel: 'Places the seven-branched lamp where shadow never crosses a seam',
    scene:
      'When dusk cools the scriptorium floor, the Warden angles the brass menorah so its warm sheen catches the Gilder’s freshly burnished pomegranates.',
  },
  {
    id: 'mas-turner-keeper',
    deckType: 'masorah',
    cards: ['mas-clubs-j', 'mas-clubs-k'],
    category: 'debt',
    title: 'Balanced Cedar Rollers',
    fromLabel: 'Turns fragrant Etz Chaim handles on a steady bow-lathe',
    toLabel: 'Clasps chased silver hinges around cedar scroll-cases before rain',
    scene:
      'A warped handle once cracked a silver clasp during winter travel; the Cedar Turner owes two matched pairs of seasoned rollers to the Keeper’s cabinet.',
  },
  {
    id: 'mas-binder-keeper',
    deckType: 'masorah',
    cards: ['mas-clubs-q', 'mas-clubs-k'],
    category: 'vow',
    title: 'Waxed Linen & Silver Hinges',
    fromLabel: 'Sews pierced quires tight inside blind-tooled oak boards',
    toLabel: 'Seals finished volumes behind cedar and silver against winter damp',
    scene:
      'The Binder of Folios locks the carpet pages with waxed linen thread, and the Keeper clasps them in dry cedar so coastal damp never softens the spine.',
  },
  {
    id: 'mas-micrographer-lapidary',
    deckType: 'masorah',
    cards: ['mas-diamonds-j', 'mas-diamonds-q'],
    category: 'rival',
    title: 'Hairline Ink, Ground Stone',
    fromLabel: 'Weaves tiny textual commentary into interlocking geometric borders',
    toLabel: 'Grinds true carnelian, jasper, and lapis for rich marginal color',
    scene:
      'The Micrographer argues black iron-gall lace needs no ornament; the Lapidary answers that tekhelet lapis holds the eye steady across a full carpet page.',
  },
  {
    id: 'mas-lapidary-moon',
    deckType: 'masorah',
    cards: ['mas-diamonds-q', 'mas-diamonds-k'],
    category: 'instrument',
    title: 'Twelve Stones & Lunar Wheel',
    fromLabel: 'Aligns twelve cut stones beside the scriptorium’s calendar tables',
    toLabel: 'Verifies the thin new crescent above the courtyard parapet in ink',
    scene:
      'Whenever the Reader sightings call for an intercalated month, the Lapidary resets the lapis index pin along the twelve-stone calendar wheel.',
  },
  {
    id: 'mas-quill-micrographer',
    deckType: 'masorah',
    cards: ['mas-spades-j', 'mas-diamonds-j'],
    category: 'debt',
    title: 'The Finest Slit',
    fromLabel: 'Hones razor-narrow reed points reserved for hairline border knots',
    toLabel: 'Turns dense marginal notes into abstract geometric lacework',
    scene:
      'Ordinary broad nibs blot inside tiny knots. The Margin Micrographer trades half his cured gallnuts each season for the Quill-Cutter’s finest slit reeds.',
  },
  {
    id: 'mas-klaf-binder',
    deckType: 'masorah',
    cards: ['mas-spades-q', 'mas-clubs-q'],
    category: 'unspoken',
    title: 'Grain & Pierced Quire',
    fromLabel: 'Marks the true backbone fold along every stretched calfskin',
    toLabel: 'Draws waxed thread cleanly through pricked ruling holes without tear',
    scene:
      'Mistress of the Klaf folds the skins spine-true; Binder of Folios never has to force an awl through a single stubborn corner.',
  },
  {
    id: 'mas-masorete-moon',
    deckType: 'masorah',
    cards: ['mas-spades-k', 'mas-diamonds-k'],
    category: 'rival',
    title: 'Counted Letters, Counted Moons',
    fromLabel: 'Guards unchanging textual counts across generations of ink',
    toLabel: 'Adjusts the courtyard calendar each time a pale crescent appears',
    scene:
      'The Chief Masorete distrusts any measure that shifts; the Reader of the New Moon reminds him that even faithful sky wheels demand a leap month.',
  },
  {
    id: 'mas-wick-turner',
    deckType: 'masorah',
    cards: ['mas-hearts-j', 'mas-clubs-j'],
    category: 'unspoken',
    title: 'Cedar Shavings & Lamp Oil',
    fromLabel: 'Sets warm olive flames beside evening workbenches in winter',
    toLabel: 'Sweeps sweet cedar curls off the bow-lathe floor at dusk',
    scene:
      'After the main hall empties, Wick-Trimmer and Cedar Turner share one quiet oil lamp while fragrant shavings scent the cold stone corner.',
  },
  {
    id: 'mas-warden-keeper',
    deckType: 'masorah',
    cards: ['mas-hearts-k', 'mas-clubs-k'],
    category: 'vow',
    title: 'Lectern Light, Cedar Clasp',
    fromLabel: 'Holds brass flame steady across open pages until reading closes',
    toLabel: 'Returns every scroll to its chased silver case before damp rises',
    scene:
      'When the Warden extinguishes the reading lectern lamp, the Keeper is already waiting with linen wraps and chased silver clasps to seal the cedar case.',
  },
  {
    id: 'mas-gilder-lapidary',
    deckType: 'masorah',
    cards: ['mas-hearts-q', 'mas-diamonds-q'],
    category: 'unspoken',
    title: 'Agate Tooth & Lapis Mortar',
    fromLabel: 'Polishes laid gold leaf until split pomegranates gleam warm',
    toLabel: 'Washes crushed tekhelet lapis until only pure deep blue remains',
    scene:
      'Gold leaf and washed lapis sit on opposite sides of the stone sill, waiting until both craftsmen agree the carpet page is dry enough to meet.',
  },
  {
    id: 'mas-crown-klaf',
    deckType: 'masorah',
    cards: ['mas-spades-a', 'mas-spades-q'],
    category: 'debt',
    title: 'Dry-Point Ruling',
    fromLabel: 'Sets blind-ruled margins across fresh klaf before ink touches page',
    toLabel: 'Rejects any parchment hide that buckles under dry-point lines',
    scene:
      'Every flawless folio owes its crisp margin to the dry-point crown line—and to the Mistress of the Klaf who discarded three uneven hides to find one true skin.',
  },
  {
    id: 'mas-stones-micrographer',
    deckType: 'masorah',
    cards: ['mas-diamonds-a', 'mas-diamonds-j'],
    category: 'rival',
    title: 'Measure Without Names',
    fromLabel: 'Balances twelve stones and lapis wheels without inscribing Names',
    toLabel: 'Fills every outer seam with tiny commentary braided into knots',
    scene:
      'Where the central lapis seal stays fiercely spare, the Margin Micrographer crowds the outer frame with hair-thin notes—silence answering scholar across the page.',
  },

  // ── Harvey · Quilt & Silk, Tarot 78 ─────────────────────────────────────
  {
    id: 'hrv-marigold-weld',
    deckType: 'harvey',
    cards: ['hrv-wands-q', 'hrv-wands-k'],
    category: 'vow',
    title: 'Sunburst Points & Brass Cauldron',
    fromLabel: 'Presses burnt-marigold triangles crisp against dark slubbed linen',
    toLabel: 'Sets golden-ochre fast in brass cauldrons so sun deepens the twill',
    scene:
      'Marigold will not pin a single sunburst point until Weld pulls the autumn skein from his brass kettle and proves the gold holds steady in bay sunlight.',
  },
  {
    id: 'hrv-madder-saffron',
    deckType: 'harvey',
    cards: ['hrv-wands-p', 'hrv-wands-kn'],
    category: 'rival',
    title: 'Simmering Root, Steep Hills',
    fromLabel: 'Coaxes patient brick-vermilion slowly from dried madder roots',
    toLabel: 'Hauls folded bolts up steep Castro stairs before the noon fog lifts',
    scene:
      'Saffron wants fresh bolts stacked on the cutting bench by ten; Madder insists no root bath can be hurried without turning warm vermilion flat.',
  },
  {
    id: 'hrv-madder-marigold',
    deckType: 'harvey',
    cards: ['hrv-wands-p', 'hrv-wands-q'],
    category: 'instrument',
    title: 'Vermilion Next to Ochre',
    fromLabel: 'Weighs dried roots in rainwater to tune warm brick-vermilion',
    toLabel: 'Miter-joins vermilion and marigold ribbons along crisp bias lines',
    scene:
      'Madder tests each dye dip on scrap muslin and hands it straight to Marigold’s pressing board so vermilion and ochre sing side by side without clashing.',
  },
  {
    id: 'hrv-saffron-weld',
    deckType: 'harvey',
    cards: ['hrv-wands-kn', 'hrv-wands-k'],
    category: 'debt',
    title: 'Bolts Up the Stairs',
    fromLabel: 'Carries heavy silk bundles across steep fog-wet streets before noon',
    toLabel: 'Steeps extra golden-saffron yards whenever a banner needs mending',
    scene:
      'When wind tore a street banner near Market, Weld steeped fresh golden silk overnight and Saffron ran it uphill before the morning shutters opened.',
  },
  {
    id: 'hrv-rosewater-woad',
    deckType: 'harvey',
    cards: ['hrv-cups-q', 'hrv-cups-k'],
    category: 'vow',
    title: 'Cool Tub & Ash Paddle',
    fromLabel: 'Rinses hand-dyed silk in clear water and hangs it over cedar dowels',
    toLabel: 'Turns the woad vat slowly until pale green blooms blue in air',
    scene:
      'Woad lifts dripping silk out of the reduction vat straight into Rosewater’s cool rinse tub, watching pale green settle into calm bay blue together.',
  },
  {
    id: 'hrv-cochineal-verdigris',
    deckType: 'harvey',
    cards: ['hrv-cups-p', 'hrv-cups-kn'],
    category: 'instrument',
    title: 'Stone Mortar & Open Window',
    fromLabel: 'Grinds crimson scales into the rose-pink stripe of the 1978 banner',
    toLabel: 'Balances copper-mordanted turquoise between bay water and sky',
    scene:
      'Cochineal mixes rose-pink beside Verdigris’s turquoise vat; hung together by the open sash, the two stripes hold the quiet heart of Baker’s eight-color spectrum.',
  },
  {
    id: 'hrv-cochineal-rosewater',
    deckType: 'harvey',
    cards: ['hrv-cups-p', 'hrv-cups-q'],
    category: 'unspoken',
    title: 'First Stripe of Seventy-Eight',
    fromLabel: 'Measures soft rose-pink dye carefully into warm stoneware bowls',
    toLabel: 'Keeps the first rinsed rose panel draped over the highest dowel',
    scene:
      'Neither mentions how easily commercial printers dropped the pink stripe later. In this attic room, Cochineal and Rosewater always hang it first.',
  },
  {
    id: 'hrv-verdigris-woad',
    deckType: 'harvey',
    cards: ['hrv-cups-kn', 'hrv-cups-k'],
    category: 'debt',
    title: 'Copper Mordant, Morning Air',
    fromLabel: 'Tests muted turquoise swatches against shifting San Francisco fog',
    toLabel: 'Shares aged woad liquor so turquoise never turns harsh or chalky',
    scene:
      'Verdigris owes his calmest turquoise to one ladle borrowed from Woad’s reduction vat—repaid every month with clean copper-mordanted linen scraps.',
  },
  {
    id: 'hrv-indigo-logwood',
    deckType: 'harvey',
    cards: ['hrv-swords-q', 'hrv-swords-k'],
    category: 'rival',
    title: 'Seven Dips & Heartwood Plum',
    fromLabel: 'Dips midnight cloth seven slow times to anchor the slate ground',
    toLabel: 'Simmers dark logwood chips into solemn dusty plum for the outer band',
    scene:
      'Indigo holds that deep navy grounds the starburst; Logwood counters that dusty plum gives the eight-stripe spectrum its quiet dusk weight.',
  },
  {
    id: 'hrv-shears-shuttle',
    deckType: 'harvey',
    cards: ['hrv-swords-p', 'hrv-swords-kn'],
    category: 'instrument',
    title: 'Chalk Allowance & Floor Loom',
    fromLabel: 'Marks crisp quarter-inch seams across slubbed linen before cutting',
    toLabel: 'Drives the hardwood shuttle straight across wide warp-and-weft cloth',
    scene:
      'Shuttle weaves slubbed charcoal cloth with honest warp grain; Shears lays down tailor’s chalk so every mitered diamond cuts clean without fraying.',
  },
  {
    id: 'hrv-shears-indigo',
    deckType: 'harvey',
    cards: ['hrv-swords-p', 'hrv-swords-q'],
    category: 'vow',
    title: 'Clean Miter, Deep Slate',
    fromLabel: 'Trims diagonal silk points before a single brass pin slips loose',
    toLabel: 'Steeps the backing linen seven times until every seam rests quiet',
    scene:
      'Indigo’s dark cloth shows every crooked cut under lamp light; Shears hones her iron blades twice a week so each mitered seam sits flat as slate.',
  },
  {
    id: 'hrv-shuttle-logwood',
    deckType: 'harvey',
    cards: ['hrv-swords-kn', 'hrv-swords-k'],
    category: 'debt',
    title: 'Heartwood Warp',
    fromLabel: 'Weaves wide backing lengths steady enough to carry eight silk bands',
    toLabel: 'Supplies dark logwood-dyed selvedge threads for the chevron edge',
    scene:
      'Shuttle snapped two plum warp threads before the June march; Logwood stayed up simmering heartwood skeins so the loom never missed a single morning throw.',
  },
  {
    id: 'hrv-flax-loomwright',
    deckType: 'harvey',
    cards: ['hrv-pentacles-q', 'hrv-pentacles-k'],
    category: 'vow',
    title: 'Cotton-Rag Margin & Maple Frame',
    fromLabel: 'Weaves warm unbleached borders that frame the starburst cleanly',
    toLabel: 'Squares mortised maple quilting frames at the top of the workroom',
    scene:
      'Flax lays unbleached cotton-rag binding along the outer edge while Loomwright checks the maple frame corners so the whole quilt hangs square without sag.',
  },
  {
    id: 'hrv-thimble-bobbins',
    deckType: 'harvey',
    cards: ['hrv-pentacles-p', 'hrv-pentacles-kn'],
    category: 'instrument',
    title: 'Beeswaxed Thread & Eyelets',
    fromLabel: 'Runs steady hand-quilted stitches through batting and brass eyelets',
    toLabel: 'Winds beeswaxed linen onto turned wooden spools for every chair',
    scene:
      'Around the quilting frame, Thimble never has to pause mid-diamond—Bobbins sets a fresh waxed spool beside his elbow before the last needle draws short.',
  },
  {
    id: 'hrv-thimble-flax',
    deckType: 'harvey',
    cards: ['hrv-pentacles-p', 'hrv-pentacles-q'],
    category: 'unspoken',
    title: 'Chevron Binding at Dusk',
    fromLabel: 'Anchors tiny corner sprigs and diamond-knot eyelets by hand',
    toLabel: 'Folds warm unbleached cotton-rag strips cleanly around the edge',
    scene:
      'When evening fog presses against the attic glass, Thimble and Flax finish the chevron border in silence, turning eight separate stripes into one heirloom.',
  },
  {
    id: 'hrv-bobbins-loomwright',
    deckType: 'harvey',
    cards: ['hrv-pentacles-kn', 'hrv-pentacles-k'],
    category: 'debt',
    title: 'Turned Spools & Maple Mortise',
    fromLabel: 'Keeps every spool wound tight with unknotted waxed linen thread',
    toLabel: 'Turns fresh hardwood bobbins from scrap left off the maple frame',
    scene:
      'Every wooden spool in Bobbins’s apron pocket was turned from Loomwright’s maple offcuts—repaid whenever a frame peg loosens and needs tight linen lashing.',
  },
  {
    id: 'hrv-weld-woad',
    deckType: 'harvey',
    cards: ['hrv-wands-k', 'hrv-cups-k'],
    category: 'rival',
    title: 'Gold Vat, Blue Vat',
    fromLabel: 'Steeps sunlit autumn blossoms in heavy simmering brass cauldrons',
    toLabel: 'Turns cool blue reduction baths quietly with a long ash paddle',
    scene:
      'Weld wants the workroom bright with golden ochre; Woad wants cool blue calm—until they dip one cloth in both kettles and pull out sage-emerald green.',
  },
  {
    id: 'hrv-marigold-rosewater',
    deckType: 'harvey',
    cards: ['hrv-wands-q', 'hrv-cups-q'],
    category: 'unspoken',
    title: 'Pressed Warmth, Cool Rinse',
    fromLabel: 'Creases burnt-marigold silk triangles under a heavy flatiron',
    toLabel: 'Hangs newly rinsed rose panels along cedar dowels by the stair',
    scene:
      'Marigold’s warm iron and Rosewater’s cool rinse tub sit across the same narrow landing, filling the stairwell with steam, cedar, and damp silk.',
  },
  {
    id: 'hrv-indigo-flax',
    deckType: 'harvey',
    cards: ['hrv-swords-q', 'hrv-pentacles-q'],
    category: 'rival',
    title: 'Dark Linen, Unbleached Rag',
    fromLabel: 'Dyes deep charcoal-slate cloth to make the silk starburst glow',
    toLabel: 'Leaves outer cotton-rag borders unbleached so the weave speaks bare',
    scene:
      'Indigo believes every thread deserves the dye vat; Flax refuses to tint the outer cotton margin, proving raw linen frames dark cloth cleaner than paint.',
  },
  {
    id: 'hrv-logwood-loomwright',
    deckType: 'harvey',
    cards: ['hrv-swords-k', 'hrv-pentacles-k'],
    category: 'debt',
    title: 'Stained Maple Corner',
    fromLabel: 'Simmers dark plum logwood in stoneware crocks near the stair',
    toLabel: 'Keeps the guild’s mortised maple worktable level for every hand',
    scene:
      'Logwood spilled one ladle of plum dye onto Loomwright’s new maple corner; Loomwright left the stain unsanded as the guild’s quiet founding mark.',
  },
  {
    id: 'hrv-pattern-shears',
    deckType: 'harvey',
    cards: ['hrv-major-2', 'hrv-swords-p'],
    category: 'instrument',
    title: 'Brown-Paper Diamonds',
    fromLabel: 'Pins symmetrical diamond templates strictly along the cloth grain',
    toLabel: 'Cuts mitered silk strips to match every chalked quarter-inch mark',
    scene:
      'The Pattern Drawer lays brown paper over slubbed linen and steps back; Shears follows those pinned angles so opposite halves meet without a hair of twist.',
  },
  {
    id: 'hrv-vats-cochineal',
    deckType: 'harvey',
    cards: ['hrv-major-14', 'hrv-cups-p'],
    category: 'vow',
    title: 'Eight Stoneware Crocks',
    fromLabel: 'Cools madder, marigold, woad, and logwood side by side in clay',
    toLabel: 'Opens the eight-stripe row with hand-ground rose-pink cochineal',
    scene:
      'Before a single drop leaves the Eight-Vat Blend, Cochineal lays her rose swatch at the head of the bench so every remaining hue tunes to natural dye.',
  },
  {
    id: 'hrv-morning-saffron',
    deckType: 'harvey',
    cards: ['hrv-major-19', 'hrv-wands-kn'],
    category: 'rival',
    title: 'Fog Off the Bay',
    fromLabel: 'Lifts salt sunlight across hanging banners above the street',
    toLabel: 'Races folded silk bolts uphill before bay wind turns damp again',
    scene:
      'The Castro Morning gives bright sun for half an hour before bay fog rolls back over Twin Peaks—just enough time for Saffron to hang the banners dry.',
  },
  {
    id: 'hrv-heirloom-thimble',
    deckType: 'harvey',
    cards: ['hrv-major-21', 'hrv-pentacles-p'],
    category: 'unspoken',
    title: 'Built to Outlast a Century',
    fromLabel: 'Folds away finished in chevron binding and fine quilted diamonds',
    toLabel: 'Ties off the final beeswaxed knot hidden inside the cotton margin',
    scene:
      'No signature sits on the Bound Heirloom; only Thimble knows which corner eyelet hides the knot holding all eight stripes together for the next hundred years.',
  },

  // ── Quiet Hours (Vesperine) · Lumenfruit & Vine, Standard 52 ────────────
  {
    id: 'qhr-vesper-ink',
    deckType: 'quiet-hours',
    cards: ['qhr-spades-q', 'qhr-spades-k'],
    category: 'vow',
    title: 'Slate Tea & Midnight Nib',
    fromLabel: 'Listens beside the indigo window as garden stones yield their warmth',
    toLabel: 'Records what the silent conservatory reveals once guests have gone',
    scene:
      'Lady Vesper sets two cups of cool slate tea by the inkhorn; only after the front latch clicks shut does the Warden dip his nib into midnight indigo.',
  },
  {
    id: 'qhr-snuffer-vesper',
    deckType: 'quiet-hours',
    cards: ['qhr-spades-j', 'qhr-spades-q'],
    category: 'instrument',
    title: 'Felt Slippers at Eleven',
    fromLabel: 'Trims parlor candles down to steady beads before midnight fog rises',
    toLabel: 'Reads the darkened glass once stray reflections leave the windowpane',
    scene:
      'Wick-Snuffer glides down the corridor in felt slippers dimming every sconce until Lady Vesper’s indigo window holds only starlight and garden vines.',
  },
  {
    id: 'qhr-ember-trellis',
    deckType: 'quiet-hours',
    cards: ['qhr-hearts-j', 'qhr-hearts-q'],
    category: 'vow',
    title: 'Pierced Brass & Brick Flue',
    fromLabel: 'Carries peach-amber coals to keep conservatory pipes warm till dawn',
    toLabel: 'Trains fragrant night blossoms along the warm brick chimney breast',
    scene:
      'Whenever frost settles against the glasshouse roof, Ember-Carrier feeds the lower grate so Hearth-Trellis’s amber buds open sweet instead of nipping shut.',
  },
  {
    id: 'qhr-trellis-lumenfruit',
    deckType: 'quiet-hours',
    cards: ['qhr-hearts-q', 'qhr-hearts-k'],
    category: 'unspoken',
    title: 'Glow Without a Match',
    fromLabel: 'Steadies curling chimney vines where winter drafts enter the study',
    toLabel: 'Hangs heavy in orchard gold, lighting late pages without sulfur smoke',
    scene:
      'No matchbox sits beside the reading chair anymore. Hearth-Trellis holds the bough steady so the Lumenfruit drops soft amber straight onto open linen.',
  },
  {
    id: 'qhr-pruner-hydrangea',
    deckType: 'quiet-hours',
    cards: ['qhr-clubs-j', 'qhr-clubs-q'],
    category: 'rival',
    title: 'Clove Shears & Iron Filings',
    fromLabel: 'Trims unruly gilt tendrils clear of latches before morning dew sets',
    toLabel: 'Turns cool slate-blue hydrangea clusters deeper indigo with iron',
    scene:
      'Tendril-Pruner wants neat doorway clearance; Mistress of Hydrangea lets heavy midnight clusters spill over the step until guests duck beneath blue petals.',
  },
  {
    id: 'qhr-hydrangea-espalier',
    deckType: 'quiet-hours',
    cards: ['qhr-clubs-q', 'qhr-clubs-k'],
    category: 'vow',
    title: 'Sixty Winters Along Brick',
    fromLabel: 'Measures iron-rich rainwater beside the mossy conservatory border',
    toLabel: 'Holds sixty years of pruned rings flat against the warm garden wall',
    scene:
      'Old Espalier shelters the hydrangea roots from sharp north sleet; Mistress of Hydrangea repays him with cool iron-sweet water after every summer storm.',
  },
  {
    id: 'qhr-dew-starglass',
    deckType: 'quiet-hours',
    cards: ['qhr-diamonds-j', 'qhr-diamonds-q'],
    category: 'instrument',
    title: 'Saucer & Skylight Dome',
    fromLabel: 'Sets thin glass saucers beneath white blossoms before dawn arrives',
    toLabel: 'Wipes mist off the skylight dome so pinprick stars read clear below',
    scene:
      'Star-Glass clears condensation from the dome with a folded cloth, while Dew-Catcher gathers the clean runoff below to rinse small white conservatory blooms.',
  },
  {
    id: 'qhr-starglass-botanist',
    deckType: 'quiet-hours',
    cards: ['qhr-diamonds-q', 'qhr-diamonds-k'],
    category: 'vow',
    title: 'Pressed Under Starlight',
    fromLabel: 'Keeps the overhead glass clear of fog through the stillness of two',
    toLabel: 'Presses night-opening petals between dark cotton pages before sunrise',
    scene:
      'The Night Botanist knows to open his cotton press the minute Star-Glass clears the zenith pane—those pale blooms hold open only while Orion crosses.',
  },
  {
    id: 'qhr-snuffer-ember',
    deckType: 'quiet-hours',
    cards: ['qhr-spades-j', 'qhr-hearts-j'],
    category: 'rival',
    title: 'Snuffed Wick, Live Coal',
    fromLabel: 'Quiets every bright parlor flame as soon as the mantel strikes eleven',
    toLabel: 'Keeps one hidden brass dish of amber coals glowing under the shelf',
    scene:
      'Wick-Snuffer insists midnight belongs to cool indigo shadow; Ember-Carrier slips warm coals past his elbow so the conservatory pipes never freeze silent.',
  },
  {
    id: 'qhr-ink-botanist',
    deckType: 'quiet-hours',
    cards: ['qhr-spades-k', 'qhr-diamonds-k'],
    category: 'debt',
    title: 'Indigo Ledger, Dark Cotton',
    fromLabel: 'Indexes the quiet house notes in deep indigo ink after closing',
    toLabel: 'Supplies pressed nocturnal blooms to mark each seasonal chapter',
    scene:
      'Warden of Ink lent his dry cedar cabinet to save the Night Botanist’s damp specimens; every new moon brings one pressed white blossom back as rent.',
  },
  {
    id: 'qhr-lumenfruit-espalier',
    deckType: 'quiet-hours',
    cards: ['qhr-hearts-k', 'qhr-clubs-k'],
    category: 'debt',
    title: 'Knotted Bough & Amber Fruit',
    fromLabel: 'Draws sweet late light from sap lifted through sixty-year brick roots',
    toLabel: 'Carries every heavy gilt branch steady along the weathered garden wall',
    scene:
      'The Lumenfruit owes its steady glow to Old Espalier’s knotted bark; come autumn it drops two amber buds right into the warm brick bed at his feet.',
  },
  {
    id: 'qhr-pruner-dew',
    deckType: 'quiet-hours',
    cards: ['qhr-clubs-j', 'qhr-diamonds-j'],
    category: 'unspoken',
    title: 'Clove Oil & Thin Glass',
    fromLabel: 'Snips stray shoots silently before sunrise tightens the garden latch',
    toLabel: 'Steadies glass dew-saucers where fresh cut stems drip clear sap',
    scene:
      'Without a word between them, Tendril-Pruner trims the highest vine just above Dew-Catcher’s saucer so not a single clear drop falls wasted on stone.',
  },
  {
    id: 'qhr-vesper-hydrangea',
    deckType: 'quiet-hours',
    cards: ['qhr-spades-q', 'qhr-clubs-q'],
    category: 'unspoken',
    title: 'Blue Petals Against Slate',
    fromLabel: 'Watches midnight dusk settle over cool garden stone from her chair',
    toLabel: 'Sets one cut indigo hydrangea head in water beside the window latch',
    scene:
      'Mistress of Hydrangea knows which evenings keep Lady Vesper awake past two—those nights a fresh blue cluster waits quietly beside her slate teacup.',
  },
  {
    id: 'qhr-lumenfruit-botanist',
    deckType: 'quiet-hours',
    cards: ['qhr-hearts-k', 'qhr-diamonds-k'],
    category: 'rival',
    title: 'Living Glow, Pressed Folio',
    fromLabel: 'Shines warm across the night table only while left uncut on the vine',
    toLabel: 'Longs to catalog one glowing petal inside dark cotton rag sheets',
    scene:
      'The Night Botanist has indexed every petal in the glasshouse save the Lumenfruit, whose soft orchard light dims the instant steel shears draw near.',
  },
  {
    id: 'qhr-amber-hearth',
    deckType: 'quiet-hours',
    cards: ['qhr-hearts-a', 'qhr-hearts-q'],
    category: 'instrument',
    title: 'Lumenfruit on Gilt Leaves',
    fromLabel: 'Warms the midnight slate table without harsh glare or tallow smoke',
    toLabel: 'Weaves curling hearth vines cleanly around the glowing amber bud',
    scene:
      'Hearth-Trellis shapes her chimney boughs into a natural sconce around the amber bud so its gentle light reaches every corner of the quiet parlor.',
  },
  {
    id: 'qhr-spade-warden',
    deckType: 'quiet-hours',
    cards: ['qhr-spades-a', 'qhr-spades-k'],
    category: 'debt',
    title: 'Stillness Past Eleven',
    fromLabel: 'Holds the midnight corridor quiet beneath pinprick conservatory stars',
    toLabel: 'Fills fresh pages only when the house settles completely still',
    scene:
      'Every line in the Warden’s indigo ledger is borrowed from the hour past eleven—paid back by closing the book cleanly before the first bird calls.',
  },

  // ── Wilder · Wild Motherhood · Fauna & Bramble, Standard 52 ─────────────
  {
    id: 'wld-vixen-stag',
    deckType: 'wilder',
    cards: ['wld-spades-q', 'wld-spades-k'],
    category: 'vow',
    title: 'Oak Root Den & Mossy Antlers',
    fromLabel: 'Tests every meadow breeze before letting her kits leave the oak root',
    toLabel: 'Stands guard along deep thicket paths where winter wind loses bite',
    scene:
      'When hounds bay beyond the stone wall, the Old Oak Stag draws their scent uphill while the Vixen tucks her kits deep beneath the tangled oak roots.',
  },
  {
    id: 'wld-jay-stag',
    deckType: 'wilder',
    cards: ['wld-spades-j', 'wld-spades-k'],
    category: 'debt',
    title: 'Forgotten Acorns',
    fromLabel: 'Burrows bright acorns into leaf-litter and forgets half by spring',
    toLabel: 'Walks beneath young oaks sprung from decades of careless jay caches',
    scene:
      'Acorn-Jay chatters loudly whenever the Old Oak Stag rubs bark off a sapling—claiming rent on every young oak his scatterbrained caches planted.',
  },
  {
    id: 'wld-wren-thrush',
    deckType: 'wilder',
    cards: ['wld-hearts-j', 'wld-hearts-q'],
    category: 'vow',
    title: 'Domed Moss & Clay Cup',
    fromLabel: 'Weaves horsehair pockets deep in thorns and calls loud at dawn',
    toLabel: 'Sits stone-still in her clay-lined cup while shadows cross the briar',
    scene:
      'Wren of the Hedge scolds stray magpies away from the outer thorns so Mother Thrush never has to stir from her warm speckled clutch inside the rosebush.',
  },
  {
    id: 'wld-thrush-robin',
    deckType: 'wilder',
    cards: ['wld-hearts-q', 'wld-hearts-k'],
    category: 'instrument',
    title: 'Briar Song at First Light',
    fromLabel: 'Watches the clearing rim quietly from beneath wild pink briar roses',
    toLabel: 'Marks the warm nesting hedge boundary from the highest hawthorn twig',
    scene:
      'Robin of the Briar opens dawn with one clear boundary note from the hawthorn crest; Mother Thrush answers softly from the lower rose tangle when the coast is clear.',
  },
  {
    id: 'wld-vole-badger',
    deckType: 'wilder',
    cards: ['wld-clubs-j', 'wld-clubs-k'],
    category: 'instrument',
    title: 'Stepping-Stones & Brook-Weir',
    fromLabel: 'Keeps dry grass pantries tunneled right beside smooth brook bends',
    toLabel: 'Clears autumn twigs from the stone weir under quiet moonlight',
    scene:
      'Because Badger clears jam-wood from the stone weir every moonlit night, Brook-Vole’s bank tunnels stay high and dry through heavy October downpours.',
  },
  {
    id: 'wld-doe-badger',
    deckType: 'wilder',
    cards: ['wld-clubs-q', 'wld-clubs-k'],
    category: 'vow',
    title: 'Shallow Crossing in Bracken',
    fromLabel: 'Guides her spotted fawn through high ferns toward cold shallow water',
    toLabel: 'Maintains firm mossy banks where clear brook pools never undercut',
    scene:
      'Doe of the Fern drinks only where Badger’s stone weir slows the brook into a clear shallow pool safe for young hooves amid damp bracken.',
  },
  {
    id: 'wld-hare-weaver',
    deckType: 'wilder',
    cards: ['wld-diamonds-j', 'wld-diamonds-q'],
    category: 'unspoken',
    title: 'Drooping Blackberry Canes',
    fromLabel: 'Couches flat beneath thorny berry canes while meadow hawks wheel',
    toLabel: 'Leaves the lowest thorny arches untouched when filling her rush basket',
    scene:
      'Blackberry Weaver sees Bramble-Hare’s dark eye beneath the lower canes every August—and quietly steps around that thorny arch without rustling a leaf.',
  },
  {
    id: 'wld-weaver-owl',
    deckType: 'wilder',
    cards: ['wld-diamonds-q', 'wld-diamonds-k'],
    category: 'vow',
    title: 'High Boughs for Winter',
    fromLabel: 'Leaves the tallest rosehips and berries intact for cold months ahead',
    toLabel: 'Drifts silent over dusk meadow grass on fringed pale wings',
    scene:
      'Blackberry Weaver empties her rush basket before twilight falls, yielding the quiet meadow back to the Barn Owl whose soft wings claim the night watch.',
  },
  {
    id: 'wld-jay-wren',
    deckType: 'wilder',
    cards: ['wld-spades-j', 'wld-hearts-j'],
    category: 'rival',
    title: 'Loudest Voice in the Hedge',
    fromLabel: 'Rattles warnings across oak crowns whenever footsteps enter the wood',
    toLabel: 'Matches him note for note from a tiny moss pocket in the briars',
    scene:
      'Acorn-Jay thinks he owns the forest alarm bell, yet tiny Wren of the Hedge out-sings him every morning before the mist leaves the blackberry leaves.',
  },
  {
    id: 'wld-vixen-hare',
    deckType: 'wilder',
    cards: ['wld-spades-q', 'wld-diamonds-j'],
    category: 'rival',
    title: 'Oak Den, Bramble Couch',
    fromLabel: 'Reads faint meadow breezes to feed hungry kits beneath ancient roots',
    toLabel: 'Stays motionless under drooping thorns until every fox track passes',
    scene:
      'Vixen of the Hollow knows every trail around the clearing; Bramble-Hare survives by picking the one blackberry arch too low and thorny for a fox’s shoulders.',
  },
  {
    id: 'wld-robin-vole',
    deckType: 'wilder',
    cards: ['wld-hearts-k', 'wld-clubs-j'],
    category: 'unspoken',
    title: 'Hawthorn & Mossy Stone',
    fromLabel: 'Watches morning dew lift from his sunny perch above the hedge',
    toLabel: 'Slips cleanly between wet stepping-stones carrying sweet grass stems',
    scene:
      'Robin never drops his bright warning song for Brook-Vole—both share the same sunny morning bend before heavier feet stir the meadow.',
  },
  {
    id: 'wld-doe-weaver',
    deckType: 'wilder',
    cards: ['wld-clubs-q', 'wld-diamonds-q'],
    category: 'debt',
    title: 'Rosehips & Bracken Shade',
    fromLabel: 'Steps gently past rush-basket paths to keep hidden fawns safe',
    toLabel: 'Drops sweet fallen windfall apples beside the fern glade in autumn',
    scene:
      'Blackberry Weaver once untangled a fawn’s hoof from old fence wire by the brook; every autumn Doe of the Fern brings her young past the basket path in thanks.',
  },
  {
    id: 'wld-stag-owl',
    deckType: 'wilder',
    cards: ['wld-spades-k', 'wld-diamonds-k'],
    category: 'unspoken',
    title: 'Antler Crown, Fringed Wing',
    fromLabel: 'Browses deep thicket shade until stars clear the ancient oak boughs',
    toLabel: 'Glides silently past mossy antlers checking every hedgerow shadow',
    scene:
      'Neither disturbs the other’s watch: the Old Oak Stag holds the deep wood by twilight while the Barn Owl reads the open meadow grass till dawn.',
  },
  {
    id: 'wld-vole-owl',
    deckType: 'wilder',
    cards: ['wld-clubs-j', 'wld-diamonds-k'],
    category: 'rival',
    title: 'Brook Bend at Dusk',
    fromLabel: 'Dashes between stone ledges before moonlight hits the open grass',
    toLabel: 'Hears the faintest splash beside the weir without stirring the air',
    scene:
      'Brook-Vole measures sunset to the minute, vanishing under mossy slate the instant the Barn Owl’s pale silhouette leaves the oak hollow.',
  },
  {
    id: 'wld-briar-thrush',
    deckType: 'wilder',
    cards: ['wld-hearts-a', 'wld-hearts-q'],
    category: 'instrument',
    title: 'Roses Around the Clay Cup',
    fromLabel: 'Curls thorny wild roses tight over a sheltered mossy nest',
    toLabel: 'Lines the quiet hollow with fine dry grass clear of spring rain',
    scene:
      'Wild briar thorns turn every careless beak away from the rose heart, giving Mother Thrush dry shelter through the coldest April squall.',
  },
  {
    id: 'wld-oak-vixen',
    deckType: 'wilder',
    cards: ['wld-spades-a', 'wld-spades-q'],
    category: 'debt',
    title: 'Ancient Root Shelter',
    fromLabel: 'Spreads deep oak roots and heavy acorns along the quiet meadow rim',
    toLabel: 'Raises her spring litter inside the dry hollow beneath its trunk',
    scene:
      'The Vixen owes three dry winters to the ancient oak crown, repaying its roots by keeping digging badgers and stray dogs well clear of its mossy base.',
  },

  // ── Grimm · Raven & Briar, Standard 52 ──────────────────────────────────
  {
    id: 'grm-lockplate-mire',
    deckType: 'grimm',
    cards: ['grm-spades-q', 'grm-spades-k'],
    category: 'vow',
    title: 'Cold Tumblers & Bog Iron',
    fromLabel: 'Files fresh iron tumblers by candlelight so secrets stay bolted fast',
    toLabel: 'Quenches dark nails and clasps in peat-stained bog water at dusk',
    scene:
      'The Blacksmith draws dark iron from peat bog water and hands it straight to the Mistress of the Lockplate, whose narrow file cuts tumblers no skeleton key fools.',
  },
  {
    id: 'grm-thorn-lockplate',
    deckType: 'grimm',
    cards: ['grm-spades-j', 'grm-spades-q'],
    category: 'debt',
    title: 'Scarred Gloves & Inward Bolt',
    fromLabel: 'Hacks narrow winter paths through blackthorn that closes by dawn',
    toLabel: 'Keeps the lone iron garden door unlocked until his lantern returns',
    scene:
      'The Thorn-Cutter clears the manor’s encroaching hedge before every frost, earning the Mistress’s quiet promise that the inward bolt stays lifted till dawn.',
  },
  {
    id: 'grm-tallow-spindle',
    deckType: 'grimm',
    cards: ['grm-hearts-j', 'grm-hearts-q'],
    category: 'instrument',
    title: 'Mutton Tallow & Bone Needle',
    fromLabel: 'Dips braided linen wicks until winter tapers burn steady and bright',
    toLabel: 'Spins fine flax beside oxblood roses with a bone needle in her hem',
    scene:
      'Spindle-Wife supplies the braided flax wicks; the Tallow Dipper returns half his winter tapers so her wheel never stops turning when spruce fog thickens.',
  },
  {
    id: 'grm-spindle-huntsman',
    deckType: 'grimm',
    cards: ['grm-hearts-q', 'grm-hearts-k'],
    category: 'unspoken',
    title: 'Oxblood Rose at the Sill',
    fromLabel: 'Leaves one bone-sewn linen ribbon knotted to the window rosebush',
    toLabel: 'Checks fresh snow tracks past the glade without knocking on glass',
    scene:
      'Neither calls across the threshold after dark. One red ribbon tied to the thorn tells the Huntsman the hearth is safe and the wolf tracks passed east.',
  },
  {
    id: 'grm-ash-rootwitch',
    deckType: 'grimm',
    cards: ['grm-clubs-j', 'grm-clubs-q'],
    category: 'instrument',
    title: 'Oak Galls & Cold Embers',
    fromLabel: 'Sifts hearth ash for dropped iron pins and chimney-draft whispers',
    toLabel: 'Brews unfading iron-gall ink from bitter spruce roots and curled galls',
    scene:
      'The Ash-Boy trades bent hearth iron and dried chimney soot to the Root-Witch, whose black iron-gall ink dries permanent across every woodcut leaf.',
  },
  {
    id: 'grm-rootwitch-raven',
    deckType: 'grimm',
    cards: ['grm-clubs-q', 'grm-clubs-k'],
    category: 'vow',
    title: 'Dark Eaves & Lightning Spruce',
    fromLabel: 'Hangs bitter roots and oak galls beneath mossy Black Forest eaves',
    toLabel: 'Drops silver thimbles from his split spruce onto honest travelers',
    scene:
      'Raven of the Ridge brings oak galls from unreachable canopy crowns to the Root-Witch’s sill, taking a crust of rye and a fair warning before winter gales.',
  },
  {
    id: 'grm-glass-well',
    deckType: 'grimm',
    cards: ['grm-diamonds-j', 'grm-diamonds-q'],
    category: 'unspoken',
    title: 'Potash Pane & Mossy Bucket',
    fromLabel: 'Polishes dark forest glass over wet sand for moth-proof lantern panes',
    toLabel: 'Lowers her brass bucket for whatever glints beneath cold well water',
    scene:
      'When the Watcher pulls a cracked glass lens from the mossy well, she sets it on the Glass-Grinder’s sill—waiting three nights for clear potash glass in return.',
  },
  {
    id: 'grm-well-folio',
    deckType: 'grimm',
    cards: ['grm-diamonds-q', 'grm-diamonds-k'],
    category: 'vow',
    title: 'Dry Truths & Iron Clasps',
    fromLabel: 'Trades stark forest truths for tokens dropped down the stone well',
    toLabel: 'Locks every blackthorn bargain inside woodcut leaves and iron corners',
    scene:
      'Whatever bargain surfaces in the Watcher’s brass bucket gets entered before dawn inside the Keeper’s iron-clasped folio—witnessed once and never erased.',
  },
  {
    id: 'grm-thorn-huntsman',
    deckType: 'grimm',
    cards: ['grm-spades-j', 'grm-hearts-k'],
    category: 'rival',
    title: 'Cleared Path, Snow Track',
    fromLabel: 'Cuts straight through tangled brambles with scarred leather gloves',
    toLabel: 'Reads undisturbed rime and snow prints along the spruce clearing',
    scene:
      'The Huntsman grumbles that the Thorn-Cutter’s hatchet ruins every wolf track in the glade; the Thorn-Cutter replies that no wolf ever paid to keep a gate open.',
  },
  {
    id: 'grm-mire-folio',
    deckType: 'grimm',
    cards: ['grm-spades-k', 'grm-diamonds-k'],
    category: 'debt',
    title: 'Bog-Quenched Corner Clasps',
    fromLabel: 'Forges heavy iron book-corners meant to outlast oak coffers and bone',
    toLabel: 'Guards manuscript records whose bindings must never warp or unlock',
    scene:
      'The Keeper of the Folio owes his iron clasps to the Blacksmith of the Mire—repaid by keeping the blacksmith’s own forgotten name struck out of the index.',
  },
  {
    id: 'grm-tallow-glass',
    deckType: 'grimm',
    cards: ['grm-hearts-j', 'grm-diamonds-j'],
    category: 'instrument',
    title: 'Taper Inside Potash Glass',
    fromLabel: 'Measures long winter nights by clean mutton-tallow candles',
    toLabel: 'Sets forest-green glass panes that keep moths off the fragile flame',
    scene:
      'Without potash glass, spruce drafts kill the cleanest taper; Tallow Dipper and Glass-Grinder test every new lantern together on the windy stone threshold.',
  },
  {
    id: 'grm-ash-raven',
    deckType: 'grimm',
    cards: ['grm-clubs-j', 'grm-clubs-k'],
    category: 'debt',
    title: 'Iron Pins for Silver Thimbles',
    fromLabel: 'Collects dropped hearth pins and quiet manor secrets from cold ash',
    toLabel: 'Trades bright silver thimbles and bone buttons from his spruce perch',
    scene:
      'Ash-Boy leaves bent brass pins on the garden wall whenever the manor plans a hunt; Raven of the Ridge repays him with one bright thimble dropped down the flue.',
  },
  {
    id: 'grm-huntsman-raven',
    deckType: 'grimm',
    cards: ['grm-hearts-k', 'grm-clubs-k'],
    category: 'rival',
    title: 'Horn Knife & Split Spruce',
    fromLabel: 'Follows winter tracks silently through heavy snow-bent timber',
    toLabel: 'Croaks from the lightning-split crown whenever a coat nears a snare',
    scene:
      'The Huntsman could fill his bag twice over if Raven of the Ridge did not drop pinecones straight onto every deer trail before first light.',
  },
  {
    id: 'grm-rootwitch-folio',
    deckType: 'grimm',
    cards: ['grm-clubs-q', 'grm-diamonds-k'],
    category: 'vow',
    title: 'Ink That Never Fades',
    fromLabel: 'Steeps bitter roots and oak galls into permanent black writing ink',
    toLabel: 'Records blackthorn pacts across vellum sheets bound in dark iron',
    scene:
      'Keeper of the Folio refuses merchant ink from the valley towns; only the Root-Witch’s dark oak-gall brew holds legible through a century of forest damp.',
  },
  {
    id: 'grm-key-lockplate',
    deckType: 'grimm',
    cards: ['grm-diamonds-a', 'grm-spades-q'],
    category: 'rival',
    title: 'Skeleton Key, Filed Tumbler',
    fromLabel: 'Rests in dark iron across smoked glass beneath thin crescent glyphs',
    toLabel: 'Files fresh notches into cold lockplates to keep wandering keys out',
    scene:
      'Every time the skeleton key turns an old manor door, the Mistress of the Lockplate files one fresh ward by candlelight so the next night stays barred.',
  },
  {
    id: 'grm-rose-spindle',
    deckType: 'grimm',
    cards: ['grm-hearts-a', 'grm-hearts-q'],
    category: 'unspoken',
    title: 'Moths Around the Oxblood Rose',
    fromLabel: 'Draws silent death’s-head moths from wet spruce beside dripping wax',
    toLabel: 'Turns her flax wheel steadily without glancing toward the dark sill',
    scene:
      'When death’s-head moths gather on the oxblood petals outside, Spindle-Wife simply threads her bone needle tighter and spins straight through until dawn.',
  },

  // ── Sweetgrass · Braid & Basket (Tarot 78 · Complete 16-Court Web) ───────
  {
    id: 'swg-mound-sower',
    deckType: 'sweetgrass',
    cards: ['swg-wands-p', 'swg-major-14'],
    category: 'vow',
    title: 'Seed to the Three-Part Hill',
    fromLabel: 'Tests speckled heirloom beans before setting four per ridge',
    toLabel: 'Holds corn, vine, and broad squash leaf in shared warmth',
    scene:
      'Before April rain softens the clearing, the Seed-Sower presses flint corn and climbing beans into warm loam so every earthen mound carries three voices.',
  },
  {
    id: 'swg-seed-drawer',
    deckType: 'sweetgrass',
    cards: ['swg-wands-p', 'swg-pentacles-k'],
    category: 'vow',
    title: 'Labeled Cotton Jars',
    fromLabel: 'Returns a quarter of each autumn yield to the cedar archive',
    toLabel: 'Dates every seed jar by watershed, frost date, and family hand',
    scene:
      'Every October the Seed-Sower lays dried ears across the cedar bench, and the Archive Elder seals cotton jars so no harsh winter wipes out a lineage.',
  },
  {
    id: 'swg-ash-stand-mark',
    deckType: 'sweetgrass',
    cards: ['swg-wands-kn', 'swg-pentacles-p'],
    category: 'instrument',
    title: 'Timberline to Splint Log',
    fromLabel: 'Maps straight-grained black ash clear of wet blowdowns',
    toLabel: 'Strikes seasoned logs along annual rings for pale basket strips',
    scene:
      'The Ridge-Walker brings back compass notes from healthy wetland groves, and the Splint-Pounder selects one wind-felled trunk without touching standing young trees.',
  },
  {
    id: 'swg-burn-boundary',
    deckType: 'sweetgrass',
    cards: ['swg-wands-kn', 'swg-swords-k'],
    category: 'rival',
    title: 'Line of the Spring Burn',
    fromLabel: 'Flags dry oak saplings along the upper trail before ignition',
    toLabel: 'Clears matted thatch back to bare mineral soil along the meadow',
    scene:
      'Each April they pace the firebreak in canvas boots, debating whether low flame should stop at the gravel bend or push twenty yards further into brush.',
  },
  {
    id: 'swg-walnut-quill',
    deckType: 'sweetgrass',
    cards: ['swg-wands-q', 'swg-swords-q'],
    category: 'instrument',
    title: 'Goldenrod & Flattened Quill',
    fromLabel: 'Simmers flower heads and walnut hulls in enamel kettles till dusk',
    toLabel: 'Presses warm-dyed quills cleanly across dark wool cuffs',
    scene:
      'Steaming dye vats scent the porch while the Goldenrod Dyer lifts pale quills onto newspaper, letting the Quillwork Tailor sort calm ochre from walnut brown.',
  },
  {
    id: 'swg-ribbon-kettle',
    deckType: 'sweetgrass',
    cards: ['swg-wands-q', 'swg-pentacles-q'],
    category: 'vow',
    title: 'Meadow Hemlines',
    fromLabel: 'Matches yarn skeins to late-August goldenrod and sumac',
    toLabel: 'Presses crisp satin bands along heavy cotton skirt hems',
    scene:
      'Side by side at the community hall table, the Goldenrod Dyer and Ribbon-Skirt Maker test yardage against window light until every band answers the meadow.',
  },
  {
    id: 'swg-thaw-evaporator',
    deckType: 'sweetgrass',
    cards: ['swg-wands-k', 'swg-major-19'],
    category: 'vow',
    title: 'First Clear Sap Run',
    fromLabel: 'Sets spiles only in broad maples once cold nights soften',
    toLabel: 'Fills birchbark troughs beneath bare sunlit canopy boughs',
    scene:
      'When freeze-and-thaw mornings wake the sugarbush, the Sugarbush Warden tends pale woodsmoke all afternoon until forty buckets boil down to amber syrup.',
  },
  {
    id: 'swg-sap-vessels',
    deckType: 'sweetgrass',
    cards: ['swg-wands-k', 'swg-pentacles-kn'],
    category: 'debt',
    title: 'Watertight Rim Coils',
    fromLabel: 'Owes two tins of dark late-run syrup for twenty folded troughs',
    toLabel: 'Seals birchbark seams tight with warm spruce root and pitch',
    scene:
      'Before March mud breaks the ridge road, the Birchbark Sewer delivers fresh sap vessels and collects two warm maple tins as soon as the evaporator cools.',
  },
  {
    id: 'swg-june-trillium',
    deckType: 'sweetgrass',
    cards: ['swg-cups-p', 'swg-cups-q'],
    category: 'vow',
    title: 'South Bank & Shade Drift',
    fromLabel: 'Steps clear of white blossoms while filling birch trays with berries',
    toLabel: 'Marks tender bulb clusters in a waterproof notebook each May',
    scene:
      'Along the damp cedar slope, the Berry-Gatherer skirts every stake set by the Trillium Botanist so wild strawberries and white petals share the ridge unbruised.',
  },
  {
    id: 'swg-berry-trays',
    deckType: 'sweetgrass',
    cards: ['swg-cups-p', 'swg-pentacles-kn'],
    category: 'debt',
    title: 'Folded June Trays',
    fromLabel: 'Leaves the sweetest south-bank strawberries on his workshop bench',
    toLabel: 'Lashes lightweight harvest trays sized for a child’s crook of arm',
    scene:
      'Every June the Birchbark Sewer trims fresh spruce-root corners for lightweight trays, and the Berry-Gatherer pays him back before the morning dew dries.',
  },
  {
    id: 'swg-cedar-ribs',
    deckType: 'sweetgrass',
    cards: ['swg-cups-kn', 'swg-swords-kn'],
    category: 'instrument',
    title: 'Steamed Rib & Crooked Knife',
    fromLabel: 'Bends hot cedar thwarts inside a birch hull sealed with spruce gum',
    toLabel: 'Planes straight white-cedar shafts into balanced river paddles',
    scene:
      'Shavings curl ankle-deep across the boat-shed floor as the Cedar-Carver finishes a slender blade while the Canoe-Wright checks hull trim in quiet shallows.',
  },
  {
    id: 'swg-rice-channel',
    deckType: 'sweetgrass',
    cards: ['swg-cups-kn', 'swg-cups-k'],
    category: 'debt',
    title: 'Shallow Draft Over Wild Rice',
    fromLabel: 'Builds flat-bottom skiffs that glide over silt without cutting roots',
    toLabel: 'Calls backwater shoal depths before autumn harvest mornings',
    scene:
      'The Watershed Keeper owes his cleanest river surveys to the Canoe-Wright’s light cedar hulls, which cross wild-rice beds without bruising a single stalk.',
  },
  {
    id: 'swg-shade-vs-flame',
    deckType: 'sweetgrass',
    cards: ['swg-cups-q', 'swg-swords-k'],
    category: 'rival',
    title: 'Where the Oak Savanna Ends',
    fromLabel: 'Defends cool north-slope shade where white trillium blooms slow',
    toLabel: 'Argues dry meadow margins need spring fire to clear encroaching brush',
    scene:
      'Over a spread topographic map, the Trillium Botanist taps the moist ravine line while the Meadow Steward sketches wind drift, neither yielding half a chain.',
  },
  {
    id: 'swg-water-ledger',
    deckType: 'sweetgrass',
    cards: ['swg-cups-k', 'swg-major-2'],
    category: 'unspoken',
    title: 'Etched Flood Marks',
    fromLabel: 'Tests cold tributary water at dawn and checks last decade’s line',
    toLabel: 'Keeps fifty summers of shoal levels pressed in folded white bark',
    scene:
      'Before anyone else reaches the bridge, the Watershed Keeper opens the Birchbark Ledger and compares this morning’s gauge against his grandmother’s bone notches.',
  },
  {
    id: 'swg-half-stand',
    deckType: 'sweetgrass',
    cards: ['swg-swords-p', 'swg-major-0'],
    category: 'unspoken',
    title: 'Leave Half Standing',
    fromLabel: 'Clips bright grass blades above the crown and steps back quietly',
    toLabel: 'Holds the uncut eastern meadow intact beneath morning mist',
    scene:
      'No sign posts the rule along the clearing path; the Sweetgrass Harvester simply fills one small bundle and turns home while half the stand still bends in wind.',
  },
  {
    id: 'swg-july-meadow',
    deckType: 'sweetgrass',
    cards: ['swg-swords-p', 'swg-swords-k'],
    category: 'debt',
    title: 'July Blades After April Smoke',
    fromLabel: 'Braids the longest plait of the season for the steward’s kitchen peg',
    toLabel: 'Times spring meadow burns so sweetgrass crowns shoot thick by July',
    scene:
      'Good sweetgrass remembers clean soil: every summer the Harvester hangs her finest three-strand braid by the Meadow Steward’s door without waiting to be asked.',
  },
  {
    id: 'swg-hoop-and-splint',
    deckType: 'sweetgrass',
    cards: ['swg-swords-kn', 'swg-pentacles-p'],
    category: 'instrument',
    title: 'Rim Hoop & Pounded Ring',
    fromLabel: 'Carves smooth white-cedar rims notched to lock tightly under twine',
    toLabel: 'Draws thin black-ash strips straight down the log’s wet grain',
    scene:
      'A basket lives as long as its rim holds true; the Splint-Pounder coils wet ash strips while the Cedar-Carver shaves two matching hoops to bind them fast.',
  },
  {
    id: 'swg-stitch-vs-hem',
    deckType: 'sweetgrass',
    cards: ['swg-swords-q', 'swg-pentacles-q'],
    category: 'rival',
    title: 'Bone Marker & Pressing Iron',
    fromLabel: 'Insists tight quillwork bands outshine broad yards of satin',
    toLabel: 'Claims crisp pressed ribbons read clearer across a crowded hall',
    scene:
      'They trade dry banter over shared thread spools—quillwork cuff beside pressed cotton hem—yet neither finishes a feast garment without asking the other’s eye.',
  },
  {
    id: 'swg-ring-by-ring',
    deckType: 'sweetgrass',
    cards: ['swg-pentacles-p', 'swg-major-8'],
    category: 'instrument',
    title: 'Annual Ring to Weft',
    fromLabel: 'Beats seasoned ash bark free until pale ribbons peel clean',
    toLabel: 'Bends damp splints into hexagonal walls that hold harvest weight',
    scene:
      'Blow by measured blow along the log’s length, the Splint-Pounder wakes the wood’s own calendar so the Ash-Splint Weave closes firm without cracking.',
  },
  {
    id: 'swg-living-ring',
    deckType: 'sweetgrass',
    cards: ['swg-pentacles-k', 'swg-major-21'],
    category: 'unspoken',
    title: 'Hands Yet to Arrive',
    fromLabel: 'Catalogs weaves and family seed packets in dry cedar drawers',
    toLabel: 'Links autumn harvest jars around the quiet community archive table',
    scene:
      'Long after the hall chairs stack against the wall, the Archive Elder checks the Seed-Keeper’s Ring once more, setting one unlabeled drawer aside for spring.',
  },
  {
    id: 'swg-sap-and-stream',
    deckType: 'sweetgrass',
    cards: ['swg-wands-k', 'swg-cups-k'],
    category: 'rival',
    title: 'Snowmelt Timing',
    fromLabel: 'Hopes for slow March thaws that stretch clear maple runs two weeks',
    toLabel: 'Watches brisk spring runoff scour cold gravel spawning beds clean',
    scene:
      'Over coffee at the town culvert, the Sugarbush Warden and Watershed Keeper root for opposite March forecasts while reading the same birchbark thermometer.',
  },
  {
    id: 'swg-scented-bath',
    deckType: 'sweetgrass',
    cards: ['swg-wands-q', 'swg-swords-p'],
    category: 'debt',
    title: 'Dried Clippings for the Kettle',
    fromLabel: 'Saves soft yellow dye baths for basket weavers’ trim strands',
    toLabel: 'Brings short fragrant meadow trimmings left clear of long braids',
    scene:
      'Nothing harvested goes wasted between them: the Sweetgrass Harvester drops short trimmings on the dye bench, and the Goldenrod Dyer returns bright yarn.',
  },
  {
    id: 'swg-quiet-portage',
    deckType: 'sweetgrass',
    cards: ['swg-cups-kn', 'swg-swords-q'],
    category: 'unspoken',
    title: 'Cuffs by the Gunwale',
    fromLabel: 'Carves a smooth cedar seat notched for her folded sewing kit',
    toLabel: 'Stitches a small geometric compass patch onto his canvas pack',
    scene:
      'Neither mentions the extra hour spent at the bench; when the Canoe-Wright shoulders his boat across the ridge, her tiny quillwork band rides dry above the water.',
  },
  {
    id: 'swg-modern-pattern',
    deckType: 'sweetgrass',
    cards: ['swg-pentacles-q', 'swg-pentacles-k'],
    category: 'rival',
    title: 'New Hues in the Cedar Drawer',
    fromLabel: 'Stitches bright contemporary meadow palettes onto everyday cotton',
    toLabel: 'Prefers cataloging older regional dyes before logging new cloth',
    scene:
      'The Archive Elder grumbles that bold satin outpaces his cedar index cards, yet he quietly clears the top shelf whenever the Ribbon-Skirt Maker folds a new hem.',
  },

  // ── Wonderland · Victorian Pen & Ink (Standard 52 · Complete 12-Court Web) ─
  {
    id: 'wnd-warded-keyhole',
    deckType: 'wonderland',
    cards: ['wnd-spades-j', 'wnd-spades-a'],
    category: 'instrument',
    title: 'Three Wards in Boxwood',
    fromLabel: 'Files slender brass teeth by gaslight until the bolt clicks free',
    toLabel: 'Opens onto a stone staircase steeped in fresh iron-gall ink',
    scene:
      'Every brass pin the Keyhole Locksmith shapes fits only one landing; turn it left and the carved keyhole reveals a dry corridor leading straight beneath the press.',
  },
  {
    id: 'wnd-locked-gate',
    deckType: 'wonderland',
    cards: ['wnd-spades-j', 'wnd-clubs-k'],
    category: 'debt',
    title: 'Shortcut Through the Hedge',
    fromLabel: 'Owes a duplicate iron gate-key for every blind alley charted',
    toLabel: 'Marks secret door hinges in faint pencil along his linen map',
    scene:
      'When the Hedge Surveyor runs out of dry gravel paths, the Keyhole Locksmith slips a warm brass key across his drafting chain so dinner guests reach tea dry-shod.',
  },
  {
    id: 'wnd-galley-block',
    deckType: 'wonderland',
    cards: ['wnd-spades-q', 'wnd-spades-k'],
    category: 'vow',
    title: 'Reversed Numerals on Proof',
    fromLabel: 'Circles every mirror-cut error in sharp vermilion pencil',
    toLabel: 'Carves end-grain Turkish boxwood deep enough to hold parlor shadow',
    scene:
      'Before any sheet reaches the bookbinder, the Boxwood Master lays damp proofs beside the Proof-Reader’s brass loupe and waits silently for her red margin ticks.',
  },
  {
    id: 'wnd-rulebook-law',
    deckType: 'wonderland',
    cards: ['wnd-spades-q', 'wnd-diamonds-q'],
    category: 'rival',
    title: 'Margins Against Wickets',
    fromLabel: 'Cites printed errata slips whenever a lawn rule shifts mid-match',
    toLabel: 'Measures croquet wickets with an ivory ruler beneath her parasol',
    scene:
      'Whenever the Checkered-Lawn Arbiter invents a fresh penalty at tea, the Proof-Reader unfolds a damp galley sheet showing the older footnote still wet in ink.',
  },
  {
    id: 'wnd-pressed-frond',
    deckType: 'wonderland',
    cards: ['wnd-spades-k', 'wnd-clubs-q'],
    category: 'unspoken',
    title: 'Blotting Paper & Boxwood',
    fromLabel: 'Leaves a newly cut fern vignette face-down beside her Wardian case',
    toLabel: 'Slips pressed maidenhair fronds between his seasoned linen wraps',
    scene:
      'Neither speaks during misting hour; the Conservatory Ferner simply closes her glass door as the Boxwood Master lifts a dried frond to copy every cross-hatched vein.',
  },
  {
    id: 'wnd-wet-carmine',
    deckType: 'wonderland',
    cards: ['wnd-hearts-j', 'wnd-hearts-q'],
    category: 'debt',
    title: 'Before Footsteps Cross Flagstone',
    fromLabel: 'Dabs crimson lake onto white roses before the garden gate swings',
    toLabel: 'Ignores the red smudge on his cuff while pouring dark Ceylon tea',
    scene:
      'The Carmine Painter owes his quiet studio to the Rose-Court Hostess, who always pauses two full minutes at the gravel arch so wet paint can dry on the trellis.',
  },
  {
    id: 'wnd-teacup-petal',
    deckType: 'wonderland',
    cards: ['wnd-hearts-j', 'wnd-hearts-a'],
    category: 'vow',
    title: 'Steam Beside Crimson Lake',
    fromLabel: 'Rinses his finest sable brush only after the last petal matches',
    toLabel: 'Holds amber parlor steam beside half-painted crimson garden blooms',
    scene:
      'A ring of rose-tinted water circles the porcelain saucer while the Carmine Painter steadies his stepladder, determined that no white bud meets the afternoon unblushed.',
  },
  {
    id: 'wnd-six-saucers',
    deckType: 'wonderland',
    cards: ['wnd-hearts-q', 'wnd-hearts-k'],
    category: 'vow',
    title: 'Table Set for Six',
    fromLabel: 'Settles every garden quarrel before the second steep turns bitter',
    toLabel: 'Logs every cracked saucer and silver tong inside his leather ledger',
    scene:
      'Across the long lawn cloth, the Rose-Court Hostess lifts the teapot lid while the Porcelain Steward slides a warm cup down six chairs without clinking rim to rim.',
  },
  {
    id: 'wnd-chipped-ivory',
    deckType: 'wonderland',
    cards: ['wnd-hearts-k', 'wnd-diamonds-q'],
    category: 'unspoken',
    title: 'Stray Mallet by the Tea Cart',
    fromLabel: 'Notes one chipped teacup under weather rather than naming the stroke',
    toLabel: 'Sets her ivory ruler beside his sugar bowl before leaving the lawn',
    scene:
      'A crooked croquet shot cracked the third saucer last Tuesday; the Porcelain Steward entered it as autumn hail, and the Arbiter now calls every wicket six paces west.',
  },
  {
    id: 'wnd-plumb-and-shears',
    deckType: 'wonderland',
    cards: ['wnd-clubs-j', 'wnd-clubs-k'],
    category: 'instrument',
    title: 'Plumb Line Through Boxwood',
    fromLabel: 'Clips rook and knight silhouettes straight along damp gravel walks',
    toLabel: 'Sights tall hedges with a brass chain so no blind corner traps tea',
    scene:
      'When the Topiary Clipper snaps wrought shears along the north row, the Hedge Surveyor calls out two inches right so the labyrinth still opens onto the lawn.',
  },
  {
    id: 'wnd-clipped-bush',
    deckType: 'wonderland',
    cards: ['wnd-clubs-j', 'wnd-hearts-j'],
    category: 'rival',
    title: 'Boxwood Clippings on Wet Paint',
    fromLabel: 'Insists overhanging rose shoots spoil his crisp topiary corners',
    toLabel: 'Swears green hedge cuttings drop straight into fresh carmine glaze',
    scene:
      'Every afternoon the Topiary Clipper sweeps leaves down the flagstone just as the Carmine Painter climbs his ladder, sparking a quiet war of brush against shears.',
  },
  {
    id: 'wnd-wardian-arch',
    deckType: 'wonderland',
    cards: ['wnd-clubs-q', 'wnd-clubs-a'],
    category: 'vow',
    title: 'Hart’s-Tongue Beneath the Arch',
    fromLabel: 'Guards cool shade ferns inside iron-framed glass along the walk',
    toLabel: 'Shelters damp green fronds under clipped Victorian boxwood arches',
    scene:
      'While the lawn cooks in noon sun, the Conservatory Ferner checks the cool gravel beneath the boxwood arch, keeping every curled fern damp inside clean blotting cloth.',
  },
  {
    id: 'wnd-pithwood-loupe',
    deckType: 'wonderland',
    cards: ['wnd-diamonds-j', 'wnd-diamonds-k'],
    category: 'instrument',
    title: 'Reversing Escapement',
    fromLabel: 'Polishes tiny hairspring studs on pithwood pegs by the bench lamp',
    toLabel: 'Calibrates reversing gear trains until the hedge keeps steady hours',
    scene:
      'At the horologist’s oak bench, the Escapement Apprentice seats each blued screw while the Pocket-Watch Horologist listens for an even counter-clockwise tick.',
  },
  {
    id: 'wnd-waistcoat-key',
    deckType: 'wonderland',
    cards: ['wnd-diamonds-j', 'wnd-spades-j'],
    category: 'debt',
    title: 'Spare Key on the Lapel',
    fromLabel: 'Borrows fine brass stock for watch-keys whenever springs snap',
    toLabel: 'Trades miniature files for a pocket watch that keeps corridor time',
    scene:
      'Two waistcoat pockets clink whenever they pass by the conservatory stairs—one full of warded door keys, the other full of tiny watch winders cut from the same bar.',
  },
  {
    id: 'wnd-tea-at-six',
    deckType: 'wonderland',
    cards: ['wnd-diamonds-k', 'wnd-hearts-q'],
    category: 'rival',
    title: 'Six O’Clock Without Bells',
    fromLabel: 'Proves by balance-wheel math that tea ended twenty minutes ago',
    toLabel: 'Pours fresh amber Ceylon and tells him to set his dial backward',
    scene:
      'The Pocket-Watch Horologist snaps his brass case shut in protest, yet the Rose-Court Hostess slides him a warm cup anyway, leaving London bells outside the hedge.',
  },
  {
    id: 'wnd-checkered-tick',
    deckType: 'wonderland',
    cards: ['wnd-diamonds-k', 'wnd-diamonds-a'],
    category: 'unspoken',
    title: 'Counter-Clockwise on Flagstone',
    fromLabel: 'Rests his brass timepiece on white marble when garden wind drops',
    toLabel: 'Measures dusk backward across alternating slate and chalk squares',
    scene:
      'Once the croquet mallets return to the rack, the Horologist leaves his pocket watch open on the checkered tile just long enough to hear the hedge breathe quiet.',
  },

  // ── Edo · Silk-Road by Midnight Lacquer (Standard 52 · Complete 12-Court Web)
  {
    id: 'edo-chisel-tsuba',
    deckType: 'edo',
    cards: ['edo-spades-j', 'edo-spades-a'],
    category: 'instrument',
    title: 'Wave-Cut Iron Guard',
    fromLabel: 'Drives a cold chisel cleanly through dark forged iron without burrs',
    toLabel: 'Rests mirror-black in rain soot beside polished cedar sheaths',
    scene:
      'Beneath a low paper lamp, the Tsuba Chaser tests every undercut wave with his bare thumb until forged iron feels as calm as rain-washed river slate.',
  },
  {
    id: 'edo-charcoal-polish',
    deckType: 'edo',
    cards: ['edo-spades-j', 'edo-spades-k'],
    category: 'debt',
    title: 'Three Coats in the Cedar Cabinet',
    fromLabel: 'Owes forged iron fittings for every lacquer cabinet latch repaired',
    toLabel: 'Seals chiseled iron guards against coastal rust with dark urushi',
    scene:
      'When winter damp threatens the workshop, the Urushi Master cures the Tsuba Chaser’s iron guards inside his humidity press in trade for hand-fitted hinges.',
  },
  {
    id: 'edo-keyblock-seal',
    deckType: 'edo',
    cards: ['edo-spades-q', 'edo-hearts-q'],
    category: 'instrument',
    title: 'Cherrywood & Bamboo Baren',
    fromLabel: 'Carves slanted midnight rain lines cleanly across seasoned cherrywood',
    toLabel: 'Registers bright vermilion lantern seals onto damp kozo paper',
    scene:
      'The Sumi Block-Cutter trims a hair-thin corner notch so the Vermilion Printer can drop glowing red chochin seals onto black ink sheets without slipping a thread.',
  },
  {
    id: 'edo-indigo-proof',
    deckType: 'edo',
    cards: ['edo-spades-q', 'edo-clubs-q'],
    category: 'vow',
    title: 'Canal Rinse at First Light',
    fromLabel: 'Shares proof impressions to test new rain-striped textile patterns',
    toLabel: 'Dips raw silk skeins in cool indigo water beside the stone steps',
    scene:
      'Before ferries stir the canal mud, the Sumi Block-Cutter and Silk-Weft Dyer compare wet black prints against dripping indigo cloth along the timber wharf.',
  },
  {
    id: 'edo-wet-shell-bed',
    deckType: 'edo',
    cards: ['edo-spades-k', 'edo-clubs-j'],
    category: 'vow',
    title: 'Abalone in Wet Resin',
    fromLabel: 'Lays mirror-black urushi coats timed to the humid dusk breeze',
    toLabel: 'Presses paper-thin abalone feathers cleanly into dark sap beds',
    scene:
      'Inside the quiet cedar workshop, the Urushi Master holds the lid steady while the Raden Cutter settles cut shell slivers that will flash silver-green for a century.',
  },
  {
    id: 'edo-curfew-lantern',
    deckType: 'edo',
    cards: ['edo-hearts-j', 'edo-hearts-k'],
    category: 'debt',
    title: 'Oiled Washi Over the Toll-Bar',
    fromLabel: 'Delivers three storm-proof chochin lanterns before autumn squalls hit',
    toLabel: 'Lets bamboo bundles pass the canal gate clear of night wharf fees',
    scene:
      'When wind rips paper off the timber bridge, the Chochin Maker hangs a fresh vermilion globe above the eaves and the Bridge-Keeper waives his morning toll.',
  },
  {
    id: 'edo-vermilion-crest',
    deckType: 'edo',
    cards: ['edo-hearts-j', 'edo-hearts-a'],
    category: 'vow',
    title: 'Wick-Light on Black Water',
    fromLabel: 'Paints bold red crests across coiled bamboo ribs before rain arrives',
    toLabel: 'Stains the dark canal mist warm vermilion above stone bridge rails',
    scene:
      'Hanging one finished lantern from the gutter hook, the Chochin Maker checks how oiled mulberry glows against black canal water before painting the next crest.',
  },
  {
    id: 'edo-vermilion-vs-gold',
    deckType: 'edo',
    cards: ['edo-hearts-q', 'edo-diamonds-j'],
    category: 'rival',
    title: 'Baren Ink Against Gold Quill',
    fromLabel: 'Argues bold vermilion pigment holds clearer by candlelight than gilt',
    toLabel: 'Sifts gold dust through bamboo quills to outshine paper ink seals',
    scene:
      'Across the narrow alley workshop, the Vermilion Printer and Gold-Dust Sifter wager a pot of roasted tea over whose tray catches the evening lamp first.',
  },
  {
    id: 'edo-barge-manifest',
    deckType: 'edo',
    cards: ['edo-hearts-k', 'edo-diamonds-k'],
    category: 'rival',
    title: 'Curfew Bar & Silver Weight',
    fromLabel: 'Drops heavy timber toll-bars promptly when the midnight watch clacks',
    toLabel: 'Holds Silk Road cargo ledgers open till every stamped silver bar clears',
    scene:
      'The Ledger Broker taps his brass scale when a late silk barge reaches the arch, yet the Canal Bridge-Keeper never lifts the wet beam until sunrise mist breaks.',
  },
  {
    id: 'edo-silver-crane',
    deckType: 'edo',
    cards: ['edo-clubs-j', 'edo-clubs-k'],
    category: 'instrument',
    title: 'Wire & Iridescent Wing',
    fromLabel: 'Saws thin abalone flakes that bend cleanly along curved lacquer lids',
    toLabel: 'Frames each shell crane inside slender inlaid silver wire',
    scene:
      'On a cedar tray dusted with polishing ash, the Raden Cutter passes matched shell feathers to the Crane Inlayer until three night birds bank across dark bamboo.',
  },
  {
    id: 'edo-safflower-bolt',
    deckType: 'edo',
    cards: ['edo-clubs-q', 'edo-diamonds-k'],
    category: 'debt',
    title: 'Advance on Indigo Silk',
    fromLabel: 'Pledges forty yards of deep-dyed weave before winter rain halts drying',
    toLabel: 'Advances stamped silver for raw silk bales off the western road',
    scene:
      'The Ledger Broker trusts few borrowers without wax seals, yet he pays silver down on the Silk-Weft Dyer’s word whenever she hangs fresh indigo over the canal.',
  },
  {
    id: 'edo-moon-over-wings',
    deckType: 'edo',
    cards: ['edo-clubs-k', 'edo-diamonds-q'],
    category: 'unspoken',
    title: 'Shell Wing Beneath Burnished Gold',
    fromLabel: 'Leaves a narrow black sky band untouched above his inlaid cranes',
    toLabel: 'Burnishes a pale maki-e crescent straight into the empty midnight arc',
    scene:
      'They share one lacquered writing box without exchanging notes; the Crane Inlayer finishes the marsh, and by dawn the Maki-e Finisher sets moonlight above the reeds.',
  },
  {
    id: 'edo-quill-and-tooth',
    deckType: 'edo',
    cards: ['edo-diamonds-j', 'edo-diamonds-q'],
    category: 'vow',
    title: 'Gold Dust & Sea-Bream Tooth',
    fromLabel: 'Taps fine gold filings evenly across sticky black lacquer clouds',
    toLabel: 'Polishes cured gilt veins bright without scratching the resin rim',
    scene:
      'Every gold cloud passes between their two benches: the Gold-Dust Sifter breathes mist onto damp lacquer, and days later the Maki-e Finisher wakes its quiet glow.',
  },
  {
    id: 'edo-silk-pack-seal',
    deckType: 'edo',
    cards: ['edo-diamonds-k', 'edo-diamonds-a'],
    category: 'unspoken',
    title: 'Before the First Watch Strikes',
    fromLabel: 'Closes his iron-bound manifest beside a single lacquered moon seal',
    toLabel: 'Holds Silk Road trade weight quiet inside sprinkled cypress gold',
    scene:
      'When the last silver bar clicks into the coffer, the Ledger Broker rests his palm over the gilt crescent box, listening for oak clackers turning down the lane.',
  },
  {
    id: 'edo-charcoal-vs-gilt',
    deckType: 'edo',
    cards: ['edo-spades-k', 'edo-diamonds-q'],
    category: 'rival',
    title: 'Black Mirror or Gold Vein',
    fromLabel: 'Believes pure charcoal-polished urushi needs no gold to hold a room',
    toLabel: 'Insists one burnished maki-e arc reveals how deep the black truly runs',
    scene:
      'Holding a finished tea caddy near the shoji light, the Urushi Master defends bare black polish while the Maki-e Finisher traces a single gold reed across the rim.',
  },
  {
    id: 'edo-bamboo-marsh',
    deckType: 'edo',
    cards: ['edo-clubs-k', 'edo-clubs-a'],
    category: 'unspoken',
    title: 'Midnight Rain on Abalone',
    fromLabel: 'Sets inlaid wings angled toward the quiet canal window',
    toLabel: 'Catches silver-green shell flashes across dark lacquered bamboo',
    scene:
      'Whenever rain beats the cedar roof, the Crane Inlayer tilts his finished tray toward the open screen so real storm drops answer the cut abalone wings.',
  },

  // ── Providence · Gilded Newport & Wampum Memory (Standard 52 · 12-Court Web)
  {
    id: 'prov-chiseled-boundary',
    deckType: 'providence',
    cards: ['prov-spades-j', 'prov-spades-a'],
    category: 'instrument',
    title: 'Blue-Gray Quarry Line',
    fromLabel: 'Splits coastal slate clean and cuts crisp dates along narrow borders',
    toLabel: 'Marks where brick mill property meets salt-washed tidewater',
    scene:
      'Mallet blows ring across the foggy yard as the Slate-Cutter squares a fresh boundary stone, setting iron spear-sockets level against rising Narragansett brine.',
  },
  {
    id: 'prov-sandstone-dust',
    deckType: 'providence',
    cards: ['prov-spades-j', 'prov-hearts-j'],
    category: 'unspoken',
    title: 'Wet Stone & Purple Shell',
    fromLabel: 'Sets smooth whetstone offcuts beside the harbor steps at dusk',
    toLabel: 'Grinds purple quahog rims round over cool wet quarry sandstone',
    scene:
      'They work opposite ends of the same tidewater wharf; every Friday the Slate-Cutter leaves flat fine-grained stone scraps where the Quahog Polisher drills beads.',
  },
  {
    id: 'prov-barometer-seawall',
    deckType: 'providence',
    cards: ['prov-spades-q', 'prov-spades-k'],
    category: 'vow',
    title: 'Southeaster Ledger',
    fromLabel: 'Enters falling glass and harbor soundings in oiled cloth before noon',
    toLabel: 'Doubles hawser lines along the granite seawall on her quiet nod',
    scene:
      'Before fog swallows the outer lighthouse, the Tide-Chart Clerk slides her ink register across the counter and the Harbor Master walks the quay checking every cleat.',
  },
  {
    id: 'prov-millpond-gauge',
    deckType: 'providence',
    cards: ['prov-spades-q', 'prov-clubs-k'],
    category: 'debt',
    title: 'Tidewater Back-Up',
    fromLabel: 'Sends early spring-tide figures upriver so mill basements stay dry',
    toLabel: 'Keeps the wheelhouse barometer freshly inked and oiled all winter',
    scene:
      'Whenever high bay tides push salt back toward the brick millpond, the Brick-Mill Foreman lowers his sluice gates early on the Tide-Chart Clerk’s slate tally.',
  },
  {
    id: 'prov-seawall-vs-veranda',
    deckType: 'providence',
    cards: ['prov-spades-k', 'prov-diamonds-k'],
    category: 'rival',
    title: 'Salt Tar & Gold Leaf',
    fromLabel: 'Argues working granite moorings come before gilded summer domes',
    toLabel: 'Insists Newport verandas draw the patronage that funds harbor stone',
    scene:
      'Salt-stiff wool meets gilded waistcoat on the ferry pier: the Harbor Master cites cracked pilings while the Newport Gilder points to peeling cedar trim above the bluff.',
  },
  {
    id: 'prov-quahog-sinew',
    deckType: 'providence',
    cards: ['prov-hearts-j', 'prov-hearts-q'],
    category: 'vow',
    title: 'Purple & White Rows',
    fromLabel: 'Drills matched cylindrical shell beads by hand bow without cracking',
    toLabel: 'Weaves civic bands whose patterns hold agreements older than brick',
    scene:
      'In quiet afternoon light, the Quahog Polisher pours sorted purple-and-white beads into a linen tray so the Wampum Belt-Keeper can mend a worn coastal covenant.',
  },
  {
    id: 'prov-council-memory',
    deckType: 'providence',
    cards: ['prov-hearts-q', 'prov-hearts-k'],
    category: 'vow',
    title: 'Spoken Belt & Tin Box',
    fromLabel: 'Reads woven wampum geometry aloud before coastal council hearings',
    toLabel: 'Files dated witness copies beside dry inventories in sealed tin',
    scene:
      'Courthouses shift hands every generation, so the Wampum Belt-Keeper and Treaty Scribe verify each boundary clause together before winter sea-fret seals the bay.',
  },
  {
    id: 'prov-broadsheet-covenant',
    deckType: 'providence',
    cards: ['prov-hearts-k', 'prov-clubs-j'],
    category: 'debt',
    title: 'Unaltered Broadsheet Column',
    fromLabel: 'Pays double rag-paper coin so coastal charter lines print verbatim',
    toLabel: 'Checks every upside-down lead slug before locking the iron chase',
    scene:
      'When town developers try trimming two lines off a public notice, the Compositor’s Apprentice catches the missing clause and sends the wet proof straight to the Scribe.',
  },
  {
    id: 'prov-lead-and-rag',
    deckType: 'providence',
    cards: ['prov-clubs-j', 'prov-clubs-a'],
    category: 'instrument',
    title: 'Brass Composing Stick',
    fromLabel: 'Sets cold lead letters clean before wet ink meets cotton stock',
    toLabel: 'Anchors type, kiln brick, and shuttle along one salt-scented bench',
    scene:
      'By oil lamp above the mill lane, the Compositor’s Apprentice taps lead spaces square so morning broadsheets come off the bed crisp enough to read through harbor fog.',
  },
  {
    id: 'prov-punched-damask',
    deckType: 'providence',
    cards: ['prov-clubs-q', 'prov-clubs-k'],
    category: 'instrument',
    title: 'Cards Over the Waterwheel',
    fromLabel: 'Threads punched Jacquard cards that turn linen warp into damask',
    toLabel: 'Holds millpond gates steady so drive belts never jerk the shuttle',
    scene:
      'A sudden surge at the wheel snaps forty linen threads at once; the Brick-Mill Foreman eases the gate lever whenever the Jacquard Weaver raises a hand at the loft rail.',
  },
  {
    id: 'prov-damask-camellia',
    deckType: 'providence',
    cards: ['prov-clubs-q', 'prov-diamonds-q'],
    category: 'unspoken',
    title: 'Winter Bloom in Linen Warp',
    fromLabel: 'Weaves pale winter camellia motifs from stems left by the mill gate',
    toLabel: 'Clips one unmarked white blossom from the warm glasshouse each week',
    scene:
      'Neither attends Newport parlor suppers, yet every January the Glasshouse Florist tucks a single camellia in oiled paper for the Jacquard Weaver’s punched card loom.',
  },
  {
    id: 'prov-amber-fret',
    deckType: 'providence',
    cards: ['prov-diamonds-j', 'prov-diamonds-a'],
    category: 'vow',
    title: 'Warm Bulbs Through Sea-Fret',
    fromLabel: 'Wipes salt corrosion off brass sockets along the boardwalk dome',
    toLabel: 'Keeps gilded carousel light glowing warm across Atlantic dusk',
    scene:
      'Long after summer visitors leave the bluff, the Carousel Electrician climbs the ladder with dry rags so one amber ring stays lit whenever fog hides the breakwater.',
  },
  {
    id: 'prov-boardwalk-beacon',
    deckType: 'providence',
    cards: ['prov-diamonds-j', 'prov-spades-k'],
    category: 'debt',
    title: 'Unofficial Harbor Range',
    fromLabel: 'Keeps the east carousel arc burning till the last coaster docks',
    toLabel: 'Leaves spare brass wire and dry oilskins at the boardwalk shed',
    scene:
      'No official chart lists amusement bulbs as navigation lights, yet the Harbor Master supplies fresh copper wire so the Carousel Electrician lights boats past the shoal.',
  },
  {
    id: 'prov-vents-vs-leaf',
    deckType: 'providence',
    cards: ['prov-diamonds-q', 'prov-diamonds-k'],
    category: 'rival',
    title: 'Steam on Fresh Gold Leaf',
    fromLabel: 'Opens glasshouse roof vents promptly when midday sun heats the panes',
    toLabel: 'Complains damp greenhouse draft ruins gold size along his veranda rim',
    scene:
      'Every bright February noon, the Newport Gilder shields his primed cedar cornice with canvas while the Glasshouse Florist cranks the iron mullions wide for her plants.',
  },
  {
    id: 'prov-weir-right',
    deckType: 'providence',
    cards: ['prov-hearts-q', 'prov-spades-k'],
    category: 'rival',
    title: 'Cordgrass Weir Stakes',
    fromLabel: 'Holds coastal fishing rights woven into older wampum bands',
    toLabel: 'Presses steam-launch channel widths along the outer marsh flats',
    scene:
      'Standing beside the slate wharf marker, the Wampum Belt-Keeper lays a woven band across the Harbor Master’s rolled chart, showing where cedar weirs stood first.',
  },
  {
    id: 'prov-quahog-covenant',
    deckType: 'providence',
    cards: ['prov-hearts-k', 'prov-hearts-a'],
    category: 'unspoken',
    title: 'Before Ink Touches Rag',
    fromLabel: 'Checks tight sinew beadwork before stamping any bay parchment',
    toLabel: 'Preserves coastal memory in polished purple-and-white quahog rows',
    scene:
      'Alone in the quiet clerks’ office after rain starts, the Treaty Scribe rests his spectacles beside the strung wampum beads, knowing paper tears long before shell fades.',
  },

  // ── Observatory 52 · Desert Space-Age Lithograph (Standard 52 · 12-Court) ─
  {
    id: 'obs-rouge-and-silk',
    deckType: 'observatory-52',
    cards: ['obs-spades-j', 'obs-diamonds-k'],
    category: 'instrument',
    title: 'Knife-Edge & Spider Silk',
    fromLabel: 'Polishes paraboloid glass blanks in a cool cellar with rouge dust',
    toLabel: 'Aligns spider-silk crosshairs inside a brass transit tube to zenith',
    scene:
      'Before any glass plate enters the dome, the Mirror-Grinder checks parabolic curve by knife-edge shadow while the Transit Optician squares the brass eyepiece.',
  },
  {
    id: 'obs-cellar-blank',
    deckType: 'observatory-52',
    cards: ['obs-spades-j', 'obs-spades-k'],
    category: 'debt',
    title: 'Ten Nights of Sidereal Glass',
    fromLabel: 'Owes a re-silvered secondary mirror before autumn opposition opens',
    toLabel: 'Grants late-night dome shutter hours once the cellar blank clears test',
    scene:
      'Rouge-stained sleeves meet pressed lab coat at midnight: the Dome Director holds the aluminum shutter schedule until the Mirror-Grinder signs off on the secondary glass.',
  },
  {
    id: 'obs-azimuth-shutter',
    deckType: 'observatory-52',
    cards: ['obs-spades-q', 'obs-spades-k'],
    category: 'vow',
    title: 'Sixty-Foot Dish & Dome Slit',
    fromLabel: 'Locks steel azimuth gears cleanly against gusting canyon drafts',
    toLabel: 'Opens the optical shutter only once dry desert air falls calm',
    scene:
      'On clear moonless nights, radio sweep and glass-plate lens share one sidereal tick: the Parabolic Engineer tracks the horizon while the Dome Director opens zenith.',
  },
  {
    id: 'obs-wind-lock',
    deckType: 'observatory-52',
    cards: ['obs-spades-q', 'obs-hearts-k'],
    category: 'rival',
    title: 'Gust Threshold at Dusk',
    fromLabel: 'Holds the sixty-foot dish pointed into high desert wind past twenty knots',
    toLabel: 'Calls stow-dish warnings whenever playa weather balloons shear west',
    scene:
      'By the concrete breeze-block rail, the Dry-Lake Meteorologist taps his anemometer strip while the Parabolic Engineer insists the steel gears can take five knots more.',
  },
  {
    id: 'obs-fresnel-glare',
    deckType: 'observatory-52',
    cards: ['obs-hearts-j', 'obs-hearts-q'],
    category: 'rival',
    title: 'Amber Lamp Against Zodiacal Dust',
    fromLabel: 'Keeps range-beacon Fresnel bulbs bright for night supply trucks',
    toLabel: 'Shields narrow glass photometer filters from stray horizon amber',
    scene:
      'Every twilight the Horizon Photometrist begs for one dark hood on the east lattice tower, and the Range-Beacon Tech angles a sheet-metal baffle two inches down.',
  },
  {
    id: 'obs-mesa-beacon',
    deckType: 'observatory-52',
    cards: ['obs-hearts-j', 'obs-hearts-a'],
    category: 'vow',
    title: 'Fresnel Above Alkali Dust',
    fromLabel: 'Climbs painted steel towers before dusk to seat fresh warm bulbs',
    toLabel: 'Pulses steady amber across stepped red mesas till sunrise gray',
    scene:
      'When dry alkali dust hides the dirt road across the basin, the Range-Beacon Tech checks the warm lens housing once more so no supply truck misses the climb.',
  },
  {
    id: 'obs-filter-ephemeris',
    deckType: 'observatory-52',
    cards: ['obs-hearts-q', 'obs-diamonds-q'],
    category: 'vow',
    title: 'Glass Filter to Ink Column',
    fromLabel: 'Logs faint horizon brightness from dusk till first gray in pencil',
    toLabel: 'Reduces raw glass-plate notes into clean brass-chart ephemeris rows',
    scene:
      'Over thermos coffee at five in the morning, the Horizon Photometrist drops chilly glass logbooks beside the Brass-Chart Computer’s ivory slide rule.',
  },
  {
    id: 'obs-rain-gauge-twig',
    deckType: 'observatory-52',
    cards: ['obs-hearts-k', 'obs-clubs-q'],
    category: 'unspoken',
    title: 'Fifty Dry Seasons',
    fromLabel: 'Leaves cracked-playa balloon drift sheets clipped to her herbarium door',
    toLabel: 'Presses creosote and desert-star blossoms beside his rainfall totals',
    scene:
      'Few at the station care about desert rain once the dome closes, so the Meteorologist and Mojave Botanist trade quiet margins linking brief cloudbursts to bloom.',
  },
  {
    id: 'obs-basalt-alidade',
    deckType: 'observatory-52',
    cards: ['obs-clubs-j', 'obs-clubs-k'],
    category: 'instrument',
    title: 'Core Tray & Brass Alidade',
    fromLabel: 'Labels drilled basalt and quartz cylinders across old volcanic vents',
    toLabel: 'Drafts bedrock contour lines that anchor concrete radio footings',
    scene:
      'Before pouring another concrete pier on the mesa, the Core-Sample Collector sets solid basalt cores beside the Mesa Cartographer’s brass alidade sheet.',
  },
  {
    id: 'obs-creosote-core',
    deckType: 'observatory-52',
    cards: ['obs-clubs-j', 'obs-clubs-q'],
    category: 'debt',
    title: 'Undisturbed Wash Floor',
    fromLabel: 'Moves test-drill stakes twenty paces clear of rare desert-star beds',
    toLabel: 'Shares old water-seep maps that expose shallow quartz veins faster',
    scene:
      'The Mojave Botanist knows every hidden seep along the canyon floor, trading geological clues to the Core-Sample Collector so drill rigs spare live blooms.',
  },
  {
    id: 'obs-contour-halftone',
    deckType: 'observatory-52',
    cards: ['obs-clubs-k', 'obs-diamonds-j'],
    category: 'instrument',
    title: 'Bedrock to Cobalt Atlas',
    fromLabel: 'Hands over ink survey plats pinpointing every desert horizon ridge',
    toLabel: 'Registers cobalt, ochre, and charcoal halftone plates onto rag stock',
    scene:
      'Pinned under lead drafting weights, the Mesa Cartographer’s ridge lines lock cleanly beneath the Halftone Lithographer’s cobalt sky grid on every folding field atlas.',
  },
  {
    id: 'obs-errata-atlas',
    deckType: 'observatory-52',
    cards: ['obs-diamonds-j', 'obs-diamonds-q'],
    category: 'debt',
    title: 'Second Pull of the Star Sheet',
    fromLabel: 'Re-etches a shifted cobalt orbit curve overnight without complaint',
    toLabel: 'Catches two slipped decimals before five hundred atlases go to bind',
    scene:
      'Ink-stained thumbs meet sharpened pencil over the light table: the Brass-Chart Computer marks one faint orbital correction, and the Lithographer strips a fresh plate.',
  },
  {
    id: 'obs-malachite-zenith',
    deckType: 'observatory-52',
    cards: ['obs-diamonds-k', 'obs-diamonds-a'],
    category: 'vow',
    title: 'Longitude by Zenith Star',
    fromLabel: 'Checks spider-silk crosshairs nightly against bright meridian passages',
    toLabel: 'Anchors malachite brass transit and cobalt chart beneath lead weights',
    scene:
      'When dry desert air turns clear as cut crystal, the Transit Optician levels the malachite brass tube and verifies the station’s meridian line to a split arc-second.',
  },
  {
    id: 'obs-plate-vs-table',
    deckType: 'observatory-52',
    cards: ['obs-spades-k', 'obs-diamonds-q'],
    category: 'rival',
    title: 'Glass Exposure Against Ledger',
    fromLabel: 'Pushes for two extra long-exposure plates before moonrise hits',
    toLabel: 'Insists unprocessed glass piles up faster than any table can reduce',
    scene:
      'Wooden plate boxes lean three deep along the drafting room wall while the Dome Director asks for one more comet run and the Brass-Chart Computer taps her slide rule.',
  },
  {
    id: 'obs-dish-silence',
    deckType: 'observatory-52',
    cards: ['obs-spades-q', 'obs-spades-a'],
    category: 'unspoken',
    title: 'Breeze-Block Noon',
    fromLabel: 'Parks the white parabolic face straight up while desert heat shimmers',
    toLabel: 'Catches pale indigo zenith overhead inside ruled optical crosshairs',
    scene:
      'At midday no astronomer opens the dome, yet the Parabolic Engineer stands five silent minutes under the dish’s cool shadow listening to wind hum across the mesh.',
  },
  {
    id: 'obs-twilight-hairline',
    deckType: 'observatory-52',
    cards: ['obs-diamonds-k', 'obs-hearts-q'],
    category: 'unspoken',
    title: 'First Star Above the Rim',
    fromLabel: 'Wipes lens dew with soft chamois before calling the first transit',
    toLabel: 'Holds her photometer cap open until his brass hood clicks clear',
    scene:
      'Across opposite corners of the concrete apron, the Transit Optician and Horizon Photometrist share the quietest ten minutes of evening without raising their voices.',
  },

  // ── Midnight Encore · Najeonchilgi (Standard 52 · Complete 12-Court Web) ─
  {
    id: 'enc-flyline-paste',
    deckType: 'encore',
    cards: ['enc-spades-j', 'enc-clubs-j'],
    category: 'instrument',
    title: 'Hemp Line & Mulberry Screen',
    fromLabel: 'Drops lacquered backstage panels silently on the orchestral cue',
    toLabel: 'Patches torn changhoji paper smooth with rice paste before call',
    scene:
      'A single snag on the hemp fly-line tears translucent mulberry cleanly in two; the Rigging Grip eases the counterweight while the Screen-Mender smooths fresh paper.',
  },
  {
    id: 'enc-chalk-mark-drop',
    deckType: 'encore',
    cards: ['enc-spades-j', 'enc-spades-q'],
    category: 'debt',
    title: 'Downbeat in Soft Canvas Shoes',
    fromLabel: 'Holds the rear timber batten six inches clear of her spinning chorus',
    toLabel: 'Covers his bent hemp pulley with the impresario after dress rehearsal',
    scene:
      'When a stage batten jammed mid-turn, the Sword-Dance Choreographer called it planned pause, and the Rigging Grip has timed every drop to her breath since.',
  },
  {
    id: 'enc-balanced-steel',
    deckType: 'encore',
    cards: ['enc-spades-q', 'enc-spades-k'],
    category: 'instrument',
    title: 'Chalk Arc & Lotus Tang',
    fromLabel: 'Tests twin silvered blades through full midnight turns across dark pine',
    toLabel: 'Files ceremonial steel tangs light enough to chime without tiring wrists',
    scene:
      'Between rehearsals the Stage Armor-Smith trims half a dram off each pommel until the Sword-Dance Choreographer spins twin lotus blades into one clear ring.',
  },
  {
    id: 'enc-steel-vs-peony',
    deckType: 'encore',
    cards: ['enc-spades-q', 'enc-hearts-q'],
    category: 'rival',
    title: 'Center Pool of Footlights',
    fromLabel: 'Claims the sword-dance climax belongs front-center beneath the eaves',
    toLabel: 'Insists embroidered peony silk needs six feet of clear breath for high notes',
    scene:
      'Chalk arcs crowd the Leading Soprano’s downstage mark every Friday until the Choreographer yields one board width and steals it back during the encore bow.',
  },
  {
    id: 'enc-engraved-pair',
    deckType: 'encore',
    cards: ['enc-spades-k', 'enc-spades-a'],
    category: 'vow',
    title: 'Star-Pale Abalone Scabbard',
    fromLabel: 'Wipes stage rosin off chased lotus blades before locking the oak chest',
    toLabel: 'Crosses twin silver steel bars over dark mother-of-pearl lacquer',
    scene:
      'Once the house empties after midnight, the Stage Armor-Smith oils both engraved blades himself so salt humidity off the wings never dulls their pale inlay.',
  },
  {
    id: 'enc-woodblock-baton',
    deckType: 'encore',
    cards: ['enc-hearts-j', 'enc-hearts-k'],
    category: 'vow',
    title: 'Five Minutes Before Curtain',
    fromLabel: 'Taps crisp wood-block cues past every dressing-room screen on time',
    toLabel: 'Raises his slender bamboo baton only after the boy’s final nod',
    scene:
      'No pit musician lifts a pick before the Call-Boy clears the wings; his quiet double knock tells the Orchestra Conductor every voice and string sits poised.',
  },
  {
    id: 'enc-wing-cue-gel',
    deckType: 'encore',
    cards: ['enc-hearts-j', 'enc-diamonds-j'],
    category: 'debt',
    title: 'Indigo Glass on the Bridge',
    fromLabel: 'Runs warm roasted barley tea up iron catwalk ladders at intermission',
    toLabel: 'Drops a low silver-blue rim light whenever the boy crosses the dark wing',
    scene:
      'Up beside the hot brass shutters, the Spotlight Operator keeps one narrow indigo beam ready to guide the Call-Boy safely past stacked lacquer flats.',
  },
  {
    id: 'enc-teapot-cadence',
    deckType: 'encore',
    cards: ['enc-hearts-q', 'enc-hearts-k'],
    category: 'vow',
    title: 'Final Midnight Breath',
    fromLabel: 'Holds the last phrase suspended above silk-strung gayageum resonance',
    toLabel: 'Lets the brass chime fade naturally before lowering his bamboo baton',
    scene:
      'They have closed three hundred performances together without a rehearsal word: the Conductor watches the Leading Soprano’s collarbone, and the hall holds still.',
  },
  {
    id: 'enc-jade-hem-weight',
    deckType: 'encore',
    cards: ['enc-hearts-q', 'enc-diamonds-q'],
    category: 'unspoken',
    title: 'Weighted Silk in the Wings',
    fromLabel: 'Rests one steady thumb on her carved jade tassel before stepping out',
    toLabel: 'Knots fresh crimson chrysanthemum silk into her sash every solstice',
    scene:
      'Nobody in the gallery sees why the Leading Soprano’s robe settles so calmly on a turn; the Maedeup Knot-Weaver balances each hidden jade drop by hand.',
  },
  {
    id: 'enc-shell-on-frame',
    deckType: 'encore',
    cards: ['enc-clubs-j', 'enc-clubs-q'],
    category: 'debt',
    title: 'Clean Borders Around Najeon',
    fromLabel: 'Re-pastes curled screen corners before damp winter air lifts shell inlay',
    toLabel: 'Saves scrap iridescent abalone slivers for his miniature lamp panels',
    scene:
      'Backstage moisture curls mulberry paper fast; the Screen-Mender seals every proscenium draft first so the Scenic Lacquerist’s crushed shell stays glass-flat.',
  },
  {
    id: 'enc-giwa-proscenium',
    deckType: 'encore',
    cards: ['enc-clubs-q', 'enc-clubs-k'],
    category: 'instrument',
    title: 'Mother-of-Pearl Beneath Clay Eaves',
    fromLabel: 'Inlays star-pale shell arcs along curved pine brackets above the boards',
    toLabel: 'Mortises heavy clay giwa canopy beams without iron bolts rattling',
    scene:
      'The Roof-Eave Carpenter shapes dark pine to carry soft soprano notes to the back row, and the Scenic Lacquerist turns those beams into a moonlit lacquer sky.',
  },
  {
    id: 'enc-canopy-resonance',
    deckType: 'encore',
    cards: ['enc-clubs-k', 'enc-hearts-k'],
    category: 'unspoken',
    title: 'Timber Pitch in Empty Seats',
    fromLabel: 'Taps mortised ceiling brackets after storm rain to test acoustic ring',
    toLabel: 'Strikes one quiet brass chime from the pit and listens to the eaves',
    scene:
      'Hours before doors unlock, the Roof-Eave Carpenter and Orchestra Conductor sit ten rows apart in the dark hall, trusting curved pine timber over printed acoustics.',
  },
  {
    id: 'enc-shutter-vs-box',
    deckType: 'encore',
    cards: ['enc-diamonds-j', 'enc-diamonds-k'],
    category: 'rival',
    title: 'Low House Lights After Moonrise',
    fromLabel: 'Dims lobby brass lamps early so silver-blue stage gel reads deeper',
    toLabel: 'Keeps bronze box-office sconces glowing until the final ticket clears',
    scene:
      'Every rainy Friday the Impresario signals for brighter foyer chandeliers while the Spotlight Operator nudges the brass dimmer two notches back toward midnight.',
  },
  {
    id: 'enc-eunhasu-knot',
    deckType: 'encore',
    cards: ['enc-diamonds-q', 'enc-diamonds-a'],
    category: 'vow',
    title: 'Braided Silver River',
    fromLabel: 'Pulls symmetrical butterfly silk cords tight around pale jade beads',
    toLabel: 'Threads Eunhasu starlight cleanly through dark mother-of-pearl stars',
    scene:
      'Under a small desk candle, the Maedeup Knot-Weaver refuses to cut a single tangled silk cord, coaxing every loop tight until the silver star ribbon lies flat.',
  },
  {
    id: 'enc-grille-and-steel',
    deckType: 'encore',
    cards: ['enc-diamonds-k', 'enc-spades-k'],
    category: 'rival',
    title: 'Ledger Weight Against Fine Steel',
    fromLabel: 'Questions why stage props demand hand-chased silvered lotus metalwork',
    toLabel: 'Refuses to send thin tin blades beneath curved palace lacquer eaves',
    scene:
      'When the Impresario balks at the smithy invoice, the Stage Armor-Smith lays one chased blade across the velvet counter and lets its clear ring settle the price.',
  },
  {
    id: 'enc-wings-at-dusk',
    deckType: 'encore',
    cards: ['enc-clubs-q', 'enc-clubs-a'],
    category: 'unspoken',
    title: 'Amber Lamp Behind Changhoji',
    fromLabel: 'Checks how crushed abalone answers warm paper glow before curtain',
    toLabel: 'Shelters glowing lattice screens beneath dark curved clay roof tiles',
    scene:
      'Right before the bronze grille opens, the Scenic Lacquerist stands silent in the wings watching pale pearlescent stars wake slowly beneath the curved eaves.',
  },

  // ── Audubon · Swan & Magnolia (Standard 52 · Strictly Heron-Free) ────────
  {
    id: 'aud-silent-pole',
    deckType: 'audubon',
    cards: ['aud-spades-j', 'aud-spades-k'],
    category: 'vow',
    title: 'No Splash in the Backwater',
    fromLabel: 'Holds the cypress flatboat steady along reed channels without ripples',
    toLabel: 'Logs winter trumpeter swan arrivals from stern bench by dawn lantern',
    scene:
      'A single oar knock sends the whole trumpeter flock airborne; the Skiff Poler plants his cypress pole silently in mud while the Swan Biographer finishes three sketches.',
  },
  {
    id: 'aud-willow-landing',
    deckType: 'audubon',
    cards: ['aud-spades-j', 'aud-clubs-j'],
    category: 'debt',
    title: 'Downwind of the Wood-Duck Cove',
    fromLabel: 'Poles bundles of cut cattails across deep tannin bends before sunrise',
    toLabel: 'Leaves a hidden mooring stake clear of sunken cypress knees',
    scene:
      'Every October the Reed-Blind Builder weaves a dry bow shelter along the bend in exchange for the Skiff Poler ferrying heavy willow frames before mist lifts.',
  },
  {
    id: 'aud-aquatint-wash',
    deckType: 'audubon',
    cards: ['aud-spades-q', 'aud-diamonds-q'],
    category: 'instrument',
    title: 'Bitten Copper & Laid Rag',
    fromLabel: 'Etches fine slate-gray marsh mist across smoked double-elephant copper',
    toLabel: 'Floats Prussian blue and warm umber washes clean over fresh pulls',
    scene:
      'The Copperplate Etcher inspects every damp proof by northern window light before handing the laid rag sheet to the Colorist for translucent marsh-water glazes.',
  },
  {
    id: 'aud-pinion-plate',
    deckType: 'audubon',
    cards: ['aud-spades-q', 'aud-spades-a'],
    category: 'vow',
    title: 'Slate Water on Smoked Copper',
    fromLabel: 'Bites delicate cross-hatching so white wing feathers lift off gray mist',
    toLabel: 'Cuts broad trumpeter swan pinions across ruled marsh ripples',
    scene:
      'Working by oil lamp with a sharp burnisher, the Copperplate Etcher scrapes pure paper white along the swan’s trailing edge so marsh water feels cold to the eye.',
  },
  {
    id: 'aud-channel-marker',
    deckType: 'audubon',
    cards: ['aud-spades-k', 'aud-clubs-k'],
    category: 'rival',
    title: 'Sandbar Staking vs. Winter Flocks',
    fromLabel: 'Objects whenever bright survey stakes spook resting swans off shoals',
    toLabel: 'Plots shifting tidal sandbars and kingfisher banks in waterproof ink',
    scene:
      'Over spread marsh charts, the Swan Biographer argues for unmarked mudflats while the Marsh Surveyor taps fresh sounding depths along the clay river bend.',
  },
  {
    id: 'aud-damp-felt-glaze',
    deckType: 'audubon',
    cards: ['aud-hearts-j', 'aud-hearts-q'],
    category: 'instrument',
    title: 'Blotting Felt & Gum Arabic',
    fromLabel: 'Swaps damp pressing felts twice daily so magnolia leaves stay glossy',
    toLabel: 'Paints pale cream petals before a single bruised brown margin appears',
    scene:
      'A cut southern magnolia turns brown within hours; the Herbarium Press-Boy keeps cool damp linen wrapped round the stem until the Watercolorist finishes her wash.',
  },
  {
    id: 'aud-spring-press',
    deckType: 'audubon',
    cards: ['aud-hearts-j', 'aud-clubs-q'],
    category: 'debt',
    title: 'Cool Limestone Ferns',
    fromLabel: 'Reserves his finest cotton drying sheets for fragile maidenhair fronds',
    toLabel: 'Shows him shaded limestone springs where fresh magnolia buds hold late',
    scene:
      'The Maidenhair Collector knows every cool bluff pocket along the creek, trading botanical locations so the Herbarium Press-Boy brings home unblemished leaves.',
  },
  {
    id: 'aud-cream-petal-cone',
    deckType: 'audubon',
    cards: ['aud-hearts-q', 'aud-hearts-a'],
    category: 'vow',
    title: 'Resin Bead & Pale Blush',
    fromLabel: 'Floats delicate gum-arabic tint onto damp rag while morning holds cool',
    toLabel: 'Pairs one waxy white southern magnolia with a beaded loblolly cone',
    scene:
      'Setting the sticky pine cone beside her porcelain mixing saucer, the Magnolia Watercolorist works straight through dawn before warm air curls the cream petals.',
  },
  {
    id: 'aud-blush-vs-umber',
    deckType: 'audubon',
    cards: ['aud-hearts-q', 'aud-diamonds-q'],
    category: 'rival',
    title: 'Field Study Against Edition Wash',
    fromLabel: 'Insists studio colorists darken the subtle cream inside magnolia cups',
    toLabel: 'Maintains brisk edition tints must stay uniform across two hundred sets',
    scene:
      'Side by side at the marble pigment slab, the Magnolia Watercolorist holds a live petal over the Colorist’s Prussian-blue dish, contesting a half-shade of umber.',
  },
  {
    id: 'aud-waxwing-snag',
    deckType: 'audubon',
    cards: ['aud-hearts-k', 'aud-clubs-k'],
    category: 'unspoken',
    title: 'Bluff Pine Above the Clay Bank',
    fromLabel: 'Leaves dead lightning-split pines standing where cedar waxwings roost',
    toLabel: 'Marks those dry bluff snags as quiet sighting landmarks on every chart',
    scene:
      'Neither asks the parish timber crew for permission; the Pine-Ridge Forester spares the old bluff pines and the Marsh Surveyor inks them straight into official maps.',
  },
  {
    id: 'aud-storm-bearing',
    deckType: 'audubon',
    cards: ['aud-hearts-k', 'aud-diamonds-j'],
    category: 'debt',
    title: 'Dry Pocket Journal Under Pine',
    fromLabel: 'Leads the young scribe under thick loblolly shelter before squalls break',
    toLabel: 'Records fallen cone yields and nesting dates cleanly for ridge logs',
    scene:
      'When sudden rain sweeps the marsh, the Pine-Ridge Forester points toward dry resinous overhangs, and the Field-Note Scribe copies every bluff tally in crisp ink.',
  },
  {
    id: 'aud-cattail-mist',
    deckType: 'audubon',
    cards: ['aud-clubs-j', 'aud-clubs-a'],
    category: 'unspoken',
    title: 'Tannin Water Before Sunrise',
    fromLabel: 'Weaves cut reeds tight so breathing frost disappears into marsh mist',
    toLabel: 'Leans velvet cattails and maidenhair fronds over dark quiet water',
    scene:
      'Long after the naturalist packs his pencils, the Reed-Blind Builder lingers ten extra minutes inside the willow frame watching wood ducks slip across dark water.',
  },
  {
    id: 'aud-silverpoint-shorthand',
    deckType: 'audubon',
    cards: ['aud-clubs-q', 'aud-diamonds-j'],
    category: 'vow',
    title: 'Silver-Point & Song Sparrow',
    fromLabel: 'Traces dark wiry fern stems along shaded springs with quiet patience',
    toLabel: 'Notes sparrow trills and compass wind bearings along the same margin',
    scene:
      'Sharing one dry cedar log above the creek, the Maidenhair Collector draws fine frond veins while the Field-Note Scribe notches song-sparrow intervals beside them.',
  },
  {
    id: 'aud-folio-margin',
    deckType: 'audubon',
    cards: ['aud-diamonds-j', 'aud-diamonds-k'],
    category: 'instrument',
    title: 'Pencil Shorthand to Linen Guard',
    fromLabel: 'Delivers indexed bird-song dates and plate numbers clean of smudges',
    toLabel: 'Sews double-elephant rag sheets onto heavy guards inside morocco boards',
    scene:
      'Before the Folio Binder locks his brass press, the Field-Note Scribe reads off each plate’s marsh date and wind bearing so no bird enters the wrong season.',
  },
  {
    id: 'aud-dry-sheet-press',
    deckType: 'audubon',
    cards: ['aud-diamonds-q', 'aud-diamonds-k'],
    category: 'rival',
    title: 'Wet Wash Against Binding Deadline',
    fromLabel: 'Refuses to send freshly tinted magnolia plates down before gum dries hard',
    toLabel: 'Counts subscribers waiting on half-morocco volumes by month’s end',
    scene:
      'Rack upon rack of hand-colored swan plates hangs above the press room while the Folio Binder taps his brass bone-folder and the Colorist refuses to rush a brush.',
  },
  {
    id: 'aud-closed-clasp',
    deckType: 'audubon',
    cards: ['aud-spades-k', 'aud-diamonds-k'],
    category: 'unspoken',
    title: 'Two Winters in Half-Morocco',
    fromLabel: 'Brings one shed white trumpeter feather when the final plate ships',
    toLabel: 'Tucks the clean quill inside the front endpaper before boxing the set',
    scene:
      'Neither likes subscriber banquets; when the final folio clasps shut, the Swan Biographer and Folio Binder share cool cider beside the stacked copperplates.',
  },

  // ── Amenhotep · Scarab & Lotus (Standard 52 · Complete 12-Court Web) ─────
  {
    id: 'amn-trimmed-reed',
    deckType: 'amenhotep',
    cards: ['amn-spades-j', 'amn-spades-k'],
    category: 'vow',
    title: 'Limestone Flake to Cedar Palette',
    fromLabel: 'Trims fresh rush-reed pens and clears ink cakes before morning dictation',
    toLabel: 'Checks bold hieratic strokes on discarded flakes before granting papyrus',
    scene:
      'Before touching clean sedge rolls, the Ostracon Apprentice covers twenty limestone shards in crisp brush lines while the Chief Temple Scribe inspects each turn.',
  },
  {
    id: 'amn-rubric-cake',
    deckType: 'amenhotep',
    cards: ['amn-spades-j', 'amn-hearts-j'],
    category: 'instrument',
    title: 'Lampblack & Red-Ochre Heading',
    fromLabel: 'Brings chipped limestone palettes and clean reed brushes to the shade court',
    toLabel: 'Grinds desert iron nodules over granite until red rubric flows smooth',
    scene:
      'In the cool temple colonnade, the Red-Ochre Grinder wets fresh pigment cakes so the Ostracon Apprentice can mark regnal dates in bright crimson above black ink.',
  },
  {
    id: 'amn-decan-ceiling',
    deckType: 'amenhotep',
    cards: ['amn-spades-q', 'amn-spades-a'],
    category: 'vow',
    title: 'Notched Palm-Rib at Midnight',
    fromLabel: 'Sights rising decan stars across the temple parapet through her merkhet',
    toLabel: 'Spans a dark indigo ceiling studded with five-pointed star glyphs',
    scene:
      'Once warm sandstone cools beneath dry night air, the Star-Clock Watcher aligns her notched palm rib with the painted ceiling stars and calls the fourth watch.',
  },
  {
    id: 'amn-flood-rising-star',
    deckType: 'amenhotep',
    cards: ['amn-spades-q', 'amn-hearts-k'],
    category: 'unspoken',
    title: 'First Dawn Sighting Before Inundation',
    fromLabel: 'Sends one chalked limestone shard down from the roof at dawn rise',
    toLabel: 'Unseals mudbrick silo tallies the morning her heliacal mark arrives',
    scene:
      'Before heralds proclaim the river’s turn, the Star-Clock Watcher passes a single chalk mark to the Granary Overseer so winter wheat rations are measured calmly.',
  },
  {
    id: 'amn-cartouche-mud',
    deckType: 'amenhotep',
    cards: ['amn-spades-k', 'amn-hearts-q'],
    category: 'instrument',
    title: 'Cedar Palette & Carnelian Ring',
    fromLabel: 'Ties finished papyrus decrees in linen cord with soft Nile-clay lumps',
    toLabel: 'Presses engraved red carnelian rings cleanly so every ridge holds sharp',
    scene:
      'No royal quarry order leaves the colonnade unsigned: the Chief Temple Scribe ties the mud seal while the Carnelian Seal-Cutter stamps one crisp sun-disk ridge.',
  },
  {
    id: 'amn-red-grid-plumb',
    deckType: 'amenhotep',
    cards: ['amn-hearts-j', 'amn-diamonds-k'],
    category: 'debt',
    title: 'Ochre Cord Across White Stone',
    fromLabel: 'Supplies fine red desert ochre to snap straight proportion grids on wall',
    toLabel: 'Shares honed copper chisels and granite grinding blocks from the quarry',
    scene:
      'Before any chisel bites dressed limestone, the Red-Ochre Grinder mixes chalk-red cord stain so the Limestone Relief Master can snap true squared columns across the court.',
  },
  {
    id: 'amn-noon-carnelian',
    deckType: 'amenhotep',
    cards: ['amn-hearts-q', 'amn-hearts-a'],
    category: 'vow',
    title: 'Emery Slab & Sun-Disk',
    fromLabel: 'Polishes translucent red carnelian on wet emery until light warms the stone',
    toLabel: 'Glows inside hammered gold bezels along sunlit sandstone pillars',
    scene:
      'Tilting her freshly cut stone toward courtyard noon, the Carnelian Seal-Cutter checks every micro-ridge against sunlight before mounting it in hammered gold.',
  },
  {
    id: 'amn-silo-vs-barge',
    deckType: 'amenhotep',
    cards: ['amn-hearts-k', 'amn-clubs-k'],
    category: 'rival',
    title: 'Grain Sacks Against Quarry Draft',
    fromLabel: 'Demands grain-barge priority at the jetty while flood-waters peak',
    toLabel: 'Holds deep river channels open for heavy dressed white limestone loads',
    scene:
      'Beside the mudbrick quay, the Granary Overseer taps his wheat tally sticks while the River-Barge Pilot argues twenty tons of temple stone cannot wait for low silt.',
  },
  {
    id: 'amn-basalt-roll',
    deckType: 'amenhotep',
    cards: ['amn-clubs-j', 'amn-spades-k'],
    category: 'debt',
    title: 'Burnished Sedge for the Archive',
    fromLabel: 'Presses cross-grained papyrus strips flat under heavy basalt blocks',
    toLabel: 'Pays double ration beer for rolls smooth enough to never snag a reed',
    scene:
      'Whenever cheap river sedge bleeds ink, the Chief Temple Scribe sends it straight back; only the Papyrus-Strip Presser’s stone-burnished sheets enter the inner hall.',
  },
  {
    id: 'amn-morning-sedge',
    deckType: 'amenhotep',
    cards: ['amn-clubs-j', 'amn-clubs-q'],
    category: 'unspoken',
    title: 'Silt Reeds & Moringa Oil',
    fromLabel: 'Lays freshly cut blue-lotus buds beside his wet sedge bundles at dawn',
    toLabel: 'Leaves one small alabaster drop of scented oil by his pressing slab',
    scene:
      'Both gather along the same flood-plain backwater before sunrise; the Papyrus-Strip Presser clears tall reeds cleanly so the Perfumer’s morning blooms open unbruised.',
  },
  {
    id: 'amn-festival-lotus',
    deckType: 'amenhotep',
    cards: ['amn-clubs-q', 'amn-clubs-a'],
    category: 'vow',
    title: 'Alabaster Jars Before Dusk',
    fromLabel: 'Steeps blue-lotus petals gently in pressed moringa oil under shade',
    toLabel: 'Binds fragrant morning blossoms beside green papyrus stalks in calm silt',
    scene:
      'Blue lotus closes as midday heat strikes, so the Blue-Lotus Perfumer seals cool alabaster jars before noon, keeping dawn fragrance crisp for temple festival lamps.',
  },
  {
    id: 'amn-quarry-eddies',
    deckType: 'amenhotep',
    cards: ['amn-clubs-k', 'amn-diamonds-k'],
    category: 'debt',
    title: 'Unchipped Limestone Blocks',
    fromLabel: 'Steers heavy stone barges past granite shoals without bruising corners',
    toLabel: 'Carves the pilot’s protective rudder-oar emblem along the lower plinth',
    scene:
      'A single shoal jar cracks dressed limestone along hidden veins; the Limestone Relief Master honors the River-Barge Pilot’s calm hand by slipping an oar mark into stone.',
  },
  {
    id: 'amn-saggar-to-bezel',
    deckType: 'amenhotep',
    cards: ['amn-diamonds-j', 'amn-diamonds-q'],
    category: 'instrument',
    title: 'Turquoise Glaze & Gold Cell',
    fromLabel: 'Pulls bright quartz-ash faience tiles clean out of cooling kiln saggars',
    toLabel: 'Solders hair-thin gold strips to hold each turquoise leaf flush to rim',
    scene:
      'Still warm from ash-glazed clay jars, turquoise faience strips move straight to the Gold-Leaf Cloisonnist’s charcoal block to lock between lapis and red carnelian.',
  },
  {
    id: 'amn-kiln-vs-stone',
    deckType: 'amenhotep',
    cards: ['amn-diamonds-j', 'amn-hearts-q'],
    category: 'rival',
    title: 'Fired Glaze Against Cut Stone',
    fromLabel: 'Claims kiln-glazed turquoise rivals desert stone in brilliance and warmth',
    toLabel: 'Insists true carnelian and lapis outlive every ash-fired quartz bead',
    scene:
      'Over a bench scattered with dust and gold wire, the Faience Kiln-Tender holds up glowing glazed beads while the Carnelian Seal-Cutter taps cold emery against red stone.',
  },
  {
    id: 'amn-cloisonne-court',
    deckType: 'amenhotep',
    cards: ['amn-diamonds-q', 'amn-diamonds-a'],
    category: 'unspoken',
    title: 'Flush to the Gold Rim',
    fromLabel: 'Burnishes every gold wire seam smooth until no fingertip feels a step',
    toLabel: 'Catches dry desert sunlight across turquoise faience inside stone columns',
    scene:
      'When raking afternoon light crosses the colonnade, the Gold-Leaf Cloisonnist rests her finished lotus pectoral on cool sandstone to watch gold and turquoise answer.',
  },
  {
    id: 'amn-ink-vs-chisel',
    deckType: 'amenhotep',
    cards: ['amn-diamonds-k', 'amn-spades-k'],
    category: 'rival',
    title: 'Sunken Relief Against Papyrus',
    fromLabel: 'Argues raking sun on carved limestone reads clearer than any rolled scroll',
    toLabel: 'Holds that ten swift lines of hieratic ink build walls before chisels ring',
    scene:
      'Standing beneath half-carved columns, the Chief Temple Scribe points to his unrolled decree while the Limestone Relief Master checks raking shadow with a bare palm.',
  },

  // ── Urnes · Stag & Serpent (Standard 52 · Complete 12-Court Web) ─────────
  {
    id: 'urn-bellows-scroll',
    deckType: 'urnes',
    cards: ['urn-spades-j', 'urn-spades-q'],
    category: 'instrument',
    title: 'Goatskin Roar & Quench Oil',
    fromLabel: 'Pumps twin bellows steady so charcoal beds hold bright welding orange',
    toLabel: 'Draws bog-iron straps into scrolled dragon tendrils quenched in linseed',
    scene:
      'One uneven puff cools thin iron scrolls before the hammer falls; the Bellows Boy watches the Hinge-Strap Smith’s shoulder, keeping the hearth steady till linseed smokes.',
  },
  {
    id: 'urn-charcoal-bloom',
    deckType: 'urnes',
    cards: ['urn-spades-j', 'urn-spades-k'],
    category: 'debt',
    title: 'First Blow on the Granite Anvil',
    fromLabel: 'Hauls baskets of birch charcoal up the wet marsh slope before sunrise',
    toLabel: 'Saves clean folded iron offcuts for the boy’s own first belt-knife',
    scene:
      'When clay shaft furnaces crack open at dusk, the Bog-Iron Master clears slag off the glowing bloom and sets one pure bar aside for the Bellows Boy’s winter anvil.',
  },
  {
    id: 'urn-linseed-strap',
    deckType: 'urnes',
    cards: ['urn-spades-q', 'urn-spades-a'],
    category: 'vow',
    title: 'Riveted Against Fjord Gales',
    fromLabel: 'Bites scrolled black iron hardware deep into heavy pine-tarred planks',
    toLabel: 'Locks spread raven wings and forged straps tight across the stave door',
    scene:
      'Testing the north door once sleet blows off the water, the Hinge-Strap Smith presses oil-blackened iron scrolls flush against smoked timber so no gale lifts the latch.',
  },
  {
    id: 'urn-nail-vs-peg',
    deckType: 'urnes',
    cards: ['urn-spades-k', 'urn-clubs-k'],
    category: 'rival',
    title: 'Bog-Iron Against Pine Peg',
    fromLabel: 'Swears heavy riveted iron straps keep stave walls square in coastal gales',
    toLabel: 'Insists seasoned timber frames locked with wooden pegs outlast cold iron',
    scene:
      'Standing beside the stone sill, the Stave-Church Master knocks a dry oak dowel home while the Bog-Iron Master taps his scarred hammer against the heavy door hinge.',
  },
  {
    id: 'urn-shed-antler-rack',
    deckType: 'urnes',
    cards: ['urn-hearts-j', 'urn-hearts-k'],
    category: 'debt',
    title: 'Birch-Slope Rack at Thaw',
    fromLabel: 'Carves a fine-toothed pocket comb with bronze rivets for winter ski trips',
    toLabel: 'Hauls clean shed reindeer antlers straight off frost slopes to his bench',
    scene:
      'Every late winter the Winter Fjord Hunter drops a pair of bleached antlers by the workshop sill and collects a freshly pinned antler comb before the snowcrust melts.',
  },
  {
    id: 'urn-saw-and-oilstone',
    deckType: 'urnes',
    cards: ['urn-hearts-j', 'urn-diamonds-j'],
    category: 'instrument',
    title: 'Fine Teeth & Slate Oilstone',
    fromLabel: 'Saws delicate comb tines through dense antler without splitting bone',
    toLabel: 'Hones narrow chisels and bone-saws clean over wet fjord slate',
    scene:
      'A dull tooth snaps dry reindeer bone mid-cut; the Antler-Comb Carver trades bronze rivet wire whenever the Gouge-Sharpener dresses his fine-backed saw on wet slate.',
  },
  {
    id: 'urn-bone-and-soot',
    deckType: 'urnes',
    cards: ['urn-hearts-q', 'urn-hearts-k'],
    category: 'vow',
    title: 'Stag Memory in Ash-Pale Bone',
    fromLabel: 'Rubs pine soot into incised bone until the leaping stag stands clear',
    toLabel: 'Describes how winter stags clear frost-rimmed ridges above the fjord',
    scene:
      'Sitting by the peat hearth after dusk, the Winter Fjord Hunter sketches hoof tracks in ash while the Bone-Relief Cutter translates that lean leap into pale antler.',
  },
  {
    id: 'urn-stag-above-serpent',
    deckType: 'urnes',
    cards: ['urn-hearts-q', 'urn-hearts-a'],
    category: 'unspoken',
    title: 'Clear of Biting Knotwork',
    fromLabel: 'Leaves one slender space between leaping stag ribs and serpent jaws',
    toLabel: 'Holds pale ash-bone aloft over dark smoked stave-church timber',
    scene:
      'In quiet winter lamplight, the Bone-Relief Cutter wipes soot off the finished stag plate and smiles once—the leaping creature stays clear of the coiled serpent’s teeth.',
  },
  {
    id: 'urn-tar-and-mast',
    deckType: 'urnes',
    cards: ['urn-clubs-j', 'urn-clubs-k'],
    category: 'vow',
    title: 'Resinous Roots Over Dry Sills',
    fromLabel: 'Ladles thick boiled pine-tar warm across ring-peeled timber staves',
    toLabel: 'Sets massive vertical masts on stone sills clear of spring snowmelt',
    scene:
      'Without dry stone below and warm black tar outside, fjord sleet eats pine in ten winters; the Stave-Church Master and Pine-Tar Boiler seal every gable together.',
  },
  {
    id: 'urn-tar-on-vine',
    deckType: 'urnes',
    cards: ['urn-clubs-j', 'urn-clubs-q'],
    category: 'rival',
    title: 'Thick Pitch Over Deep Relief',
    fromLabel: 'Brushes heavy black pine-tar deep into doorway seams to stop wet rot',
    toLabel: 'Warns thick coats clog the delicate undercut tendrils of her north portal',
    scene:
      'By the north gable, the Portal-Vine Joiner shields her freshly carved serpents with a folded cloak until the Pine-Tar Boiler agrees to thin his kettle warm.',
  },
  {
    id: 'urn-chalk-to-portal',
    deckType: 'urnes',
    cards: ['urn-clubs-q', 'urn-diamonds-q'],
    category: 'instrument',
    title: 'Charcoal Cord & Deep Undercut',
    fromLabel: 'Carves looping serpents and slender vine shoots clean off planed planks',
    toLabel: 'Snaps symmetrical figure-eight charcoal chords before any gouge bites',
    scene:
      'Before a single wood chip falls from the north doorway, the Pattern-Chalker snaps dark charcoal geometry so the Portal-Vine Joiner’s serpents loop without colliding.',
  },
  {
    id: 'urn-timber-vs-bone',
    deckType: 'urnes',
    cards: ['urn-clubs-q', 'urn-hearts-q'],
    category: 'rival',
    title: 'Doorway Scale Against Palm Relief',
    fromLabel: 'Argues knotwork needs ten feet of smoked pine timber to breathe true',
    toLabel: 'Maintains a palm-sized bone stag holds sharper tension than tall beams',
    scene:
      'They inspect each other’s benches after rain: the Portal-Vine Joiner holds a broad curved gouge beside the Bone-Relief Cutter’s tiny awl, neither conceding scale.',
  },
  {
    id: 'urn-shingled-gable',
    deckType: 'urnes',
    cards: ['urn-clubs-k', 'urn-clubs-a'],
    category: 'unspoken',
    title: 'Standing Without Iron',
    fromLabel: 'Rests one calloused palm against a seasoned mast when gales hit the fjord',
    toLabel: 'Climbs from dry stone sill to steep tarred gable in quiet timber grace',
    scene:
      'During November squalls, the Stave-Church Master listens alone inside the nave as ring-peeled staves flex slightly and settle tighter without a single nail groaning.',
  },
  {
    id: 'urn-keen-gouge',
    deckType: 'urnes',
    cards: ['urn-diamonds-j', 'urn-clubs-q'],
    category: 'debt',
    title: 'Edge Keener Than Winter Wind',
    fromLabel: 'Spends late evenings dressing twenty curved portal gouges on fine slate',
    toLabel: 'Teaches him how deep undercuts throw shadow across narrow winter sun',
    scene:
      'Every curved blade the Gouge-Sharpener returns shaves smoked pine like butter, earning quiet doorway lessons from the Portal-Vine Joiner once apprentices go home.',
  },
  {
    id: 'urn-clay-mold-loop',
    deckType: 'urnes',
    cards: ['urn-diamonds-q', 'urn-diamonds-k'],
    category: 'vow',
    title: 'Figure-Eight Into Silver-Gilt',
    fromLabel: 'Draws unbroken over-under loops sized cleanly for small wax casting',
    toLabel: 'Pours molten silver into fine clay molds to clasp heavy winter cloaks',
    scene:
      'From tall wall planks down to thumb-wide silver brooches, the Pattern-Chalker and Ring-Brooch Goldsmith guard the same rule: every strand crosses over, then under.',
  },
  {
    id: 'urn-unbroken-clasp',
    deckType: 'urnes',
    cards: ['urn-diamonds-k', 'urn-diamonds-a'],
    category: 'unspoken',
    title: 'No Loose End Against Spray',
    fromLabel: 'Polishes silver-gilt coils beside cooling embers before dawn ferries',
    toLabel: 'Loops bronze and bone knotwork cleanly round itself without a break',
    scene:
      'Turning a freshly cast brooch over cold ashes, the Ring-Brooch Goldsmith follows its interlaced loop with one thumbnail, satisfied that winter wind finds no seam.',
  },
] as const;

export const JOKER_INTERRUPTIONS: readonly JokerInterruptionRule[] = [
  {
    id: 'joker1-euchre',
    jokerId: 'joker-standard-1',
    deckType: 'euchre',
    title: 'Grand Joker I · The Borrowed Bell',
    line: 'He sets a tarnished brass bell beside the plumwood trick and waits to see whose watch skips a beat.',
  },
  {
    id: 'joker2-euchre',
    jokerId: 'joker-standard-2',
    deckType: 'euchre',
    title: 'Harlequin Joker II · Beneath the Plumwood',
    line: 'He ducks beneath the tablecloth with his brass lantern, counting five shadows under four steady chairs.',
  },
  {
    id: 'joker1-standard',
    jokerId: 'joker-standard-1',
    deckType: 'standard',
    title: 'Grand Joker I · River Toll',
    line: 'He taps one lifted bell against the survey glass; every folded district on the baize shifts a quarter-inch.',
  },
  {
    id: 'joker2-standard',
    jokerId: 'joker-standard-2',
    deckType: 'standard',
    title: 'Harlequin Joker II · After Closing',
    line: 'He gathers the damp river slips under the rail and deals them back in the order nobody signed.',
  },
  {
    id: 'joker1-spanish',
    jokerId: 'joker-standard-1',
    deckType: 'spanish',
    title: 'Grand Joker I · Seventh Gate',
    line: 'He rings a muffled parlor bell along the limestone seam, reminding the court which bolt never locked.',
  },
  {
    id: 'joker2-spanish',
    jokerId: 'joker-standard-2',
    deckType: 'spanish',
    title: 'Harlequin Joker II · Lantern in the Alley',
    line: 'He holds a low brass wick beneath the masonry until the narrow road in the crimson tiles shows through.',
  },
  {
    id: 'joker1-tarot',
    jokerId: 'joker-standard-1',
    deckType: 'tarot',
    title: 'Grand Joker I · Unlisted Trump',
    line: 'He weighs the spread with a pocket bell; even the Major Arcana leave a chair open when he crosses the slate.',
  },
  {
    id: 'joker2-tarot',
    jokerId: 'joker-standard-2',
    deckType: 'tarot',
    title: 'Harlequin Joker II · Fallen Stars',
    line: 'He sets his lantern beneath the baize and sorts every reversed star back into the margin.',
  },
  {
    id: 'joker1-thoth',
    jokerId: 'joker-standard-1',
    deckType: 'thoth',
    title: 'Grand Joker I · The Counterfeit Sun',
    line: 'A faceted emerald-and-cinnabar prism splits the twin-ringed brass dial down the meridian, throwing two offset mock-suns across the Prussian-indigo cloth.',
  },
  {
    id: 'joker2-thoth',
    jokerId: 'joker-standard-2',
    deckType: 'thoth',
    title: 'Harlequin Joker II · The Meridian Jester',
    line: 'Clad in faceted diamond lozenges above cream-limestone stage stairs, the stepped obelisk marks the plumbline with its three-pointed burnished-brass finial.',
  },
  {
    id: 'joker1-venetia',
    jokerId: 'joker-standard-1',
    deckType: 'venetia',
    title: 'Grand Joker I · The Unmasked Prompter',
    line: 'He parts the oxblood portico curtain holding an ivory bauta, cueing the court one heartbeat ahead of the canal bells.',
  },
  {
    id: 'joker2-venetia',
    jokerId: 'joker-standard-2',
    deckType: 'venetia',
    title: 'Harlequin Joker II · The Canal Courier',
    line: 'He punts silently through morning mist with wax-sealed parchment balanced on his oar blade, delivering salt-cured news.',
  },
  {
    id: 'joker1-adirondack',
    jokerId: 'joker-standard-1',
    deckType: 'adirondack',
    title: 'Grand Joker I · Ratirón:taks',
    line: 'He leaves one curl of white-pine inner bark beside the surveyor’s compass, reminding the table how long winter holds the peaks.',
  },
  {
    id: 'joker2-adirondack',
    jokerId: 'joker-standard-2',
    deckType: 'adirondack',
    title: 'Harlequin Joker II · Partridge of Ahkwesáhsne',
    line: 'From a mossy birch log beyond the lean-to, a hollow wing-roll drums across the clearing until every court hand goes still.',
  },
  {
    id: 'joker1-thousand-islands',
    jokerId: 'joker-standard-1',
    deckType: 'thousand-islands',
    title: 'Grand Joker I · The River Skiff',
    line: 'A double-ended cedar guide skiff bumps lightly against the piling, leaving one wet cork float and a bamboo rod beside the trick.',
  },
  {
    id: 'joker2-thousand-islands',
    jokerId: 'joker-standard-2',
    deckType: 'thousand-islands',
    title: 'Harlequin Joker II · The Channel Light',
    line: 'Whitewashed island stone throws a slow brass beam across the shoals, catching every river creature between red and green buoys.',
  },
  {
    id: 'joker1-cimarron',
    jokerId: 'joker-standard-1',
    deckType: 'cimarron',
    title: 'Grand Joker I · Hourglass Raven',
    line: 'He drops a brass trail bell beside the turned hourglass as turquoise sand spills straight over the red mesa rim.',
  },
  {
    id: 'joker2-cimarron',
    jokerId: 'joker-standard-2',
    deckType: 'cimarron',
    title: 'Harlequin Joker II · Mirage Boot',
    line: 'A floral leather boot hovers in desert shimmer, spilling prickly-pear blooms and silver rowel chimes across the baize.',
  },
  {
    id: 'joker1-tarija',
    jokerId: 'joker-standard-1',
    deckType: 'tarija',
    title: 'Grand Joker I · El Diablo Chapaco',
    line: 'Slipping beneath bright aguayo banners with sweet basil in his cuff, he turns a solemn plaza tally into Carnaval laughter.',
  },
  {
    id: 'joker2-tarija',
    jokerId: 'joker-standard-2',
    deckType: 'tarija',
    title: 'Harlequin Joker II · La Alpaca T’ika',
    line: 'She shakes bright cochineal and saffron ear-tassels along the high pass, tying herd, weaver, and mountain back into one hand.',
  },
  {
    id: 'joker1-la-tigra',
    jokerId: 'joker-standard-1',
    deckType: 'la-tigra',
    title: 'Grand Joker I · El Mono Araña',
    line: 'Swinging through mossy mahogany boughs, he shakes rain-heavy orchids loose and rings carved cedar bells down through the fog.',
  },
  {
    id: 'joker2-la-tigra',
    jokerId: 'joker-standard-2',
    deckType: 'la-tigra',
    title: 'Harlequin Joker II · El Colibrí Esmeralda',
    line: 'A sudden green flash hovers inside the golden rain-prism, turning every quiet court secret before vanishing into the ferns.',
  },
  {
    id: 'joker1-mizan',
    jokerId: 'joker-standard-1',
    deckType: 'mizan',
    title: 'Grand Joker I · Al-Jabr’s Paradox',
    line: 'A hovering lapis-and-emerald star tips the brass balance off-level over cobalt girih tilework, weighing pure proportion against the empty pan.',
  },
  {
    id: 'joker2-mizan',
    jokerId: 'joker-standard-2',
    deckType: 'mizan',
    title: 'Harlequin Joker II · The Eccentric Shamsa',
    line: 'The pierced-brass rosette slips slightly off its center pin above turquoise strapwork, bending rigid symmetry around a quiet drift.',
  },
  {
    id: 'joker1-ben-day',
    jokerId: 'joker-standard-1',
    deckType: 'ben-day',
    title: 'Grand Joker I · The Wild Panel',
    line: 'A faceless diamond-check mask and bowtie burst through jagged comic-panel borders, trailing halftone shockwaves across the deal.',
  },
  {
    id: 'joker2-ben-day',
    jokerId: 'joker-standard-2',
    deckType: 'ben-day',
    title: 'Harlequin Joker II · Plot Twist!',
    line: 'A tilted exclamation mark drops beside an overturned ink bottle, splashing glossy black ink across the table’s speed-lines.',
  },
  {
    id: 'joker1-masorah',
    jokerId: 'joker-standard-1',
    deckType: 'masorah',
    title: 'Grand Joker I · The Master Sofer',
    line: 'He pauses with an oblique goose quill hovering above scraped klaf, waiting for every loose word at the table to stand counted.',
  },
  {
    id: 'joker2-masorah',
    jokerId: 'joker-standard-2',
    deckType: 'masorah',
    title: 'Harlequin Joker II · Keeper of the Rimonim',
    line: 'Chased silver bells chime once against dry cedar rollers, reminding the court which marginal lines remain unsealed.',
  },
  {
    id: 'joker1-harvey',
    jokerId: 'joker-standard-1',
    deckType: 'harvey',
    title: 'Grand Joker I · The Quilt Piecer',
    line: 'He draws beeswaxed linen thread through two stray silk corners, stitching rival hands cleanly into one shared seam.',
  },
  {
    id: 'joker2-harvey',
    jokerId: 'joker-standard-2',
    deckType: 'harvey',
    title: 'Harlequin Joker II · The Silk Dyer',
    line: 'He hangs one damp eight-stripe swatch over the edge of the felt, letting natural rose and indigo shift the room’s light.',
  },
  {
    id: 'joker1-quiet-hours',
    jokerId: 'joker-standard-1',
    deckType: 'quiet-hours',
    title: 'Grand Joker I · The Lantern Keeper',
    line: 'One warm amber glass bud drifts across the midnight linen, coaxing hidden conservatory deals open past eleven.',
  },
  {
    id: 'joker2-quiet-hours',
    jokerId: 'joker-standard-2',
    deckType: 'quiet-hours',
    title: 'Harlequin Joker II · The Night Vine',
    line: 'Gilt tendrils curl silently beneath the saucers, tying two quiet court chairs together before the parlor wakes.',
  },
  {
    id: 'joker1-wilder',
    jokerId: 'joker-standard-1',
    deckType: 'wilder',
    title: 'Grand Joker I · The Fawn of Bramble',
    line: 'A spotted fawn stays motionless inside deep moss beneath blackberry thorns until the whole meadow lowers its voice.',
  },
  {
    id: 'joker2-wilder',
    jokerId: 'joker-standard-2',
    deckType: 'wilder',
    title: 'Harlequin Joker II · The Forest Piper',
    line: 'Low reed notes drift from the fallen alder bridge, calling scattered hedgerow courts back toward the dusk clearing.',
  },
  {
    id: 'joker1-grimm',
    jokerId: 'joker-standard-1',
    deckType: 'grimm',
    title: 'Grand Joker I · The Lantern Keeper',
    line: 'A smoke-stained tallow lantern swings through spruce fog, illuminating one blackthorn footpath that closes behind the deal.',
  },
  {
    id: 'joker2-grimm',
    jokerId: 'joker-standard-2',
    deckType: 'grimm',
    title: 'Harlequin Joker II · The Hollow Key',
    line: 'Dark iron turns smoothly inside a silent lockplate, opening a forgotten bargain whose door burned down a century ago.',
  },
  {
    id: 'joker1-sweetgrass',
    jokerId: 'joker-standard-1',
    deckType: 'sweetgrass',
    title: 'Grand Joker I · The Basket Maker',
    line: 'A fresh black-ash splint tightens across the birchbark table, binding every court figure back to harvest measure.',
  },
  {
    id: 'joker2-sweetgrass',
    jokerId: 'joker-standard-2',
    deckType: 'sweetgrass',
    title: 'Harlequin Joker II · The Three-Sisters Keeper',
    line: 'Flint corn, pole bean, and squash seed settle into the same mound, reminding the table no voice stands alone.',
  },
  {
    id: 'joker1-wonderland',
    jokerId: 'joker-standard-1',
    deckType: 'wonderland',
    title: 'Grand Joker I · The Engraver',
    line: 'A sharp burin shaves boxwood dust onto the felt, reversing two parlor doors before the host can pour tea.',
  },
  {
    id: 'joker2-wonderland',
    jokerId: 'joker-standard-2',
    deckType: 'wonderland',
    title: 'Harlequin Joker II · The Looking-Glass Clockmaker',
    line: 'A brass escapement clicks three ticks backward beneath the hedge, handing the court an uncounted minute.',
  },
  {
    id: 'joker1-edo',
    jokerId: 'joker-standard-1',
    deckType: 'edo',
    title: 'Grand Joker I · Midnight Watchman',
    line: 'Seasoned oak clackers sound twice beneath rain-dark eaves, halting every ledger broker until the watch clears.',
  },
  {
    id: 'joker2-edo',
    jokerId: 'joker-standard-2',
    deckType: 'edo',
    title: 'Harlequin Joker II · Rain-Eave Lantern',
    line: 'Warm oiled washi sways above black canal water, flashing mother-of-pearl across whichever secret lies nearest the edge.',
  },
  {
    id: 'joker1-providence',
    jokerId: 'joker-standard-1',
    deckType: 'providence',
    title: 'Grand Joker I · The Broadsheet Devil',
    line: 'An unnumbered rag-paper proof drops still wet onto the baize, printing the clause the parlor hoped to skip.',
  },
  {
    id: 'joker2-providence',
    jokerId: 'joker-standard-2',
    deckType: 'providence',
    title: 'Harlequin Joker II · The Weir-Keeper',
    line: 'Cedar stakes bob once inside Narragansett cordgrass, warning every gilded hand that slack tide is turning.',
  },
  {
    id: 'joker1-observatory-52',
    jokerId: 'joker-standard-1',
    deckType: 'observatory-52',
    title: 'Grand Joker I · The Trajectory Clerk',
    line: 'A punched data card slides beneath the brass rule, flagging an unscheduled transit straight across the court’s spread.',
  },
  {
    id: 'joker2-observatory-52',
    jokerId: 'joker-standard-2',
    deckType: 'observatory-52',
    title: 'Harlequin Joker II · Echoes on the Dish',
    line: 'A faint return ripples across the green cathode grid, pulling every gaze off the drafting table toward the mesa rim.',
  },
  {
    id: 'joker1-encore',
    jokerId: 'joker-standard-1',
    deckType: 'encore',
    title: 'Grand Joker I · The Spotlight Blade',
    line: 'Twin silvered stage-blades ring once beneath curved giwa eaves, cutting an unscripted encore into the final act.',
  },
  {
    id: 'joker2-encore',
    jokerId: 'joker-standard-2',
    deckType: 'encore',
    title: 'Harlequin Joker II · The Silk Norigae',
    line: 'A jade-weighted tassel sways past translucent changhoji screens, holding the curtain open for one last bow.',
  },
  {
    id: 'joker1-audubon',
    jokerId: 'joker-standard-1',
    deckType: 'audubon',
    title: 'Grand Joker I · The Marsh Naturalist',
    line: 'A cypress skiff pauses without a ripple beside the cattails, sketching every wing on the table before it lifts.',
  },
  {
    id: 'joker2-audubon',
    jokerId: 'joker-standard-2',
    deckType: 'audubon',
    title: 'Harlequin Joker II · The Plumage Keeper',
    line: 'A single shed swan quill lands on laid rag paper, resetting the watercolor wash across the whole spread.',
  },
  {
    id: 'joker1-amenhotep',
    jokerId: 'joker-standard-1',
    deckType: 'amenhotep',
    title: 'Grand Joker I · The Scarab Carver',
    line: 'Drilled lapis lazuli snaps flush into beaten gold cloisonné, sealing an older temple decree over fresh ink.',
  },
  {
    id: 'joker2-amenhotep',
    jokerId: 'joker-standard-2',
    deckType: 'amenhotep',
    title: 'Harlequin Joker II · Keeper of the Nilometer',
    line: 'Chalk scrapes one cubit higher on wet limestone stairs, shifting every grain tally and bargain on the table.',
  },
  {
    id: 'joker1-urnes',
    jokerId: 'joker-standard-1',
    deckType: 'urnes',
    title: 'Grand Joker I · The Timber Wright',
    line: 'The flat of a broadaxe taps smoked pine twice, exposing every hollow promise before the gable frame locks.',
  },
  {
    id: 'joker2-urnes',
    jokerId: 'joker-standard-2',
    deckType: 'urnes',
    title: 'Harlequin Joker II · The Iron Riveter',
    line: 'A glowing bog-iron shank clinches tight through oak hinge-straps, holding the court fast through coastal sleet.',
  },
  {
    id: 'joker1-any',
    jokerId: 'joker-standard-1',
    deckType: 'any',
    title: 'Grand Joker I · Keeper’s Margin',
    line: 'He lifts a brass bell from the finished hand and lets the court decide who owes the next round.',
  },
  {
    id: 'joker2-any',
    jokerId: 'joker-standard-2',
    deckType: 'any',
    title: 'Harlequin Joker II · Keeper’s Lantern',
    line: 'When the last glass dries, he steps out from under the rail to straighten the court’s unfiled business.',
  },
] as const;

export const MARKED_HANDS: readonly MarkedHand[] = [
  {
    id: 'hand-euchre-midnight',
    deckType: 'euchre',
    title: 'Midnight at the Plumwood Table',
    subtitle: 'Victorian · Euchre 24 · Five-Card Parlor Sequence',
    epigraph: 'Four chairs set for supper. One spare key dropped in porcelain. Sixty minutes bought outright.',
    beats: [
      {
        cardId: 'euc-spades-10',
        heading: 'I · Ten O’Clock in Porcelain',
        beat: 'The narrow brass key slips beneath the sugar before anyone reaches for the cream. No spoon clinks.',
      },
      {
        cardId: 'euc-spades-j',
        heading: 'II · Silas Pike Crosses the Landing',
        beat: 'Clubs turns trump, and Silas steps next door with the spare key tucked inside his wool cuff.',
      },
      {
        cardId: 'euc-diamonds-q',
        heading: 'III · Clara Flint Settles the Bill',
        beat: 'Clara opens her velvet box and lays the uncut garnet from her unbought ring onto the brass caliper.',
      },
      {
        cardId: 'euc-hearts-k',
        heading: 'IV · August Lark Cuts In',
        beat: 'Kit drops the piano into a warmer key. August raises rye to his widow, and for one trick the glass holds light.',
      },
      {
        cardId: 'euc-hearts-a',
        heading: 'V · After the Waltz',
        beat: 'By dawn the mantel clock runs straight again. Only one pale water ring on the mahogany lid keeps the record.',
      },
    ],
  },
  {
    id: 'hand-euchre-thirteenth',
    deckType: 'euchre',
    title: 'The Thirteenth Chime',
    subtitle: 'Victorian · Euchre 24 · Four-Card Clockwork Study',
    epigraph: 'Doctor Bell closed the register at eleven sharp. The clock had other instructions.',
    beats: [
      {
        cardId: 'euc-spades-k',
        heading: 'I · Eleven Certified',
        beat: 'Doctor Bell inks the hour dead, snaps his watch case shut, and expects the parlor to settle.',
      },
      {
        cardId: 'euc-clubs-j',
        heading: 'II · Robin Moss Pins the Hairspring',
        beat: 'Inside his father’s plumwood case, Robin seats a second hairspring onto the brass minute shaft.',
      },
      {
        cardId: 'euc-spades-q',
        heading: 'III · Mrs. Vale Keeps Count',
        beat: 'Behind her black silk fan, Mrs. Vale counts twelve strokes without blinking—and holds her breath for thirteen.',
      },
      {
        cardId: 'euc-spades-a',
        heading: 'IV · Half a Beat Slow',
        beat: 'The minute hand stands upright in the keyhole, buying the Larks one unhurried turn across the rug.',
      },
    ],
  },
  {
    id: 'hand-standard-channel',
    deckType: 'standard',
    title: 'The Dry Channel',
    subtitle: 'French · Standard 52 · Four-Card Survey',
    epigraph: 'Before the river dropped below the timberline, four hands signed four different maps.',
    beats: [
      {
        cardId: 'std-spades-q',
        heading: 'I · The Ferrule Mark',
        beat: 'Amané drives a dark ferrule straight through the survey parchment; cold river water rises across the boardroom slate.',
      },
      {
        cardId: 'std-diamonds-j',
        heading: 'II · The Rain Nib',
        beat: 'Perrin tucks the stiff iron-gall quill behind his band—the very nib that deeded away the rain.',
      },
      {
        cardId: 'std-hearts-q',
        heading: 'III · Cotton Stock',
        beat: 'Lady Peony folds the unmailed answer into heavy stock, letting the ink dry sharp through five winters.',
      },
      {
        cardId: 'std-spades-k',
        heading: 'IV · The Dry Side Up',
        beat: 'After midnight Oren unfolds the district from his ribs and lays the dry bank flat across the baize.',
      },
    ],
  },
  {
    id: 'hand-spanish-six-bolts',
    deckType: 'spanish',
    title: 'Six Bolts at Dusk',
    subtitle: 'Spanish · Baraja 48 · Four-Card Gate Ledger',
    epigraph: 'They built a limestone ring to keep the harbor out. Three seams opened before the mortar cooled.',
    beats: [
      {
        cardId: 'esp-oros-12',
        heading: 'I · The Financed Wall',
        beat: 'Don Baltasar signs for lime and dressed stone, then finds himself paying double for every dispatch from the quay.',
      },
      {
        cardId: 'esp-copas-1',
        heading: 'II · One Poured Glass Wide',
        beat: 'A quiet mason leaves a single gap in the masonry—calibrated just wide enough for a cup to pass from palm to palm.',
      },
      {
        cardId: 'esp-espadas-11',
        heading: 'III · Heliograph Across the Basin',
        beat: 'Cora angles honed steel toward the western shutters, sending one clean flash over the rooftops.',
      },
      {
        cardId: 'esp-bastos-11',
        heading: 'IV · Unlatched at Dusk',
        beat: 'Sancho rides out under woodsmoke with a pruned oak stick and leaves an unlocked iron gate behind him.',
      },
    ],
  },
  {
    id: 'hand-tarot-observatory',
    deckType: 'tarot',
    title: 'After the Observatory Dome',
    subtitle: 'Arcadian · Tarot 78 · Four-Card Night Spread',
    epigraph: 'Once the copper dome split, the back bar had the clearest view of the bay.',
    beats: [
      {
        cardId: 'tarot-major-16',
        heading: 'I · The Split Dome',
        beat: 'The strike parts the observatory roof cleanly along its rivet line; for the first time, the harbor beacon reaches the bar.',
      },
      {
        cardId: 'tarot-wands-q',
        heading: 'II · The Reading Lamp',
        beat: 'Marisol tilts her brass hood toward the quietest chair in the gallery and lets the cards speak first.',
      },
      {
        cardId: 'tarot-swords-q',
        heading: 'III · One Struck Adjective',
        beat: 'Vera draws a neat line through a single word in the margin; by noon twelve sealed doors stand ajar.',
      },
      {
        cardId: 'tarot-major-21',
        heading: 'IV · Beneath the Chip',
        beat: 'You lift the weighted chip that held your seat and find the blueprint of every parlor room you missed.',
      },
    ],
  },
  {
    id: 'hand-thoth-meridian',
    deckType: 'thoth',
    title: 'The Noon Alignment',
    subtitle: 'Ferriss · Thoth 78 · Four-Card Meridian Study',
    epigraph: 'Twelve brass petals opened at zenith. For one hour, not a single table in the conservatory cast a shadow.',
    beats: [
      {
        cardId: 'thoth-major-19',
        heading: 'I · Twelve Petals Open',
        beat: 'The Heliostat locks onto zenith; noon pours straight down the atrium shaft until every compass line glows brass.',
      },
      {
        cardId: 'thoth-wands-pn',
        heading: 'II · Helios Signs in Amber',
        beat: 'Driving his mirrored chariot across the upper ridge, Helios catches the flare and brands the day’s kiln charter.',
      },
      {
        cardId: 'thoth-swords-q',
        heading: 'III · Clarity Turns Her Lens',
        beat: 'Under the shadowless skylight, Clarity strips two florid clauses away until only the load-bearing beam remains.',
      },
      {
        cardId: 'thoth-major-21',
        heading: 'IV · The Completed Ring',
        beat: 'Ink settles indigo along the outer ring; every loose thread from kiln, cistern, and mint returns to the center pin.',
      },
    ],
  },
  {
    id: 'hand-venetia-carnival',
    deckType: 'venetia',
    title: 'Salt-Cured Dispatches',
    subtitle: 'Venetia · Bauta Tarot 78 · Four-Card Lagoon Night',
    epigraph: 'Behind oxblood curtains and twin watchtowers, gold and brine settle their accounts before sunrise.',
    beats: [
      {
        cardId: 'bauta-major-2',
        heading: 'I · Behind Oxblood Damask',
        beat: 'Between twin porphyry columns, the unsealed folio opens just wide enough to check one stamped assay mark.',
      },
      {
        cardId: 'bauta-page-pentacles',
        heading: 'II · Northern Daylight',
        beat: 'The Mint Clerk tilts a newly struck compass-star ducat toward the San Marco window and seals the leather pouch.',
      },
      {
        cardId: 'bauta-knight-cups',
        heading: 'III · Across Marshstone Mist',
        beat: 'Lifting his covered verdigris chalice above reed beds, the Envoy rides steadily down the damp causeway.',
      },
      {
        cardId: 'bauta-major-18',
        heading: 'IV · Twin Watchtowers',
        beat: 'Amber crescent ripples double along the midnight canal, showing the dry landing to whoever read the tide right.',
      },
    ],
  },
  {
    id: 'hand-adirondack-winter',
    deckType: 'adirondack',
    title: 'Before the Passes Close',
    subtitle: 'Adirondack · Standard 52 · Four-Card Lampblack Study',
    epigraph: 'White granite remembers winter first. Four watchers read the timberline before the lakes lock shut.',
    beats: [
      {
        cardId: 'adk-spades-a',
        heading: 'I · Wawôbadenik',
        beat: 'Quartz-lit granite lifts crisp above the white-pine line as the first November chill drops off the ridge.',
      },
      {
        cardId: 'adk-spades-q',
        heading: 'II · Updrafts on the Crag',
        beat: 'The Ridge-Keeper tracks common ravens banking over bare stone and calls the shift down through the eastern passes.',
      },
      {
        cardId: 'adk-clubs-q',
        heading: 'III · Black-Ash Splints',
        beat: 'Along the shaded wetland edge, the Basketmaker pounds fresh annual rings into supple splints before freeze-up.',
      },
      {
        cardId: 'adk-hearts-k',
        heading: 'IV · Dusk on Pitawbagw',
        beat: 'Checkered plumage drifts across dark water; one long loon call closes the lake beneath curled birch scrolls.',
      },
    ],
  },
  {
    id: 'hand-ti-narrows',
    deckType: 'thousand-islands',
    title: 'Slack Water on the St. Lawrence',
    subtitle: 'Thousand Islands · Standard 52 · Four-Card River Crossing',
    epigraph: 'Between granite shoal and steel-arch span, every channel current keeps its own quiet watch.',
    beats: [
      {
        cardId: 'ti-spades-a',
        heading: 'I · Beneath the Span',
        beat: 'Teal channel water coils past the carved cedar skiff oar as autumn maples drop crimson leaves into the wake.',
      },
      {
        cardId: 'ti-spades-k',
        heading: 'II · Monarch of the Reeds',
        beat: 'The Great Blue Heron holds motionless beside the lee marsh, reading every turn of eddy before the ferry clears.',
      },
      {
        cardId: 'ti-hearts-k',
        heading: 'III · Boathouse Pilings',
        beat: 'Under glowing brass river lanterns, Northern River Otters weave clean arcs along braided hemp mooring lines.',
      },
      {
        cardId: 'ti-diamonds-a',
        heading: 'IV · Martello Sightline',
        beat: 'Weathered Kingston limestone frames the Wolfe Island ferry wake as red and green buoys steady the twilight crossing.',
      },
    ],
  },
  {
    id: 'hand-cimarron-tooth',
    deckType: 'cimarron',
    title: 'Beneath the Tooth of Time',
    subtitle: 'Cimarron · Standard 52 · Four-Card High-Desert Night',
    epigraph: 'When midday mirage melts the brass dial, four watchers steer the mesa by starfield and piñon smoke.',
    beats: [
      {
        cardId: 'cim-diamonds-a',
        heading: 'I · Cerrillos Turquoise',
        beat: 'Faceted turquoise opens onto the Tooth of Time beneath a peeled starfield sky and drifting sage sprigs.',
      },
      {
        cardId: 'cim-spades-j',
        heading: 'II · Tin Canteen River',
        beat: 'Pronghorn Scout rings his brass trail bells and pours starry water across red-mesa slabs to mark the switchback.',
      },
      {
        cardId: 'cim-hearts-j',
        heading: 'III · Piñon & Camp Wick',
        beat: 'Lantern Runner raises a warm brass camp wick beside golden aspen leaves so the draw stays clear past moonset.',
      },
      {
        cardId: 'cim-diamonds-k',
        heading: 'IV · The Canyon Halo',
        beat: 'Canyon Horologist turns his bighorn compass-rose timepiece, holding thin-air midnight steady over sandstone shelves.',
      },
    ],
  },
  {
    id: 'hand-tarija-carnaval',
    deckType: 'tarija',
    title: 'From Illimani to the Plaza',
    subtitle: 'Tarija · Baraja 48 · Four-Card Cordillera & Valley Sequence',
    epigraph: 'What begins in starlight and backstrap indigo ends in sweet basil, peaches, and cow-horn song.',
    beats: [
      {
        cardId: 'tar-oros-12',
        heading: 'I · The Southern Cross',
        beat: 'From terraced highland stone, Pachakuti Apaza charts the winter Chakana turning clear above the frost line.',
      },
      {
        cardId: 'tar-espadas-11',
        heading: 'II · Indigo & Cochineal',
        beat: 'Killa Quispe counts stepped mountain ridges across her backstrap loom, binding glacier trails into heirloom wool.',
      },
      {
        cardId: 'tar-copas-11',
        heading: 'III · Basket of Sweet Basil',
        beat: 'In tilted chapaca hat and embroidered shawl, Valeria Castellanos carries ribboned peaches through Tarija’s sunny plaza.',
      },
      {
        cardId: 'tar-copas-12',
        heading: 'IV · Erke & Caja',
        beat: 'Don Lisandro balances the sweeping cow-horn erke across his shoulder and calls the whole Guadalquivir valley into song.',
      },
    ],
  },
  {
    id: 'hand-la-tigra-ridge',
    deckType: 'la-tigra',
    title: 'When Fog Parts Over El Hatillo',
    subtitle: 'La Tigra · Standard 52 · Four-Card Cloud-Forest Study',
    epigraph: 'For three brief minutes in late afternoon, volcanic light drops straight through the mahogany canopy.',
    beats: [
      {
        cardId: 'ltg-spades-a',
        heading: 'I · Twin Plumes in Mist',
        beat: 'A Resplendent Quetzal settles along mossy mahogany while twin emerald tail plumes trail into El Hatillo ridge fog.',
      },
      {
        cardId: 'ltg-spades-q',
        heading: 'II · The Linen Herbarium',
        beat: 'Doña Marisol presses damp tree-fern fronds beneath strangler figs, cataloging bromeliads before the light shifts.',
      },
      {
        cardId: 'ltg-diamonds-q',
        heading: 'III · The Cobalt Prism',
        beat: 'Elena Suazo turns her faceted brass-and-cobalt rain prism into the sun-shaft breaking over woven canopy vines.',
      },
      {
        cardId: 'ltg-clubs-k',
        heading: 'IV · Sovereign of the Mist',
        beat: 'Crowned in living moss and ancient stone, El Sisimite keeps the untouched upper grove silent as fog closes again.',
      },
    ],
  },
  {
    id: 'hand-mizan-wisdom',
    deckType: 'mizan',
    title: 'The Courtyard Meridian',
    subtitle: 'Mīzān · Abbasid Baraja 48 · Four-Card Study in Measure',
    epigraph: 'No image, no letter—only struck gold, scored plaster, quiet water, and cedar joinery holding level at noon.',
    beats: [
      {
        cardId: 'miz-oros-1',
        heading: 'I · Twelve-Fold Dinar',
        beat: 'Newly minted gold settles inside plaster girih strapwork, awaiting the silk-hung brass pans of the assay table.',
      },
      {
        cardId: 'miz-espadas-11',
        heading: 'II · The Damascus Dividers',
        beat: 'Gold-inlaid steel legs step equal chords across damp lime plaster until twelve-pointed stars lock cleanly round the vault.',
      },
      {
        cardId: 'miz-copas-12',
        heading: 'III · The Courtyard Fountain',
        beat: 'One clear spring splits down four lapis-tiled channels, mirroring the quiet muqarnas arches overhead.',
      },
      {
        cardId: 'miz-bastos-12',
        heading: 'IV · The Library Pier',
        beat: 'Through dry-fitted cedar latticework, noon shadow crosses the brick shelves where leather-bound star tables rest.',
      },
    ],
  },
  {
    id: 'hand-benday-presslock',
    deckType: 'ben-day',
    title: 'Thursday Print Lock',
    subtitle: 'Ben-Day · Golden Age Tarot 78 · Four-Panel Sequence',
    epigraph: 'Four registration pins, eight-power brass glass, and sixty seconds before the rotary press shakes the whole block.',
    beats: [
      {
        cardId: 'bnd-major-1',
        heading: 'I · The Color Separator',
        beat: 'Cyan, magenta, yellow, and black click onto four brass pins until flat ink snaps into crisp comic depth.',
      },
      {
        cardId: 'bnd-pentacles-p',
        heading: 'II · Loupe at the Stone',
        beat: 'Loupe checks every Ben-Day rosette under eight-power glass and taps the zinc crate twice for lockup.',
      },
      {
        cardId: 'bnd-swords-kn',
        heading: 'III · Morning Extra',
        beat: 'Jetstream banks past clock-tower gargoyles in his winged helm, clearing the skyline ahead of the dawn streetcar.',
      },
      {
        cardId: 'bnd-major-21',
        heading: 'IV · The Final Proof',
        beat: 'Trimmed to the crop marks and approved in grease pencil, the closing splash page carries the winged house seal.',
      },
    ],
  },
  {
    id: 'hand-masorah-scriptorium',
    deckType: 'masorah',
    title: 'Measure Kept Without Names',
    subtitle: 'Masorah · Standard 52 · Four-Card Klaf Study',
    epigraph: 'Scraped calfskin, sootless olive flame, ground lapis, and dry cedar holding generations of ink unbroken.',
    beats: [
      {
        cardId: 'mas-spades-q',
        heading: 'I · North Window Klaf',
        beat: 'Mistress of the Klaf lifts fresh calfskin to the cool north light, accepting only skin with calm, even grain.',
      },
      {
        cardId: 'mas-diamonds-j',
        heading: 'II · Border Lacework',
        beat: 'With a razor-slit reed, the Margin Micrographer braids dense textual notes into interlocking geometric knots.',
      },
      {
        cardId: 'mas-hearts-q',
        heading: 'III · Burnished Pomegranates',
        beat: 'Breathing gently onto bole-sized vellum, the Gilder polishes split pomegranates bright with an agate tooth.',
      },
      {
        cardId: 'mas-clubs-k',
        heading: 'IV · Chased Silver Hinges',
        beat: 'Before winter damp climbs the stone floor, the Keeper clasps the finished folio tight inside dry cedar boards.',
      },
    ],
  },
  {
    id: 'hand-harvey-eight-stripes',
    deckType: 'harvey',
    title: 'Eight Stripes in Morning Fog',
    subtitle: 'Harvey · Quilt & Silk Tarot 78 · Four-Card Loom Sequence',
    epigraph: 'Root, flower, leaf, and heartwood cooled in stoneware—stitched onto charcoal linen to outlast a century.',
    beats: [
      {
        cardId: 'hrv-major-14',
        heading: 'I · The Eight-Vat Blend',
        beat: 'Madder, marigold, woad, and logwood cool side by side until eight calm natural dyes answer one another.',
      },
      {
        cardId: 'hrv-swords-p',
        heading: 'II · Mitered Bias',
        beat: 'Shears chalks crisp quarter-inch seams across slubbed charcoal cloth so every silk diamond lies flat without twist.',
      },
      {
        cardId: 'hrv-major-19',
        heading: 'III · The Castro Morning',
        beat: 'Salt sunlight lifts off the bay onto hanging hand-dyed banners before Twin Peaks fog rolls back across the street.',
      },
      {
        cardId: 'hrv-major-21',
        heading: 'IV · The Bound Heirloom',
        beat: 'Anchored in chevron binding and beeswaxed running stitch, the starburst folds cleanly for the hands still to come.',
      },
    ],
  },
  {
    id: 'hand-quiet-hours-eleven',
    deckType: 'quiet-hours',
    title: 'The Conservatory Past Eleven',
    subtitle: 'Quiet Hours · Standard 52 · Four-Card Nocturne',
    epigraph: 'Once the last parlor candle dims, amber fruit, blue hydrangea, and starlight keep the house awake.',
    beats: [
      {
        cardId: 'qhr-spades-j',
        heading: 'I · Dimmed Sconces',
        beat: 'Wick-Snuffer glides down the corridor in felt slippers until every parlor flame settles to a quiet bead.',
      },
      {
        cardId: 'qhr-hearts-k',
        heading: 'II · The Lumenfruit',
        beat: 'Hanging warm on a gilded bough, soft orchard glow spreads across the slate table without striking a single match.',
      },
      {
        cardId: 'qhr-diamonds-q',
        heading: 'III · Cleared Skylight',
        beat: 'Star-Glass wipes mist from the conservatory dome so pinprick constellations hold clear above the dark floorboards.',
      },
      {
        cardId: 'qhr-spades-k',
        heading: 'IV · Midnight Ledger',
        beat: 'Dipping his broad nib in indigo, the Warden records the quiet house notes before the first morning bird calls.',
      },
    ],
  },
  {
    id: 'hand-wilder-bramble',
    deckType: 'wilder',
    title: 'Quiet Clearing at Dusk',
    subtitle: 'Wilder · Standard 52 · Four-Card Woodland Study',
    epigraph: 'Between ancient oak roots and drooping blackberry canes, every small shelter holds through the rain.',
    beats: [
      {
        cardId: 'wld-spades-a',
        heading: 'I · Ancient Oak Crown',
        beat: 'Heavy engraved acorns drop along the shaded thicket edge as warm meadow grass cools toward evening.',
      },
      {
        cardId: 'wld-hearts-q',
        heading: 'II · Beneath Briar Roses',
        beat: 'Mother Thrush settles motionless in her clay-lined cup while wild pink thorns turn stray wings away.',
      },
      {
        cardId: 'wld-clubs-k',
        heading: 'III · The Stone Brook-Weir',
        beat: 'Under early moonlight, Badger clears fallen twigs from the weir so mossy bank tunnels stay firm and dry.',
      },
      {
        cardId: 'wld-diamonds-k',
        heading: 'IV · Fringed Pale Wings',
        beat: 'Barn Owl drifts silent over dusk clover, counting every quiet rustle from blackberry arch to brook bend.',
      },
    ],
  },
  {
    id: 'hand-grimm-blackthorn',
    deckType: 'grimm',
    title: 'Bargain Under Blackthorn',
    subtitle: 'Grimm · Standard 52 · Four-Card Black Forest Folio',
    epigraph: 'Mutton tallow, bog-quenched iron, oak-gall ink, and a lockplate filed by candlelight.',
    beats: [
      {
        cardId: 'grm-hearts-a',
        heading: 'I · Oxblood & Tallow',
        beat: 'A wild oxblood rose opens beside a dripping taper, drawing silent moths out of wet spruce fog.',
      },
      {
        cardId: 'grm-spades-q',
        heading: 'II · Filed Tumblers',
        beat: 'Mistress of the Lockplate cuts fresh iron wards by candlelight so no wandering skeleton key opens the gate.',
      },
      {
        cardId: 'grm-clubs-q',
        heading: 'III · Oak-Gall Ink',
        beat: 'Root-Witch of the Spruce brews bitter roots and curled oak galls into dark ink that endures a century of damp.',
      },
      {
        cardId: 'grm-diamonds-k',
        heading: 'IV · Iron Corners',
        beat: 'Keeper of the Folio snaps bog-quenched clasps shut over fresh vellum leaves, sealing the night’s pact till thaw.',
      },
    ],
  },
  {
    id: 'hand-sweetgrass-harvest',
    deckType: 'sweetgrass',
    title: 'Half the Stand Left Standing',
    subtitle: 'Sweetgrass · Tarot 78 · Four-Card Woodland Year',
    epigraph: 'From March sap troughs to October seed drawers, every hand returns more to the clearing than it takes.',
    beats: [
      {
        cardId: 'swg-major-19',
        heading: 'I · The Sugarbush Thaw',
        beat: 'Clear maple sap rings inside folded birchbark vessels while woodsmoke lifts cleanly through bare sunlit maples.',
      },
      {
        cardId: 'swg-swords-p',
        heading: 'II · Above the Root Crown',
        beat: 'The Sweetgrass Harvester clips bright July blades cleanly and steps away while half the meadow still bends in wind.',
      },
      {
        cardId: 'swg-pentacles-p',
        heading: 'III · Annual Growth Rings',
        beat: 'Stripping pale black-ash ribbons along a wind-felled log, the Splint-Pounder prepares supple walls for harvest baskets.',
      },
      {
        cardId: 'swg-major-21',
        heading: 'IV · The Seed-Keeper’s Ring',
        beat: 'Labeled cotton jars and coiled grass braids close the year’s archive, ready for April loam to warm again.',
      },
    ],
  },
  {
    id: 'hand-wonderland-hedge',
    deckType: 'wonderland',
    title: 'Six O’Clock Behind Boxwood',
    subtitle: 'Wonderland · Standard 52 · Four-Card Parlor Proof',
    epigraph: 'End-grain boxwood, wet carmine petals, a warded brass key, and a balance wheel ticking counter-clockwise.',
    beats: [
      {
        cardId: 'wnd-spades-k',
        heading: 'I · End-Grain Boxwood',
        beat: 'The Boxwood Master lifts a damp galley proof whose cross-hatched stairs vanish straight behind a brass keyhole.',
      },
      {
        cardId: 'wnd-hearts-j',
        heading: 'II · Wet Crimson Lake',
        beat: 'Balancing on his stepladder, the Carmine Painter finishes the last white garden rose just as gravel crunches nearby.',
      },
      {
        cardId: 'wnd-hearts-q',
        heading: 'III · Dark Ceylon Pour',
        beat: 'The Rose-Court Hostess fills six mismatched porcelain cups, settling every croquet dispute before steam fades.',
      },
      {
        cardId: 'wnd-diamonds-k',
        heading: 'IV · Counter-Clockwise Tick',
        beat: 'Setting his engraved brass pocket watch on a checkered tile, the Horologist lets the hedge keep its own steady hour.',
      },
    ],
  },
  {
    id: 'hand-edo-urushi',
    deckType: 'edo',
    title: 'Mirror-Black Before First Watch',
    subtitle: 'Edo · Standard 52 · Four-Card Lacquer Night',
    epigraph: 'Charcoal-polished urushi, cut abalone feathers, vermilion paper glow, and burnished gold along the canal.',
    beats: [
      {
        cardId: 'edo-spades-k',
        heading: 'I · The Humidity Cabinet',
        beat: 'The Urushi Master draws mirror-black resin out of seasoned cedar, polishing until dark sap answers lantern flame.',
      },
      {
        cardId: 'edo-clubs-k',
        heading: 'II · Abalone in Midnight',
        beat: 'The Crane Inlayer sets paper-thin shell feathers inside silver wire so three marsh birds bank across dark bamboo.',
      },
      {
        cardId: 'edo-hearts-j',
        heading: 'III · Oiled Washi Over Water',
        beat: 'Swinging a freshly crest-painted chochin lantern above stone rails, the Chochin Maker stains canal mist vermilion.',
      },
      {
        cardId: 'edo-diamonds-q',
        heading: 'IV · Burnished Crescent',
        beat: 'With a smooth sea-bream tooth tool, the Maki-e Finisher wakes a quiet gold moon above the inlaid reeds.',
      },
    ],
  },
  {
    id: 'hand-providence-fret',
    deckType: 'providence',
    title: 'Sea-Fret Over Narragansett',
    subtitle: 'Providence · Standard 52 · Four-Card Bay Ledger',
    epigraph: 'Quahog shell, cold lead type, granite seawall, and one warm ring of carousel bulbs burning past fog.',
    beats: [
      {
        cardId: 'prov-hearts-q',
        heading: 'I · Woven Coastal Memory',
        beat: 'The Wampum Belt-Keeper reads purple-and-white geometric bands aloud, anchoring coastal covenants older than brick.',
      },
      {
        cardId: 'prov-clubs-j',
        heading: 'II · Cold Lead Verbatim',
        beat: 'Setting upside-down type in brass, the Compositor’s Apprentice locks every line of the bay notice clean onto rag stock.',
      },
      {
        cardId: 'prov-spades-k',
        heading: 'III · Granite Cleats',
        beat: 'Walking the salt-slick seawall in wool, the Harbor Master doubles lines before the southeaster swallows the lighthouse.',
      },
      {
        cardId: 'prov-diamonds-j',
        heading: 'IV · The Boardwalk Ring',
        beat: 'Wiping salt from brass sockets, the Carousel Electrician leaves one warm amber arc glowing through evening fret.',
      },
    ],
  },
  {
    id: 'hand-observatory-zenith',
    deckType: 'observatory-52',
    title: 'Zenith Over Alkali Clay',
    subtitle: 'Observatory 52 · Standard 52 · Four-Card Sidereal Shift',
    epigraph: 'Rouge-polished glass, a sixty-foot white dish, cobalt halftone plates, and dry desert air turning clear.',
    beats: [
      {
        cardId: 'obs-spades-j',
        heading: 'I · Knife-Edge Test',
        beat: 'Down in the cool cellar bay, the Mirror-Grinder clears final rouge dust off the paraboloid secondary glass.',
      },
      {
        cardId: 'obs-spades-q',
        heading: 'II · Azimuth Locked',
        beat: 'The Parabolic Engineer steadies steel gears against dusk canyon wind until the sixty-foot dish holds quiet on target.',
      },
      {
        cardId: 'obs-diamonds-k',
        heading: 'III · Spider-Silk Crosshair',
        beat: 'Through a malachite brass transit tube, the Transit Optician checks the station’s meridian line against bright zenith stars.',
      },
      {
        cardId: 'obs-diamonds-j',
        heading: 'IV · Cobalt Halftone Atlas',
        beat: 'Under heavy lead weights, the Halftone Lithographer pulls folding sky charts crisp enough for every desert field desk.',
      },
    ],
  },
  {
    id: 'hand-encore-curtain',
    deckType: 'encore',
    title: 'One Final Chorus Beneath Giwa Eaves',
    subtitle: 'Midnight Encore · Standard 52 · Four-Card Stagecraft Suite',
    epigraph: 'Curved clay canopy, crushed mother-of-pearl, twin silver blades, and a bamboo baton held in silence.',
    beats: [
      {
        cardId: 'enc-clubs-q',
        heading: 'I · Najeon Proscenium',
        beat: 'Beneath curved pine eaves, the Scenic Lacquerist’s crushed abalone panels wake slowly under warm backstage lamps.',
      },
      {
        cardId: 'enc-hearts-j',
        heading: 'II · Five Quiet Minutes',
        beat: 'The Call-Boy taps crisp wood-block cues past patched changhoji screens until chorus and pit strings sit ready.',
      },
      {
        cardId: 'enc-spades-q',
        heading: 'III · Twin Silver Ring',
        beat: 'Following chalked arcs across dark stage pine, the Sword-Dance Choreographer spins chased blades into clean chime.',
      },
      {
        cardId: 'enc-hearts-k',
        heading: 'IV · Midnight Cadence',
        beat: 'Watching the Leading Soprano’s last held breath, the Orchestra Conductor lets the brass chime die into hush.',
      },
    ],
  },
  {
    id: 'hand-audubon-folio',
    deckType: 'audubon',
    title: 'Double-Elephant Folio at Dawn',
    subtitle: 'Audubon · Standard 52 · Four-Card Marsh Plate',
    epigraph: 'Silent cypress skiff, bitten copper mist, waxy white magnolia, and linen guards sewn inside morocco boards.',
    beats: [
      {
        cardId: 'aud-spades-j',
        heading: 'I · Still Cypress Pole',
        beat: 'Guiding his flatboat through dark reed channels without splashing, the Skiff Poler holds steady beside resting swans.',
      },
      {
        cardId: 'aud-hearts-q',
        heading: 'II · Before Warm Air Curls',
        beat: 'Floating translucent gum-arabic tints onto damp rag, the Magnolia Watercolorist catches the petal’s brief pale blush.',
      },
      {
        cardId: 'aud-spades-q',
        heading: 'III · Smoked Copper Grain',
        beat: 'The Copperplate Etcher lifts pure paper white along the trumpeter wing so slate marsh water feels sharp and cold.',
      },
      {
        cardId: 'aud-diamonds-k',
        heading: 'IV · Half-Morocco Clasp',
        beat: 'Sewing heavy linen guards between freshly tinted sheets, the Folio Binder tucks one shed white feather inside the cover.',
      },
    ],
  },
  {
    id: 'hand-amenhotep-colonnade',
    deckType: 'amenhotep',
    title: 'Decan Watch to Sunken Relief',
    subtitle: 'Amenhotep · Standard 52 · Four-Card Temple Craft',
    epigraph: 'Palm-rib star sights, burnished papyrus sedge, fired turquoise faience, and raking afternoon sun on white stone.',
    beats: [
      {
        cardId: 'amn-spades-q',
        heading: 'I · Notched Merkhet',
        beat: 'From the cool temple parapet, the Star-Clock Watcher aligns rising decans and calls the final watch before dawn.',
      },
      {
        cardId: 'amn-spades-k',
        heading: 'II · Lampblack & Carnelian',
        beat: 'The Chief Temple Scribe ties a freshly burnished papyrus decree in linen cord and stamps red clay clear.',
      },
      {
        cardId: 'amn-diamonds-q',
        heading: 'III · Gold Wire & Faience',
        beat: 'Soldering hair-thin gold bezels, the Gold-Leaf Cloisonnist locks kiln-glazed turquoise flush beside lapis and carnelian.',
      },
      {
        cardId: 'amn-diamonds-k',
        heading: 'IV · Raking Courtyard Shadow',
        beat: 'Following snapped red-ochre grid lines, the Limestone Relief Master sinks clean profiles built to outlast the flood.',
      },
    ],
  },
  {
    id: 'hand-urnes-portal',
    deckType: 'urnes',
    title: 'North Portal Against the Fjord',
    subtitle: 'Urnes · Standard 52 · Four-Card Timber & Iron',
    epigraph: 'Snapped charcoal cords, deep undercut serpents, warm pine-tar, and linseed-quenched iron straps.',
    beats: [
      {
        cardId: 'urn-diamonds-q',
        heading: 'I · Charcoal Figure-Eight',
        beat: 'The Pattern-Chalker snaps symmetrical cords across planed staves so every looping strand knows over from under.',
      },
      {
        cardId: 'urn-clubs-q',
        heading: 'II · Living Knotwork',
        beat: 'Driving slate-honed gouges deep into smoked pine, the Portal-Vine Joiner carves biting serpents clear of leaf shoots.',
      },
      {
        cardId: 'urn-hearts-q',
        heading: 'III · Ash-Pale Bone',
        beat: 'Rubbing pine soot into incised antler, the Bone-Relief Cutter sets a lean leaping stag clean above coiled jaws.',
      },
      {
        cardId: 'urn-spades-q',
        heading: 'IV · Linseed-Quenched Iron',
        beat: 'The Hinge-Strap Smith clinches scrolled bog-iron hardware fast across tarred planks before fjord sleet sweeps inland.',
      },
    ],
  },
] as const;

/**
 * Returns every ledger tie involving `cardId`, oriented from that card's perspective.
 */
export function getRelationshipsForCard(cardId: string): CardTieView[] {
  const result: CardTieView[] = [];
  for (const rel of CARD_RELATIONSHIPS) {
    if (rel.cards[0] === cardId) {
      result.push({
        relationship: rel,
        counterpartId: rel.cards[1],
        stanceLabel: rel.fromLabel,
        counterpartLabel: rel.toLabel,
      });
    } else if (rel.cards[1] === cardId) {
      result.push({
        relationship: rel,
        counterpartId: rel.cards[0],
        stanceLabel: rel.toLabel,
        counterpartLabel: rel.fromLabel,
      });
    }
  }
  return result;
}

/**
 * Filters relationships by deck edition and optional tie category for the Parlor Ledger.
 */
export function getRelationshipsByFilter(
  deckFilter: DeckType | 'all',
  categoryFilter: RelationshipCategory | 'all' = 'all'
): CardRelationship[] {
  return CARD_RELATIONSHIPS.filter((rel) => {
    if (deckFilter !== 'all' && rel.deckType !== deckFilter) return false;
    if (categoryFilter !== 'all' && rel.category !== categoryFilter) return false;
    return true;
  });
}

/**
 * Returns curated Marked Hands filtered by deck (or all decks).
 */
export function getMarkedHands(deckFilter: DeckType | 'all' = 'all'): MarkedHand[] {
  if (deckFilter === 'all') return [...MARKED_HANDS];
  return MARKED_HANDS.filter((hand) => hand.deckType === deckFilter);
}

/**
 * Identifies whether a card is a court portrait figure across any deck edition.
 */
export function isCourtCard(card: PlayingCard): boolean {
  if (card.isJoker || card.isMajorArcana) return false;
  if (
    card.deckType === 'standard' ||
    card.deckType === 'adirondack' ||
    card.deckType === 'thousand-islands' ||
    card.deckType === 'la-tigra' ||
    card.deckType === 'cimarron' ||
    card.deckType === 'quiet-hours' ||
    card.deckType === 'wilder' ||
    card.deckType === 'grimm' ||
    card.deckType === 'wonderland' ||
    card.deckType === 'edo' ||
    card.deckType === 'providence' ||
    card.deckType === 'observatory-52' ||
    card.deckType === 'encore' ||
    card.deckType === 'audubon' ||
    card.deckType === 'amenhotep' ||
    card.deckType === 'urnes' ||
    card.deckType === 'euchre'
  ) {
    return card.numericValue >= 11 && card.numericValue <= 13;
  }
  if (card.deckType === 'spanish' || card.deckType === 'tarija' || card.deckType === 'mizan') {
    return card.numericValue >= 10 && card.numericValue <= 12;
  }
  if (
    isTarotDeck(card.deckType) ||
    card.deckType === 'masorah' ||
    card.deckType === 'harvey' ||
    card.deckType === 'sweetgrass'
  ) {
    return card.numericValue >= 11 && card.numericValue <= 14;
  }
  return false;
}

function resolveJokerRule(
  joker: PlayingCard,
  courtDeckType: DeckType
): JokerInterruptionRule | undefined {
  const isHarlequin =
    joker.jokerVariant === 'harlequin' || joker.id.endsWith('-2');
  const normalizedId: 'joker-standard-1' | 'joker-standard-2' = isHarlequin
    ? 'joker-standard-2'
    : 'joker-standard-1';
  return (
    JOKER_INTERRUPTIONS.find(
      (rule) => rule.jokerId === normalizedId && rule.deckType === courtDeckType
    ) ??
    JOKER_INTERRUPTIONS.find(
      (rule) => rule.jokerId === normalizedId && rule.deckType === 'any'
    )
  );
}

/**
 * Pure table matcher: inspects currently face-up cards on the baize and returns
 * every active character pairing plus any Joker "wild" interruptions beside court cards.
 */
export function findActiveTablePairings(
  drawnItems: ReadonlyArray<{ card: PlayingCard; faceUp: boolean }>
): ActiveTableTiesResult {
  const faceUpById = new Map<string, PlayingCard>();
  const faceUpJokers: PlayingCard[] = [];
  const faceUpCourts: PlayingCard[] = [];

  for (const item of drawnItems) {
    if (!item.faceUp) continue;
    if (!faceUpById.has(item.card.id)) {
      faceUpById.set(item.card.id, item.card);
      if (item.card.isJoker) {
        faceUpJokers.push(item.card);
      } else if (isCourtCard(item.card)) {
        faceUpCourts.push(item.card);
      }
    }
  }

  const pairings: ActiveTablePairing[] = [];
  for (const rel of CARD_RELATIONSHIPS) {
    const cardA = faceUpById.get(rel.cards[0]);
    const cardB = faceUpById.get(rel.cards[1]);
    if (cardA && cardB) {
      pairings.push({
        id: rel.id,
        kind: 'relationship',
        relationship: rel,
        cardA,
        cardB,
      });
    }
  }

  const jokerNotes: ActiveJokerNote[] = [];
  if (faceUpJokers.length > 0 && faceUpCourts.length > 0) {
    const leadCourt = faceUpCourts[0];
    for (const joker of faceUpJokers) {
      const rule = resolveJokerRule(joker, leadCourt.deckType);
      if (rule) {
        jokerNotes.push({
          id: `${rule.id}-${leadCourt.id}`,
          kind: 'joker',
          joker,
          courtCard: leadCourt,
          title: rule.title,
          line: rule.line,
        });
      }
    }
  }

  return {
    pairings,
    jokerNotes,
    totalCount: pairings.length + jokerNotes.length,
  };
}

/**
 * Maps known Riffleroller card ID prefixes to their corresponding DeckType.
 */
export const PREFIX_TO_DECK: Readonly<Record<string, DeckType>> = {
  std: 'standard',
  euc: 'euchre',
  esp: 'spanish',
  tarot: 'tarot',
  thoth: 'thoth',
  bauta: 'venetia',
  adk: 'adirondack',
  ti: 'thousand-islands',
  cim: 'cimarron',
  tar: 'tarija',
  ltg: 'la-tigra',
  miz: 'mizan',
  bnd: 'ben-day',
  mas: 'masorah',
  hrv: 'harvey',
  swg: 'sweetgrass',
  qhr: 'quiet-hours',
  wld: 'wilder',
  grm: 'grimm',
  wnd: 'wonderland',
  edo: 'edo',
  prov: 'providence',
  obs: 'observatory-52',
  enc: 'encore',
  aud: 'audubon',
  amn: 'amenhotep',
  urn: 'urnes',
};

const SUIT_NAME_MAP: Readonly<Record<string, string>> = {
  spades: 'Spades',
  hearts: 'Hearts',
  diamonds: 'Diamonds',
  clubs: 'Clubs',
  oros: 'Oros',
  copas: 'Copas',
  espadas: 'Espadas',
  bastos: 'Bastos',
  wands: 'Wands',
  cups: 'Cups',
  swords: 'Swords',
  pentacles: 'Pentacles',
};

const RANK_NAME_MAP: Readonly<Record<string, string>> = {
  a: 'Ace',
  '1': 'Ace',
  '2': 'Two',
  '3': 'Three',
  '4': 'Four',
  '5': 'Five',
  '6': 'Six',
  '7': 'Seven',
  '8': 'Eight',
  '9': 'Nine',
  '10': 'Ten',
  '11': 'Page',
  '12': 'Knight',
  '13': 'Queen',
  '14': 'King',
  j: 'Jack',
  kn: 'Knight',
  p: 'Page',
  q: 'Queen',
  k: 'King',
};

const BAUTA_MAJOR_TITLES: Readonly<Record<string, string>> = {
  '0': 'Il Matto',
  '1': 'Il Bagatto',
  '2': 'La Papessa',
  '3': 'L’Imperatrice',
  '4': 'L’Imperatore',
  '5': 'Il Papa',
  '6': 'Gli Amanti',
  '7': 'Il Carro',
  '8': 'La Forza',
  '9': 'L’Eremita',
  '10': 'Ruota della Fortuna',
  '11': 'La Giustizia',
  '12': 'L’Appeso',
  '13': 'La Morte',
  '14': 'La Temperanza',
  '15': 'Il Diavolo',
  '16': 'La Torre',
  '17': 'La Stella',
  '18': 'La Luna',
  '19': 'Il Sole',
  '20': 'Il Giudizio',
  '21': 'Il Mondo',
};

const STANDARD_MAJOR_TITLES: Readonly<Record<string, string>> = {
  '0': 'The Fool',
  '1': 'The Magician',
  '2': 'The High Priestess',
  '3': 'The Empress',
  '4': 'The Emperor',
  '5': 'The Hierophant',
  '6': 'The Lovers',
  '7': 'The Chariot',
  '8': 'Strength',
  '9': 'The Hermit',
  '10': 'Wheel of Fortune',
  '11': 'Justice',
  '12': 'The Hanged Man',
  '13': 'Death',
  '14': 'Temperance',
  '15': 'The Devil',
  '16': 'The Tower',
  '17': 'The Star',
  '18': 'The Moon',
  '19': 'The Sun',
  '20': 'Judgement',
  '21': 'The World',
};

export interface CardFallbackDetails {
  cardId: string;
  title: string;
  character?: string;
  deckType: DeckType;
  deckName: string;
  editionSubtitle?: string;
  isGenericTitle: boolean;
  disambiguatedTitle: string;
}

/**
 * Resolves comprehensive human-readable title metadata for any card ID,
 * guaranteeing raw hyphenated slug identifiers never leak into the UI.
 */
export function formatCardFallbackTitle(cardId: string, card?: PlayingCard): CardFallbackDetails {
  const lore = getCardLore(cardId);
  const character = lore?.character;
  const explicitLoreName = lore?.name;
  const explicitCardName = card?.name;

  // Resolve deckType
  let deckType: DeckType = card?.deckType ?? 'standard';
  const parts = cardId.split('-');
  const prefix = parts[0];

  if (!card?.deckType) {
    if (cardId.startsWith('joker-')) {
      const candidate = parts.slice(1, -1).join('-') as DeckType;
      deckType = candidate in PREFIX_TO_DECK ? candidate : (PREFIX_TO_DECK[candidate] ?? 'standard');
    } else if (prefix in PREFIX_TO_DECK) {
      deckType = PREFIX_TO_DECK[prefix];
    }
  }

  let deckName = 'Standard';
  let editionSubtitle: string | undefined;
  try {
    const def = getDeckDefinition(deckType);
    deckName = def.label;
    editionSubtitle = def.contextSubtitle;
  } catch {
    deckName = deckType;
  }

  // Synthesize readable title if explicit name is missing
  let title = character ?? explicitLoreName ?? explicitCardName;

  if (!title) {
    if (cardId.startsWith('joker-')) {
      title = cardId.endsWith('-2') ? 'The Harlequin Joker' : 'The Grand Joker';
    } else if (parts[1] === 'major' && parts[2]) {
      const trumpNum = parts[2];
      title =
        deckType === 'venetia' || prefix === 'bauta'
          ? (BAUTA_MAJOR_TITLES[trumpNum] ?? `Trump ${trumpNum}`)
          : (STANDARD_MAJOR_TITLES[trumpNum] ?? `Trump ${trumpNum}`);
    } else if (parts.length >= 3) {
      const suitRaw = parts[1];
      const rankRaw = parts[2];
      const suit = SUIT_NAME_MAP[suitRaw.toLowerCase()] ?? suitRaw;
      const isSpanishStyle = deckType === 'spanish' || deckType === 'tarija' || deckType === 'mizan';
      const rank =
        isSpanishStyle && (rankRaw === 'a' || rankRaw === '1')
          ? 'As'
          : (RANK_NAME_MAP[rankRaw.toLowerCase()] ?? rankRaw);

      title = isSpanishStyle ? `${rank} de ${suit}` : `${rank} of ${suit}`;
    } else {
      title = cardId
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
    }
  }

  const isGeneric = /^((ace|as|two|three|four|five|six|seven|eight|nine|ten|jack|knight|queen|king|sota|caballo|rey|page)\b)/i.test(
    title
  );

  const disambiguatedTitle = isGeneric
    ? `${deckName} · ${title}`
    : character
    ? `${character} (${deckName})`
    : `${deckName} · ${title}`;

  return {
    cardId,
    title,
    character,
    deckType,
    deckName,
    editionSubtitle,
    isGenericTitle: isGeneric,
    disambiguatedTitle,
  };
}

/**
 * Returns a clean, human-readable display name for any card ID, with optional
 * edition disambiguation for generic titles. Never returns a raw hyphenated slug.
 */
export function getCardDisplayName(
  cardId: string,
  card?: PlayingCard,
  options?: { disambiguate?: boolean }
): string {
  const details = formatCardFallbackTitle(cardId, card);
  if (options?.disambiguate) {
    return details.disambiguatedTitle;
  }
  return details.title;
}

