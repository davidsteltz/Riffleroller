import type { DeckType } from '../engine/decks';

export interface CardLoreEntry {
  lore: string;
  character?: string;
  name?: string;
}

export const ARCHIVE_EPIGRAPH =
  'The printer swore he cut only what he saw. Asked where he’d seen such things, he turned the deck face down.';

export const DECK_LORE_META: Record<
  DeckType | 'jokers',
  {
    cycleTitle: string;
    suitSubtitles: Record<string, string>;
  }
> = {
  standard: {
    cycleTitle: 'The River That Left Its Bed',
    suitSubtitles: {
      Spades: 'The Bed',
      Hearts: 'The Letters',
      Clubs: 'The Timber',
      Diamonds: 'The Toll',
    },
  },
  adirondack: {
    cycleTitle: 'Ratirón:taks · Notes in Lampblack',
    suitSubtitles: {
      Spades: 'High Peaks & Deep Winter',
      Hearts: 'Lakes, Hearth & Wildlife',
      Clubs: 'Timber & Birch',
      Diamonds: 'Rivers, Ice & Angling',
    },
  },
  'thousand-islands': {
    cycleTitle: 'Les Mille-Îles · Atlas du Fleuve Saint-Laurent',
    suitSubtitles: {
      Spades: 'Pique · Spans & Crossings',
      Hearts: 'Cœur · Great Blue Heron & Marsh',
      Clubs: 'Trèfle · Granite, Pines & Boathouses',
      Diamonds: 'Carreau · Channel, Charts & Rivercraft',
    },
  },
  tarija: {
    cycleTitle: 'La Chura Tarija · Aguayo & Cordillera',
    suitSubtitles: {
      Oros: 'Inti Sun, Coins & Silver',
      Copas: 'Tarija Vineyards & Festivals',
      Espadas: 'High Peaks & Condors',
      Bastos: 'Valley Harvest & Highland Flora',
    },
  },
  'la-tigra': {
    cycleTitle: 'La Tigra de El Hatillo · Cloud Forest & Hardwood',
    suitSubtitles: {
      Spades: 'Cloud Canopy & Hardwood',
      Hearts: 'Winged Jewels & Orchids',
      Clubs: 'Jaguar & Forest Myth',
      Diamonds: 'Mist, Amber & Gold',
    },
  },
  mizan: {
    cycleTitle: 'The Architecture of Wisdom',
    suitSubtitles: {
      Oros: 'Dinars · Coins of Prosperity',
      Copas: 'Goblets · Vessels of Abundance',
      Espadas: 'Scimitars · Blades of Strength',
      Bastos: 'Polo-Sticks · Fellowship & Order',
    },
  },
  edo: {
    cycleTitle: 'Edo · Silk-Road by Midnight Lacquer',
    suitSubtitles: {
      Spades: 'Shadow & Steel',
      Hearts: 'Lantern & Vermilion',
      Clubs: 'Bamboo, Silk & Crane',
      Diamonds: 'Moon, Silk Road & Gold',
    },
  },
  venetia: {
    cycleTitle: 'Venetia · 15th-Century Venetian Tarocchi',
    suitSubtitles: {
      'Major Arcana': 'Fresco, Mask & Procession',
      Wands: 'Turned Walnut & Laurel',
      Cups: 'Verdigris & Gilded Chalice',
      Swords: 'Bell-Tower Forged Steel',
      Pentacles: 'Compass-Star Coin & Silk',
    },
  },
  providence: {
    cycleTitle: 'Providence · Gilded Newport & Wampum Memory',
    suitSubtitles: {
      Spades: 'Slate, Iron & Boundary',
      Hearts: 'Wampum, Diplomacy & Memory',
      Clubs: 'Artisan Print, Brick & Loom',
      Diamonds: 'Conservatory, Glass & Gild',
    },
  },
  cimarron: {
    cycleTitle: 'Cimarron · High Desert to Thin-Air Starfield',
    suitSubtitles: {
      Spades: 'Ridges, Scree & Night Sky',
      Hearts: 'Campfire, Folk & Grit',
      Clubs: 'Desert, Timber & Bison',
      Diamonds: 'Mesa, Turquoise & Horizon',
    },
  },
  masorah: {
    cycleTitle: 'Masorah · Carpet-Page & Klaf Craft',
    suitSubtitles: {
      Spades: 'Parchment, Ink & Crown',
      Hearts: 'Menorah, Pomegranate & Light',
      Clubs: 'Etz Chaim, Cedar & Garden',
      Diamonds: 'Celestial Wheels, Sefirot & Choshen',
    },
  },
  'observatory-52': {
    cycleTitle: 'Observatory · Desert Space-Age Lithograph',
    suitSubtitles: {
      Spades: 'Parabola & Sky',
      Hearts: 'Beacon & Horizon',
      Clubs: 'Geology & Botanicals',
      Diamonds: 'Orbit & Drafting',
    },
  },
  grimm: {
    cycleTitle: 'Folklore · Black Forest Woodcut & Manuscript',
    suitSubtitles: {
      Spades: 'Iron & Thorns',
      Hearts: 'Oxblood & Tallow',
      Clubs: 'Spruce & Oak',
      Diamonds: 'Keys & Moon',
    },
  },
  wonderland: {
    cycleTitle: 'Wonderland · Victorian Pen & Ink',
    suitSubtitles: {
      Spades: 'Keyholes & Ink',
      Hearts: 'Crimson Roses & Tea',
      Clubs: 'Boxwood & Ferns',
      Diamonds: 'Pocket-Watch & Checks',
    },
  },
  encore: {
    cycleTitle: 'Midnight Encore · Najeonchilgi',
    suitSubtitles: {
      Spades: 'Twin Engraved Blades',
      Hearts: 'Peony & Hibiscus',
      Clubs: 'Giwa & Changhoji',
      Diamonds: 'Eunhasu & Maedeup',
    },
  },
  wilder: {
    cycleTitle: 'Wild Motherhood · Fauna & Bramble',
    suitSubtitles: {
      Spades: 'Deep Thickets & Ancient Oaks',
      Hearts: 'Briar Roses & Nesting Songbirds',
      Clubs: 'Mossy Glades & Running Brooks',
      Diamonds: 'Sleeping Fawns & Wild Blackberry',
    },
  },
  'ben-day': {
    cycleTitle: 'Golden Age · Heroes & Halftone',
    suitSubtitles: {
      'Major Arcana': 'Comic Heroic Trumps & Dot Halftone',
      Wands: 'Cadmium Flame & Desert Salamander',
      Cups: 'Cobalt Ocean & Pearl Chalice',
      Swords: 'Pop Orchid & Winged Helm',
      Pentacles: 'Process Amber & Golden Seal',
    },
  },
  'quiet-hours': {
    cycleTitle: 'Quiet Hours · Lumenfruit & Vine',
    suitSubtitles: {
      Spades: 'Midnight Indigo & Stillness',
      Hearts: 'Amber Blossom & Hearthglow',
      Clubs: 'Botanical Scrollwork & Leaf',
      Diamonds: 'Starlight & Small Flowers',
    },
  },
  audubon: {
    cycleTitle: 'Audubon · Swan & Magnolia',
    suitSubtitles: {
      Spades: 'Slate Marsh & Trumpeter Wing',
      Hearts: 'White Magnolia & Pine Cone',
      Clubs: 'Cattail Reeds & Maidenhair',
      Diamonds: 'Sparrow Song & Chart Lines',
    },
  },
  amenhotep: {
    cycleTitle: 'Amenhotep · Scarab & Lotus',
    suitSubtitles: {
      Spades: 'Lapis Scarab & Night Sky',
      Hearts: 'Carnelian & Sun-Burst Seal',
      Clubs: 'Blue Lotus & Papyrus Reed',
      Diamonds: 'Faience Turquoise & Gold',
    },
  },
  urnes: {
    cycleTitle: 'Urnes · Stag & Serpent',
    suitSubtitles: {
      Spades: 'Forged Iron & Raven Wing',
      Hearts: 'Ash Bone & Leaping Stag',
      Clubs: 'Stave Timber & Leaf Vine',
      Diamonds: 'Interlaced Knotwork Ring',
    },
  },
  sweetgrass: {
    cycleTitle: 'Sweetgrass · Braid & Basket',
    suitSubtitles: {
      'Major Arcana': 'Birchbark, Quillwork & Starlight',
      Wands: 'Three Sisters & Goldenrod',
      Cups: 'White Trillium & Wild Strawberry',
      Swords: 'Sweetgrass Braid & Cedar',
      Pentacles: 'Woven Basket & Autumn Leaf',
    },
  },
  harvey: {
    cycleTitle: 'Harvey · Quilt & Silk',
    suitSubtitles: {
      'Major Arcana': 'Compass-Prism & Heirloom Loom',
      Wands: 'Vermilion, Marigold & Saffron Twill',
      Cups: 'Rose-Pink & Muted Turquoise',
      Swords: 'Midnight Indigo & Dusty Plum',
      Pentacles: 'Sage-Emerald, Linen & Brass Stitch',
    },
  },
  hesse: {
    cycleTitle: 'Hesse · Cotton & Line',
    suitSubtitles: {
      'Major Arcana': 'Blind-Deboss & Relief Geometry',
      Wands: 'Tapered Stem & Upward Chevron',
      Cups: 'Open Crescent & Horizontal Line',
      Swords: 'Vertical Needle & Diamond Crossguard',
      Pentacles: 'Concentric Ring & Compass Cross',
    },
  },
  'north-country': {
    cycleTitle: 'North Country · Midnight Winter Cartography',
    suitSubtitles: {
      Spades: 'Black River S-curve & Tug Hill Bluffs',
      Hearts: 'Stone-Wall Pasture & Dairy Silos',
      Clubs: 'Balsam Sprig & Sugar Maple Leaf',
      Diamonds: 'Brass Compass Rose & Frost Rosette',
    },
  },
  euchre: {
    cycleTitle: 'The Stolen Hour',
    suitSubtitles: {
      Spades: 'The Clock',
      Hearts: 'The Last Waltz',
      Clubs: 'The Remedy',
      Diamonds: 'The Price',
    },
  },
  spanish: {
    cycleTitle: 'The City of Six Gates',
    suitSubtitles: {
      Oros: 'The Walls',
      Copas: 'One Opening',
      Espadas: 'Two Openings',
      Bastos: 'Three Openings',
    },
  },
  tarot: {
    cycleTitle: 'The Sky Beneath the Table',
    suitSubtitles: {
      'Major Arcana': 'The Long Way Home',
      Wands: 'The House of Footlights',
      Cups: 'The House by the Sea',
      Swords: 'The Trial of the Wind',
      Pentacles: 'The Ledger’s Almanac',
    },
  },
  thoth: {
    cycleTitle: 'The Brass Meridian',
    suitSubtitles: {
      'Major Arcana': 'The Diagonal Axis',
      Wands: 'The Kiln of Mirrors',
      Cups: 'The Cistern of Indigo',
      Swords: 'The Draftsman’s Gale',
      Disks: 'The Mint of Angles',
    },
  },
  jokers: {
    cycleTitle: 'Keepers of the Gallery',
    suitSubtitles: {
      Grand: 'After Closing',
      Harlequin: 'After Closing',
    },
  },
};

export const BACK_LORE: Record<DeckType, string> = {
  standard: 'Trace either vine far enough and your thumb comes back damp with river ink.',
  adirondack:
    'Charcoal birch, crossed paddles, and a compass needle holding true between twin High Peaks.',
  'thousand-islands':
    'Twin herons lift above the span while a carved cedar wheel holds the St. Lawrence true.',
  tarija:
    'Hand-loomed alpaca, Cordillera cloud, and Bolivianite stitched into burnished saddle leather.',
  'la-tigra':
    'Carved jade fretwork and quetzal plumes part the cloud forest for one thin ring of sky.',
  mizan:
    'Smoked-bronze astrolabe and quiet girih on bone-ivory—where chance meets measure.',
  edo:
    'Cut-shell cranes gleam across mirror-black urushi, banked in waves toward a maki-e heart.',
  venetia:
    'Oxblood velvet parts on canal mist, letting Murano glass catch one clear seam of morning.',
  providence:
    'Quahog wampum rings storm-navy domes where carousel bulbs still glow past the sea fret.',
  cimarron:
    'Tooth of Time holds beneath an ultraviolet sky while turquoise rings warp across sandstone.',
  masorah:
    'Chased silver and gilded pomegranates ring tekhelet lapis on klaf—measure kept without Names.',
  'observatory-52':
    'Cast breeze-blocks and Googie dishes track quiet sky anomalies around a malachite transit.',
  grimm:
    'Blackthorn brambles and tallow lanterns close gently around an iron lockplate after dusk.',
  wonderland:
    'Keyholes open onto staircases and amber tea; only the watch pin keeps time in the hedge.',
  encore:
    'Dokkaebi and white tiger watch beneath curved giwa eaves above a pearlescent lotus heart.',
  wilder:
    'Sleeping fawns and nesting thrushes tuck beneath briar roses around an antique-bronze seal.',
  'ben-day':
    'Magenta and cyan Ben-Day dots lift twin figures past folded scrolls toward a winged seal.',
  'quiet-hours':
    'Gilt vines and pinprick stars gather quietly around one warm lantern bud in deep navy.',
  audubon:
    'Trumpeter swans part ruled marsh water around a single white magnolia on laid parchment.',
  amenhotep:
    'Winged lapis scarabs and bound blue lotus ring a turquoise inlay framed in carnelian.',
  urnes:
    'Bone stags leap over serpents on smoked stave timber, bound tight inside riveted iron.',
  sweetgrass:
    'Braided sweetgrass, trillium, and birchbark gather in quiet rings round a quillwork seal.',
  harvey:
    'Eight silk stripes radiate across charcoal linen from a stitched compass-prism hub.',
  hesse:
    'Blind-deboss compass circles and satin champagne-brass hairlines rest deep inside warm bone cotton rag.',
  'north-country':
    'Sweeping Black River S-curve dividing Tug Hill bluffs from Adirondack foothills beneath an engraved brass compass rose.',
  spanish: 'A mason hid a narrow road in the crimson tiles. Walk it barefoot at dusk.',
  tarot: 'The heavens as charted from the bottom of an unmapped well.',
  thoth: 'Two mirrored sun-dials locked along one axis; turn it half a circle and noon answers noon.',
  euchre: 'Four chairs around a plumwood table. Turn it over. Five shadows.',
};

/**
 * Complete Riffleroller™ lore catalogue calibrated to the parlor-noir & quiet-impossibility brief:
 * smoked walnut, ledger ink, brass instruments, restrained tension, and tactile verbs.
 */
