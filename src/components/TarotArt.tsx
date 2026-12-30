import React, { useId, useState } from 'react';
import type { PlayingCard } from '../engine/decks';
import tarotMajorSolarArt from '../assets/images/tarot_major_solar_woodcut_1797874141772.webp';
import tarotMajorLunarArt from '../assets/images/tarot_major_lunar_woodcut_1797874142421.webp';
import tarotKingWandsArt from '../assets/images/tarot_king_wands_1798070286394.webp';
import tarotMajorFoolArt from '../assets/images/tarot_major_fool_1798070285382.webp';
import tarotMajorMagicianArt from '../assets/images/tarot_major_magician_1798070289064.webp';
import tarotMajorPriestessArt from '../assets/images/tarot_major_priestess_1798070286044.webp';
import tarotMajorHermitArt from '../assets/images/tarot_major_hermit_1798070287480.webp';
import tarotMajorDeathArt from '../assets/images/tarot_major_death_1798070286970.webp';
import tarotMajorEmpressArt from '../assets/images/tarot_major_empress_1798070715555.webp';
import tarotMajorEmperorArt from '../assets/images/tarot_major_emperor_1798070716716.webp';
import tarotMajorHierophantArt from '../assets/images/tarot_major_hierophant_1798070717018.webp';
import tarotMajorLoversArt from '../assets/images/tarot_major_lovers_1798070717480.webp';
import tarotMajorTemperanceArt from '../assets/images/tarot_major_temperance_1798070718028.webp';
import tarotMajorStarArt from '../assets/images/tarot_major_star_1798070718418.webp';
import tarotMajorChariotArt from '../assets/images/tarot_major_chariot_1798070814106.webp';
import tarotMajorStrengthArt from '../assets/images/tarot_major_strength_1798070814606.webp';
import tarotMajorWheelArt from '../assets/images/tarot_major_wheel_1798070816366.webp';
import tarotMajorJusticeArt from '../assets/images/tarot_major_justice_1798070816726.webp';
import tarotMajorHangedManArt from '../assets/images/tarot_major_hanged_man_1798070819854.webp';
import tarotMajorDevilArt from '../assets/images/tarot_major_devil_1798070817808.webp';
import tarotMajorTowerArt from '../assets/images/tarot_major_tower_1798071227339.webp';
import tarotMajorMoonArt from '../assets/images/tarot_major_moon_1798071229497.webp';
import tarotMajorSunArt from '../assets/images/tarot_major_sun_1798071229747.webp';
import tarotMajorJudgementArt from '../assets/images/tarot_major_judgement_1798071230360.webp';
import tarotMajorWorldArt from '../assets/images/tarot_major_world_1798071229836.webp';
import tarotPageWandsArt from '../assets/images/tarot_page_wands_1797877353861.webp';
import tarotKnightWandsArt from '../assets/images/tarot_knight_wands_1797877354480.webp';
import tarotQueenWandsArt from '../assets/images/tarot_queen_wands_1797877355553.webp';
import tarotPageCupsArt from '../assets/images/tarot_page_cups_1797877354854.webp';
import tarotKnightCupsArt from '../assets/images/tarot_knight_cups_1797877354713.webp';
import tarotQueenCupsArt from '../assets/images/tarot_queen_cups_1797877356155.webp';
import tarotKingCupsArt from '../assets/images/tarot_king_cups_1797877357109.webp';
import tarotPageSwordsArt from '../assets/images/tarot_page_swords_1797877370026.webp';
import tarotKnightSwordsArt from '../assets/images/tarot_knight_swords_1797877370874.webp';
import tarotQueenSwordsArt from '../assets/images/tarot_queen_swords_1797877370356.webp';
import tarotKingSwordsArt from '../assets/images/tarot_king_swords_1797877371696.webp';
import tarotPagePentaclesArt from '../assets/images/tarot_page_pentacles_1797877372427.webp';
import tarotKnightPentaclesArt from '../assets/images/tarot_knight_pentacles_1797877372092.webp';
import tarotQueenPentaclesArt from '../assets/images/tarot_queen_pentacles_1797877373683.webp';
import tarotKingPentaclesArt from '../assets/images/tarot_king_pentacles_1797877375750.webp';
import tarotAceWandsArt from '../assets/images/tarot_ace_wands_1797925057942.webp';
import tarotAceCupsArt from '../assets/images/tarot_ace_cups_1797925059353.webp';
import tarotAceSwordsArt from '../assets/images/tarot_ace_swords_1797925059105.webp';
import tarotAcePentaclesArt from '../assets/images/tarot_ace_pentacles_1797925059853.webp';
import { CourtPortraitFrame } from './CourtPortraitFrame';
import { useCardFaceHidden, useImageRenderHints } from './ImageLoadingContext';
import { useOfflineParlor } from '../engine/offlineParlor';
import { OfflineFallbackPlate } from './OfflineFallbackPlate';
import { CardPlateImage } from './CardPlateImage';

const RECT_EDGE_FEATHER_STYLE: React.CSSProperties = {
  maskImage:
    'radial-gradient(ellipse 68% 66% at 50% 50%, #000 76%, rgba(0,0,0,0.88) 88%, transparent 100%)',
  WebkitMaskImage:
    'radial-gradient(ellipse 68% 66% at 50% 50%, #000 76%, rgba(0,0,0,0.88) 88%, transparent 100%)',
};

const ACE_CUPS_FEATHER_STYLE: React.CSSProperties = {
  maskImage:
    'radial-gradient(ellipse 62% 60% at 50% 50%, #000 72%, rgba(0,0,0,0.84) 85%, transparent 100%)',
  WebkitMaskImage:
    'radial-gradient(ellipse 62% 60% at 50% 50%, #000 72%, rgba(0,0,0,0.84) 85%, transparent 100%)',
};

const ACE_PENTACLES_FEATHER_STYLE: React.CSSProperties = {
  maskImage:
    'radial-gradient(ellipse 60% 60% at 50% 50%, #000 58%, rgba(0,0,0,0.74) 78%, transparent 100%)',
  WebkitMaskImage:
    'radial-gradient(ellipse 60% 60% at 50% 50%, #000 58%, rgba(0,0,0,0.74) 78%, transparent 100%)',
};

const SOLAR_MEDALLION_FEATHER_STYLE: React.CSSProperties = {
  maskImage:
    'radial-gradient(ellipse 49% 49% at 50% 50%, #000 70%, rgba(0,0,0,0.84) 84%, transparent 100%)',
  WebkitMaskImage:
    'radial-gradient(ellipse 49% 49% at 50% 50%, #000 70%, rgba(0,0,0,0.84) 84%, transparent 100%)',
};

const LUNAR_ARCH_FEATHER_STYLE: React.CSSProperties = {
  maskImage:
    'radial-gradient(ellipse 49% 49% at 50% 51%, #000 70%, rgba(0,0,0,0.82) 85%, transparent 100%)',
  WebkitMaskImage:
    'radial-gradient(ellipse 49% 49% at 50% 51%, #000 70%, rgba(0,0,0,0.82) 85%, transparent 100%)',
};

const TAROT_ACE_PLATES: Record<
  string,
  { src: string; className: string; featherStyle: React.CSSProperties }
> = {
  Wands: {
    src: tarotAceWandsArt,
    className:
      'h-[108%] w-[108%] max-w-none object-contain contrast-[1.16] brightness-[1.10] saturate-[1.05]',
    featherStyle: RECT_EDGE_FEATHER_STYLE,
  },
  Cups: {
    src: tarotAceCupsArt,
    className:
      'h-[116%] w-[116%] max-w-none object-contain contrast-[1.16] brightness-[1.11] saturate-[1.06]',
    featherStyle: ACE_CUPS_FEATHER_STYLE,
  },
  Swords: {
    src: tarotAceSwordsArt,
    className:
      'h-[108%] w-[108%] max-w-none object-contain contrast-[1.16] brightness-[1.10] saturate-[1.05]',
    featherStyle: RECT_EDGE_FEATHER_STYLE,
  },
  Pentacles: {
    src: tarotAcePentaclesArt,
    className:
      'h-full w-full object-cover scale-[1.15] contrast-[1.14] brightness-[1.10] saturate-[1.05]',
    featherStyle: ACE_PENTACLES_FEATHER_STYLE,
  },
};

const TAROT_COURT_PORTRAITS: Record<
  string,
  Record<number, { src: string; fitClass: string; hasBakedFrame?: boolean }>
> = {
  Wands: {
    11: { src: tarotPageWandsArt, fitClass: 'object-cover object-center scale-[1.06] origin-[50%_62%] brightness-[1.09] contrast-[1.15]' },
    12: { src: tarotKnightWandsArt, fitClass: 'object-cover object-center scale-[1.06] origin-[50%_38%] brightness-[1.09] contrast-[1.15]' },
    13: { src: tarotQueenWandsArt, fitClass: 'object-cover object-center scale-[1.05] origin-[50%_60%] brightness-[1.09] contrast-[1.15]' },
    14: { src: tarotKingWandsArt, fitClass: 'object-cover object-center scale-[1.03] origin-[50%_55%] brightness-[1.09] contrast-[1.15]' },
  },
  Cups: {
    11: { src: tarotPageCupsArt, fitClass: 'object-cover object-center scale-[1.06] origin-[50%_55%] brightness-[1.09] contrast-[1.15]' },
    12: { src: tarotKnightCupsArt, fitClass: 'object-cover object-center scale-[1.12] origin-center brightness-[1.09] contrast-[1.15]' },
    13: { src: tarotQueenCupsArt, fitClass: 'object-cover object-center scale-[1.04] origin-[50%_62%] brightness-[1.09] contrast-[1.15]' },
    14: { src: tarotKingCupsArt, fitClass: 'object-cover object-center scale-[1.03] origin-[50%_60%] brightness-[1.09] contrast-[1.15]' },
  },
  Swords: {
    11: { src: tarotPageSwordsArt, fitClass: 'object-cover object-center scale-[1.09] origin-[50%_60%] brightness-[1.09] contrast-[1.15]' },
    12: { src: tarotKnightSwordsArt, fitClass: 'object-cover object-[50%_30%] scale-[1.05] origin-center brightness-[1.11] contrast-[1.14]' },
    13: { src: tarotQueenSwordsArt, fitClass: 'object-cover object-center scale-[1.11] origin-[50%_54%] brightness-[1.09] contrast-[1.15]' },
    14: { src: tarotKingSwordsArt, fitClass: 'object-cover object-[50%_45%] scale-[1.02] origin-center brightness-[1.09] contrast-[1.15]' },
  },
  Pentacles: {
    11: { src: tarotPagePentaclesArt, fitClass: 'object-cover object-center scale-[1.04] origin-center brightness-[1.09] contrast-[1.15]' },
    12: { src: tarotKnightPentaclesArt, fitClass: 'object-cover object-center scale-[1.05] origin-[50%_65%] brightness-[1.09] contrast-[1.15]' },
    13: { src: tarotQueenPentaclesArt, fitClass: 'object-cover object-[50%_46%] scale-[1.02] origin-center brightness-[1.09] contrast-[1.15]' },
    14: { src: tarotKingPentaclesArt, fitClass: 'object-cover object-[50%_46%] scale-[1.02] origin-center brightness-[1.09] contrast-[1.15]' },
  },
};

