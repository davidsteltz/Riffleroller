import React, { useId, useState } from 'react';
import { useCardFaceHidden } from './ImageLoadingContext';
import { useOfflineParlor } from '../engine/offlineParlor';
import { OfflineFallbackPlate } from './OfflineFallbackPlate';
import { CardPlateImage } from './CardPlateImage';
import foolPlate from '../assets/images/thoth_major_fool_1798187145676.jpg';
import magusPlate from '../assets/images/thoth_major_01_magus_v2_1798200492847.jpg';
import priestessPlate from '../assets/images/thoth_major_02_priestess_1798179437635.jpg';
import empressPlate from '../assets/images/thoth_major_empress_1798185397354.jpg';
import emperorPlate from '../assets/images/thoth_major_emperor_1798185397331.jpg';
import hierophantPlate from '../assets/images/thoth_major_hierophant_1798186034119.jpg';
import loversPlate from '../assets/images/thoth_major_06_lovers_1798179436946.jpg';
import chariotPlate from '../assets/images/thoth_major_chariot_v2_1798200493922.jpg';
import adjustmentPlate from '../assets/images/thoth_major_adjustment_1798187144300.jpg';
import hermitPlate from '../assets/images/thoth_major_hermit_1798186035963.jpg';
import fortunePlate from '../assets/images/thoth_major_fortune_v2_1798200497411.jpg';
import lustPlate from '../assets/images/thoth_major_lust_v2_1798200498414.jpg';
import hangedPlate from '../assets/images/thoth_major_hanged_1798186035346.jpg';
import deathPlate from '../assets/images/thoth_major_13_death_1798179432030.jpg';
import artPlate from '../assets/images/thoth_major_art_1798187148254.jpg';
import devilPlate from '../assets/images/thoth_major_devil_1798185400058.jpg';
import towerPlate from '../assets/images/thoth_major_tower_1798185399235.jpg';
import starPlate from '../assets/images/thoth_major_17_star_1798179439454.jpg';
import moonPlate from '../assets/images/thoth_major_moon_1798185400262.jpg';
import sunPlate from '../assets/images/thoth_major_sun_1798185399789.jpg';
import aeonPlate from '../assets/images/thoth_major_aeon_1798187147202.jpg';
import universePlate from '../assets/images/thoth_major_21_universe_1798179431328.jpg';
import wandsPrincessPlate from '../assets/images/wands_princess_cinder_1798196059108.jpg';
import wandsPrincePlate from '../assets/images/wands_prince_helios_1798196060584.jpg';
import wandsQueenPlate from '../assets/images/wands_queen_saffra_1798196061615.jpg';
import wandsKnightPlate from '../assets/images/wands_knight_vaelor_1798196063764.jpg';
import cupsPrincessPlate from '../assets/images/cups_princess_lirien_1798196474048.jpg';
import cupsPrincePlate from '../assets/images/cups_prince_tidewright_1798196474381.jpg';
import cupsQueenPlate from '../assets/images/cups_queen_nerine_1798196475391.jpg';
import cupsKnightPlate from '../assets/images/cups_knight_calder_1798196475544.jpg';
import swordsPrincessPlate from '../assets/images/swords_princess_vespera_1798197413734.jpg';
import swordsPrincePlate from '../assets/images/swords_prince_zephyr_1798197415456.jpg';
import swordsQueenPlate from '../assets/images/swords_queen_clarity_1798197418304.jpg';
import swordsKnightPlate from '../assets/images/swords_knight_aurex_v2_1798223478547.jpg';
import disksPrincessPlate from '../assets/images/disks_princess_ochre_1798199221594.jpg';
import disksPrincePlate from '../assets/images/disks_prince_bramwell_1798199224334.jpg';
import disksQueenPlate from '../assets/images/disks_queen_terracina_1798199229053.jpg';
import disksKnightPlate from '../assets/images/disks_knight_garrick_1798199229050.jpg';
import aceWandsPlate from '../assets/images/ace_wands_kiln_1798199564653.jpg';
import aceCupsPlate from '../assets/images/ace_cups_cistern_1798199567024.jpg';
import aceSwordsPlate from '../assets/images/ace_swords_gale_1798199574720.jpg';
import aceDisksPlate from '../assets/images/ace_disks_mint_clean_1798199594527.jpg';
import { ThothMajorLithoPlate } from './thoth/ThothMajorsPlates';
import { ThothCourtLithoPlate } from './thoth/ThothCourtPlates';
import { ThothAceLithoPlate } from './thoth/ThothAcePlates';
import {
  ThothFoilFiligreeOverlay,
  ThothInteriorHatchOverlay,
} from './thoth/ThothArtisanFinish';

export const THOTH_SUIT_COLORS: Record<
  string,
  { primary: string; deep: string; accent: string; ink: string; wash: string }
