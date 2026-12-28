import React, { useEffect, useId, useState } from 'react';
import bautaFoolArt from '../assets/images/bauta_major_00_fool_1798390491637.jpg';
import bautaMagicianArt from '../assets/images/bauta_major_01_magician_1798390494775.jpg';
import bautaPriestessArt from '../assets/images/bauta_major_02_priestess_1798390496175.jpg';
import bautaEmpressArt from '../assets/images/bauta_major_03_empress_1798392539003.jpg';
import bautaEmperorArt from '../assets/images/bauta_major_04_emperor_1798392538829.jpg';
import bautaHierophantArt from '../assets/images/bauta_major_05_hierophant_1798392540029.jpg';
import bautaLoversArt from '../assets/images/bauta_major_06_lovers_1798392544776.jpg';
import bautaChariotArt from '../assets/images/bauta_major_07_chariot_1798392543809.jpg';
import bautaStrengthArt from '../assets/images/bauta_major_08_strength_1798392545102.jpg';
import bautaHermitArt from '../assets/images/bauta_major_09_hermit_1798390494400.jpg';
import bautaWheelArt from '../assets/images/bauta_major_10_wheel_1798406021724.jpg';
import bautaJusticeArt from '../assets/images/bauta_major_11_justice_1798406022000.jpg';
import bautaHangedManArt from '../assets/images/bauta_major_12_hanged_man_1798406022675.jpg';
import bautaDeathArt from '../assets/images/bauta_major_13_death_clean_1798406077339.jpg';
import bautaTemperanceArt from '../assets/images/bauta_temperance_polish_1798408611969.jpg';
import bautaDevilArt from '../assets/images/bauta_major_15_devil_1798406024726.jpg';
import bautaTowerArt from '../assets/images/bauta_major_16_tower_1798406602460.jpg';
import bautaStarArt from '../assets/images/bauta_major_17_star_1798406605400.jpg';
import bautaMoonArt from '../assets/images/bauta_major_18_moon_1798406604514.jpg';
import bautaSunArt from '../assets/images/bauta_major_19_sun_1798406606962.jpg';
import bautaJudgementArt from '../assets/images/bauta_major_20_judgement_1798406608410.jpg';
import bautaWorldArt from '../assets/images/bauta_world_card_1798408597846.jpg';
import bautaAceWandsArt from '../assets/images/bauta_ace_wands_clean_1798409023028.jpg';
import bautaAceCupsArt from '../assets/images/bauta_ace_cups_1798409055730.jpg';
import bautaAceSwordsArt from '../assets/images/bauta_ace_swords_1798409073468.jpg';
import bautaAcePentaclesArt from '../assets/images/bauta_ace_pentacles_1798409093248.jpg';
import bautaPageWandsArt from '../assets/images/bauta_page_wands_1798410048482.jpg';
import bautaPageCupsArt from '../assets/images/bauta_page_cups_1798410064368.jpg';
import bautaPageSwordsArt from '../assets/images/bauta_page_swords_1798410079586.jpg';
import bautaPagePentaclesArt from '../assets/images/bauta_page_pentacles_clean_1798410109633.jpg';
import bautaKnightWandsArt from '../assets/images/bauta_knight_wands_1798412178655.jpg';
import bautaKnightCupsArt from '../assets/images/bauta_knight_cups_1798412160029.jpg';
import bautaKnightSwordsArt from '../assets/images/bauta_knight_swords_1798412170371.jpg';
import bautaKnightPentaclesArt from '../assets/images/bauta_knight_pentacles_1798412173889.jpg';
import bautaQueenWandsArt from '../assets/images/bauta_queen_wands_1798412184414.jpg';
import bautaQueenCupsArt from '../assets/images/bauta_queen_cups_1798412187471.jpg';
import bautaQueenSwordsArt from '../assets/images/bauta_queen_swords_1798412189768.jpg';
import bautaQueenPentaclesArt from '../assets/images/bauta_queen_pentacles_1798412192412.jpg';
import bautaKingWandsArt from '../assets/images/bauta_king_wands_6f2043a5.jpeg';
import bautaKingCupsArt from '../assets/images/bauta_king_cups_531eba7f.jpeg';
import bautaKingSwordsArt from '../assets/images/bauta_king_swords_b5611f3c.jpeg';
import bautaKingPentaclesArt from '../assets/images/bauta_king_pentacles_coins_1798468516652.jpg';
import { useOfflineParlor } from '../engine/offlineParlor';
import { OfflineFallbackPlate } from './OfflineFallbackPlate';
import { BAUTA_PIP_PLATES, type BautaPipSpec } from '../engine/bautaPips';
import type { PlayingCard } from '../engine/decks';
import { BautaPipComposition } from './BautaPipPlates';

export interface BautaAnchorCardSpec {
  id: string;
  batch: 1 | 2 | 3 | 4 | 'aces' | 'pages' | 'knights' | 'queens' | 'kings' | 'pips';
  numeral: string;
  title: string;
  caption: string;
  suit?: 'Wands' | 'Cups' | 'Swords' | 'Pentacles';
  src: string;
  artBounds: {
    left: number;
    right: number;
    top: number;
    bottom: number;
  };
  legacyPlaqueBounds?: {
    ovalLeft: number;
    ovalRight: number;
    ovalTop: number;
    ovalBottom: number;
    ribbonLeft: number;
    ribbonRight: number;
    ribbonTop: number;
    ribbonBottom: number;
  };
  healMode: 'sky' | 'magician-arch' | 'hermit-sky' | 'extend-bottom-floor' | 'none';
  /** Optional vertical lift in source px (848×1264) to give foreground relics clearance above the bottom ribbon */
  artLiftPx?: number;
  /** Optional source floor row Y (defaults to 1136) for extending lower stone/marble paving cleanly */
  floorSourceY?: number;
  /** Optional focal positioning override for borderless full-bleed art */
  objectPosition?: string;
  /** Attached pip layout specification for Minor Arcana pips (2–10) */
  pipSpec?: BautaPipSpec;
}

