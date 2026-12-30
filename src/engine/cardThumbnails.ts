/**
 * Card Thumbnail Resolution & Prefetching Engine
 *
 * Provides thumbnail URL resolution (~420px WebP) with safe fallback to original
 * full-resolution plate URLs for Gallery grids, and guarded, debounced prefetching utilities.
 */

export const GALLERY_HOVER_PREFETCH_DELAY_MS = 200;
export const GALLERY_NEIGHBOR_PREFETCH_DELAY_MS = 220;

interface NavigatorWithConnection {
  connection?: {
    saveData?: boolean;
  };
}

/**
 * Returns false when the user has enabled browser Save-Data mode
 * (`navigator.connection.saveData === true`) so background full-res prefetches
 * do not waste metered bandwidth.
 */
export function shouldAllowBackgroundPrefetch(
  nav: NavigatorWithConnection | undefined = typeof navigator !== 'undefined'
    ? (navigator as NavigatorWithConnection)
    : undefined
): boolean {
  return nav?.connection?.saveData !== true;
}

/**
 * Resolves a lightweight ~420px WebP thumbnail URL for an image asset.
 * If the URL is already a thumbnail, an SVG vector, or unrecognized,
 * it returns the original URL safely so no card breaks.
 */
export function getCardThumbnailUrl(url: string | null | undefined): string {
  if (!url) return '';

  const clean = url.trim();
  if (
    clean.includes('/thumbs/') ||
    clean.includes('/table-lod/') ||
    clean.endsWith('.svg') ||
    /(?:^|\/)thumb_[^/]+$/i.test(clean)
  ) {
    return clean;
  }

  // 1. AI Studio plates in public/assets/aistudio/...
  // e.g. /assets/aistudio/00_The_Fool_d73d65a2.png -> /assets/aistudio/thumbs/00_The_Fool_d73d65a2.webp
  const aistudioMatch = clean.match(/^(.*\/assets\/aistudio\/|\.?\/?assets\/aistudio\/)([^/]+)\.[^.]+$/);
  if (aistudioMatch) {
    const [, basePath, filename] = aistudioMatch;
    return `${basePath}thumbs/${filename}.webp`;
  }

  // 2. Local dev-server source images in src/assets/images/...
  // e.g. /src/assets/images/thoth_major_01_magus_v2_1798200492847.jpg -> /src/assets/images/thumbs/thoth_major_01_magus_v2_1798200492847.webp
  // or relative: src/assets/images/foo.jpg -> src/assets/images/thumbs/foo.webp
  const srcImagesMatch = clean.match(/^((?:.*\/)?src\/assets\/images\/)([^/]+)\.[^.]+$/);
  if (srcImagesMatch) {
    const [, basePath, filename] = srcImagesMatch;
    return `${basePath}thumbs/${filename}.webp`;
  }

  // 3. Production Vite hashed assets in dist/assets/...
  // e.g. ./assets/tarot_card_back_1797436999247-B2q1Za89.webp -> ./assets/thumbs/tarot_card_back_1797436999247.webp
  // e.g. /assets/ace_swords_gale_1798199574720-B-UMnGrQ.jpg -> /assets/thumbs/ace_swords_gale_1798199574720.webp
  const prodHashedMatch = clean.match(
    /^((?:.*\/)?(?:\.?\/)?assets\/)([^/]+)-[A-Za-z0-9_-]{8}\.(?:webp|png|jpe?g|avif)$/i
  );
  if (prodHashedMatch) {
    const [, basePath, stem] = prodHashedMatch;
    return `${basePath}thumbs/${stem}.webp`;
  }

  const prodUnhashedMatch = clean.match(
    /^((?:.*\/)?(?:\.?\/)?assets\/)([^/]+)\.(?:webp|png|jpe?g|avif)$/i
  );
  if (prodUnhashedMatch) {
    const [, basePath, stem] = prodUnhashedMatch;
    return `${basePath}thumbs/${stem}.webp`;
  }

  return clean;
}

const prefetchedUrls = new Set<string>();

export interface PrefetchImageOptions {
  /** Hint to prioritize actively inspected plates over background neighbors */
  priority?: 'high' | 'low' | 'auto';
  /** Allow explicit caller override when checking Save-Data in tests */
  nav?: NavigatorWithConnection;
}

export function isImageUrlPrefetched(url: string | null | undefined): boolean {
  return Boolean(url && prefetchedUrls.has(url));
}

/**
 * Silently prefetches a full-resolution image URL in the background using an off-screen
 * async Image instance so opening the Inspector and zooming with the loupe feels instantaneous.
 * Respects `navigator.connection?.saveData` and deduplicates URLs that are already prefetched.
 */
export function prefetchImageUrl(
  url: string | null | undefined,
  options?: PrefetchImageOptions
): boolean {
  if (!url || prefetchedUrls.has(url)) return false;
  if (!shouldAllowBackgroundPrefetch(options?.nav)) return false;
  if (typeof window === 'undefined' || typeof Image === 'undefined') return false;
  prefetchedUrls.add(url);
  try {
    const img = new Image() as HTMLImageElement & { fetchPriority?: string };
    img.decoding = 'async';
    if (options?.priority) {
      img.fetchPriority = options.priority;
    }
    img.src = url;
    return true;
  } catch {
    // Fail silently in environments where Image is unavailable
    return false;
  }
}

export interface DebouncedPrefetchController {
  schedule: (callback: () => void) => void;
  cancel: () => void;
  isPending: () => boolean;
}

/**
 * Pure, cancellable debounced prefetch scheduler used by Gallery tiles so brief
 * pointer sweeps or keyboard tabbing never fire wasted full-resolution fetches.
 */
export function createDebouncedPrefetchController(options?: {
  delayMs?: number;
  shouldAllow?: () => boolean;
  setTimer?: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>;
  clearTimer?: (id: ReturnType<typeof setTimeout>) => void;
}): DebouncedPrefetchController {
  const delayMs = options?.delayMs ?? GALLERY_HOVER_PREFETCH_DELAY_MS;
  const shouldAllow = options?.shouldAllow ?? (() => shouldAllowBackgroundPrefetch());
  const setTimer = options?.setTimer ?? ((fn, ms) => setTimeout(fn, ms));
  const clearTimer = options?.clearTimer ?? ((id) => clearTimeout(id));

  let timerId: ReturnType<typeof setTimeout> | null = null;

  const cancel = () => {
    if (timerId !== null) {
      clearTimer(timerId);
      timerId = null;
    }
  };

  const schedule = (callback: () => void) => {
    cancel();
    if (!shouldAllow()) return;
    timerId = setTimer(() => {
      timerId = null;
      if (!shouldAllow()) return;
      callback();
    }, delayMs);
  };

  const isPending = () => timerId !== null;

  return { schedule, cancel, isPending };
}

/**
 * Reset prefetch cache (used for unit tests).
 */
export function resetPrefetchCacheForTesting(): void {
  prefetchedUrls.clear();
}
