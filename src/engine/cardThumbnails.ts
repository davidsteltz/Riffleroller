/**
 * Card Thumbnail Resolution & Prefetching Engine
 *
 * Provides thumbnail URL resolution (~420px WebP) with safe fallback to original
 * full-resolution plate URLs for Gallery grids, and silent prefetching utilities.
 */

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
    clean.endsWith('.svg')
  ) {
    return clean;
  }

  // 1. AI Studio plates in public/assets/aistudio/...
  // e.g. /assets/aistudio/00_The_Fool_d73d65a2.png -> /assets/aistudio/thumbs/00_The_Fool_d73d65a2.webp
  const aistudioMatch = clean.match(/^(.*\/assets\/aistudio\/)([^/]+)\.[^.]+$/);
  if (aistudioMatch) {
    const [, basePath, filename] = aistudioMatch;
    return `${basePath}thumbs/${filename}.webp`;
  }

  // 2. Local source images in src/assets/images/...
  // e.g. /src/assets/images/thoth_major_01_magus_v2_1798200492847.jpg -> /src/assets/images/thumbs/thoth_major_01_magus_v2_1798200492847.webp
  // or relative: src/assets/images/foo.jpg -> src/assets/images/thumbs/foo.webp
  const srcImagesMatch = clean.match(/^((?:.*\/)?src\/assets\/images\/)([^/]+)\.[^.]+$/);
  if (srcImagesMatch) {
    const [, basePath, filename] = srcImagesMatch;
    return `${basePath}thumbs/${filename}.webp`;
  }

  // 3. Production Vite hashed assets:
  // e.g. /assets/tarot_card_back_1797436999247-B2q1Za89.webp -> /src/assets/images/thumbs/tarot_card_back_1797436999247.webp
  // or ./assets/foo-xyz123.jpg
  const prodHashedMatch = clean.match(/^(?:\.?\/)?assets\/([a-zA-Z0-9_]+?)(?:-[a-zA-Z0-9_-]{6,})?\.(?:webp|png|jpe?g)$/i);
  if (prodHashedMatch) {
    const stem = prodHashedMatch[1];
    return `/src/assets/images/thumbs/${stem}.webp`;
  }

  return clean;
}

const prefetchedUrls = new Set<string>();

/**
 * Silently prefetches a full-resolution image URL in the background using an off-screen
 * async Image instance so opening the Inspector and zooming with the loupe feels instantaneous.
 */
export function prefetchImageUrl(url: string | null | undefined): void {
  if (!url || typeof window === 'undefined' || prefetchedUrls.has(url)) return;
  prefetchedUrls.add(url);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
  } catch {
    // Fail silently in environments where Image is unavailable
  }
}

/**
 * Reset prefetch cache (used for unit tests).
 */
export function resetPrefetchCacheForTesting(): void {
  prefetchedUrls.clear();
}