export const LUNAR_MAJOR_INDICES = new Set([2, 5, 9, 12, 13, 14, 15, 16, 17, 18, 20]);

const TAROT_MAJOR_CHARACTER_PLATES: Partial<
  Record<number, { src: string; imgClassName: string; windowClassName: string }>
> = {
  0: {
    src: tarotMajorFoolArt,
    windowClassName: 'top-[59.5%] h-[42%] w-[53%] rounded-full',
    imgClassName: 'h-full w-full object-cover object-center scale-[1.12] origin-[50%_48%] brightness-[1.09] contrast-[1.15]',
  },
  1: {
    src: tarotMajorMagicianArt,
    windowClassName: 'top-[59.5%] h-[42%] w-[53%] rounded-full',
    imgClassName: 'h-full w-full object-cover object-center scale-[1.08] origin-[50%_42%] brightness-[1.09] contrast-[1.15]',
  },
  2: {
    src: tarotMajorPriestessArt,
    windowClassName: 'top-[62%] h-[50%] w-[47%] rounded-t-[999px] rounded-b-[4px]',
    imgClassName: 'h-full w-full object-cover object-top scale-[1.18] origin-[50%_30%] brightness-[1.09] contrast-[1.15]',
  },
  3: {
    src: tarotMajorEmpressArt,
    windowClassName: 'top-[59.5%] h-[42%] w-[53%] rounded-full',
    imgClassName: 'h-full w-full object-cover object-center scale-[1.10] origin-[50%_40%] brightness-[1.09] contrast-[1.15]',
  },
  4: {
    src: tarotMajorEmperorArt,
    windowClassName: 'top-[59.5%] h-[42%] w-[53%] rounded-full',
    imgClassName: 'h-full w-full object-cover object-center scale-[1.12] origin-[50%_44%] brightness-[1.09] contrast-[1.15]',
  },
  5: {
    src: tarotMajorHierophantArt,
    windowClassName: 'top-[62%] h-[50%] w-[47%] rounded-t-[999px] rounded-b-[4px]',
    imgClassName: 'h-full w-full object-cover object-top scale-[1.16] origin-[50%_32%] brightness-[1.09] contrast-[1.15]',
  },
  6: {
    src: tarotMajorLoversArt,
    windowClassName: 'top-[59.5%] h-[42%] w-[53%] rounded-full',
    imgClassName: 'h-full w-full object-cover object-center scale-[1.14] origin-[50%_48%] brightness-[1.09] contrast-[1.15]',
  },
  7: {
    src: tarotMajorChariotArt,
    windowClassName: 'top-[59.5%] h-[42%] w-[53%] rounded-full',
    imgClassName: 'h-full w-full object-cover object-center scale-[1.12] origin-center brightness-[1.09] contrast-[1.15]',
  },
  8: {
    src: tarotMajorStrengthArt,
    windowClassName: 'top-[59.5%] h-[42%] w-[53%] rounded-full',
    imgClassName: 'h-full w-full object-cover object-center scale-[1.12] origin-[50%_50%] brightness-[1.09] contrast-[1.15]',
  },
  9: {
    src: tarotMajorHermitArt,
    windowClassName: 'top-[62%] h-[50%] w-[47%] rounded-t-[999px] rounded-b-[4px]',
    imgClassName: 'h-full w-full object-cover object-center scale-[1.14] origin-[50%_45%] brightness-[1.09] contrast-[1.15]',
  },
  10: {
    src: tarotMajorWheelArt,
    windowClassName: 'top-[59.5%] h-[42%] w-[53%] rounded-full',
    imgClassName: 'h-full w-full object-cover object-center scale-[1.09] origin-center brightness-[1.09] contrast-[1.15]',
  },
  11: {
    src: tarotMajorJusticeArt,
    windowClassName: 'top-[59.5%] h-[42%] w-[53%] rounded-full',
    imgClassName: 'h-full w-full object-cover object-center scale-[1.10] origin-[50%_42%] brightness-[1.09] contrast-[1.15]',
  },
  12: {
    src: tarotMajorHangedManArt,
    windowClassName: 'top-[62%] h-[50%] w-[47%] rounded-t-[999px] rounded-b-[4px]',
    imgClassName: 'h-full w-full object-cover object-center scale-[1.01] origin-[50%_48%] brightness-[1.09] contrast-[1.15]',
  },
  13: {
    src: tarotMajorDeathArt,
    windowClassName: 'top-[62%] h-[50%] w-[47%] rounded-t-[999px] rounded-b-[4px]',
    imgClassName: 'h-full w-full object-cover object-center scale-[1.30] origin-[50%_44%] brightness-[1.09] contrast-[1.16]',
  },
  14: {
    src: tarotMajorTemperanceArt,
    windowClassName: 'top-[62%] h-[50%] w-[47%] rounded-t-[999px] rounded-b-[4px]',
    imgClassName: 'h-full w-full object-cover object-center scale-[1.14] origin-[50%_42%] brightness-[1.09] contrast-[1.15]',
  },
  15: {
    src: tarotMajorDevilArt,
    windowClassName: 'top-[62%] h-[50%] w-[48%] rounded-t-[999px] rounded-b-[4px]',
    imgClassName: 'h-full w-full object-cover object-[50%_46%] scale-[1.02] origin-[50%_48%] brightness-[1.09] contrast-[1.15]',
  },
  16: {
    src: tarotMajorTowerArt,
    windowClassName: 'top-[62%] h-[50%] w-[47%] rounded-t-[999px] rounded-b-[4px]',
    imgClassName: 'h-full w-full object-cover object-[50%_48%] scale-[1.03] origin-[50%_48%] brightness-[1.09] contrast-[1.15]',
  },
  17: {
    src: tarotMajorStarArt,
    windowClassName: 'top-[62%] h-[50%] w-[47%] rounded-t-[999px] rounded-b-[4px]',
    imgClassName: 'h-full w-full object-cover object-center scale-[1.12] origin-[50%_48%] brightness-[1.09] contrast-[1.15]',
  },
  18: {
    src: tarotMajorMoonArt,
    windowClassName: 'top-[62%] h-[50%] w-[47%] rounded-t-[999px] rounded-b-[4px]',
    imgClassName: 'h-full w-full object-cover object-[50%_46%] scale-[1.00] origin-[50%_48%] brightness-[1.09] contrast-[1.15]',
  },
  19: {
    src: tarotMajorSunArt,
    windowClassName: 'top-[59.5%] h-[42%] w-[53%] rounded-full',
    imgClassName: 'h-full w-full object-cover object-center scale-[1.18] origin-center brightness-[1.09] contrast-[1.15]',
  },
  20: {
    src: tarotMajorJudgementArt,
    windowClassName: 'top-[62%] h-[50%] w-[47%] rounded-t-[999px] rounded-b-[4px]',
    imgClassName: 'h-full w-full object-cover object-[50%_48%] scale-[1.02] origin-[50%_48%] brightness-[1.09] contrast-[1.15]',
  },
  21: {
    src: tarotMajorWorldArt,
    windowClassName: 'top-[59.5%] h-[42%] w-[53%] rounded-full',
    imgClassName: 'h-full w-full object-cover object-center scale-[1.18] origin-center brightness-[1.09] contrast-[1.15]',
  },
};

export function getTarotCardPlateFullRes(card: PlayingCard): string | null {
  if (card.isMajorArcana || card.suit === 'Major Arcana') {
    const charPlate = TAROT_MAJOR_CHARACTER_PLATES[card.numericValue];
    if (charPlate) return charPlate.src;
    return LUNAR_MAJOR_INDICES.has(card.numericValue) ? tarotMajorLunarArt : tarotMajorSolarArt;
  }
  if (card.numericValue === 1) {
    return TAROT_ACE_PLATES[card.suit]?.src ?? null;
  }
  if (card.numericValue >= 11) {
    return TAROT_COURT_PORTRAITS[card.suit]?.[card.numericValue]?.src ?? null;
  }
  return null;
}

const TAROT_SUIT_META: Record<
  string,
  { ink: string; accent: string; wash: string; pipEdge: string; label: string }
> = {
  Cups: {
    ink: '#1C3563',
    accent: '#9E7324',
    wash: 'rgba(30, 58, 108, 0.14)',
    pipEdge: 'rgba(30, 58, 108, 0.055)',
    label: 'CUPS',
  },
  Wands: {
    ink: '#784812',
    accent: '#A12729',
    wash: 'rgba(154, 96, 26, 0.15)',
    pipEdge: 'rgba(154, 96, 26, 0.06)',
    label: 'WANDS',
  },
  Swords: {
    ink: '#1E252D',
    accent: '#8E6A28',
    wash: 'rgba(42, 54, 70, 0.14)',
    pipEdge: 'rgba(42, 54, 70, 0.055)',
    label: 'SWORDS',
  },
  Pentacles: {
    ink: '#144D36',
    accent: '#A87C24',
    wash: 'rgba(20, 88, 60, 0.14)',
    pipEdge: 'rgba(20, 88, 60, 0.055)',
    label: 'PENTACLES',
  },
};

const TAROT_PIP_LAYOUTS: Record<number, Array<[number, number, boolean]>> = {
  1: [[50, 50, false]],
  2: [
    [50, 26, false],
    [50, 74, false],
  ],
  3: [
    [50, 22, false],
    [50, 50, false],
    [50, 78, false],
  ],
  4: [
    [30, 26, false],
    [70, 26, false],
    [30, 74, false],
    [70, 74, false],
  ],
  5: [
    [30, 24, false],
    [70, 24, false],
    [50, 50, false],
    [30, 76, false],
    [70, 76, false],
  ],
  6: [
    [30, 22, false],
    [70, 22, false],
    [30, 50, false],
    [70, 50, false],
    [30, 78, false],
    [70, 78, false],
  ],
  7: [
    [30, 21, false],
    [70, 21, false],
    [50, 36, false],
    [30, 54, false],
    [70, 54, false],
    [30, 79, false],
    [70, 79, false],
  ],
  8: [
    [30, 20, false],
    [70, 20, false],
    [50, 34, false],
    [30, 50, false],
    [70, 50, false],
    [50, 66, false],
    [30, 80, false],
    [70, 80, false],
  ],
  9: [
    [29, 19, false],
    [71, 19, false],
    [29, 39, false],
    [71, 39, false],
    [50, 50, false],
    [29, 61, false],
    [71, 61, false],
    [29, 81, false],
    [71, 81, false],
  ],
  10: [
    [29, 18, false],
    [71, 18, false],
    [50, 30, false],
    [29, 41, false],
    [71, 41, false],
    [29, 59, false],
    [71, 59, false],
    [50, 70, false],
    [29, 82, false],
    [71, 82, false],
  ],
};

