import React from 'react';
import type { DominoFinishId, DominoPosture, DominoTileSpec } from '../engine/dominoEngine';

type PipPoint = readonly [number, number];

const PIP_COORDS: Record<number, readonly PipPoint[]> = {
  0: [],
  1: [[50, 50]],
  2: [
    [25, 25],
    [75, 75],
  ],
  3: [
    [25, 25],
    [50, 50],
    [75, 75],
  ],
  4: [
    [25, 25],
    [75, 25],
    [25, 75],
    [75, 75],
  ],
  5: [
    [25, 25],
    [75, 25],
    [50, 50],
    [25, 75],
    [75, 75],
  ],
  6: [
    [25, 22],
    [75, 22],
    [25, 50],
    [75, 50],
    [25, 78],
    [75, 78],
  ],
  7: [
    [25, 21],
    [75, 21],
    [25, 50],
    [50, 50],
    [75, 50],
    [25, 79],
    [75, 79],
  ],
  8: [
    [24, 21],
    [50, 21],
    [76, 21],
    [24, 50],
    [76, 50],
    [24, 79],
    [50, 79],
    [76, 79],
  ],
  9: [
    [24, 22],
    [50, 22],
    [76, 22],
    [24, 50],
    [50, 50],
    [76, 50],
    [24, 78],
    [50, 78],
    [76, 78],
  ],
  10: [
    [24, 18],
    [50, 18],
    [76, 18],
    [24, 39.5],
    [76, 39.5],
    [24, 60.5],
    [76, 60.5],
    [24, 82],
    [50, 82],
    [76, 82],
  ],
  11: [
    [24, 18],
    [50, 18],
    [76, 18],
    [24, 39],
    [76, 39],
    [50, 50],
    [24, 61],
    [76, 61],
    [24, 82],
    [50, 82],
    [76, 82],
  ],
  12: [
    [24, 18],
    [50, 18],
    [76, 18],
    [24, 39.5],
    [50, 39.5],
    [76, 39.5],
    [24, 60.5],
    [50, 60.5],
    [76, 60.5],
    [24, 82],
    [50, 82],
    [76, 82],
  ],
};

const POLYCHROME_PIP_COLORS: Record<number, string> = {
  0: '#1D1D1B',
  1: '#1C4B82',
  2: '#1B5E3F',
  3: '#A32328',
  4: '#5B2B6E',
  5: '#A86214',
  6: '#1E2024',
  7: '#166068',
  8: '#821D3A',
  9: '#2C3375',
  10: '#8F5B16',
  11: '#3B4854',
  12: '#6B1726',
};

interface FinishPalette {
  faceBg: string;
  faceBorder: string;
  innerRim: string;
  backBg: string;
  backAccent: string;
  divider: string;
  pinFill: string;
  pinRim: string;
  pipHighlight: string;
  standingSide: string;
  standingTop: string;
  defaultPipColor: string;
}

