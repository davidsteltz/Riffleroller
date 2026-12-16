import React, { useId } from 'react';
import { Lock } from 'lucide-react';
import type { DieFinish, DieInstance } from '../engine/diceEngine';

export type DiceMaterialPreset = 'mixed' | 'ivory' | 'brass' | 'obsidian';

export const DICE_MATERIAL_OPTIONS: Array<{ id: DiceMaterialPreset; label: string; swatch: string }> = [
  { id: 'mixed', label: 'Classic', swatch: '#1F6B4E' },
  { id: 'ivory', label: 'Ivory', swatch: '#F5EEDB' },
  { id: 'brass', label: 'Brass', swatch: '#C99B4E' },
  { id: 'obsidian', label: 'Obsidian', swatch: '#1C1F24' },
];

interface DiePalette {
  hi: string;
  fill: string;
  shade: string;
  stroke: string;
  ink: string;
  accent: string;
  specularOpacity: number;
}

const FINISH_PALETTES: Record<DieFinish | 'brass', DiePalette> = {
  ivory: {
    hi: '#FFFDF7',
    fill: '#F7F0DE',
    shade: '#D9CBAE',
    stroke: '#BBA984',
    ink: '#1A1C1E',
    accent: '#A91F25',
    specularOpacity: 0.48,
  },
  brass: {
    hi: '#F6DF9F',
    fill: '#C99A49',
    shade: '#7E581D',
    stroke: '#F0CF84',
    ink: '#1A1207',
    accent: '#3F140A',
    specularOpacity: 0.56,
  },
  emerald: {
    hi: '#2E8764',
    fill: '#18543C',
    shade: '#0B2D1F',
    stroke: '#64AD8E',
    ink: '#FAF7F0',
    accent: '#E2B86B',
    specularOpacity: 0.34,
  },
  obsidian: {
    hi: '#454A54',
    fill: '#202328',
    shade: '#0C0E11',
    stroke: '#D2A65B',
    ink: '#F6E4BA',
    accent: '#E2B86B',
    specularOpacity: 0.38,
  },
  amber: {
    hi: '#E59D4B',
    fill: '#B06A22',
    shade: '#6A3B0B',
    stroke: '#F0C284',
    ink: '#FFFBF2',
    accent: '#FFE5B2',
    specularOpacity: 0.4,
  },
  crimson: {
    hi: '#C7444A',
    fill: '#8B2328',
    shade: '#4D0E12',
    stroke: '#DF8B8F',
    ink: '#FAF7F0',
    accent: '#F6E7C1',
    specularOpacity: 0.36,
  },
  cobalt: {
    hi: '#3C6BB0',
    fill: '#1F3F73',
    shade: '#0F2140',
    stroke: '#89ACE2',
    ink: '#F7FAFF',
    accent: '#E2B86B',
    specularOpacity: 0.38,
  },
  slate: {
    hi: '#647587',
    fill: '#3B4652',
    shade: '#1D242C',
    stroke: '#A3B3C2',
    ink: '#F5F7FA',
    accent: '#E2B86B',
    specularOpacity: 0.36,
  },
  plum: {
    hi: '#8F4D7B',
    fill: '#5B294D',
    shade: '#2E1126',
    stroke: '#DFB67E',
    ink: '#FAF4EA',
    accent: '#F0C77B',
    specularOpacity: 0.4,
  },
};

const D6_PIP_COORDS: Record<number, Array<[number, number]>> = {
  1: [[40, 40]],
  2: [
    [25, 25],
    [55, 55],
  ],
  3: [
    [24, 24],
    [40, 40],
    [56, 56],
  ],
  4: [
    [25, 25],
    [55, 25],
    [25, 55],
    [55, 55],
  ],
  5: [
    [24, 24],
    [56, 24],
    [40, 40],
    [24, 56],
    [56, 56],
  ],
  6: [
    [25, 22],
    [55, 22],
    [25, 40],
    [55, 40],
    [25, 58],
    [55, 58],
  ],
};

interface DieVisualProps {
  die: DieInstance;
  materialPreset: DiceMaterialPreset;
  transientValue?: number;
  isShaking: boolean;
  isRolling: boolean;
  onToggleHold: () => void;
}