/** Hand-engraved woodcut Minor Arcana suit emblem with beveled gradients, burin hatching and gilt highlights */
export const TarotSuitEmblem: React.FC<{ suit: string; className?: string }> = ({
  suit,
  className = 'h-7 w-7',
}) => {
  const uid = useId().replace(/:/g, '');

  if (suit === 'Cups') {
    const bowlGrad = `tc-b-${uid}`;
    const goldGrad = `tc-g-${uid}`;
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={bowlGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#14274A" />
            <stop offset="34%" stopColor="#3B68B0" />
            <stop offset="70%" stopColor="#24457A" />
            <stop offset="100%" stopColor="#0E1B33" />
          </linearGradient>
          <linearGradient id={goldGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#946A20" />
            <stop offset="40%" stopColor="#F0CE7E" />
            <stop offset="100%" stopColor="#7A5214" />
          </linearGradient>
        </defs>
        {/* Flared tulip-bell cobalt chalice */}
        <path
          d="M12.5 11.5 Q16.5 15.5 17 21.5 C17.6 31.8 24.5 38.5 32 39.5 C39.5 38.5 46.4 31.8 47 21.5 Q47.5 15.5 51.5 11.5 Z"
          fill={`url(#${bowlGrad})`}
          stroke="#111F38"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Direct burin shading lines on right curve of chalice */}
        <path
          d="M37 17.5 H46.8 M37.5 22 H45.8 M36.8 26.5 H44.2 M34.5 31 H41.2"
          stroke="#0B1528"
          strokeWidth="0.72"
          strokeLinecap="round"
          opacity="0.45"
        />
        <path
          d="M13 11.5 H51 Q49.8 14.5 47.6 15 H16.4 Q14.2 14.5 13 11.5 Z"
          fill={`url(#${goldGrad})`}
          stroke="#111F38"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <path
          d="M20.2 19 C20.4 27 23.6 32.5 27.6 35.2"
          fill="none"
          stroke="#DDE8F7"
          strokeWidth="1.35"
          strokeLinecap="round"
          opacity="0.65"
        />
        {/* Engraved gilt crescent moon emblem incised on bowl */}
        <path
          d="M34.2 21.2 A5.2 5.2 0 1 0 34.2 30.8 A4.1 4.1 0 1 1 34.2 21.2 Z"
          fill="#F0CE7E"
          stroke="#111F38"
          strokeWidth="0.7"
          opacity="0.92"
        />
        <circle cx="35.6" cy="26" r="1.05" fill="#F6DFA0" opacity="0.85" />
        {/* Turned stem, knop & tiered chalice base */}
        <path d="M29.2 39 H34.8 V48.5 H29.2 Z" fill={`url(#${goldGrad})`} stroke="#111F38" strokeWidth="1.75" />
        <ellipse cx="32" cy="43" rx="5.5" ry="2.1" fill={`url(#${goldGrad})`} stroke="#111F38" strokeWidth="1.3" />
        <path d="M17.5 53.5 H46.5 L41.2 48 H22.8 Z" fill={`url(#${goldGrad})`} stroke="#111F38" strokeWidth="1.85" strokeLinejoin="round" />
        <line x1="21.5" y1="50.8" x2="42.5" y2="50.8" stroke="#6E4C14" strokeWidth="0.75" opacity="0.55" />
      </svg>
    );
  }

  if (suit === 'Wands') {
    const woodGrad = `tw-w-${uid}`;
    const leafGrad = `tw-l-${uid}`;
    const flameGrad = `tw-f-${uid}`;
    const goldGrad = `tw-g-${uid}`;
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={woodGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5C350B" />
            <stop offset="38%" stopColor="#BF802C" />
            <stop offset="72%" stopColor="#7C4D14" />
            <stop offset="100%" stopColor="#402307" />
          </linearGradient>
          <linearGradient id={leafGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#439D6F" />
            <stop offset="100%" stopColor="#144930" />
          </linearGradient>
          <linearGradient id={flameGrad} x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#9A1F1B" />
            <stop offset="55%" stopColor="#CE392E" />
            <stop offset="100%" stopColor="#E6683C" />
          </linearGradient>
          <linearGradient id={goldGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#946A20" />
            <stop offset="45%" stopColor="#F2D180" />
            <stop offset="100%" stopColor="#7A5214" />
          </linearGradient>
        </defs>
        {/* Sprouted bay shoots with tapered wood twigs & crisp veined leaves */}
        <path d="M35.5 24.4 Q42.5 21.8 47.8 16.2 Q41.5 19.6 35.5 21.4 Z" fill={`url(#${woodGrad})`} stroke="#2C1D0D" strokeWidth="1.25" strokeLinejoin="round" />
        <path d="M47.8 15.2 C53 15.7 53.5 23.2 44.8 22.9 C42.6 19.7 44.2 15.7 47.8 15.2 Z" fill={`url(#${leafGrad})`} stroke="#0F3020" strokeWidth="1.25" strokeLinejoin="round" />
        <path d="M45 20.9 L49 17.2" stroke="#9AD6B6" strokeWidth="0.7" opacity="0.75" strokeLinecap="round" />

        <path d="M28.5 33.4 Q20.5 30.2 15.7 24.2 Q21.5 27.6 28.5 30.4 Z" fill={`url(#${woodGrad})`} stroke="#2C1D0D" strokeWidth="1.25" strokeLinejoin="round" />
        <path d="M15.7 23.2 C10.5 23.7 10 31.2 18.7 30.9 C20.9 27.7 19.3 23.7 15.7 23.2 Z" fill={`url(#${leafGrad})`} stroke="#0F3020" strokeWidth="1.25" strokeLinejoin="round" />
        <path d="M18.5 28.9 L14.5 25.2" stroke="#9AD6B6" strokeWidth="0.7" opacity="0.75" strokeLinecap="round" />

        <path d="M35.5 43.4 Q43 40.6 48.3 35 Q42 38.4 35.5 40.4 Z" fill={`url(#${woodGrad})`} stroke="#2C1D0D" strokeWidth="1.25" strokeLinejoin="round" />
        <path d="M48.3 34 C53.5 34.5 54 42 45.3 41.7 C43.1 38.5 44.7 34.5 48.3 34 Z" fill={`url(#${leafGrad})`} stroke="#0F3020" strokeWidth="1.25" strokeLinejoin="round" />
        <path d="M45.5 39.7 L49.5 36" stroke="#9AD6B6" strokeWidth="0.7" opacity="0.75" strokeLinecap="round" />

        {/* Heraldic tri-tongued flame crown */}
        <path
          d="M27.2 16.8 C24.2 13 25.2 8.2 28.2 6.8 C28.2 9.4 29.6 10.6 30.2 9.2 C30.8 6.4 31.8 4.4 32 3.8 C32.2 4.4 33.2 6.4 33.8 9.2 C34.4 10.6 35.8 9.4 35.8 6.8 C38.8 8.2 39.8 13 36.8 16.8 Z"
          fill={`url(#${flameGrad})`}
          stroke="#2C1D0D"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <path
          d="M29.6 16.2 C28.5 13.5 30.2 10.6 32 8.8 C33.8 10.6 35.5 13.5 34.4 16.2 Z"
          fill="#F5D37B"
          stroke="#6A2010"
          strokeWidth="0.65"
        />

        {/* Stout tapered hazel staff */}
        <path
          d="M28 17.5 C28 15.5 36 15.5 36 17.5 L35.2 54.5 C35.2 57.5 28.8 57.5 28.8 54.5 Z"
          fill={`url(#${woodGrad})`}
          stroke="#2C1D0D"
          strokeWidth="2.15"
          strokeLinejoin="round"
        />
        {/* Bark grain burin hatching */}
        <path
          d="M30 20 L29.8 51.5 M33.6 20.5 L33.8 51 M32.8 26 L35.2 27.2 M32.8 34.5 L35 35.6 M32.6 43 L34.8 44"
          stroke="#2C1D0D"
          strokeWidth="0.72"
          strokeLinecap="round"
          opacity="0.48"
        />
        <line x1="30.8" y1="20" x2="30.6" y2="51.5" stroke="#F0D89E" strokeWidth="1.15" opacity="0.64" />
        {/* Brass collar ferrule & base cap */}
        <rect x="27.2" y="16" width="9.6" height="3" rx="1.2" fill={`url(#${goldGrad})`} stroke="#2C1D0D" strokeWidth="1.15" />
        <rect x="28" y="51.5" width="8" height="3.2" rx="1.2" fill={`url(#${goldGrad})`} stroke="#2C1D0D" strokeWidth="1.1" />
      </svg>
    );
  }

  if (suit === 'Swords') {
    const bladeL = `ts-l-${uid}`;
    const bladeR = `ts-r-${uid}`;
    const goldGrad = `ts-g-${uid}`;
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={bladeL} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9DB3CA" />
            <stop offset="100%" stopColor="#465A73" />
          </linearGradient>
          <linearGradient id={bladeR} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2B3B4F" />
            <stop offset="100%" stopColor="#141D28" />
          </linearGradient>
          <linearGradient id={goldGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#946A20" />
            <stop offset="45%" stopColor="#F0CE7E" />
            <stop offset="100%" stopColor="#7A5214" />
          </linearGradient>
        </defs>
        {/* Architectural diamond-section straight longsword blade */}
        <path d="M32 4.5 L28.2 11.2 L27.4 39 H32 Z" fill={`url(#${bladeL})`} />
        <path d="M32 4.5 L35.8 11.2 L36.6 39 H32 Z" fill={`url(#${bladeR})`} />
        <path
          d="M32 4.5 L35.8 11.2 L36.6 39 H27.4 L28.2 11.2 Z"
          fill="none"
          stroke="#121922"
          strokeWidth="2.05"
          strokeLinejoin="round"
        />
        <line x1="32" y1="7.5" x2="32" y2="38.5" stroke="#EDF4FC" strokeWidth="1.45" />
        <path
          d="M28.8 17 L31.2 17 M28.6 23 L31.2 23 M32.8 20 L35.4 20 M32.8 26 L35.4 26"
          stroke="#121922"
          strokeWidth="0.68"
          opacity="0.42"
        />
        {/* Celestial 4-point star mark at the ricasso */}
        <path
          d="M32 29.8 L32.9 32.3 L35.4 33.2 L32.9 34.1 L32 36.6 L31.1 34.1 L28.6 33.2 L31.1 32.3 Z"
          fill="#F0CE7E"
          stroke="#121922"
          strokeWidth="0.55"
        />
        {/* True straight cruciform crossguard with diamond finials */}
        <path
          d="M12.2 40.8 L15.5 38.4 L17.8 39.2 H46.2 L48.5 38.4 L51.8 40.8 L48.5 43.2 L46.2 42.4 H17.8 L15.5 43.2 Z"
          fill={`url(#${goldGrad})`}
          stroke="#121922"
          strokeWidth="1.55"
          strokeLinejoin="round"
        />
        <polygon
          points="32,37.2 35.8,40.8 32,44.4 28.2,40.8"
          fill={`url(#${goldGrad})`}
          stroke="#121922"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <rect x="29.4" y="43.8" width="5.2" height="9" rx="0.8" fill="#4A3222" stroke="#121922" strokeWidth="1.4" />
        <path d="M29.6 46 L34.4 47.8 M29.6 49.4 L34.4 51.2" stroke="#C89B54" strokeWidth="0.82" opacity="0.72" />
        {/* Faceted octagonal pommel */}
        <polygon
          points="30,52.8 34,52.8 36.2,55.5 34,59.2 30,59.2 27.8,55.5"
          fill={`url(#${goldGrad})`}
          stroke="#121922"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="56" r="1.15" fill="#121922" opacity="0.55" />
      </svg>
    );
  }

  const coinGrad = `tp-c-${uid}`;
  const innerGrad = `tp-i-${uid}`;
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={coinGrad} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#F5D783" />
          <stop offset="52%" stopColor="#D3A239" />
          <stop offset="100%" stopColor="#855C14" />
        </radialGradient>
        <radialGradient id={innerGrad} cx="35%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#267A56" />
          <stop offset="65%" stopColor="#165038" />
          <stop offset="100%" stopColor="#0C2E20" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="22.5" fill={`url(#${coinGrad})`} stroke="#123124" strokeWidth="2.25" />
      <circle cx="32" cy="32" r="20" fill="none" stroke="#68470F" strokeWidth="1" strokeDasharray="1.8 2" opacity="0.55" />
      <circle cx="32" cy="32" r="18" fill={`url(#${innerGrad})`} stroke="#F5E3B3" strokeWidth="1.15" strokeDasharray="2.5 2" />
      {/* Subtle radial engraving ticks inside emerald disc */}
      <path
        d="M21 21 L25 25 M43 21 L39 25 M21 43 L25 39 M43 43 L39 39"
        stroke="#0A2418"
        strokeWidth="0.7"
        opacity="0.5"
      />
      <polygon
        points="32,14 36.8,26.8 49.5,27.7 39.7,35.9 42.8,48.3 32,41.6 21.2,48.3 24.3,35.9 14.5,27.7 27.2,26.8"
        fill={`url(#${coinGrad})`}
        stroke="#0F2A1E"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Crisp bevel facet ridges from star points to center */}
      <path
        d="M32 14 L32 32 M49.5 27.7 L32 32 M42.8 48.3 L32 32 M21.2 48.3 L32 32 M14.5 27.7 L32 32"
        stroke="#6B480E"
        strokeWidth="0.65"
        opacity="0.48"
      />
      <circle cx="32" cy="32" r="3.3" fill={`url(#${innerGrad})`} stroke="#F5E3B3" strokeWidth="0.95" />
      <circle cx="31.2" cy="31.1" r="0.9" fill="#EAF7F0" opacity="0.68" />
    </svg>
  );
};

