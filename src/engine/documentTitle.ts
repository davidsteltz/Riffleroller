export const APP_FULL_TITLE = 'Riffleroller — The art of chance.';
export const APP_SHORT_TITLE = 'Riffleroller';

export type DocumentTitleRoute = 'foyer' | 'table' | 'gallery' | 'privacy';
export type DocumentTitleMode = 'cards' | 'dominoes' | 'dice' | 'euchre' | 'truco' | 'golf';

export function resolveDocumentTitle(
  route: DocumentTitleRoute,
  mode: DocumentTitleMode
): string {
  if (route === 'privacy') {
    return `Privacy Policy — ${APP_SHORT_TITLE}`;
  }
  if (route === 'gallery') {
    return `The Woodblock Gallery — ${APP_SHORT_TITLE}`;
  }
  if (route === 'table') {
    if (mode === 'golf') return `9-Card Golf — ${APP_SHORT_TITLE}`;
    if (mode === 'euchre') return `Euchre Parlor Table — ${APP_SHORT_TITLE}`;
    if (mode === 'truco') return `Truco Parlor Table — ${APP_SHORT_TITLE}`;
    if (mode === 'dominoes') return `Domino Table — ${APP_SHORT_TITLE}`;
  }
  return APP_FULL_TITLE;
}
