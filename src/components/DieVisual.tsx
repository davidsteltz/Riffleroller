import React from 'react';
import { Lock } from 'lucide-react';
import type { DieFinish, DieInstance } from '../engine/diceEngine';

const FINISH_PALETTES: Record<
  DieFinish,
  { fill: string; shade: string; stroke: string; ink: string; accent: string }
> = {
  ivory: { fill: '#FAF5E8', shade: '#E7DEC8', stroke: '#C4B696', ink: '#1B1C1E', accent: '#B4252A' },
  emerald: { fill: '#19543D', shade: '#103A29', stroke: '#4C8B70', ink: '#FAF7F0', accent: '#C89B54' },
  obsidian: { fill: '#222428', shade: '#131518', stroke: '#C89B54', ink: '#F6E7C1', accent: '#C89B54' },
  amber: { fill: '#B06A22', shade: '#7E4912', stroke: '#E4B16E', ink: '#FFFBF2', accent: '#F6E7C1' },
  crimson: { fill: '#8B2328', shade: '#5F1418', stroke: '#D47B7F', ink: '#FAF7F0', accent: '#F6E7C1' },
  cobalt: { fill: '#1F3F73', shade: '#142A4F', stroke: '#7A9CD4', ink: '#F7FAFF', accent: '#C89B54' },
  slate: { fill: '#3B4652', shade: '#252D36', stroke: '#8E9EAD', ink: '#F5F7FA', accent: '#C89B54' },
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
  isShaking: boolean;
  isRolling: boolean;
  onToggleHold: () => void;
}

export const DieVisual: React.FC<DieVisualProps> = ({ die, isShaking, isRolling, onToggleHold }) => {
  const palette = FINISH_PALETTES[die.finish];
  const isMaxCrit = die.sides >= 10 && die.value === die.sides;
  const displayValue = die.sides === 100 ? String(die.value).padStart(2, '0') : String(die.value);

  const renderShape = () => {
    switch (die.sides) {
      case 4:
        return (
          <>
            <polygon points="40,7 72,66 8,66" fill={palette.fill} stroke={palette.stroke} strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="40,7 72,66 40,51" fill={palette.shade} opacity="0.48" />
            <line x1="40" y1="7" x2="40" y2="51" stroke={palette.stroke} strokeWidth="1.1" opacity="0.55" />
          </>
        );
      case 6:
        return (
          <>
            <rect x="10" y="10" width="60" height="60" rx="13" fill={palette.fill} stroke={palette.stroke} strokeWidth="2.5" />
            <rect x="15" y="15" width="50" height="50" rx="9" fill={palette.shade} opacity="0.24" />
            {(D6_PIP_COORDS[die.value] ?? D6_PIP_COORDS[1]).map(([cx, cy], idx) => (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r="5.2"
                fill={die.value === 1 ? palette.accent : palette.ink}
              />
            ))}
          </>
        );
      case 8:
        return (
          <>
            <polygon points="40,6 72,40 40,74 8,40" fill={palette.fill} stroke={palette.stroke} strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="40,6 72,40 40,40" fill={palette.shade} opacity="0.45" />
            <polygon points="40,40 72,40 40,74" fill={palette.shade} opacity="0.25" />
            <polygon points="40,18 59,40 40,62 21,40" fill="none" stroke={palette.stroke} strokeWidth="1" opacity="0.55" />
          </>
        );
      case 10:
      case 100:
        return (
          <>
            <polygon points="40,6 71,33 58,70 22,70 9,33" fill={palette.fill} stroke={palette.stroke} strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="40,6 71,33 40,50" fill={palette.shade} opacity="0.42" />
            <polygon points="40,50 71,33 58,70" fill={palette.shade} opacity="0.26" />
          </>
        );
      case 12:
        return (
          <>
            <polygon
              points="40,6 64,15 74,40 64,65 40,74 16,65 6,40 16,15"
              fill={palette.fill}
              stroke={palette.stroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <polygon
              points="40,19 59,33 52,56 28,56 21,33"
              fill={palette.shade}
              opacity="0.34"
              stroke={palette.stroke}
              strokeWidth="1.2"
            />
          </>
        );
      case 20:
      default:
        return (
          <>
            <polygon
              points="40,5 70,22 70,58 40,75 10,58 10,22"
              fill={palette.fill}
              stroke={palette.stroke}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <polygon
              points="40,15 62,55 18,55"
              fill={palette.shade}
              opacity="0.35"
              stroke={palette.stroke}
              strokeWidth="1.3"
            />
            <line x1="40" y1="5" x2="40" y2="15" stroke={palette.stroke} strokeWidth="1.1" opacity="0.6" />
            <line x1="70" y1="22" x2="62" y2="55" stroke={palette.stroke} strokeWidth="1.1" opacity="0.6" />
            <line x1="10" y1="22" x2="18" y2="55" stroke={palette.stroke} strokeWidth="1.1" opacity="0.6" />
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
      className={`group relative flex h-[78px] w-[78px] flex-col items-center justify-center rounded-xl transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D2E22] ${
        die.held ? 'scale-105' : 'hover:scale-105'
      }`}
    >
      <div
        className={`relative flex h-[72px] w-[72px] items-center justify-center drop-shadow-[0_9px_14px_rgba(0,0,0,0.48)] transition-transform ${
          isRolling ? 'duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]' : 'duration-200'
        }`}
        style={{
          transform: `rotate(${isShaking && !die.held ? die.rotation + 14 : die.rotation}deg) scale(${
            isShaking && !die.held ? 0.94 : 1
          })`,
        }}
      >
        <svg viewBox="0 0 80 80" className="h-full w-full overflow-visible" aria-hidden="true">
          {renderShape()}
          {die.sides !== 6 && (
            <text
              x="40"
              y={die.sides === 4 ? '52' : '46'}
              textAnchor="middle"
              fill={isMaxCrit ? '#F5C463' : palette.ink}
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
              fontSize={die.sides === 100 ? '17' : '20'}
            >
              {displayValue}
            </text>
          )}
        </svg>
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
