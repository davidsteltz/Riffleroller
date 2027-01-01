import type { DeckType } from './decks';

export type TableThemeId =
  | 'smoked'
  | 'midnight'
  | 'claret'
  | 'emerald'
  | 'leather'
  | 'cognac'
  | 'ash'
  | 'stone';

export type TableMaterial = 'baize' | 'velvet' | 'leather' | 'wood' | 'stone';

export interface TableThemeConfig {
  id: TableThemeId;
  label: string;
  shortName: string;
  material: TableMaterial;
  materialLabel: string;
  subtitle: string;
  swatchHex: string;
  /** True for light tabletop inlays (Pale Ash, Pentelic Stone) that switch tabletop chrome to dark espresso ink. */
  isLightSurface: boolean;
  /** Outer parlor room page backdrop (kept deep & calm so top header and walnut rail stay grounded). */
  pageBg: string;
  /** Base solid color of the recessed playing surface inside the walnut cabinet frame. */
  surfaceBaseBg: string;
  headerBg: string;
  vignetteBg: string;
  feltOpacityClass: string;
  feltOverlayTint: string;
  arenaBg: string;
  arenaInnerBg: string;
  spreadBg: string;
  controlTrayBg: string;
  accentBorder: string;
}

export const TABLE_THEMES: Record<TableThemeId, TableThemeConfig> = {
  smoked: {
    id: 'smoked',
    label: 'Smoked Velvet',
    shortName: 'Smoked',
    material: 'velvet',
    materialLabel: 'Velvet',
    subtitle: 'Deepened slate-charcoal brushed velvet',
    swatchHex: '#23272E',
    isLightSurface: false,
    pageBg: '#0D0F13',
    surfaceBaseBg: '#12151A',
    headerBg: 'rgba(13, 15, 19, 0.92)',
    vignetteBg:
      'radial-gradient(circle at 50% 18%, rgba(48, 54, 64, 0.30), rgba(9, 11, 14, 0.95) 84%)',
    feltOpacityClass: 'opacity-15 saturate-0 contrast-125',
    feltOverlayTint: 'rgba(18, 21, 27, 0.86)',
    arenaBg:
      'radial-gradient(ellipse at 50% 35%, rgba(42, 47, 56, 0.86) 0%, rgba(23, 27, 33, 0.95) 68%, rgba(13, 15, 19, 0.99) 100%)',
    arenaInnerBg: 'rgba(13, 16, 20, 0.62)',
    spreadBg: 'rgba(17, 20, 25, 0.62)',
    controlTrayBg: 'rgba(13, 15, 19, 0.84)',
    accentBorder: 'rgba(200, 155, 84, 0.28)',
  },
  midnight: {
    id: 'midnight',
    label: 'Midnight Navy',
    shortName: 'Midnight',
    material: 'baize',
    materialLabel: 'Baize',
    subtitle: 'Rich low-glare deep blue baize',
    swatchHex: '#192A52',
    isLightSurface: false,
    pageBg: '#0B1020',
    surfaceBaseBg: '#0E162B',
    headerBg: 'rgba(11, 16, 32, 0.92)',
    vignetteBg:
      'radial-gradient(circle at 50% 18%, rgba(36, 54, 110, 0.34), rgba(8, 11, 24, 0.94) 84%)',
    feltOpacityClass: 'opacity-22 saturate-0 contrast-120',
    feltOverlayTint: 'rgba(16, 24, 52, 0.82)',
    arenaBg:
      'radial-gradient(ellipse at 50% 35%, rgba(30, 46, 92, 0.84) 0%, rgba(16, 25, 54, 0.95) 68%, rgba(9, 15, 34, 0.99) 100%)',
    arenaInnerBg: 'rgba(10, 15, 34, 0.60)',
    spreadBg: 'rgba(12, 18, 39, 0.58)',
    controlTrayBg: 'rgba(10, 15, 34, 0.82)',
    accentBorder: 'rgba(200, 155, 84, 0.30)',
  },
  claret: {
    id: 'claret',
    label: 'Oxblood Burgundy',
    shortName: 'Oxblood',
    material: 'baize',
    materialLabel: 'Baize',
    subtitle: 'Deep wine-red parlor baize',
    swatchHex: '#5C1824',
    isLightSurface: false,
    pageBg: '#1C0A0E',
    surfaceBaseBg: '#270D13',
    headerBg: 'rgba(28, 10, 14, 0.92)',
    vignetteBg:
      'radial-gradient(circle at 50% 18%, rgba(104, 28, 42, 0.34), rgba(20, 7, 10, 0.94) 84%)',
    feltOpacityClass: 'opacity-24 saturate-0 contrast-115',
    feltOverlayTint: 'rgba(54, 14, 22, 0.80)',
    arenaBg:
      'radial-gradient(ellipse at 50% 35%, rgba(92, 24, 38, 0.85) 0%, rgba(54, 14, 22, 0.95) 68%, rgba(31, 8, 13, 0.99) 100%)',
    arenaInnerBg: 'rgba(32, 9, 15, 0.58)',
    spreadBg: 'rgba(36, 10, 16, 0.56)',
    controlTrayBg: 'rgba(28, 9, 13, 0.82)',
    accentBorder: 'rgba(212, 165, 92, 0.30)',
  },
  emerald: {
    id: 'emerald',
    label: 'Deep Forest Baize',
    shortName: 'Forest',
    material: 'baize',
    materialLabel: 'Baize',
    subtitle: 'Classic parlor dark green baize',
    swatchHex: '#154B35',
    isLightSurface: false,
    pageBg: '#0B221A',
    surfaceBaseBg: '#0D2B20',
    headerBg: 'rgba(11, 29, 23, 0.90)',
    vignetteBg:
      'radial-gradient(circle at 50% 18%, rgba(22, 78, 56, 0.30), rgba(7, 24, 18, 0.90) 84%)',
    feltOpacityClass: 'opacity-52',
    feltOverlayTint: 'rgba(13, 46, 34, 0.72)',
    arenaBg:
      'radial-gradient(ellipse at 50% 35%, rgba(23, 84, 60, 0.80) 0%, rgba(11, 43, 31, 0.93) 68%, rgba(7, 28, 20, 0.99) 100%)',
    arenaInnerBg: 'rgba(8, 31, 23, 0.56)',
    spreadBg: 'rgba(8, 32, 23, 0.54)',
    controlTrayBg: 'rgba(9, 26, 20, 0.78)',
    accentBorder: 'rgba(200, 155, 84, 0.28)',
  },
  leather: {
    id: 'leather',
    label: 'Espresso Mahogany',
    shortName: 'Espresso',
    material: 'leather',
    materialLabel: 'Leather',
    subtitle: 'Dark warm walnut & mahogany hide',
    swatchHex: '#553320',
    isLightSurface: false,
    pageBg: '#180F0B',
    surfaceBaseBg: '#23150E',
    headerBg: 'rgba(24, 15, 11, 0.92)',
    vignetteBg:
      'radial-gradient(circle at 50% 18%, rgba(108, 62, 35, 0.30), rgba(17, 10, 7, 0.94) 84%)',
    feltOpacityClass: 'opacity-22 sepia contrast-110',
    feltOverlayTint: 'rgba(42, 24, 15, 0.80)',
    arenaBg:
      'radial-gradient(ellipse at 50% 35%, rgba(76, 44, 27, 0.82) 0%, rgba(44, 25, 16, 0.95) 68%, rgba(25, 14, 9, 0.99) 100%)',
    arenaInnerBg: 'rgba(24, 14, 9, 0.58)',
    spreadBg: 'rgba(26, 15, 10, 0.56)',
    controlTrayBg: 'rgba(24, 14, 10, 0.82)',
    accentBorder: 'rgba(212, 165, 92, 0.32)',
  },
  cognac: {
    id: 'cognac',
    label: 'Burnished Saddle Leather',
    shortName: 'Saddle',
    material: 'leather',
    materialLabel: 'Leather',
    subtitle: 'Matte pebbled cognac club hide',
    swatchHex: '#86542E',
    isLightSurface: false,
    pageBg: '#1E1209',
    surfaceBaseBg: '#3D2412',
    headerBg: 'rgba(30, 18, 9, 0.92)',
    vignetteBg:
      'radial-gradient(circle at 50% 18%, rgba(144, 88, 42, 0.32), rgba(22, 12, 6, 0.95) 84%)',
    feltOpacityClass: 'opacity-18 sepia saturate-125 contrast-105',
    feltOverlayTint: 'rgba(62, 36, 17, 0.78)',
    arenaBg:
      'radial-gradient(ellipse at 50% 35%, rgba(124, 77, 40, 0.84) 0%, rgba(78, 46, 22, 0.95) 66%, rgba(42, 23, 11, 0.99) 100%)',
    arenaInnerBg: 'rgba(38, 21, 10, 0.54)',
    spreadBg: 'rgba(54, 31, 15, 0.62)',
    controlTrayBg: 'rgba(32, 18, 8, 0.84)',
    accentBorder: 'rgba(226, 180, 104, 0.34)',
  },
  ash: {
    id: 'ash',
    label: 'Pale Ash',
    shortName: 'Pale Ash',
    material: 'wood',
    materialLabel: 'Timber',
    subtitle: 'Quiet matte straight-grain Scandi ash',
    swatchHex: '#CCC0AA',
    isLightSurface: true,
    pageBg: '#1C1712',
    surfaceBaseBg: '#CCC0AA',
    headerBg: 'rgba(26, 21, 16, 0.93)',
    vignetteBg:
      'radial-gradient(circle at 50% 18%, rgba(126, 110, 88, 0.24), rgba(22, 18, 13, 0.94) 84%)',
    feltOpacityClass: 'opacity-0',
    feltOverlayTint: 'rgba(204, 192, 170, 0.0)',
    arenaBg:
      'radial-gradient(ellipse at 50% 30%, rgba(218, 208, 189, 0.96) 0%, rgba(201, 189, 168, 0.97) 66%, rgba(176, 162, 140, 0.99) 100%)',
    arenaInnerBg: 'rgba(72, 56, 36, 0.08)',
    spreadBg: 'rgba(204, 192, 170, 0.95)',
    controlTrayBg: 'rgba(28, 22, 16, 0.88)',
    accentBorder: 'rgba(66, 50, 32, 0.26)',
  },
  stone: {
    id: 'stone',
    label: 'Pentelic Stone',
    shortName: 'Pentelic',
    material: 'stone',
    materialLabel: 'Stone',
    subtitle: 'Honed Greek marble with soft veining',
    swatchHex: '#C9C6BD',
    isLightSurface: true,
    pageBg: '#191917',
    surfaceBaseBg: '#C9C6BD',
    headerBg: 'rgba(23, 23, 21, 0.93)',
    vignetteBg:
      'radial-gradient(circle at 50% 18%, rgba(114, 111, 102, 0.24), rgba(20, 20, 18, 0.94) 84%)',
    feltOpacityClass: 'opacity-0',
    feltOverlayTint: 'rgba(201, 198, 189, 0.0)',
    arenaBg:
      'radial-gradient(ellipse at 50% 30%, rgba(211, 208, 200, 0.96) 0%, rgba(196, 193, 184, 0.97) 66%, rgba(172, 168, 159, 0.99) 100%)',
    arenaInnerBg: 'rgba(52, 48, 42, 0.08)',
    spreadBg: 'rgba(201, 198, 189, 0.95)',
    controlTrayBg: 'rgba(24, 22, 19, 0.88)',
    accentBorder: 'rgba(54, 49, 41, 0.26)',
  },
};

