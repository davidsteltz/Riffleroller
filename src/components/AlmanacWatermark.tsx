import React, { useMemo } from 'react';

interface AlmanacWatermarkProps {
  /** 'banner' for the horizontal Gallery broadside card; 'sheet' for the tall Full Proof modal */
  variant: 'banner' | 'sheet';
  /** Optional YYYY-MM-DD date key to orient the solar ecliptic alidade for that day of the year */
  dateKey?: string;
}

const ROMAN_HOURS = [
  'XII',
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
] as const;

/**
 * Computes an approximate ecliptic solar angle (degrees) from YYYY-MM-DD
 * so the engraved astrolabe alidade subtly advances across the year.
 */
function getSolarAlidadeAngle(dateKey?: string): number {
  let d = new Date();
  if (dateKey) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey.trim());
    if (match) {
      d = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0);
    }
  }
  const startOfYear = new Date(d.getFullYear(), 0, 1, 12, 0, 0);
  const dayOfYear = Math.floor((d.getTime() - startOfYear.getTime()) / 86_400_000) + 1;
  // Vernal equinox (~day 80) sits at 0°; keep angle cleanly normalized
  return (((dayOfYear - 80) / 365.25) * 360 + 360) % 360;
}

/**
 * Renders one of 8 classic engraved lunar phase glyphs at (cx, cy).
 * phaseIndex 0..7 = New, Waxing Crescent, First Quarter, Waxing Gibbous,
 * Full, Waning Gibbous, Last Quarter, Waning Crescent.
 */
const LunarGlyph: React.FC<{ cx: number; cy: number; r: number; phaseIndex: number }> = ({
  cx,
  cy,
  r,
  phaseIndex,
}) => {
  const top = cy - r;
  const bot = cy + r;
  const rxInner = r * 0.48;

  // Outline ring for all phases
  let fillPath: string | null = null;
  switch (phaseIndex) {
    case 0: // New moon (filled dark disc)
      fillPath = `M ${cx} ${top} A ${r} ${r} 0 1 0 ${cx} ${bot} A ${r} ${r} 0 1 0 ${cx} ${top} Z`;
      break;
    case 1: // Waxing crescent (lit right sliver -> shade left majority)
      fillPath = `M ${cx} ${top} A ${r} ${r} 0 1 0 ${cx} ${bot} A ${rxInner} ${r} 0 0 0 ${cx} ${top} Z`;
      break;
    case 2: // First quarter (shade left half)
      fillPath = `M ${cx} ${top} A ${r} ${r} 0 1 0 ${cx} ${bot} Z`;
      break;
    case 3: // Waxing gibbous (shade thin left crescent)
      fillPath = `M ${cx} ${top} A ${r} ${r} 0 1 0 ${cx} ${bot} A ${rxInner} ${r} 0 0 1 ${cx} ${top} Z`;
      break;
    case 4: // Full moon (open ring with tiny center dot)
      fillPath = null;
      break;
    case 5: // Waning gibbous (shade thin right crescent)
      fillPath = `M ${cx} ${top} A ${r} ${r} 0 1 1 ${cx} ${bot} A ${rxInner} ${r} 0 0 0 ${cx} ${top} Z`;
      break;
    case 6: // Last quarter (shade right half)
      fillPath = `M ${cx} ${top} A ${r} ${r} 0 1 1 ${cx} ${bot} Z`;
      break;
    case 7: // Waning crescent (shade right majority)
      fillPath = `M ${cx} ${top} A ${r} ${r} 0 1 1 ${cx} ${bot} A ${rxInner} ${r} 0 0 1 ${cx} ${top} Z`;
      break;
  }

  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="currentColor" strokeWidth="1.05" />
      {fillPath ? (
        <path d={fillPath} fill="currentColor" fillOpacity="0.65" />
      ) : (
        <circle cx={cx} cy={cy} r={r * 0.22} fill="currentColor" fillOpacity="0.55" />
      )}
    </g>
  );
};

/**
 * Engraved copperplate astrolabe, horological dial, and lunar-phase watermark
 * designed for subtle cotton-rag broadside sheets. Purely decorative (aria-hidden).
 */
