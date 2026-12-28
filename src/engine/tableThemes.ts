import type { DeckType } from './decks';

export type TableThemeId = 'emerald' | 'midnight' | 'leather' | 'claret' | 'smoked' | 'cognac';
export type TableMaterial = 'baize' | 'velvet' | 'leather';

export interface TableThemeConfig {
  id: TableThemeId;
  label: string;
  shortName: string;
  material: TableMaterial;
  materialLabel: string;
  subtitle: string;
  swatchHex: string;
  pageBg: string;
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
  emerald: {
    id: 'emerald',
    label: 'Emerald Baize',
    shortName: 'Emerald',
    material: 'baize',
    materialLabel: 'Baize',
    subtitle: 'Classic cardroom wool felt',
    swatchHex: '#15543C',
    pageBg: '#0B221A',
    headerBg: 'rgba(11, 29, 23, 0.90)',
    vignetteBg:
      'radial-gradient(circle at 50% 18%, rgba(22, 78, 56, 0.30), rgba(7, 24, 18, 0.90) 84%)',
    feltOpacityClass: 'opacity-55',
    feltOverlayTint: 'rgba(13, 46, 34, 0.72)',
    arenaBg:
      'radial-gradient(ellipse at 50% 35%, rgba(24, 86, 62, 0.78) 0%, rgba(11, 43, 31, 0.92) 68%, rgba(7, 29, 21, 0.98) 100%)',
    arenaInnerBg: 'rgba(8, 31, 23, 0.56)',
    spreadBg: 'rgba(8, 32, 23, 0.52)',
    controlTrayBg: 'rgba(9, 26, 20, 0.78)',
    accentBorder: 'rgba(200, 155, 84, 0.28)',
  },
  midnight: {
    id: 'midnight',
    label: 'Midnight Velvet',
    shortName: 'Midnight',
    material: 'velvet',
    materialLabel: 'Velvet',
    subtitle: 'Deep indigo tarot parlor',
    swatchHex: '#1E2C5E',
    pageBg: '#0B1021',
    headerBg: 'rgba(11, 16, 34, 0.92)',
    vignetteBg:
      'radial-gradient(circle at 50% 18%, rgba(44, 62, 126, 0.34), rgba(8, 11, 24, 0.94) 84%)',
    feltOpacityClass: 'opacity-20 saturate-0 contrast-125',
    feltOverlayTint: 'rgba(18, 25, 54, 0.80)',
    arenaBg:
      'radial-gradient(ellipse at 50% 35%, rgba(33, 47, 98, 0.82) 0%, rgba(17, 25, 56, 0.94) 68%, rgba(10, 15, 36, 0.98) 100%)',
    arenaInnerBg: 'rgba(10, 15, 34, 0.62)',
    spreadBg: 'rgba(11, 17, 38, 0.56)',
    controlTrayBg: 'rgba(10, 15, 34, 0.82)',
    accentBorder: 'rgba(200, 155, 84, 0.32)',
  },
  leather: {
    id: 'leather',
    label: 'Saddle Leather',
    shortName: 'Saddle',
    material: 'leather',
    materialLabel: 'Leather',
    subtitle: 'Burnished mahogany & espresso',
    swatchHex: '#623620',
    pageBg: '#19100C',
    headerBg: 'rgba(25, 16, 12, 0.92)',
    vignetteBg:
      'radial-gradient(circle at 50% 18%, rgba(114, 65, 36, 0.32), rgba(18, 11, 8, 0.94) 84%)',
    feltOpacityClass: 'opacity-25 sepia contrast-110',
    feltOverlayTint: 'rgba(42, 25, 17, 0.78)',
    arenaBg:
      'radial-gradient(ellipse at 50% 35%, rgba(78, 46, 29, 0.80) 0%, rgba(43, 25, 17, 0.94) 68%, rgba(26, 15, 10, 0.98) 100%)',
    arenaInnerBg: 'rgba(24, 14, 9, 0.58)',
    spreadBg: 'rgba(26, 15, 10, 0.54)',
    controlTrayBg: 'rgba(24, 14, 10, 0.82)',
    accentBorder: 'rgba(212, 165, 92, 0.32)',
  },
  claret: {
    id: 'claret',
    label: 'Claret Baize',
    shortName: 'Claret',
    material: 'baize',
    materialLabel: 'Baize',
    subtitle: 'Deep Bordeaux parlor wool',
    swatchHex: '#6E1E2E',
    pageBg: '#1E0B10',
    headerBg: 'rgba(30, 11, 16, 0.92)',
    vignetteBg:
      'radial-gradient(circle at 50% 18%, rgba(112, 32, 48, 0.34), rgba(22, 7, 11, 0.93) 84%)',
    feltOpacityClass: 'opacity-25 saturate-0 contrast-115',
    feltOverlayTint: 'rgba(56, 15, 24, 0.78)',
    arenaBg:
      'radial-gradient(ellipse at 50% 35%, rgba(94, 27, 42, 0.84) 0%, rgba(55, 16, 25, 0.94) 68%, rgba(33, 9, 15, 0.98) 100%)',
    arenaInnerBg: 'rgba(34, 10, 16, 0.58)',
    spreadBg: 'rgba(36, 11, 17, 0.54)',
    controlTrayBg: 'rgba(30, 9, 14, 0.82)',
    accentBorder: 'rgba(212, 165, 92, 0.30)',
  },
  smoked: {
    id: 'smoked',
    label: 'Smoked Velvet',
    shortName: 'Smoked',
    material: 'velvet',
    materialLabel: 'Velvet',
    subtitle: 'Charcoal slate parlor cloth',
    swatchHex: '#3A414B',
    pageBg: '#111418',
    headerBg: 'rgba(17, 20, 24, 0.92)',
    vignetteBg:
      'radial-gradient(circle at 50% 18%, rgba(72, 80, 92, 0.32), rgba(12, 14, 18, 0.94) 84%)',
    feltOpacityClass: 'opacity-20 saturate-0 contrast-125',
    feltOverlayTint: 'rgba(26, 30, 36, 0.82)',
    arenaBg:
      'radial-gradient(ellipse at 50% 35%, rgba(54, 60, 70, 0.84) 0%, rgba(31, 35, 42, 0.94) 68%, rgba(18, 21, 26, 0.98) 100%)',
    arenaInnerBg: 'rgba(18, 21, 26, 0.62)',
    spreadBg: 'rgba(20, 23, 28, 0.56)',
    controlTrayBg: 'rgba(16, 19, 24, 0.82)',
    accentBorder: 'rgba(200, 155, 84, 0.28)',
  },
  cognac: {
    id: 'cognac',
    label: 'Cognac Leather',
    shortName: 'Cognac',
    material: 'leather',
    materialLabel: 'Leather',
    subtitle: 'Warm amber club-chair hide',
    swatchHex: '#9A5B28',
    pageBg: '#211308',
    headerBg: 'rgba(33, 19, 8, 0.92)',
    vignetteBg:
      'radial-gradient(circle at 50% 18%, rgba(168, 98, 38, 0.35), rgba(24, 13, 5, 0.94) 84%)',
    feltOpacityClass: 'opacity-22 sepia saturate-150 contrast-105',
    feltOverlayTint: 'rgba(68, 38, 15, 0.76)',
    arenaBg:
      'radial-gradient(ellipse at 50% 35%, rgba(118, 67, 26, 0.84) 0%, rgba(72, 40, 14, 0.94) 68%, rgba(44, 23, 8, 0.98) 100%)',
    arenaInnerBg: 'rgba(42, 22, 8, 0.56)',
    spreadBg: 'rgba(44, 24, 9, 0.52)',
    controlTrayBg: 'rgba(36, 19, 7, 0.82)',
    accentBorder: 'rgba(226, 180, 104, 0.34)',
  },
};

// Ordered in a balanced 3×2 grid: Row 1 (classic trio) / Row 2 (new companion trio), aligned by material column (Baize · Velvet · Leather)
export const TABLE_THEME_LIST: TableThemeConfig[] = [
  TABLE_THEMES.emerald,
  TABLE_THEMES.midnight,
  TABLE_THEMES.leather,
  TABLE_THEMES.claret,
  TABLE_THEMES.smoked,
  TABLE_THEMES.cognac,
];

export const DECK_DEFAULT_THEMES: Record<DeckType, TableThemeId> = {
  standard: 'emerald',
  adirondack: 'smoked',
  'thousand-islands': 'midnight',
  tarija: 'claret',
  'la-tigra': 'emerald',
  mizan: 'midnight',
  edo: 'smoked',
  venetia: 'claret',
  providence: 'midnight',
  cimarron: 'cognac',
  masorah: 'midnight',
  'observatory-52': 'cognac',
  grimm: 'smoked',
  wonderland: 'emerald',
  encore: 'midnight',
  wilder: 'emerald',
  'ben-day': 'smoked',
  'quiet-hours': 'midnight',
  audubon: 'emerald',
  amenhotep: 'cognac',
  urnes: 'smoked',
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