export const BAUTA_MAJOR_PLATES: ReadonlyArray<BautaAnchorCardSpec> = [
  {
    id: 'bauta-major-0',
    batch: 1,
    numeral: '0',
    title: 'THE FOOL',
    caption: '0 — The Fool',
    src: bautaFoolArt,
    artBounds: { left: 67, right: 781, top: 108, bottom: 1200 },
    legacyPlaqueBounds: {
      ovalLeft: 282,
      ovalRight: 566,
      ovalTop: 76,
      ovalBottom: 208,
      ribbonLeft: 130,
      ribbonRight: 718,
      ribbonTop: 1080,
      ribbonBottom: 1196,
    },
    healMode: 'sky',
  },
  {
    id: 'bauta-major-1',
    batch: 1,
    numeral: 'I',
    title: 'THE MAGICIAN',
    caption: 'I — The Magician',
    src: bautaMagicianArt,
    artBounds: { left: 92, right: 755, top: 91, bottom: 1201 },
    legacyPlaqueBounds: {
      ovalLeft: 276,
      ovalRight: 572,
      ovalTop: 76,
      ovalBottom: 210,
      ribbonLeft: 175,
      ribbonRight: 673,
      ribbonTop: 1080,
      ribbonBottom: 1182,
    },
    healMode: 'magician-arch',
  },
  {
    id: 'bauta-major-2',
    batch: 1,
    numeral: 'II',
    title: 'THE HIGH PRIESTESS',
    caption: 'II — The High Priestess',
    src: bautaPriestessArt,
    artBounds: { left: 51, right: 797, top: 93, bottom: 1206 },
    legacyPlaqueBounds: {
      ovalLeft: 290,
      ovalRight: 558,
      ovalTop: 76,
      ovalBottom: 176,
      ribbonLeft: 120,
      ribbonRight: 728,
      ribbonTop: 1096,
      ribbonBottom: 1202,
    },
    healMode: 'sky',
  },
  {
    id: 'bauta-major-3',
    batch: 2,
    numeral: 'III',
    title: 'THE EMPRESS',
    caption: 'III — The Empress',
    src: bautaEmpressArt,
    artBounds: { left: 48, right: 800, top: 47, bottom: 1182 },
    healMode: 'extend-bottom-floor',
  },
  {
    id: 'bauta-major-4',
    batch: 2,
    numeral: 'IV',
    title: 'THE EMPEROR',
    caption: 'IV — The Emperor',
    src: bautaEmperorArt,
    artBounds: { left: 48, right: 800, top: 47, bottom: 1182 },
    healMode: 'extend-bottom-floor',
  },
  {
    id: 'bauta-major-5',
    batch: 2,
    numeral: 'V',
    title: 'THE HIEROPHANT',
    caption: 'V — The Hierophant',
    src: bautaHierophantArt,
    artBounds: { left: 54, right: 800, top: 47, bottom: 1182 },
    healMode: 'extend-bottom-floor',
    artLiftPx: 28,
  },
  {
    id: 'bauta-major-6',
    batch: 2,
    numeral: 'VI',
    title: 'THE LOVERS',
    caption: 'VI — The Lovers',
    src: bautaLoversArt,
    artBounds: { left: 48, right: 800, top: 47, bottom: 1182 },
    healMode: 'extend-bottom-floor',
  },
  {
    id: 'bauta-major-7',
    batch: 2,
    numeral: 'VII',
    title: 'THE CHARIOT',
    caption: 'VII — The Chariot',
    src: bautaChariotArt,
    artBounds: { left: 50, right: 798, top: 44, bottom: 1194 },
    healMode: 'none',
  },
  {
    id: 'bauta-major-8',
    batch: 2,
    numeral: 'VIII',
    title: 'STRENGTH',
    caption: 'VIII — Strength',
    src: bautaStrengthArt,
    artBounds: { left: 49, right: 800, top: 47, bottom: 1182 },
    healMode: 'extend-bottom-floor',
  },
  {
    id: 'bauta-major-9',
    batch: 1,
    numeral: 'IX',
    title: 'THE HERMIT',
    caption: 'IX — The Hermit',
    src: bautaHermitArt,
    artBounds: { left: 85, right: 762, top: 83, bottom: 1211 },
    legacyPlaqueBounds: {
      ovalLeft: 282,
      ovalRight: 566,
      ovalTop: 71,
      ovalBottom: 188,
      ribbonLeft: 120,
      ribbonRight: 728,
      ribbonTop: 1094,
      ribbonBottom: 1204,
    },
    healMode: 'hermit-sky',
  },
  {
    id: 'bauta-major-10',
    batch: 3,
    numeral: 'X',
    title: 'WHEEL OF FORTUNE',
    caption: 'X — Wheel of Fortune',
    src: bautaWheelArt,
    artBounds: { left: 76, right: 772, top: 103, bottom: 1190 },
    healMode: 'none',
  },
  {
    id: 'bauta-major-11',
    batch: 3,
    numeral: 'XI',
    title: 'JUSTICE',
    caption: 'XI — Justice',
    src: bautaJusticeArt,
    artBounds: { left: 76, right: 772, top: 103, bottom: 1190 },
    healMode: 'none',
  },
  {
    id: 'bauta-major-12',
    batch: 3,
    numeral: 'XII',
    title: 'THE HANGED MAN',
    caption: 'XII — The Hanged Man',
    src: bautaHangedManArt,
    artBounds: { left: 76, right: 772, top: 103, bottom: 1190 },
    healMode: 'none',
  },
  {
    id: 'bauta-major-13',
    batch: 3,
    numeral: 'XIII',
    title: 'DEATH',
    caption: 'XIII — Death',
    src: bautaDeathArt,
    artBounds: { left: 76, right: 772, top: 103, bottom: 1190 },
    healMode: 'none',
  },
  {
    id: 'bauta-major-14',
    batch: 3,
    numeral: 'XIV',
    title: 'TEMPERANCE',
    caption: 'XIV — Temperance',
    src: bautaTemperanceArt,
    artBounds: { left: 76, right: 772, top: 103, bottom: 1190 },
    healMode: 'extend-bottom-floor',
    artLiftPx: 44,
    floorSourceY: 1178,
  },
  {
    id: 'bauta-major-15',
    batch: 3,
    numeral: 'XV',
    title: 'THE DEVIL',
    caption: 'XV — The Devil',
    src: bautaDevilArt,
    artBounds: { left: 76, right: 772, top: 48, bottom: 1190 },
    healMode: 'none',
  },
  {
    id: 'bauta-major-16',
    batch: 4,
    numeral: 'XVI',
    title: 'THE TOWER',
    caption: 'XVI — The Tower',
    src: bautaTowerArt,
    artBounds: { left: 76, right: 772, top: 103, bottom: 1190 },
    healMode: 'none',
  },
  {
    id: 'bauta-major-17',
    batch: 4,
    numeral: 'XVII',
    title: 'THE STAR',
    caption: 'XVII — The Star',
    src: bautaStarArt,
    artBounds: { left: 76, right: 772, top: 103, bottom: 1190 },
    healMode: 'none',
  },
  {
    id: 'bauta-major-18',
    batch: 4,
    numeral: 'XVIII',
    title: 'THE MOON',
    caption: 'XVIII — The Moon',
    src: bautaMoonArt,
    artBounds: { left: 76, right: 772, top: 103, bottom: 1190 },
    healMode: 'none',
  },
  {
    id: 'bauta-major-19',
    batch: 4,
    numeral: 'XIX',
    title: 'THE SUN',
    caption: 'XIX — The Sun',
    src: bautaSunArt,
    artBounds: { left: 76, right: 772, top: 103, bottom: 1190 },
    healMode: 'none',
  },
  {
    id: 'bauta-major-20',
    batch: 4,
    numeral: 'XX',
    title: 'JUDGEMENT',
    caption: 'XX — Judgement',
    src: bautaJudgementArt,
    artBounds: { left: 76, right: 772, top: 103, bottom: 1190 },
    healMode: 'none',
  },
  {
    id: 'bauta-major-21',
    batch: 4,
    numeral: 'XXI',
    title: 'THE WORLD',
    caption: 'XXI — The World',
    src: bautaWorldArt,
    artBounds: { left: 76, right: 772, top: 103, bottom: 1190 },
    healMode: 'none',
  },
];

