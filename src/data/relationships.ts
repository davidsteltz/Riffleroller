import { isTarotDeck, type DeckType, type PlayingCard } from '../engine/decks';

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
    line: 'The Solar Lithograph back blinks open across the felt, throwing a wicked brass grin straight across the drafting axis.',
  },
  {
    id: 'joker2-thoth',
    jokerId: 'joker-standard-2',
    deckType: 'thoth',
    title: 'Harlequin Joker II · The Meridian Jester',
    line: 'He aligns his diamond lozenges with the plumbline and sights the court’s quietest debt through one gleaming brass-dot eye.',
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
    card.deckType === 'euchre'
  ) {
    return card.numericValue >= 11 && card.numericValue <= 13;
  }
  if (card.deckType === 'spanish' || card.deckType === 'tarija') {
    return card.numericValue >= 10 && card.numericValue <= 12;
  }
  if (isTarotDeck(card.deckType)) {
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