/** Subtle engraved celestial astrolabe & woven rag-paper watermark behind Tarot Minor Arcana pip cards */
const TarotMinorWatermark: React.FC<{ suit: string; isAce?: boolean }> = ({ suit, isAce = false }) => {
  const meta = TAROT_SUIT_META[suit] ?? TAROT_SUIT_META.Pentacles;

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, transparent 0px, transparent 8px, rgba(90,70,38,0.045) 8px, rgba(90,70,38,0.045) 9px), repeating-linear-gradient(45deg, transparent 0px, transparent 11px, ${meta.pipEdge} 11px, ${meta.pipEdge} 12px), repeating-linear-gradient(-45deg, transparent 0px, transparent 11px, ${meta.pipEdge} 11px, ${meta.pipEdge} 12px)`,
          opacity: isAce ? 0.95 : 0.78,
        }}
      />
      <svg
        viewBox="0 0 120 176"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        {/* Celestial astrolabe rays & orbital rings uniting Minor Arcana with Major Arcana */}
        <g transform="translate(60, 88)" fill="none" stroke={meta.ink} opacity={isAce ? 0.19 : 0.13}>
          <circle r="44" strokeWidth="0.75" strokeDasharray="2 3" />
          <circle r="36" strokeWidth="0.7" />
          <ellipse rx="24" ry="48" strokeWidth="0.6" opacity="0.78" />
          <ellipse rx="46" ry="20" strokeWidth="0.6" opacity="0.68" />
          {Array.from({ length: 12 }).map((_, idx) => {
            const a = (idx * 30 * Math.PI) / 180;
            const r1 = idx % 3 === 0 ? 12 : 24;
            const r2 = idx % 3 === 0 ? 58 : 44;
            return (
              <line
                key={idx}
                x1={Math.cos(a) * r1}
                y1={Math.sin(a) * r1}
                x2={Math.cos(a) * r2}
                y2={Math.sin(a) * r2}
                strokeWidth={idx % 3 === 0 ? '0.9' : '0.48'}
              />
            );
          })}
        </g>
        {/* Delicate corner crescent/diamond ticks */}
        <g fill="none" stroke={meta.ink} strokeWidth="0.7" opacity="0.26">
          <path d="M5 13 Q5 5 13 5 M107 5 Q115 5 115 13 M5 163 Q5 171 13 171 M107 171 Q115 171 115 163" />
        </g>
      </svg>
    </>
  );
};

const polarPt = (cx: number, cy: number, r: number, deg: number): [number, number] => {
  const rad = (deg * Math.PI) / 180;
  return [+(cx + Math.cos(rad) * r).toFixed(2), +(cy + Math.sin(rad) * r).toFixed(2)];
};

const starPoints = (cx: number, cy: number, outerR: number, innerR: number, count: number, startDeg = -90): string => {
  const pts: string[] = [];
  for (let i = 0; i < count * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const [x, y] = polarPt(cx, cy, r, startDeg + (i * 180) / count);
    pts.push(`${x},${y}`);
  }
  return pts.join(' ');
};

const regularPentagramPoints = (cx: number, cy: number, r: number, startDeg = 90): string =>
  [0, 144, 288, 432, 576]
    .map((step) => polarPt(cx, cy, r, startDeg + step).join(','))
    .join(' ');

const miniFourPointStar = (cx: number, cy: number, r: number, inner = 0.28): string => {
  const ir = r * inner;
  return `M${cx} ${cy - r} L${cx + ir} ${cy - ir} L${cx + r} ${cy} L${cx + ir} ${cy + ir} L${cx} ${cy + r} L${cx - ir} ${cy + ir} L${cx - r} ${cy} L${cx - ir} ${cy - ir} Z`;
};

/** Engraved woodcut esoteric emblem seated inside the open cathedral window of each Major Arcana plate */
const renderMajorEmblem = (idx: number) => {
  switch (idx) {
    case 0: // The Fool — traveler's staff, tied satchel, alpine ridge & radiant sun
      return (
        <>
          {/* Rising morning sun with 8 crisp short rays */}
          <circle cx="53" cy="22" r="6.2" fill="#D4A33A" fillOpacity="0.4" stroke="currentColor" strokeWidth="1.5" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const [x1, y1] = polarPt(53, 22, 8.2, deg);
            const [x2, y2] = polarPt(53, 22, deg % 90 === 0 ? 11 : 9.8, deg);
            return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />;
          })}
          {/* Dual-peak cliff & sunlit/shaded ridge facet */}
          <path d="M14 58 L32 37 L48 58 Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
          <path d="M32 37 L36.5 58 H48 Z" fill="currentColor" fillOpacity="0.24" stroke="none" />
          <path d="M36 58 L50 44 L64 58 Z" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <line x1="12" y1="58" x2="66" y2="58" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          {/* Pilgrim's staff cleanly framed in open sky left of sun & knotted cloth bindle */}
          <line x1="17.5" y1="36.5" x2="39" y2="21.5" stroke="currentColor" strokeWidth="2.05" strokeLinecap="round" />
          <circle cx="39" cy="21.5" r="1.45" fill="currentColor" />
          <path d="M23.5 32.5 C20 35.8 21.8 41.2 26.8 40.4 C30.4 39.6 30.2 33.8 23.5 32.5 Z" fill="#FAF4E6" stroke="#9A2426" strokeWidth="1.55" strokeLinejoin="round" />
          <path d="M23.5 32.5 L26.2 36.2" stroke="#9A2426" strokeWidth="1.1" strokeLinecap="round" />
          <circle cx="23.5" cy="32.5" r="1.55" fill="#D4A33A" stroke="currentColor" strokeWidth="1" />
        </>
      );
    case 1: // The Magician — symmetric lemniscate, brass-tipped wand & balanced elemental altar
      return (
        <>
          {/* Exact symmetric lemniscate infinity sign */}
          <path
            d="M40 20 C33.5 13 21.5 13 21.5 20 C21.5 27 33.5 27 40 20 C46.5 13 58.5 13 58.5 20 C58.5 27 46.5 27 40 20 Z"
            fill="#D4A33A"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          {/* Double-ended ceremonial wand with gilt collar beads */}
          <line x1="40" y1="28.5" x2="40" y2="57" stroke="currentColor" strokeWidth="2.35" strokeLinecap="round" />
          <circle cx="40" cy="28.5" r="2.2" fill="#FAF4E6" stroke="currentColor" strokeWidth="1.35" />
          <ellipse cx="40" cy="41.5" rx="3" ry="1.5" fill="#D4A33A" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.15" />
          <circle cx="40" cy="57" r="1.9" fill="currentColor" />
          {/* Balanced altar shelf & elemental symbols (Pentacle disc & Fire triangle) */}
          <line x1="16" y1="57" x2="64" y2="57" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
          <circle cx="24" cy="47.5" r="5.6" fill="#D4A33A" fillOpacity="0.34" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="24" cy="47.5" r="2.1" fill="none" stroke="currentColor" strokeWidth="1.05" />
          <polygon points="56,42 61.5,52.2 50.5,52.2" fill="#D4A33A" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="56" cy="49" r="1.2" fill="currentColor" />
          {/* Delicate top spark */}
          <path d={miniFourPointStar(40, 20, 2.7, 0.35)} fill="currentColor" />
        </>
      );
    case 2: // The High Priestess — twin temple pillars with capitals, horned crown & crescent
      return (
        <>
          {/* Threshold baseline */}
          <line x1="13" y1="60" x2="67" y2="60" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          {/* Left pillar (Boaz — shaded) */}
          <rect x="16.5" y="21" width="7.5" height="36.5" fill="currentColor" fillOpacity="0.28" stroke="currentColor" strokeWidth="1.55" />
          <path d="M14.5 21 H26 V18.2 H14.5 Z M14.5 57.5 H26 V60 H14.5 Z" fill="currentColor" fillOpacity="0.4" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          {/* Right pillar (Jachin — ivory) */}
          <rect x="56" y="21" width="7.5" height="36.5" fill="#FAF4E6" stroke="currentColor" strokeWidth="1.55" />
          <path d="M54 21 H65.5 V18.2 H54 Z M54 57.5 H65.5 V60 H54 Z" fill="#FAF4E6" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          {/* Horned lunar crown & full moon disc */}
          <path d="M30 22 A11 11 0 0 0 50 22 A9.5 7.5 0 0 1 30 22 Z" fill="#D4A33A" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
          <circle cx="40" cy="30" r="6.8" fill="#D4A33A" fillOpacity="0.42" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="40" cy="30" r="2.2" fill="#FAF4E6" stroke="currentColor" strokeWidth="0.9" />
          {/* Symmetrical lower waxing/cradling crescent */}
          <path d="M30 47.5 A10.8 10.8 0 0 0 50 47.5 A11.8 9.2 0 0 1 30 47.5 Z" fill="currentColor" fillOpacity="0.82" stroke="currentColor" strokeWidth="1.15" strokeLinejoin="round" />
          <path d={miniFourPointStar(40, 44.5, 2.8, 0.3)} fill="#D4A33A" />
        </>
      );
    case 3: // The Empress — crowned Venus mirror-and-cross with arched 3-star diadem
      return (
        <>
          {/* Symmetrical 3-star arched diadem following the upper seal */}
          <path d="M23.5 23 A19.5 19.5 0 0 1 56.5 23" fill="none" stroke="currentColor" strokeWidth="1.15" strokeDasharray="2 2.2" opacity="0.65" />
          <path d={miniFourPointStar(40, 14.5, 4.1, 0.3)} fill="#9A2426" stroke="#9A2426" strokeWidth="0.5" />
          <path d={miniFourPointStar(27, 19.5, 3.1, 0.3)} fill="#9A2426" />
          <path d={miniFourPointStar(53, 19.5, 3.1, 0.3)} fill="#9A2426" />
          {/* Double-ringed Venus mirror orb */}
          <circle cx="40" cy="34.5" r="11.5" fill="#D4A33A" fillOpacity="0.34" stroke="currentColor" strokeWidth="1.9" />
          <circle cx="40" cy="34.5" r="7.8" fill="#FAF4E6" fillOpacity="0.65" stroke="currentColor" strokeWidth="1.1" />
          <path d={miniFourPointStar(40, 34.5, 3.4, 0.32)} fill="#D4A33A" stroke="currentColor" strokeWidth="0.6" />
          {/* Flared cross stem & jeweled crossbar */}
          <line x1="40" y1="46" x2="40" y2="61.5" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" />
          <line x1="30.5" y1="53.2" x2="49.5" y2="53.2" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" />
          <circle cx="30.5" cy="53.2" r="1.5" fill="#D4A33A" stroke="currentColor" strokeWidth="1" />
          <circle cx="49.5" cy="53.2" r="1.5" fill="#D4A33A" stroke="currentColor" strokeWidth="1" />
          <circle cx="40" cy="61.5" r="1.5" fill="currentColor" />
        </>
      );
    case 4: // The Emperor — heraldic stone arch shield with crowned sovereign orb (globus cruciger)
      return (
        <>
          {/* Double-framed sovereign throne/shield arch */}
          <path d="M21 59.5 V27 L40 14.5 L59 27 V59.5 Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M24.5 56 V29 L40 18.8 L55.5 29 V56 Z" fill="none" stroke="currentColor" strokeWidth="1.05" strokeLinejoin="round" opacity="0.7" />
          <line x1="17.5" y1="59.5" x2="62.5" y2="59.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          {/* Sovereign orb & flared cross (globus cruciger) */}
          <line x1="40" y1="24.5" x2="40" y2="36.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <line x1="34.5" y1="29.5" x2="45.5" y2="29.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="40" cy="44" r="8.8" fill="#D4A33A" fillOpacity="0.38" stroke="currentColor" strokeWidth="1.8" />
          <ellipse cx="40" cy="44" rx="8.8" ry="2.8" fill="none" stroke="currentColor" strokeWidth="1.1" />
          <ellipse cx="40" cy="44" rx="3.1" ry="8.8" fill="none" stroke="currentColor" strokeWidth="0.95" opacity="0.72" />
          <circle cx="40" cy="44" r="1.4" fill="currentColor" />
        </>
      );
    case 5: // The Hierophant — ornate triple papal cross flanked by twin sanctuary keys
      return (
        <>
          {/* Stepped altar plinth */}
          <path d="M29 61 L32 57.5 H48 L51 61 Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round" />
          {/* Central shaft & top finial */}
          <circle cx="40" cy="14" r="2.2" fill="#D4A33A" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.3" />
          <line x1="40" y1="16.2" x2="40" y2="57.5" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" />
          {/* Graduated triple crossbars with rounded cap buds */}
          {[
            { y: 22.5, half: 6.5 },
            { y: 30.5, half: 10.5 },
            { y: 38.5, half: 14.5 },
          ].map(({ y, half }) => (
            <g key={y}>
              <line x1={40 - half} y1={y} x2={40 + half} y2={y} stroke="currentColor" strokeWidth="1.95" strokeLinecap="round" />
              <circle cx={40 - half} cy={y} r="1.45" fill="#D4A33A" stroke="currentColor" strokeWidth="0.95" />
              <circle cx={40 + half} cy={y} r="1.45" fill="#D4A33A" stroke="currentColor" strokeWidth="0.95" />
            </g>
          ))}
          {/* Symmetrical sanctuary keys at left & right of lower shaft */}
          <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="25.5" cy="52" r="4.2" fill="#D4A33A" fillOpacity="0.34" />
            <circle cx="25.5" cy="52" r="1.5" fill="#FAF4E6" />
            <path d="M25.5 47.8 V42.5 H28.8 M25.5 44.8 H28" fill="none" />
            <circle cx="54.5" cy="52" r="4.2" fill="#D4A33A" fillOpacity="0.34" />
            <circle cx="54.5" cy="52" r="1.5" fill="#FAF4E6" />
            <path d="M54.5 47.8 V42.5 H51.2 M54.5 44.8 H52" fill="none" />
          </g>
        </>
      );
    case 6: // The Lovers — radiant sun above interlocking vesica union rings & star core
      return (
        <>
          {/* Symmetrical upper sun disc with tapered radiating beams */}
          <circle cx="40" cy="23" r="8.2" fill="#D4A33A" fillOpacity="0.44" stroke="currentColor" strokeWidth="1.65" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, i) => {
            const [x1, y1] = polarPt(40, 23, 10.2, deg);
            const [x2, y2] = polarPt(40, 23, i % 2 === 0 ? 13.8 : 12.2, deg);
            return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth={i % 2 === 0 ? '1.3' : '0.95'} strokeLinecap="round" />;
          })}
          {/* Gentle union arch below sun */}
          <path d="M20 58 A21 21 0 0 1 60 58" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2.2 2.2" opacity="0.65" />
          {/* Interlocking dual rings forming a glowing vesica piscis */}
          <circle cx="32.5" cy="48.5" r="10.2" fill="#9A2426" fillOpacity="0.18" stroke="#9A2426" strokeWidth="1.75" />
          <circle cx="47.5" cy="48.5" r="10.2" fill="#1C3563" fillOpacity="0.18" stroke="#1C3563" strokeWidth="1.75" />
          <path d={miniFourPointStar(40, 48.5, 4.4, 0.34)} fill="#D4A33A" stroke="currentColor" strokeWidth="0.9" />
          <line x1="16" y1="60.5" x2="64" y2="60.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.72" />
        </>
      );
    case 7: // The Chariot — pillared royal canopy over exact 8-spoke solar wheel
      return (
        <>
          {/* Starry canopy bar with turned side finials */}
          <line x1="17" y1="22.5" x2="63" y2="22.5" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" />
          <line x1="21" y1="22.5" x2="21" y2="30" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="59" y1="22.5" x2="59" y2="30" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="21" cy="17.5" r="2" fill="#D4A33A" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="59" cy="17.5" r="2" fill="#D4A33A" stroke="currentColor" strokeWidth="1.2" />
          <path d={miniFourPointStar(40, 16, 4.2, 0.3)} fill="#D4A33A" stroke="currentColor" strokeWidth="0.85" />
          {/* Exact 8-spoke royal chariot wheel */}
          <circle cx="40" cy="44.5" r="15.8" fill="#D4A33A" fillOpacity="0.2" stroke="currentColor" strokeWidth="2.05" />
          <circle cx="40" cy="44.5" r="12.5" fill="none" stroke="currentColor" strokeWidth="1.15" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const [x1, y1] = polarPt(40, 44.5, 3.6, deg);
            const [x2, y2] = polarPt(40, 44.5, 12.5, deg);
            return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth={deg % 90 === 0 ? '1.6' : '1.15'} />;
          })}
          <circle cx="40" cy="44.5" r="3.6" fill="#FAF4E6" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="40" cy="44.5" r="1.4" fill="currentColor" />
          <line x1="15" y1="61" x2="65" y2="61" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" opacity="0.72" />
        </>
      );
    case 8: // Strength — exact lemniscate crown above radiant solar shield medallion
      return (
        <>
          {/* Exact symmetric lemniscate infinity loop */}
          <path
            d="M40 19 C34 13 23.5 13 23.5 19 C23.5 25 34 25 40 19 C46 13 56.5 13 56.5 19 C56.5 25 46 25 40 19 Z"
            fill="#D4A33A"
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          {/* Radiant 12-notch solar courage medallion */}
          {Array.from({ length: 12 }).map((_, i) => {
            const deg = i * 30;
            const [x1, y1] = polarPt(40, 44, 13.5, deg);
            const [x2, y2] = polarPt(40, 44, i % 3 === 0 ? 17.8 : 16, deg);
            return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth={i % 3 === 0 ? '1.45' : '1'} strokeLinecap="round" />;
          })}
          <circle cx="40" cy="44" r="13.5" fill="#D4A33A" fillOpacity="0.34" stroke="currentColor" strokeWidth="1.85" />
          <circle cx="40" cy="44" r="10" fill="#FAF4E6" fillOpacity="0.58" stroke="currentColor" strokeWidth="1" />
          <polygon points="40,35.5 47.2,44 40,52.5 32.8,44" fill="#9A2426" fillOpacity="0.2" stroke="#9A2426" strokeWidth="1.55" strokeLinejoin="round" />
          <circle cx="40" cy="44" r="2.2" fill="#9A2426" />
        </>
      );
    case 9: // The Hermit — exact equilateral hexagram star over alpine peak
      return (
        <>
          <polygon points="40,12 49.53,28.5 30.47,28.5" fill="#D4A33A" opacity="0.3" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
          <polygon points="40,34 49.53,17.5 30.47,17.5" fill="#D4A33A" opacity="0.3" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
          <circle cx="40" cy="23" r="1.7" fill="currentColor" />
          <path d="M16 58 L40 38 L64 58 Z" fill="currentColor" opacity="0.2" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
        </>
      );
    case 10: // Wheel of Fortune — exact trig-computed Rota Fortunae with cardinal finials
      return (
        <>
          {/* Four exact cardinal wheel finials */}
          {[0, 90, 180, 270].map((deg) => {
            const [x1, y1] = polarPt(40, 40, 21.8, deg);
            const [x2, y2] = polarPt(40, 40, 26.2, deg);
            return (
              <g key={deg}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" />
                <circle cx={x2} cy={y2} r="1.65" fill="#D4A33A" stroke="currentColor" strokeWidth="1" />
              </g>
            );
          })}
          {/* Outer rim, milled track, middle ring & exact 8 spokes */}
          <circle cx="40" cy="40" r="21.5" fill="#D4A33A" fillOpacity="0.18" stroke="currentColor" strokeWidth="2" />
          <circle cx="40" cy="40" r="18.2" fill="none" stroke="currentColor" strokeWidth="1.15" />
          <circle cx="40" cy="40" r="11.5" fill="#FAF4E6" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.25" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const [x1, y1] = polarPt(40, 40, 4.2, deg);
            const [x2, y2] = polarPt(40, 40, 18.2, deg);
            return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth={deg % 90 === 0 ? '1.65' : '1.15'} />;
          })}
          <circle cx="40" cy="40" r="4.2" fill="#D4A33A" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.55" />
          <circle cx="40" cy="40" r="1.45" fill="currentColor" />
        </>
      );
    case 11: // Justice — symmetrical brass balance scales
      return (
        <>
          {/* Central pillar & stepped pedestal base */}
          <line x1="40" y1="18.3" x2="40" y2="54.2" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" />
          <ellipse cx="40" cy="40.5" rx="3" ry="1.7" fill="#D4A33A" fillOpacity="0.42" stroke="currentColor" strokeWidth="1.25" />
          <path d="M34.5 57.5 L36.5 54 H43.5 L45.5 57.5 Z" fill="#D4A33A" fillOpacity="0.34" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" />
          <path d="M27.5 61.5 L30.5 57.5 H49.5 L52.5 61.5 Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Top suspension ring finial */}
          <circle cx="40" cy="15.5" r="2.8" fill="#D4A33A" fillOpacity="0.32" stroke="currentColor" strokeWidth="1.5" />
          {/* Symmetrical curved balance beam & fulcrum pivot */}
          <path d="M19 27.5 Q29.5 21.5 40 26.5 Q50.5 21.5 61 27.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="40" cy="26.2" r="3.2" fill="#FAF4E6" stroke="currentColor" strokeWidth="1.65" />
          <circle cx="40" cy="26.2" r="1.2" fill="currentColor" />
          {/* Left & right suspension eyelets */}
          <circle cx="19" cy="27.5" r="1.85" fill="#FAF4E6" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="61" cy="27.5" r="1.85" fill="#FAF4E6" stroke="currentColor" strokeWidth="1.4" />
          {/* Left suspension cords & hammered weighing pan */}
          <line x1="19" y1="29.35" x2="11.2" y2="44.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="19" y1="29.35" x2="26.8" y2="44.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="19" y1="29.35" x2="19" y2="44.5" stroke="currentColor" strokeWidth="0.85" opacity="0.45" />
          <path d="M10.5 44.5 H27.5 C26.6 50.4 11.4 50.4 10.5 44.5 Z" fill="#D4A33A" fillOpacity="0.44" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Right suspension cords & hammered weighing pan */}
          <line x1="61" y1="29.35" x2="53.2" y2="44.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="61" y1="29.35" x2="68.8" y2="44.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="61" y1="29.35" x2="61" y2="44.5" stroke="currentColor" strokeWidth="0.85" opacity="0.45" />
          <path d="M52.5 44.5 H69.5 C68.6 50.4 53.4 50.4 52.5 44.5 Z" fill="#D4A33A" fillOpacity="0.44" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        </>
      );
    case 12: // The Hanged Man — mortised gibbet T-beam & suspended luminous halo pendulum
      return (
        <>
          {/* Crossbeam with bevel caps & diagonal mortise struts */}
          <line x1="16" y1="19" x2="64" y2="19" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="16" cy="19" r="1.7" fill="#D4A33A" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="64" cy="19" r="1.7" fill="#D4A33A" stroke="currentColor" strokeWidth="1.2" />
          <line x1="31" y1="19" x2="40" y2="28" stroke="currentColor" strokeWidth="1.25" opacity="0.72" />
          <line x1="49" y1="19" x2="40" y2="28" stroke="currentColor" strokeWidth="1.25" opacity="0.72" />
          {/* Vertical cord & knot collar */}
          <line x1="40" y1="19" x2="40" y2="40.5" stroke="currentColor" strokeWidth="1.8" />
          <ellipse cx="40" cy="39.5" rx="3" ry="1.5" fill="#D4A33A" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.15" />
          {/* Inverted radiant halo medallion */}
          <circle cx="40" cy="51.5" r="11.2" fill="#D4A33A" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.45" strokeDasharray="2.4 2" />
          <circle cx="40" cy="51.5" r="7.8" fill="#FAF4E6" fillOpacity="0.65" stroke="currentColor" strokeWidth="1.45" />
          <path d={miniFourPointStar(40, 51.5, 5.2, 0.3)} fill="currentColor" />
        </>
      );
    case 13: // Death — pale mystic rose suspended above horizon & dawning sun
      return (
        <>
          {/* Exact 6-petal engraved mystic rose */}
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const [cx, cy] = polarPt(40, 28, 6.2, deg);
            return <circle key={deg} cx={cx} cy={cy} r="5.2" fill="#FAF4E6" stroke="currentColor" strokeWidth="1.35" />;
          })}
          <circle cx="40" cy="28" r="4.8" fill="#9A2426" fillOpacity="0.24" stroke="currentColor" strokeWidth="1.45" />
          <circle cx="40" cy="28" r="1.9" fill="currentColor" />
          {/* Dawning sun rising behind crisp horizon line */}
          {[180, 210, 240, 270, 300, 330, 0].map((deg) => {
            const [x1, y1] = polarPt(40, 55, 11.2, deg);
            const [x2, y2] = polarPt(40, 55, deg % 90 === 0 ? 15.6 : 13.8, deg);
            return deg === 180 || deg === 0 ? null : (
              <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            );
          })}
          <path d="M29.5 55 A10.5 10.5 0 0 1 50.5 55 Z" fill="#D4A33A" fillOpacity="0.44" stroke="currentColor" strokeWidth="1.65" />
          <line x1="13" y1="55" x2="67" y2="55" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
          <line x1="21" y1="59.5" x2="59" y2="59.5" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" opacity="0.65" />
        </>
      );
    case 14: // Temperance — tilted alchemical chalices pouring a luminous water ribbon
      return (
        <>
          {/* Crown alchemical fire triangle & inner dot */}
          <polygon points="41,12.5 47.5,23.5 34.5,23.5" fill="#D4A33A" fillOpacity="0.34" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="41" cy="19.8" r="1.35" fill="currentColor" />
          {/* Flowing water ribbon arcing directly from upper pouring lip into receiving chalice */}
          <path d="M28.5 33.6 C41.5 32 54.4 34 55 46.2" fill="none" stroke="#1C3563" strokeWidth="2.6" strokeLinecap="round" opacity="0.88" />
          <path d="M28.5 33.6 C41.5 32 54.4 34 55 46.2" fill="none" stroke="#FAF4E6" strokeWidth="0.9" strokeLinecap="round" opacity="0.72" />
          {/* Upper-left goblet tilted clockwise to pour down-right */}
          <g transform="translate(24.5 27) rotate(102)">
            <path d="M-5.8 -5.5 H5.8 C5.8 1.2 2.9 3.6 0 4.1 C-2.9 3.6 -5.8 1.2 -5.8 -5.5 Z" fill="#D4A33A" fillOpacity="0.4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <line x1="0" y1="4.1" x2="0" y2="9.5" stroke="currentColor" strokeWidth="1.6" />
            <line x1="-4.2" y1="9.5" x2="4.2" y2="9.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </g>
          {/* Lower-right upright receiving goblet */}
          <g transform="translate(55 51)">
            <path d="M-6.6 -6.2 H6.6 C6.6 1 3.2 3.3 0 3.8 C-3.2 3.3 -6.6 1 -6.6 -6.2 Z" fill="#D4A33A" fillOpacity="0.4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <line x1="0" y1="3.8" x2="0" y2="9" stroke="currentColor" strokeWidth="1.6" />
            <line x1="-4.8" y1="9" x2="4.8" y2="9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        </>
      );
    case 15: // The Devil — mathematically exact inverted regular pentagram inside double seal
      return (
        <>
          <circle cx="40" cy="40" r="22.8" fill="currentColor" fillOpacity="0.06" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="40" cy="40" r="20.1" fill="none" stroke="currentColor" strokeWidth="0.95" opacity="0.72" />
          {/* Exact inverted pentagram (vertices at 90°, 234°, 18°, 162°, 306°) */}
          <polygon
            points={regularPentagramPoints(40, 40, 20.1, 90)}
            fill="#9A2426"
            fillOpacity="0.14"
            stroke="#9A2426"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {[90, 162, 234, 306, 18].map((deg) => {
            const [vx, vy] = polarPt(40, 40, 20.1, deg);
            return <circle key={deg} cx={vx} cy={vy} r="1.5" fill="#9A2426" />;
          })}
          <circle cx="40" cy="40" r="2.2" fill="#9A2426" fillOpacity="0.6" stroke="currentColor" strokeWidth="0.9" />
        </>
      );
    case 16: // The Tower — coursed crenellated keep, tipped crown & tapered lightning bolt
      return (
        <>
          {/* Rocky plinth base */}
          <path d="M18 61 L23 56.5 H57 L62 61 Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
          {/* Tower body & subtle masonry courses */}
          <rect x="29.5" y="29" width="21" height="27.5" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.75" />
          <line x1="29.5" y1="36.5" x2="50.5" y2="36.5" stroke="currentColor" strokeWidth="0.85" opacity="0.45" />
          <line x1="29.5" y1="46.5" x2="50.5" y2="46.5" stroke="currentColor" strokeWidth="0.85" opacity="0.45" />
          {/* Narrow gothic lancet window */}
          <path d="M37 47 V39.5 A3 3 0 0 1 43 39.5 V47 Z" fill="#FAF4E6" stroke="currentColor" strokeWidth="1.3" />
          {/* Machicolated battlement parapet */}
          <path d="M26.5 29 V23.5 H31.5 V26.2 H37.2 V23.5 H42.8 V26.2 H48.5 V23.5 H53.5 V29 Z" fill="currentColor" fillOpacity="0.24" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
          {/* Tipped gilt crown displaced upper-left */}
          <g transform="translate(27 17.5) rotate(-22)">
            <path d="M-7 3 L-8 -3 L-3 0 L0 -5 L3 0 L8 -3 L7 3 Z" fill="#D4A33A" fillOpacity="0.5" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          </g>
          {/* Tapered crimson lightning bolt */}
          <polygon
            points="61.5,11 47.5,24.5 53.5,25.5 41.5,41 48.8,29.2 43.2,28.2"
            fill="#A62024"
            stroke="#591113"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
        </>
      );
    case 17: // The Star — faceted 8-point Great Star surrounded by 7 constellation stars
      return (
        <>
          {/* Seven balanced satellite constellation stars */}
          {[
            [21, 22, 3.3],
            [59, 22, 3.3],
            [17, 40, 2.7],
            [63, 40, 2.7],
            [22, 57.5, 3.1],
            [58, 57.5, 3.1],
            [40, 14.5, 3.5],
          ].map(([x, y, r], i) => (
            <path key={i} d={miniFourPointStar(x, y, r, 0.3)} fill="#D4A33A" stroke="currentColor" strokeWidth="0.7" />
          ))}
          {/* Exact 8-pointed Great Star with faceted gilt depth */}
          <polygon
            points={starPoints(40, 41, 18.5, 6.6, 8, -90)}
            fill="#D4A33A"
            fillOpacity="0.34"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <polygon
            points={starPoints(40, 41, 11.2, 4.1, 4, -45)}
            fill="#FAF4E6"
            fillOpacity="0.6"
            stroke="currentColor"
            strokeWidth="0.95"
            strokeLinejoin="round"
          />
          <circle cx="40" cy="41" r="2.2" fill="currentColor" />
        </>
      );
    case 18: // The Moon — twin watchtowers, arched bridge & glowing crescent over water
      return (
        <>
          {/* Balanced crescent moon cradling evening star */}
          <path d="M47 16.5 A13.2 13.2 0 1 0 47 38.5 A10.2 10.2 0 1 1 47 16.5 Z" fill="#D4A33A" fillOpacity="0.42" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
          <path d={miniFourPointStar(48.5, 27.5, 3.2, 0.3)} fill="currentColor" />
          {/* Twin battlemented watchtowers */}
          <g fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
            <path d="M16.5 60 V44 H19 V46.2 H21.5 V44 H24 V46.2 H26.5 V44 H29 V60 Z" />
            <path d="M51 60 V44 H53.5 V46.2 H56 V44 H58.5 V46.2 H61 V44 H63.5 V60 Z" />
          </g>
          <rect x="21.4" y="50" width="2.7" height="4.5" rx="1.2" fill="#FAF4E6" stroke="currentColor" strokeWidth="0.9" />
          <rect x="55.9" y="50" width="2.7" height="4.5" rx="1.2" fill="#FAF4E6" stroke="currentColor" strokeWidth="0.9" />
          {/* Symmetrical arched stone bridge & tranquil water ripples */}
          <path d="M29 60 A11 11 0 0 1 51 60" fill="none" stroke="currentColor" strokeWidth="1.55" />
          <line x1="13" y1="60" x2="67" y2="60" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M22 63.5 H33 M47 63.5 H58" stroke="currentColor" strokeWidth="1.05" strokeLinecap="round" opacity="0.6" />
        </>
      );
    case 19: // The Sun — woodcut heraldic disc with 16 alternating tapered & needle rays
      return (
        <>
          {/* 8 alternating tapered triangular solar rays */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const [bx1, by1] = polarPt(40, 40, 13.8, deg - 7.5);
            const [bx2, by2] = polarPt(40, 40, 13.8, deg + 7.5);
            const [tx, ty] = polarPt(40, 40, 26.8, deg);
            return <polygon key={`t-${deg}`} points={`${bx1},${by1} ${tx},${ty} ${bx2},${by2}`} fill="#D4A33A" fillOpacity="0.4" stroke="currentColor" strokeWidth="1.15" strokeLinejoin="round" />;
          })}
          {/* 8 alternating crisp needle rays */}
          {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map((deg) => {
            const [x1, y1] = polarPt(40, 40, 14.4, deg);
            const [x2, y2] = polarPt(40, 40, 23.2, deg);
            return <line key={`n-${deg}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />;
          })}
          {/* Double-ringed heraldic sun core */}
          <circle cx="40" cy="40" r="12.2" fill="#D4A33A" fillOpacity="0.46" stroke="currentColor" strokeWidth="1.85" />
          <circle cx="40" cy="40" r="9.2" fill="#FAF4E6" fillOpacity="0.42" stroke="currentColor" strokeWidth="0.95" strokeDasharray="2 2" />
          <circle cx="40" cy="40" r="3.4" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.1" />
        </>
      );
    case 20: // Judgement — banded heraldic trumpet, sunburst & resonant wave arcs
      return (
        <>
          {/* Upper halo sunburst rays */}
          {[200, 235, 270, 305, 340].map((deg) => {
            const [x1, y1] = polarPt(40, 15.5, 3.8, deg);
            const [x2, y2] = polarPt(40, 15.5, deg === 270 ? 7.8 : 6.4, deg);
            return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.82" />;
          })}
          {/* Tapered banded heraldic trumpet */}
          <circle cx="40" cy="14.5" r="2.2" fill="#D4A33A" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.25" />
          <path d="M38.2 16.7 L41.8 16.7 L44.2 31 C45.2 35.5 47.6 38.5 50 40.5 H30 C32.4 38.5 34.8 35.5 35.8 31 Z" fill="#D4A33A" fillOpacity="0.38" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <line x1="36.2" y1="26.5" x2="43.8" y2="26.5" stroke="currentColor" strokeWidth="1.35" />
          <line x1="34.2" y1="34.5" x2="45.8" y2="34.5" stroke="currentColor" strokeWidth="1.25" />
          {/* Symmetric resonant trumpet wave arcs */}
          <path d="M24 46.5 Q32 41.5 40 46.5 Q48 51.5 56 46.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M18 54 Q29 48.5 40 54 Q51 59.5 62 54" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.72" />
          <path d="M28 61 Q34 57.5 40 61 Q46 64.5 52 61" fill="none" stroke="currentColor" strokeWidth="1.05" strokeLinecap="round" opacity="0.52" />
        </>
      );
    case 21: // The World — crowned laurel wreath mandorla, central star globe & 4 corner signs
    default:
      return (
        <>
          {/* Four exact symmetric corner diamonds (fixed zodiacal signs) */}
          {[
            [16.5, 16.5],
            [63.5, 16.5],
            [16.5, 63.5],
            [63.5, 63.5],
          ].map(([x, y], i) => (
            <path key={i} d={miniFourPointStar(x, y, 3.6, 0.34)} fill="#D4A33A" stroke="currentColor" strokeWidth="0.75" />
          ))}
          {/* Laurel mandorla wreath rings */}
          <ellipse cx="40" cy="40" rx="16.8" ry="23" fill="none" stroke="currentColor" strokeWidth="1.75" strokeDasharray="3.2 2" />
          <ellipse cx="40" cy="40" rx="12.6" ry="18.6" fill="#D4A33A" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.3" />
          {/* Top heraldic clasp & bottom crossed ribbon bow */}
          <circle cx="40" cy="17" r="2.2" fill="#D4A33A" stroke="currentColor" strokeWidth="1.2" />
          <path d="M35 61.5 L40 64.2 L45 61.5 L40 59.2 Z" fill="#D4A33A" fillOpacity="0.45" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
          {/* Balanced inner harmonic axis star */}
          <ellipse cx="40" cy="40" rx="12.6" ry="4.5" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.6" />
          <line x1="40" y1="22.5" x2="40" y2="57.5" stroke="currentColor" strokeWidth="0.9" opacity="0.55" />
          <path d={miniFourPointStar(40, 40, 6.2, 0.28)} fill="#D4A33A" stroke="currentColor" strokeWidth="0.95" />
        </>
      );
  }
};