export const BAUTA_ACE_PLATES: ReadonlyArray<BautaAnchorCardSpec> = [
  {
    id: 'bauta-ace-wands',
    batch: 'aces',
    numeral: 'A',
    title: 'ACE OF WANDS',
    caption: 'Ace of Wands',
    suit: 'Wands',
    src: bautaAceWandsArt,
    artBounds: { left: 76, right: 772, top: 103, bottom: 1190 },
    healMode: 'none',
  },
  {
    id: 'bauta-ace-cups',
    batch: 'aces',
    numeral: 'A',
    title: 'ACE OF CUPS',
    caption: 'Ace of Cups',
    suit: 'Cups',
    src: bautaAceCupsArt,
    artBounds: { left: 76, right: 772, top: 103, bottom: 1190 },
    healMode: 'none',
  },
  {
    id: 'bauta-ace-swords',
    batch: 'aces',
    numeral: 'A',
    title: 'ACE OF SWORDS',
    caption: 'Ace of Swords',
    suit: 'Swords',
    src: bautaAceSwordsArt,
    artBounds: { left: 76, right: 772, top: 103, bottom: 1190 },
    healMode: 'none',
  },
  {
    id: 'bauta-ace-pentacles',
    batch: 'aces',
    numeral: 'A',
    title: 'ACE OF PENTACLES',
    caption: 'Ace of Pentacles',
    suit: 'Pentacles',
    src: bautaAcePentaclesArt,
    artBounds: { left: 76, right: 772, top: 103, bottom: 1190 },
    healMode: 'none',
  },
];

export const BAUTA_PAGE_PLATES: ReadonlyArray<BautaAnchorCardSpec> = [
  {
    id: 'bauta-page-wands',
    batch: 'pages',
    numeral: 'P',
    title: 'PAGE OF WANDS',
    caption: 'Page of Wands',
    suit: 'Wands',
    src: bautaPageWandsArt,
    artBounds: { left: 76, right: 772, top: 103, bottom: 1190 },
    healMode: 'none',
  },
  {
    id: 'bauta-page-cups',
    batch: 'pages',
    numeral: 'P',
    title: 'PAGE OF CUPS',
    caption: 'Page of Cups',
    suit: 'Cups',
    src: bautaPageCupsArt,
    artBounds: { left: 76, right: 772, top: 103, bottom: 1190 },
    healMode: 'none',
  },
  {
    id: 'bauta-page-swords',
    batch: 'pages',
    numeral: 'P',
    title: 'PAGE OF SWORDS',
    caption: 'Page of Swords',
    suit: 'Swords',
    src: bautaPageSwordsArt,
    artBounds: { left: 76, right: 772, top: 103, bottom: 1190 },
    healMode: 'none',
  },
  {
    id: 'bauta-page-pentacles',
    batch: 'pages',
    numeral: 'P',
    title: 'PAGE OF PENTACLES',
    caption: 'Page of Pentacles',
    suit: 'Pentacles',
    src: bautaPagePentaclesArt,
    artBounds: { left: 76, right: 772, top: 103, bottom: 1190 },
    healMode: 'none',
  },
];

