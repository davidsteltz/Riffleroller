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
 * Every cardId references an existing canonical plate across the four featured house editions.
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
      'joker-thoth-1': 'The Counterfeit Sun—the Solar Lithograph back woken up with a wicked grin.',
      'joker-thoth-2': 'The Meridian Jester—diamond lozenges, sunburst ruff, and one gleaming brass-dot eye.',
    },
  },
] as const;