/** Minimal single-stroke sacred geometry wireframes for Minor Arcana suit foil overlays */
const renderSuitWireframe = (suit: string) => {
  switch (suit) {
    case 'Wands':
      return (
        <>
          <line x1="40" y1="11" x2="40" y2="69" stroke="currentColor" />
          <circle cx="40" cy="14" r="3.4" stroke="currentColor" />
          <path d="M40 28 C33 25 29 20 30 14 C34 17 38 22 40 28 Z" stroke="currentColor" />
          <path d="M40 36 C47 33 52 28 51 21 C46 24 42 29 40 36 Z" stroke="currentColor" />
          <path d="M40 49 C33 46 28 41 29 34 C34 37 38 42 40 49 Z" stroke="currentColor" />
          <circle cx="40" cy="40" r="24" stroke="currentColor" strokeDasharray="2 3" />
          <line x1="25" y1="69" x2="55" y2="69" stroke="currentColor" />
        </>
      );
    case 'Cups':
      return (
        <>
          <path d="M22 22 H58 C57 40 49 48 40 49 C31 48 23 40 22 22 Z" stroke="currentColor" />
          <line x1="25" y1="30" x2="55" y2="30" stroke="currentColor" strokeDasharray="2 2.5" />
          <line x1="40" y1="49" x2="40" y2="64" stroke="currentColor" />
          <ellipse cx="40" cy="56" rx="4.5" ry="2.2" stroke="currentColor" />
          <path d="M26 67 L32 64 H48 L54 67 Z" stroke="currentColor" />
          <circle cx="40" cy="16" r="3.6" stroke="currentColor" />
          <path d="M28 19 Q40 10 52 19" stroke="currentColor" />
        </>
      );
    case 'Swords':
      return (
        <>
          <path d="M40 9 L45 19 L43.5 52 H36.5 L35 19 Z" stroke="currentColor" />
          <line x1="40" y1="12" x2="40" y2="52" stroke="currentColor" />
          <path d="M22 52 Q31 49 40 53 Q49 49 58 52" stroke="currentColor" />
          <circle cx="22" cy="52" r="2.2" stroke="currentColor" />
          <circle cx="58" cy="52" r="2.2" stroke="currentColor" />
          <line x1="40" y1="53" x2="40" y2="65" stroke="currentColor" />
          <circle cx="40" cy="67.5" r="2.8" stroke="currentColor" />
          <circle cx="40" cy="34" r="21" stroke="currentColor" strokeDasharray="2 3.2" />
        </>
      );
    case 'Pentacles':
    default:
      return (
        <>
          <circle cx="40" cy="40" r="26" stroke="currentColor" />
          <circle cx="40" cy="40" r="22.5" stroke="currentColor" strokeDasharray="2 2.6" />
          <polygon points={regularPentagramPoints(40, 40, 22.5, -90)} stroke="currentColor" />
          <circle cx="40" cy="40" r="5" stroke="currentColor" />
        </>
      );
  }
};

