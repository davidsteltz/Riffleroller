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
  sideEdgeLeft: string;
  sideEdgeRight: string;
  innerRim: string;
  glazePool: string;
  topCatchlight: string;
  backBg: string;
  backAccent: string;
  divider: string;
  dividerHighlight: string;
  pinFill: string;
  pinHighlight: string;
  pinRim: string;
  pinWell: string;
  pipHighlight: string;
  pipRecess: string;
  pipFloorShadow: string;
  standingSide: string;
  standingTop: string;
  defaultPipColor: string;
  isDarkFace: boolean;
}

const FINISH_PALETTES: Record<DominoFinishId, FinishPalette> = {
  bone: {
    faceBg: 'linear-gradient(156deg, #FDF8EC 0%, #F2E7CE 48%, #E0CFA9 100%)',
    faceBorder: '#7B6239',
    bottomEdge: '#48351C',
    sideEdgeLeft: '#6A522D',
    sideEdgeRight: '#5A4524',
    innerRim: 'rgba(130, 102, 58, 0.3)',
    glazePool: 'rgba(146, 112, 58, 0.14)',
    topCatchlight: 'rgba(255, 252, 241, 0.72)',
    backBg: 'linear-gradient(155deg, #F1E7CF 0%, #D8C7A1 100%)',
    backAccent: 'rgba(122, 92, 42, 0.48)',
    divider: '#4E3F2B',
    dividerHighlight: 'rgba(255, 250, 234, 0.48)',
    pinFill: '#CFA24E',
    pinHighlight: '#F4DA9B',
    pinRim: '#624312',
    pinWell: 'rgba(54, 38, 16, 0.56)',
    pipHighlight: 'rgba(255, 252, 240, 0.76)',
    pipRecess: 'rgba(42, 28, 10, 0.54)',
    pipFloorShadow: 'rgba(12, 9, 5, 0.48)',
    standingSide: 'linear-gradient(180deg, #EEE3C8 0%, #C4B186 100%)',
    standingTop: '#FBF6E8',
    defaultPipColor: '#1B1A17',
    isDarkFace: false,
  },
  polychrome: {
    faceBg: 'linear-gradient(156deg, #FDF9EE 0%, #F3E9D2 50%, #E0CFA8 100%)',
    faceBorder: '#846738',
    bottomEdge: '#4D391C',
    sideEdgeLeft: '#70552C',
    sideEdgeRight: '#5E4724',
    innerRim: 'rgba(142, 106, 52, 0.32)',
    glazePool: 'rgba(164, 118, 48, 0.18)',
    topCatchlight: 'rgba(255, 253, 244, 0.7)',
    backBg: 'linear-gradient(155deg, #F1E7CF 0%, #D7C6A0 100%)',
    backAccent: 'rgba(146, 106, 48, 0.52)',
    divider: '#54432C',
    dividerHighlight: 'rgba(255, 249, 232, 0.44)',
    pinFill: '#D4A854',
    pinHighlight: '#F6DFAA',
    pinRim: '#684712',
    pinWell: 'rgba(56, 39, 14, 0.56)',
    pipHighlight: 'rgba(255, 253, 246, 0.78)',
    pipRecess: 'rgba(38, 26, 10, 0.52)',
    pipFloorShadow: 'rgba(10, 8, 5, 0.42)',
    standingSide: 'linear-gradient(180deg, #EFE4CA 0%, #C7B48B 100%)',
    standingTop: '#FDF9EE',
    defaultPipColor: '#1D1D1B',
    isDarkFace: false,
  },
  obsidian: {
    faceBg: 'linear-gradient(156deg, #282B33 0%, #17191F 48%, #0C0E12 100%)',
    faceBorder: '#C89B54',
    bottomEdge: '#040507',
    sideEdgeLeft: '#5B4624',
    sideEdgeRight: '#3B2D16',
    innerRim: 'rgba(220, 178, 102, 0.34)',
    glazePool: 'rgba(6, 7, 10, 0.55)',
    topCatchlight: 'rgba(244, 212, 144, 0.28)',
    backBg: 'linear-gradient(155deg, #1E2128 0%, #0D0F14 100%)',
    backAccent: 'rgba(214, 172, 98, 0.48)',
    divider: '#C89B54',
    dividerHighlight: 'rgba(255, 235, 186, 0.28)',
    pinFill: '#E6C276',
    pinHighlight: '#FFF0C2',
    pinRim: '#664612',
    pinWell: 'rgba(0, 0, 0, 0.85)',
    pipHighlight: 'rgba(255, 238, 192, 0.38)',
    pipRecess: 'rgba(0, 0, 0, 0.82)',
    pipFloorShadow: 'rgba(72, 50, 16, 0.65)',
    standingSide: 'linear-gradient(180deg, #262932 0%, #0D0F14 100%)',
    standingTop: '#333744',
    defaultPipColor: '#F3DFB2',
    isDarkFace: true,
  },
  porcelain: {
    faceBg: 'linear-gradient(156deg, #FCFDFE 0%, #EDF2F9 52%, #D3DFEF 100%)',
    faceBorder: '#315080',
    bottomEdge: '#1C3050',
    sideEdgeLeft: '#375688',
    sideEdgeRight: '#243D65',
    innerRim: 'rgba(38, 72, 130, 0.3)',
    glazePool: 'rgba(36, 76, 142, 0.14)',
    topCatchlight: 'rgba(255, 255, 255, 0.88)',
    backBg: 'linear-gradient(155deg, #EEF3FA 0%, #CEDCEB 100%)',
    backAccent: 'rgba(32, 66, 126, 0.45)',
    divider: '#214176',
    dividerHighlight: 'rgba(255, 255, 255, 0.66)',
    pinFill: '#B6C4D8',
    pinHighlight: '#F1F5FA',
    pinRim: '#324C75',
    pinWell: 'rgba(22, 39, 68, 0.5)',
    pipHighlight: 'rgba(255, 255, 255, 0.9)',
    pipRecess: 'rgba(14, 30, 62, 0.48)',
    pipFloorShadow: 'rgba(10, 22, 48, 0.42)',
    standingSide: 'linear-gradient(180deg, #E8EEF6 0%, #BBCBE0 100%)',
    standingTop: '#FCFDFE',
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
  const rimGradId = `dom-pip-rim-${uid}`;

  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      <defs>
        {/* Deeper concave drilled dimple shading: darker upper-left wall, warmer enamel/gilt pool lower-right */}
        <radialGradient id={gradId} cx="64%" cy="68%" r="68%">
          <stop offset="0%" stopColor={palette.isDarkFace ? '#FFF0C6' : color} stopOpacity={palette.isDarkFace ? '0.96' : '0.88'} />
          <stop offset="46%" stopColor={color} />
          <stop offset="86%" stopColor={palette.isDarkFace ? '#8A6422' : '#090806'} />
          <stop offset="100%" stopColor={palette.isDarkFace ? '#422C0B' : '#040302'} />
        </radialGradient>
        <linearGradient id={rimGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.pipRecess} />
          <stop offset="52%" stopColor="transparent" />
          <stop offset="100%" stopColor={palette.pipHighlight} />
        </linearGradient>
      </defs>
      {coords.map(([cx, cy], idx) => (
        <g key={idx}>
          {/* Outer lower-right carved bevel catchlight */}
          <circle cx={cx + 0.9} cy={cy + 1.4} r={radius + 0.85} fill={palette.pipHighlight} opacity="0.88" />
          {/* Outer upper-left sunken rim shadow */}
          <circle cx={cx - 0.85} cy={cy - 1.0} r={radius + 0.65} fill={palette.pipRecess} />
          {/* Concave ink/enamel/gilt-filled dimple */}
          <circle cx={cx} cy={cy} r={radius} fill={`url(#${gradId})`} />
          {/* Inner drilled wall crescent ring (top-left shadow inside dimple + subtle lower-right bounce) */}
          <circle
            cx={cx}
            cy={cy}
            r={Math.max(1, radius - 0.75)}
            fill="none"
            stroke={`url(#${rimGradId})`}
            strokeWidth="1.5"
          />
          {/* Subtle inner concave glaze/gilt specular glint */}
          <ellipse
            cx={cx + radius * 0.28}
            cy={cy + radius * 0.3}
            rx={radius * 0.26}
            ry={radius * 0.17}
            transform={`rotate(-32 ${cx + radius * 0.28} ${cy + radius * 0.3})`}
            fill="#FFFFFF"
            opacity={
              finishId === 'porcelain'
                ? '0.42'
                : palette.isDarkFace
                  ? '0.36'
                  : '0.2'
            }
          />
          {/* Tiny deep inner recess arc at upper-left */}
          <path
            d={`M ${cx - radius * 0.78} ${cy + radius * 0.08} A ${radius * 0.8} ${radius * 0.8} 0 0 1 ${cx + radius * 0.14} ${cy - radius * 0.76}`}
            fill="none"
            stroke={palette.pipFloorShadow}
            strokeWidth="1.15"
            strokeLinecap="round"
            opacity={palette.isDarkFace ? '0.52' : '0.58'}
          />
        </g>
      ))}
    </svg>
  );
};

