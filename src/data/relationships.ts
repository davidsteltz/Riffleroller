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
