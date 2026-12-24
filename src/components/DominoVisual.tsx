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
  bottomEdge: string;
  innerRim: string;
  backBg: string;
  backAccent: string;
  divider: string;
  pinFill: string;
  pinRim: string;
  pipHighlight: string;
  pipRecess: string;
  standingSide: string;
  standingTop: string;
  defaultPipColor: string;
  isDarkFace: boolean;
}

const FINISH_PALETTES: Record<DominoFinishId, FinishPalette> = {
  bone: {
    faceBg: 'linear-gradient(155deg, #FBF6E9 0%, #F1E6CE 54%, #E1D0AC 100%)',
    faceBorder: '#826A40',
    bottomEdge: '#544125',
    innerRim: 'rgba(130, 102, 58, 0.28)',
    backBg: 'linear-gradient(155deg, #EFE5CD 0%, #D9C9A5 100%)',
    backAccent: 'rgba(128, 96, 46, 0.45)',
    divider: '#544530',
    pinFill: '#CFA24E',
    pinRim: '#6B4B16',
    pipHighlight: 'rgba(255, 252, 240, 0.62)',
    pipRecess: 'rgba(46, 33, 14, 0.44)',
    standingSide: 'linear-gradient(180deg, #EDE2C8 0%, #C7B58C 100%)',
    standingTop: '#FAF5E7',
    defaultPipColor: '#1B1A17',
    isDarkFace: false,
  },
  polychrome: {
    faceBg: 'linear-gradient(155deg, #FCF8EC 0%, #F3EAD4 54%, #E3D3B0 100%)',
    faceBorder: '#8D7140',
    bottomEdge: '#594524',
    innerRim: 'rgba(136, 104, 56, 0.28)',
    backBg: 'linear-gradient(155deg, #EFE5CD 0%, #D9C9A5 100%)',
    backAccent: 'rgba(146, 106, 48, 0.5)',
    divider: '#5B4932',
    pinFill: '#D4A854',
    pinRim: '#725118',
    pipHighlight: 'rgba(255, 252, 244, 0.64)',
    pipRecess: 'rgba(42, 30, 14, 0.42)',
    standingSide: 'linear-gradient(180deg, #EFE4CA 0%, #CBB992 100%)',
    standingTop: '#FCF8EC',
    defaultPipColor: '#1D1D1B',
    isDarkFace: false,
  },
  obsidian: {
    faceBg: 'linear-gradient(155deg, #272B34 0%, #171A20 54%, #0E1014 100%)',
    faceBorder: '#C89B54',
    bottomEdge: '#060709',
    innerRim: 'rgba(216, 174, 100, 0.3)',
    backBg: 'linear-gradient(155deg, #1E2128 0%, #101217 100%)',
    backAccent: 'rgba(212, 170, 96, 0.45)',
    divider: '#C89B54',
    pinFill: '#E6C276',
    pinRim: '#735017',
    pipHighlight: 'rgba(255, 236, 188, 0.28)',
    pipRecess: 'rgba(0, 0, 0, 0.72)',
    standingSide: 'linear-gradient(180deg, #262932 0%, #111318 100%)',
    standingTop: '#323642',
    defaultPipColor: '#F3DFB2',
    isDarkFace: true,
  },
  porcelain: {
    faceBg: 'linear-gradient(155deg, #FAFBFD 0%, #ECF1F8 56%, #D7E2F0 100%)',
    faceBorder: '#355485',
    bottomEdge: '#223759',
    innerRim: 'rgba(40, 74, 132, 0.28)',
    backBg: 'linear-gradient(155deg, #ECF1F8 0%, #D3DFEE 100%)',
    backAccent: 'rgba(34, 68, 128, 0.42)',
    divider: '#23447A',
    pinFill: '#B6C4D8',
    pinRim: '#37517B',
    pipHighlight: 'rgba(255, 255, 255, 0.78)',
    pipRecess: 'rgba(18, 36, 68, 0.36)',
    standingSide: 'linear-gradient(180deg, #E8EEF6 0%, #C2D0E3 100%)',
    standingTop: '#FAFBFD',
    defaultPipColor: '#193B78',
    isDarkFace: false,
  },
};