export const BAUTA_KNIGHT_PLATES: ReadonlyArray<BautaAnchorCardSpec> = [
  {
    id: 'bauta-knight-wands',
    batch: 'knights',
    numeral: 'Kn',
    title: 'KNIGHT OF WANDS',
    caption: 'Knight of Wands',
    suit: 'Wands',
    src: bautaKnightWandsArt,
    artBounds: { left: 50, right: 798, top: 48, bottom: 1216 },
    healMode: 'none',
  },
  {
    id: 'bauta-knight-cups',
    batch: 'knights',
    numeral: 'Kn',
    title: 'KNIGHT OF CUPS',
    caption: 'Knight of Cups',
    suit: 'Cups',
    src: bautaKnightCupsArt,
    artBounds: { left: 50, right: 798, top: 48, bottom: 1216 },
    healMode: 'none',
  },
  {
    id: 'bauta-knight-swords',
    batch: 'knights',
    numeral: 'Kn',
    title: 'KNIGHT OF SWORDS',
    caption: 'Knight of Swords',
    suit: 'Swords',
    src: bautaKnightSwordsArt,
    artBounds: { left: 50, right: 798, top: 48, bottom: 1216 },
    healMode: 'none',
  },
  {
    id: 'bauta-knight-pentacles',
    batch: 'knights',
    numeral: 'Kn',
    title: 'KNIGHT OF PENTACLES',
    caption: 'Knight of Pentacles',
    suit: 'Pentacles',
    src: bautaKnightPentaclesArt,
    artBounds: { left: 50, right: 798, top: 48, bottom: 1216 },
    healMode: 'none',
  },
];

export const BAUTA_QUEEN_PLATES: ReadonlyArray<BautaAnchorCardSpec> = [
  {
    id: 'bauta-queen-wands',
    batch: 'queens',
    numeral: 'Q',
    title: 'QUEEN OF WANDS',
    caption: 'Queen of Wands',
    suit: 'Wands',
    src: bautaQueenWandsArt,
    artBounds: { left: 50, right: 798, top: 48, bottom: 1216 },
    healMode: 'none',
  },
  {
    id: 'bauta-queen-cups',
    batch: 'queens',
    numeral: 'Q',
    title: 'QUEEN OF CUPS',
    caption: 'Queen of Cups',
    suit: 'Cups',
    src: bautaQueenCupsArt,
    artBounds: { left: 50, right: 798, top: 48, bottom: 1216 },
    healMode: 'none',
  },
  {
    id: 'bauta-queen-swords',
    batch: 'queens',
    numeral: 'Q',
    title: 'QUEEN OF SWORDS',
    caption: 'Queen of Swords',
    suit: 'Swords',
    src: bautaQueenSwordsArt,
    artBounds: { left: 50, right: 798, top: 48, bottom: 1216 },
    healMode: 'none',
  },
  {
    id: 'bauta-queen-pentacles',
    batch: 'queens',
    numeral: 'Q',
    title: 'QUEEN OF PENTACLES',
    caption: 'Queen of Pentacles',
    suit: 'Pentacles',
    src: bautaQueenPentaclesArt,
    artBounds: { left: 50, right: 798, top: 48, bottom: 1216 },
    healMode: 'none',
  },
];

export const BAUTA_KING_PLATES: ReadonlyArray<BautaAnchorCardSpec> = [
  {
    id: 'bauta-king-wands',
    batch: 'kings',
    numeral: 'K',
    title: 'KING OF WANDS',
    caption: 'King of Wands',
    suit: 'Wands',
    src: bautaKingWandsArt,
    artBounds: { left: 50, right: 798, top: 48, bottom: 1216 },
    healMode: 'none',
  },
  {
    id: 'bauta-king-cups',
    batch: 'kings',
    numeral: 'K',
    title: 'KING OF CUPS',
    caption: 'King of Cups',
    suit: 'Cups',
    src: bautaKingCupsArt,
    artBounds: { left: 50, right: 798, top: 48, bottom: 1216 },
    healMode: 'none',
  },
  {
    id: 'bauta-king-swords',
    batch: 'kings',
    numeral: 'K',
    title: 'KING OF SWORDS',
    caption: 'King of Swords',
    suit: 'Swords',
    src: bautaKingSwordsArt,
    artBounds: { left: 50, right: 798, top: 48, bottom: 1216 },
    healMode: 'none',
  },
  {
    id: 'bauta-king-pentacles',
    batch: 'kings',
    numeral: 'K',
    title: 'KING OF PENTACLES',
    caption: 'King of Pentacles',
    suit: 'Pentacles',
    src: bautaKingPentaclesArt,
    artBounds: { left: 50, right: 798, top: 48, bottom: 1216 },
    healMode: 'none',
  },
];

export const BAUTA_PIP_ANCHOR_PLATES: ReadonlyArray<BautaAnchorCardSpec> = BAUTA_PIP_PLATES.map(
  (pip) => ({
    id: pip.id,
    batch: 'pips' as const,
    numeral: pip.numeral,
    title: pip.title,
    caption: pip.caption,
    suit: pip.suit,
    src: '',
    artBounds: { left: 50, right: 798, top: 48, bottom: 1216 },
    healMode: 'none' as const,
    pipSpec: pip,
  })
);