export const DieVisual: React.FC<DieVisualProps> = ({
  die,
  materialPreset,
  transientValue,
  isShaking,
  isRolling,
  onToggleHold,
}) => {
  const uid = useId().replace(/:/g, '');
  const gradBodyId = `die-body-${uid}`;
  const gradSheenId = `die-sheen-${uid}`;

  const palette =
    materialPreset === 'mixed'
      ? FINISH_PALETTES[die.finish]
      : FINISH_PALETTES[materialPreset];

  const activeValue = transientValue ?? die.value;
  const isMaxCrit = !transientValue && die.sides >= 10 && activeValue === die.sides;
  const displayValue = die.sides === 100 ? String(activeValue).padStart(2, '0') : String(activeValue);
  const isAirborne = (isShaking || isRolling) && !die.held;

  const renderShape = () => {
    switch (die.sides) {
      case 2:
        return (
          <>
            <circle
              cx="40"
              cy="40"
              r="31"
              fill={`url(#${gradBodyId})`}
              stroke={palette.stroke}
              strokeWidth="2.4"
            />
            <circle
              cx="40"
              cy="40"
              r="25"
              fill="none"
              stroke={palette.stroke}
              strokeWidth="1.2"
              strokeDasharray="3 2.5"
              opacity="0.72"
            />
            <path
              d="M16,28 A27,27 0 0,1 62,22 Q40,32 16,44 Z"
              fill={`url(#${gradSheenId})`}
              opacity={palette.specularOpacity}
            />
          </>
        );
      case 4:
        return (
          <>
            <polygon
              points="40,7 72,66 8,66"
              fill={`url(#${gradBodyId})`}
              stroke={palette.stroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polygon points="40,7 72,66 40,51" fill={palette.shade} opacity="0.46" />
            <polygon points="40,7 40,51 11,64" fill={`url(#${gradSheenId})`} opacity={palette.specularOpacity} />
            <line x1="40" y1="7" x2="40" y2="51" stroke={palette.stroke} strokeWidth="1.1" opacity="0.58" />
          </>
        );
      case 6:
        return (
          <>
            <rect
              x="10"
              y="10"
              width="60"
              height="60"
              rx="13"
              fill={`url(#${gradBodyId})`}
              stroke={palette.stroke}
              strokeWidth="2.3"
            />
            <rect
              x="14.5"
              y="14.5"
              width="51"
              height="51"
              rx="9.5"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1"
              opacity={palette.specularOpacity * 0.55}
            />
            <path
              d="M15,24 Q15,14 25,14 L56,14 Q36,24 15,44 Z"
              fill={`url(#${gradSheenId})`}
              opacity={palette.specularOpacity}
            />
            {(D6_PIP_COORDS[activeValue] ?? D6_PIP_COORDS[1]).map(([cx, cy], idx) => (
              <g key={idx}>
                <circle cx={cx} cy={cy + 0.8} r="5.1" fill="#FFFFFF" opacity="0.18" />
                <circle
                  cx={cx}
                  cy={cy}
                  r="5.0"
                  fill={activeValue === 1 ? palette.accent : palette.ink}
                />
              </g>
            ))}
          </>
        );
      case 8:
        return (
          <>
            <polygon
              points="40,6 72,40 40,74 8,40"
              fill={`url(#${gradBodyId})`}
              stroke={palette.stroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polygon points="40,6 72,40 40,40" fill={palette.shade} opacity="0.42" />
            <polygon points="40,40 72,40 40,74" fill={palette.shade} opacity="0.28" />
            <polygon points="40,6 40,40 8,40" fill={`url(#${gradSheenId})`} opacity={palette.specularOpacity} />
            <polygon points="40,18 59,40 40,62 21,40" fill="none" stroke={palette.stroke} strokeWidth="1.1" opacity="0.6" />
          </>
        );
      case 10:
      case 100:
        return (
          <>
            <polygon
              points="40,6 71,33 58,70 22,70 9,33"
              fill={`url(#${gradBodyId})`}
              stroke={palette.stroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polygon points="40,6 71,33 40,50" fill={palette.shade} opacity="0.42" />
            <polygon points="40,50 71,33 58,70" fill={palette.shade} opacity="0.28" />
            <polygon points="40,6 40,50 9,33" fill={`url(#${gradSheenId})`} opacity={palette.specularOpacity} />
            <line x1="40" y1="6" x2="40" y2="50" stroke={palette.stroke} strokeWidth="1" opacity="0.5" />
          </>
        );
      case 12:
        return (
          <>
            <polygon
              points="40,6 64,15 74,40 64,65 40,74 16,65 6,40 16,15"
              fill={`url(#${gradBodyId})`}
              stroke={palette.stroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polygon
              points="40,6 64,15 40,19 16,15"
              fill={`url(#${gradSheenId})`}
              opacity={palette.specularOpacity}
            />
            <polygon
              points="40,19 59,33 52,56 28,56 21,33"
              fill={palette.shade}
              opacity="0.32"
              stroke={palette.stroke}
              strokeWidth="1.25"
            />
          </>
        );
      case 20:
        return (
          <>
            <polygon
              points="40,5 70,22 70,58 40,75 10,58 10,22"
              fill={`url(#${gradBodyId})`}
              stroke={palette.stroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polygon points="40,5 70,22 62,55 40,15" fill={palette.shade} opacity="0.32" />
            <polygon points="40,5 40,15 18,55 10,22" fill={`url(#${gradSheenId})`} opacity={palette.specularOpacity} />
            <polygon
              points="40,15 62,55 18,55"
              fill={palette.shade}
              opacity="0.24"
              stroke={palette.stroke}
              strokeWidth="1.35"
            />
            <line x1="40" y1="5" x2="40" y2="15" stroke={palette.stroke} strokeWidth="1.1" opacity="0.62" />
            <line x1="70" y1="22" x2="62" y2="55" stroke={palette.stroke} strokeWidth="1.1" opacity="0.62" />
            <line x1="10" y1="22" x2="18" y2="55" stroke={palette.stroke} strokeWidth="1.1" opacity="0.62" />
          </>
        );
      default:
        // Custom polyhedron (d3, d5, d7, d24, d30, d1000, etc.): bespoke 10-facet jewel medallion
        return (
          <>
            <polygon
              points="40,5 60,11 73,29 73,51 60,69 40,75 20,69 7,51 7,29 20,11"
              fill={`url(#${gradBodyId})`}
              stroke={palette.stroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polygon points="40,5 60,11 73,29 58,34 40,17" fill={palette.shade} opacity="0.26" />
            <polygon points="40,5 40,17 22,34 7,29 20,11" fill={`url(#${gradSheenId})`} opacity={palette.specularOpacity} />
            <polygon
              points="40,17 58,26 62,46 50,62 30,62 18,46 22,26"
              fill={palette.shade}
              opacity="0.22"
              stroke={palette.stroke}
              strokeWidth="1.15"
            />
          </>
        );
    }
  };

  return (
    <button
      type="button"
      onClick={onToggleHold}
      aria-pressed={die.held}
      aria-label={`d${die.sides} showing ${die.value}${die.held ? ', held' : ''}. Press to ${die.held ? 'release' : 'hold'} die.`}
      className={`group relative flex h-[86px] w-[80px] flex-col items-center justify-center rounded-xl transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D2E22] ${
        die.held ? 'scale-105' : 'hover:scale-105'
      }`}
    >
      {/* Dynamic Felt Ground Shadow that lifts, widens, and softens during cup shake & cast bounce */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[18px] h-4 w-12 rounded-full bg-black/55 blur-[5px] transition-all duration-200"
        style={{
          transform: isAirborne
            ? 'translate3d(4px, 8px, 0) scale(1.24, 0.85)'
            : die.held
              ? 'translate3d(0, 1px, 0) scale(1.04, 0.92)'
              : 'translate3d(1px, 2px, 0) scale(0.95, 0.88)',
          opacity: isAirborne ? 0.36 : 0.65,
        }}
      />

      {/* Die Body with Physical Bounce Hop on Cast */}
      <div className={isRolling && !die.held ? 'die-bounce-hop' : ''}>
        <div
          className={`relative flex h-[72px] w-[72px] items-center justify-center drop-shadow-[0_6px_10px_rgba(0,0,0,0.42)] transition-transform ${
            isRolling ? 'duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]' : 'duration-200'
          }`}
          style={{
            transform: `rotate(${isShaking && !die.held ? die.rotation + 18 : die.rotation}deg) scale(${
              isShaking && !die.held ? 0.95 : 1
            })`,
          }}
        >
          <svg viewBox="0 0 80 80" className="h-full w-full overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id={gradBodyId} x1="12%" y1="8%" x2="88%" y2="92%">
                <stop offset="0%" stopColor={palette.hi} />
                <stop offset="48%" stopColor={palette.fill} />
                <stop offset="100%" stopColor={palette.shade} />
              </linearGradient>
              <linearGradient id={gradSheenId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
                <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>
            </defs>

            {renderShape()}

            {die.sides !== 6 && (
              <text
                x="40"
                y={die.sides === 4 ? '52' : displayValue.length >= 4 ? '44' : '46'}
                textAnchor="middle"
                fill={isMaxCrit ? '#F5C463' : palette.ink}
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
                fontSize={
                  displayValue.length >= 4
                    ? '13'
                    : displayValue.length === 3
                      ? '16'
                      : die.sides === 100
                        ? '17'
                        : '20'
                }
                style={{
                  filter:
                    materialPreset === 'ivory' || materialPreset === 'brass'
                      ? 'none'
                      : 'drop-shadow(0 1px 1px rgba(0,0,0,0.5))',
                }}
              >
                {displayValue}
              </text>
            )}
          </svg>
        </div>
      </div>

      {/* Quiet label beneath die (never color-only state signaling) */}
      <span className="mt-0.5 flex items-center gap-1 text-[11px] font-mono text-[#E8DFC8] tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
        {die.held && <Lock className="h-2.5 w-2.5 text-[#C89B54]" aria-hidden="true" />}
        <span>d{die.sides}</span>
        {die.held && <span className="text-[#C89B54]">Held</span>}
      </span>
    </button>
  );
};
