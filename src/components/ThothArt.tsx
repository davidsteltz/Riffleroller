import React from 'react';
import foolPlate from '../assets/images/thoth_major_00_fool.webp';
import adjustmentPlate from '../assets/images/thoth_major_08_adjustment.webp';
import lustPlate from '../assets/images/thoth_major_11_lust.webp';
import artPlate from '../assets/images/thoth_major_14_art.webp';
import aeonPlate from '../assets/images/thoth_major_20_aeon.webp';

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
  8: adjustmentPlate,
  11: lustPlate,
  14: artPlate,
  20: aeonPlate,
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

const MAJOR_SVG_THEMES: Record<
  number,
  { bg: string; plane: string; ray: string; primary: string; secondary: string; motif: string }
> = {
  1: { bg: '#1D446B', plane: '#DF9E3C', ray: '#F5EDE0', primary: '#C44329', secondary: '#518772', motif: 'magus' },
  2: { bg: '#14385A', plane: '#518772', ray: '#E9DFC9', primary: '#B8964A', secondary: '#724658', motif: 'priestess' },
  3: { bg: '#724658', plane: '#DF9E3C', ray: '#F4E5D2', primary: '#518772', secondary: '#C44329', motif: 'empress' },
  4: { bg: '#C44329', plane: '#DF9E3C', ray: '#F5EDE0', primary: '#1D446B', secondary: '#724658', motif: 'emperor' },
  5: { bg: '#4E2E2B', plane: '#B8964A', ray: '#F5EDE0', primary: '#C44329', secondary: '#518772', motif: 'hierophant' },
  6: { bg: '#1D446B', plane: '#C44329', ray: '#DF9E3C', primary: '#518772', secondary: '#F5EDE0', motif: 'lovers' },
  7: { bg: '#1D3342', plane: '#DF9E3C', ray: '#518772', primary: '#C44329', secondary: '#B8964A', motif: 'chariot' },
  9: { bg: '#26232E', plane: '#B8964A', ray: '#DF9E3C', primary: '#518772', secondary: '#C44329', motif: 'hermit' },
  10: { bg: '#14385A', plane: '#DF9E3C', ray: '#C44329', primary: '#518772', secondary: '#F5EDE0', motif: 'fortune' },
  12: { bg: '#234946', plane: '#1D446B', ray: '#DF9E3C', primary: '#C44329', secondary: '#F5EDE0', motif: 'hanged' },
  13: { bg: '#1B1D24', plane: '#518772', ray: '#B8964A', primary: '#724658', secondary: '#C44329', motif: 'death' },
  15: { bg: '#3E2027', plane: '#B8964A', ray: '#C44329', primary: '#1D446B', secondary: '#DF9E3C', motif: 'devil' },
  16: { bg: '#2A1818', plane: '#C44329', ray: '#DF9E3C', primary: '#1D446B', secondary: '#F5EDE0', motif: 'tower' },
  17: { bg: '#102840', plane: '#518772', ray: '#F5EDE0', primary: '#DF9E3C', secondary: '#724658', motif: 'star' },
  18: { bg: '#2B1F3A', plane: '#724658', ray: '#DF9E3C', primary: '#1D446B', secondary: '#518772', motif: 'moon' },
  19: { bg: '#A63A22', plane: '#DF9E3C', ray: '#F6EFE0', primary: '#518772', secondary: '#1D446B', motif: 'sun' },
  21: { bg: '#142B40', plane: '#518772', ray: '#DF9E3C', primary: '#724658', secondary: '#C44329', motif: 'universe' },
};