// Ordered optically from darkest to lightest across all 8 tabletop surfaces
export const TABLE_THEME_LIST: TableThemeConfig[] = [
  TABLE_THEMES.smoked,
  TABLE_THEMES.midnight,
  TABLE_THEMES.claret,
  TABLE_THEMES.emerald,
  TABLE_THEMES.leather,
  TABLE_THEMES.cognac,
  TABLE_THEMES.ash,
  TABLE_THEMES.stone,
];

export const GLOBAL_DEFAULT_TABLE_THEME: TableThemeId = 'emerald';

export const DECK_DEFAULT_THEMES: Record<DeckType, TableThemeId> = {
  standard: GLOBAL_DEFAULT_TABLE_THEME,
  adirondack: 'emerald',
  'thousand-islands': 'midnight',
  tarija: 'claret',
  'la-tigra': GLOBAL_DEFAULT_TABLE_THEME,
  mizan: 'midnight',
  edo: GLOBAL_DEFAULT_TABLE_THEME,
  venetia: 'claret',
  providence: 'midnight',
  cimarron: 'leather',
  masorah: GLOBAL_DEFAULT_TABLE_THEME,
  'observatory-52': GLOBAL_DEFAULT_TABLE_THEME,
  grimm: GLOBAL_DEFAULT_TABLE_THEME,
  wonderland: 'emerald',
  encore: GLOBAL_DEFAULT_TABLE_THEME,
  wilder: GLOBAL_DEFAULT_TABLE_THEME,
  'ben-day': GLOBAL_DEFAULT_TABLE_THEME,
  'quiet-hours': GLOBAL_DEFAULT_TABLE_THEME,
  audubon: GLOBAL_DEFAULT_TABLE_THEME,
  amenhotep: GLOBAL_DEFAULT_TABLE_THEME,
  urnes: GLOBAL_DEFAULT_TABLE_THEME,
  sweetgrass: GLOBAL_DEFAULT_TABLE_THEME,
  harvey: GLOBAL_DEFAULT_TABLE_THEME,
  hesse: GLOBAL_DEFAULT_TABLE_THEME,
  'north-country': 'midnight',
  spanish: 'leather',
  tarot: 'midnight',
  thoth: 'smoked',
  euchre: 'claret',
};

export function isValidTableThemeId(value: unknown): value is TableThemeId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(TABLE_THEMES, value);
}

export function resolveTableThemeForDeck(
  deckType: DeckType,
  manualTheme: TableThemeId,
  matchDeckTheme: boolean
): TableThemeId {
  return matchDeckTheme ? DECK_DEFAULT_THEMES[deckType] : manualTheme;
}