> = {
  Wands: {
    primary: '#C44329',
    deep: '#7E2414',
    accent: '#DF9E3C',
    ink: '#1A1511',
    wash: '#F4E5D2',
  },
  Cups: {
    primary: '#1D446B',
    deep: '#102840',
    accent: '#518772',
    ink: '#151821',
    wash: '#E2E9EC',
  },
  Swords: {
    primary: '#3F5D59',
    deep: '#1E2D2B',
    accent: '#B8964A',
    ink: '#161714',
    wash: '#E8E6DC',
  },
  Disks: {
    primary: '#724658',
    deep: '#402531',
    accent: '#C9963B',
    ink: '#1A1516',
    wash: '#EDE4DC',
  },
};

export const THOTH_MAJOR_PLATES: Record<number, string> = {
  0: foolPlate,
  1: magusPlate,
  2: priestessPlate,
  3: empressPlate,
  4: emperorPlate,
  5: hierophantPlate,
  6: loversPlate,
  7: chariotPlate,
  8: adjustmentPlate,
  9: hermitPlate,
  10: fortunePlate,
  11: lustPlate,
  12: hangedPlate,
  13: deathPlate,
  14: artPlate,
  15: devilPlate,
  16: towerPlate,
  17: starPlate,
  18: moonPlate,
  19: sunPlate,
  20: aeonPlate,
  21: universePlate,
};

/**
 * Most Major Arcana plates carry a lithograph paper margin around the field;
 * cropping via MAJOR_SCALE_OVERRIDES (or default scale-[1.06]) keeps them
 * edge-to-edge inside the brass hairline card frame.
 */
const RASTER_BLEED_INDICES = new Set(Array.from({ length: 22 }, (_, i) => i));
const MAJOR_SCALE_OVERRIDES: Record<number, string> = {
  1: '', // Magus v2 is full-bleed edge-to-edge
  7: '', // Chariot v2 is full-bleed edge-to-edge
  10: 'scale-[1.11]', // Fortune v2 crops outer cream margin flush
  11: '', // Lust v2 is full-bleed edge-to-edge
};

export const THOTH_COURT_PLATES: Record<string, { src: string; scaleClass?: string; alt: string }> = {
  'Wands-11': {
    src: wandsPrincessPlate,
    scaleClass: 'scale-[1.12]',
    alt: 'Meridian Princess of Wands — Cinder',
  },
  'Wands-12': {
    src: wandsPrincePlate,
    scaleClass: 'scale-[1.12]',
    alt: 'Meridian Prince of Wands — Helios',
  },
  'Wands-13': {
    src: wandsQueenPlate,
    scaleClass: '',
    alt: 'Meridian Queen of Wands — Saffra',
  },
  'Wands-14': {
    src: wandsKnightPlate,
    scaleClass: '',
    alt: 'Meridian Knight of Wands — Vaelor',
  },
  'Cups-11': {
    src: cupsPrincessPlate,
    scaleClass: 'scale-[1.11]',
    alt: 'Meridian Princess of Cups — Lirien',
  },
  'Cups-12': {
    src: cupsPrincePlate,
    scaleClass: '',
    alt: 'Meridian Prince of Cups — Tidewright',
  },
  'Cups-13': {
    src: cupsQueenPlate,
    scaleClass: '',
    alt: 'Meridian Queen of Cups — Nerine',
  },
  'Cups-14': {
    src: cupsKnightPlate,
    scaleClass: '',
    alt: 'Meridian Knight of Cups — Calder',
  },
  'Swords-11': {
    src: swordsPrincessPlate,
    scaleClass: '',
    alt: 'Meridian Princess of Swords — Vespera',
  },
  'Swords-12': {
    src: swordsPrincePlate,
    scaleClass: '',
    alt: 'Meridian Prince of Swords — Zephyr',
  },
  'Swords-13': {
    src: swordsQueenPlate,
    scaleClass: '',
    alt: 'Meridian Queen of Swords — Clarity',
  },
  'Swords-14': {
    src: swordsKnightPlate,
    scaleClass: '',
    alt: 'Meridian Knight of Swords — Aurex',
  },
  'Disks-11': {
    src: disksPrincessPlate,
    scaleClass: '',
    alt: 'Meridian Princess of Disks — Ochre',
  },
  'Disks-12': {
    src: disksPrincePlate,
    scaleClass: '',
    alt: 'Meridian Prince of Disks — Bramwell',
  },
  'Disks-13': {
    src: disksQueenPlate,
    scaleClass: '',
    alt: 'Meridian Queen of Disks — Terracina',
  },
  'Disks-14': {
    src: disksKnightPlate,
    scaleClass: 'scale-[1.11]',
    alt: 'Meridian Knight of Disks — Garrick',
  },
};

export const THOTH_ACE_PLATES: Record<string, { src: string; scaleClass?: string; alt: string }> = {
  Wands: {
    src: aceWandsPlate,
    scaleClass: '',
    alt: 'Meridian Ace of Wands — The Kiln of Mirrors',
  },
  Cups: {
    src: aceCupsPlate,
    scaleClass: '',
    alt: 'Meridian Ace of Cups — The Cistern of Indigo',
  },
  Swords: {
    src: aceSwordsPlate,
    scaleClass: '',
    alt: 'Meridian Ace of Swords — The Draftsman’s Gale',
  },
  Disks: {
    src: aceDisksPlate,
    scaleClass: '',
    alt: 'Meridian Ace of Disks — The Mint of Angles',
  },
};