const ThothMajorVectorPlate: React.FC<{ index: number }> = ({ index }) => {
  const theme = MAJOR_SVG_THEMES[index] ?? MAJOR_SVG_THEMES[1];
  const rays = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <svg viewBox="0 0 120 180" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x="0" y="0" width="120" height="180" fill={theme.bg} />
      {/* Faceted diagonal art-deco architectural planes */}
      <polygon points="0,0 120,0 74,180 0,180" fill={theme.plane} fillOpacity="0.16" />
      <polygon points="120,0 120,142 22,180 0,118" fill={theme.primary} fillOpacity="0.18" />
      <polygon points="0,28 120,96 120,180 0,152" fill={theme.secondary} fillOpacity="0.14" />

      {/* Radial lithograph sun-rays */}
      <g transform="translate(60,82)" opacity="0.28">
        {rays.map((deg) => (
          <line
            key={deg}
            x1="0"
            y1="0"
            x2={Math.cos((deg * Math.PI) / 180) * 110}
            y2={Math.sin((deg * Math.PI) / 180) * 110}
            stroke={theme.ray}
            strokeWidth={deg % 60 === 0 ? 1.4 : 0.7}
          />
        ))}
      </g>

      {/* Outer interlocking sacred geometry */}
      <circle cx="60" cy="82" r="46" fill="none" stroke="#B8964A" strokeWidth="1" strokeOpacity="0.6" />
      <polygon points="60,22 104,98 16,98" fill="none" stroke="#F5EDE0" strokeWidth="0.7" strokeOpacity="0.34" />
      <polygon points="60,142 104,66 16,66" fill="none" stroke="#DF9E3C" strokeWidth="0.7" strokeOpacity="0.32" />

      {/* Motif-specific sculpted modernist centerpiece */}
      {theme.motif === 'magus' && (
        <g>
          <polygon points="60,30 88,82 60,134 32,82" fill="#DF9E3C" fillOpacity="0.92" stroke="#1A1511" strokeWidth="2" />
          <line x1="60" y1="18" x2="60" y2="148" stroke="#1A1511" strokeWidth="3.2" />
          <circle cx="60" cy="64" r="11" fill="#F5EDE0" stroke="#1A1511" strokeWidth="1.8" />
          <polygon points="60,86 76,120 44,120" fill="#C44329" stroke="#1A1511" strokeWidth="1.8" />
          <circle cx="34" cy="48" r="6" fill="#518772" stroke="#1A1511" strokeWidth="1.4" />
          <circle cx="86" cy="48" r="6" fill="#C44329" stroke="#1A1511" strokeWidth="1.4" />
        </g>
      )}
      {theme.motif === 'priestess' && (
        <g>
          <rect x="26" y="28" width="12" height="124" fill="#F5EDE0" stroke="#1A1511" strokeWidth="1.6" />
          <rect x="82" y="28" width="12" height="124" fill="#1A1511" stroke="#B8964A" strokeWidth="1.2" />
          <path d="M60 40a24 24 0 1 0 0 48 16 16 0 1 1 0-48z" fill="#DF9E3C" stroke="#1A1511" strokeWidth="1.8" />
          <polygon points="60,72 80,136 40,136" fill="#518772" stroke="#1A1511" strokeWidth="1.8" />
          <circle cx="60" cy="112" r="7" fill="#F5EDE0" stroke="#1A1511" strokeWidth="1.4" />
        </g>
      )}
      {theme.motif === 'empress' && (
        <g>
          <circle cx="60" cy="70" r="28" fill="#DF9E3C" stroke="#1A1511" strokeWidth="2" />
          <polygon points="60,42 82,118 38,118" fill="#518772" stroke="#1A1511" strokeWidth="1.8" />
          <polygon points="60,56 72,76 48,76" fill="#C44329" stroke="#1A1511" strokeWidth="1.4" />
          <path d="M36 124 Q60 152 84 124" fill="none" stroke="#F5EDE0" strokeWidth="2.4" />
          <circle cx="60" cy="134" r="7" fill="#B8964A" stroke="#1A1511" strokeWidth="1.5" />
        </g>
      )}
      {theme.motif === 'emperor' && (
        <g>
          <polygon points="28,140 60,34 92,140" fill="#1D446B" stroke="#1A1511" strokeWidth="2.2" />
          <polygon points="44,58 60,26 76,58" fill="#DF9E3C" stroke="#1A1511" strokeWidth="1.8" />
          <line x1="60" y1="58" x2="60" y2="140" stroke="#DF9E3C" strokeWidth="3.5" />
          <circle cx="60" cy="96" r="14" fill="#F5EDE0" stroke="#1A1511" strokeWidth="1.8" />
          <circle cx="60" cy="96" r="5" fill="#C44329" />
        </g>
      )}
      {theme.motif === 'hierophant' && (
        <g>
          <polygon points="24,144 60,24 96,144" fill="none" stroke="#DF9E3C" strokeWidth="2.2" />
          <rect x="40" y="54" width="40" height="82" fill="#C44329" stroke="#1A1511" strokeWidth="2" />
          <circle cx="60" cy="78" r="12" fill="#F5EDE0" stroke="#1A1511" strokeWidth="1.6" />
          <line x1="32" y1="108" x2="88" y2="108" stroke="#DF9E3C" strokeWidth="2.6" />
          <polygon points="60,88 72,130 48,130" fill="#518772" stroke="#1A1511" strokeWidth="1.6" />
        </g>
      )}
      {theme.motif === 'lovers' && (
        <g>
          <polygon points="24,132 58,48 58,132" fill="#C44329" stroke="#1A1511" strokeWidth="1.8" />
          <polygon points="96,132 62,48 62,132" fill="#518772" stroke="#1A1511" strokeWidth="1.8" />
          <circle cx="60" cy="52" r="18" fill="#DF9E3C" stroke="#1A1511" strokeWidth="1.8" />
          <polygon points="60,38 72,62 48,62" fill="#F5EDE0" stroke="#1A1511" strokeWidth="1.4" />
        </g>
      )}
      {theme.motif === 'chariot' && (
        <g>
          <rect x="28" y="64" width="64" height="62" fill="#B8964A" stroke="#1A1511" strokeWidth="2" />
          <polygon points="28,64 60,26 92,64" fill="#C44329" stroke="#1A1511" strokeWidth="2" />
          <circle cx="38" cy="134" r="14" fill="#1D446B" stroke="#DF9E3C" strokeWidth="2.2" />
          <circle cx="82" cy="134" r="14" fill="#F5EDE0" stroke="#1A1511" strokeWidth="2.2" />
          <polygon points="60,72 78,104 42,104" fill="#518772" stroke="#1A1511" strokeWidth="1.8" />
        </g>
      )}
      {theme.motif === 'hermit' && (
        <g>
          <polygon points="34,152 60,28 86,152" fill="#518772" fillOpacity="0.88" stroke="#1A1511" strokeWidth="2" />
          <circle cx="60" cy="70" r="19" fill="#DF9E3C" stroke="#1A1511" strokeWidth="2" />
          <polygon points="60,54 70,70 60,86 50,70" fill="#F5EDE0" stroke="#1A1511" strokeWidth="1.5" />
          <line x1="60" y1="90" x2="60" y2="152" stroke="#B8964A" strokeWidth="2.4" />
        </g>
      )}
      {theme.motif === 'fortune' && (
        <g>
          <circle cx="60" cy="84" r="40" fill="#DF9E3C" fillOpacity="0.92" stroke="#1A1511" strokeWidth="2.2" />
          <circle cx="60" cy="84" r="24" fill="#14385A" stroke="#F5EDE0" strokeWidth="1.8" />
          <polygon points="60,44 74,84 60,124 46,84" fill="#C44329" stroke="#1A1511" strokeWidth="1.6" />
          <circle cx="60" cy="84" r="8" fill="#F5EDE0" stroke="#1A1511" strokeWidth="1.6" />
        </g>
      )}
      {theme.motif === 'hanged' && (
        <g>
          <line x1="22" y1="36" x2="98" y2="36" stroke="#DF9E3C" strokeWidth="4" />
          <line x1="60" y1="36" x2="60" y2="132" stroke="#F5EDE0" strokeWidth="2.6" />
          <polygon points="34,76 86,76 60,142" fill="#C44329" stroke="#1A1511" strokeWidth="2" />
          <circle cx="60" cy="134" r="10" fill="#DF9E3C" stroke="#1A1511" strokeWidth="1.8" />
        </g>
      )}
      {theme.motif === 'death' && (
        <g>
          <polygon points="18,148 92,34 102,42 36,154" fill="#F5EDE0" stroke="#1A1511" strokeWidth="1.8" />
          <circle cx="60" cy="82" r="22" fill="#1A1511" stroke="#B8964A" strokeWidth="2" />
          <polygon points="60,52 78,108 42,108" fill="#724658" fillOpacity="0.9" stroke="#DF9E3C" strokeWidth="1.6" />
          <circle cx="60" cy="82" r="6" fill="#518772" />
        </g>
      )}
      {theme.motif === 'devil' && (
        <g>
          <polygon points="60,26 98,134 22,134" fill="#C44329" stroke="#1A1511" strokeWidth="2.2" />
          <path d="M36 52 Q60 18 84 52" fill="none" stroke="#DF9E3C" strokeWidth="4" strokeLinecap="round" />
          <circle cx="60" cy="96" r="18" fill="#1D446B" stroke="#DF9E3C" strokeWidth="2" />
          <polygon points="60,80 72,104 48,104" fill="#F5EDE0" stroke="#1A1511" strokeWidth="1.4" />
        </g>
      )}
      {theme.motif === 'tower' && (
        <g>
          <rect x="42" y="54" width="36" height="96" fill="#724658" stroke="#1A1511" strokeWidth="2" />
          <polygon points="34,54 60,24 86,54" fill="#C44329" stroke="#1A1511" strokeWidth="2" />
          <polyline points="20,24 54,68 42,74 96,126" fill="none" stroke="#DF9E3C" strokeWidth="4.2" strokeLinejoin="round" />
          <circle cx="60" cy="96" r="7" fill="#F5EDE0" stroke="#1A1511" strokeWidth="1.5" />
        </g>
      )}
      {theme.motif === 'star' && (
        <g>
          <polygon
            points="60,24 68,54 98,46 76,72 96,98 66,92 60,124 54,92 24,98 44,72 22,46 52,54"
            fill="#DF9E3C"
            stroke="#1A1511"
            strokeWidth="1.8"
          />
          <circle cx="60" cy="74" r="12" fill="#F5EDE0" stroke="#1A1511" strokeWidth="1.6" />
          <path d="M22 140 Q42 126 60 140 T98 140" fill="none" stroke="#518772" strokeWidth="3.2" />
        </g>
      )}
      {theme.motif === 'moon' && (
        <g>
          <polygon points="24,148 50,62 60,148" fill="#1D446B" stroke="#1A1511" strokeWidth="1.8" />
          <polygon points="60,148 70,62 96,148" fill="#1D446B" stroke="#1A1511" strokeWidth="1.8" />
          <circle cx="60" cy="54" r="24" fill="#DF9E3C" stroke="#1A1511" strokeWidth="2" />
          <circle cx="68" cy="48" r="18" fill={theme.bg} />
          <path d="M18 146 Q60 122 102 146" fill="none" stroke="#518772" strokeWidth="2.6" />
        </g>
      )}
      {theme.motif === 'sun' && (
        <g>
          <circle cx="60" cy="78" r="34" fill="#DF9E3C" stroke="#1A1511" strokeWidth="2.2" />
          <circle cx="60" cy="78" r="22" fill="#F6EFE0" stroke="#1A1511" strokeWidth="1.8" />
          <circle cx="60" cy="78" r="9" fill="#C44329" />
          <polygon points="26,146 60,118 94,146" fill="#518772" stroke="#1A1511" strokeWidth="1.8" />
        </g>
      )}
      {theme.motif === 'universe' && (
        <g>
          <ellipse cx="60" cy="86" rx="44" ry="56" fill="none" stroke="#DF9E3C" strokeWidth="3" />
          <ellipse cx="60" cy="86" rx="33" ry="44" fill="#1D446B" fillOpacity="0.55" stroke="#518772" strokeWidth="1.6" />
          <polygon points="60,42 82,86 60,130 38,86" fill="#724658" stroke="#F5EDE0" strokeWidth="1.8" />
          <circle cx="60" cy="86" r="11" fill="#DF9E3C" stroke="#1A1511" strokeWidth="1.8" />
          <circle cx="20" cy="30" r="4" fill="#DF9E3C" />
          <circle cx="100" cy="30" r="4" fill="#518772" />
          <circle cx="20" cy="146" r="4" fill="#C44329" />
          <circle cx="100" cy="146" r="4" fill="#F5EDE0" />
        </g>
      )}
    </svg>
  );
};

