import type { PlayingCard } from './decks';
import type { PipCoord } from './looffLayout';

export type { PipCoord };

/**
 * Ben-Day (Signature Edition · Tarot 78) raster plate registry.
 * Features comic book pop-art dot halftone aesthetics, dynamic angles, bold line art,
 * and high-contrast color separations across the Major Arcana.
 * Key formats: `major:${numericValue}`, `${id}`, or `${numericValue}`.
 */
export const BEN_DAY_RASTER_PLATES: Record<string, string> = {
  'major:0': '/assets/aistudio/00_The_Fool_d73d65a2.png',
  'major:1': '/assets/aistudio/01_The_Magician_4165ce31.png',
  'major:2': '/assets/aistudio/02_The_High_Priestess_844d565e.png',
  'major:3': '/assets/aistudio/03_The_Empress_bf728361.png',
  'major:4': '/assets/aistudio/04_The_Emperor_07b12267.png',
  'major:5': '/assets/aistudio/05_The_Hierophant_1c7a07ee.png',
  'major:6': '/assets/aistudio/06_The_Lovers_d846deb4.png',
  'major:7': '/assets/aistudio/07_The_Chariot_6157ae95.png',
  'major:8': '/assets/aistudio/08_Strength_459fab35.png',
  'major:9': '/assets/aistudio/09_The_Hermit_3c181d2b.png',
  'major:10': '/assets/aistudio/10_Wheel_of_Fortune_815753a8.png',
  'major:11': '/assets/aistudio/11_Justice_7c60ac7d.png',
  'major:12': '/assets/aistudio/12_The_Hanged_Man_63bd8c66.png',
  'major:13': '/assets/aistudio/13_Death_5e109600.png',
  'major:14': '/assets/aistudio/14_Temperance_65a4afa8.png',
  'major:15': '/assets/aistudio/15_The_Devil_aafb150e.png',
  'major:16': '/assets/aistudio/16_The_Tower_a636275d.png',
  'major:17': '/assets/aistudio/17_The_Star_dc015aaa.png',
  'major:18': '/assets/aistudio/18_The_Moon_70f68f04.png',
  'major:19': '/assets/aistudio/19_The_Sun_d113da15.png',
  'major:20': '/assets/aistudio/20_Judgement_9997b04b.png',
  'major:21': '/assets/aistudio/21_The_World_3a37d69e.png',
  'bnd-major-0': '/assets/aistudio/00_The_Fool_d73d65a2.png',
  'bnd-major-1': '/assets/aistudio/01_The_Magician_4165ce31.png',
  'bnd-major-2': '/assets/aistudio/02_The_High_Priestess_844d565e.png',
  'bnd-major-3': '/assets/aistudio/03_The_Empress_bf728361.png',
  'bnd-major-4': '/assets/aistudio/04_The_Emperor_07b12267.png',
  'bnd-major-5': '/assets/aistudio/05_The_Hierophant_1c7a07ee.png',
  'bnd-major-6': '/assets/aistudio/06_The_Lovers_d846deb4.png',
  'bnd-major-7': '/assets/aistudio/07_The_Chariot_6157ae95.png',
  'bnd-major-8': '/assets/aistudio/08_Strength_459fab35.png',
  'bnd-major-9': '/assets/aistudio/09_The_Hermit_3c181d2b.png',
  'bnd-major-10': '/assets/aistudio/10_Wheel_of_Fortune_815753a8.png',
  'bnd-major-11': '/assets/aistudio/11_Justice_7c60ac7d.png',
  'bnd-major-12': '/assets/aistudio/12_The_Hanged_Man_63bd8c66.png',
  'bnd-major-13': '/assets/aistudio/13_Death_5e109600.png',
  'bnd-major-14': '/assets/aistudio/14_Temperance_65a4afa8.png',
  'bnd-major-15': '/assets/aistudio/15_The_Devil_aafb150e.png',
  'bnd-major-16': '/assets/aistudio/16_The_Tower_a636275d.png',
  'bnd-major-17': '/assets/aistudio/17_The_Star_dc015aaa.png',
  'bnd-major-18': '/assets/aistudio/18_The_Moon_70f68f04.png',
  'bnd-major-19': '/assets/aistudio/19_The_Sun_d113da15.png',
  'bnd-major-20': '/assets/aistudio/20_Judgement_9997b04b.png',
  'bnd-major-21': '/assets/aistudio/21_The_World_3a37d69e.png',
  'Wands:1': '/assets/aistudio/Ace_of_Wands_f07af0b9.png',
  'Cups:1': '/assets/aistudio/Ace_of_Cups_c02a88f2.png',
  'Swords:1': '/assets/aistudio/Ace_of_Swords_71568c67.png',
  'Pentacles:1': '/assets/aistudio/Ace_of_Pentacles_91c711dd.png',
  'Wands:11': '/assets/aistudio/Page_of_Wands_4015fe1c.png',
  'Cups:11': '/assets/aistudio/Page_of_Cups_9e3db1b3.png',
  'Swords:11': '/assets/aistudio/Page_of_Swords_fbd31b8f.png',
  'Pentacles:11': '/assets/aistudio/Page_of_Pentacles_68268250.png',
  'Wands:12': '/assets/aistudio/Knight_of_Wands_dd36e5ee.png',
  'Cups:12': '/assets/aistudio/Knight_of_Cups_fa189954.png',
  'Swords:12': '/assets/aistudio/Knight_of_Swords_b464d4a5.png',
  'Pentacles:12': '/assets/aistudio/Knight_of_Pentacles_747981dc.png',
  'Wands:13': '/assets/aistudio/Queen_of_Wands_60f25159.png',
  'Cups:13': '/assets/aistudio/Queen_of_Cups_8680c333.png',
  'Swords:13': '/assets/aistudio/Queen_of_Swords_353981dd.png',
  'Pentacles:13': '/assets/aistudio/Queen_of_Pentacles_c1433f65.png',
  'Wands:14': '/assets/aistudio/King_of_Wands_6f286a62.png',
  'Cups:14': '/assets/aistudio/King_of_Cups_92be186e.png',
  'Swords:14': '/assets/aistudio/King_of_Swords_47b8a147.png',
  'Pentacles:14': '/assets/aistudio/King_of_Pentacles_e9f801e4.png',
  'bnd-wands-a': '/assets/aistudio/Ace_of_Wands_f07af0b9.png',
  'bnd-cups-a': '/assets/aistudio/Ace_of_Cups_c02a88f2.png',
  'bnd-swords-a': '/assets/aistudio/Ace_of_Swords_71568c67.png',
  'bnd-pentacles-a': '/assets/aistudio/Ace_of_Pentacles_91c711dd.png',
  'bnd-wands-p': '/assets/aistudio/Page_of_Wands_4015fe1c.png',
  'bnd-cups-p': '/assets/aistudio/Page_of_Cups_9e3db1b3.png',
  'bnd-swords-p': '/assets/aistudio/Page_of_Swords_fbd31b8f.png',
  'bnd-pentacles-p': '/assets/aistudio/Page_of_Pentacles_68268250.png',
  'bnd-wands-kn': '/assets/aistudio/Knight_of_Wands_dd36e5ee.png',
  'bnd-cups-kn': '/assets/aistudio/Knight_of_Cups_fa189954.png',
  'bnd-swords-kn': '/assets/aistudio/Knight_of_Swords_b464d4a5.png',
  'bnd-pentacles-kn': '/assets/aistudio/Knight_of_Pentacles_747981dc.png',
  'bnd-wands-q': '/assets/aistudio/Queen_of_Wands_60f25159.png',
  'bnd-cups-q': '/assets/aistudio/Queen_of_Cups_8680c333.png',
  'bnd-swords-q': '/assets/aistudio/Queen_of_Swords_353981dd.png',
  'bnd-pentacles-q': '/assets/aistudio/Queen_of_Pentacles_c1433f65.png',
  'bnd-wands-k': '/assets/aistudio/King_of_Wands_6f286a62.png',
  'bnd-cups-k': '/assets/aistudio/King_of_Cups_92be186e.png',
  'bnd-swords-k': '/assets/aistudio/King_of_Swords_47b8a147.png',
  'bnd-pentacles-k': '/assets/aistudio/King_of_Pentacles_e9f801e4.png',
};