export const BAUTA_ALL_PLATES: ReadonlyArray<BautaAnchorCardSpec> = [
  ...BAUTA_MAJOR_PLATES,
  ...BAUTA_ACE_PLATES,
  ...BAUTA_PAGE_PLATES,
  ...BAUTA_KNIGHT_PLATES,
  ...BAUTA_QUEEN_PLATES,
  ...BAUTA_KING_PLATES,
  ...BAUTA_PIP_ANCHOR_PLATES,
];

/** Backwards-compatible export for Batch 1 callers */
export const BAUTA_ANCHOR_MAJORS = BAUTA_MAJOR_PLATES;

const BAUTA_PLATE_BY_ID = new Map<string, BautaAnchorCardSpec>(
  BAUTA_ALL_PLATES.map((plate) => [plate.id, plate])
);

export function findBautaPlateForPlayingCard(card: PlayingCard): BautaAnchorCardSpec | undefined {
  if (card.deckType !== 'venetia' || card.isJoker) return undefined;
  const direct = BAUTA_PLATE_BY_ID.get(card.id);
  if (direct) return direct;

  if (card.isMajorArcana) {
    return BAUTA_PLATE_BY_ID.get(`bauta-major-${card.numericValue}`);
  }
  const suitSlug = card.suit.toLowerCase();
  if (card.numericValue === 1) {
    return BAUTA_PLATE_BY_ID.get(`bauta-ace-${suitSlug}`);
  }
  if (card.numericValue >= 11 && card.numericValue <= 14) {
    const courtSlug =
      card.numericValue === 11
        ? 'page'
        : card.numericValue === 12
          ? 'knight'
          : card.numericValue === 13
            ? 'queen'
            : 'king';
    return BAUTA_PLATE_BY_ID.get(`bauta-${courtSlug}-${suitSlug}`);
  }
  if (card.numericValue >= 2 && card.numericValue <= 10) {
    return BAUTA_PLATE_BY_ID.get(`bauta-${suitSlug}-${card.numericValue}`);
  }
  return undefined;
}

const cleanPlateCache = new Map<string, string>();
const cleanPlatePending = new Map<string, Promise<string>>();

/**
 * Deterministically prepares plates on an offscreen canvas while keeping source JPEGs
 * completely untouched on disk:
 * - Batch 1 (`0`, `I`, `II`, `IX`): heals legacy baked-in oval & ribbon rims.
 * - Batch 2 (`III`–`VI`, `VIII`): gently extends bottom marble floor/step rows across
 *   the lower 42px ivory band so foreground details (Hierophant crossed keys, Strength
 *   lion tail, Empress hem) lift cleanly clear of the bottom ribbon banner.
 */