function hashTileId(tileId: string): number {
  let h = 2166136261;
  for (let i = 0; i < tileId.length; i += 1) {
    h ^= tileId.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Subtle organic hand-placed micro-rotation (±0.85° to ±1.75°) deterministic per tile id.
 */
export function getTileMicroRotation(tileId: string): number {
  const h = hashTileId(tileId);
  const sign = h % 2 === 0 ? 1 : -1;
  const mag = 0.85 + ((h >>> 3) % 90) / 100; // 0.85..1.74 deg
  return Math.round(sign * mag * 100) / 100;
}

const PipField: React.FC<{
  count: number;
  finishId: DominoFinishId;
  uid: string;
}> = ({ count, finishId, uid }) => {
  const coords = PIP_COORDS[count] ?? [];
  const palette = FINISH_PALETTES[finishId];
  const color =
    finishId === 'polychrome'
      ? POLYCHROME_PIP_COLORS[count] ?? palette.defaultPipColor
      : palette.defaultPipColor;
  const radius = count >= 10 ? 6.2 : count >= 7 ? 7.2 : 8.9;
  const gradId = `dom-pip-${uid}`;

  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id={gradId} cx="64%" cy="66%" r="65%">
          <stop offset="0%" stopColor={color} stopOpacity={palette.isDarkFace ? '1' : '0.84'} />
          <stop offset="58%" stopColor={color} />
          <stop offset="100%" stopColor={palette.isDarkFace ? '#8A6728' : '#080706'} />
        </radialGradient>
      </defs>
      {coords.map(([cx, cy], idx) => (
        <g key={idx}>
          {/* Lower-right rim catchlight along carved dimple bevel */}
          <circle cx={cx + 0.8} cy={cy + 1.35} r={radius + 0.45} fill={palette.pipHighlight} />
          {/* Upper-left sunken shadow crescent */}
          <circle cx={cx - 0.65} cy={cy - 0.85} r={radius + 0.3} fill={palette.pipRecess} />
          {/* Concave ink/gold-filled dimple */}
          <circle cx={cx} cy={cy} r={radius} fill={`url(#${gradId})`} />
          {/* Subtle inner concave specular dot */}
          <circle
            cx={cx + radius * 0.28}
            cy={cy + radius * 0.28}
            r={radius * 0.2}
            fill="#FFFFFF"
            opacity={palette.isDarkFace ? '0.32' : '0.18'}
          />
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
  const seed = hashTileId(tile.id);
  const grainAngle = 128 + (seed % 46);
  const bloomX = 20 + ((seed >>> 6) % 60);
  const bloomY = 18 + ((seed >>> 12) % 64);
  const warmShift = ((seed >>> 18) % 2) === 0;
  const uidBase = `${tile.id}-${finishId}`.replace(/[^a-zA-Z0-9_-]/g, '');

  // Upright standing 2.5D domino block for geometric trails & toppling cascades
  if (posture === 'standing') {
    const standingW = widthPx;
    const standingH = Math.round(widthPx * 0.62);
    return (
      <div
        className={`relative select-none rounded-[5px] transition-all duration-150 ${
          selected
            ? 'ring-2 ring-[#F2C974]'
            : ''
        } ${className}`}
        style={{
          width: standingW,
          height: standingH,
          background: palette.standingSide,
          border: `1.25px solid ${palette.faceBorder}`,
          boxShadow: selected
            ? `0 3px 0 ${palette.bottomEdge}, 0 0 18px rgba(242,201,116,0.52), 0 12px 18px rgba(0,0,0,0.65)`
            : `0 3px 0 ${palette.bottomEdge}, 0 11px 16px rgba(0,0,0,0.64), 0 3px 6px rgba(0,0,0,0.58)`,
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

  const bevelPx = widthPx >= 44 ? 3.5 : 2.5;
  const tileShadow = lifted
    ? `0 ${bevelPx + 1.5}px 0 ${palette.bottomEdge}, 0 22px 36px rgba(0,0,0,0.74), 0 8px 14px rgba(0,0,0,0.52), inset 0 1px 0 rgba(255,255,255,0.34)`
    : snappedGlow
      ? `0 ${bevelPx}px 0 ${palette.bottomEdge}, 0 0 0 2px #F2C974, 0 0 18px rgba(242,201,116,0.45), 0 8px 14px rgba(0,0,0,0.56)`
      : selected
        ? `0 ${bevelPx}px 0 ${palette.bottomEdge}, 0 0 0 2px #E6C580, 0 12px 24px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.28)`
        : `0 ${bevelPx}px 0 ${palette.bottomEdge}, 0 7px 14px rgba(0,0,0,0.56), 0 2px 4px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.28), inset 0 -2px 2px rgba(0,0,0,0.14)`;

  // Subtle natural ivory/bone surface variation per tile
  const boneVariationBg = palette.isDarkFace
    ? `radial-gradient(circle at ${bloomX}% ${bloomY}%, rgba(255,232,184,0.06) 0%, transparent 62%)`
    : `radial-gradient(circle at ${bloomX}% ${bloomY}%, ${
        warmShift ? 'rgba(182, 146, 86, 0.13)' : 'rgba(255, 252, 242, 0.24)'
      } 0%, transparent 64%), repeating-linear-gradient(${grainAngle}deg, rgba(132, 104, 58, 0.032) 0px, rgba(132, 104, 58, 0.032) 1px, transparent 1px, transparent 5px)`;

  // Flat or Fallen 1:2 carved domino face / back
  return (
    <div
      className={`relative overflow-hidden rounded-[6px] select-none transition-[box-shadow,transform] duration-150 ${
        lifted ? 'scale-[1.06]' : ''
      } ${className}`}
      style={{
        width: widthPx,
        height: heightPx,
        background: faceUp ? palette.faceBg : palette.backBg,
        border: `1.25px solid ${palette.faceBorder}`,
        boxShadow: tileShadow,
      }}
    >
      {/* Organic bone/ivory surface grain & faint warm patina variation */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: boneVariationBg }}
      />

      {/* Subtle carved inner chamfer frame + darker bottom bevel ledge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[2px] rounded-[4px] border"
        style={{ borderColor: palette.innerRim }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px]"
        style={{
          background: palette.isDarkFace
            ? 'linear-gradient(180deg, transparent, rgba(0,0,0,0.55))'
            : 'linear-gradient(180deg, transparent, rgba(72,52,24,0.22))',
        }}
      />

      {faceUp ? (
        <div className="relative flex h-full w-full flex-col justify-between p-[3px]">
          <div className="flex-1 min-h-0">
            <PipField count={tile.a} finishId={finishId} uid={`${uidBase}-a`} />
          </div>

          {/* Center dividing bar & brass/pewter spinner pin */}
          <div className="relative flex h-[4px] w-full items-center justify-center px-1">
            <div
              className="h-[1.25px] w-full rounded-full"
              style={{ backgroundColor: palette.divider, opacity: 0.74 }}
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
            <PipField count={tile.b} finishId={finishId} uid={`${uidBase}-b`} />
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