/**
 * Returns the raster art plate path for a Ben-Day card if available, or null for
 * cards using programmatic pip layout or yet-to-be-painted cards.
 */
export function getBenDayRasterPlate(card: PlayingCard): string | null {
  if (card.deckType !== 'ben-day') return null;

  if (card.isMajorArcana || card.suit === 'Major Arcana') {
    const byId = BEN_DAY_RASTER_PLATES[card.id];
    if (byId) return byId;

    const byKey = BEN_DAY_RASTER_PLATES[`major:${card.numericValue}`];
    if (byKey) return byKey;
  }

  return (
    BEN_DAY_RASTER_PLATES[card.id] ??
    BEN_DAY_RASTER_PLATES[`${card.suit}:${card.numericValue}`] ??
    null
  );
}

/**
 * Warm pop-art vintage newsprint paper stock (`#F4EFE4`), sampled directly from
 * outer margins of the Ben-Day Tarot 78 art plates and card back.
 */
export const BEN_DAY_FACE_PAPER_HEX = '#F4EFE4';

/**
 * Pop-art 4-color process (CMYK & spot) inks calibrated for sharp greyscale distinction
 * and vibrant 1960s comic book cover registration:
 * - Wands: Comic Flame Cadmium Vermilion (`#E05A36`)
 * - Cups: Process Cyan & Cobalt Lagoon (`#1F6FA8`)
 * - Swords: Pop Orchid & Royal Violet (`#6E3E8C`)
 * - Pentacles: Golden Halftone / Process Amber (`#D99426`)
 * - Major Arcana: Deep Comic Navy Ink (`#1F3A5C`)
 */
