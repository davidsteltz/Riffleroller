import type { CornerIndexSilhouette } from './cardCornerIndex';
import { getDeckFormatCode } from './deckSwitchModel';
import type { DeckDefinition, DeckType } from './decks';

export interface GalleryNavRoom {
  id: DeckType;
  title: string;
  subtitle: string;
  badge: string;
}

export interface GalleryNavGroup<T extends GalleryNavRoom = GalleryNavRoom> {
  formatCode: CornerIndexSilhouette;
  formatLabel: string;
  rooms: T[];
}

const SILHOUETTE_GROUP_LABELS: Record<CornerIndexSilhouette, string> = {
  S52: 'Standard 52',
  B48: 'Baraja 48',
  E24: 'Euchre 24',
  T78: 'Tarot 78',
};

const CANONICAL_GROUP_ORDER: ReadonlyArray<CornerIndexSilhouette> = [
  'S52',
  'B48',
  'E24',
  'T78',
];

/**
 * Groups ordered Gallery deck rooms by silhouette code (`S52`, `B48`, `E24`, `T78`)
 * so the wing navigation strip can present quiet micro-labels between slim vertical dividers
 * and wrap cleanly by format group as editions expand past 12+ decks.
 */
export function groupGalleryDeckRooms<T extends GalleryNavRoom>(
  rooms: ReadonlyArray<T>
): GalleryNavGroup<T>[] {
  const buckets = new Map<CornerIndexSilhouette, T[]>();

  for (const room of rooms) {
    const code = getDeckFormatCode(room.id);
    const existing = buckets.get(code);
    if (existing) {
      existing.push(room);
    } else {
      buckets.set(code, [room]);
    }
  }

  return CANONICAL_GROUP_ORDER.filter((code) => buckets.has(code)).map((code) => ({
    formatCode: code,
    formatLabel: SILHOUETTE_GROUP_LABELS[code],
    rooms: buckets.get(code)!,
  }));
}

/**
 * Formats the hero subtitle displayed beside a deck's `<h2>` title in the Gallery.
 * Preserves full origin, silhouette, and edition tier metadata while stripping
 * redundant repetition when the deck's origin matches its persona title (e.g. Cimarron).
 */
export function formatGalleryHeroSubtitle(def: DeckDefinition): string {
  const labelNorm = def.label.trim().toLowerCase();
  const originNorm = def.originName.trim().toLowerCase();

  if (originNorm === labelNorm) {
    return `${def.formatSubtitle} · ${def.editionTier}`;
  }

  const labelPrefix = `${def.label} · `;
  if (def.contextSubtitle.startsWith(labelPrefix)) {
    const trimmedContext = def.contextSubtitle.slice(labelPrefix.length).trim();
    if (trimmedContext.length > 0) {
      return `${trimmedContext} · ${def.editionTier}`;
    }
  }

  return `${def.contextSubtitle} · ${def.editionTier}`;
}
