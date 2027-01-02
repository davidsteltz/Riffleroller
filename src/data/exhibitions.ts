export interface ExhibitionWalk {
  id: string;
  roman: string;
  title: string;
  subtitle: string;
  curatorialNote: string;
  cardIds: readonly string[];
  captions: Record<string, string>;
}

/**
 * Curated cross-edition gallery walks inside The Woodblock Archive.
 * Every cardId references a canonical plate verified against CARD_LORE across the house editions.
 */
export const EXHIBITION_WALKS: readonly ExhibitionWalk[] = [
  {
    id: 'watching-plates',
    roman: 'I',
    title: 'Cards That Watch You Back',
    subtitle: 'Six plates where the engraved figure notices the reader',
    curatorialNote:
      'Most playing cards politely turn away from the table. Across four featured editions, six plates break that bargain—an eye inside the spade, a moon that stares through water, a lantern held directly toward your sleeve.',
    cardIds: [
      'std-spades-a',
      'std-spades-q',
      'tarot-major-18',
      'tarot-major-9',
      'esp-oros-1',
      'joker-euchre-2',
    ],
    captions: {
      'std-spades-a': 'The centerpiece house eye—watching the hand that lays it down.',
      'std-spades-q': 'Amané drives her ferrule straight through the survey, raising water inside the room.',
      'tarot-major-18': 'The Moon doubles every reflection until you cannot tell observer from bank.',
      'tarot-major-9': 'His lantern illuminates the margin, never the path.',
      'esp-oros-1': 'A crowned sun coin minted to stare unblinking across the walls.',
      'joker-euchre-2': 'Beneath the plumwood table, the fifth shadow already knows your bid.',
    },
  },
  {
    id: 'doors-and-thresholds',
    roman: 'II',
    title: 'Doors, Gates & Thresholds',
    subtitle: 'Rooms that open only when drawn in the wrong order',
    curatorialNote:
      'In Granada’s six-gated city, in the riveted ceiling beneath the river, and inside the falling stone of the Tower, thresholds never stay bolted shut.',
    cardIds: [
      'esp-oros-1',
      'joker-spanish-1',
      'std-spades-7',
      'tarot-major-16',
      'tarot-major-21',
      'euc-diamonds-q',
    ],
    captions: {
      'esp-oros-1': 'The outer seal of the walls—every gate begins as a stamped coin.',
      'joker-spanish-1': 'A seventh gate no mason agreed to draw on the city charter.',
      'std-spades-7': 'Seven slate steps rising from a blueprint nobody signed.',
      'tarot-major-16': 'When stone splits, the room remembers it always had a sky.',
      'tarot-major-21': 'The finished wreath marks a doorway that closes gently behind you.',
      'euc-diamonds-q': 'She holds the key to the price until the clock clears midnight.',
    },
  },
  {
    id: 'uncollected-debts',
    roman: 'III',
    title: 'Uncollected Debts',
    subtitle: 'Marks kept on slate, coin, and folded linen',
    curatorialNote:
      'Few characters in the Gallery trade favors out of kindness. These six plates trace how IOUs travel silently between tollhouses, plumwood parlors, and almanacs.',
    cardIds: [
      'std-diamonds-a',
      'std-clubs-k',
      'euc-clubs-j',
      'esp-oros-12',
      'tarot-pentacles-10',
      'tarot-major-11',
    ],
    captions: {
      'std-diamonds-a': 'The original toll struck before the bridge was even built.',
      'std-clubs-k': 'He measures timber debts in silence and wet ink.',
      'euc-clubs-j': 'The young apothecary settles last week’s favor with a bitter vial.',
      'esp-oros-12': 'Every coin circulating inside the walls answers back to the Rey de Oros.',
      'tarot-pentacles-10': 'An inheritance heavy enough to bend three generations of margins.',
      'tarot-major-11': 'Justice waits only until both sides of the ledger dry.',
    },
  },
  {
    id: 'keepers-after-closing',
    roman: 'IV',
    title: 'Keepers After Closing',
    subtitle: 'Eight wild intruders cut for the quiet hours',
    curatorialNote:
      'When the lamps drop low and the regular courts pack away, eight of the house’s wild intruders step through the seams of their editions—borrowed bells, alley lanterns, unlisted trumps, fallen stars, and brass meridians.',
    cardIds: [
      'joker-standard-1',
      'joker-standard-2',
      'joker-euchre-1',
      'joker-spanish-2',
      'joker-tarot-1',
      'joker-tarot-2',
      'joker-thoth-1',
      'joker-thoth-2',
    ],
    captions: {
      'joker-standard-1': 'He collects one brass bell from every hand nobody finished.',
      'joker-standard-2': 'With a lantern beneath the green cloth, sorting stars from lint.',
      'joker-euchre-1': 'The borrowed bell strikes a thirteenth hour nobody owed.',
      'joker-spanish-2': 'An alley lantern that only burns when the six gates bar their shutters.',
      'joker-tarot-1': 'An unlisted trump slipped into the astral deck between revisions.',
      'joker-tarot-2': 'Fallen stars stacked neatly behind the curtain until dawn.',
      'joker-thoth-1': 'The Counterfeit Sun—a brass parhelion split by an emerald-and-cinnabar prism into two phantom mock-suns over Prussian indigo.',
      'joker-thoth-2': 'The Meridian Jester—a stepped obelisk of faceted diamond lozenges rising above limestone stairs to a three-sphere brass finial.',
    },
  },
  {
    id: 'geometry-ink-seal',
    roman: 'V',
    title: 'Geometry, Ink & Seal',
    subtitle: 'Seven plates where compass, klaf, brass meridian, and carved stone hold measure',
    curatorialNote:
      'Across six traditions of astronomical and scribal craft, form never arrives by accident. These seven plates trace how girih proportion, ruled klaf margins, heliostats, pocket optics, and limestone star sights turn ink and metal into lasting calendars.',
    cardIds: [
      'miz-espadas-1',
      'miz-oros-12',
      'mas-spades-k',
      'thoth-major-19',
      'tarot-major-1',
      'obs-diamonds-k',
      'amn-spades-q',
    ],
    captions: {
      'miz-espadas-1':
        'Wrought Abbasid steel and carved stone open the gallery—strictly aniconic geometry laid flat where chance meets measure.',
      'miz-oros-12':
        'Under chalk-white muqarnas arches, the Mint Dome strikes only once its balance beam hangs true.',
      'mas-spades-k':
        'Beside the domed assay, the Chief Masorete counts iron-gall letters down ruled klaf columns against the smallest slip.',
      'thoth-major-19':
        'Twelve brass petals lock onto zenith so noon drops straight down the atrium shaft without a stray shadow.',
      'tarot-major-1':
        'From two cufflinks, a watch glass, and struck flint, the Arcadian Magician turns parlor pocketware into workable dawn.',
      'obs-diamonds-k':
        'Spider-silk crosshairs inside a malachite brass transit verify desert longitude against bright zenith passages.',
      'amn-spades-q':
        'Sighting rising decans through a notched palm-rib merkhet, the Star-Clock Watcher closes the night across carved stone.',
    },
  },
  {
    id: 'masks-silk-paper',
    roman: 'VI',
    title: 'Masks, Silk & Paper',
    subtitle: 'Seven plates bound in hand-dyed twill, newsprint halftones, damask, and black lacquer',
    curatorialNote:
      'Before a story reaches the street or the stage, somebody has to dye the thread, register the halftone pins, and cure the lacquer. These seven plates gather quiltmakers, golden-age inkers, Venetian couriers, and midnight lacquerists around one shared worktable.',
    cardIds: [
      'hrv-pentacles-a',
      'hrv-major-19',
      'bnd-major-1',
      'bnd-swords-q',
      'bauta-major-2',
      'edo-spades-k',
      'enc-clubs-q',
    ],
    captions: {
      'hrv-pentacles-a':
        'Stitched ivory-and-gold needlework holds the center of Harvey’s quilt—no monogram, only hand-pieced tension keeping true.',
      'hrv-major-19':
        'From attic cutting table to Castro street light, eight naturally dyed silk bands lift cleanly into bay breeze.',
      'bnd-major-1':
        'Over four steel registration pins, cyan, magenta, yellow, and black dots lock a flat newsprint sheet into kinetic depth.',
      'bnd-swords-q':
        'One firm pull of Orchid Blade’s ruling pen trims excess melodrama down to crisp linework and unyielding action.',
      'bauta-major-2':
        'Between twin Venetian porphyry columns and oxblood damask, the unsealed folio waits behind a calm carnival mask.',
      'edo-spades-k':
        'Cured inside seasoned cedar humidity cabinets, charcoal-polished urushi turns black tree sap into a deep parlor mirror.',
      'enc-clubs-q':
        'Crushed mother-of-pearl set into dark proscenium timber answers backstage lamps beneath curved Korean giwa eaves.',
    },
  },
  {
    id: 'woodlands-water-nocturne',
    roman: 'VII',
    title: 'Woodlands, Water & Nocturne',
    subtitle: 'Seven plates drawn along damp marsh channels, spruce fog, and midnight garden stone',
    curatorialNote:
      'Step beyond the studio lamps and the parlor’s voice shifts to wet bark, cool granite, and quiet water. These seven plates follow nocturnal roses, briar nests, Great Lakes stewardship, river currents, and copperplate marsh light.',
    cardIds: [
      'grm-hearts-a',
      'qhr-spades-q',
      'wld-hearts-q',
      'swg-major-14',
      'ti-spades-a',
      'adk-spades-a',
      'aud-spades-a',
    ],
    captions: {
      'grm-hearts-a':
        'An oxblood wild rose blooms beside dripping mutton tallow, drawing silent moths out of damp Black Forest spruce.',
      'qhr-spades-q':
        'Seated by an indigo conservatory pane with cool slate tea, Lady Vesper waits for garden stones to release their warmth.',
      'wld-hearts-q':
        'Beneath pink briar thorns, Mother Thrush settles motionless in her clay-lined cup while shadows cross the clearing.',
      'swg-major-14':
        'Flint corn, pole bean, and broad squash leaf share one warm Great Lakes mound—contemporary woodland craft rooted in living soil.',
      'ti-spades-a':
        'Teal St. Lawrence currents coil past a carved cedar skiff oar and crimson maple leaves beneath the steel-arch span.',
      'adk-spades-a':
        'Quartz-lit granite lifts crisp above white pine along Wawôbadenik, where northern ridges register November chill first.',
      'aud-spades-a':
        'A broad trumpeter swan wing parts slate marsh ripples in fine copperplate hatching, closing the walk at open water.',
    },
  },
] as const;