const FINISH_PALETTES: Record<DominoFinishId, FinishPalette> = {
  bone: {
    faceBg: 'linear-gradient(155deg, #FAF5E7 0%, #F1E6CE 56%, #E2D2B1 100%)',
    faceBorder: '#8D7448',
    innerRim: 'rgba(130, 102, 58, 0.24)',
    backBg: 'linear-gradient(155deg, #EFE5CD 0%, #DDD0B0 100%)',
    backAccent: 'rgba(128, 96, 46, 0.45)',
    divider: '#544530',
    pinFill: '#CFA24E',
    pinRim: '#6B4B16',
    pipHighlight: 'rgba(255, 250, 236, 0.35)',
    standingSide: 'linear-gradient(180deg, #EDE2C8 0%, #CFC09B 100%)',
    standingTop: '#FAF5E7',
    defaultPipColor: '#1B1A17',
  },
  polychrome: {
    faceBg: 'linear-gradient(155deg, #FCF8EC 0%, #F3EAD4 56%, #E6D7B7 100%)',
    faceBorder: '#9A7D4A',
    innerRim: 'rgba(136, 104, 56, 0.24)',
    backBg: 'linear-gradient(155deg, #EFE5CD 0%, #DDD0B0 100%)',
    backAccent: 'rgba(146, 106, 48, 0.5)',
    divider: '#5B4932',
    pinFill: '#D4A854',
    pinRim: '#725118',
    pipHighlight: 'rgba(255, 252, 244, 0.35)',
    standingSide: 'linear-gradient(180deg, #EFE4CA 0%, #D2C29E 100%)',
    standingTop: '#FCF8EC',
    defaultPipColor: '#1D1D1B',
  },
  obsidian: {
    faceBg: 'linear-gradient(155deg, #252830 0%, #17191E 56%, #0F1115 100%)',
    faceBorder: '#C89B54',
    innerRim: 'rgba(216, 174, 100, 0.28)',
    backBg: 'linear-gradient(155deg, #1E2128 0%, #111318 100%)',
    backAccent: 'rgba(212, 170, 96, 0.45)',
    divider: '#C89B54',
    pinFill: '#E6C276',
    pinRim: '#735017',
    pipHighlight: 'rgba(0, 0, 0, 0.45)',
    standingSide: 'linear-gradient(180deg, #262932 0%, #13151A 100%)',
    standingTop: '#313540',
    defaultPipColor: '#F3DFB2',
  },
  porcelain: {
    faceBg: 'linear-gradient(155deg, #FAFBFD 0%, #EDF2F8 58%, #DDE6F1 100%)',
    faceBorder: '#3B5C8F',
    innerRim: 'rgba(40, 74, 132, 0.26)',
    backBg: 'linear-gradient(155deg, #ECF1F8 0%, #D8E2F0 100%)',
    backAccent: 'rgba(34, 68, 128, 0.42)',
    divider: '#23447A',
    pinFill: '#B6C4D8',
    pinRim: '#37517B',
    pipHighlight: 'rgba(255, 255, 255, 0.55)',
    standingSide: 'linear-gradient(180deg, #E8EEF6 0%, #C8D5E6 100%)',
    standingTop: '#FAFBFD',
    defaultPipColor: '#193B78',
  },
};

const PipField: React.FC<{
  count: number;
  finishId: DominoFinishId;
}> = ({ count, finishId }) => {
  const coords = PIP_COORDS[count] ?? [];
  const palette = FINISH_PALETTES[finishId];
  const color =
    finishId === 'polychrome'
      ? POLYCHROME_PIP_COLORS[count] ?? palette.defaultPipColor
      : palette.defaultPipColor;
  const radius = count >= 10 ? 6.2 : count >= 7 ? 7.2 : 8.8;

  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      {coords.map(([cx, cy], idx) => (
        <g key={idx}>
          <circle cx={cx} cy={cy + 1.4} r={radius} fill={palette.pipHighlight} />
          <circle cx={cx} cy={cy} r={radius} fill={color} />
        </g>
      ))}
    </svg>
  );
};

interface DominoTileVisualProps {
  tile: DominoTileSpec;
  finishId: DominoFinishId;
  faceUp?: boolean;
  posture?: DominoPosture;
  selected?: boolean;
  snappedGlow?: boolean;
  lifted?: boolean;
  widthPx?: number;
  heightPx?: number;
  className?: string;
}