export const AlmanacWatermark: React.FC<AlmanacWatermarkProps> = ({ variant, dateKey }) => {
  const alidadeAngle = useMemo(() => getSolarAlidadeAngle(dateKey), [dateKey]);

  const ticks = useMemo(() => {
    const items: Array<{ x1: number; y1: number; x2: number; y2: number; major: boolean; mid: boolean }> = [];
    for (let i = 0; i < 72; i += 1) {
      const deg = i * 5;
      const rad = ((deg - 90) * Math.PI) / 180;
      const major = i % 6 === 0; // every 30° (12 houses/hours)
      const mid = !major && i % 3 === 0; // every 15°
      const rOuter = 274;
      const rInner = major ? 254 : mid ? 261 : 267;
      items.push({
        x1: 300 + Math.cos(rad) * rInner,
        y1: 300 + Math.sin(rad) * rInner,
        x2: 300 + Math.cos(rad) * rOuter,
        y2: 300 + Math.sin(rad) * rOuter,
        major,
        mid,
      });
    }
    return items;
  }, []);

  const hourMarks = useMemo(
    () =>
      ROMAN_HOURS.map((label, idx) => {
        const deg = idx * 30;
        const rad = ((deg - 90) * Math.PI) / 180;
        const r = 240;
        return {
          label,
          x: 300 + Math.cos(rad) * r,
          y: 300 + Math.sin(rad) * r,
          deg,
        };
      }),
    []
  );

  const lunarNodes = useMemo(
    () =>
      Array.from({ length: 8 }, (_, idx) => {
        const deg = idx * 45;
        const rad = ((deg - 90) * Math.PI) / 180;
        const r = 186;
        return {
          idx,
          cx: 300 + Math.cos(rad) * r,
          cy: 300 + Math.sin(rad) * r,
        };
      }),
    []
  );

  // Subtle 8-point horological compass star path centered at (300, 300)
  const compassStarPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i < 16; i += 1) {
      const rad = ((i * 22.5 - 90) * Math.PI) / 180;
      const r = i % 4 === 0 ? 74 : i % 2 === 0 ? 48 : 16;
      const x = (300 + Math.cos(rad) * r).toFixed(2);
      const y = (300 + Math.sin(rad) * r).toFixed(2);
      pts.push(`${i === 0 ? 'M' : 'L'} ${x} ${y}`);
    }
    return `${pts.join(' ')} Z`;
  }, []);

  const isBanner = variant === 'banner';

  return (
    <div
      aria-hidden="true"
      data-testid={`almanac-watermark-${variant}`}
      className={`pointer-events-none absolute inset-0 select-none overflow-hidden ${
        isBanner ? 'rounded-2xl' : 'rounded-xl'
      }`}
    >
      {/* Subtle engraved corner quadrant arcs (frame the paper inside the inner rule) */}
      <svg
        viewBox="0 0 100 100"
        className={`absolute h-14 w-14 text-[#7A5B24] opacity-[0.14] ${
          isBanner ? 'left-3 top-3' : 'left-4 top-4'
        }`}
        fill="none"
      >
        <path d="M 8 56 A 48 48 0 0 0 56 8" stroke="currentColor" strokeWidth="1" />
        <path d="M 8 36 A 28 28 0 0 0 36 8" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 3" />
        <line x1="8" y1="8" x2="26" y2="26" stroke="currentColor" strokeWidth="0.7" />
        <circle cx="8" cy="8" r="2.2" fill="currentColor" />
      </svg>
      <svg
        viewBox="0 0 100 100"
        className={`absolute h-14 w-14 -scale-x-100 text-[#7A5B24] opacity-[0.14] ${
          isBanner ? 'right-3 top-3' : 'right-4 top-4'
        }`}
        fill="none"
      >
        <path d="M 8 56 A 48 48 0 0 0 56 8" stroke="currentColor" strokeWidth="1" />
        <path d="M 8 36 A 28 28 0 0 0 36 8" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 3" />
        <line x1="8" y1="8" x2="26" y2="26" stroke="currentColor" strokeWidth="0.7" />
        <circle cx="8" cy="8" r="2.2" fill="currentColor" />
      </svg>
      <svg
        viewBox="0 0 100 100"
        className={`absolute h-14 w-14 -scale-y-100 text-[#7A5B24] opacity-[0.14] ${
          isBanner ? 'bottom-3 left-3' : 'bottom-4 left-4'
        }`}
        fill="none"
      >
        <path d="M 8 56 A 48 48 0 0 0 56 8" stroke="currentColor" strokeWidth="1" />
        <path d="M 8 36 A 28 28 0 0 0 36 8" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 3" />
        <line x1="8" y1="8" x2="26" y2="26" stroke="currentColor" strokeWidth="0.7" />
        <circle cx="8" cy="8" r="2.2" fill="currentColor" />
      </svg>
      <svg
        viewBox="0 0 100 100"
        className={`absolute h-14 w-14 -scale-x-100 -scale-y-100 text-[#7A5B24] opacity-[0.14] ${
          isBanner ? 'bottom-3 right-3' : 'bottom-4 right-4'
        }`}
        fill="none"
      >
        <path d="M 8 56 A 48 48 0 0 0 56 8" stroke="currentColor" strokeWidth="1" />
        <path d="M 8 36 A 28 28 0 0 0 36 8" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 3" />
        <line x1="8" y1="8" x2="26" y2="26" stroke="currentColor" strokeWidth="0.7" />
        <circle cx="8" cy="8" r="2.2" fill="currentColor" />
      </svg>

      {/* Primary Astrolabe & Lunar Horologium Plate */}
      <svg
        viewBox="0 0 600 600"
        fill="none"
        className={
          isBanner
            ? 'absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 text-[#7A5B24] opacity-[0.075] lg:left-[72%] lg:h-[580px] lg:w-[580px]'
            : 'absolute left-1/2 top-[44%] h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 text-[#7A5B24] opacity-[0.065] sm:h-[600px] sm:w-[600px]'
        }
      >
        {/* Outer double bezel rings */}
        <circle cx="300" cy="300" r="284" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="300" cy="300" r="274" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="300" cy="300" r="254" stroke="currentColor" strokeWidth="0.9" />
        <circle cx="300" cy="300" r="224" stroke="currentColor" strokeWidth="0.9" />

        {/* Graduated 5° horological bezel ticks */}
        {ticks.map((t, i) => (
          <line
            key={i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke="currentColor"
            strokeWidth={t.major ? '1.35' : t.mid ? '0.9' : '0.65'}
          />
        ))}

        {/* 12 Roman horological numerals along the outer chapter ring */}
        {hourMarks.map((h) => (
          <text
            key={h.label}
            x={h.x}
            y={h.y}
            textAnchor="middle"
            dominantBaseline="central"
            transform={`rotate(${h.deg} ${h.x} ${h.y})`}
            fill="currentColor"
            fontSize="12"
            fontFamily="Georgia, 'Times New Roman', serif"
            letterSpacing="0.08em"
          >
            {h.label}
          </text>
        ))}

        {/* 12 celestial house spokes (faint dashed radials) */}
        {hourMarks.map((h, i) => {
          const rad = ((i * 30 - 90) * Math.PI) / 180;
          const x1 = 300 + Math.cos(rad) * 86;
          const y1 = 300 + Math.sin(rad) * 86;
          const x2 = 300 + Math.cos(rad) * 224;
          const y2 = 300 + Math.sin(rad) * 224;
          const isCardinal = i % 3 === 0;
          return (
            <line
              key={`spoke-${i}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth={isCardinal ? '1.1' : '0.65'}
              strokeDasharray={isCardinal ? undefined : '3 5'}
            />
          );
        })}

        {/* Lunar orbital track + 8 engraved phases of the moon */}
        <circle
          cx="300"
          cy="300"
          r="186"
          stroke="currentColor"
          strokeWidth="0.85"
          strokeDasharray="2 4"
        />
        {lunarNodes.map((n) => (
          <LunarGlyph key={n.idx} cx={n.cx} cy={n.cy} r={8.5} phaseIndex={n.idx} />
        ))}

        {/* Offset Ecliptic Rete Ring (classic astrolabe eccentricity) */}
        <g transform={`rotate(${alidadeAngle.toFixed(1)} 300 300)`}>
          <circle cx="300" cy="264" r="134" stroke="currentColor" strokeWidth="1.25" />
          <circle
            cx="300"
            cy="264"
            r="124"
            stroke="currentColor"
            strokeWidth="0.7"
            strokeDasharray="4 4"
          />
          {/* Sighting Alidade (horological needle oriented to solar longitude) */}
          <line x1="300" y1="68" x2="300" y2="532" stroke="currentColor" strokeWidth="1.15" />
          {/* Solar pointer finial at north end of alidade */}
          <polygon points="300,56 294,74 300,69 306,74" fill="currentColor" />
          <circle cx="300" cy="130" r="6" fill="none" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="300" cy="130" r="2" fill="currentColor" />
          {/* Counterweight crescent at south end of alidade */}
          <circle cx="300" cy="524" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.1" />
        </g>

        {/* Inner Tropic & Equator Astrolabe Arcs */}
        <circle cx="300" cy="300" r="142" stroke="currentColor" strokeWidth="0.85" />
        <circle
          cx="300"
          cy="300"
          r="108"
          stroke="currentColor"
          strokeWidth="0.75"
          strokeDasharray="5 3"
        />
        <circle cx="300" cy="300" r="86" stroke="currentColor" strokeWidth="1.1" />

        {/* Central 8-point horological compass rose & astrolabe pin */}
        <path
          d={compassStarPath}
          stroke="currentColor"
          strokeWidth="1.1"
          fill="currentColor"
          fillOpacity="0.12"
        />
        <circle cx="300" cy="300" r="14" stroke="currentColor" strokeWidth="1.2" fill="none" />
        <circle cx="300" cy="300" r="4.5" fill="currentColor" />
      </svg>
    </div>
  );
};