const ThothCourtPlate: React.FC<{ suit: string; rankValue: number }> = ({ suit, rankValue }) => {
  const palette = THOTH_SUIT_COLORS[suit] ?? THOTH_SUIT_COLORS.Wands;
  const crown = rankValue === 14 ? 'knight' : rankValue === 13 ? 'queen' : rankValue === 12 ? 'prince' : 'princess';

  return (
    <svg viewBox="0 0 120 172" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x="0" y="0" width="120" height="172" fill={palette.wash} />
      {/* Faceted diagonal architectural backdrop */}
      <polygon points="0,0 120,0 120,76 0,130" fill={palette.primary} fillOpacity="0.16" />
      <polygon points="0,42 94,0 120,0 120,172 0,172" fill={palette.deep} fillOpacity="0.09" />
      <circle cx="60" cy="70" r="40" fill={palette.accent} fillOpacity="0.22" stroke={palette.ink} strokeWidth="0.9" strokeOpacity="0.35" />

      {/* Radial halo rays */}
      {Array.from({ length: 8 }, (_, i) => i * 45).map((deg) => (
        <line
          key={deg}
          x1="60"
          y1="70"
          x2={60 + Math.cos((deg * Math.PI) / 180) * 58}
          y2={70 + Math.sin((deg * Math.PI) / 180) * 58}
          stroke={palette.primary}
          strokeWidth="0.7"
          strokeOpacity="0.3"
        />
      ))}

      {/* Sculpted geometric figure mantle */}
      <polygon
        points={crown === 'knight' ? '20,156 60,72 100,156' : crown === 'queen' ? '26,156 44,82 76,82 94,156' : crown === 'prince' ? '22,156 54,78 96,136' : '32,156 60,84 88,156'}
        fill={palette.primary}
        stroke={palette.ink}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Faceted collar / armor plane */}
      <polygon points="40,104 60,84 80,104 60,132" fill={palette.accent} stroke={palette.ink} strokeWidth="1.6" />

      {/* Sculpted modernist head */}
      <polygon points="60,44 74,62 60,84 46,62" fill="#F5EDE0" stroke={palette.ink} strokeWidth="1.9" />
      <line x1="60" y1="44" x2="60" y2="84" stroke={palette.ink} strokeWidth="0.9" strokeOpacity="0.35" />

      {/* Dynamic rank crest */}
      {crown === 'knight' && (
        <polygon points="36,46 60,16 84,46 60,38" fill={palette.accent} stroke={palette.ink} strokeWidth="1.7" />
      )}
      {crown === 'queen' && (
        <>
          <circle cx="60" cy="34" r="14" fill="none" stroke={palette.ink} strokeWidth="1.8" />
          <polygon points="44,44 60,22 76,44" fill={palette.accent} stroke={palette.ink} strokeWidth="1.6" />
        </>
      )}
      {crown === 'prince' && (
        <polygon points="32,48 52,24 60,36 68,24 88,48" fill={palette.deep} stroke={palette.accent} strokeWidth="1.5" />
      )}
      {crown === 'princess' && (
        <polygon points="46,44 60,26 74,44" fill={palette.primary} stroke={palette.ink} strokeWidth="1.6" />
      )}

      {/* Suit emblem held at heart axis */}
      <g transform="translate(49,102)">
        <ThothSuitGlyph suit={suit} className="h-[22px] w-[22px]" strokeWidth={1.7} />
      </g>
    </svg>
  );
};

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
      return (
        <img
          src={heroPlate}
          alt={`Thoth Major Arcana ${rankValue}`}
          className="h-full w-full object-cover object-center"
          loading="lazy"
          decoding="async"
        />
      );
    }
    return <ThothMajorVectorPlate index={rankValue} />;
  }

  if (rankValue >= 11) {
    return <ThothCourtPlate suit={suit} rankValue={rankValue} />;
  }

  const palette = THOTH_SUIT_COLORS[suit] ?? THOTH_SUIT_COLORS.Wands;

  if (rankValue === 1) {
    return (
      <div className="relative h-full w-full overflow-hidden" style={{ backgroundColor: palette.wash }}>
        <svg viewBox="0 0 120 172" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <polygon points="0,0 120,0 120,172" fill={palette.primary} fillOpacity="0.14" />
          <polygon points="0,172 120,96 0,48" fill={palette.accent} fillOpacity="0.18" />
          {Array.from({ length: 16 }, (_, i) => i * 22.5).map((deg) => (
            <line
              key={deg}
              x1="60"
              y1="86"
              x2={60 + Math.cos((deg * Math.PI) / 180) * 90}
              y2={86 + Math.sin((deg * Math.PI) / 180) * 90}
              stroke={palette.primary}
              strokeWidth={deg % 45 === 0 ? 1.1 : 0.55}
              strokeOpacity="0.32"
            />
          ))}
          <circle cx="60" cy="86" r="36" fill="none" stroke="#B8964A" strokeWidth="1.2" strokeOpacity="0.8" />
          <polygon points="60,38 98,86 60,134 22,86" fill="none" stroke={palette.ink} strokeWidth="0.9" strokeOpacity="0.35" />
          <g transform="translate(32,58)">
            <ThothSuitGlyph suit={suit} className="h-[56px] w-[56px]" strokeWidth={1.6} />
          </g>
        </svg>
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

      {positions.map(([x, y], idx) => (
        <div
          key={`${idx}-${x}-${y}`}
          className="absolute -translate-x-1/2 -translate-y-1/2"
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
        <div className="pointer-events-none absolute inset-x-0 bottom-[3%] flex justify-center">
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