export function getThothCardPlateFullRes(card: { isMajorArcana?: boolean; suit: string; numericValue: number }): string | null {
  if (card.isMajorArcana || card.suit === 'Major Arcana') {
    return THOTH_MAJOR_PLATES[card.numericValue] ?? null;
  }
  if (card.numericValue >= 11) {
    return THOTH_COURT_PLATES[`${card.suit}-${card.numericValue}`]?.src ?? null;
  }
  if (card.numericValue === 1) {
    return THOTH_ACE_PLATES[card.suit]?.src ?? null;
  }
  return null;
}

/**
 * Hand-engraved 1930s Art-Deco cloisonné-enamel & chased-brass suit glyphs.
 * Built with faceted bevel planes, radial/linear mineral gradients, burin hatching,
 * and stepped ziggurat filigree to match the craftsmanship of the other decks while
 * keeping iconic elemental silhouettes legible down to 12-16px.
 */
export const ThothSuitGlyph: React.FC<{
  suit: string;
  className?: string;
  strokeWidth?: number;
}> = ({ suit, className = 'h-3.5 w-3.5' }) => {
  const uid = useId().replace(/:/g, '');
  const palette = THOTH_SUIT_COLORS[suit] ?? {
    primary: '#B8964A',
    deep: '#6E5520',
    accent: '#DF9E3C',
    ink: '#1A1511',
    wash: '#F5EDE0',
  };

  if (suit === 'Wands') {
    const leftGrad = `tw-l-${uid}`;
    const rightGrad = `tw-r-${uid}`;
    const flameGrad = `tw-f-${uid}`;
    const brassGrad = `tw-b-${uid}`;
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={leftGrad} x1="15%" y1="10%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#E4653F" />
            <stop offset="55%" stopColor={palette.primary} />
            <stop offset="100%" stopColor="#942C19" />
          </linearGradient>
          <linearGradient id={rightGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9F2E1A" />
            <stop offset="100%" stopColor="#5C180C" />
          </linearGradient>
          <linearGradient id={flameGrad} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FFF0C4" />
            <stop offset="48%" stopColor={palette.accent} />
            <stop offset="100%" stopColor="#C46A1E" />
          </linearGradient>
          <linearGradient id={brassGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#946D28" />
            <stop offset="45%" stopColor="#F0CE82" />
            <stop offset="100%" stopColor="#7C561B" />
          </linearGradient>
        </defs>
        {/* Stepped Art-Deco brass sunburst rays */}
        <path
          d="M16 40 L9 44 L14 48 L22 44 M48 40 L55 44 L50 48 L42 44"
          fill={`url(#${brassGrad})`}
          stroke={palette.ink}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <line x1="32" y1="3" x2="32" y2="8.5" stroke={palette.accent} strokeWidth="2.1" strokeLinecap="round" />
        {/* Faceted Fire pyramid body */}
        <polygon
          points="32,8.5 53.5,48.5 10.5,48.5"
          fill={`url(#${leftGrad})`}
          stroke={palette.ink}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Shaded right bevel plane */}
        <polygon points="32,8.5 53.5,48.5 32,48.5" fill={`url(#${rightGrad})`} opacity="0.62" />
        {/* Direct burin hatching across right bevel */}
        <path
          d="M35.5 22 L43 22 M36.8 27 L46 27 M38.2 32 L48.5 32 M39.5 37 L50.8 37 M40.6 42 L52.2 42"
          stroke="#3E0F06"
          strokeWidth="1.05"
          strokeLinecap="round"
          opacity="0.48"
        />
        {/* Inner gilt cloisonné chevron border */}
        <polygon
          points="32,14.8 48.2,45.2 15.8,45.2"
          fill="none"
          stroke="#F0CC80"
          strokeWidth="1.15"
          strokeLinejoin="round"
          opacity="0.72"
        />
        {/* Sculpted Art-Deco triple-tongue flame spire */}
        <path
          d="M32 21.5 C34.8 27 39.2 32.5 38.4 39.2 C37.9 42.8 35.4 45.2 32 45.2 C28.6 45.2 26.1 42.8 25.6 39.2 C24.8 32.5 29.2 27 32 21.5 Z"
          fill={`url(#${flameGrad})`}
          stroke={palette.ink}
          strokeWidth="1.55"
          strokeLinejoin="round"
        />
        <polygon points="32,27.5 35.2,39.5 32,42.5 28.8,39.5" fill="#FFF3CF" opacity="0.76" />
        {/* Left-edge warm specular catchlight */}
        <line x1="15.5" y1="45" x2="29.8" y2="16.5" stroke="#FAD7AE" strokeWidth="1.5" strokeLinecap="round" opacity="0.62" />
        {/* Turned brass staff pedestal & crossbar */}
        <rect x="20" y="48.5" width="24" height="3.6" rx="1" fill={`url(#${brassGrad})`} stroke={palette.ink} strokeWidth="1.5" />
        <rect x="28.6" y="52.1" width="6.8" height="5.5" fill={`url(#${brassGrad})`} stroke={palette.ink} strokeWidth="1.5" />
        <polygon points="22.5,57.6 41.5,57.6 43.5,60.5 20.5,60.5" fill={`url(#${brassGrad})`} stroke={palette.ink} strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    );
  }

  if (suit === 'Cups') {
    const leftGrad = `tc-l-${uid}`;
    const rightGrad = `tc-r-${uid}`;
    const rimGrad = `tc-rim-${uid}`;
    const tealGrad = `tc-t-${uid}`;
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={leftGrad} x1="10%" y1="10%" x2="90%" y2="85%">
            <stop offset="0%" stopColor="#3B6FA0" />
            <stop offset="52%" stopColor={palette.primary} />
            <stop offset="100%" stopColor={palette.deep} />
          </linearGradient>
          <linearGradient id={rightGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#143252" />
            <stop offset="100%" stopColor="#09192A" />
          </linearGradient>
          <linearGradient id={tealGrad} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#9ED4C2" />
            <stop offset="55%" stopColor={palette.accent} />
            <stop offset="100%" stopColor="#265448" />
          </linearGradient>
          <linearGradient id={rimGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8A6826" />
            <stop offset="38%" stopColor="#F2D288" />
            <stop offset="100%" stopColor="#72521B" />
          </linearGradient>
        </defs>
        {/* Stepped Art-Deco flared brass lip */}
        <rect x="8.5" y="9" width="47" height="4.4" rx="1.2" fill={`url(#${rimGrad})`} stroke={palette.ink} strokeWidth="1.8" />
        {/* Downward Water triangle chalice bowl */}
        <polygon
          points="10.8,13.4 53.2,13.4 32,48.5"
          fill={`url(#${leftGrad})`}
          stroke={palette.ink}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Shaded right facet bevel */}
        <polygon points="32,13.4 53.2,13.4 32,48.5" fill={`url(#${rightGrad})`} opacity="0.58" />
        {/* Direct burin shading ticks along shaded right wall */}
        <path
          d="M36 19 L49 19 M35.2 24 L46.2 24 M34.4 29 L43.2 29 M33.6 34 L40 34 M32.8 39 L37 39"
          stroke="#071320"
          strokeWidth="1.05"
          strokeLinecap="round"
          opacity="0.52"
        />
        {/* Inner gilt rib border */}
        <polygon
          points="16.2,16.8 47.8,16.8 32,42.8"
          fill="none"
          stroke="#E5C072"
          strokeWidth="1.1"
          opacity="0.68"
        />
        {/* Recessed sea-teal fluted water basin */}
        <polygon
          points="20.6,18.8 43.4,18.8 32,36.2"
          fill={`url(#${tealGrad})`}
          stroke={palette.ink}
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <line x1="32" y1="19.5" x2="32" y2="34.5" stroke="#E4F6F0" strokeWidth="1.15" opacity="0.72" />
        <line x1="25" y1="21.5" x2="39" y2="21.5" stroke="#D8EFE9" strokeWidth="0.95" strokeLinecap="round" opacity="0.7" />
        {/* Cool porcelain specular edge on left bowl */}
        <line x1="14.5" y1="16.2" x2="29.4" y2="41.2" stroke="#DCEBF2" strokeWidth="1.45" strokeLinecap="round" opacity="0.58" />
        {/* Geometric chased brass collar knop */}
        <polygon points="26,48.5 38,48.5 35.8,53.2 28.2,53.2" fill={`url(#${rimGrad})`} stroke={palette.ink} strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="32" cy="50.8" r="1.4" fill="#FFF1CB" opacity="0.85" />
        {/* Stepped Art-Deco cistern base */}
        <polygon points="21.5,53.2 42.5,53.2 46,56.8 18,56.8" fill={`url(#${leftGrad})`} stroke={palette.ink} strokeWidth="1.7" strokeLinejoin="round" />
        <rect x="14.5" y="56.8" width="35" height="3.8" rx="1" fill={`url(#${rimGrad})`} stroke={palette.ink} strokeWidth="1.6" />
      </svg>
    );
  }

  if (suit === 'Swords') {
    const steelL = `ts-sl-${uid}`;
    const steelR = `ts-sr-${uid}`;
    const brassGrad = `ts-b-${uid}`;
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={steelL} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#94B5B0" />
            <stop offset="50%" stopColor={palette.primary} />
            <stop offset="100%" stopColor={palette.deep} />
          </linearGradient>
          <linearGradient id={steelR} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2A403D" />
            <stop offset="100%" stopColor="#131E1D" />
          </linearGradient>
          <linearGradient id={brassGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#82652A" />
            <stop offset="48%" stopColor="#F0D088" />
            <stop offset="100%" stopColor="#6D5220" />
          </linearGradient>
        </defs>
        {/* Outer stepped compass lozenge (subtle Art-Deco Air framing) */}
        <polygon
          points="32,4.5 56,32 32,59.5 8,32"
          fill={`url(#${steelL})`}
          stroke={palette.ink}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Shaded right half of lozenge */}
        <polygon points="32,4.5 56,32 32,59.5" fill={`url(#${steelR})`} opacity="0.58" />
        {/* Burin cross-hatch shading in shaded right wing */}
        <path
          d="M36 16 L45.5 16 M39 22 L49.5 22 M41 28 L52.5 28 M39 38 L50 38 M36 44 L46.5 44"
          stroke="#0D1615"
          strokeWidth="1.05"
          strokeLinecap="round"
          opacity="0.46"
        />
        {/* Inner gilt compass diamond */}
        <polygon
          points="32,10.5 49.8,32 32,53.5 14.2,32"
          fill="none"
          stroke="#E8C97F"
          strokeWidth="1.15"
          strokeLinejoin="round"
          opacity="0.76"
        />
        {/* Horizontal Air bar / winged brass Art-Deco quillon */}
        <polygon
          points="10,32 20,28.8 44,28.8 54,32 44,35.2 20,35.2"
          fill={`url(#${brassGrad})`}
          stroke={palette.ink}
          strokeWidth="1.65"
          strokeLinejoin="round"
        />
        {/* Vertical faceted razor-steel blade & fuller ridge */}
        <polygon points="32,7.5 36.8,32 32,32" fill="#F2EAD8" stroke={palette.ink} strokeWidth="1.4" strokeLinejoin="round" />
        <polygon points="32,7.5 32,32 27.2,32" fill="#C7D5CF" stroke={palette.ink} strokeWidth="1.4" strokeLinejoin="round" />
        <polygon points="32,56.5 36.2,32 32,32" fill="#5D7E79" stroke={palette.ink} strokeWidth="1.4" strokeLinejoin="round" />
        <polygon points="32,56.5 32,32 27.8,32" fill="#C7D5CF" stroke={palette.ink} strokeWidth="1.4" strokeLinejoin="round" />
        {/* Crisp white-gold center fuller highlight */}
        <line x1="32" y1="10" x2="32" y2="54" stroke="#FBF6EA" strokeWidth="1.25" opacity="0.85" />
        {/* Central brass hub rivet */}
        <polygon points="32,27.2 36.8,32 32,36.8 27.2,32" fill={`url(#${brassGrad})`} stroke={palette.ink} strokeWidth="1.5" />
        <circle cx="32" cy="32" r="1.45" fill="#FFF4D8" />
        {/* Faceted pommel cap */}
        <circle cx="32" cy="56.5" r="2.6" fill={`url(#${brassGrad})`} stroke={palette.ink} strokeWidth="1.4" />
      </svg>
    );
  }

  if (suit === 'Disks') {
    const rimGrad = `td-r-${uid}`;
    const faceGrad = `td-f-${uid}`;
    const starGrad = `td-s-${uid}`;
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <radialGradient id={rimGrad} cx="34%" cy="28%" r="74%">
            <stop offset="0%" stopColor="#F5DC93" />
            <stop offset="52%" stopColor={palette.accent} />
            <stop offset="100%" stopColor="#7A5318" />
          </radialGradient>
          <radialGradient id={faceGrad} cx="36%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#945D73" />
            <stop offset="56%" stopColor={palette.primary} />
            <stop offset="100%" stopColor={palette.deep} />
          </radialGradient>
          <linearGradient id={starGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FBE6AC" />
            <stop offset="52%" stopColor="#D6A445" />
            <stop offset="100%" stopColor="#855B19" />
          </linearGradient>
        </defs>
        {/* Outer minted brass coin */}
        <circle cx="32" cy="32" r="25" fill={`url(#${rimGrad})`} stroke={palette.ink} strokeWidth="2.4" />
        {/* Milled coin notch ring */}
        <circle cx="32" cy="32" r="22.1" fill="none" stroke="#5A3C0D" strokeWidth="1.5" strokeDasharray="2.1 2.2" opacity="0.62" />
        {/* Recessed plum cloisonné-enamel field */}
        <circle cx="32" cy="32" r="19" fill={`url(#${faceGrad})`} stroke={palette.ink} strokeWidth="1.8" />
        {/* Burin cross-hatch shading in recessed plum enamel */}
        <path
          d="M21 21 L43 43 M18.5 28 L36 45.5 M28 18.5 L45.5 36 M22 40 L40 22"
          stroke="#2A151E"
          strokeWidth="0.95"
          opacity="0.38"
        />
        {/* Nested Art-Deco square + diamond (classic Earth / Mint of Angles motif) */}
        <rect
          x="21.2"
          y="21.2"
          width="21.6"
          height="21.6"
          fill="none"
          stroke={`url(#${starGrad})`}
          strokeWidth="2.1"
        />
        <polygon
          points="32,14.8 49.2,32 32,49.2 14.8,32"
          fill="none"
          stroke={`url(#${starGrad})`}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Solid stepped inner brass diamond */}
        <polygon
          points="32,21.2 42.8,32 32,42.8 21.2,32"
          fill={`url(#${starGrad})`}
          stroke={palette.ink}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Recessed inner plum eye & minted specular boss */}
        <circle cx="32" cy="32" r="4.8" fill={`url(#${faceGrad})`} stroke={palette.ink} strokeWidth="1.2" />
        <circle cx="32" cy="32" r="2.2" fill={`url(#${rimGrad})`} />
        <circle cx="31.2" cy="31.1" r="0.9" fill="#FFF7DE" opacity="0.9" />
        {/* Upper-left coin specular crescent */}
        <path d="M16.2 21.8 A19 19 0 0 1 25.5 14.4" fill="none" stroke="#F8E7F0" strokeWidth="1.3" strokeLinecap="round" opacity="0.45" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <polygon points="32,6 58,32 32,58 6,32" fill="#B8964A" stroke="#1A1511" strokeWidth="2.4" />
      <circle cx="32" cy="32" r="8" fill="#1A1511" />
    </svg>
  );
};

