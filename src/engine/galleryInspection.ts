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

export interface GalleryLightboxFrame {
  width: number;
  height: number;
  scale: number;
}

/**
 * Computes the exact pixel frame and native-coordinate scale factor for the
 * Artwork Gallery Inspect modal so the initial card fills ~68–75vh on mobile
 * and proportionally larger on desktop while strictly preserving card aspect
 * ratio (176:248 face, 176:262 back, 176:304 Tarot 78) with zero horizontal
 * overflow or edge cropping at 100% zoom.
 */
export function computeGalleryLightboxFrame(params: {
  viewportWidth: number;
  viewportHeight: number;
  isBack: boolean;
  isTarot78: boolean;
}): GalleryLightboxFrame {
  const vw = Math.max(280, Math.floor(params.viewportWidth));
  const vh = Math.max(320, Math.floor(params.viewportHeight));
  const baseWidth = 176;
  const baseHeight = params.isTarot78 ? 304 : params.isBack ? 262 : 248;

  let maxWidth: number;
  let maxHeight: number;

  if (vw < 768) {
    // Stacked mobile/portrait modal: backdrop padding + modal border + inner horizontal padding + safety margin
    const horizontalChrome = vw < 640 ? 36 : 84;
    maxWidth = Math.max(180, vw - horizontalChrome);
    // Target ~72vh on mobile portrait (right in the 68–75vh band), capped cleanly on tall tablets
    maxHeight = Math.min(vh * 0.72, 720);
  } else {
    // Side-by-side desktop modal (max-w-[1240px]) with sticky plate column and metadata column alongside
    const modalWidth = Math.min(1240, vw - 32);
    const horizontalPadding = vw >= 1024 ? 58 : 50;
    const columnGap = vw >= 1024 ? 40 : 32;
    const modalInnerWidth = Math.max(560, modalWidth - horizontalPadding);
    maxWidth = Math.min(540, Math.floor((modalInnerWidth - columnGap) * 0.48));
    // Target ~74–75vh on desktop while leaving room inside 94vh modal for zoom pill + Flip/Rotate controls
    maxHeight = Math.min(vh * 0.75, Math.max(260, vh * 0.94 - 140), 760);
  }

  const rawScale = Math.min(maxHeight / baseHeight, maxWidth / baseWidth);
  const scale = Math.max(0.5, Math.round(rawScale * 10000) / 10000);
  const width = Math.round(baseWidth * scale);
  const height = Math.round(baseHeight * scale);

  return { width, height, scale };
}

/**
 * Matches ScaledCardPlate's responsiveMode="lightbox" fallback pixel frame so
 * LoupePanZoomStage bounds the card silhouette tightly before dynamic sizing.
 */
export function resolveGalleryLightboxViewportClass(params: {
  isBack: boolean;
  isTarot78: boolean;
}): string {
  if (params.isTarot78) {
    return 'h-[547px] w-[317px] sm:h-[608px] sm:w-[352px] lg:h-[675px] lg:w-[391px]';
  }
  if (params.isBack) {
    return 'h-[472px] w-[317px] sm:h-[524px] sm:w-[352px] lg:h-[675px] lg:w-[453px]';
  }
  return 'h-[446px] w-[317px] sm:h-[496px] sm:w-[352px] lg:h-[675px] lg:w-[479px]';
}