export function getBenDaySuitInk(suit: string): { hex: string; name: string } {
  switch (suit) {
    case 'Wands':
      return { hex: '#E05A36', name: 'Cadmium Vermilion' };
    case 'Cups':
      return { hex: '#1F6FA8', name: 'Cobalt Cyan' };
    case 'Swords':
      return { hex: '#6E3E8C', name: 'Pop Orchid' };
    case 'Pentacles':
      return { hex: '#D99426', name: 'Process Amber' };
    case 'Major Arcana':
      return { hex: '#1F3A5C', name: 'Comic Navy Ink' };
    case 'Grand':
      return { hex: '#1F3A5C', name: 'Comic Navy Ink' };
    case 'Harlequin':
      return { hex: '#E05A36', name: 'Cadmium Vermilion' };
    default:
      return { hex: '#1F3A5C', name: 'Comic Navy Ink' };
  }
}

/**
 * Standard uppercase plate titles for the 22 Major Arcana cards.
 */
export const BEN_DAY_MAJOR_TITLES: Record<number, string> = {
  0: 'THE FOOL',
  1: 'THE MAGICIAN',
  2: 'THE HIGH PRIESTESS',
  3: 'THE EMPRESS',
  4: 'THE EMPEROR',
  5: 'THE HIEROPHANT',
  6: 'THE LOVERS',
  7: 'THE CHARIOT',
  8: 'STRENGTH',
  9: 'THE HERMIT',
  10: 'WHEEL OF FORTUNE',
  11: 'JUSTICE',
  12: 'THE HANGED MAN',
  13: 'DEATH',
  14: 'TEMPERANCE',
  15: 'THE DEVIL',
  16: 'THE TOWER',
  17: 'THE STAR',
  18: 'THE MOON',
  19: 'THE SUN',
  20: 'JUDGEMENT',
  21: 'THE WORLD',
};

export function getBenDayMajorTitle(numericValue: number): string {
  return BEN_DAY_MAJOR_TITLES[numericValue] ?? `TRUMP ${numericValue}`;
}

/**
 * Balanced Tarot 78 symmetrical pip coordinates (x %, y %, inverted?) calibrated
 * for the 11:19 aspect ratio (2.75" × 4.75") inside Ben-Day's pop-art comic frame.
 */
export const BEN_DAY_PIP_LAYOUTS: Record<number, readonly PipCoord[]> = {
  2: [
    [50, 26, false],
    [50, 74, true],
  ],
  3: [
    [50, 26, false],
    [50, 50, false],
    [50, 74, true],
  ],
  4: [
    [32, 26, false],
    [68, 26, false],
    [32, 74, true],
    [68, 74, true],
  ],
  5: [
    [32, 26, false],
    [68, 26, false],
    [50, 50, false],
    [32, 74, true],
    [68, 74, true],
  ],
  6: [
    [32, 26, false],
    [68, 26, false],
    [32, 50, false],
    [68, 50, false],
    [32, 74, true],
    [68, 74, true],
  ],
  7: [
    [32, 24, false],
    [68, 24, false],
    [50, 37, false],
    [32, 50, false],
    [68, 50, false],
    [32, 76, true],
    [68, 76, true],
  ],
  8: [
    [32, 24, false],
    [68, 24, false],
    [50, 36, false],
    [32, 50, false],
    [68, 50, false],
    [50, 64, true],
    [32, 76, true],
    [68, 76, true],
  ],
  9: [
    [32, 24, false],
    [68, 24, false],
    [32, 41, false],
    [68, 41, false],
    [50, 50, false],
    [32, 59, true],
    [68, 59, true],
    [32, 76, true],
    [68, 76, true],
  ],
  10: [
    [32, 22, false],
    [68, 22, false],
    [50, 33, false],
    [32, 44, false],
    [68, 44, false],
    [32, 56, true],
    [68, 56, true],
    [50, 67, true],
    [32, 78, true],
    [68, 78, true],
  ],
};

export function getBenDayPipCoordinates(numericValue: number): readonly PipCoord[] {
  return BEN_DAY_PIP_LAYOUTS[numericValue] ?? [];
}

export function getBenDayPipSizeClass(numericValue: number): string {
  if (numericValue <= 3) return 'w-[15.5%] h-[15.5%]';
  if (numericValue <= 6) return 'w-[13.8%] h-[13.8%]';
  if (numericValue <= 8) return 'w-[12.2%] h-[12.2%]';
  return 'w-[11.2%] h-[11.2%]';
}