export const DominoTileVisual: React.FC<DominoTileVisualProps> = ({
  tile,
  finishId,
  faceUp = true,
  posture = 'flat',
  selected = false,
  snappedGlow = false,
  lifted = false,
  widthPx = 42,
  heightPx = 84,
  className = '',
}) => {
  const palette = FINISH_PALETTES[finishId];

  // Upright standing 2.5D domino block for geometric trails & toppling cascades
  if (posture === 'standing') {
    const standingW = widthPx;
    const standingH = Math.round(widthPx * 0.62);
    return (
      <div
        className={`relative select-none rounded-[5px] transition-all duration-150 ${
          selected
            ? 'ring-2 ring-[#F2C974] shadow-[0_0_16px_rgba(242,201,116,0.5)]'
            : 'shadow-[0_10px_14px_rgba(0,0,0,0.58)]'
        } ${className}`}
        style={{
          width: standingW,
          height: standingH,
          background: palette.standingSide,
          border: `1.25px solid ${palette.faceBorder}`,
        }}
      >
        {/* Top carved rim showing upright thickness & facing edge */}
        <div
          className="absolute inset-x-[1px] top-[1px] h-[42%] rounded-t-[4px] border-b"
          style={{
            backgroundColor: palette.standingTop,
            borderColor: palette.innerRim,
          }}
        />
        {/* Brass spinner pin / center registration */}
        <div
          className="absolute left-1/2 top-[22%] h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border"
          style={{ backgroundColor: palette.pinFill, borderColor: palette.pinRim }}
        />
        {/* Subtle directional chevron on top face showing which way the tile tips */}
        <div
          className="absolute left-1/2 top-[68%] -translate-x-1/2 -translate-y-1/2 text-[7px] font-bold leading-none opacity-65"
          style={{ color: palette.divider }}
          aria-hidden="true"
        >
          ▲
        </div>
      </div>
    );
  }

  // Flat or Fallen 1:2 carved domino face / back
  return (
    <div
      className={`relative overflow-hidden rounded-[6px] select-none transition-[box-shadow,transform] duration-150 ${
        lifted
          ? 'shadow-[0_18px_30px_rgba(0,0,0,0.65)] scale-[1.06]'
          : snappedGlow
            ? 'ring-2 ring-[#F2C974] shadow-[0_0_18px_rgba(242,201,116,0.45)]'
            : selected
              ? 'ring-2 ring-[#E6C580] shadow-[0_10px_22px_rgba(0,0,0,0.52)]'
              : 'shadow-[0_6px_12px_rgba(0,0,0,0.46),inset_0_1px_0_rgba(255,255,255,0.22)]'
      } ${className}`}
      style={{
        width: widthPx,
        height: heightPx,
        background: faceUp ? palette.faceBg : palette.backBg,
        border: `1.25px solid ${palette.faceBorder}`,
      }}
    >
      {/* Subtle carved inner chamfer frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[2px] rounded-[4px] border"
        style={{ borderColor: palette.innerRim }}
      />

      {faceUp ? (
        <div className="relative flex h-full w-full flex-col justify-between p-[3px]">
          <div className="flex-1 min-h-0">
            <PipField count={tile.a} finishId={finishId} />
          </div>

          {/* Center dividing bar & brass/pewter spinner pin */}
          <div className="relative flex h-[4px] w-full items-center justify-center px-1">
            <div
              className="h-[1.25px] w-full rounded-full"
              style={{ backgroundColor: palette.divider, opacity: 0.72 }}
            />
            <span
              aria-hidden="true"
              className="absolute h-[5px] w-[5px] rounded-full border shadow-xs"
              style={{
                backgroundColor: palette.pinFill,
                borderColor: palette.pinRim,
              }}
            />
          </div>

          <div className="flex-1 min-h-0">
            <PipField count={tile.b} finishId={finishId} />
          </div>
        </div>
      ) : (
        /* Face-Down Carved Back with Filigree Lozenge & Brass Center Pin */
        <div className="relative flex h-full w-full items-center justify-center p-1.5">
          <div
            className="flex h-full w-full items-center justify-center rounded-[4px] border"
            style={{ borderColor: palette.backAccent }}
          >
            <svg viewBox="0 0 24 48" className="h-[72%] w-[72%]" aria-hidden="true">
              <path
                d="M12 4 L20 24 L12 44 L4 24 Z"
                fill="none"
                stroke={palette.backAccent}
                strokeWidth="1.2"
              />
              <circle
                cx="12"
                cy="24"
                r="2.6"
                fill={palette.pinFill}
                stroke={palette.pinRim}
                strokeWidth="0.9"
              />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
};
