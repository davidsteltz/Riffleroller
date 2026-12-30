import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getCardThumbnailUrl,
  prefetchImageUrl,
  resetPrefetchCacheForTesting,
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

test('getCardThumbnailUrl resolves production hashed asset URLs to parallel thumbs WebP path', () => {
  const prodHashed = '/assets/tarot_card_back_1797436999247-B2q1Za89.webp';
  assert.equal(
    getCardThumbnailUrl(prodHashed),
    '/src/assets/images/thumbs/tarot_card_back_1797436999247.webp',
  );

  const relProdHashed = './assets/court_jack_art_1797874136272-d45e6f7a.jpg';
  assert.equal(
    getCardThumbnailUrl(relProdHashed),
    '/src/assets/images/thumbs/court_jack_art_1797874136272.webp',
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
    getCardThumbnailUrl('/table-lod/river_rat_jack_diamonds_1798381654746.webp'),
    '/table-lod/river_rat_jack_diamonds_1798381654746.webp',
  );
});

test('getCardThumbnailUrl handles null, undefined, and empty string safely', () => {
  assert.equal(getCardThumbnailUrl(null), '');
  assert.equal(getCardThumbnailUrl(undefined), '');
  assert.equal(getCardThumbnailUrl(''), '');
});

test('prefetchImageUrl is safe and deduplicates URLs without error outside DOM', () => {
  resetPrefetchCacheForTesting();
  assert.doesNotThrow(() => {
    prefetchImageUrl('/assets/aistudio/00_The_Fool_d73d65a2.png');
    prefetchImageUrl('/assets/aistudio/00_The_Fool_d73d65a2.png'); // deduplicate
    prefetchImageUrl(null);
  });
});
