import type { DeckType } from '../engine/decks';

export interface CardLoreEntry {
  lore: string;
  character?: string;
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
    cycleTitle: 'The architecture of wisdom.',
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
    'Turn the print halfway round: paddle answers paddle, snowshoe mirrors snowshoe, and mirrored High Peaks ring a surveyor’s compass at the quiet heart of the birchwood trail.',
  'thousand-islands':
    'Turn the river plate halfway round: twin Great Blue Herons mirror above the parabolic suspension span while fine river spray and a carved cedar ship’s wheel hold the St. Lawrence channel true.',
  tarija:
    'Turn the hand-loomed alpaca wool halfway round: snow-dusted Cordillera peaks, soft highland clouds, t’ika-tasseled alpacas, and Bolivianite ametrine, sodalite, chrysocolla, and garnet stones stitched into burnished saddle leather mirror beneath fine threaded filigree.',
  'la-tigra':
    'Turn the botanical lithograph halfway round: carved limestone and mossy jade step-fretwork cradle tree ferns, bromeliads, drifting mist ribbons, scarlet macaw wings, and quetzal tail plumes around a leafy gold-embroidered seal where a thin ring of cerulean sky peeks beyond the fog.',
  mizan:
    'Turn the Abbasid Baghdad plate halfway round: strictly aniconic dry-point girih strapwork, stepped muqarnas scalloped arches, chalk-white plaster, dusty Persian turquoise, oiled camel-saddle brown, and midnight lapis revolve calmly around a pierced 12-pointed smoked-bronze astrolabe shamsa rosette on bone-ivory cotton-rag margins—sister deck to Dāvid, where chance meets measure.',
  edo:
    'Turn the mirror-black urushi plate halfway round: cut-shell red-crowned cranes, weeping pines, bamboo, curling wave foam, and openwork taiko-bashi bridge lacework gleam in opal-silver, teal, rose, celadon, and violet raden around a raised maki-e gold heart.',
  venetia:
    'Turn the frescoed plate halfway round: Gothic trefoil arches answer one another across canal mist while velvet oxblood curtains part around Murano millefiori glass, mossy verdigris scrolls, and a sliver of calm Adriatic morning sky.',
  providence:
    'Turn the broadsheet plate halfway round: rounded tubular purple-and-ivory quahog wampum bands meet Atlantic storm-navy conservatory domes, copper-bronze rosettes, and an ornate top-down Gilded Age carousel ring aglow with festoon bulbs around a deep-navy sea-fret oculus.',
  cimarron:
    'Turn the risograph plate halfway round: Tooth of Time mirrors beneath a peeled-back ultraviolet Milky Way while sandstone mesas invert into mirage-warped contour rings, Cerrillos turquoise, ravens, sagebrush, and bison.',
  masorah:
    'Turn the klaf vellum plate halfway round: Sephardic carpet-page tessellation, pointed horseshoe arches, split gilded pomegranates, abstract micrographic lacework, and chased Torah silver frame a deep tekhelet lapis seal bearing no sacred Names.',
  'observatory-52':
    'Turn the sun-faded newsprint plate halfway round: sunlit cast-concrete breeze-blocks, Googie radar dishes, palms, Joshua trees, halftone sand contours, and quiet sky anomalies revolve around a malachite-and-brass transit dial.',
  grimm:
    'Turn the woodcut bookplate halfway round: gnarled blackthorn brambles, oxblood wild roses, curled oak leaves, soaring ravens, spruce spires, tallow lanterns, death’s-head moths, and iron skeleton keys shimmer beneath platinum-and-gold filigree and faint celestial sky glyphs around a sculpted forged-iron Gothic lockplate.',
  wonderland:
    'Turn the pen-and-ink wood engraving halfway round: paradoxical topiary mazes, impossible staircases ascending into boxwood walls, gravity-defying streams of amber tea, half-painted white roses, a concealed Cheshire grin, and miniature moonlit worlds inside brass keyholes shimmer beneath delicate gold-and-platinum filigree around an intricate pocket-watch movement hiding the White Rabbit’s own curiosities—with the Riffleroller seal as the sole fixed point in a world of unreliable things.',
  encore:
    'Turn the nocturnal plate halfway round: curved giwa eaves and dancheong brackets crown a guardian dokkaebi mask, white tiger, and flying magpie among plum blossoms and drifting clouds, while twin ceremonial daggers, braided magenta-and-cyan norigae tassels, and an iridescent soundwave horizon answer one another across a pearlescent lotus heart.',
  wilder:
    'Turn the woodland plate halfway round: nesting thrushes, sleeping fawns in deep moss, briar roses, blackberry brambles, and wild acorn boughs mirror around a warm antique-bronze woodland seal.',
  'ben-day':
    'Turn the halftone plate halfway round: twin ascending figures rise between magenta-and-cyan Ben-Day dot columns, paper scrolls, and floating suits around a winged gold hexagram seal.',
  'quiet-hours':
    'Turn the midnight plate halfway round: curling gilt vines, slate blossoms, and tiny pinprick stars gather quietly around a warm glowing lantern bud set against deep navy.',
  audubon:
    'Turn the naturalist plate halfway round: twin trumpeter swans glide across ruled marsh water while sparrows, pine cones, cattails, and fanned corner plumage answer one another around a blooming white magnolia on laid cream parchment.',
  amenhotep:
    'Turn the temple-inlay plate halfway round: twin bound blue-lotus bouquets, sun-burst corners, and winged lapis scarabs set in antique gold revolve smoothly around a cloisonné turquoise rosette framed in ebony and carnelian.',
  urnes:
    'Turn the stave-carved plate halfway round: pale bone stags leap above looping serpents and perched ravens across smoked timber while riveted iron borders answer one another around an interlaced knotwork ring.',
  sweetgrass:
    'Turn the birchbark plate halfway round: braided sweetgrass ribbons, Three Sisters corn tassels, climbing bean vines, yellow squash blossoms, white trillium, wild strawberries, purple aster, goldenrod, fiddlehead ferns, and russet maple leaves mirror calmly around a crimson-and-cream quillwork basket rosette.',
  harvey:
    'Turn the quilted linen plate halfway round: interlocking naturally dyed silk ribbons in Gilbert Baker’s 1978 eight-stripe spectrum—rose-pink, vermilion, marigold, saffron, sage-emerald, turquoise, indigo, and dusty plum—radiate cleanly from a stitched ivory-and-gold compass-prism hub while botanical sprigs, diamond-knot eyelets, and chevron binding echo across charcoal-slate slubbed cloth.',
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
  'joker-thoth-1': {
    lore: 'Flip him face down and he vanishes into the Solar Lithograph; flip him back and the sunburst is already grinning at your hand.',
  },
  'joker-thoth-2': {
    lore: 'Cut entirely from drafting lozenges and a sunburst ruff, he sights the table’s vertical axis through one gleaming brass-dot eye.',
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
  'euc-spades-10': { lore: 'At ten a narrow brass key slipped quietly into the sugar bowl.' },
  'euc-spades-j': { character: 'Silas Pike', lore: 'When Clubs is trump, Silas slips next door holding the spare key to midnight.' },
  'euc-spades-q': { character: 'Mrs. Vale', lore: 'Behind her black silk fan she counts the chimes. She has always been waiting on thirteen.' },
  'euc-spades-k': { character: 'Doctor Bell', lore: 'He certified the hour dead at eleven. His pocket watch has kept mourning since.' },
  'euc-spades-a': { lore: 'The minute hand stood upright in the keyhole, ticking half a beat slow.' },

  // Hearts — The Last Waltz
  'euc-hearts-9': { lore: 'Nine bars into the waltz, a familiar boot heel caught the edge of the rug.' },
  'euc-hearts-10': { lore: 'Ten years buried, and his left shoulder still carried the same tilt.' },
  'euc-hearts-j': { character: 'Kit Lark', lore: 'Call Diamonds and Kit shifts keys. His father gets one unhurried turn across the floor.' },
  'euc-hearts-q': { character: 'Mrs. Lark', lore: 'She keeps her teacup level while the absent ask to cut in.' },
  'euc-hearts-k': { character: 'August Lark', lore: 'He raises rye to his widow. For the length of one trick, she can see the glass.' },
  'euc-hearts-a': { lore: 'One pale water ring on the mahogany lid outlasted the entire affair.' },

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
  'esp-copas-1': { lore: 'One gap left in the limestone—measured to the width of a poured glass.' },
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
  'tarot-major-0': { lore: 'I left a weighted chip to hold my chair and stepped off the ledger.' },
  'tarot-major-1': { lore: 'From two cufflinks, a watch glass, and a strike of flint he built a workable dawn.' },
  'tarot-major-2': { lore: 'She read the sheet I had sworn I filed blank.' },
  'tarot-major-3': { lore: 'She sheltered the lamp flame inside her coat until the glass cleared.' },
  'tarot-major-4': { lore: 'He set the cornerstone himself. His thumbprint still anchors the seal.' },
  'tarot-major-5': { lore: 'My mentor taught me to listen for the breath left between two recorded rulings.' },
  'tarot-major-6': { lore: 'At the landing we chose each other. The manifest took longer to convince.' },
  'tarot-major-7': { lore: 'I gave each shaft a different tension and held the brass bar dead level.' },
  'tarot-major-8': { lore: 'She waited out the gale with her gloved hand resting steady on the collar.' },
  'tarot-major-9': { lore: 'All winter he trimmed the wick of one unfiled question.' },
  'tarot-major-10': { lore: 'For one click of the ratchet, the lowest seat looked straight past the head of the table.' },
  'tarot-major-11': { lore: 'She weighed the promise against the ledger and sent downstairs for brass weights.' },
  'tarot-major-12': { lore: 'Inverted in the cellar light, the copper conduit read like a star chart.' },
  'tarot-major-13': { lore: 'The tailor took my measurements in chalk, nodded once, and let the whole seam out.' },
  'tarot-major-14': { lore: 'Between her two measures, the rye poured slow enough to quiet the room.' },
  'tarot-major-15': { lore: 'He slid the pen across and let me name my terms. I was proud of that signature.' },
  'tarot-major-16': { lore: 'The strike split the observatory dome. From the back bar you could finally see the bay.' },
  'tarot-major-17': { lore: 'One vacuum filament survived the blackout. We set our watches to it for years.' },
  'tarot-major-18': { lore: 'Something wearing my coat reached the far pier half a minute ahead of me.' },
  'tarot-major-19': { lore: 'At noon we laid the wet wool across the railing and stopped checking the clock.' },
  'tarot-major-20': { lore: 'Someone tapped my old callsign twice against the steam pipe. Every year of me stood up.' },
  'tarot-major-21': { lore: 'I recovered my chip. Underneath it lay the blueprint of every room we had missed.' },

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
    lore: 'A desert bighorn ram skull cradled inside an ink-black cosmic Spade brimming with cactus blossoms, Milky Way stardust, drifting topographic contour lines, and a brass rowel spur suspended below.',
  },
  'cim-hearts-a': {
    lore: 'Layered red-sandstone mesa ridges cleft into a beating canyon Heart revealing deep Milky Way starlight, wisps of piñon smoke, sagebrush, golden aspen leaves, and a knapped obsidian arrow.',
  },
  'cim-clubs-a': {
    lore: 'Three blooming prickly-pear pads crowned with golden blossoms and turquoise buds rooting down through swirling desert twilight rings and gnarled juniper bark.',
  },
  'cim-diamonds-a': {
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
  'bauta-major-0': { lore: 'At the stone footbridge above the quiet lagoon, he steps out with velvet domino and lute while every bell tower sleeps.' },
  'bauta-major-1': { lore: 'Beneath a marbled portico arch he spreads chalice, iron dagger, laurel rod, and stamped ducat across red brocade.' },
  'bauta-major-2': { lore: 'Seated between twin porphyry columns draped in oxblood damask, she guards the unsealed folio behind a Venetian curtain.' },
  'bauta-major-3': { lore: 'Beneath lemon trellises overlooking the Adriatic, she wears brocade gold and cradles the carved Venetian heraldic shield.' },
  'bauta-major-4': { lore: 'Enthroned in crimson velvet before sculpted palazzo travertine, he holds the orb and wrought-iron scepter of the lagoon republic.' },
  'bauta-major-5': { lore: 'In mitered gold embroidery above checkered marble, he lifts two crossed brass keys where guildhall vows are witnessed.' },
  'bauta-major-6': { lore: 'Under gilded fresco clouds, two masked figures clasp palms beside a garlanded Venetian pergola.' },
  'bauta-major-7': { lore: 'Drawn past triumphal canal arches by paired bays, he guides his gilded canopy with a laurel-wreathed baton.' },
  'bauta-major-8': { lore: 'Calm in crimson and antique gold, she steadies the winged marble lion beside a quiet courtyard fountain.' },
  'bauta-major-9': { lore: 'Cloaked along misty flagstones at twilight, he holds a wrought-iron glass lantern beside an olive-crowned walking staff.' },
  'bauta-major-10': { lore: 'Cast in burnished bronze and oxblood enamel, the four-spoked fortune wheel turns between marbled loggia pilasters.' },
  'bauta-major-11': { lore: 'Holding an upright Milanese broadsword and balanced brass scales, she presides in quiet scarlet robes.' },
  'bauta-major-12': { lore: 'Suspended calmly between cypress poles over gold-leafed fresco plaster, he reads the inverted horizon.' },
  'bauta-major-13': { lore: 'Wrapped in heraldic bone-ivory parchment beneath a gilded scythe, he clears the dry orchard before spring tide.' },
  'bauta-major-14': { lore: 'Beside cypress-lined water basins, a winged figure pours slow wine from silver pitcher into an antique bronze amphora.' },
  'bauta-major-15': { lore: 'Upon an obsidian pedestal flanked by bronze oil lamps, horned masks gaze calmly down at slack chains.' },
  'bauta-major-16': { lore: 'Crimson storm-fire parts the crenellated campanile crown while sea mist rises around the brick parapet.' },
  'bauta-major-17': { lore: 'Kneeling on the pebbled lagoon shore under an eight-rayed compass star, she returns fresh water to sea and stone.' },
  'bauta-major-18': { lore: 'Twin watchtowers frame the midnight canal path where amber crescent light shimmers across quiet ripples.' },
  'bauta-major-19': { lore: 'A gilded sunburst radiates sixteen alternate straight and flame rays over walled garden trellises.' },
  'bauta-major-20': { lore: 'From fresco clouds of vermilion and gold leaf, a winged herald lifts an engraved Venetian brass trumpet.' },
  'bauta-major-21': { lore: 'Within a woven oval laurel garland anchored at the four corners, movement completes its circle above the lagoon.' },
  'bauta-ace-wands': { lore: 'A turned walnut baton inlaid with brass collars erupts in fresh olive and gold-leaf shoots above a tiled courtyard.' },
  'bauta-ace-cups': { lore: 'A fluted verdigris-bronze and antique-gold ceremonial chalice rests beneath warm cloister light.' },
  'bauta-ace-swords': { lore: 'An upright forged Italian blade pierces a laurel-and-silk garland beneath bright fresco plaster.' },
  'bauta-ace-pentacles': { lore: 'An octagonal compass-star ducat rests framed inside carved Venetian greenery and antique gold.' },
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

  // ── Mīzān (ميزان) · Abbasid Baghdad, Baraja 48 ──────────────────────────
  'joker-mizan-1': {
    character: 'The Brass Astrolabe',
    lore: 'Where chance meets measure: twelve pierced bronze points hold the courtyard’s hidden proportions steady without image or letter.',
  },
  'joker-mizan-2': {
    character: 'The Alidade Arm',
    lore: 'Turned smoothly over chalk-white plaster and weathered lapis, the dry-point sighting rule traces fellowship and balance across every quarter.',
  },
  'miz-espadas-1': {
    lore: 'Where chance meets measure: wrought steel and carved stone trace the architecture of wisdom across Abbasid Baghdad.',
  },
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