/**
 * Clean antique-brass inline SVG elemental, planetary, and zodiacal glyphs
 * placed along card frame margins (zero raw Unicode emoji/symbols).
 */
export const ThothEsotericGlyph: React.FC<{
  glyphId?: string;
  className?: string;
}> = ({ glyphId, className = 'h-3.5 w-3.5' }) => {
  if (!glyphId) return null;
  const stroke = 'currentColor';
  const sw = 1.6;

  switch (glyphId) {
    case 'fire':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <polygon points="10,3 17,16 3,16" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
        </svg>
      );
    case 'water':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <polygon points="3,4 17,4 10,17" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
        </svg>
      );
    case 'air':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <polygon points="10,3 17,16 3,16" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
          <line x1="2.5" y1="9.2" x2="17.5" y2="9.2" stroke={stroke} strokeWidth={sw} />
        </svg>
      );
    case 'earth':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <polygon points="3,4 17,4 10,17" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
          <line x1="2.5" y1="11.2" x2="17.5" y2="11.2" stroke={stroke} strokeWidth={sw} />
        </svg>
      );
    case 'sun':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <circle cx="10" cy="10" r="6.5" stroke={stroke} strokeWidth={sw} />
          <circle cx="10" cy="10" r="1.4" fill={stroke} />
        </svg>
      );
    case 'moon':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <path d="M12.5 3.6a6.6 6.6 0 1 0 0 12.8 5.2 5.2 0 1 1 0-12.8z" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
        </svg>
      );
    case 'mercury':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <path d="M6.2 3.2c1.2 1.8 6.4 1.8 7.6 0" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <circle cx="10" cy="8.4" r="3.4" stroke={stroke} strokeWidth={sw} />
          <line x1="10" y1="11.8" x2="10" y2="17.6" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <line x1="6.8" y1="14.9" x2="13.2" y2="14.9" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      );
    case 'venus':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <circle cx="10" cy="7.2" r="4.2" stroke={stroke} strokeWidth={sw} />
          <line x1="10" y1="11.4" x2="10" y2="17.6" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <line x1="6.8" y1="14.8" x2="13.2" y2="14.8" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      );
    case 'mars':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <circle cx="8.5" cy="11.5" r="4.5" stroke={stroke} strokeWidth={sw} />
          <line x1="11.7" y1="8.3" x2="16.4" y2="3.6" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <polyline points="12.2,3.6 16.4,3.6 16.4,7.8" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'jupiter':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <path d="M5.5 6.4a3 3 0 1 1 5.1 2.2L6.2 13h9.6" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <line x1="13" y1="5.2" x2="13" y2="17" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      );
    case 'saturn':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <line x1="7" y1="3.4" x2="7" y2="15" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <line x1="4.4" y1="6.2" x2="9.8" y2="6.2" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <path d="M7 10.6c2.6-2.4 7-1.6 7 1.8 0 2.5-1.4 3.8 1.5 4.6" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      );
    case 'aries':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <path d="M4.5 7.4a2.8 2.8 0 0 1 5.5 0V16.6M15.5 7.4a2.8 2.8 0 0 0-5.5 0" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      );
    case 'taurus':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <path d="M4.5 4.2c1.2 3.2 9.8 3.2 11 0" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <circle cx="10" cy="12" r="4.5" stroke={stroke} strokeWidth={sw} />
        </svg>
      );
    case 'gemini':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <path d="M4 4.2c3.5 1.4 8.5 1.4 12 0M4 15.8c3.5-1.4 8.5-1.4 12 0" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <line x1="7.5" y1="5.2" x2="7.5" y2="14.8" stroke={stroke} strokeWidth={sw} />
          <line x1="12.5" y1="5.2" x2="12.5" y2="14.8" stroke={stroke} strokeWidth={sw} />
        </svg>
      );
    case 'cancer':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <circle cx="6.2" cy="7.5" r="2.3" stroke={stroke} strokeWidth={sw} />
          <path d="M6.2 5.2c4.4-.6 8 .9 9.8 3.8" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <circle cx="13.8" cy="12.5" r="2.3" stroke={stroke} strokeWidth={sw} />
          <path d="M13.8 14.8c-4.4.6-8-.9-9.8-3.8" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      );
    case 'leo':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <circle cx="6.2" cy="12.8" r="2.6" stroke={stroke} strokeWidth={sw} />
          <path d="M8.5 11.4c-.6-4.2 1.2-7.4 4.2-7.4 2.4 0 3.2 2.4 2 5.4-1.1 2.8-1 5.6 1.5 6.4" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      );
    case 'virgo':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <path d="M3.5 5.6v8.8M3.5 7.4c1.2-2.2 3.8-2.2 4.2.4v6.6M7.7 7.4c1.2-2.2 3.8-2.2 4.2.4v7c0 2 2.6 2 3.6-.2 1.2-2.4-.5-5.6-3.4-4" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      );
    case 'libra':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <path d="M3.2 11.5H7a3.2 3.2 0 1 1 6 0h3.8" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <line x1="3.2" y1="15.2" x2="16.8" y2="15.2" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      );
    case 'scorpio':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <path d="M3.2 5.6v8.6M3.2 7.4c1.2-2.2 3.6-2.2 4 .4v6.4M7.2 7.4c1.2-2.2 3.6-2.2 4 .4v5.6c0 1.8 2.2 2.2 4 .2" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <polyline points="13.5,11.8 16.5,13.6 15.2,16.4" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'sagittarius':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <line x1="4" y1="16" x2="15.6" y2="4.4" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <polyline points="10.4,4.4 15.6,4.4 15.6,9.6" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <line x1="5.4" y1="9.6" x2="10.4" y2="14.6" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      );
    case 'capricorn':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <path d="M3.5 5.4v8.2M3.5 7.4c1.5-2.6 4.4-2.2 4.6.8v4.8c0 2.6 2.8 4.2 5.4 3.4 2.8-.9 3.6-4.2 1.4-5.4-2-1.1-4.1.6-3.2 2.9" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      );
    case 'aquarius':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <polyline points="3,8 6,5.5 9,8 12,5.5 15,8 17,6.2" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="3,13.5 6,11 9,13.5 12,11 15,13.5 17,11.7" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'pisces':
      return (
        <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
          <path d="M5 4c2.8 3.2 2.8 8.8 0 12M15 4c-2.8 3.2-2.8 8.8 0 12" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
          <line x1="3.4" y1="10" x2="16.6" y2="10" stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
        </svg>
      );
    default:
      return null;
  }
};

