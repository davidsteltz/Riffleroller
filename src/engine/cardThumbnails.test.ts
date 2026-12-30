import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GALLERY_HOVER_PREFETCH_DELAY_MS,
  createDebouncedPrefetchController,
  getCardThumbnailUrl,
  prefetchImageUrl,
  resetPrefetchCacheForTesting,
  shouldAllowBackgroundPrefetch,
} from './cardThumbnails';

test('getCardThumbnailUrl resolves AI Studio raster plates to parallel thumbs WebP path', () => {
  const fullPng = '/assets/aistudio/00_The_Fool_d73d65a2.png';
  assert.equal(
    getCardThumbnailUrl(fullPng),
    '/assets/aistudio/thumbs/00_The_Fool_d73d65a2.webp',
  );

  const fullJpg = '/assets/aistudio/Jack_of_Diamonds_NoPips_7b73ee77.jpg';
  assert.equal(
    getCardThumbnailUrl(fullJpg),
    '/assets/aistudio/thumbs/Jack_of_Diamonds_NoPips_7b73ee77.webp',
  );
});

test('getCardThumbnailUrl resolves src/assets/images paths to parallel thumbs WebP path', () => {
  const fullJpg = '/src/assets/images/thoth_major_01_magus_v2_1798200492847.jpg';
  assert.equal(
    getCardThumbnailUrl(fullJpg),
    '/src/assets/images/thumbs/thoth_major_01_magus_v2_1798200492847.webp',
  );

  const relPng = 'src/assets/images/adk_ace_spades.jpg';
  assert.equal(
    getCardThumbnailUrl(relPng),
    'src/assets/images/thumbs/adk_ace_spades.webp',
  );
});

test('getCardThumbnailUrl resolves production hashed asset URLs to canonical assets/thumbs WebP path', () => {
  const prodHashed = '/assets/tarot_card_back_1797436999247-B2q1Za89.webp';
  assert.equal(
    getCardThumbnailUrl(prodHashed),
    '/assets/thumbs/tarot_card_back_1797436999247.webp',
  );

  const relProdHashed = './assets/court_jack_art_1797874136272-d45e6f7a.jpg';
  assert.equal(
    getCardThumbnailUrl(relProdHashed),
    './assets/thumbs/court_jack_art_1797874136272.webp',
  );

  // Vite 8-char content hashes can contain hyphens (e.g. B-UMnGrQ, DD8DD-eq)
  const hyphenatedHash = './assets/ace_swords_gale_1798199574720-B-UMnGrQ.jpg';
  assert.equal(
    getCardThumbnailUrl(hyphenatedHash),
    './assets/thumbs/ace_swords_gale_1798199574720.webp',
  );
});

test('getCardThumbnailUrl preserves SVGs and already-resolved thumbnails unchanged', () => {
  assert.equal(
    getCardThumbnailUrl('/assets/images/standard_filigree_back.svg'),
    '/assets/images/standard_filigree_back.svg',
  );
  assert.equal(
    getCardThumbnailUrl('/assets/aistudio/thumbs/00_The_Fool_d73d65a2.webp'),
    '/assets/aistudio/thumbs/00_The_Fool_d73d65a2.webp',
  );
  assert.equal(
    getCardThumbnailUrl('./assets/thumbs/court_jack_art_1797874136272.webp'),
    './assets/thumbs/court_jack_art_1797874136272.webp',
  );
  assert.equal(
    getCardThumbnailUrl('./assets/thumb_standard-Ab12Cd34.webp'),
    './assets/thumb_standard-Ab12Cd34.webp',
  );
  assert.equal(
    getCardThumbnailUrl('/table-lod/river_rat_jack_diamonds_1798381654746.webp'),
    '/table-lod/river_rat_jack_diamonds_1798381654746.webp',
  );
});

test('getCardThumbnailUrl handles null, undefined, and empty string safely', () => {
  assert.equal(getCardThumbnailUrl(null), '');
  assert.equal(getCardThumbnailUrl(undefined), '');
  assert.equal(getCardThumbnailUrl(''), '');
});

test('shouldAllowBackgroundPrefetch respects navigator.connection.saveData', () => {
  assert.equal(shouldAllowBackgroundPrefetch(undefined), true);
  assert.equal(shouldAllowBackgroundPrefetch({}), true);
  assert.equal(shouldAllowBackgroundPrefetch({ connection: { saveData: false } }), true);
  assert.equal(shouldAllowBackgroundPrefetch({ connection: { saveData: true } }), false);
});

test('createDebouncedPrefetchController delays by 200ms, cancels on exit, and honors Save-Data', () => {
  let scheduledFn: (() => void) | null = null;
  let scheduledDelay = 0;
  let clearedCount = 0;
  let firedCount = 0;
  let allow = true;

  const ctrl = createDebouncedPrefetchController({
    shouldAllow: () => allow,
    setTimer: (fn, ms) => {
      scheduledFn = fn;
      scheduledDelay = ms;
      return 1 as unknown as ReturnType<typeof setTimeout>;
    },
    clearTimer: () => {
      scheduledFn = null;
      clearedCount += 1;
    },
  });

  // Brief hover -> cancel before timer fires -> zero prefetches fired
  ctrl.schedule(() => {
    firedCount += 1;
  });
  assert.equal(scheduledDelay, GALLERY_HOVER_PREFETCH_DELAY_MS);
  assert.equal(ctrl.isPending(), true);
  assert.equal(firedCount, 0);

  ctrl.cancel();
  assert.equal(ctrl.isPending(), false);
  assert.equal(clearedCount, 1);
  assert.equal(firedCount, 0);

  // Settled hover -> fires once after 200ms
  ctrl.schedule(() => {
    firedCount += 1;
  });
  assert.ok(scheduledFn);
  (scheduledFn as () => void)();
  assert.equal(firedCount, 1);
  assert.equal(ctrl.isPending(), false);

  // Save-Data enabled -> never schedules
  allow = false;
  ctrl.schedule(() => {
    firedCount += 1;
  });
  assert.equal(ctrl.isPending(), false);
  assert.equal(firedCount, 1);
});

test('prefetchImageUrl is safe and deduplicates URLs without error outside DOM', () => {
  resetPrefetchCacheForTesting();
  assert.doesNotThrow(() => {
    prefetchImageUrl('/assets/aistudio/00_The_Fool_d73d65a2.png');
    prefetchImageUrl('/assets/aistudio/00_The_Fool_d73d65a2.png'); // deduplicate
    prefetchImageUrl('/assets/aistudio/00_The_Fool_d73d65a2.png', {
      nav: { connection: { saveData: true } },
    });
    prefetchImageUrl(null);
  });
});