interface FinishSurfaceOverlayProps {
  finishId: DominoFinishId;
  seed: number;
  uidBase: string;
}

/**
 * Deterministic procedural tactile surface grain, organic veining, glaze pooling,
 * ebony tooth, or porcelain ink bloom layered softly under the pips.
 */
const FinishSurfaceOverlay: React.FC<FinishSurfaceOverlayProps> = ({ finishId, seed, uidBase }) => {
  const bloomX = 18 + ((seed >>> 6) % 64);
  const bloomY = 16 + ((seed >>> 12) % 68);
  const secondX = 18 + ((seed >>> 16) % 64);
  const secondY = 16 + ((seed >>> 20) % 68);
  const veinStartY = 8 + (seed % 26);
  const veinMidX = 24 + ((seed >>> 4) % 52);
  const veinEndY = 66 + ((seed >>> 8) % 28);
  const grainAngle = 126 + (seed % 48);
  const warmShift = ((seed >>> 18) % 2) === 0;

  if (finishId === 'bone') {
    return (
      <>
        {/* Micro-mottling + soft warm bone patina */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: [
              `radial-gradient(circle at ${bloomX}% ${bloomY}%, ${
                warmShift ? 'rgba(176, 138, 76, 0.16)' : 'rgba(255, 252, 240, 0.28)'
              } 0%, transparent 56%)`,
              `radial-gradient(circle at ${secondX}% ${secondY}%, rgba(138, 106, 54, 0.08) 0%, transparent 48%)`,
              `repeating-linear-gradient(${grainAngle}deg, rgba(126, 98, 52, 0.036) 0px, rgba(126, 98, 52, 0.036) 1px, transparent 1px, transparent 4px)`,
              `repeating-radial-gradient(circle at ${bloomX}% ${bloomY}%, rgba(120, 92, 48, 0.025) 0px, rgba(120, 92, 48, 0.025) 1px, transparent 1px, transparent 3px)`,
            ].join(', '),
          }}
        />
        {/* Faint organic bone veining */}
        <svg
          viewBox="0 0 100 200"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
          aria-hidden="true"
        >
          <path
            d={`M -4 ${veinStartY * 1.6} Q ${veinMidX} ${veinStartY * 2.1 + 38}, 104 ${veinEndY * 1.85}`}
            fill="none"
            stroke="#8B6E41"
            strokeWidth="0.9"
          />
          <path
            d={`M 104 ${veinStartY * 1.2 + 24} Q ${100 - veinMidX} ${veinEndY + 26}, -4 ${veinEndY * 1.45 + 14}`}
            fill="none"
            stroke="#9D8256"
            strokeWidth="0.55"
          />
        </svg>
      </>
    );
  }

  if (finishId === 'polychrome') {
    return (
      <>
        {/* Matte hand-enameled speckle & subtle warm ivory mottling */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: [
              `radial-gradient(circle at ${bloomX}% ${bloomY}%, rgba(190, 146, 74, 0.14) 0%, transparent 60%)`,
              `radial-gradient(circle at ${secondX}% ${secondY}%, rgba(255, 250, 236, 0.28) 0%, transparent 52%)`,
              `repeating-linear-gradient(${grainAngle}deg, rgba(118, 86, 40, 0.028) 0px, rgba(118, 86, 40, 0.028) 1px, transparent 1px, transparent 5px)`,
            ].join(', '),
          }}
        />
        {/* Subtle glaze edge pooling around the perimeter */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[5px]"
          style={{
            boxShadow: 'inset 0 0 8px 1px rgba(132, 92, 38, 0.24), inset 0 0 2px rgba(98, 66, 22, 0.2)',
          }}
        />
      </>
    );
  }

  if (finishId === 'obsidian') {
    return (
      <>
        {/* Fine grained dark ebony wood tooth & warm gilt sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: [
              `radial-gradient(circle at ${bloomX}% ${bloomY}%, rgba(232, 196, 124, 0.09) 0%, transparent 58%)`,
              `repeating-linear-gradient(${84 + (seed % 14)}deg, rgba(255, 234, 192, 0.028) 0px, rgba(255, 234, 192, 0.028) 1px, transparent 1px, transparent 3.5px)`,
              `repeating-linear-gradient(${90 + (seed % 10)}deg, rgba(0, 0, 0, 0.28) 0px, rgba(0, 0, 0, 0.28) 1px, transparent 1px, transparent 6px)`,
            ].join(', '),
          }}
        />
        {/* Delicate inlaid gilt perimeter pin-line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3px] rounded-[3.5px] border border-[#DFB96E]/22"
        />
      </>
    );
  }

  // Delft Cobalt porcelain
  return (
    <>
      {/* Subtle cobalt ink wash blooms beneath the clear porcelain glaze */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: [
            `radial-gradient(circle at ${bloomX}% ${bloomY}%, rgba(30, 68, 136, 0.11) 0%, transparent 58%)`,
            `radial-gradient(circle at ${secondX}% ${secondY}%, rgba(62, 108, 178, 0.07) 0%, transparent 46%)`,
            'linear-gradient(128deg, rgba(255,255,255,0.44) 0%, rgba(255,255,255,0.06) 36%, transparent 52%, rgba(255,255,255,0.16) 100%)',
          ].join(', '),
        }}
      />
      {/* Fine glazed porcelain sheen & soft cobalt edge pooling */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[5px]"
        style={{
          boxShadow: 'inset 0 0 7px rgba(32, 68, 132, 0.2)',
        }}
        data-uid={uidBase}
      />
    </>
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
  const uidBase = `${tile.id}-${finishId}`.replace(/[^a-zA-Z0-9_-]/g, '');

  // Upright standing 2.5D domino block for geometric trails & toppling cascades
  if (posture === 'standing') {
    const standingW = widthPx;
    const standingH = Math.round(widthPx * 0.62);
    return (
      <div
        className={`relative select-none rounded-[5px] transition-all duration-150 ${
          selected ? 'ring-2 ring-[#F2C974]' : ''
        } ${className}`}
        style={{
          width: standingW,
          height: standingH,
          background: palette.standingSide,
          border: `1.25px solid ${palette.faceBorder}`,
          boxShadow: selected
            ? `0 4px 0 ${palette.bottomEdge}, 0 0 18px rgba(242,201,116,0.52), 0 14px 20px rgba(0,0,0,0.68)`
            : `0 4px 0 ${palette.bottomEdge}, 0 12px 18px rgba(0,0,0,0.66), 0 3px 6px rgba(0,0,0,0.6), inset 1px 1px 0 ${palette.topCatchlight}`,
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
        {/* Countersunk brass spinner pin */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-[22%] h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            background: `radial-gradient(circle at 35% 32%, ${palette.pinHighlight} 0%, ${palette.pinFill} 55%, ${palette.pinRim} 100%)`,
            border: `0.75px solid ${palette.pinRim}`,
            boxShadow: `0 0 0 1.25px ${palette.pinWell}, inset 0 0.5px 0.5px ${palette.pinHighlight}`,
          }}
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

  const bevelPx = widthPx >= 72 ? 5.5 : widthPx >= 44 ? 4.5 : 3;
  const tileShadow = lifted
    ? `0 ${bevelPx + 1.5}px 0 ${palette.bottomEdge}, 0 26px 40px -4px rgba(0,0,0,0.78), 0 12px 18px rgba(0,0,0,0.52), inset 1.5px 1.5px 0 ${palette.topCatchlight}, inset -1px -1.5px 2px rgba(0,0,0,0.22)`
    : snappedGlow
      ? `0 ${bevelPx}px 0 ${palette.bottomEdge}, 0 0 0 2px #F2C974, 0 0 20px rgba(242,201,116,0.48), 0 10px 18px rgba(0,0,0,0.6), inset 1.5px 1.5px 0 ${palette.topCatchlight}, inset -1px -2px 2px rgba(0,0,0,0.2)`
      : selected
        ? `0 ${bevelPx}px 0 ${palette.bottomEdge}, 0 0 0 2px #E6C580, 0 14px 26px rgba(0,0,0,0.64), inset 1.5px 1.5px 0 ${palette.topCatchlight}, inset -1px -2px 2px rgba(0,0,0,0.2)`
        : `0 ${bevelPx}px 0 ${palette.bottomEdge}, 0 9px 18px -2px rgba(0,0,0,0.62), 0 3px 6px rgba(0,0,0,0.66), inset 1.5px 1.5px 0 ${palette.topCatchlight}, inset -1px -2.5px 3px rgba(0,0,0,0.18)`;

  const pinSizePx = widthPx >= 76 ? 8 : widthPx >= 52 ? 6.5 : 5;

  // Flat or Fallen 1:2 carved domino face / back
  return (
    <div
      className={`relative overflow-hidden rounded-[7px] select-none transition-[box-shadow,transform] duration-150 ${
        lifted ? 'will-change-transform' : ''
      } ${className}`}
      style={{
        width: widthPx,
        height: heightPx,
        background: faceUp ? palette.faceBg : palette.backBg,
        border: `1.25px solid ${palette.faceBorder}`,
        borderBottomColor: palette.bottomEdge,
        boxShadow: tileShadow,
      }}
    >
      {/* Procedural per-finish material grain, veining, glaze pooling, ebony tooth, or porcelain wash */}
      <FinishSurfaceOverlay finishId={finishId} seed={seed} uidBase={uidBase} />

      {/* Top-left warm lamp bevel catchlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[6px]"
        style={{
          background:
            finishId === 'porcelain'
              ? 'linear-gradient(142deg, rgba(255,255,255,0.42) 0%, transparent 28%)'
              : palette.isDarkFace
                ? 'linear-gradient(142deg, rgba(246,214,146,0.14) 0%, transparent 32%)'
                : 'linear-gradient(142deg, rgba(255,248,224,0.34) 0%, transparent 32%)',
        }}
      />

      {/* Subtle carved inner chamfer frame + darker bottom bevel ledge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[2px] rounded-[4.5px] border"
        style={{
          borderColor: palette.innerRim,
          borderTopColor: palette.topCatchlight,
          borderLeftColor: palette.topCatchlight,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[4px]"
        style={{
          background: palette.isDarkFace
            ? 'linear-gradient(180deg, transparent, rgba(0,0,0,0.62))'
            : 'linear-gradient(180deg, transparent, rgba(64,44,18,0.28))',
        }}
      />

      {faceUp ? (
        <div className="relative flex h-full w-full flex-col justify-between p-[3px]">
          <div className="flex-1 min-h-0">
            <PipField count={tile.a} finishId={finishId} uid={`${uidBase}-a`} />
          </div>

          {/* Center dividing groove & countersunk brass/pewter spinner pin */}
          <div className="relative flex h-[6px] w-full items-center justify-center px-1.5">
            <div
              className="h-[1.5px] w-full rounded-full"
              style={{
                backgroundColor: palette.divider,
                opacity: 0.78,
                boxShadow: `0 1px 0 ${palette.dividerHighlight}`,
              }}
            />
            {/* Countersunk milled recess ring around spinner hardware */}
            <span
              aria-hidden="true"
              className="absolute rounded-full"
              style={{
                width: pinSizePx + 3.5,
                height: pinSizePx + 3.5,
                backgroundColor: palette.pinWell,
                boxShadow: `inset 0 1px 1.5px rgba(0,0,0,0.65), 0 0.75px 0 ${palette.topCatchlight}`,
              }}
            />
            {/* Domed brass / pewter spinner pin */}
            <span
              aria-hidden="true"
              className="absolute rounded-full"
              style={{
                width: pinSizePx,
                height: pinSizePx,
                background: `radial-gradient(circle at 34% 30%, ${palette.pinHighlight} 0%, ${palette.pinFill} 54%, ${palette.pinRim} 100%)`,
                border: `0.75px solid ${palette.pinRim}`,
                boxShadow: `inset 0 0.5px 0.75px ${palette.pinHighlight}`,
              }}
            />
          </div>

          <div className="flex-1 min-h-0">
            <PipField count={tile.b} finishId={finishId} uid={`${uidBase}-b`} />
          </div>
        </div>
      ) : (
        /* Face-Down Carved Back with Filigree Lozenge & Countersunk Center Pin */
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
              {/* Countersunk well ring */}
              <circle cx="12" cy="24" r="3.8" fill={palette.pinWell} />
              <circle
                cx="12"
                cy="24"
                r="2.6"
                fill={palette.pinFill}
                stroke={palette.pinRim}
                strokeWidth="0.85"
              />
              <circle cx="11.2" cy="23.1" r="0.8" fill={palette.pinHighlight} opacity="0.85" />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
};