export const CARD_LORE: Record<string, CardLoreEntry> = {
  // ── Parlor Jokers · Keepers of the Archive ───────────────────────────────
  'joker-standard-1': {
    lore: 'He lifted a bell from every finished hand. Listen when he crosses the slate.',
  },
  'joker-standard-2': {
    lore: 'When the last glass dries, he takes a brass lantern beneath the table to sort fallen stars.',
  },
  'joker-euchre-1': {
    character: 'The Borrowed Bell',
    lore: 'He sets a tarnished parlor bell beside the plumwood trick, striking a thirteenth hour nobody owed.',
  },
  'joker-euchre-2': {
    character: 'The Fifth Shadow',
    lore: 'He ducks beneath the plumwood tablecloth with a brass lantern, knowing every bid before the fourth chair speaks.',
  },
  'joker-spanish-1': {
    character: 'The Seventh Gate',
    lore: 'He rings a muffled bell along Granada’s limestone seam, holding open a seventh arch no mason ever chartered.',
  },
  'joker-spanish-2': {
    character: 'The Alley Lantern',
    lore: 'He holds a low brass wick against the barred shutters until the narrow road in the crimson tiles shows through.',
  },
  'joker-tarot-1': {
    character: 'The Unlisted Trump',
    lore: 'Slipped into the astral deck between revisions, he weighs the spread with a pocket bell while the Major Arcana make room.',
  },
  'joker-tarot-2': {
    character: 'Keeper of Fallen Stars',
    lore: 'He sets a low lantern beneath the baize and stacks every reversed star neatly behind the curtain until dawn.',
  },
  'joker-thoth-1': {
    lore: 'Split down its meridian by a faceted emerald-and-cinnabar prism, the brass parhelion dial casts two phantom mock-suns across Prussian indigo.',
  },
  'joker-thoth-2': {
    lore: 'From grand cream-limestone stairs, a stepped obelisk of cinnabar, emerald, indigo, and cream lozenges lifts a three-pointed brass finial tipped with three spheres.',
  },
  'joker-wonderland-1': {
    character: 'The Engraver',
    lore: 'A master 19th-century wood engraver burin-carving Victorian curiosities, keyholes, and topiary mazes onto boxwood blocks.',
  },
  'joker-wonderland-2': {
    character: 'The Looking-Glass Clockmaker',
    lore: 'A meticulous horologist adjusting reversing escapement teeth, pocket-watch springs, and looking-glass calibrations.',
  },

  // ── Standard 52 · The River That Left Its Bed ────────────────────────────
  // Spades — The Bed
  'std-spades-a': { lore: 'Beneath the crown, a black spade marks where the river dropped below the timberline.' },
  'std-spades-2': { lore: 'Two surveyors pressed their ears to the clay. Each heard the other’s unfinished debt.' },
  'std-spades-3': { lore: 'On the third night the steel picks struck pitch-true across three shafts.' },
  'std-spades-4': { lore: 'Four plumb lines, four brass winches, one iron bucket swinging in the dark below.' },
  'std-spades-5': { lore: 'The fifth shovel brought up hairline fractures mended cleanly with lead and gold.' },
  'std-spades-6': { lore: 'Six fathoms down, the excavation struck a riveted ceiling.' },
  'std-spades-7': { lore: 'Seven slate steps led up from the blueprint nobody signed.' },
  'std-spades-8': { lore: 'Eight bronze bells hung there, oxidized green from a tide that never made the charts.' },
  'std-spades-9': { lore: 'At the ninth stroke, every sleeve on the terrace felt a cold quarter-inch tug.' },
  'std-spades-10': { lore: 'Ten men hauled the cable taut. Something beneath the slate politely let go.' },
  'std-spades-j': { character: 'Ketu', lore: 'He set his hatchet against the bedrock and counted the pulse climbing the ash haft.' },
  'std-spades-q': { character: 'Amané', lore: 'She drove a dark ferrule straight through the survey map. Water rose inside the boardroom.' },
  'std-spades-k': { character: 'Oren', lore: 'He folds the district against his ribs. After midnight he turns the dry side up.' },

  // Hearts — The Letters
  'std-hearts-a': { lore: 'One crimson seal came through the sluice gate, pressed onto a folded confession.' },
  'std-hearts-2': { lore: 'The miller mailed a ledger page to his drowned wife. Two hands countersigned the reply.' },
  'std-hearts-3': { lore: 'Three wax dots in a margin. Their daughter knew which one meant stay.' },
  'std-hearts-4': { lore: 'Four crisp creases turn a broadsheet into a hull fit for contraband.' },
  'std-hearts-5': { lore: 'Five winters beneath the grate left the iron-gall ink sharp as the day it dried.' },
  'std-hearts-6': { lore: 'Six folded dispatches lay moored beside the brick weir by first light.' },
  'std-hearts-7': { lore: 'The seventh bore a cipher tucked neatly beneath a smudged coffee ring.' },
  'std-hearts-8': { lore: 'Eight guests signed the parlor book with river silt drying on their wool cuffs.' },
  'std-hearts-9': { lore: 'Nine glances back down the hall. The watchman dipped his lamp each time.' },
  'std-hearts-10': { lore: 'At ten the phonograph wound down. Beneath the floorboards, the waltz kept time.' },
  'std-hearts-j': { character: 'Ren', lore: 'One flick of a gloved wrist sends a quiet fleet of coded slips downstream.' },
  'std-hearts-q': { character: 'Lady Peony', lore: 'She presses every unmailed answer inside heavy cotton stock. In spring the spine softens.' },
  'std-hearts-k': { character: 'Jun', lore: 'Once a year he reads the ledger names aloud, granting el peso del silencio to whoever answers.' },

  // Clubs — The Timber
  'std-clubs-a': { lore: 'A single green shoot cracked the millstone on the first dry dawn.' },
  'std-clubs-2': { lore: 'Two oak roots bolted opposite stone banks and began to pull.' },
  'std-clubs-3': { lore: 'Three notches cut in smoked walnut mark a draft no surveyor would enter twice.' },
  'std-clubs-4': { lore: 'Four apprentices climbed the scaffolding. Four gray-haired foremen came down for rye.' },
  'std-clubs-5': { lore: 'Five tight rings in the beam record a summer missing from the almanac.' },
  'std-clubs-6': { lore: 'Six plumb bobs hung dead still beneath the windless rafters.' },
  'std-clubs-7': { lore: 'Seven iron relays ticked out a cadence borrowed from seven reaches of the channel.' },
  'std-clubs-8': { lore: 'Eight parishes set copper funnels in the eaves to catch the signal.' },
  'std-clubs-9': { lore: 'By the ninth hour the pier pilings stood ankle-deep again.' },
  'std-clubs-10': { lore: 'Ten thousand rings of grain held the line when the floodwall gave an inch.' },
  'std-clubs-j': { character: 'Rafi', lore: 'He lashed his pennant to a blackened timber. It points upstream regardless of the gale.' },
  'std-clubs-q': { character: 'Nilou', lore: 'The carved blossom on her knee opens wherever an unmapped cistern waits below the floor.' },
  'std-clubs-k': { character: 'Farid', lore: 'He gave the timberline leave to cross the fence. By thaw it owned the lower orchard.' },

  // Diamonds — The Toll
  'std-diamonds-a': { lore: 'The ferryman pulled a faceted carmine stone from the lining of a dry purse.' },
  'std-diamonds-2': { lore: 'Split along the grain, the stone held both riverbanks in true scale.' },
  'std-diamonds-3': { lore: 'Three syndicates bid for the east bank solely to control the lamp line.' },
  'std-diamonds-4': { lore: 'By sundown four iron gates spanned the dry gravel bed.' },
  'std-diamonds-5': { lore: 'Five silver cents bought standing room where the current used to turn.' },
  'std-diamonds-6': { lore: 'Six more bought a clear view through the rival office’s frosted glass.' },
  'std-diamonds-7': { lore: 'The seventh deed assigned the rain rights, stamped in oxblood wax.' },
  'std-diamonds-8': { lore: 'Eight crimson seals held tight until the first heavy drop struck the glass.' },
  'std-diamonds-9': { lore: 'Nine weighted tokens slid down the brass chute and never struck bottom.' },
  'std-diamonds-10': { lore: 'Ten miles downstream, an unnamed clerk bought the channel back at par.' },
  'std-diamonds-j': { character: 'Perrin', lore: 'The stiff quill tucked behind his band is the very nib that signed away the rain.' },
  'std-diamonds-q': { character: 'Sabine', lore: 'She kept the last red seal pressed inside her lapel until the wax took her pulse.' },
  'std-diamonds-k': { character: 'Azar', lore: 'He still takes toll at the landing. Coin buys passage; a true verse buys silence.' },

  // ── Euchre 24 · The Stolen Hour ──────────────────────────────────────────
  // Spades — The Clock
  'euc-spades-9': { lore: 'At nine the mantel clock cleared its throat like a witness ready to deal.' },
  'euc-spades-10': { name: 'Ten of Spades', lore: 'At ten a narrow brass key slipped quietly into the sugar bowl.' },
  'euc-spades-j': { character: 'Silas Pike', lore: 'When Clubs is trump, Silas slips next door holding the spare key to midnight.' },
  'euc-spades-q': { character: 'Mrs. Vale', lore: 'Behind her black silk fan she counts the chimes. She has always been waiting on thirteen.' },
  'euc-spades-k': { character: 'Doctor Bell', lore: 'He certified the hour dead at eleven. His pocket watch has kept mourning since.' },
  'euc-spades-a': { name: 'Ace of Spades', lore: 'The minute hand stood upright in the keyhole, ticking half a beat slow.' },

  // Hearts — The Last Waltz
  'euc-hearts-9': { lore: 'Nine bars into the waltz, a familiar boot heel caught the edge of the rug.' },
  'euc-hearts-10': { lore: 'Ten years buried, and his left shoulder still carried the same tilt.' },
  'euc-hearts-j': { character: 'Kit Lark', lore: 'Call Diamonds and Kit shifts keys. His father gets one unhurried turn across the floor.' },
  'euc-hearts-q': { character: 'Mrs. Lark', lore: 'She keeps her teacup level while the absent ask to cut in.' },
  'euc-hearts-k': { character: 'August Lark', lore: 'He raises rye to his widow. For the length of one trick, she can see the glass.' },
  'euc-hearts-a': { name: 'Ace of Hearts', lore: 'One pale water ring on the mahogany lid outlasted the entire affair.' },

  // Clubs — The Remedy
  'euc-clubs-9': { lore: 'Nine dry trefoils clipped where the belfry shadow cuts the stone.' },
  'euc-clubs-10': { lore: 'Ten measured drops in dark glass turn a winter minute back to June.' },
  'euc-clubs-j': { character: 'Robin Moss', lore: 'When Spades calls, Robin pins a second hairspring onto the minute hand.' },
  'euc-clubs-q': { character: 'Aunt Rue', lore: 'She divides the missing hour into four cups and leaves the pot on the burner for August.' },
  'euc-clubs-k': { character: 'Gideon Moss', lore: 'He milled the plumwood down himself. Every chair remembers the wind that took it.' },
  'euc-clubs-a': { lore: 'One pale bud pushed through the mortise seam of the empty chair.' },

  // Diamonds — The Price
  'euc-diamonds-9': { lore: 'Nine cut garnets in oiled velvet. Each holds a small unmoving pilot light.' },
  'euc-diamonds-10': { lore: 'The tenth sits warm enough in the palm to bend a brass caliper.' },
  'euc-diamonds-j': { character: 'Jules Flint', lore: 'When Hearts calls, Jules draws a fine wire clean free of the setting.' },
  'euc-diamonds-q': { character: 'Clara Flint', lore: 'She settled the bill for one more hour with the stone bought for her ring.' },
  'euc-diamonds-k': { character: 'Professor Vesper', lore: 'Through his tarnished refractor he logged one star dropping behind the Larks’ roofline.' },
  'euc-diamonds-a': { lore: 'At midnight a dark red ember cooled cleanly inside the empty prong.' },

  // ── Baraja Española · The City of Six Gates ──────────────────────────────
  // Oros — The Walls
  'esp-oros-1': { lore: 'Meteorite iron hit the mint once. Every gold piece since carries the bruise.' },
  'esp-oros-2': { lore: 'Two triangles locked in relief—one mountain crest, one dry well.' },
  'esp-oros-3': { lore: 'Three masons laid out the avenue around the coin with chalk line and plumb.' },
  'esp-oros-4': { lore: 'Four avenues ran dead straight until the masonry met the fig root.' },
  'esp-oros-5': { lore: 'The fifth turned quiet and narrow, hugging the mortar out of sight.' },
  'esp-oros-6': { lore: 'Six iron gates they hung—one aligned to each point of the stamped star.' },
  'esp-oros-7': { lore: 'On the seventh dawn, every bolt slid home from the inside.' },
  'esp-oros-8': { lore: 'Eight brass rivets in the flagstone mark where the surveyor stopped to weigh the wall.' },
  'esp-oros-9': { lore: 'His daughter counted nine stamped coins resting flat inside his watchcase.' },
  'esp-oros-10': { character: 'Tomás', lore: 'He crosses under the arch at dusk, wearing a groove straight into the dressed limestone.' },
  'esp-oros-11': { character: 'Estrella', lore: 'Her mare rears where the surveyor’s chalk line climbs straight up the brick.' },
  'esp-oros-12': { character: 'Don Baltasar', lore: 'He financed the mortar to shut the harbor out. Now he pays double for dispatches.' },

  // Copas — One Opening
  'esp-copas-1': { name: 'As de Copas', lore: 'One gap left in the limestone—measured to the width of a poured glass.' },
  'esp-copas-2': { lore: 'Two strangers drank in turn and learned the cut of each other’s voice.' },
  'esp-copas-3': { lore: 'On the third night the cup slid back with a bruised sprig of mint.' },
  'esp-copas-4': { lore: 'Four words scratched under the silver rim: “My table misses you.”' },
  'esp-copas-5': { lore: 'Five summers back, the wall bisected the courtyard cleanly down its grout line.' },
  'esp-copas-6': { lore: 'Six trees planted on the east brick; all their late shade fell west.' },
  'esp-copas-7': { lore: 'Seven red seeds passed under the iron grate folded inside ledger paper.' },
  'esp-copas-8': { lore: 'Eight steady hands took turns rationing water through the mortar seam.' },
  'esp-copas-9': { lore: 'Nine blossoms pressed toward the shutters nobody opened.' },
  'esp-copas-10': { character: 'Inés', lore: 'She presses the silver cup against the brick. Somewhere across town her sister sets the kettle.' },
  'esp-copas-11': { character: 'Beltrán', lore: 'He paces the wall’s outer lane, saluting every lamp that stays lit past two.' },
  'esp-copas-12': { character: 'Doña Alba', lore: 'Her first signature made honest thirst sufficient pass for the midnight ferry.' },

  // Espadas — Two Openings
  'esp-espadas-1': { lore: 'A steel blade slipped through the mortar and returned smelling of bitter orange.' },
  'esp-espadas-2': { lore: 'A second slit let a single razor ribbon of afternoon hit the slate.' },
  'esp-espadas-3': { lore: 'Three couriers measured the shaft of light before drawing their caps down.' },
  'esp-espadas-4': { lore: 'Four sentries laid flat steel along the seam to log the angle.' },
  'esp-espadas-5': { lore: 'Five inches across, the captain inked. Depth unrecorded.' },
  'esp-espadas-6': { lore: 'Six sabers stacked crosswise formed a dry shelf for the evening dispatch.' },
  'esp-espadas-7': { lore: 'Seven loaves passed south. A bound packet of letters came back north.' },
  'esp-espadas-8': { lore: 'Eight guards recognized the slant of the same retired clerk’s hand.' },
  'esp-espadas-9': { lore: 'At nine the watchhouse dimmed the stove and compared margins in silence.' },
  'esp-espadas-10': { character: 'Tavi', lore: 'He honed his steel to mirror grade so he could watch the stairwell without turning his head.' },
  'esp-espadas-11': { character: 'Cora', lore: 'One deliberate angle of her blade sends a clean heliograph flash across the basin.' },
  'esp-espadas-12': { character: 'Amaru', lore: 'He read the clerk’s letter twice over amber glass. Even men in wool drop an accent.' },

  // Bastos — Three Openings
  'esp-bastos-1': { lore: 'A live oak split the grip of an iron-shod club left leaning in the alley.' },
  'esp-bastos-2': { lore: 'Two green shoots broke out on the shadowed face of the bulkhead.' },
  'esp-bastos-3': { lore: 'Three vertical fissures worked the lime apart, edged faintly in brass.' },
  'esp-bastos-4': { lore: 'Four riggers arrived with pry bars and stayed until the lanterns went low.' },
  'esp-bastos-5': { lore: 'Five knuckles fit the first seam. A tailored shoulder slipped through the next.' },
  'esp-bastos-6': { lore: 'Six rusted hinges yielded smoothly once the sap warmed the pins.' },
  'esp-bastos-7': { lore: 'Seven households claimed the timberline. Each brought a notched brass tag.' },
  'esp-bastos-8': { lore: 'Eight dead-end alleys now open cleanly onto one slate courtyard.' },
  'esp-bastos-9': { lore: 'Nine weighted coins hang in the upper bough, chiming only when glasses are cleared.' },
  'esp-bastos-10': { character: 'Aldonza', lore: 'She traced her father’s hand by the subtle double joint left inside every doorway tile.' },
  'esp-bastos-11': { character: 'Sancho', lore: 'He rides out under smoke with a pruned oak stick and leaves an unlocked gate behind him.' },
  'esp-bastos-12': { character: 'Melchor', lore: 'Each spring he dresses the walnut stock and passes the cuttings across the table.' },

  // ── Tarot 78 · The Sky Beneath the Table ─────────────────────────────────
  // Major Arcana — The Long Way Home
  'tarot-major-0': { name: 'The Fool', lore: 'I left a weighted chip to hold my chair and stepped off the ledger.' },
  'tarot-major-1': { name: 'The Magician', lore: 'From two cufflinks, a watch glass, and a strike of flint he built a workable dawn.' },
  'tarot-major-2': { name: 'The High Priestess', lore: 'She read the sheet I had sworn I filed blank.' },
  'tarot-major-3': { name: 'The Empress', lore: 'She sheltered the lamp flame inside her coat until the glass cleared.' },
  'tarot-major-4': { name: 'The Emperor', lore: 'He set the cornerstone himself. His thumbprint still anchors the seal.' },
  'tarot-major-5': { name: 'The Hierophant', lore: 'My mentor taught me to listen for the breath left between two recorded rulings.' },
  'tarot-major-6': { name: 'The Lovers', lore: 'At the landing we chose each other. The manifest took longer to convince.' },
  'tarot-major-7': { name: 'The Chariot', lore: 'I gave each shaft a different tension and held the brass bar dead level.' },
  'tarot-major-8': { name: 'Strength', lore: 'She waited out the gale with her gloved hand resting steady on the collar.' },
  'tarot-major-9': { name: 'The Hermit', lore: 'All winter he trimmed the wick of one unfiled question.' },
  'tarot-major-10': { name: 'Wheel of Fortune', lore: 'For one click of the ratchet, the lowest seat looked straight past the head of the table.' },
  'tarot-major-11': { name: 'Justice', lore: 'She weighed the promise against the ledger and sent downstairs for brass weights.' },
  'tarot-major-12': { name: 'The Hanged Man', lore: 'Inverted in the cellar light, the copper conduit read like a star chart.' },
  'tarot-major-13': { name: 'Death', lore: 'The tailor took my measurements in chalk, nodded once, and let the whole seam out.' },
  'tarot-major-14': { name: 'Temperance', lore: 'Between her two measures, the rye poured slow enough to quiet the room.' },
  'tarot-major-15': { name: 'The Devil', lore: 'He slid the pen across and let me name my terms. I was proud of that signature.' },
  'tarot-major-16': { name: 'The Tower', lore: 'The strike split the observatory dome. From the back bar you could finally see the bay.' },
  'tarot-major-17': { name: 'The Star', lore: 'One vacuum filament survived the blackout. We set our watches to it for years.' },
  'tarot-major-18': { name: 'The Moon', lore: 'Something wearing my coat reached the far pier half a minute ahead of me.' },
  'tarot-major-19': { name: 'The Sun', lore: 'At noon we laid the wet wool across the railing and stopped checking the clock.' },
  'tarot-major-20': { name: 'Judgement', lore: 'Someone tapped my old callsign twice against the steam pipe. Every year of me stood up.' },
  'tarot-major-21': { name: 'The World', lore: 'I recovered my chip. Underneath it lay the blueprint of every room we had missed.' },

  // Wands — The House of Footlights
  'tarot-wands-a': { lore: 'The first copper arc spat clean into the palm of a stagehand.' },
  'tarot-wands-2': { lore: 'From the catwalk he commanded two rail lines and one fading lamp.' },
  'tarot-wands-3': { lore: 'Three scale hulls moved across dark velvet on oiled brass rails.' },
  'tarot-wands-4': { lore: 'Four walnut posts, a crimson drape, a parlor open by dusk.' },
  'tarot-wands-5': { lore: 'Five wires auditioned for the circuit. The cleanest hum took the main switch.' },
  'tarot-wands-6': { lore: 'They carried the closed shutter past the velvet rope before the ink had set.' },
  'tarot-wands-7': { lore: 'Alone at the fuse panel, he held seven surges steady with dry hands.' },
  'tarot-wands-8': { lore: 'Eight pneumatic capsules dropped into the brass basket together.' },
  'tarot-wands-9': { lore: 'The old stage manager leaned in the wings, linen wrapped around two bruised knuckles.' },
  'tarot-wands-10': { lore: 'He packed the lamps, the ledgers, and the whole false facade after final curtain.' },
  'tarot-wands-p': { character: 'Luma', lore: 'Tucking one matchbook behind her cuff, she waits until the room asks for light.' },
  'tarot-wands-kn': { character: 'Sirocco', lore: 'He arrives an hour ahead of the troupe, carrying warm fuse wire to flooded rooms.' },
  'tarot-wands-q': { character: 'Marisol', lore: 'Her brass reading lamp tilts calmly toward whichever quiet seat holds the cards.' },
  'tarot-wands-k': { character: 'Bram', lore: 'He can hush a crowded gallery with one syllable. Once he locked it down with two.' },

  // Cups — The House by the Sea
  'tarot-cups-a': { lore: 'One tumbler left on the breakwater filled cleanly to the rim with salt and lamp oil.' },
  'tarot-cups-2': { lore: 'We drank to the truce from twin chipped coupe glasses and kept the stems parallel.' },
  'tarot-cups-3': { lore: 'Three regular voices held harmony long enough for the harbor fog to stall.' },
  'tarot-cups-4': { lore: 'A fourth saucer set beside the window for the steamer running three hours dark.' },
  'tarot-cups-5': { lore: 'Three glasses overturned across the slate. Two still reflected the beacon behind him.' },
  'tarot-cups-6': { lore: 'We knew the harbor by tide bell and tin mug before the charts drew ink.' },
  'tarot-cups-7': { lore: 'Seven masts cleared the mist. Each carried a different version of the manifest.' },
  'tarot-cups-8': { lore: 'At slack water he left the good silver lined straight and walked out along the seawall.' },
  'tarot-cups-9': { lore: 'Nine etched tumblers along the backbar, and finally one chair for every name.' },
  'tarot-cups-10': { lore: 'When the squall broke open above the glasshouse, nobody bothered latching the shutters.' },
  'tarot-cups-p': { character: 'Minnow', lore: 'Sharp harbor runner who trades sealed tide tables for what the dock pilots drop.' },
  'tarot-cups-kn': { character: 'Elian', lore: 'He travels light—a waxed satchel and one dark bottle poured slow for homesick clerks.' },
  'tarot-cups-q': { character: 'Nacre', lore: 'She listens without blinking until an old grievance settles smooth inside its shell.' },
  'tarot-cups-k': { character: 'Pelago', lore: 'In foul weather he takes the head of the baize and passes warm broth before the deal.' },

  // Swords — The Trial of the Wind
  'tarot-swords-a': { lore: 'One clean stroke parted what was filed from what was meant.' },
  'tarot-swords-2': { lore: 'Two witnesses faced the breakwater and signed the same dry statement.' },
  'tarot-swords-3': { lore: 'Three clipped words cleared the smoke: “You were right.”' },
  'tarot-swords-4': { lore: 'For four days the docket stayed shut so a wounded sentence could heal.' },
  'tarot-swords-5': { lore: 'The winner gathered up every fallen pen. Nobody stayed to hear the closing line.' },
  'tarot-swords-6': { lore: 'We ferried six hard questions across the channel without lighting a match.' },
  'tarot-swords-7': { lore: 'The courier lifted five polished alibis and left the two true pages behind.' },
  'tarot-swords-8': { lore: 'Eight steel rulings boxed her in—until she heard the brass latch slip behind her.' },
  'tarot-swords-9': { lore: 'At three every sentence I swallowed pulled a chair beside the bed.' },
  'tarot-swords-10': { lore: 'By dawn they had struck the rumor ten times in ink. The silence still spread.' },
  'tarot-swords-p': { character: 'Pip', lore: 'Pip clocked the draft shifting beneath the transom before the barometer moved.' },
  'tarot-swords-kn': { character: 'Gale', lore: 'Halfway down the stairwell he outran the echo of his own instruction.' },
  'tarot-swords-q': { character: 'Vera', lore: 'She struck a single adjective from the margin. Twelve sealed doors opened by noon.' },
  'tarot-swords-k': { character: 'Solon', lore: 'He bound the crosswind to the turbine shaft and settled its fee in ledger ink.' },

  // Pentacles — The Ledger’s Almanac
  'tarot-pentacles-a': { lore: 'One stamped brass coin lay waiting in the seam where the floorboard met the vault.' },
  'tarot-pentacles-2': { lore: 'Two tarnished shillings traded palms all winter without losing weight.' },
  'tarot-pentacles-3': { lore: 'A watchmaker, a glazier, and a joiner framed a skylight calibrated to midnight.' },
  'tarot-pentacles-4': { lore: 'Four gold slugs bolted under the floorboards kept him awake counting footsteps.' },
  'tarot-pentacles-5': { lore: 'Five cold knuckles sketched a balance scale directly into the frosted pane.' },
  'tarot-pentacles-6': { lore: 'The assayer leveled the brass beam. His clerk adjusted the counterweight by a hair.' },
  'tarot-pentacles-7': { lore: 'Seven quiet seasons he watched the compound interest hold its breath.' },
  'tarot-pentacles-8': { lore: 'By the eighth casting, her thumb read the grain before the caliper closed.' },
  'tarot-pentacles-9': { lore: 'She locked the conservatory gate behind her and poured two fingers neat.' },
  'tarot-pentacles-10': { lore: 'Ten seats around smoked walnut, and the youngest already knows which brick moves.' },
  'tarot-pentacles-p': { character: 'Ansel', lore: 'He reads the milled edge of a coin the way old pilots read cloud ceilings.' },
  'tarot-pentacles-kn': { character: 'Rowan', lore: 'The slowest courier in the syndicate clears customs on the measured minute of the solstice.' },
  'tarot-pentacles-q': { character: 'Pomona', lore: 'She keeps brass pruning shears inside her cuff; stray petitions find her desk before noon.' },
  'tarot-pentacles-k': { character: 'Barley', lore: 'His initials stamp every crate leaving the bonded house—even the ones unlisted.' },

  // ── Thoth 78 · The Brass Meridian ────────────────────────────────────────
  // Major Arcana — The Diagonal Axis
  'thoth-major-0': { character: 'The Solar Wanderer', lore: 'He stepped through the open ring carrying nothing heavier than a chalk plumb and an unlit prism.' },
  'thoth-major-1': { character: 'The Wire-Turner', lore: 'With four brass tuning rods and a mirror tilted against noon, he taught silence to keep beat.' },
  'thoth-major-2': { character: 'Keeper of the Loom', lore: 'Behind the lapis curtain she weaves yesterday’s margin notes directly into tomorrow’s warp.' },
  'thoth-major-3': { character: 'The Orchard Architect', lore: 'Every terraced wall she laid doubles as a sundial that ripens figs out of season.' },
  'thoth-major-4': { character: 'Surveyor of Vermilion', lore: 'He cut the quarter-line through red limestone and dared any compass needle to drift.' },
  'thoth-major-5': { character: 'The Brass Cantor', lore: 'Once at equinox he strikes the fifth plate; the glass dome remembers the pitch until autumn.' },
  'thoth-major-6': { character: 'The Twin Measures', lore: 'Two halves of an astrolabe locked cleanly along a single brass hinge; neither turns alone.' },
  'thoth-major-7': { character: 'The Rail-Captain', lore: 'Holding a plumbline in the storm, he drove the straight carriage past four tilted bridges.' },
  'thoth-major-8': { character: 'The Meridian Arbiter', lore: 'She sets a feather of ochre beside a lead plummet and waits for the room to admit its slant.' },
  'thoth-major-9': { character: 'The Lantern-Scribe', lore: 'Inside the dark stair he inks one glyph per solstice, trimming the wick down to spare geometry.' },
  'thoth-major-10': { character: 'The Flywheel', lore: 'Three gears turn in counter-motion: brass lifts the debt, slate measures the turn, plum swallows the hour.' },
  'thoth-major-11': { character: 'The Furnace-Tamer', lore: 'She raised the vermilion cup straight to the lion’s glare until heat obeyed her pulse.' },
  'thoth-major-12': { character: 'The Inverted Plumb', lore: 'Hung from the keystone by his ankle, he drew the only true map of the submerged vault.' },
  'thoth-major-13': { character: 'The Scythe-Joiner', lore: 'One clean bevel through rotten cedar lets the bright sapwood lock tight for another century.' },
  'thoth-major-14': { character: 'The Alchemical Glassblower', lore: 'She pours lapis brine into molten vermilion until steam settles as a calm brass ring.' },
  'thoth-major-15': { character: 'The Foundry Warden', lore: 'He leaves the chain hook unlocked on purpose; only the proud keep testing its weight.' },
  'thoth-major-16': { character: 'The Split Spire', lore: 'When the noon arc struck the mortar line, every locked shutter flew open toward the clean blue bay.' },
  'thoth-major-17': { character: 'The Water-Calibrator', lore: 'From seven narrow spouts she poured starlight into dry plaster until the cistern began to hum.' },
  'thoth-major-18': { character: 'The Gate of Refraction', lore: 'Beneath the double crescent, two basalt pylons reflect an extra corridor nobody drafted.' },
  'thoth-major-19': { character: 'The Heliostat', lore: 'Twelve brass petals opened aligned to zenith; for one hour, no table cast a shadow.' },
  'thoth-major-20': { character: 'The Prism Herald', lore: 'Three crossed planes caught the dawn bolt and printed a new calendar straight across the slate floor.' },
  'thoth-major-21': { character: 'The Completed Ring', lore: 'Outer ring inked in indigo, inner square cast in brass—every loose thread returns to the center pin.' },

  // Wands — The Kiln of Mirrors
  'thoth-wands-a': { lore: 'One vertical ember split the hearthstone clean down to the founding mark.' },
  'thoth-wands-2': { lore: 'Two brass staves braced across a fault line hold the whole ridge level—Dominion.' },
  'thoth-wands-3': { lore: 'Three kiln chimneys align on the solstice; clean smoke rises without drift—Virtue.' },
  'thoth-wands-4': { lore: 'Four corner struts locked true around a warm courtyard—Completion.' },
  'thoth-wands-5': { lore: 'Five rival draftsmen crowd one narrow drafting table, each claiming the true angle—Strife.' },
  'thoth-wands-6': { lore: 'Six gilded lamps ignite in sequence down the colonnade—Victory.' },
  'thoth-wands-7': { lore: 'One lit torch stands square in the doorway against six slanted drafts—Valour.' },
  'thoth-wands-8': { lore: 'Eight copper wires hum simultaneously before the bell strikes—Swiftness.' },
  'thoth-wands-9': { lore: 'Nine riveted ribs brace the arch beneath the full weight of summer—Strength.' },
  'thoth-wands-10': { lore: 'Ten iron bars bolted across the skylight keep the fire locked inside—Oppression.' },
  'thoth-wands-pr': { character: 'Cinder', lore: 'She carries live charcoal inside a brass lantern and dances wherever dry thatch meets wind.' },
  'thoth-wands-pn': { character: 'Helios', lore: 'He drives a mirrored chariot along the noon ridge, signing orders in scorched amber.' },
  'thoth-wands-q': { character: 'Saffra', lore: 'Her copper comb stills the hearth-draught so even sparks arrange themselves in rings.' },
  'thoth-wands-kn': { character: 'Vaelor', lore: 'He rides straight through the kiln door before the embers dim, bearing a fresh brand.' },

  // Cups — The Cistern of Indigo
  'thoth-cups-a': { lore: 'One clear drop rings inside the limestone basin and fills seven rings outward.' },
  'thoth-cups-2': { lore: 'Two lapis bowls lean toward the same still reflection—Love.' },
  'thoth-cups-3': { lore: 'Three narrow conduits spill over the marble lip together—Abundance.' },
  'thoth-cups-4': { lore: 'Four filled glasses rest beneath a heavy canopy while the evening slows—Luxury.' },
  'thoth-cups-5': { lore: 'Five shallow basins drain into chalk dust before the rain arrives—Disappointment.' },
  'thoth-cups-6': { lore: 'Six glass chimes catch the salt breeze straight from the old pier—Pleasure.' },
  'thoth-cups-7': { lore: 'Seven tinted phials promise ease, though the bottom two cloud with sediment—Debauch.' },
  'thoth-cups-8': { lore: 'Eight stagnant pools mirror the selfsame gray cornice—Indolence.' },
  'thoth-cups-9': { lore: 'Nine crystal vessels ring cleanly to the rim on a calm terrace—Happiness.' },
  'thoth-cups-10': { lore: 'Ten basins overflow past the stone weir, leaving nothing left to measure—Satiety.' },
  'thoth-cups-pr': { character: 'Lirien', lore: 'She balances a tilted glass across the breakwater without spilling a single bright bead.' },
  'thoth-cups-pn': { character: 'Tidewright', lore: 'He draws sluice lines by moonlight so calm water tracks cleanly uphill to the conservatory.' },
  'thoth-cups-q': { character: 'Nerine', lore: 'Through her curved prism, salt fog splits into quiet blueprints no eye could read dry.' },
  'thoth-cups-kn': { character: 'Calder', lore: 'He brings a sealed lapis flask across rough water, opening it only where trust runs deep.' },

  // Swords — The Draftsman’s Gale
  'thoth-swords-a': { lore: 'A single hairline blade parts the blueprint from the shadow beneath it.' },
  'thoth-swords-2': { lore: 'Two crossed rulers hold the compass sheet dead still in rising wind—Peace.' },
  'thoth-swords-3': { lore: 'Three razor folds divide a wax seal clean down the middle—Sorrow.' },
  'thoth-swords-4': { lore: 'Four weighted pins hold the draftsman’s canvas flat until the squall clears—Truce.' },
  'thoth-swords-5': { lore: 'Five bent dividers lie scattered beside a torn survey—Defeat.' },
  'thoth-swords-6': { lore: 'Six parallel blades map a clear bridge across the storm—Science.' },
  'thoth-swords-7': { lore: 'Seven loose teeth on the brass gear slip past the catch at once—Futility.' },
  'thoth-swords-8': { lore: 'Eight intersecting lines tangle the margin until the central mark vanishes—Interference.' },
  'thoth-swords-9': { lore: 'Nine cold points press evenly against the drafting slate before dawn—Cruelty.' },
  'thoth-swords-10': { lore: 'Ten shattered panes fall inward across the silent atrium—Ruin.' },
  'thoth-swords-pr': { character: 'Vespera', lore: 'She slices stray rumors clean out of the transom draft before they settle on the table.' },
  'thoth-swords-pn': { character: 'Zephyr', lore: 'He maps every crosswind inside the cupola with brass needles and quick graphite notes.' },
  'thoth-swords-q': { character: 'Clarity', lore: 'One turn of her cold glass eye strips every florid clause down to its load-bearing beam.' },
  'thoth-swords-kn': { character: 'Aurex', lore: 'He rides the high gale between belltowers, delivering decisive rulings before noon strikes.' },

  // Disks — The Mint of Angles
  'thoth-disks-a': { lore: 'One stamped brass coin spins slowly on the slate, showing both obverse and meridian.' },
  'thoth-disks-2': { lore: 'Two twin discs exchange altitude along a steady figure-eight—Change.' },
  'thoth-disks-3': { lore: 'Three plumb weights settle straight over dressed foundation stone—Work.' },
  'thoth-disks-4': { lore: 'Four bolted cornerstones lock the treasury against shifting frost—Power.' },
  'thoth-disks-5': { lore: 'Five cracked dies crowd the bench while the furnace cools—Worry.' },
  'thoth-disks-6': { lore: 'Six clean rings register true under the morning lamp—Success.' },
  'thoth-disks-7': { lore: 'Seven dull slugs sit unminted in the shadow of the mold—Failure.' },
  'thoth-disks-8': { lore: 'Eight balanced weights guard the quiet storehouse floor—Prudence.' },
  'thoth-disks-9': { lore: 'Nine burnished coins ring together inside the velvet tray—Gain.' },
  'thoth-disks-10': { lore: 'Ten minted plates stack square into a golden pyramid—Wealth.' },
  'thoth-disks-pr': { character: 'Ochre', lore: 'She plants one faceted brass seed inside the mortar seam and waits for stone to yield.' },
  'thoth-disks-pn': { character: 'Bramwell', lore: 'He checks every girder with a calm wooden mallet, listening for the quiet ring of solid work.' },
  'thoth-disks-q': { character: 'Terracina', lore: 'Her ledger smells of cedar oil and rain-soaked clay; she wastes neither coin nor breath.' },
  'thoth-disks-kn': { character: 'Garrick', lore: 'He bears the heavy corner seal through winter lanes and lays it true on the sill.' },

  // ── Adirondack · Standard 52 (Charcoal & Ink Monochrome Edition) ─────────
  // Verifiable Kanien'kehá:ka (Mohawk) & Western Abenaki historical grounding
  'joker-adirondack-1': {
    character: 'Ratirón:taks',
    lore: 'Derived from Kanien’kehá:ka (Mohawk) ratirón:taks (“they eat trees,” first recorded in 1635 by Harmen Meyndertsz van den Bogaert as “Adirondakx”). Used historically for northern Algonquian neighbors surviving harsh winters on white-pine inner bark, buds, and elm sap—later giving the mountains their name.',
  },
  'joker-adirondack-2': {
    character: 'Partridge of Ahkwesáhsne',
    lore: 'Ahkwesáhsne—Kanien’kehá:ka for “Land Where the Partridge Drums.” In cool morning timber, male ruffed grouse beat the air from mossy birch logs with a hollow, echoing wing-roll.',
  },

  // Spades — High Peaks & Deep Winter
  'adk-spades-a': {
    name: 'Ace of Spades',
    lore: 'Western Abenaki speakers call the white granite and quartz-lit peaks Wawôbadenik—“at the white mountains.” (By contrast, “Tahawus” as “cloud-splitter” for Mount Marcy arose largely in 19th-century survey romanticism rather than documented Indigenous naming.)',
  },
  'adk-spades-j': {
    character: 'Black Bear Cub (Ohkwá:ri)',
    lore: 'Clinging to peeling white-birch limbs amid dark white-pine boughs, yearling black bear cubs shadow the hemlock passes and high ridges of the Adirondack interior.',
  },
  'adk-spades-q': {
    character: 'Ridge-Keeper & Raven',
    lore: 'Within the traditional ancestral hunting corridors of the Kanien’kehá:ka (Keepers of the Eastern Door), winter watchers read wind shifts off bare granite crags while common ravens ride the updrafts.',
  },
  'adk-spades-k': {
    character: 'Ohkwá:ri (Black Bear)',
    lore: 'Kanien’kehá:ka word Ohkwá:ri honors the Bear Clan. Framed by crossed ash canoe paddles, packbasket weave, and a carved spruce-and-birch collar ruff, eastern black bears roam hemlock hollows and high passes.',
  },

  // Hearts — Lakes, Hearth & Wildlife
  'adk-hearts-a': {
    lore: 'A brick-crimson woodblock heart framed by curled birch-bark scrolls and balsam pinecones—evoking loon calls echoing across quiet lakes at dusk.',
  },
  'adk-hearts-j': {
    character: 'Black-Capped Chickadee',
    lore: 'Perched briskly along frosted white-birch twigs beside winter pinecones and crimson winterberries, the black-capped chickadee brings bright company to quiet snowbound lean-tos.',
  },
  'adk-hearts-q': {
    character: 'Lean-To Hearth-Keeper',
    lore: 'Built open-fronted against wind and rain, rough-bark Adirondack lean-tos keep the evening lantern light pressed tight against warm cream paper while twilight hemlock ridges fall deep charcoal.',
  },
  'adk-hearts-k': {
    character: 'Common Loon of Pitawbagw',
    lore: 'Checkered black-and-white plumage and a sharp crimson eye mark the common loon drifting across Pitawbagw (“the waters between” Abenaki and Kanien’kehá:ka homelands), framed by curled birch scrolls and balsam cones.',
  },

  // Clubs — Timber & Birch
  'adk-clubs-a': {
    lore: 'Sculpted white-pine needle boughs and three crosshatched pinecones rise from a woven rawhide snowshoe base in deep charcoal linocut.',
  },
  'adk-clubs-j': {
    character: 'Canada Jay (Whiskey Jack)',
    lore: 'Fearless, snow-fluffed boreal companions of high black-spruce bogs and birch timberlines, Canada jays cache winter provisions tucked beneath resinous bark scales and spruce needles.',
  },
  'adk-clubs-q': {
    character: 'Black-Ash Basketmaker',
    lore: 'Northeastern Haudenosaunee and Abenaki basketmakers pound felled black-ash logs along annual growth rings to peel ribbon-thin splints—a living craft tied directly to healthy shaded wetlands and birch-lined woods.',
  },
  'adk-clubs-k': {
    character: 'Great Horned Owl of Timber Hollow',
    lore: 'Solemn ear tufts and densely crosshatched winter plumage anchor old-growth pine ravines, framed tightly inside sweeping pine-needle boughs, hanging cones, and woven snowshoe latticework.',
  },

  // Diamonds — Rivers, Ice & Angling
  'adk-diamonds-a': {
    name: 'Ace of Diamonds',
    lore: 'A brick-crimson carved diamond set inside a surveyor’s antique-brass compass bezel above Saranac lake ripples and delicate spruce tips.',
  },
  'adk-diamonds-j': {
    character: 'Belted Kingfisher of the Ausable',
    lore: 'Crested in slate-blue and warm ochre-rust above cold rippling brook runs and mossy boulders, the belted kingfisher watches clear Adirondack rapids from weathered driftwood perches.',
  },
  'adk-diamonds-q': {
    character: 'Watcher of Ahkwesáhsne Rapids',
    lore: 'Where river mist lifts past rounded glacial boulders, great blue herons stalk shallow gravel bars beneath the northern watershed bordering Ahkwesáhsne.',
  },
  'adk-diamonds-k': {
    character: 'Bald Eagle of the High Peaks',
    lore: 'Crisply layered wing feathers crest a brass surveyor’s compass-rose arc and jagged High Peaks ridge, keeping watch over ice-bound lakes and open river bends.',
  },

  // ── Thousand Islands · Standard 52 (Freshwater River-Atlas Lithograph) ───
  // French suit heritage meeting Les Mille-Îles / Fleuve Saint-Laurent / Manitowanna
  'joker-thousand-islands-1': {
    character: 'The River Skiff',
    lore: 'A classic double-ended weathered cedar Thousand Islands guide skiff angled across teal river ripples, paired with a crossed bamboo fishing rod, cork float, and woven landing net beneath a distant steel-arch bridge span and granite shoals.',
  },
  'joker-thousand-islands-2': {
    character: 'The Channel Light',
    lore: 'A weathered whitewashed-stone and brick St. Lawrence island lighthouse rising from rounded granite shoal rocks at twilight, casting radiating brass lantern beams above an amber horizon ribbon and red and green channel buoys.',
  },

  // Spades (Pique) — The Channel & Bridge
  'ti-spades-a': {
    name: 'Ace of Spades',
    lore: 'A sculpted river-slate and antique brass Spade cut over the steel-arch Thousand Islands span, swirling St. Lawrence channel currents, a carved cedar skiff oar, and a crimson maple leaf collar.',
  },
  'ti-spades-j': {
    character: 'Common Tern · Herald of the Span',
    lore: 'Forked-tail white and slate-blue common terns with coral-red bills banking across a diagonal weathered cedar dock spar above rippling St. Lawrence channel water, distant steel-arch bridge spans, and crimson-amber maple leaves.',
  },
  'ti-spades-q': {
    character: 'Double-Crested Cormorant · Sentinel of the Spar',
    lore: 'Dark slate-green cormorants drying symmetrical wings atop a diagonal weathered cedar dock spar, set over swirling St. Lawrence teal ripples, distant island silhouettes, and crimson autumn maple leaves.',
  },
  'ti-spades-k': {
    character: 'Great Blue Heron · Monarch of the Channel',
    lore: 'Regal slate-blue and cream profiles poised across a carved cedar skiff oar, watching swirling St. Lawrence channel currents, marsh reeds, distant steel-arch bridge spans, and crimson autumn maple canopies.',
  },

  // Hearts (Cœur) — River Rat Heritage
  'ti-hearts-a': {
    name: 'Ace of Hearts',
    lore: 'A warm crimson-amber Heart framed by intertwined sugar maple branches, a glowing antique brass boathouse lantern, coiled hemp mooring line, and weathered cedar shingle craft along the narrows.',
  },
  'ti-hearts-j': {
    character: 'Wood Duck · Prince of the Reeds',
    lore: 'Crested wood duck drakes in muted heritage teal, copper-russet, cream, and oxblood accents gliding through calm marsh reeds and horizontal river ripples across a braided hemp mooring rope, framed by crimson-amber sugar maples.',
  },
  'ti-hearts-q': {
    character: 'Muskrat · Weaver of the Sedge',
    lore: 'Russet-brown muskrats curving across a diagonal driftwood stalk amid calm horizontal teal ripples, rounded granite river rocks, clustered cattails, floating water-lily pads, and warm crimson-amber sugar maples.',
  },
  'ti-hearts-k': {
    character: 'Northern River Otter · Keeper of the Eddies',
    lore: 'Chestnut-brown otters curving in double-ended harmony along a braided hemp mooring rope, framed by swirling St. Lawrence teal eddies, weathered cedar dock pilings, glowing brass river lanterns, and crimson-amber sugar maples.',
  },

  // Clubs (Trèfle) — Shoals & Maple
  'ti-clubs-a': {
    name: 'Ace of Clubs',
    lore: 'A dark river-slate Club formed of layered engraved maple leaves over Canadian granite island shoals, subtle nautical compass ticks, crossed cedar skiff oars, and a hand-carved wooden duck decoy.',
  },
  'ti-clubs-j': {
    character: 'Yellow Perch · Banner of the Shallows',
    lore: 'Boldly striped olive-amber and slate yellow perch curving across a diagonal carved cedar skiff oar amid etched water lily pads, smooth Kingston limestone river pebbles, and warm amber-slate maple leaves.',
  },
  'ti-clubs-q': {
    character: 'Canada Goose · Sovereign of the Bay',
    lore: 'Stately Canada geese with crisp ivory cheek markings poised beside a carved aged-cedar skiff oar over calm river ripples, etched water lily pads, shoal granite, and warm amber-slate maple leaves.',
  },
  'ti-clubs-k': {
    character: 'Common Snapping Turtle · Sovereign of the Shallows',
    lore: 'Stately armored olive-slate snapping turtles framed over mossy Canadian granite shallows, smooth river stones, copperplate lily pads, an aged cedar skiff oar, and warm amber-and-slate maple leaves.',
  },

  // Diamonds (Carreau) — Canadian Limestone & Martello
  'ti-diamonds-a': {
    name: 'Ace of Diamonds',
    lore: 'A faceted antique-brass and crimson Diamond inset inside a weathered Kingston limestone Martello tower medallion, flanked by Wolfe Island ferry wake ripples, red and green channel buoys, and silver maple leaves.',
  },
  'ti-diamonds-j': {
    character: 'Painted Turtle · Sentinel of the Shoal',
    lore: 'Sleek dark-olive painted turtles marked with crimson-and-gold shell rims basking along a weathered driftwood bar amid Kingston limestone shoal stones, subtle red and green navigation buoys, carved teal currents, and silver-crimson maples.',
  },
  'ti-diamonds-q': {
    character: 'Lake Sturgeon · Ancient of the Channel',
    lore: 'Armored St. Lawrence lake sturgeons with sculpted dorsal scutes and delicate barbels gliding past a weathered driftwood bar, Kingston limestone shoal stones, red and green buoys, ferry wake lines, and silver-crimson maples.',
  },
  'ti-diamonds-k': {
    character: 'Muskellunge · Apex of the St. Lawrence',
    lore: 'Mottled slate-teal and antique-brass St. Lawrence muskellunge gliding across a weathered driftwood bar amid carved channel currents, Kingston limestone shoal stones, red and green navigation buoys, and silver-crimson maples.',
  },

  // ── Cimarron · Standard 52 (High-Desert to Thin-Air Starfield) ─────────
  'joker-cimarron-1': {
    character: 'Hourglass Raven',
    lore: 'A sharp-eyed desert raven gripping a brass trail bell perched atop a turned wood-and-brass hourglass whose upper bulb cradles the Tooth of Time under peeled Milky Way stars while sparkling turquoise sand spills across red-mesa outcrops, trailed by piñon smoke, golden aspen leaves, and a stamped buffalo-nickel charm.',
  },
  'joker-cimarron-2': {
    character: 'Mirage Boot',
    lore: 'A hand-tooled floral saddle-leather cowboy boot hovering mid-mirage with a melting welt, overflowing with sunset prickly-pear blooms, sage sprigs, a fluttering Milky Way ribbon, and a diamondback skeleton wearing a tiny brass jester-bell collar beside a silver rowel spur.',
  },
  'cim-spades-a': {
    name: 'Ace of Spades',
    lore: 'A desert bighorn ram skull cradled inside an ink-black cosmic Spade brimming with cactus blossoms, Milky Way stardust, drifting topographic contour lines, and a brass rowel spur suspended below.',
  },
  'cim-hearts-a': {
    name: 'Ace of Hearts',
    lore: 'Layered red-sandstone mesa ridges cleft into a beating canyon Heart revealing deep Milky Way starlight, wisps of piñon smoke, sagebrush, golden aspen leaves, and a knapped obsidian arrow.',
  },
  'cim-clubs-a': {
    name: 'Ace of Clubs',
    lore: 'Three blooming prickly-pear pads crowned with golden blossoms and turquoise buds rooting down through swirling desert twilight rings and gnarled juniper bark.',
  },
  'cim-diamonds-a': {
    name: 'Ace of Diamonds',
    lore: 'A faceted Cerrillos turquoise and sandstone Diamond opening onto the Tooth of Time beneath a peeled starfield sky, drifted with sage sprigs and melting antique-brass timepiece gears.',
  },
  'cim-spades-j': {
    character: 'Pronghorn Scout',
    lore: 'A weathered antelope skull hung with brass trail bells and a rowel spur, resting over red-mesa slabs where a battered tin canteen pours a starry Milky Way river into a night-sky Spade.',
  },
  'cim-hearts-j': {
    character: 'Lantern Runner',
    lore: 'A timber-wolf skull exhaling a ribbon of purple constellations beside a brass camp lantern cradling the Tooth of Time over a glowing ember Heart and golden aspen leaves.',
  },
  'cim-clubs-j': {
    character: 'Iron Wrangler',
    lore: 'A coiled diamondback skeleton woven through an antique wood-handled saddle stirrup and heated branding iron blooming with cosmic twilight smoke above a turquoise-studded prickly-pear Club.',
  },
  'cim-diamonds-j': {
    character: 'Melting Surveyor',
    lore: 'A sun-bleached jackrabbit skull poised above a cracked, melting brass trail compass dripping liquid nebula between stacked sandstone trail cairns, floating crystal shards, and aspen leaves.',
  },
  'cim-spades-q': {
    character: 'Sovereign Puma',
    lore: 'A mountain-lion skull crowned in dark raven feathers, flint arrowheads, and turquoise cabochons poised above an etched silver hand-mirror shattering open onto a spiral galaxy and pink prickly-pear blossoms.',
  },
  'cim-hearts-q': {
    character: 'Canyon Stag',
    lore: 'An antlered deer skull wreathed in aspen leaves and turquoise beads above dark constellations framed by golden briars and a cleft sandstone mesa Heart trailing piñon smoke.',
  },
  'cim-clubs-q': {
    character: 'Midnight Mustang',
    lore: 'A wild-horse skull bridled in stamped silver-and-turquoise conchos beneath a crown of desert evening-primrose and datura, braided on a cosmic twilight ribbon around a tasseled prickly-pear Club.',
  },
  'cim-diamonds-q': {
    character: 'Owl Sentinel',
    lore: 'A horned-owl skull framed inside a celestial crescent halo overlooking a turquoise-and-sandstone beveled glass Diamond dripping liquid starlight onto red-rock canyon shelves.',
  },
  'cim-spades-k': {
    character: 'Mesa Monarch',
    lore: 'A horned bull skull wearing a stepped silver-and-turquoise pueblo crown flanked by swooping ravens, crossed obsidian lances, and pine boughs above a split Spade torn open to the Milky Way.',
  },
  'cim-hearts-k': {
    character: 'Elk Warden',
    lore: 'A royal stag skull hung with antique pocket compasses and turquoise drops above a sandstone-cleft Heart stamped with brass buffalo medallions and peeling open onto northern constellations.',
  },
  'cim-clubs-k': {
    character: 'Timber Sovereign',
    lore: 'A grizzly skull crowned in stepped silver and turquoise over crossed ponderosa trail staffs woven with trailing constellations above a gilded prickly-pear Club.',
  },
  'cim-diamonds-k': {
    character: 'Canyon Horologist',
    lore: 'A sweeping bighorn ram skull crowned by a brass compass-rose timepiece halo above a faceted turquoise Diamond framing the Tooth of Time and dripping molten silver into sandstone canyonlands.',
  },

  // ── Tarija · Baraja 48 (Bolivian Andes & Chapaco Textile Edition) ─────────
  // Honoring southern-valley La Chura Tarija alongside the high Cordillera Real
  'joker-tarija-1': {
    character: 'El Diablo Chapaco · Carnaval Mask',
    lore: 'Through February’s Carnaval Chapaco in Tarija, masked revellers weave between guitars, erke horns, and bundles of fragrant sweet basil (albahaca), scattering laughter beneath bright aguayo banners.',
  },
  'joker-tarija-2': {
    character: 'La Alpaca T’ika · Tassel Bearer',
    lore: 'Across the high Bolivian Altiplano, herders adorn prized llamas and alpacas with hand-dyed cochineal and saffron wool ear-tassels (t’ika)—celebrating kinship between herd, mountain, and weaver.',
  },

  // Oros — Inti Sun, Coins & Silver (Andean Sky & Craft)
  'tar-oros-1': {
    name: 'As de Oros',
    lore: 'A hammered antique-brass Andean Inti sunburst medallion sits encircled by stitched saddle-leather, four matched Bolivian cabochons (lapis, turquoise, crimson, amber), and embroidered golden mountain-condor rays.',
  },
  'tar-oros-10': {
    character: 'Inti Huanca · Silversmith of the Topo',
    lore: 'By the steady amber flame of a carved clay lamp, he hammers crescent silver topo shawl pins and punches fine solar stars into bright highland metal.',
  },
  'tar-oros-11': {
    character: 'Nayra Choque · Keeper of the Toqapu Loom',
    lore: 'Tracing centuries-old stepped geometric toqapu squares, she translates terraced mountain shadows and solstice bearings into tightly woven crimson-and-saffron borders.',
  },
  'tar-oros-12': {
    character: 'Pachakuti Apaza · Watcher of the Southern Cross',
    lore: 'From terraced highland ridges beneath crystalline winter skies, he charts the turning of the Southern Cross (Chakana) to mark planting seasons and frost.',
  },

  // Copas — Tarija Vineyards & Festivals (La Chura Tarija)
  'tar-copas-1': {
    name: 'As de Copas',
    lore: 'A colonial hammered-silver and antique-brass ceremonial goblet draped in embroidered Tarija valley grape vines, deep-plum clusters, and magenta aguayo streamers rises from a woven stepped chakana pedestal.',
  },
  'tar-copas-10': {
    character: 'Mateo Aramayo · Chuncho of San Roque',
    lore: 'Dancing in Tarija’s Fiesta Grande de San Roque, he wears a tall feathered headdress and braided streamers, marking every step with wooden clapper and sweet caña flute.',
  },
  'tar-copas-11': {
    character: 'Valeria Castellanos · Comadre of Carnaval Chapaco',
    lore: 'In embroidered shawl and tilted chapaca hat, she carries a ribboned comadres basket brimming with peaches, sweet basil, and valley blooms through Tarija’s sun-warmed plazas.',
  },
  'tar-copas-12': {
    character: 'Don Lisandro Vaca · Master of Erke & Caja',
    lore: 'Balancing a sweeping cow-horn-and-cane erke across his shoulder while keeping steady pulse on the hide caja hand drum, he calls the entire Guadalquivir valley into Carnaval song.',
  },

  // Espadas — High Peaks & Condors (Cordillera Real & Altiplano)
  'tar-espadas-1': {
    name: 'As de Espadas',
    lore: 'An upright forged-steel colonial and Andean broadsword with engraved brass guard and saddle-leather hilt rises between needle-felted snow-capped Cordillera peaks, soaring embroidered condors, and woven wool banners.',
  },
  'tar-espadas-10': {
    character: 'Tupac Mamani · Altiplano Camelid Herder',
    lore: 'Leading llamas and alpacas adorned with bright cochineal and marigold ear-tassels (t’ika), he lays a smooth stone upon each high-pass apacheta cairn before the evening frost settles.',
  },
  'tar-espadas-11': {
    character: 'Killa Quispe · Master Aguayo Weaver',
    lore: 'Counting warp threads in natural indigo, cochineal, and moss dye on her backstrap loom, she weaves stepped mountain ridges and camelid trails into heirloom wool cloth.',
  },
  'tar-espadas-12': {
    character: 'Anselmo Condori · Guide of Illimani',
    lore: 'With braided wool rope and weathered cedar staff, he reads every cloud veil crossing Illimani’s three glaciers and knows where granite scree turns to wind-carved snow.',
  },

  // Bastos — Valley Harvest & Highland Flora (Tarija Vineyards & Highlands)
  'tar-bastos-1': {
    name: 'As de Bastos',
    lore: 'A carved Andean highland hardwood staff bound in hammered brass bands sprouts emerald valley leaves, crimson t’ika wool tassels, and stitched highland wildflowers above a saddle-leather chakana medallion.',
  },
  'tar-bastos-10': {
    character: 'Sebastián Orozco · Vineyard Cooper of Uriondo',
    lore: 'Tending sunlit rows of high-altitude Moscatel vines in the Tarija valley above 1,800 meters, he seals terracotta tinajas at dusk while cool mountain air settles across the arbors.',
  },
  'tar-bastos-11': {
    character: 'Rosario Lema · Spinner of Lapacho Valley',
    lore: 'Beneath spring canopies of rosy lapacho blossoms and blooming valley cacti, she twirls raw alpaca fleece on a carved wooden pushka into fine, even warp thread.',
  },
  'tar-bastos-12': {
    character: 'Don Evaristo Méndez · Keeper of the Golden Maize',
    lore: 'Beside weathered adobe arches and stacked terracotta vessels in San Lorenzo, he braids golden valley maize and sorts natural-dyed skeins cured in mountain sunlight.',
  },

  // ── La Tigra · Standard 52 (Honduran Cloud-Forest & Hardwood Lithograph) ─
  // Celebrating Honduras's La Tigra de El Hatillo cloud forest & hardwoods
  'joker-la-tigra-1': {
    character: 'El Mono Araña · Canopy Acrobat',
    lore: 'Swinging by prehensile tail across mossy mahogany boughs high above El Hatillo, the spider monkey shakes loose rain-heavy orchids and rings carved cedar bells through the morning fog.',
  },
  'joker-la-tigra-2': {
    character: 'El Colibrí Esmeralda · Mist Flash',
    lore: 'Endemic jewel of the Honduran valleys and cloud margins, the Honduran emerald hummingbird hovers inside a refracted golden rain-prism before vanishing into mist-jade ferns.',
  },

  // Spades — Cloud Canopy & Hardwood
  'ltg-spades-a': {
    name: 'Ace of Spades',
    lore: 'A regal Resplendent Quetzal perches along a mossy mahogany bough of La Tigra, its sweeping emerald-and-brass twin tail plumes curving symmetrically down through swirling El Hatillo ridge mist.',
  },
  'ltg-spades-j': {
    character: 'Mateo Zúniga · Cedar Timberman',
    lore: 'Carrying a seasoned hand-gouge along the misted trails of El Hatillo, he harvests only storm-felled mahogany and Spanish cedar, reading every ring of tropical hardwood before striking the first cut.',
  },
  'ltg-spades-q': {
    character: 'Doña Marisol Zelaya · Canopy Botanist',
    lore: 'Beneath strangler figs and giant tree ferns draped in highland mist, she presses cloud-forest fronds and catalogs mossy oak bromeliads in her linen-bound herbarium.',
  },
  'ltg-spades-k': {
    character: 'Don Aurelio Pineda · Master of Lignum Vitae',
    lore: 'Working dense rosewood and lignum vitae alongside mossy limestone relief rubbings inspired by Copán, he carves latticework borders whose grain holds the quiet humidity of the ridge.',
  },

  // Hearts — Winged Jewels & Orchids
  'ltg-hearts-a': {
    name: 'Ace of Hearts',
    lore: 'Honduras’s national bird, the commanding Scarlet Macaw (guacamaya roja), spreads dazzling vermilion, saffron, and wing-tip cobalt plumage through mist-laced cloud-forest orchids and bromeliads.',
  },
  'ltg-hearts-j': {
    character: 'Andrés Valladares · Morpho Scout',
    lore: 'Following the sudden electric flash of blue morpho wings down damp cedar ravines, he maps flowering canopy vines where hummingbirds and scarlet macaws gather after rain.',
  },
  'ltg-hearts-q': {
    character: 'Lucía Morales · Keeper of Orchids',
    lore: 'Draped in an orchid-plum shawl beside hanging wild blossoms and mist-washed bromeliads, she tends the highland epiphyte gardens where Honduran emerald hummingbirds drink at dawn.',
  },
  'ltg-hearts-k': {
    character: 'Don Ernesto Cálix · Warden of Macaws',
    lore: 'Standing beneath weathered highland cedar eaves with a Scarlet Macaw perched proudly on his gloved forearm, he guards nesting hollows across the forested slopes.',
  },

  // Clubs — Jaguar & Forest Myth
  'ltg-clubs-a': {
    name: 'Ace of Clubs',
    lore: 'A stalking highland Jaguar (balam) emerges silently between mossy Copán-inspired carved limestone framing and giant tree ferns—amber coat dappled by filtered cloud-forest light.',
  },
  'ltg-clubs-j': {
    character: 'El Duende · Hatillo Trickster',
    lore: 'Wearing a wide-brimmed hat above mossy waterfall ravines, the diminutive folklore spirit blows three soft notes on a cedar whistle—braiding horse manes and leading careless hikers around in playful circles.',
  },
  'ltg-clubs-q': {
    character: 'La Señora del Danto · Ravine Guardian',
    lore: 'Moving without sound beside the highland tapir (danto) and canopy spider monkeys, she keeps watch over cold spring pools and mossy limestone gorges hidden beneath giant ferns.',
  },
  'ltg-clubs-k': {
    character: 'El Sisimite · Sovereign of the Mist',
    lore: 'Revered mythic guardian of the deepest Honduran cloud forest, crowned in living moss, bromeliads, and ancient carved stone—protector of every jaguar trail and untouched hardwood grove.',
  },

  // Diamonds — Mist, Amber & Gold
  'ltg-diamonds-a': {
    name: 'Ace of Diamonds',
    lore: 'Sun shafts pierce the high fog above an El Hatillo cloud-forest waterfall, refracting liquidambar amber droplets and mist-jade spray across carved hardwood diamond geometry.',
  },
  'ltg-diamonds-j': {
    character: 'Diego Castellanos · Amber Collector',
    lore: 'Gathering fragrant golden liquidambar resin beads along mist-wet highland ridges, he holds each translucent drop up to the fog until it glows like antique brass.',
  },
  'ltg-diamonds-q': {
    character: 'Elena Suazo · Seer of the Sun-Shaft',
    lore: 'Where afternoon fog parts above woven canopy vines, she turns a faceted brass-and-cobalt rain prism to catch the brief golden flare breaking across volcanic peaks.',
  },
  'ltg-diamonds-k': {
    character: 'Don Cristóbal Lanza · Steward of El Hatillo',
    lore: 'Resting one hand upon a mossy carved boundary stone overlooking the volcanic cloud-forest ridge, he charts every watershed cascade feeding the valleys below La Tigra.',
  },

  // ── Bauta · Venetia, Tarot 78 (15th-Century Venetian Tarocchi) ────────────
  'joker-venetia-1': {
    character: 'The Unmasked Prompter',
    lore: 'Holding a painted ivory bauta beneath velvet portico curtains, the prompter cues every player’s entrance one heartbeat ahead of the canal bells.',
  },
  'joker-venetia-2': {
    character: 'The Canal Courier',
    lore: 'Punting silently through morning fog with wax-sealed parchment letters balanced on his oar blade, he delivers dispatches whose ink dries salt-cured.',
  },
  'bauta-major-0': { name: 'Il Matto', lore: 'At the stone footbridge above the quiet lagoon, he steps out with velvet domino and lute while every bell tower sleeps.' },
  'bauta-major-1': { name: 'Il Bagatto', lore: 'Beneath a marbled portico arch he spreads chalice, iron dagger, laurel rod, and stamped ducat across red brocade.' },
  'bauta-major-2': { name: 'La Papessa', lore: 'Seated between twin porphyry columns draped in oxblood damask, she guards the unsealed folio behind a Venetian curtain.' },
  'bauta-major-3': { name: 'L’Imperatrice', lore: 'Beneath lemon trellises overlooking the Adriatic, she wears brocade gold and cradles the carved Venetian heraldic shield.' },
  'bauta-major-4': { name: 'L’Imperatore', lore: 'Enthroned in crimson velvet before sculpted palazzo travertine, he holds the orb and wrought-iron scepter of the lagoon republic.' },
  'bauta-major-5': { name: 'Il Papa', lore: 'In mitered gold embroidery above checkered marble, he lifts two crossed brass keys where guildhall vows are witnessed.' },
  'bauta-major-6': { name: 'Gli Amanti', lore: 'Under gilded fresco clouds, two masked figures clasp palms beside a garlanded Venetian pergola.' },
  'bauta-major-7': { name: 'Il Carro', lore: 'Drawn past triumphal canal arches by paired bays, he guides his gilded canopy with a laurel-wreathed baton.' },
  'bauta-major-8': { name: 'La Forza', lore: 'Calm in crimson and antique gold, she steadies the winged marble lion beside a quiet courtyard fountain.' },
  'bauta-major-9': { name: 'L’Eremita', lore: 'Cloaked along misty flagstones at twilight, he holds a wrought-iron glass lantern beside an olive-crowned walking staff.' },
  'bauta-major-10': { name: 'Ruota della Fortuna', lore: 'Cast in burnished bronze and oxblood enamel, the four-spoked fortune wheel turns between marbled loggia pilasters.' },
  'bauta-major-11': { name: 'La Giustizia', lore: 'Holding an upright Milanese broadsword and balanced brass scales, she presides in quiet scarlet robes.' },
  'bauta-major-12': { name: 'L’Appeso', lore: 'Suspended calmly between cypress poles over gold-leafed fresco plaster, he reads the inverted horizon.' },
  'bauta-major-13': { name: 'La Morte', lore: 'Wrapped in heraldic bone-ivory parchment beneath a gilded scythe, he clears the dry orchard before spring tide.' },
  'bauta-major-14': { name: 'La Temperanza', lore: 'Beside cypress-lined water basins, a winged figure pours slow wine from silver pitcher into an antique bronze amphora.' },
  'bauta-major-15': { name: 'Il Diavolo', lore: 'Upon an obsidian pedestal flanked by bronze oil lamps, horned masks gaze calmly down at slack chains.' },
  'bauta-major-16': { name: 'La Torre', lore: 'Crimson storm-fire parts the crenellated campanile crown while sea mist rises around the brick parapet.' },
  'bauta-major-17': { name: 'La Stella', lore: 'Kneeling on the pebbled lagoon shore under an eight-rayed compass star, she returns fresh water to sea and stone.' },
  'bauta-major-18': { name: 'La Luna', lore: 'Twin watchtowers frame the midnight canal path where amber crescent light shimmers across quiet ripples.' },
  'bauta-major-19': { name: 'Il Sole', lore: 'A gilded sunburst radiates sixteen alternate straight and flame rays over walled garden trellises.' },
  'bauta-major-20': { name: 'Il Giudizio', lore: 'From fresco clouds of vermilion and gold leaf, a winged herald lifts an engraved Venetian brass trumpet.' },
  'bauta-major-21': { name: 'Il Mondo', lore: 'Within a woven oval laurel garland anchored at the four corners, movement completes its circle above the lagoon.' },
  'bauta-ace-wands': { name: 'Ace of Wands', lore: 'A turned walnut baton inlaid with brass collars erupts in fresh olive and gold-leaf shoots above a tiled courtyard.' },
  'bauta-ace-cups': { name: 'Ace of Cups', lore: 'A fluted verdigris-bronze and antique-gold ceremonial chalice rests beneath warm cloister light.' },
  'bauta-ace-swords': { name: 'Ace of Swords', lore: 'An upright forged Italian blade pierces a laurel-and-silk garland beneath bright fresco plaster.' },
  'bauta-ace-pentacles': { name: 'Ace of Pentacles', lore: 'An octagonal compass-star ducat rests framed inside carved Venetian greenery and antique gold.' },
  'bauta-page-wands': { character: 'The Guild Apprentice', lore: 'Reading fresh grain along a sprouting walnut rod, he pauses beside sunlit masonry steps.' },
  'bauta-knight-wands': { character: 'Courier of the Piazza', lore: 'Galloping past terraced battlements with flame-tipped baton raised against the afternoon sky.' },
  'bauta-queen-wands': { character: 'Lady of the Loggia', lore: 'Seated calmly in saffron brocade with walnut staff and sunflower heraldry.' },
  'bauta-king-wands': { character: 'Grand Master of Joinery', lore: 'Enthroned beside sculpted marble lions, holding a gilded baton studded with laurel rings.' },
  'bauta-page-cups': { character: 'Bellini’s Cupbearer', lore: 'Poised by the seawall admiring a silver fish cresting inside a chiseled goblet.' },
  'bauta-knight-cups': { character: 'Envoy of the Lagoon', lore: 'Riding steadily across marshstone causeways, lifting a covered verdigris cup above the mist.' },
  'bauta-queen-cups': { character: 'Dogaressa of Pearls', lore: 'Enthroned upon carved water-stone with an ornate winged chalice resting between her palms.' },
  'bauta-king-cups': { character: 'Admiral of the Arsenal', lore: 'Ruling calmly amid marble sea-scrolls with gilded trident scepter and bronze cup.' },
  'bauta-page-swords': { character: 'Watchman of Rialto', lore: 'Turning briskly into sea wind with drawn steel held alert across his shoulder.' },
  'bauta-knight-swords': { character: 'Cavalier of Iron', lore: 'Charging headlong through wind-swept fresco clouds beneath an upturned visor.' },
  'bauta-queen-swords': { character: 'Magistrate of the Seal', lore: 'Throned high above cloud-streaked marble, holding a vertical steel blade with poised candor.' },
  'bauta-king-swords': { character: 'Doge of the Bench', lore: 'Seated under sculpted arches with bare double-edged blade and scarlet-crimson mantle.' },
  'bauta-page-pentacles': { character: 'Mint Clerk of San Marco', lore: 'Cradling a newly struck compass-star gold ducat carefully to catch northern daylight.' },
  'bauta-knight-pentacles': { character: 'Merchant of Murano', lore: 'Holding reins steady upon terraced farmland while an antique bronze coin gleams in his palm.' },
  'bauta-queen-pentacles': { character: 'Patroness of Silk', lore: 'Nestled inside an orchard bower of crimson pomegranates, balancing a compass-star coin.' },
  'bauta-king-pentacles': { character: 'Master of the Mint', lore: 'Crowned in gilded velvet vines beside carved stone bulls, guarding a minted compass ducat.' },

  // ── Mīzān (ميزان) · Abbasid Baghdad, Baraja 48 (Strictly Aniconic) ───────
  'joker-mizan-1': {
    character: 'Al-Jabr’s Paradox',
    lore: 'An aniconic brass balance hangs tipped off-level beneath a hovering lapis-and-emerald eight-point star—weightless geometry outweighing the empty pan over cobalt girih tilework.',
  },
  'joker-mizan-2': {
    character: 'The Eccentric Shamsa',
    lore: 'A pierced-brass astronomical rosette slips slightly off its center pin over turquoise and cream strapwork, proving even pure symmetry keeps one playful fraction of drift.',
  },
  'miz-oros-1': {
    name: 'As de Oros',
    lore: 'A struck gold dinar rests centered inside twelve-fold girih strapwork—measure weighed against calm plaster and Persian turquoise.',
  },
  'miz-oros-10': {
    character: 'The Assay Balance',
    lore: 'Suspended by braided silk cords above oiled walnut, two brass pans register the slightest grain shaved from a minted coin.',
  },
  'miz-oros-11': {
    character: 'The Caravan Weight',
    lore: 'Stamped bronze cube weights wrapped in camel-saddle leather travel every road between Baghdad and the eastern caravanserais.',
  },
  'miz-oros-12': {
    character: 'The Mint Dome',
    lore: 'Beneath stepped muqarnas arches washed in chalk-white lime, the master die strikes each dinar only when the beam hangs level.',
  },
  'miz-copas-1': {
    name: 'As de Copas',
    lore: 'A tin-glazed turquoise goblet rises from an eight-pointed geometric basin, catching courtyard reflection without a single figural line.',
  },
  'miz-copas-10': {
    character: 'The Tin-Glazed Ewer',
    lore: 'Poured through a narrow curved spout cooled by damp clay, rosewater measures hospitality across the reading hall.',
  },
  'miz-copas-11': {
    character: 'The Siphon Conduit',
    lore: 'Hidden copper pipes step down from the rooftop tank so clear water keeps steady cadence inside the astronomer’s clepsydra.',
  },
  'miz-copas-12': {
    character: 'The Courtyard Fountain',
    lore: 'An octagonal lapis-tiled basin divides one rising spring into four quiet channels mirroring the vaults overhead.',
  },
  'miz-espadas-1': {
    name: 'As de Espadas',
    lore: 'Where chance meets measure: wrought steel and carved stone trace the architecture of wisdom across Abbasid Baghdad.',
  },
  'miz-espadas-10': {
    character: 'The Sighting Rule',
    lore: 'Beveled in watered crucible steel, the straightedge parts rough draft from finished construction along a single scored line.',
  },
  'miz-espadas-11': {
    character: 'The Damascus Dividers',
    lore: 'Two slender steel legs inlaid with gold wire step equal chords around plaster arches until the star polygon locks shut.',
  },
  'miz-espadas-12': {
    character: 'The Horizon Arch',
    lore: 'A pointed limestone portal frames the meridian line at noon, dividing shadow from courtyard glare with quiet discipline.',
  },
  'miz-bastos-1': {
    name: 'As de Bastos',
    lore: 'A turned ash polo-stick wrapped in oiled saddle leather anchors four interlocking girih ribbons of fellowship and order.',
  },
  'miz-bastos-10': {
    character: 'The Turned Mallet',
    lore: 'Balanced along seasoned mulberry wood, the polo mallet carries an arc learned on the dusty maidan into courtyard proportion.',
  },
  'miz-bastos-11': {
    character: 'The Cedar Girih Frame',
    lore: 'Mortised without iron nails, interlocking cedar strips brace the library screen against dry summer wind.',
  },
  'miz-bastos-12': {
    character: 'The Library Pier',
    lore: 'Fluted brick and carved plaster carry the vaulted reading shelves where translated astronomical tables rest in leather cases.',
  },

  // ── Ben-Day · Golden Age, Tarot 78 ──────────────────────────────────────
  'joker-ben-day-1': {
    character: 'The Wild Panel',
    lore: 'A faceless diamond-check jester mask with curled brass bells and bowtie floats inside shattered lightning borders, spilling CMYK halftone shockwaves across the newsprint gutter.',
  },
  'joker-ben-day-2': {
    character: 'Plot Twist!',
    lore: 'A tilted yellow exclamation mark throws its CMYK offset shadow beside a tipped glass ink bottle splashing black plumes across racing comic speed-lines.',
  },
  'bnd-major-0': {
    character: 'The Leap Between Panels',
    lore: 'Stepping clean off the gutter margin in primary ink, he trusts the next halftone frame to catch his boot heel.',
  },
  'bnd-major-1': {
    character: 'The Color Separator',
    lore: 'Over four registration pins he aligns cyan, magenta, yellow, and black until a flat sheet snaps into roaring depth.',
  },
  'bnd-major-7': {
    character: 'The Rocket Coupé',
    lore: 'Riveted crimson fin and cyan speed-lines tear past paper skyscrapers before the newsstand ink dries.',
  },
  'bnd-major-16': {
    character: 'The Split Gutter',
    lore: 'A jagged yellow caption bolt cracks the central panel frame, spilling halftone dots across both facing pages.',
  },
  'bnd-major-19': {
    character: 'The Process Sun',
    lore: 'Sixteen process-amber rays cut crisp through newsprint fog, warming every rooftop antenna along the skyline.',
  },
  'bnd-major-21': {
    character: 'The Final Proof',
    lore: 'Trimmed to the crop marks and approved in grease pencil, the closing splash page holds every hero inside one winged seal.',
  },
  'bnd-wands-a': { lore: 'A cadmium torch lifts through bold ink crosshatching, leaving desert salamander sparks across the gutter.' },
  'bnd-cups-a': { lore: 'A pearl chalice crests out of cobalt Ben-Day waves, rimmed in crisp white gouache highlights.' },
  'bnd-swords-a': { lore: 'A winged silver helm cleaves pop-orchid halftone clouds with a single razor-clean ink stroke.' },
  'bnd-pentacles-a': { lore: 'A stamped process-amber medallion locks onto the center registration mark without a hair of ink bleed.' },
  'bnd-wands-p': { character: 'Spark', lore: 'Running press proofs up from the basement furnace, she leaves smudge-free cadmium trails across every newsstand rack.' },
  'bnd-wands-kn': { character: 'Cinder Dash', lore: 'Vaulting copper water towers in three rapid panels, he answers distress flares before the siren completes its turn.' },
  'bnd-wands-q': { character: 'Cadmium Rose', lore: 'Her gloved palm stills runaway arc lamps along the elevated tracks until the whole avenue reads clear.' },
  'bnd-wands-k': { character: 'Captain Salamander', lore: 'Standing firm in a desert-gold cape, he holds the foundry line whenever an overheated press threatens the block.' },
  'bnd-cups-p': { character: 'Nautilus', lore: 'Reading harbor swells through a brass periscope, he sketches tide charts in waterproof cobalt India ink.' },
  'bnd-cups-kn': { character: 'Riptide', lore: 'Breaking straight through storm-cyan surf, he brings sealed dispatches dry inside an oiled canvas pouch.' },
  'bnd-cups-q': { character: 'Marina Pearl', lore: 'From the lighthouse pier she listens to ship radios through static until every lost crew finds the breakwater.' },
  'bnd-cups-k': { character: 'Admiral Cobalt', lore: 'Charting the outer channel in heavy process blue, he keeps the sea lanes open when fog blanks the skyline.' },
  'bnd-swords-p': { character: 'Mercury Ink', lore: 'Catching dropped copy sheets off the drafting breeze, he spots a misprinted coordinate before the plate hits zinc.' },
  'bnd-swords-kn': { character: 'Jetstream', lore: 'Banking past clock-tower gargoyles in a winged helm, he delivers morning extras ahead of the first streetcar.' },
  'bnd-swords-q': { character: 'Orchid Blade', lore: 'One sharp stroke of her ruling pen trims bloated storylines down to clean action and unyielding truth.' },
  'bnd-swords-k': { character: 'Lord Winghelm', lore: 'Presiding from the skyway parapet, he weighs rival hero claims by evidence inked straight onto the blotter.' },
  'bnd-pentacles-p': { character: 'Loupe', lore: 'Peerless with an eight-power brass magnifier, she inspects every Ben-Day screen dot for registration drift.' },
  'bnd-pentacles-kn': { character: 'Press-Runner', lore: 'Hauling heavy zinc plates across town in a sidecar, he never misses the Thursday morning print lock.' },
  'bnd-pentacles-q': { character: 'Amber Register', lore: 'She keeps the four-color ink ledger balanced to the ounce, guarding process amber against cheap yellow stock.' },
  'bnd-pentacles-k': { character: 'Master Halftone', lore: 'At the broad oak composing stone he stamps the golden house seal only when all four color plates align.' },

  // ── Masorah (דוד) · Carpet-Page & Klaf Craft, Standard 52 ───────────────
  'joker-masorah-1': {
    character: 'The Master Sofer',
    lore: 'He trims a goose quill at an oblique angle over scraped calfskin, testing iron-gall ink in the margin before touching the column.',
  },
  'joker-masorah-2': {
    character: 'Keeper of the Rimonim',
    lore: 'When chased silver bells chime softly against cedar rollers, even the busiest scriptorium pauses to count the lines.',
  },
  'mas-spades-a': { name: 'Crown of Klaf', lore: 'A dry-point crown and ruled klaf sheet wait beneath a sharpened reed, where every letter’s spacing is measured first.' },
  'mas-hearts-a': { name: 'Pomegranate & Flame', lore: 'A split gilded pomegranate and seven-branched flame warm the scraped vellum margin with quiet orchard light.' },
  'mas-clubs-a': { name: 'Rollers of the Etz Chaim', lore: 'Turned cedar rollers of the Etz Chaim anchor the stitched parchment seam against centuries of turning palms.' },
  'mas-diamonds-a': { name: 'Twelve Stones of the Calendar', lore: 'Twelve cut stones and concentric calendar wheels balance tekhelet lapis without inscribing a single sacred Name.' },
  'mas-spades-j': { character: 'The Quill-Cutter', lore: 'Testing feather barrels against his thumbnail, he keeps twelve sharp nibs ready before the morning light hits the desk.' },
  'mas-spades-q': { character: 'Mistress of the Klaf', lore: 'She inspects stretched parchment against the north window, rejecting any skin with a hidden pinprick or uneven grain.' },
  'mas-spades-k': { character: 'Chief Masorete', lore: 'Counting every word and marginal note across columns of iron-gall ink, he guards transmission against the smallest slip.' },
  'mas-hearts-j': { character: 'The Wick-Trimmer', lore: 'Keeping olive-oil cups clear of soot, he holds steady amber light beside the illuminated carpet page past dusk.' },
  'mas-hearts-q': { character: 'Gilder of Pomegranates', lore: 'Breathing gently onto bole-sized vellum, she burnishes split pomegranates in leaf gold with a polished agate tooth.' },
  'mas-hearts-k': { character: 'Warden of the Lamp', lore: 'He sets the polished brass menorah beside the reading lectern so shadow never falls across a stitched seam.' },
  'mas-clubs-j': { character: 'The Cedar Turner', lore: 'Shaving fragrant cedar handles on a bow-lathe, he balances both rollers so heavy parchment turns without strain.' },
  'mas-clubs-q': { character: 'Binder of Folios', lore: 'Drawing waxed linen thread through pierced quires, she locks carpet pages inside blind-tooled oak boards.' },
  'mas-clubs-k': { character: 'Keeper of the Scroll-Case', lore: 'He clasps chased silver hinges around dry cedar cases, sealing the scriptorium’s finest vellum from winter damp.' },
  'mas-diamonds-j': { character: 'The Margin Micrographer', lore: 'Writing hair-thin commentary into interlocking geometric knots, he turns textual notes into border lacework.' },
  'mas-diamonds-q': { character: 'Lapidary of the Twelve', lore: 'Setting carnelian, jasper, and lapis beside ruled calendar tables, she keeps every pigment ground from true stone.' },
  'mas-diamonds-k': { character: 'Reader of the New Moon', lore: 'Sighting the first thin crescent above the courtyard wall, he verifies the intercalated lunar wheel in fresh ink.' },

  // ── Harvey · Quilt & Silk, Tarot 78 ─────────────────────────────────────
  'joker-harvey-1': {
    character: 'The Quilt Piecer',
    lore: 'Working with bone thimble and beeswaxed thread, he joins eight narrow silk strips until charcoal linen holds every hue.',
  },
  'joker-harvey-2': {
    character: 'The Silk Dyer',
    lore: 'Lifting damp skeins from simmering copper kettles, he hangs rose, marigold, and indigo to cure cleanly in San Francisco fog.',
  },
  'hrv-major-0': {
    character: 'The First Uncut Bolt',
    lore: 'Unbleached cotton-rag cloth lies flat across the cutting table before chalk or shears claim the first diagonal bias.',
  },
  'hrv-major-2': {
    character: 'The Pattern Drawer',
    lore: 'Pinning brown-paper diamond templates along the grain, she ensures every mitered corner meets without puckering.',
  },
  'hrv-major-8': {
    character: 'The Level Seam',
    lore: 'Pressed flat with a heavy cast-iron flatiron, opposite bias edges pull equal tension from center hub to chevron binding.',
  },
  'hrv-major-14': {
    character: 'The Eight-Vat Blend',
    lore: 'Madder, marigold, woad, and logwood cool side by side in stoneware crocks until eight calm shades answer one another.',
  },
  'hrv-major-19': {
    character: 'The Castro Morning',
    lore: 'Salt light lifts off the bay onto hanging hand-dyed banners, turning quiet attic craft into a street-wide beacon.',
  },
  'hrv-major-21': {
    character: 'The Bound Heirloom',
    lore: 'Finished in chevron quilt-binding and fine hand-quilted diamonds, the textile folds away ready to outlast a century.',
  },
  'hrv-wands-a': { name: 'Ace of Wands', lore: 'A single bias strip of vermilion and marigold twill warms dark slubbed linen like embers under hearth cloth.' },
  'hrv-cups-a': { name: 'Ace of Cups', lore: 'Rose-pink and muted turquoise silk ribbons cross smoothly, still carrying the clean scent of rinsed rainwater.' },
  'hrv-swords-a': { name: 'Ace of Swords', lore: 'Forged tailoring shears rest along midnight-indigo cloth, parting clean mitered seams without fraying the weft.' },
  'hrv-pentacles-a': { name: 'Ace of Pentacles', lore: 'An ivory-and-gold compass-prism hub sits stitched tight at the center—no monogram, only needlework holding true.' },
  'hrv-wands-p': { character: 'Madder', lore: 'Weighing dried roots beside the simmering kettle, he coaxes warm brick-vermilion out of cold rainwater.' },
  'hrv-wands-kn': { character: 'Saffron', lore: 'Carrying folded silk bolts across steep neighborhood hills, he keeps the upper-floor workroom supplied before noon.' },
  'hrv-wands-q': { character: 'Marigold', lore: 'Pressing burnt-marigold triangles along crisp creases, she builds the sunburst points that warm the charcoal ground.' },
  'hrv-wands-k': { character: 'Weld', lore: 'Steeping autumn blossoms in brass cauldrons, he sets golden-ochre fast so sunlight deepens the twill instead of fading it.' },
  'hrv-cups-p': { character: 'Cochineal', lore: 'Grinding crimson scales in a stone mortar, she mixes the soft rose-pink stripe that opens Gilbert Baker’s first banner.' },
  'hrv-cups-kn': { character: 'Verdigris', lore: 'Testing copper-mordanted baths by the open window, he balances muted turquoise between bay water and sky.' },
  'hrv-cups-q': { character: 'Rosewater', lore: 'Rinsing finished silk panels in cool tubs until the bath runs clear, she hangs each length gently over cedar dowels.' },
  'hrv-cups-k': { character: 'Woad', lore: 'Turning the reduction vat with a long ash paddle, he watches pale green silk bloom calm blue in morning air.' },
  'hrv-swords-p': { character: 'Shears', lore: 'Chalking crisp quarter-inch allowances across slubbed linen, she trims mitered corners before a single pin shifts.' },
  'hrv-swords-kn': { character: 'Shuttle', lore: 'Driving the hardwood shuttle cleanly across the wide floor loom, he lays tight warp-and-weft grain for the backing cloth.' },
  'hrv-swords-q': { character: 'Indigo', lore: 'Dipping midnight cloth seven slow times in the deep vat, she grounds every bright stripe against quiet slate.' },
  'hrv-swords-k': { character: 'Logwood', lore: 'Simmering dark heartwood chips into dusty plum, he closes the eighth band with solemn permanence.' },
  'hrv-pentacles-p': { character: 'Thimble', lore: 'Running even quilting stitches through cotton batting, he anchors tiny brass eyelets into each dark corner.' },
  'hrv-pentacles-kn': { character: 'Bobbins', lore: 'Winding beeswaxed linen thread onto turned spools, he keeps every hand around the quilting frame supplied.' },
  'hrv-pentacles-q': { character: 'Flax', lore: 'She weaves warm unbleached cotton-rag borders that frame the starburst cleanly without distracting from its seams.' },
  'hrv-pentacles-k': { character: 'Loomwright', lore: 'Squaring mortised maple frames at the top of the stairs, he keeps the heirloom guild’s worktable steady for every hand.' },

  // ── Quiet Hours (Vesperine) · Lumenfruit & Vine, Standard 52 ────────────
  'joker-quiet-hours-1': {
    character: 'The Lantern Keeper',
    lore: 'He carries one amber glass bud down the navy corridor after midnight, waking only the petals meant to open in stillness.',
  },
  'joker-quiet-hours-2': {
    character: 'The Night Vine',
    lore: 'Gilt tendrils slip beneath the conservatory door while the house sleeps, tying loose teacups to the trellis.',
  },
  'qhr-spades-a': { name: 'Ace of Spades', lore: 'An ink-dark spade holds still beneath pinprick starlight, where the house breath slows past eleven.' },
  'qhr-hearts-a': { name: 'Ace of Hearts', lore: 'One amber lumenfruit glows softly inside curled gilt leaves, warming the slate table without casting harsh glare.' },
  'qhr-clubs-a': { name: 'Ace of Clubs', lore: 'A single night-blooming vine unfurls three dark leaves across brushed midnight linen.' },
  'qhr-diamonds-a': { name: 'Ace of Diamonds', lore: 'Small white blossoms catch faint starlight inside a brass-rimmed conservatory pane.' },
  'qhr-spades-j': { character: 'Wick-Snuffer', lore: 'Moving softly in felt slippers, he trims every parlor candle down to a steady bead before midnight fog arrives.' },
  'qhr-spades-q': { character: 'Lady Vesper', lore: 'Seated by the indigo window with cool slate tea, she reads the hour when garden stones finally yield their warmth.' },
  'qhr-spades-k': { character: 'Warden of Ink', lore: 'Dipping a broad nib into midnight indigo, he records only what the conservatory says once the guests depart.' },
  'qhr-hearts-j': { character: 'Ember-Carrier', lore: 'Cupping warm peach-amber coals inside a pierced brass dish, he keeps the greenhouse pipes ticking softly till dawn.' },
  'qhr-hearts-q': { character: 'Hearth-Trellis', lore: 'She trains fragrant amber blossoms along the warm brick chimney so winter drafts sweeten before entering the room.' },
  'qhr-hearts-k': { character: 'The Lumenfruit', lore: 'Hanging heavy on a gilded bough, its soft orchard glow lets late readers turn pages without striking a match.' },
  'qhr-clubs-j': { character: 'Tendril-Pruner', lore: 'With small brass shears oiled in clove, he guides curling vines clear of the latch before morning dew binds them.' },
  'qhr-clubs-q': { character: 'Mistress of Hydrangea', lore: 'Testing rain-soaked soil with iron filings, she shifts cool slate-blue petals toward deep indigo before frost.' },
  'qhr-clubs-k': { character: 'Old Espalier', lore: 'Rooted beside the brick garden wall for sixty winters, his knotted branches carry the quiet calendar of the house.' },
  'qhr-diamonds-j': { character: 'Dew-Catcher', lore: 'Setting thin glass saucers beneath small white flowers, he collects clear night-water before first sunlight strikes.' },
  'qhr-diamonds-q': { character: 'Star-Glass', lore: 'She wipes condensation off the skylight dome so pinprick constellations stay legible above the slate floorboards.' },
  'qhr-diamonds-k': { character: 'The Night Botanist', lore: 'Pressing nocturnal petals between sheets of dark cotton paper, he indexes blooms that close at sunrise.' },

  // ── Wilder · Wild Motherhood · Fauna & Bramble, Standard 52 ─────────────
  'joker-wilder-1': {
    character: 'The Fawn of Bramble',
    lore: 'Curled warm inside deep moss where blackberry thorns arch low, the spotted fawn stays unseen until footsteps pass.',
  },
  'joker-wilder-2': {
    character: 'The Forest Piper',
    lore: 'Piping low reed notes from a fallen alder bridge, he calls stray fledglings back toward the hedge before dusk.',
  },
  'wld-spades-a': { name: 'Ace of Spades', lore: 'An ancient oak crown rises from deep thicket shade, its engraved acorns weighting the quiet meadow edge.' },
  'wld-hearts-a': { name: 'Ace of Hearts', lore: 'Wild briar roses curl around a mossy woven nest where warm speckled eggs rest clear of rain.' },
  'wld-clubs-a': { name: 'Ace of Clubs', lore: 'Three clover leaves and fern fronds lean across a cold meadow brook lined with smooth slate stones.' },
  'wld-diamonds-a': { name: 'Ace of Diamonds', lore: 'Ripe wild blackberries hang heavy above a clearing where spotted fawns sleep through warm afternoon.' },
  'wld-spades-j': { character: 'Acorn-Jay', lore: 'Tucking bright acorns beneath oak leaf-litter, he plants half the meadow’s future thickets by honest forgetfulness.' },
  'wld-spades-q': { character: 'Vixen of the Hollow', lore: 'Watching from an ancient oak root den, she tests every breeze off the bramble before letting her kits step outside.' },
  'wld-spades-k': { character: 'The Old Oak Stag', lore: 'Carrying mossy antlers beneath tangled boughs, he guards the deep thicket paths where winter winds lose their bite.' },
  'wld-hearts-j': { character: 'Wren of the Hedge', lore: 'Stitching moss and horsehair into a domed pocket among thorns, she sings louder than birds three times her weight.' },
  'wld-hearts-q': { character: 'Mother Thrush', lore: 'Lining her clay-walled cup with fine grass beneath briar roses, she stays motionless while shadows cross the clearing.' },
  'wld-hearts-k': { character: 'Robin of the Briar', lore: 'Claiming the highest hawthorn twig at dawn, he marks the warm boundary of every nesting hedge in clear song.' },
  'wld-clubs-j': { character: 'Brook-Vole', lore: 'Paddling cleanly between mossy stepping-stones, he tunnels dry pantries right beside the running brook’s bend.' },
  'wld-clubs-q': { character: 'Doe of the Fern', lore: 'Leading her spotted fawn through shoulder-high bracken, she chooses only mossy glades where cold water runs shallow.' },
  'wld-clubs-k': { character: 'Badger of the Weir', lore: 'Clearing fallen twigs from the stone brook-weir by moonlight, he keeps the mossy bank firm through autumn rain.' },
  'wld-diamonds-j': { character: 'Bramble-Hare', lore: 'Couched flat beneath drooping blackberry canes, he watches meadow hawks pass without twitching a single ear.' },
  'wld-diamonds-q': { character: 'Blackberry Weaver', lore: 'Gathering dark fruit and wild rosehips into a rush basket, she leaves the highest boughs untouched for winter birds.' },
  'wld-diamonds-k': { character: 'Barn Owl of the Meadow', lore: 'Drifting silent over dusk grass on fringed pale wings, he counts every rustle from hedgerow to brook.' },

  // ── Grimm · Raven & Briar, Standard 52 ──────────────────────────────────
  'joker-grimm-1': {
    character: 'The Lantern Keeper',
    lore: 'Swinging a smoke-stained tallow lantern through spruce fog, he lights footpaths that vanish once you glance behind you.',
  },
  'joker-grimm-2': {
    character: 'The Hollow Key',
    lore: 'Cast in dark iron with a hollowed barrel, it turns inside garden lockplates whose original doors burned down a century ago.',
  },
  'grm-spades-a': { name: 'Ace of Spades', lore: 'Forged iron thorns and a carved Gothic lockplate clamp shut across dark Black Forest timber.' },
  'grm-hearts-a': { name: 'Ace of Hearts', lore: 'An oxblood wild rose blooms beside a dripping tallow taper, drawing death’s-head moths out of wet spruce.' },
  'grm-clubs-a': { name: 'Ace of Clubs', lore: 'Curled oak leaves and tall spruce spires interlock over a moss-covered forest boundary stone.' },
  'grm-diamonds-a': { name: 'Ace of Diamonds', lore: 'An iron skeleton key rests across smoked glass beneath a thin crescent moon and faint sky glyphs.' },
  'grm-spades-j': { character: 'The Thorn-Cutter', lore: 'With leather gloves scarred by blackthorn, he clears narrow winter paths through hedges that grow back by sunrise.' },
  'grm-spades-q': { character: 'Mistress of the Lockplate', lore: 'Filing fresh tumblers into cold iron by candlelight, she knows which bolt opens inward and which keeps secrets fast.' },
  'grm-spades-k': { character: 'Blacksmith of the Mire', lore: 'Quenching dark iron nails in peat-stained bog water, he forges clasps meant to outlast oak coffers and bone.' },
  'grm-hearts-j': { character: 'The Tallow Dipper', lore: 'Drawing linen wicks through warm mutton tallow, he measures winter nights by how cleanly each taper burns.' },
  'grm-hearts-q': { character: 'Spindle-Wife', lore: 'Spinning flax beside an oxblood rosebush at the forest sill, she keeps one bone needle tucked inside her apron hem.' },
  'grm-hearts-k': { character: 'Huntsman of the Glade', lore: 'Resting a horn-handled knife across his wool coat, he reads fresh snow tracks before the spruce drops its rime.' },
  'grm-clubs-j': { character: 'The Ash-Boy', lore: 'Sifting cold hearth embers for dropped iron pins, he knows every chimney draft and back-stair whisper in the manor.' },
  'grm-clubs-q': { character: 'Root-Witch of the Spruce', lore: 'Drying bitter roots and curled oak galls beneath dark eaves, she brews iron-gall ink that never fades on vellum.' },
  'grm-clubs-k': { character: 'Raven of the Ridge', lore: 'Perched high on a lightning-split spruce, he drops silver thimbles and bone buttons onto travelers who keep their word.' },
  'grm-diamonds-j': { character: 'The Glass-Grinder', lore: 'Polishing dark forest potash glass over wet sand, he sets lantern panes that reveal moths before they strike.' },
  'grm-diamonds-q': { character: 'Watcher of the Well', lore: 'Lowering a brass bucket into stone-lined water, she trades dry truths for whatever glints beneath the moss.' },
  'grm-diamonds-k': { character: 'Keeper of the Folio', lore: 'Clasping iron corners over woodcut manuscript leaves, he records every bargain struck beneath the blackthorn.' },

  // ── Sweetgrass · Braid & Basket, Tarot 78 ───────────────────────────────
  'joker-sweetgrass-1': {
    character: 'The Basket Maker',
    lore: 'Drawing damp black-ash splints across her knee, she weaves tight hexagonal rims that hold harvest weight for decades.',
  },
  'joker-sweetgrass-2': {
    character: 'The Three-Sisters Keeper',
    lore: 'Tucking flint corn, pole beans, and squash seed into warm loam, he keeps a three-part pact alive across every clearing.',
  },
  'swg-major-0': {
    character: 'The Clearing Path',
    lore: 'Morning dew settles along waist-high meadow grass where footprints turn aside to leave half the sweetgrass stand uncut.',
  },
  'swg-major-2': {
    character: 'The Birchbark Ledger',
    lore: 'Folded white bark etched by tooth and bone preserves seasonal water levels, trail portages, and family seed notes.',
  },
  'swg-major-8': {
    character: 'The Ash-Splint Weave',
    lore: 'Pounded along the log’s annual growth rings, supple pale strips bend cleanly around sturdy cedar hoops without snapping.',
  },
  'swg-major-14': {
    character: 'The Three-Sisters Mound',
    lore: 'Stalk, vine, and broad leaf share one earthen hill—corn lifts the bean, bean feeds the soil, and squash shades the roots.',
  },
  'swg-major-19': {
    character: 'The Sugarbush Thaw',
    lore: 'Freeze-and-thaw days set clear maple sap dripping into birchbark vessels while woodsmoke rises softly through bare maples.',
  },
  'swg-major-21': {
    character: 'The Seed-Keeper’s Ring',
    lore: 'Labeled cotton jars and coiled grass braids circle the community archive table, linking last autumn’s yield to spring.',
  },
  'swg-wands-a': { lore: 'A single flint-corn stalk wrapped in climbing bean tendrils rises beside late-summer goldenrod.' },
  'swg-cups-a': { lore: 'Three-petaled white trillium opens over damp woodland moss beside low wild strawberry runners.' },
  'swg-swords-a': { lore: 'A fresh three-strand sweetgrass plait dries over split white cedar, holding the warm scent of mown hay.' },
  'swg-pentacles-a': { lore: 'A lidded black-ash basket rests beside pressed red-oak leaves and coiled spruce-root lashing.' },
  'swg-wands-p': { character: 'The Seed-Sower', lore: 'Sorting speckled heirloom beans on a linen apron, she tests germination rates before April rain softens the ridges.' },
  'swg-wands-kn': { character: 'The Ridge-Walker', lore: 'Checking timberline trails in sturdy canvas boots, he logs invasive brush and marks healthy black-ash stands.' },
  'swg-wands-q': { character: 'The Goldenrod Dyer', lore: 'Steeping flower heads and walnut hulls in enamel kettles, she tints wool yarn and porcupine quills in calm autumn tones.' },
  'swg-wands-k': { character: 'The Sugarbush Warden', lore: 'Tapping only broad-trunked sugar maples once night frost lifts, he watches the evaporator pan till amber syrup sheets.' },
  'swg-cups-p': { character: 'The Berry-Gatherer', lore: 'Filling folded birchbark trays with wild June strawberries, she leaves the ripest clusters along the south bank.' },
  'swg-cups-kn': { character: 'The Canoe-Wright', lore: 'Steaming cedar ribs and sealing birch seams with spruce gum, he launches boats light enough to portage alone.' },
  'swg-cups-q': { character: 'The Trillium Botanist', lore: 'Mapping shade-loving white trillium drifts in a waterproof field notebook, she keeps footpath routes clear of tender bulbs.' },
  'swg-cups-k': { character: 'The Watershed Keeper', lore: 'Sampling cold tributary streams before sunrise, he monitors wild-rice beds and gravel spawning shoals across the basin.' },
  'swg-swords-p': { character: 'The Sweetgrass Harvester', lore: 'Snipping clean blades above the root crown with small shears, she leaves the lower meadow unbroken for next July.' },
  'swg-swords-kn': { character: 'The Cedar-Carver', lore: 'Shaping crooked-knife shavings off straight-grained white cedar, he planes paddles and basket rims to an even balance.' },
  'swg-swords-q': { character: 'The Quillwork Tailor', lore: 'Flattening dyed quills with a bone marker, she stitches geometric bands cleanly across dark wool cuffs and moccasin vamps.' },
  'swg-swords-k': { character: 'The Meadow Steward', lore: 'Guiding controlled spring burns along oak-savanna margins, he clears dead thatch so native grasses return vigorous.' },
  'swg-pentacles-p': { character: 'The Splint-Pounder', lore: 'Striking seasoned black-ash logs with the blunt back of an axe, he lifts clean annual layers ready for scraping.' },
  'swg-pentacles-kn': { character: 'The Birchbark Sewer', lore: 'Soaking split spruce roots in warm water, he binds watertight rim coils around winter harvesting baskets.' },
  'swg-pentacles-q': { character: 'The Ribbon-Skirt Maker', lore: 'Pressing satin bands along heavy cotton hems, she pairs meadow colors that swing crisp across the community hall floor.' },
  'swg-pentacles-k': { character: 'The Archive Elder', lore: 'Cataloging regional basket weaves and family seed lineages in cedar drawers, he ensures young hands inherit living technique.' },

  // ── Wonderland · Victorian Pen & Ink, Standard 52 ───────────────────────
  'wnd-spades-a': { name: 'Ace of Spades', lore: 'A brass keyhole set in cross-hatched boxwood opens onto a winding stone stair steeped in iron-gall ink.' },
  'wnd-hearts-a': { name: 'Ace of Hearts', lore: 'Half-painted carmine roses lean beside a bone-china teacup whose amber rim still holds parlor steam.' },
  'wnd-clubs-a': { name: 'Ace of Clubs', lore: 'Clipped boxwood arches and unfurling hart’s-tongue ferns frame a narrow gravel walk past the hedge.' },
  'wnd-diamonds-a': { name: 'Ace of Diamonds', lore: 'An engraved brass pocket watch rests across a checkered lawn tile, its balance wheel ticking counter-clockwise.' },
  'wnd-spades-j': { character: 'The Keyhole Locksmith', lore: 'Filing tiny warded brass keys by gaslight, he keeps three doors locked to every staircase he opens.' },
  'wnd-spades-q': { character: 'The Proof-Reader', lore: 'Examining damp galley proofs through a brass magnifier, she circles every reversed numeral in crisp vermilion pencil.' },
  'wnd-spades-k': { character: 'The Boxwood Master', lore: 'Seasoning end-grain Turkish boxwood blocks in linen wraps, he cuts cross-hatching fine enough to hold parlor shadow.' },
  'wnd-hearts-j': { character: 'The Carmine Painter', lore: 'Balancing a tin of wet crimson lake on a stepladder, he finishes white petals before footsteps cross the flagstone.' },
  'wnd-hearts-q': { character: 'The Rose-Court Hostess', lore: 'Pouring dark Ceylon tea into mismatched porcelain cups, she settles every garden dispute before the saucers cool.' },
  'wnd-hearts-k': { character: 'The Porcelain Steward', lore: 'Counting cracked saucers and silver sugar tongs in a leather ledger, he keeps the long lawn table set for six.' },
  'wnd-clubs-j': { character: 'The Topiary Clipper', lore: 'Snapping heavy wrought shears along boxwood hedges, he trims chess-piece silhouettes straight enough to sight by plumb.' },
  'wnd-clubs-q': { character: 'The Conservatory Ferner', lore: 'Misting maidenhair fronds inside iron-framed Wardian cases, she presses dry garden clippings between blotting sheets.' },
  'wnd-clubs-k': { character: 'The Hedge Surveyor', lore: 'Carrying a brass chain and folded linen map, he charts every blind alley in the labyrinth so guests can still reach tea.' },
  'wnd-diamonds-j': { character: 'The Escapement Apprentice', lore: 'Polishing hairspring studs on pithwood pegs, he keeps spare pocket-watch keys pinned inside his waistcoat lapel.' },
  'wnd-diamonds-q': { character: 'The Checkered-Lawn Arbiter', lore: 'Measuring croquet wickets with an ivory ruler, she calls every illegal move from the shade of a striped parasol.' },
  'wnd-diamonds-k': { character: 'The Pocket-Watch Horologist', lore: 'Holding a brass loupe against reversing gear trains, he insists the hedge keeps steadier hours than London bells.' },

  // ── Edo · Silk-Road by Midnight Lacquer, Standard 52 ────────────────────
  'joker-edo-1': {
    character: 'Midnight Watchman',
    lore: 'He clacks seasoned oak hyoshigi along rain-dark alleys, his lacquered iron tsuba catching lantern sparks beneath cedar eaves.',
  },
  'joker-edo-2': {
    character: 'Rain-Eave Lantern',
    lore: 'Hung on a curved bamboo hook over canal pilings, its oiled washi glow turns black water into flickering mother-of-pearl.',
  },
  'edo-spades-a': { name: 'Ace of Spades', lore: 'A pierced iron sword-guard rests on mirror-black urushi lacquer, edged in cold rainwater and pine soot.' },
  'edo-hearts-a': { name: 'Ace of Hearts', lore: 'A vermilion paper lantern sways over stone bridge rails as warm wick-light stains the canal mist.' },
  'edo-clubs-a': { name: 'Ace of Clubs', lore: 'Cut abalone cranes bank across dark bamboo groves, their inlaid wings flashing silver-green under midnight rain.' },
  'edo-diamonds-a': { name: 'Ace of Diamonds', lore: 'Sprinkled maki-e gold dust traces a crescent moon and Silk Road pack-seal across polished cypress.' },
  'edo-spades-j': { character: 'The Tsuba Chaser', lore: 'Cutting fine wave lines into dark forged iron with a cold chisel, he leaves no burr where a thumb might catch.' },
  'edo-spades-q': { character: 'The Sumi Block-Cutter', lore: 'Driving a narrow knife through seasoned cherrywood, she carves rain-slanted lines crisp enough for a thousand pulls.' },
  'edo-spades-k': { character: 'The Urushi Master', lore: 'Curing layered tree-sap lacquer inside a cedar humidity cabinet, he polishes black panels with charcoal till they mirror lamps.' },
  'edo-hearts-j': { character: 'The Chochin Maker', lore: 'Coiling split bamboo ribs and pasting thin mulberry paper, he paints bold vermilion crests before the rain squall arrives.' },
  'edo-hearts-q': { character: 'The Vermilion Printer', lore: 'Rubbing bamboo baren discs across damp kozo sheets, she registers red lantern seals straight onto midnight key-blocks.' },
  'edo-hearts-k': { character: 'The Canal Bridge-Keeper', lore: 'Raising timber toll-bars before midnight curfew, he notes every silk barge passing beneath his overhanging eaves.' },
  'edo-clubs-j': { character: 'The Raden Cutter', lore: 'Slicing paper-thin abalone shell with a fine saw, he fits iridescent feathers into wet black lacquer beds.' },
  'edo-clubs-q': { character: 'The Silk-Weft Dyer', lore: 'Steeping raw indigo and safflower skeins beside canal steps, she wrings bolts clear in cool river water.' },
  'edo-clubs-k': { character: 'The Crane Inlayer', lore: 'Setting silver wire and pearlescent shell along curved box lids, he turns dark timber into a nocturnal marsh.' },
  'edo-diamonds-j': { character: 'The Gold-Dust Sifter', lore: 'Tapping fine gold filings through a bamboo quill tube, he lays soft maki-e clouds across damp lacquer ridges.' },
  'edo-diamonds-q': { character: 'The Maki-e Finisher', lore: 'Burnishing gold veins with sea-bream tooth tools, she draws moonlight cleanly out of deep midnight resin.' },
  'edo-diamonds-k': { character: 'The Ledger Broker', lore: 'Weighing stamped silver bars beside bound silk manifests, he settles Silk Road accounts before the first watch strikes.' },

  // ── Providence · Gilded Newport & Wampum Memory, Standard 52 ────────────
  'joker-providence-1': {
    character: 'The Broadsheet Devil',
    lore: 'Ink-smudged to his elbows, he pulls one unnumbered proof off the iron press before dawn sea-fret clears the wharf.',
  },
  'joker-providence-2': {
    character: 'The Weir-Keeper',
    lore: 'Checking cedar stakes in Narragansett cordgrass at slack tide, he reads bay weather long before Newport bells chime.',
  },
  'prov-spades-a': { name: 'Ace of Spades', lore: 'Chiseled dark slate and wrought-iron fence spears mark the coastal boundary where mill stone meets tidewater.' },
  'prov-hearts-a': { name: 'Ace of Hearts', lore: 'Polished purple-and-white quahog wampum beads sit strung in tight sinew rows, holding civic memory across the bay.' },
  'prov-clubs-a': { name: 'Ace of Clubs', lore: 'Lead printer’s type, red kiln brick, and a wooden loom shuttle rest together on a salt-scented workbench.' },
  'prov-diamonds-a': { name: 'Ace of Diamonds', lore: 'Leaded conservatory glass and gilded carousel bulbs glow warm gold through rolling Atlantic fog.' },
  'prov-spades-j': { character: 'The Slate-Cutter', lore: 'Splitting blue-gray quarry slabs with wedge and mallet, he chisels crisp dates and narrow serif borders.' },
  'prov-spades-q': { character: 'The Tide-Chart Clerk', lore: 'Entering harbor depths and barometric drops in an oiled-cloth register, she warns coasters before southeasters blow.' },
  'prov-spades-k': { character: 'The Harbor Master', lore: 'Walking the granite seawall in a salt-stiff wool coat, he assigns moorings and settles wharf boundary disputes.' },
  'prov-hearts-j': { character: 'The Quahog Polisher', lore: 'Grinding purple clam-shell rims smooth over wet sandstone, he drills each cylindrical bead by hand bow.' },
  'prov-hearts-q': { character: 'The Wampum Belt-Keeper', lore: 'Reading woven geometric bands aloud at coastal councils, she holds agreements older than any brick courthouse.' },
  'prov-hearts-k': { character: 'The Treaty Scribe', lore: 'Filing witness signatures alongside wampum inventories in dry tin boxes, he refuses to let coastal covenants fade.' },
  'prov-clubs-j': { character: 'The Compositor’s Apprentice', lore: 'Setting cold lead type upside-down in a brass stick, he catches printer’s errors before ink touches rag paper.' },
  'prov-clubs-q': { character: 'The Jacquard Weaver', lore: 'Threading punched pattern cards above rattling brick-mill looms, she turns linen warp into dense damask.' },
  'prov-clubs-k': { character: 'The Brick-Mill Foreman', lore: 'Timing waterwheel gates against the millpond level, he keeps belt shafts running steady through damp river fog.' },
  'prov-diamonds-j': { character: 'The Carousel Electrician', lore: 'Wiping sea-salt off brass sockets along the boardwalk dome, he keeps warm amber bulbs burning through evening fret.' },
  'prov-diamonds-q': { character: 'The Glasshouse Florist', lore: 'Opening roof vents over gilded iron mullions, she tends winter camellias facing the cold Newport lawn.' },
  'prov-diamonds-k': { character: 'The Newport Gilder', lore: 'Laying thin gold leaf over primed cedar molding, he burnishes veranda domes to catch late-afternoon bay glare.' },

  // ── Observatory 52 · Desert Space-Age Lithograph, Standard 52 ───────────
  'joker-observatory-52-1': {
    character: 'The Trajectory Clerk',
    lore: 'Feeding punched data cards across a drafting desk, he spots an unscheduled transit arc before the night shift clocks in.',
  },
  'joker-observatory-52-2': {
    character: 'Echoes on the Dish',
    lore: 'A quiet radio return ripples across the green cathode grid while breeze-block shadows lengthen over alkali dust.',
  },
  'obs-spades-a': { name: 'Ace of Spades', lore: 'A white parabolic dish tilts into indigo desert zenith beside a ground-glass lens and ruled meridian crosshairs.' },
  'obs-hearts-a': { name: 'Ace of Hearts', lore: 'An amber desert range-beacon pulses above stepped mesa ridges as dusk cools the concrete apron.' },
  'obs-clubs-a': { name: 'Ace of Clubs', lore: 'Layered red sandstone strata and stiff Joshua-tree blooms border a brass surveyor’s clinometer.' },
  'obs-diamonds-a': { name: 'Ace of Diamonds', lore: 'A malachite brass transit and cobalt halftone orbital chart lie pinned under lead drafting weights.' },
  'obs-spades-j': { character: 'The Mirror-Grinder', lore: 'Testing paraboloid glass with a Foucault knife-edge in a cellar bay, he polishes rouge dust off telescope blanks.' },
  'obs-spades-q': { character: 'The Parabolic Engineer', lore: 'Calibrating steel azimuth gears at dusk, she keeps the sixty-foot dish steady against canyon gusts.' },
  'obs-spades-k': { character: 'The Dome Director', lore: 'Opening the aluminum shutter once dry desert air steadies, he assigns glass-plate exposures by sidereal clock.' },
  'obs-hearts-j': { character: 'The Range-Beacon Tech', lore: 'Climbing painted lattice towers at twilight, he replaces Fresnel lamp bulbs that guide night supply trucks across the basin.' },
  'obs-hearts-q': { character: 'The Horizon Photometrist', lore: 'Measuring faint zodiacal glow through narrow glass filters, she logs sky clarity from sunset till first gray.' },
  'obs-hearts-k': { character: 'The Dry-Lake Meteorologist', lore: 'Releasing white weather balloons off cracked playa clay, he charts upper-air shear before the dome doors part.' },
  'obs-clubs-j': { character: 'The Core-Sample Collector', lore: 'Labeling basalt and quartz cylinders in wooden trays, he maps old volcanic vents ringing the observatory mesa.' },
  'obs-clubs-q': { character: 'The Mojave Botanist', lore: 'Pressing creosote twigs and desert-star blossoms on cotton cards, she tracks rainfall cycles across fifty dry seasons.' },
  'obs-clubs-k': { character: 'The Mesa Cartographer', lore: 'Sighting bench-marks through a brass alidade, he drafts contour lines that anchor every radio tower to bedrock.' },
  'obs-diamonds-j': { character: 'The Halftone Lithographer', lore: 'Registering cobalt, ochre, and charcoal ink plates on heavy stock, he prints folding star atlases for field stations.' },
  'obs-diamonds-q': { character: 'The Brass-Chart Computer', lore: 'Sliding ivory rules over orbital ephemeris tables, she reduces raw glass-plate coordinates into crisp ink columns.' },
  'obs-diamonds-k': { character: 'The Transit Optician', lore: 'Aligning spider-silk crosshairs inside a brass transit tube, he checks the station’s longitude against bright zenith stars.' },

  // ── Midnight Encore · Najeonchilgi, Standard 52 ─────────────────────────
  'joker-encore-1': {
    character: 'The Spotlight Blade',
    lore: 'Twin silver-chased stage blades flash cleanly beneath curved giwa eaves as indigo beams cross the empty boards.',
  },
  'joker-encore-2': {
    character: 'The Silk Norigae',
    lore: 'A knotted jade-and-crimson tassel sways beside translucent mulberry paper right before the midnight curtain rises.',
  },
  'enc-spades-a': { name: 'Ace of Spades', lore: 'Twin engraved ceremonial blades cross on dark lacquer inlaid with star-pale abalone shell.' },
  'enc-hearts-a': { name: 'Ace of Hearts', lore: 'Full crimson peonies and pale hibiscus petals unfold in foil-stamped relief above backstage footlights.' },
  'enc-clubs-a': { name: 'Ace of Clubs', lore: 'Curved dark-clay giwa roof tiles shelter glowing changhoji latticework as cool night air drifts through the wings.' },
  'enc-diamonds-a': { name: 'Ace of Diamonds', lore: 'A silver ribbon of Eunhasu starlight threads through braided silk maedeup knots and mother-of-pearl stars.' },
  'enc-spades-j': { character: 'The Rigging Grip', lore: 'Hauling hemp fly-lines in soft canvas shoes, he drops lacquered backdrop screens silently on the downbeat.' },
  'enc-spades-q': { character: 'The Sword-Dance Choreographer', lore: 'Chalking arcs along dark pine stage boards, she drills every turn until twin blades chime in unison.' },
  'enc-spades-k': { character: 'The Stage Armor-Smith', lore: 'Etching lotus scrollwork into lightweight silvered steel, he balances ceremonial blades for long midnight performances.' },
  'enc-hearts-j': { character: 'The Call-Boy', lore: 'Tapping wood-block cues past dressing-room screens, he gathers chorus and musicians five quiet minutes before curtain.' },
  'enc-hearts-q': { character: 'The Leading Soprano', lore: 'Steaming her throat beside a porcelain teapot, she steps into the footlight pool wearing embroidered peony silk.' },
  'enc-hearts-k': { character: 'The Orchestra Conductor', lore: 'Holding a slender bamboo baton above silk-strung gayageum and brass chimes, he shapes the final midnight cadence.' },
  'enc-clubs-j': { character: 'The Screen-Mender', lore: 'Patching torn changhoji mulberry panels with rice paste, he keeps backstage silhouettes razor-clean against amber lamps.' },
  'enc-clubs-q': { character: 'The Scenic Lacquerist', lore: 'Inlaying crushed mother-of-pearl into dark wooden proscenium panels, she makes the stage frame shimmer under low gel.' },
  'enc-clubs-k': { character: 'The Roof-Eave Carpenter', lore: 'Mortising curved pine brackets beneath heavy clay giwa tiles, he builds the acoustic canopy that carries quiet vocals.' },
  'enc-diamonds-j': { character: 'The Spotlight Operator', lore: 'Sliding indigo and silver-blue glass gels across brass shutters, he frames the soloists without spilling glare onto the wings.' },
  'enc-diamonds-q': { character: 'The Maedeup Knot-Weaver', lore: 'Tightening symmetrical butterfly and chrysanthemum silk knots, she weights every sash with carved jade pendants.' },
  'enc-diamonds-k': { character: 'The Impresario', lore: 'Unlocking the bronze box-office grille only after moonrise, he keeps the house lights low until the final encore bows.' },

  // ── Audubon · Swan & Magnolia, Standard 52 (strictly heron-free) ────────
  'joker-audubon-1': {
    character: 'The Marsh Naturalist',
    lore: 'Kneeling in a flat-bottom skiff with copperplate sketchbooks, he measures trumpeter wingspans against ruled marsh water.',
  },
  'joker-audubon-2': {
    character: 'The Plumage Keeper',
    lore: 'Arranging shed flight feathers and pine cones on laid cotton rag, she matches translucent watercolor washes to dawn light.',
  },
  'aud-spades-a': { name: 'Ace of Spades', lore: 'A broad trumpeter swan pinion cuts across slate marsh ripples etched in fine copperplate hatching.' },
  'aud-hearts-a': { name: 'Ace of Hearts', lore: 'One waxy white southern magnolia opens beside a resin-beaded loblolly pine cone on cream laid stock.' },
  'aud-clubs-a': { name: 'Ace of Clubs', lore: 'Velvet brown cattail reeds and fine maidenhair fern fronds lean over still, tannin-dark bayou water.' },
  'aud-diamonds-a': { name: 'Ace of Diamonds', lore: 'A song sparrow perches on a ruled compass-chart line, its inked notes trailing across a double-elephant folio margin.' },
  'aud-spades-j': { character: 'The Skiff Poler', lore: 'Guiding a cypress flatboat through reed channels without splashing an oar, he holds the stern steady for field sketches.' },
  'aud-spades-q': { character: 'The Copperplate Etcher', lore: 'Biting fine aquatint grain into smoked copper sheets, she translates marsh mist into crisp gradations of slate gray.' },
  'aud-spades-k': { character: 'The Swan Biographer', lore: 'Logging winter migration arrivals by lantern light, he records every trumpeter flock lifting off the backwater.' },
  'aud-hearts-j': { character: 'The Herbarium Press-Boy', lore: 'Changing damp blotting felts twice a day, he keeps glossy magnolia leaves flat without bruising their cream petals.' },
  'aud-hearts-q': { character: 'The Magnolia Watercolorist', lore: 'Floating gum-arabic glazes onto damp rag paper, she captures the brief pale blush inside an opening blossom.' },
  'aud-hearts-k': { character: 'The Pine-Ridge Forester', lore: 'Gathering fallen cones and recording nesting snags along dry bluffs, he knows where cedar waxwings roost before storm.' },
  'aud-clubs-j': { character: 'The Reed-Blind Builder', lore: 'Weaving cut cattails over willow frames before dawn, he hides observers downwind of wood-duck coves.' },
  'aud-clubs-q': { character: 'The Maidenhair Collector', lore: 'Tracing dark wiry fern stems with a silver-point stylus, she maps shaded limestone springs around the wetland edge.' },
  'aud-clubs-k': { character: 'The Marsh Surveyor', lore: 'Marking tidal channels and sandbar heights in waterproof ink, he plots where belted kingfishers tunnel clay banks.' },
  'aud-diamonds-j': { character: 'The Field-Note Scribe', lore: 'Transcribing sparrow trills and wind bearings in pencil shorthand before rain blurs the open pocket journal.' },
  'aud-diamonds-q': { character: 'The Colorist of Laid Rag', lore: 'Grinding gamboge, Prussian blue, and warm umber on a marble slab, she hand-tints every freshly pulled folio plate.' },
  'aud-diamonds-k': { character: 'The Folio Binder', lore: 'Sewing heavy linen guards between hand-colored double-elephant sheets, he clasps finished volumes in half-morocco boards.' },

  // ── Amenhotep · Scarab & Lotus, Standard 52 ─────────────────────────────
  'joker-amenhotep-1': {
    character: 'The Scarab Carver',
    lore: 'Drilling cool lapis lazuli with copper-tubed sand drills, he snaps a winged seal cleanly into beaten gold cloisonné.',
  },
  'joker-amenhotep-2': {
    character: 'Keeper of the Nilometer',
    lore: 'Descending wet limestone stairs at first light, he chalks the cubit mark that decides the year’s grain tax and irrigation.',
  },
  'amn-spades-a': { name: 'Ace of Spades', lore: 'A winged lapis-lazuli scarab spans a dark indigo ceiling studded with five-pointed temple stars.' },
  'amn-hearts-a': { name: 'Ace of Hearts', lore: 'Polished red carnelian set inside a hammered gold sun-disk warms carved sandstone pillars at noon.' },
  'amn-clubs-a': { name: 'Ace of Clubs', lore: 'Bound blue-lotus blossoms and crisp papyrus sedge stalks rise from calm flood-plain silt.' },
  'amn-diamonds-a': { name: 'Ace of Diamonds', lore: 'Glazed turquoise faience tiles and gold wire bezels catch dry desert sunlight inside a colonnaded court.' },
  'amn-spades-j': { character: 'The Ostracon Apprentice', lore: 'Practicing bold hieratic brush strokes on discarded limestone flakes, he keeps reed pens trimmed for senior scribes.' },
  'amn-spades-q': { character: 'The Star-Clock Watcher', lore: 'Sighting decan stars through a notched palm-rib merkhet on the temple roof, she calls the twelve hours of the night.' },
  'amn-spades-k': { character: 'The Chief Temple Scribe', lore: 'Holding a cedar palette of lampblack and red ochre, he seals royal construction decrees with an intact clay impression.' },
  'amn-hearts-j': { character: 'The Red-Ochre Grinder', lore: 'Rubbing iron-rich desert nodules over a granite palette, he prepares crisp rubric pigment for heading lines and dates.' },
  'amn-hearts-q': { character: 'The Carnelian Seal-Cutter', lore: 'Polishing translucent red stone on fine emery slabs, she engraves cartouche rings that leave clean ridges in wet mud.' },
  'amn-hearts-k': { character: 'The Granary Overseer', lore: 'Tallying wheat sacks beside mudbrick silos, he reconciles flood-season cubits against stored winter rations.' },
  'amn-clubs-j': { character: 'The Papyrus-Strip Presser', lore: 'Laying cross-grained sedge strips under heavy basalt slabs, he burnishes fresh writing rolls smooth with a rounded stone.' },
  'amn-clubs-q': { character: 'The Blue-Lotus Perfumer', lore: 'Steeping fragrant morning lotus petals in pressed moringa oil, she seals alabaster jars for temple festival nights.' },
  'amn-clubs-k': { character: 'The River-Barge Pilot', lore: 'Reading silt-brown eddies past granite shoals, he steers quarry barges loaded with dressed white limestone downstream.' },
  'amn-diamonds-j': { character: 'The Faience Kiln-Tender', lore: 'Firing crushed quartz beads packed in ash-glazed saggars, he pulls bright turquoise amulets clean out of cooling embers.' },
  'amn-diamonds-q': { character: 'The Gold-Leaf Cloisonnist', lore: 'Soldering hair-thin gold strips into lotus cells, she inlays lapis, turquoise, and carnelian flush to the rim.' },
  'amn-diamonds-k': { character: 'The Limestone Relief Master', lore: 'Guiding copper chisels along red-grid plumb lines, he sinks clean profile reliefs that catch raking courtyard shadow.' },

  // ── Urnes · Stag & Serpent, Standard 52 ─────────────────────────────────
  'joker-urnes-1': {
    character: 'The Timber Wright',
    lore: 'He tests seasoned pine staves with the flat of his broadaxe, hearing hollow rot before a single beam goes up.',
  },
  'joker-urnes-2': {
    character: 'The Iron Riveter',
    lore: 'Hammering glowing bog-iron shanks through heavy oak door straps, he clinches every corner plate tight against fjord gales.',
  },
  'urn-spades-a': { name: 'Ace of Spades', lore: 'Riveted black iron hinge-straps and a spread raven wing lock across pine-tarred timber planks.' },
  'urn-hearts-a': { name: 'Ace of Hearts', lore: 'A pale carved-bone stag leaps clear over biting stave-church serpents on smoked dark wood.' },
  'urn-clubs-a': { name: 'Ace of Clubs', lore: 'Swaying pine staves and slender carved leaf-vines climb from sill beam to steep shingled gable.' },
  'urn-diamonds-a': { name: 'Ace of Diamonds', lore: 'An interlaced bronze-and-bone knotwork ring loops over and under itself without a loose end.' },
  'urn-spades-j': { character: 'The Bellows Boy', lore: 'Pumping twin goatskin bellows to a steady orange roar, he keeps charcoal beds even for hinge-strap welding.' },
  'urn-spades-q': { character: 'The Hinge-Strap Smith', lore: 'Drawing hot bog-iron bars into scrolled dragon-head tendrils, she quenches black hardware in linseed oil.' },
  'urn-spades-k': { character: 'The Bog-Iron Master', lore: 'Smelting rust-red marsh ore in clay shaft furnaces, he breaks glowing blooms clean on a scarred granite anvil.' },
  'urn-hearts-j': { character: 'The Antler-Comb Carver', lore: 'Sawing shed reindeer antler into fine-toothed combs, he rivets bone plates together with tiny bronze pins.' },
  'urn-hearts-q': { character: 'The Bone-Relief Cutter', lore: 'Inscribing slender leaping stags into bleached ash-pale bone, she rubs pine soot into every line till the chase stands out.' },
  'urn-hearts-k': { character: 'The Winter Fjord Hunter', lore: 'Returning along frost-crusted birch slopes on ash skis, he brings shed antler racks straight to the carving bench.' },
  'urn-clubs-j': { character: 'The Pine-Tar Boiler', lore: 'Stacking resinous pine roots in earthen kilns, he ladles thick black tar that seals stave walls against sleet.' },
  'urn-clubs-q': { character: 'The Portal-Vine Joiner', lore: 'Undercutting looping serpents and slender shoots in deep relief, she frames the north doorway in living knotwork.' },
  'urn-clubs-k': { character: 'The Stave-Church Master', lore: 'Raising ring-peeled pine masts onto dry stone sills, he locks timber frames tight without a single iron nail.' },
  'urn-diamonds-j': { character: 'The Gouge-Sharpener', lore: 'Honing curved carving gouges over slate oilstones, he keeps every master’s edge keener than a winter gust.' },
  'urn-diamonds-q': { character: 'The Pattern-Chalker', lore: 'Snapping charcoal cords across planed wall planks, she lays symmetrical figure-eight interlacing before any chisel strikes.' },
  'urn-diamonds-k': { character: 'The Ring-Brooch Goldsmith', lore: 'Casting silver-gilt Urnes brooches in fine clay molds, he clasps heavy wool cloaks against coastal spray.' },
};

export function getCardLore(cardId: string): CardLoreEntry | undefined {
  if (CARD_LORE[cardId]) return CARD_LORE[cardId];
  if (cardId.startsWith('joker-')) {
    return cardId.endsWith('-2')
      ? CARD_LORE['joker-standard-2']
      : CARD_LORE['joker-standard-1'];
  }
  return undefined;
}

export function getBackLore(deckType: DeckType): string {
  return BACK_LORE[deckType];
}