/**
 * Full-bleed stamped-in antique gold hairline overlay.
 * Layers a blind-deboss multiply groove, a luminance-reactive overlay gold foil pass
 * (so the linework appears to weave naturally in and out of dark crosshatching & parchment),
 * and a whisper-fine screen specular sheen along the upper lip.
 */
const TarotFoilHairlineOverlay: React.FC<{
  children: React.ReactNode;
  scale?: number;
  reversed?: boolean;
}> = ({ children, scale = 1.3, reversed = false }) => {
  const uid = useId().replace(/:/g, '');
  const goldGradId = `rr-foil-gold-${uid}`;
  const sheenGradId = `rr-foil-sheen-${uid}`;
  const groupTransform = `translate(40 40) ${reversed ? 'rotate(180) ' : ''}scale(${scale}) translate(-40 -40)`;

  return (
    <>
      {/* Pass 1: Blind-deboss pressed-in shadow groove (always cast downward from overhead parlor light) */}
      <svg
        viewBox="0 0 80 80"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        className="rr-foil-wireframe-deboss pointer-events-none absolute inset-0 z-[8] h-full w-full translate-x-[0.55px] translate-y-[0.75px] opacity-[0.22] mix-blend-multiply"
      >
        <g transform={groupTransform}>{children}</g>
      </svg>

      {/* Pass 2: Luminance-reactive stamped gold foil weaving through engraving & vellum */}
      <svg
        viewBox="0 0 80 80"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        className="rr-foil-wireframe-gold pointer-events-none absolute inset-0 z-[8] h-full w-full opacity-[0.76] mix-blend-overlay"
        style={{ '--foil-stroke': `url(#${goldGradId})` } as React.CSSProperties}
      >
        <defs>
          <linearGradient id={goldGradId} gradientUnits="userSpaceOnUse" x1="8" y1="6" x2="72" y2="74">
            <stop offset="0%" stopColor="#FFF2C6" />
            <stop offset="28%" stopColor="#C89B54" />
            <stop offset="52%" stopColor="#FFF6D8" />
            <stop offset="78%" stopColor="#B8873B" />
            <stop offset="100%" stopColor="#F8E2A4" />
          </linearGradient>
        </defs>
        <g transform={groupTransform}>{children}</g>
      </svg>

      {/* Pass 3: Whisper-light top specular glint catching dark ink & crosshatching */}
      <svg
        viewBox="0 0 80 80"
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        className="rr-foil-wireframe-sheen pointer-events-none absolute inset-0 z-[8] h-full w-full -translate-x-[0.25px] -translate-y-[0.25px] opacity-[0.28] mix-blend-screen"
        style={{ '--foil-stroke': `url(#${sheenGradId})` } as React.CSSProperties}
      >
        <defs>
          <linearGradient id={sheenGradId} gradientUnits="userSpaceOnUse" x1="6" y1="10" x2="74" y2="70">
            <stop offset="0%" stopColor="#F7DC94" stopOpacity="0.1" />
            <stop offset="32%" stopColor="#FFF6D6" stopOpacity="0.95" />
            <stop offset="54%" stopColor="#E6C070" stopOpacity="0.22" />
            <stop offset="78%" stopColor="#FFF8DF" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#D4A64A" stopOpacity="0.15" />
          </linearGradient>
        </defs>
        <g transform={groupTransform}>{children}</g>
      </svg>
    </>
  );
};