function loadCleanedBautaPlate(spec: BautaAnchorCardSpec): Promise<string> {
  if (spec.healMode === 'none' || !spec.src) {
    return Promise.resolve(spec.src || '');
  }

  const cached = cleanPlateCache.get(spec.id);
  if (cached) return Promise.resolve(cached);

  const pending = cleanPlatePending.get(spec.id);
  if (pending) return pending;

  const task = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || 848;
        const h = img.naturalHeight || 1264;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(spec.src);
          return;
        }
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        const idx = (x: number, y: number) => (y * w + x) * 4;

        if (spec.healMode === 'extend-bottom-floor') {
          const lift = spec.artLiftPx ?? 0;
          const xMin = Math.max(0, spec.artBounds.left - 8);
          const xMax = Math.min(w - 1, spec.artBounds.right + 8);
          const sourceFloorY = spec.floorSourceY ?? 1136;
          const targetBottom = Math.min(h - 1, spec.artBounds.bottom + 8);

          if (lift > 0) {
            const innerTop = Math.max(0, spec.artBounds.top);
            // Copy the shifted interior upward using a snapshot buffer so the top border stays untouched
            const srcBuf = new Uint8ClampedArray(d);
            const effectiveFloorY = sourceFloorY - lift;
            for (let y = innerTop; y <= effectiveFloorY; y++) {
              const sy = Math.min(sourceFloorY, y + lift);
              for (let x = xMin; x <= xMax; x++) {
                const si = idx(x, sy);
                const di = idx(x, y);
                d[di] = srcBuf[si];
                d[di + 1] = srcBuf[si + 1];
                d[di + 2] = srcBuf[si + 2];
              }
            }
            // Repeat the bottom marble floor band downward cleanly across the gained clearance zone
            const span = Math.max(1, targetBottom - effectiveFloorY);
            const bandDepth = spec.floorSourceY ? 12 : 16;
            const minSampleY = spec.floorSourceY ? sourceFloorY - 12 : 1118;
            for (let y = effectiveFloorY + 1; y <= targetBottom; y++) {
              const dy = y - effectiveFloorY;
              const sy = Math.max(minSampleY, sourceFloorY - Math.round((dy * bandDepth) / span));
              const splay = 1 + dy * 0.0011;
              const shade = Math.max(0.88, 1 - dy * 0.0014);
              for (let x = xMin; x <= xMax; x++) {
                const sx = Math.max(xMin, Math.min(xMax, Math.round(424 + (x - 424) / splay)));
                const si = idx(sx, sy);
                const di = idx(x, y);
                d[di] = Math.round(srcBuf[si] * shade);
                d[di + 1] = Math.round(srcBuf[si + 1] * shade);
                d[di + 2] = Math.round(srcBuf[si + 2] * shade);
              }
            }
          } else {
            const span = Math.max(1, targetBottom - sourceFloorY);
            for (let y = sourceFloorY + 1; y <= targetBottom; y++) {
              const dy = y - sourceFloorY;
              const sy = Math.max(1118, sourceFloorY - Math.round((dy * 14) / span));
              const splay = 1 + dy * 0.0012;
              const shade = Math.max(0.88, 1 - dy * 0.0018);
              for (let x = xMin; x <= xMax; x++) {
                const sx = Math.max(xMin, Math.min(xMax, Math.round(424 + (x - 424) / splay)));
                const si = idx(sx, sy);
                const di = idx(x, y);
                d[di] = Math.round(d[si] * shade);
                d[di + 1] = Math.round(d[si + 1] * shade);
                d[di + 2] = Math.round(d[si + 2] * shade);
              }
            }
          }

          ctx.putImageData(imgData, 0, 0);
          const url = canvas.toDataURL('image/png');
          cleanPlateCache.set(spec.id, url);
          resolve(url);
          return;
        }

        if (!spec.legacyPlaqueBounds) {
          resolve(spec.src);
          return;
        }

        const {
          ovalLeft,
          ovalRight,
          ovalTop,
          ovalBottom,
          ribbonLeft,
          ribbonRight,
          ribbonTop,
          ribbonBottom,
        } = spec.legacyPlaqueBounds;

        const isWarmGoldOrIvory = (x: number, y: number) => {
          const i = idx(x, y);
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          const lum = (r + g + b) / 3;
          return lum > 140 || (r > 110 && g > 80 && r - b > 30);
        };

        // 1. Clean legacy baked-in top oval (plus 8px bottom pad so ink rim feathering vanishes cleanly)
        const rowSpans = new Map<number, [number, number]>();
        for (let y = ovalTop; y <= ovalBottom; y++) {
          let minX = -1;
          let maxX = -1;
          for (let x = ovalLeft; x <= ovalRight; x++) {
            if (isWarmGoldOrIvory(x, y)) {
              if (minX < 0) minX = x;
              maxX = x;
            }
          }
          if (minX > 0 && maxX > minX + 4) {
            rowSpans.set(y, [minX, maxX]);
          }
        }
        const lastRow = Math.max(...Array.from(rowSpans.keys()), 0);
        if (lastRow > 0) {
          const lastSpan = rowSpans.get(lastRow)!;
          for (let ey = lastRow + 1; ey <= Math.min(ovalBottom, lastRow + 8); ey++) {
            const shrink = (ey - lastRow) * 5;
            if (lastSpan[1] - lastSpan[0] > shrink * 2 + 12) {
              rowSpans.set(ey, [lastSpan[0] + shrink, lastSpan[1] - shrink]);
            }
          }
        }

        for (const [y, [minX, maxX]] of rowSpans.entries()) {
          const padL = Math.max(ovalLeft - 8, minX - 8);
          const padR = Math.min(ovalRight + 8, maxX + 8);
          const avg = (sx0: number, sx1: number): [number, number, number] => {
            let sr = 0;
            let sg = 0;
            let sb = 0;
            let n = 0;
            for (let sx = sx0; sx <= sx1; sx++) {
              const i = idx(sx, y);
              sr += d[i];
              sg += d[i + 1];
              sb += d[i + 2];
              n++;
            }
            return [sr / n, sg / n, sb / n];
          };
          const cL = avg(padL - 9, padL - 3);
          const cR = avg(padR + 3, padR + 9);
          for (let x = padL; x <= padR; x++) {
            const t = (x - padL) / (padR - padL);
            const i = idx(x, y);
            if (spec.healMode === 'hermit-sky') {
              const wR = t < 0.8 ? 0.05 : (t - 0.8) / 0.2;
              d[i] = Math.round(cL[0] * (1 - wR) + cR[0] * wR);
              d[i + 1] = Math.round(cL[1] * (1 - wR) + cR[1] * wR);
              d[i + 2] = Math.round(cL[2] * (1 - wR) + cR[2] * wR);
            } else if (spec.healMode === 'magician-arch' && y >= 136) {
              const dist = Math.abs(x - 424);
              if (dist < 105) {
                d[i] = 7;
                d[i + 1] = 6;
                d[i + 2] = 6;
              } else {
                const c = x < 424 ? cL : cR;
                d[i] = Math.round(c[0]);
                d[i + 1] = Math.round(c[1]);
                d[i + 2] = Math.round(c[2]);
              }
            } else {
              d[i] = Math.round(cL[0] * (1 - t) + cR[0] * t);
              d[i + 1] = Math.round(cL[1] * (1 - t) + cR[1] * t);
              d[i + 2] = Math.round(cL[2] * (1 - t) + cR[2] * t);
            }
          }
        }

        // 2. Clean legacy bottom ribbon edges so the mirrored shared SVG ribbon sits flush
        for (let x = ribbonLeft; x <= ribbonRight; x++) {
          let topEdge = -1;
          for (let y = ribbonTop; y <= ribbonBottom; y++) {
            const i = idx(x, y);
            const r = d[i];
            const g = d[i + 1];
            const b = d[i + 2];
            const isGoldRim = r > 106 && g > 76 && r - b > 30;
            const isInkRim = r < 72 && g < 62 && b < 52;
            if ((isGoldRim || isInkRim) && y >= ribbonTop + 3) {
              topEdge = y;
              break;
            }
          }
          if (topEdge > 0) {
            const srcY = Math.max(spec.artBounds.top + 10, topEdge - 6);
            for (let y = topEdge - 3; y <= ribbonBottom; y++) {
              const sy = srcY - ((y - topEdge + 3) % 10);
              const si = idx(x, sy);
              const di = idx(x, y);
              const shade = Math.max(0.84, 1 - (y - topEdge) * 0.0014);
              d[di] = Math.round(d[si] * shade);
              d[di + 1] = Math.round(d[si + 1] * shade);
              d[di + 2] = Math.round(d[si + 2] * shade);
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);
        const url = canvas.toDataURL('image/png');
        cleanPlateCache.set(spec.id, url);
        resolve(url);
      } catch {
        resolve(spec.src);
      }
    };
    img.onerror = () => resolve(spec.src);
    img.src = spec.src;
  });

  cleanPlatePending.set(spec.id, task);
  return task;
}

