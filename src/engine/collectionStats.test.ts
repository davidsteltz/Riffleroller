import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCollectionStats,
  DECKS_WITHOUT_EXHIBITION_JOKERS,
  EXHIBITION_JOKERS_PER_DECK,
} from './collectionStats';
import { PUBLIC_DECK_DEFINITIONS, IN_DEVELOPMENT_DECK_IDS, isTarotDeck } from './decks';
import { PUBLIC_CARD_BACK_LIST, STANDARD_CARD_BACK_LIST, PREVIEW_CARD_BACK_LIST } from './cardBacks';
import { getCompatibleDeckGroups, getGroupedCardBacks } from './deckSwitchModel';
import { CARD_RELATIONSHIPS, MARKED_HANDS } from '../data/relationships';
import { EXHIBITION_WALKS } from '../data/exhibitions';

test('playable deck count matches Card Table selectable decks', () => {
  const stats = computeCollectionStats();
  const cardTablePlayable = getCompatibleDeckGroups('cards')
    .flatMap((g) => g.options)
    .filter((o) => o.playable);

  assert.equal(stats.playableDecks, cardTablePlayable.length);
  assert.equal(stats.playableDecks, PUBLIC_DECK_DEFINITIONS.length);
  assert.equal(
    stats.playingDecks + stats.tarotDecks,
    stats.playableDecks
  );
  assert.equal(
    stats.houseDecks + stats.releasedSignatureDecks,
    stats.playableDecks
  );
  assert.equal(stats.inDevelopmentDecks, IN_DEVELOPMENT_DECK_IDS.size);
});

test('face and plate counts reconcile cleanly without drift', () => {
  const stats = computeCollectionStats();
  const expectedPlaying = PUBLIC_DECK_DEFINITIONS.filter((d) => !isTarotDeck(d.id)).reduce(
    (sum, d) => sum + d.cardCount,
    0
  );
  const expectedTarot = PUBLIC_DECK_DEFINITIONS.filter((d) => isTarotDeck(d.id)).reduce(
    (sum, d) => sum + d.cardCount,
    0
  );

  assert.equal(stats.playingDeckCardFaces, expectedPlaying);
  assert.equal(stats.tarotDeckCardFaces, expectedTarot);
  const expectedJokerDecks = PUBLIC_DECK_DEFINITIONS.filter(
    (d) => !DECKS_WITHOUT_EXHIBITION_JOKERS.has(d.id)
  ).length;
  assert.equal(stats.jokers, expectedJokerDecks * EXHIBITION_JOKERS_PER_DECK);
  assert.equal(
    stats.uniqueFaces,
    stats.playingDeckCardFaces + stats.tarotDeckCardFaces + stats.jokers
  );
  assert.equal(
    stats.bespokeFrontPlates + stats.minorPipFaces,
    stats.uniqueFaces
  );
  assert.equal(
    stats.bespokeFrontPlates,
    stats.bespokeAces + stats.uniqueCourts + stats.majorArcana + stats.jokers
  );
});

test('back counts, alternate plates, and curations match authoritative registries', () => {
  const stats = computeCollectionStats();
  assert.equal(stats.releasedBacks, STANDARD_CARD_BACK_LIST.length);
  assert.equal(stats.previewBacks, PREVIEW_CARD_BACK_LIST.length);
  assert.equal(stats.selectableBacks, PUBLIC_CARD_BACK_LIST.length);
  assert.equal(stats.releasedBacks + stats.previewBacks, stats.selectableBacks);
  assert.equal(stats.alternateBackPlates, getGroupedCardBacks().alternatePlates.length);
  assert.equal(stats.totalPlates, stats.uniqueFaces + stats.selectableBacks);

  assert.equal(stats.walksCount, EXHIBITION_WALKS.length);
  assert.equal(
    stats.walkPlatesCount,
    EXHIBITION_WALKS.reduce((sum, w) => sum + w.cardIds.length, 0)
  );
  assert.equal(stats.relationshipsCount, CARD_RELATIONSHIPS.length);
  assert.equal(stats.markedHandsCount, MARKED_HANDS.length);
});
