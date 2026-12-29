export interface IdentifiablePlate {
  id: string;
}

/**
 * Deduplicates exhibition plate sequences by id while preserving the first
 * occurrence (so spotlight/court items with curated notes stay authoritative).
 */
export function dedupeExhibitionItems<T extends IdentifiablePlate>(
  items: ReadonlyArray<T>
): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

/**
 * Builds the canonical Prev/Next plate sequence for a Playing / Baraja / Euchre
 * deck inside the unified Gallery Inspector (back -> highlights -> courts -> all pips -> jokers).
 */
export function buildGalleryDeckSequence<T extends IdentifiablePlate>(params: {
  spotlight?: ReadonlyArray<T>;
  courts?: ReadonlyArray<T>;
  allCards: ReadonlyArray<T>;
  jokers?: ReadonlyArray<T>;
  preferredLead?: T | null;
}): T[] {
  const raw: T[] = [];
  if (params.preferredLead) raw.push(params.preferredLead);
  if (params.spotlight) raw.push(...params.spotlight);
  if (params.courts) raw.push(...params.courts);
  raw.push(...params.allCards);
  if (params.jokers) raw.push(...params.jokers);
  return dedupeExhibitionItems(raw);
}

/**
 * Builds the canonical Prev/Next plate sequence for a Tarot 78 edition inside
 * the unified Gallery Inspector (back -> 22 Majors -> 16 Courts -> 4 Aces -> 36 minor pips -> jokers).
 */
export function buildTarotGalleryDeckSequence<T extends IdentifiablePlate>(params: {
  back: T;
  majors: ReadonlyArray<T>;
  courts: ReadonlyArray<T>;
  aces: ReadonlyArray<T>;
  minors: ReadonlyArray<T>;
  jokers?: ReadonlyArray<T>;
  preferredLead?: T | null;
}): T[] {
  const raw: T[] = [];
  if (params.preferredLead) raw.push(params.preferredLead);
  raw.push(params.back);
  raw.push(...params.majors);
  raw.push(...params.courts);
  raw.push(...params.aces);
  raw.push(...params.minors);
  if (params.jokers) raw.push(...params.jokers);
  return dedupeExhibitionItems(raw);
}

/**
 * Matches ScaledCardPlate's responsiveMode="lightbox" pixel frame so LoupePanZoomStage
 * bounds the card silhouette tightly with zero letterboxing or border clipping.
 */
export function resolveGalleryLightboxViewportClass(params: {
  isBack: boolean;
  isTarot78: boolean;
}): string {
  if (params.isTarot78) {
    return 'h-[359px] w-[208px] sm:h-[474px] sm:w-[275px] lg:h-[547px] lg:w-[317px]';
  }
  if (params.isBack) {
    return 'h-[309px] w-[208px] sm:h-[409px] sm:w-[275px] lg:h-[472px] lg:w-[317px]';
  }
  return 'h-[293px] w-[208px] sm:h-[387px] sm:w-[275px] lg:h-[446px] lg:w-[317px]';
}