function getPipPositions(count: number): Array<[number, number]> {
  switch (count) {
    case 2:
      return [
        [50, 31],
        [50, 69],
      ];
    case 3:
      return [
        [50, 27],
        [28, 66],
        [72, 66],
      ];
    case 4:
      return [
        [30, 31],
        [70, 31],
        [30, 69],
        [70, 69],
      ];
    case 5:
      return [
        [29, 28],
        [71, 28],
        [50, 50],
        [29, 72],
        [71, 72],
      ];
    case 6:
      return [
        [30, 26],
        [70, 26],
        [30, 50],
        [70, 50],
        [30, 74],
        [70, 74],
      ];
    case 7:
      return [
        [30, 25],
        [70, 25],
        [50, 39],
        [30, 53],
        [70, 53],
        [30, 76],
        [70, 76],
      ];
    case 8:
      return [
        [30, 23],
        [70, 23],
        [50, 36],
        [30, 49],
        [70, 49],
        [50, 62],
        [30, 77],
        [70, 77],
      ];
    case 9:
      return [
        [27, 25],
        [50, 25],
        [73, 25],
        [27, 50],
        [50, 50],
        [73, 50],
        [27, 75],
        [50, 75],
        [73, 75],
      ];
    case 10:
      // Balanced Hermetic Tree-of-Life pillar symmetry
      return [
        [50, 19],
        [73, 30],
        [27, 30],
        [73, 46],
        [27, 46],
        [50, 46],
        [73, 63],
        [27, 63],
        [50, 69],
        [50, 82],
      ];
    default:
      return [[50, 50]];
  }
}



