export type TableThemeId = 'emerald' | 'midnight' | 'leather';

export interface TableThemeConfig {
  id: TableThemeId;
  label: string;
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
};

export const TABLE_THEME_LIST: TableThemeConfig[] = [
  TABLE_THEMES.emerald,
  TABLE_THEMES.midnight,
  TABLE_THEMES.leather,
];