/**
 * Cohesive antique woodcut Tarot illustration panel matching the deck's engraved court style.
 * Major Arcana sit inside bespoke solar/lunar gothic woodcut plates; Minor Courts use the
 * engraved medieval royal plate tinted by suit; Minor Pips arrange hand-engraved suit emblems.
 */
export const TarotIllustration: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const [imgError, setImgError] = useState(false);
  const imageHints = useImageRenderHints();
  const faceHidden = useCardFaceHidden();
  const offline = useOfflineParlor();
  const isReversed = Boolean(card.reversed);
  const inverted = isReversed ? 'rotate-180' : '';
  const offlineBlocked =
    !offline.isOnline &&
    (imgError || (offline.prefs.optedIn && !offline.isDeckSavedOffline(card.deckType)));

  if (offlineBlocked) {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-[5px] border border-[#9E7835]/55">
        <OfflineFallbackPlate compact={!card.isMajorArcana} />
      </div>
    );
  }

  if (!card.isMajorArcana) {
    const suitMeta = TAROT_SUIT_META[card.suit] ?? TAROT_SUIT_META.Pentacles;
    const isCourt = card.numericValue >= 11;

    if (isCourt) {
      const courtArt =
        TAROT_COURT_PORTRAITS[card.suit]?.[card.numericValue] ??
        TAROT_COURT_PORTRAITS.Wands[card.numericValue] ??
        TAROT_COURT_PORTRAITS.Wands[14];

      return (
        <CourtPortraitFrame
          borderColor="rgba(158, 120, 53, 0.62)"
          washColor={suitMeta.wash}
          accentInk={suitMeta.ink}
          goldRuleColor="rgba(176, 135, 61, 0.62)"
          vignetteColor={suitMeta.wash}
          hasBakedFrame={Boolean(courtArt.hasBakedFrame)}
          reversed={isReversed}
          overlay={
            !imgError ? (
              <TarotFoilHairlineOverlay scale={1.18} reversed={isReversed}>
                {renderSuitWireframe(card.suit)}
              </TarotFoilHairlineOverlay>
            ) : null
          }
          seal={
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-[5px] top-[5px] z-20 flex h-6 w-6 items-center justify-center rounded-full border border-[#B0873D]/72 bg-[#F6EFE0]/95 shadow-xs"
            >
              <TarotSuitEmblem suit={card.suit} className="h-4 w-4" />
            </div>
          }
        >
          {!imgError ? (
            <CardPlateImage
              src={courtArt.src}
              alt={faceHidden ? '' : card.name}
              aria-hidden={faceHidden || undefined}
              loading={imageHints.loading}
              decoding={imageHints.decoding}
              fetchPriority={imageHints.fetchPriority}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              style={RECT_EDGE_FEATHER_STYLE}
              className={`h-full w-full ${courtArt.fitClass} mix-blend-multiply select-none pointer-events-none`}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <TarotSuitEmblem suit={card.suit} className="h-14 w-14" />
            </div>
          )}
        </CourtPortraitFrame>
      );
    }

    // Minor Arcana Aces (Wands, Cups, Swords, Pentacles): bespoke esoteric woodblock plates
    if (card.numericValue === 1 && !imgError) {
      const aceArt = TAROT_ACE_PLATES[card.suit];
      if (aceArt) {
        return (
          <div
            className="relative h-full w-full overflow-hidden rounded-[5px] border border-[#9E7835]/55 bg-[#F6EFE0]"
            style={{
              backgroundImage: `radial-gradient(ellipse at 50% 50%, rgba(255,252,244,0) 45%, ${suitMeta.pipEdge} 100%)`,
            }}
          >
            <div
              className={`relative isolate flex h-full w-full items-center justify-center bg-[#F6EFE0] transition-transform ${inverted}`}
            >
              <TarotMinorWatermark suit={card.suit} isAce />
              <CardPlateImage
                src={aceArt.src}
                alt={faceHidden ? '' : card.name}
                aria-hidden={faceHidden || undefined}
                loading={imageHints.loading}
                decoding={imageHints.decoding}
                fetchPriority={imageHints.fetchPriority}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                style={aceArt.featherStyle}
                className={`${aceArt.className} relative z-[2] mix-blend-multiply select-none pointer-events-none`}
              />
            </div>
            <TarotFoilHairlineOverlay scale={1.24} reversed={isReversed}>
              {renderSuitWireframe(card.suit)}
            </TarotFoilHairlineOverlay>
            <div className="pointer-events-none absolute inset-[3px] z-20 rounded-[3px] border border-[#B88D42]/45" />
          </div>
        );
      }
    }

    // Minor Arcana Pip cards (2–10, plus Ace fallback): balanced multi-pip woodcut layouts on continuous warm rag paper
    const layout = TAROT_PIP_LAYOUTS[card.numericValue] ?? TAROT_PIP_LAYOUTS[1];
    const pipClass =
      card.numericValue === 1
        ? 'h-[72px] w-[72px] sm:h-[82px] sm:w-[82px]'
        : card.numericValue <= 3
        ? 'h-11 w-11 sm:h-12 sm:w-12'
        : card.numericValue <= 6
        ? 'h-8 w-8 sm:h-9 sm:w-9'
        : 'h-[26px] w-[26px] sm:h-[30px] sm:w-[30px]';

    return (
      <div
        className="relative h-full w-full overflow-hidden rounded-[5px] border border-[#9E7835]/48"
        style={{
          backgroundImage: `radial-gradient(ellipse at 50% 50%, rgba(255,252,244,0) 45%, ${suitMeta.pipEdge} 100%)`,
        }}
      >
        <div className={`relative h-full w-full transition-transform ${inverted}`}>
          <TarotMinorWatermark suit={card.suit} isAce={card.numericValue === 1} />
          {card.numericValue === 1 && (
            <svg
              viewBox="0 0 104 124"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <circle cx="52" cy="62" r="44" fill="none" stroke="#9F7832" strokeWidth="0.7" strokeDasharray="1.8 2.6" opacity="0.68" />
              <circle cx="52" cy="62" r="39" fill="none" stroke="#9F7832" strokeWidth="1.1" strokeDasharray="3 2.5" opacity="0.78" />
              <circle cx="52" cy="62" r="32" fill="none" stroke="#9F7832" strokeWidth="0.9" opacity="0.68" />
              {Array.from({ length: 12 }).map((_, i) => {
                const a = (i * 30 * Math.PI) / 180;
                const inner = i % 3 === 0 ? 40 : 42;
                const outer = i % 3 === 0 ? 49 : 46;
                return (
                  <line
                    key={i}
                    x1={52 + Math.cos(a) * inner}
                    y1={62 + Math.sin(a) * inner}
                    x2={52 + Math.cos(a) * outer}
                    y2={62 + Math.sin(a) * outer}
                    stroke="#9F7832"
                    strokeWidth={i % 3 === 0 ? '1.25' : '0.8'}
                    strokeLinecap="round"
                    opacity="0.75"
                  />
                );
              })}
            </svg>
          )}
          <div className="relative h-full w-full">
            {layout.map(([x, y, inv], idx) => (
              <div
                key={idx}
                className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                  card.numericValue === 1 ? 'drop-shadow-[0_2px_2.5px_rgba(0,0,0,0.2)]' : ''
                } ${inv ? 'rotate-180' : ''}`}
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <TarotSuitEmblem suit={card.suit} className={pipClass} />
              </div>
            ))}
          </div>
        </div>
        <div className="pointer-events-none absolute inset-[3px] rounded-[3px] border border-[#B88D42]/38" />
      </div>
    );
  }

  // Major Arcana: solar or lunar gothic woodcut plate with bespoke character engraving (or esoteric medallion fallback)
  const isLunar = LUNAR_MAJOR_INDICES.has(card.numericValue);
  const plateSrc = isLunar ? tarotMajorLunarArt : tarotMajorSolarArt;
  const emblemInk = isLunar ? '#14223E' : '#3B250B';
  const sealStroke = isLunar ? '#2A3F68' : '#8A6321';
  const characterPlate = TAROT_MAJOR_CHARACTER_PLATES[card.numericValue];
  const windowFeatherStyle = isLunar ? LUNAR_ARCH_FEATHER_STYLE : SOLAR_MEDALLION_FEATHER_STYLE;

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[5px] border border-[#9E7835]/62 bg-[#F6EFE0]">
      {/* Isolated inner woodcut plate rotates 180° when reversed while keeping the outer border & lighting crisp */}
      <div className={`relative isolate h-full w-full bg-[#F6EFE0] transition-transform ${inverted}`}>
        {!imgError && (
          <CardPlateImage
            src={plateSrc}
            alt={faceHidden ? '' : card.name}
            aria-hidden={faceHidden || undefined}
            loading={imageHints.loading}
            decoding={imageHints.decoding}
            fetchPriority={imageHints.fetchPriority}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover scale-[1.07] sepia-[0.06] brightness-[1.04] contrast-[1.08] mix-blend-multiply select-none pointer-events-none"
          />
        )}
        {characterPlate && !imgError ? (
          <div
            style={windowFeatherStyle}
            className={`pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden mix-blend-multiply ${characterPlate.windowClassName}`}
          >
            <CardPlateImage
              src={characterPlate.src}
              alt=""
              aria-hidden="true"
              loading={imageHints.loading}
              decoding={imageHints.decoding}
              fetchPriority={imageHints.fetchPriority}
              referrerPolicy="no-referrer"
              className={`${characterPlate.imgClassName} select-none pointer-events-none`}
            />
          </div>
        ) : (
          /* Double-inked woodcut medallion seal & bold esoteric emblem seated inside the open cathedral window */
          <div
            className={`pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center ${
              isLunar ? 'top-[62%]' : 'top-[60%]'
            }`}
          >
            <svg
              viewBox="0 0 92 92"
              className={isLunar ? 'h-[64px] w-[64px] sm:h-[72px] sm:w-[72px]' : 'h-[58px] w-[58px] sm:h-[66px] sm:w-[66px]'}
              style={{ color: emblemInk }}
              aria-hidden="true"
            >
              {/* Engraved woodcut compass seal uniting the central emblem with the dense border crosshatching */}
              <circle cx="46" cy="46" r="42" fill="#F8F0DF" opacity="0.62" stroke={sealStroke} strokeWidth="1.25" />
              <circle cx="46" cy="46" r="37.5" fill="none" stroke={sealStroke} strokeWidth="0.9" strokeDasharray="2.5 2.5" opacity="0.88" />
              <path
                d="M46 2 V7 M46 85 V90 M2 46 H7 M85 46 H90"
                stroke={sealStroke}
                strokeWidth="1.35"
                strokeLinecap="round"
                opacity="0.85"
              />
              <g transform="translate(6, 6) scale(1)">
                {renderMajorEmblem(card.numericValue)}
              </g>
            </svg>
          </div>
        )}
      </div>

      {/* Stamped gold foil wireframe stays outside rotation so deboss shadow & specular glint obey overhead parlor light */}
      {characterPlate && !imgError && (
        <TarotFoilHairlineOverlay scale={1.32} reversed={isReversed}>
          {renderMajorEmblem(card.numericValue)}
        </TarotFoilHairlineOverlay>
      )}
    </div>
  );
};