export interface ThothIllustrationProps {
  suit: string;
  rankValue: number;
  isMajorArcana?: boolean;
  esotericTitle?: string;
}

export const ThothIllustration: React.FC<ThothIllustrationProps> = ({
  suit,
  rankValue,
  isMajorArcana,
  esotericTitle,
}) => {
  const [imgError, setImgError] = useState(false);
  const faceHidden = useCardFaceHidden();
  const offline = useOfflineParlor();
  const offlineBlocked =
    !offline.isOnline &&
    (imgError || (offline.prefs.optedIn && !offline.isDeckSavedOffline('thoth')));

  if (offlineBlocked) {
    return <OfflineFallbackPlate compact={!isMajorArcana} />;
  }

  if (isMajorArcana) {
    const heroPlate = THOTH_MAJOR_PLATES[rankValue];
    if (heroPlate) {
      const needsBleedCrop = RASTER_BLEED_INDICES.has(rankValue);
      return (
        <div className="relative h-full w-full overflow-hidden">
          <CardPlateImage
            src={heroPlate}
            alt={faceHidden ? '' : `Meridian Major Arcana ${rankValue}`}
            aria-hidden={faceHidden || undefined}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover object-center ${
              rankValue in MAJOR_SCALE_OVERRIDES
                ? MAJOR_SCALE_OVERRIDES[rankValue]
                : needsBleedCrop
                  ? 'scale-[1.06]'
                  : ''
            }`}
            decoding="async"
          />
          <ThothInteriorHatchOverlay
            suit={suit}
            rankValue={rankValue}
            isMajorArcana
          />
          <ThothFoilFiligreeOverlay
            suit={suit}
            rankValue={rankValue}
            isMajorArcana
          />
        </div>
      );
    }
    return (
      <div className="relative h-full w-full overflow-hidden">
        <ThothMajorLithoPlate index={rankValue} />
        <ThothFoilFiligreeOverlay
          suit={suit}
          rankValue={rankValue}
          isMajorArcana
        />
      </div>
    );
  }

  if (rankValue >= 11) {
    const courtPlate = THOTH_COURT_PLATES[`${suit}-${rankValue}`];
    if (courtPlate) {
      return (
        <div className="relative h-full w-full overflow-hidden">
          <CardPlateImage
            src={courtPlate.src}
            alt={faceHidden ? '' : courtPlate.alt}
            aria-hidden={faceHidden || undefined}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover object-center ${courtPlate.scaleClass ?? ''}`}
            decoding="async"
          />
          <ThothInteriorHatchOverlay suit={suit} rankValue={rankValue} />
          <ThothFoilFiligreeOverlay suit={suit} rankValue={rankValue} />
        </div>
      );
    }
    return (
      <div className="relative h-full w-full overflow-hidden">
        <ThothCourtLithoPlate suit={suit} rankValue={rankValue} />
        <ThothFoilFiligreeOverlay suit={suit} rankValue={rankValue} />
      </div>
    );
  }

  const palette = THOTH_SUIT_COLORS[suit] ?? THOTH_SUIT_COLORS.Wands;

  if (rankValue === 1) {
    const acePlate = THOTH_ACE_PLATES[suit];
    if (acePlate) {
      return (
        <div className="relative h-full w-full overflow-hidden">
          <CardPlateImage
            src={acePlate.src}
            alt={faceHidden ? '' : acePlate.alt}
            aria-hidden={faceHidden || undefined}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover object-center ${acePlate.scaleClass ?? ''}`}
            decoding="async"
          />
          <ThothInteriorHatchOverlay suit={suit} rankValue={rankValue} />
          <ThothFoilFiligreeOverlay suit={suit} rankValue={rankValue} />
        </div>
      );
    }
    return (
      <div className="relative h-full w-full overflow-hidden">
        <ThothAceLithoPlate suit={suit} />
        <ThothFoilFiligreeOverlay suit={suit} rankValue={rankValue} />
      </div>
    );
  }

  const positions = getPipPositions(rankValue);

  return (
    <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: palette.wash }}>
      <svg viewBox="0 0 120 172" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <polygon points="0,0 120,0 0,118" fill={palette.primary} fillOpacity="0.09" />
        <polygon points="120,172 120,56 0,172" fill={palette.accent} fillOpacity="0.10" />
        <line x1="60" y1="16" x2="60" y2="156" stroke="#B8964A" strokeWidth="0.6" strokeOpacity="0.4" />
        <line x1="18" y1="86" x2="102" y2="86" stroke="#B8964A" strokeWidth="0.6" strokeOpacity="0.34" />
        <circle cx="60" cy="86" r="38" fill="none" stroke="#B8964A" strokeWidth="0.6" strokeOpacity="0.36" />
        <polygon points="60,26 102,86 60,146 18,86" fill="none" stroke={palette.ink} strokeWidth="0.45" strokeOpacity="0.2" />
      </svg>

      {/* Layer 1: Facet-oriented woodblock hatching kept clear of pips */}
      <ThothInteriorHatchOverlay suit={suit} rankValue={rankValue} />

      {/* Layer 2: Unified white-gold foil filigree beneath suit pips & title nameplate */}
      <ThothFoilFiligreeOverlay suit={suit} rankValue={rankValue} />

      {positions.map(([x, y], idx) => (
        <div
          key={`${idx}-${x}-${y}`}
          className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${x}%`, top: `${y}%` }}
        >
          <ThothSuitGlyph
            suit={suit}
            className={rankValue <= 4 ? 'h-5 w-5 sm:h-6 sm:w-6' : rankValue <= 7 ? 'h-4 w-4 sm:h-5 sm:w-5' : 'h-3.5 w-3.5 sm:h-4 sm:w-4'}
            strokeWidth={1.65}
          />
        </div>
      ))}

      {esotericTitle && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[3%] z-20 flex justify-center">
          <span
            className="rounded-sm border border-[#B8964A]/45 bg-[#F5EDE0]/92 px-1.5 py-[1px] font-display text-[8px] sm:text-[9px] font-medium tracking-[0.09em] text-[#2A2018] shadow-xs"
          >
            {esotericTitle}
          </span>
        </div>
      )}
    </div>
  );
};
