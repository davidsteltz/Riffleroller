import React from 'react';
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
import swordsKnightPlate from '../assets/images/swords_knight_aurex_1798197419193.jpg';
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
    alt: 'Deco Princess of Wands — Cinder',
  },
  'Wands-12': {
    src: wandsPrincePlate,
    scaleClass: 'scale-[1.12]',
    alt: 'Deco Prince of Wands — Helios',
  },
  'Wands-13': {
    src: wandsQueenPlate,
    scaleClass: '',
    alt: 'Deco Queen of Wands — Saffra',
  },
  'Wands-14': {
    src: wandsKnightPlate,
    scaleClass: '',
    alt: 'Deco Knight of Wands — Vaelor',
  },
  'Cups-11': {
    src: cupsPrincessPlate,
    scaleClass: 'scale-[1.11]',
    alt: 'Deco Princess of Cups — Lirien',
  },
  'Cups-12': {
    src: cupsPrincePlate,
    scaleClass: '',
    alt: 'Deco Prince of Cups — Tidewright',
  },
  'Cups-13': {
    src: cupsQueenPlate,
    scaleClass: '',
    alt: 'Deco Queen of Cups — Nerine',
  },
  'Cups-14': {
    src: cupsKnightPlate,
    scaleClass: '',
    alt: 'Deco Knight of Cups — Calder',
  },
  'Swords-11': {
    src: swordsPrincessPlate,
    scaleClass: '',
    alt: 'Deco Princess of Swords — Vespera',
  },
  'Swords-12': {
    src: swordsPrincePlate,
    scaleClass: '',
    alt: 'Deco Prince of Swords — Zephyr',
  },
  'Swords-13': {
    src: swordsQueenPlate,
    scaleClass: '',
    alt: 'Deco Queen of Swords — Clarity',
  },
  'Swords-14': {
    src: swordsKnightPlate,
    scaleClass: '',
    alt: 'Deco Knight of Swords — Aurex',
  },
  'Disks-11': {
    src: disksPrincessPlate,
    scaleClass: '',
    alt: 'Deco Princess of Disks — Ochre',
  },
  'Disks-12': {
    src: disksPrincePlate,
    scaleClass: '',
    alt: 'Deco Prince of Disks — Bramwell',
  },
  'Disks-13': {
    src: disksQueenPlate,
    scaleClass: '',
    alt: 'Deco Queen of Disks — Terracina',
  },
  'Disks-14': {
    src: disksKnightPlate,
    scaleClass: 'scale-[1.11]',
    alt: 'Deco Knight of Disks — Garrick',
  },
};

export const THOTH_ACE_PLATES: Record<string, { src: string; scaleClass?: string; alt: string }> = {
  Wands: {
    src: aceWandsPlate,
    scaleClass: '',
    alt: 'Deco Ace of Wands — The Kiln of Mirrors',
  },
  Cups: {
    src: aceCupsPlate,
    scaleClass: '',
    alt: 'Deco Ace of Cups — The Cistern of Indigo',
  },
  Swords: {
    src: aceSwordsPlate,
    scaleClass: '',
    alt: 'Deco Ace of Swords — The Draftsman’s Gale',
  },
  Disks: {
    src: aceDisksPlate,
    scaleClass: '',
    alt: 'Deco Ace of Disks — The Mint of Angles',
  },
};

/**
 * Crisp modernist enamel suit glyph engineered to remain instantly legible at 12-16px.
 */
export const ThothSuitGlyph: React.FC<{
  suit: string;
  className?: string;
  strokeWidth?: number;
}> = ({ suit, className = 'h-3.5 w-3.5', strokeWidth = 1.6 }) => {
  const palette = THOTH_SUIT_COLORS[suit] ?? {
    primary: '#B8964A',
    deep: '#6E5520',
    accent: '#DF9E3C',
    ink: '#1A1511',
    wash: '#F5EDE0',
  };

  if (suit === 'Wands') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <polygon points="12,2.2 21,18.8 3,18.8" fill={palette.primary} stroke={palette.ink} strokeWidth={strokeWidth} strokeLinejoin="round" />
        <polygon points="12,7.5 16.2,16 7.8,16" fill={palette.accent} stroke={palette.ink} strokeWidth={strokeWidth * 0.65} strokeLinejoin="round" />
        <line x1="12" y1="18.8" x2="12" y2="22.4" stroke={palette.ink} strokeWidth={strokeWidth * 1.1} strokeLinecap="round" />
      </svg>
    );
  }
  if (suit === 'Cups') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <polygon points="3.2,4.4 20.8,4.4 12,20.2" fill={palette.primary} stroke={palette.ink} strokeWidth={strokeWidth} strokeLinejoin="round" />
        <polygon points="7.8,7.2 16.2,7.2 12,14.8" fill={palette.accent} stroke={palette.ink} strokeWidth={strokeWidth * 0.55} strokeLinejoin="round" />
        <line x1="6.8" y1="21" x2="17.2" y2="21" stroke={palette.ink} strokeWidth={strokeWidth} strokeLinecap="round" />
      </svg>
    );
  }
  if (suit === 'Swords') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <polygon points="12,2 20,12 12,22 4,12" fill={palette.primary} stroke={palette.ink} strokeWidth={strokeWidth} strokeLinejoin="round" />
        <line x1="5.6" y1="12" x2="18.4" y2="12" stroke={palette.accent} strokeWidth={strokeWidth * 1.1} />
        <line x1="12" y1="4.8" x2="12" y2="19.2" stroke="#F5EDE0" strokeWidth={strokeWidth * 0.85} />
      </svg>
    );
  }
  if (suit === 'Disks') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <circle cx="12" cy="12" r="9.2" fill={palette.primary} stroke={palette.ink} strokeWidth={strokeWidth} />
        <polygon points="12,5 19,12 12,19 5,12" fill={palette.accent} stroke={palette.ink} strokeWidth={strokeWidth * 0.65} />
        <circle cx="12" cy="12" r="2.2" fill={palette.ink} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <polygon points="12,2.5 21.5,12 12,21.5 2.5,12" fill="#B8964A" stroke="#1A1511" strokeWidth={strokeWidth} />
      <circle cx="12" cy="12" r="3" fill="#1A1511" />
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
  if (isMajorArcana) {
    const heroPlate = THOTH_MAJOR_PLATES[rankValue];
    if (heroPlate) {
      const needsBleedCrop = RASTER_BLEED_INDICES.has(rankValue);
      return (
        <div className="relative h-full w-full overflow-hidden">
          <img
            src={heroPlate}
            alt={`Deco Major Arcana ${rankValue}`}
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
          <img
            src={courtPlate.src}
            alt={courtPlate.alt}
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
          <img
            src={acePlate.src}
            alt={acePlate.alt}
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