function useBautaCleanPlate(spec: BautaAnchorCardSpec): string {
  const [url, setUrl] = useState<string>(() => cleanPlateCache.get(spec.id) ?? spec.src);

  useEffect(() => {
    let active = true;
    setUrl(cleanPlateCache.get(spec.id) ?? spec.src);
    loadCleanedBautaPlate(spec).then((nextUrl) => {
      if (active) setUrl(nextUrl);
    });
    return () => {
      active = false;
    };
  }, [spec]);

  return url;
}

const CORNER_BRACKETS: ReadonlyArray<readonly [number, number]> = [
  [42, 40],
  [754, 40],
  [42, 1172],
  [754, 1172],
];

const ROSETTE_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

interface BautaTemplateOverlayProps {
  compact?: boolean;
}

/**
 * Shared 15th-century Florentine / Venetian Renaissance card template locked to
 * II — The High Priestess proportions (viewBox 0 0 848 1264):
 * - Slim warm-ivory cardstock border & double fresco-gold / sepia hairline frame
 * - 4 mirrored square corner brackets enclosing delicate 8-petal gold rosettes
 * - Slimmed top-center oval cartouche (cy=82, ry=46) + mirrored bottom ribbon (cy=1182)
 */
export const BautaTemplateOverlay: React.FC<BautaTemplateOverlayProps> = ({ compact = false }) => {
  const uid = useId().replace(/:/g, '');
  const goldGradId = `bauta-gold-${uid}`;
  const shadowFilterId = `bauta-shadow-${uid}`;

  return (
    <svg
      viewBox="0 0 848 1264"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={goldGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#C8A252" />
          <stop offset="45%" stopColor="#DFC179" />
          <stop offset="100%" stopColor="#9B7532" />
        </linearGradient>
        <filter id={shadowFilterId} x="-15%" y="-15%" width="130%" height="145%">
          <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#0A0704" floodOpacity="0.45" />
        </filter>
      </defs>

      {/* Slim II-Priestess warm-ivory cardstock outer border & mirrored double hairline frame */}
      <path
        fill="#F3EBD6"
        fillRule="evenodd"
        d="M 0 0 H 848 V 1264 H 0 Z M 50 48 H 798 V 1216 H 50 Z"
      />
      <rect x="42" y="40" width="764" height="1184" fill="none" stroke="#2B2114" strokeWidth="1.5" />
      <rect
        x="45.5"
        y="43.5"
        width="757"
        height="1177"
        fill="none"
        stroke={`url(#${goldGradId})`}
        strokeWidth="2.2"
      />
      <rect x="50" y="48" width="748" height="1168" fill="none" stroke="#2B2114" strokeWidth="1.35" />

      {/* Consistent Florentine square corner brackets with subtle gold rosettes inside */}
      {CORNER_BRACKETS.map(([bx, by], cornerIdx) => {
        const cx = bx + 26;
        const cy = by + 26;
        return (
          <g key={cornerIdx}>
            <rect
              x={bx}
              y={by}
              width="52"
              height="52"
              fill="#F3EBD6"
              stroke="#2B2114"
              strokeWidth="1.45"
            />
            <rect
              x={bx + 3.5}
              y={by + 3.5}
              width="45"
              height="45"
              fill="none"
              stroke={`url(#${goldGradId})`}
              strokeWidth="1.35"
            />
            <g transform={`translate(${cx}, ${cy})`}>
              <circle r="12.5" fill="#C9A85B" stroke="#2B2114" strokeWidth="1.0" />
              {ROSETTE_ANGLES.map((angle) => (
                <ellipse
                  key={angle}
                  rx="3.4"
                  ry="8.0"
                  transform={`rotate(${angle}) translate(0, -4.8)`}
                  fill="#B58E43"
                  stroke="#2B2114"
                  strokeWidth="0.75"
                />
              ))}
              <circle r="3.4" fill="#E6CA82" stroke="#2B2114" strokeWidth="0.85" />
            </g>
          </g>
        );
      })}

      {/* Slimmed top-center oval cartouche (cy=82, clearing heads & crowns cleanly) */}
      <g filter={`url(#${shadowFilterId})`}>
        <ellipse cx="424" cy="82" rx="115" ry="46" fill="#F5EEDB" stroke="#2B2114" strokeWidth="1.85" />
        <ellipse
          cx="424"
          cy="82"
          rx="110.5"
          ry="41.5"
          fill="none"
          stroke={`url(#${goldGradId})`}
          strokeWidth="3.4"
        />
        <ellipse cx="424" cy="82" rx="107" ry="38" fill="none" stroke="#2B2114" strokeWidth="1.0" />
      </g>

      {/* Bottom-center plaque mirrored to cy=1182: condensed hairline bar at ~80px table scale, full ribbon in Inspect/hero */}
      {compact ? (
        <g filter={`url(#${shadowFilterId})`}>
          <rect
            x="208"
            y="1158"
            width="432"
            height="44"
            rx="4"
            fill="#F5EEDB"
            stroke="#2B2114"
            strokeWidth="2.2"
          />
          <rect
            x="214"
            y="1164"
            width="420"
            height="32"
            rx="2"
            fill="none"
            stroke={`url(#${goldGradId})`}
            strokeWidth="2.6"
          />
        </g>
      ) : (
        <g filter={`url(#${shadowFilterId})`}>
          <path
            d="M 122 1158 L 198 1158 L 198 1212 L 122 1212 L 144 1185 Z"
            fill="#DDD0B2"
            stroke="#2B2114"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M 168 1198 L 198 1212 L 198 1194 Z"
            fill="#9E8963"
            stroke="#2B2114"
            strokeWidth="1.2"
          />
          <path
            d="M 726 1158 L 650 1158 L 650 1212 L 726 1212 L 704 1185 Z"
            fill="#DDD0B2"
            stroke="#2B2114"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M 680 1198 L 650 1212 L 650 1194 Z"
            fill="#9E8963"
            stroke="#2B2114"
            strokeWidth="1.2"
          />
          <path
            d="M 186 1148 Q 424 1156 662 1148 L 662 1204 Q 424 1212 186 1204 Z"
            fill="#F5EEDB"
            stroke="#2B2114"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M 190 1152 Q 424 1160 658 1152 L 658 1200 Q 424 1208 190 1200 Z"
            fill="none"
            stroke={`url(#${goldGradId})`}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
};

function getRibbonTitleTypographyClass(title: string): string {
  if (title.length >= 19) {
    // Handles 19-char wide titles like KNIGHT OF PENTACLES cleanly inside the ribbon margins
    return 'text-[clamp(4.1px,2.7cqi,13.2px)] tracking-[0.04em]';
  }
  if (title.length >= 17) {
    // Handles 17-18 char wide titles like KING OF PENTACLES, QUEEN OF PENTACLES, THE HIGH PRIESTESS with matched balanced side padding
    return 'text-[clamp(4.3px,2.85cqi,14.0px)] tracking-[0.05em]';
  }
  if (title.length >= 16) {
    // Handles 16-char wide titles like WHEEL OF FORTUNE or KNIGHT OF SWORDS cleanly
    return 'text-[clamp(4.6px,3.1cqi,15.2px)] tracking-[0.065em]';
  }
  if (title.length >= 14) {
    // Handles 14-15 char titles like KNIGHT OF WANDS, QUEEN OF SWORDS, THE HIEROPHANT
    return 'text-[clamp(4.9px,3.35cqi,16.2px)] tracking-[0.075em]';
  }
  return 'text-[clamp(5.6px,3.95cqi,18.5px)] tracking-[0.11em]';
}

function getCartoucheNumeralTypographyClass(numeral: string): string {
  if (numeral.length >= 5) {
    // Keeps wide 5-char numerals like XVIII centered cleanly inside the slim top oval even at ~84px table scale
    return 'text-[clamp(4.2px,5.0cqi,19px)] tracking-[0.05em]';
  }
  if (numeral.length >= 4) {
    return 'text-[clamp(4.8px,5.4cqi,20.5px)] tracking-[0.08em]';
  }
  return 'text-[clamp(5.2px,5.8cqi,22px)] tracking-[0.11em]';
}

interface BautaMajorPlateProps {
  spec: BautaAnchorCardSpec;
  compact?: boolean;
  showLetterpress?: boolean;
}

/**
 * Renders a single Bauta Major Arcana card inside the locked
 * II — The High Priestess Renaissance composite frame with live serif cartouche & ribbon typography.
 */
export const BautaMajorPlate: React.FC<BautaMajorPlateProps> = ({
  spec,
  compact = false,
  showLetterpress = true,
}) => {
  const plateSrc = useBautaCleanPlate(spec);
  const [imgError, setImgError] = useState(false);
  const offline = useOfflineParlor();
  useEffect(() => {
    setImgError(false);
  }, [plateSrc]);

  const offlineBlocked =
    !offline.isOnline &&
    (imgError || (offline.prefs.optedIn && !offline.isDeckSavedOffline('venetia')));

  const { left, right, top, bottom } = spec.artBounds;
  const artW = right - left;
  const artH = bottom - top;
  const scale = Math.max(748 / artW, 1168 / artH);
  const cx = (left + right) / 2;
  const cy = (top + bottom) / 2;
  const dxPct = (((424 - cx) * scale) / 848) * 100;
  const dyPct = (((632 - cy) * scale) / 1264) * 100;

  return (
    <div className="@container relative h-full w-full overflow-hidden bg-[#F3EBD6]">
      {!offlineBlocked ? (
        spec.batch === 'pips' && spec.pipSpec ? (
          <BautaPipComposition
            card={spec.pipSpec}
            compact={compact}
            showCornerIndices={showLetterpress}
          />
        ) : (
          <img
            src={plateSrc}
            alt={`Bauta Tarot 78 — ${spec.caption}, 15th-century Venetian Renaissance intaglio engraving`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="pointer-events-none h-full w-full select-none object-cover"
            style={{
              transform: `translate(${dxPct.toFixed(2)}%, ${dyPct.toFixed(2)}%) scale(${scale.toFixed(4)})`,
              transformOrigin: 'center center',
              objectPosition: spec.objectPosition,
            }}
          />
        )
      ) : (
        <OfflineFallbackPlate compact={compact} label={spec.caption} />
      )}
      <BautaTemplateOverlay compact={compact} />
      {showLetterpress && (
        <>
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2 font-display font-bold text-[#3A260C] leading-none select-none tabular-nums ${getCartoucheNumeralTypographyClass(
              spec.numeral
            )}`}
            style={{ top: '6.5%' }}
          >
            {spec.numeral}
          </span>
          {!compact && (
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-display font-bold text-[#2B1B08] leading-none select-none ${getRibbonTitleTypographyClass(
                spec.title
              )}`}
              style={{ top: '93.62%' }}
            >
              {spec.title}
            </span>
          )}
        </>
      )}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-[#B49456]/35"
      />
    </div>
  );
};
