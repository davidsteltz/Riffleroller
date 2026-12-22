import React, { useEffect, useId, useRef } from 'react';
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
  deep: string;
  stroke: string;
  rim: string;
  ink: string;
  inkCut: string;
  inkHighlight: string;
  accent: string;
  marbling: string;
  specularOpacity: number;
  textureKind: 'ivory' | 'brass' | 'resin';
}

const FINISH_PALETTES: Record<DieFinish | 'brass', DiePalette> = {
  ivory: {
    hi: '#FFFDF8',
    fill: '#F5ECDA',
    shade: '#D6C6A4',
    deep: '#B39F7B',
    stroke: '#BDA983',
    rim: '#FFFFFF',
    ink: '#1C1B18',
    inkCut: 'rgba(255,255,255,0.68)',
    inkHighlight: 'rgba(110,92,62,0.34)',
    accent: '#9E1B22',
    marbling: '#D8C5A0',
    specularOpacity: 0.48,
    textureKind: 'ivory',
  },
  brass: {
    hi: '#FBE5A9',
    fill: '#C99846',
    shade: '#825B1E',
    deep: '#4D320A',
    stroke: '#F4D58B',
    rim: '#FFF2C8',
    ink: '#1A1207',
    inkCut: 'rgba(255,240,196,0.52)',
    inkHighlight: 'rgba(42,24,4,0.45)',
    accent: '#4A1208',
    marbling: '#FBE4A8',
    specularOpacity: 0.56,
    textureKind: 'brass',
  },
  emerald: {
    hi: '#32916C',
    fill: '#17543B',
    shade: '#0B2E20',
    deep: '#061B12',
    stroke: '#72BC9D',
    rim: '#BEEBD6',
    ink: '#FAF6EC',
    inkCut: 'rgba(4,16,11,0.72)',
    inkHighlight: 'rgba(182,238,214,0.28)',
    accent: '#E8C073',
    marbling: '#46B388',
    specularOpacity: 0.36,
    textureKind: 'resin',
  },
  obsidian: {
    hi: '#4B515C',
    fill: '#20242A',
    shade: '#0E1014',
    deep: '#050608',
    stroke: '#D9AE62',
    rim: '#F4DCA3',
    ink: '#F8E6BD',
    inkCut: 'rgba(0,0,0,0.82)',
    inkHighlight: 'rgba(248,224,168,0.26)',
    accent: '#E8C073',
    marbling: '#677080',
    specularOpacity: 0.4,
    textureKind: 'resin',
  },
  amber: {
    hi: '#ECAA58',
    fill: '#B36B20',
    shade: '#6E3C0B',
    deep: '#3D1E03',
    stroke: '#F5CB90',
    rim: '#FFE8C2',
    ink: '#FFFBF2',
    inkCut: 'rgba(48,22,2,0.72)',
    inkHighlight: 'rgba(255,236,196,0.3)',
    accent: '#FFE5B2',
    marbling: '#F5BD6E',
    specularOpacity: 0.42,
    textureKind: 'resin',
  },
  crimson: {
    hi: '#D04C52',
    fill: '#8C2228',
    shade: '#4E0E12',
    deep: '#2B0508',
    stroke: '#E49498',
    rim: '#FBD0D2',
    ink: '#FAF6EE',
    inkCut: 'rgba(34,4,6,0.75)',
    inkHighlight: 'rgba(255,212,214,0.28)',
    accent: '#F6E7C1',
    marbling: '#DF646A',
    specularOpacity: 0.38,
    textureKind: 'resin',
  },
  cobalt: {
    hi: '#4476BF',
    fill: '#1E3F74',
    shade: '#0E2042',
    deep: '#071226',
    stroke: '#94B8EB',
    rim: '#CEE0FA',
    ink: '#F7FAFF',
    inkCut: 'rgba(6,15,34,0.75)',
    inkHighlight: 'rgba(196,220,255,0.28)',
    accent: '#E8C073',
    marbling: '#5D92DE',
    specularOpacity: 0.4,
    textureKind: 'resin',
  },
  slate: {
    hi: '#6E8194',
    fill: '#3A4654',
    shade: '#1D242E',
    deep: '#0F141A',
    stroke: '#AEC0D1',
    rim: '#DCE6F0',
    ink: '#F5F7FA',
    inkCut: 'rgba(10,14,18,0.76)',
    inkHighlight: 'rgba(214,228,240,0.26)',
    accent: '#E8C073',
    marbling: '#8DA2B8',
    specularOpacity: 0.38,
    textureKind: 'resin',
  },
  plum: {
    hi: '#995384',
    fill: '#5D294F',
    shade: '#311128',
    deep: '#1B0716',
    stroke: '#E6BE86',
    rim: '#F6DEC0',
    ink: '#FAF4EA',
    inkCut: 'rgba(24,5,19,0.78)',
    inkHighlight: 'rgba(246,216,236,0.26)',
    accent: '#F2C97D',
    marbling: '#B76CA0',
    specularOpacity: 0.42,
    textureKind: 'resin',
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
  dropped?: boolean;
  onToggleHold: () => void;
  onReroll?: () => void;
}

export const DieVisual: React.FC<DieVisualProps> = ({
  die,
  materialPreset,
  transientValue,
  isShaking,
  isRolling,
  dropped = false,
  onToggleHold,
  onReroll,
}) => {
  const clickTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (clickTimerRef.current !== null) {
        window.clearTimeout(clickTimerRef.current);
      }
    };
  }, []);
  const uid = useId().replace(/:/g, '');
  const gradBodyId = `die-body-${uid}`;
  const gradSheenId = `die-sheen-${uid}`;
  const gradDishId = `die-dish-${uid}`;
  const gradPipId = `die-pip-${uid}`;
  const gradPipAccentId = `die-pip-acc-${uid}`;
  const gradMarbleId = `die-marble-${uid}`;
  const gradCritId = `die-crit-${uid}`;
  const patternBrassId = `die-brass-${uid}`;
  const clipBodyId = `die-clip-${uid}`;

  const palette =
    materialPreset === 'mixed'
      ? FINISH_PALETTES[die.finish]
      : FINISH_PALETTES[materialPreset];

  const activeValue = transientValue ?? die.value;
  const isMaxCrit = !transientValue && die.sides >= 8 && activeValue === die.sides;
  const displayValue = die.sides === 100 ? String(activeValue).padStart(2, '0') : String(activeValue);
  const needsOrientationBar =
    die.sides >= 10 && die.sides !== 100 && (activeValue === 6 || activeValue === 9);
  const isAirborne = (isShaking || isRolling) && !die.held;

  const numeralY = die.sides === 4 ? 52 : displayValue.length >= 4 ? 44.5 : 46;
  const numeralSize =
    displayValue.length >= 4
      ? 13
      : displayValue.length === 3
        ? 16
        : die.sides === 100
          ? 17
          : 20;

  /** Outer clip geometry shared by material micro-grain and max-roll gilded glint */
  const renderClipShape = () => {
    switch (die.sides) {
      case 2:
        return <circle cx="40" cy="40" r="30.5" />;
      case 4:
        return <polygon points="40,7 72,66 8,66" />;
      case 6:
        return <rect x="10.5" y="10.5" width="59" height="59" rx="12.5" />;
      case 8:
        return <polygon points="40,6 72,40 40,74 8,40" />;
      case 10:
      case 100:
        return <polygon points="40,6 71,33 58,70 22,70 9,33" />;
      case 12:
        return <polygon points="40,6 64,15 74,40 64,65 40,74 16,65 6,40 16,15" />;
      case 20:
        return <polygon points="40,5 70,22 70,58 40,75 10,58 10,22" />;
      default:
        return <polygon points="40,5 60,11 73,29 73,51 60,69 40,75 20,69 7,51 7,29 20,11" />;
    }
  };

  /** Resolution-independent material micro-grain clipped cleanly inside the die silhouette */
  const renderMaterialTexture = () => {
    if (palette.textureKind === 'brass') {
      return (
        <g clipPath={`url(#${clipBodyId})`} pointerEvents="none">
          <rect x="4" y="4" width="72" height="72" fill={`url(#${patternBrassId})`} opacity="0.34" />
          <path
            d="M4,54 L54,4 L68,4 L4,68 Z"
            fill="#FFF3CA"
            opacity="0.16"
          />
        </g>
      );
    }

    if (palette.textureKind === 'ivory') {
      return (
        <g clipPath={`url(#${clipBodyId})`} pointerEvents="none" opacity="0.28">
          <path d="M4,22 Q32,16 76,26" fill="none" stroke="#C5B089" strokeWidth="1.6" />
          <path d="M4,38 Q42,46 76,34" fill="none" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.65" />
          <path d="M4,55 Q36,48 76,58" fill="none" stroke="#BFA980" strokeWidth="1.3" />
          <ellipse cx="26" cy="24" rx="22" ry="14" fill="#FFFFFF" opacity="0.35" />
        </g>
      );
    }

    // Classic jewel resins & Obsidian: subtle pearlescent swirl marbling
    return (
      <g clipPath={`url(#${clipBodyId})`} pointerEvents="none">
        <rect x="4" y="4" width="72" height="72" fill={`url(#${gradMarbleId})`} opacity="0.32" />
        <path
          d="M8,52 C22,36 34,44 50,26 C60,15 68,18 76,12"
          fill="none"
          stroke={palette.marbling}
          strokeWidth="5.5"
          strokeLinecap="round"
          opacity="0.18"
        />
        <path
          d="M4,28 C20,34 32,20 48,36 C60,48 66,46 76,56"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.12"
        />
      </g>
    );
  };

  const renderShape = () => {
    const outerStroke = isMaxCrit ? '#F6CF7A' : palette.stroke;

    switch (die.sides) {
      case 2:
        return (
          <>
            <circle
              cx="40"
              cy="40"
              r="31"
              fill={`url(#${gradBodyId})`}
              stroke={outerStroke}
              strokeWidth="2.4"
            />
            {renderMaterialTexture()}
            {/* Chiseled coin rim & recessed inner medallion */}
            <circle
              cx="40"
              cy="40"
              r="26.5"
              fill="none"
              stroke={palette.deep}
              strokeWidth="1.4"
              opacity="0.55"
            />
            <circle
              cx="40"
              cy="40"
              r="24.8"
              fill="none"
              stroke={palette.rim}
              strokeWidth="1.05"
              strokeDasharray="2.6 2.6"
              opacity="0.72"
            />
            <path
              d="M16,26 A28,28 0 0,1 62,20"
              fill="none"
              stroke={palette.rim}
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.58"
            />
            <path
              d="M15,28 A27,27 0 0,1 62,21 Q40,32 15,44 Z"
              fill={`url(#${gradSheenId})`}
              opacity={palette.specularOpacity * 0.9}
            />
            {/* Subtle minted RR house crest on obverse (1) */}
            {activeValue === 1 && (
              <g opacity="0.24" transform="translate(22, 22)">
                <svg viewBox="0 0 64 64" width="36" height="36" aria-hidden="true">
                  <text
                    x="25.5"
                    y="43"
                    textAnchor="middle"
                    fill={palette.ink}
                    fontFamily="Cormorant Garamond, Playfair Display, Georgia, serif"
                    fontWeight="700"
                    fontSize="36"
                  >
                    R
                  </text>
                  <text
                    x="38.5"
                    y="47"
                    textAnchor="middle"
                    fill={palette.ink}
                    fontFamily="Cormorant Garamond, Playfair Display, Georgia, serif"
                    fontWeight="700"
                    fontSize="36"
                  >
                    R
                  </text>
                </svg>
              </g>
            )}
          </>
        );

      case 4:
        return (
          <>
            <polygon
              points="40,7 72,66 8,66"
              fill={`url(#${gradBodyId})`}
              stroke={outerStroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {renderMaterialTexture()}
            {/* Right shadow plane + bottom ground lip */}
            <polygon points="40,7 72,66 40,51" fill={palette.deep} opacity="0.44" />
            <polygon points="8,66 40,51 72,66" fill={palette.shade} opacity="0.38" />
            {/* Sunlit left facet */}
            <polygon points="40,7 40,51 11,64" fill={`url(#${gradSheenId})`} opacity={palette.specularOpacity} />
            {/* Chiseled ridge & top-left rim light */}
            <polyline
              points="10,64 40,8.5 40,51"
              fill="none"
              stroke={palette.rim}
              strokeWidth="1.25"
              strokeLinejoin="round"
              opacity="0.62"
            />
            <line x1="40" y1="51" x2="70" y2="65" stroke={palette.stroke} strokeWidth="0.9" opacity="0.45" />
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
              stroke={outerStroke}
              strokeWidth="2.3"
            />
            {renderMaterialTexture()}
            {/* Subtle concave parlor-die thumb dish & bottom-right chamfer shadow */}
            <circle cx="40" cy="40" r="24" fill={`url(#${gradDishId})`} opacity="0.42" />
            <rect
              x="13.5"
              y="13.5"
              width="53"
              height="53"
              rx="10"
              fill="none"
              stroke={palette.deep}
              strokeWidth="1.1"
              opacity="0.28"
            />
            <path
              d="M15,24 Q15,14 25,14 L56,14 Q36,24 15,44 Z"
              fill={`url(#${gradSheenId})`}
              opacity={palette.specularOpacity * 0.92}
            />
            {/* Top-left crisp beveled rim highlight */}
            <path
              d="M13.5,52 L13.5,24 Q13.5,13.5 24,13.5 L53,13.5"
              fill="none"
              stroke={palette.rim}
              strokeWidth="1.35"
              strokeLinecap="round"
              opacity="0.65"
            />
            {/* Carved concave pips (with interlocking RR house seal on the 1-pip parlor ace face) */}
            {activeValue === 1 ? (
              <g>
                {/* Recessed medallion groove + lower-right catchlight */}
                <circle cx="40.5" cy="40.9" r="14.2" fill={palette.rim} opacity="0.34" />
                <circle cx="39.6" cy="39.6" r="14.2" fill={palette.deep} opacity="0.46" />
                <circle
                  cx="40"
                  cy="40"
                  r="13.4"
                  fill={`url(#${gradPipAccentId})`}
                  stroke={palette.textureKind === 'brass' ? '#FCE7A8' : palette.accent}
                  strokeWidth="0.9"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="11.2"
                  fill="none"
                  stroke="#F6DDA0"
                  strokeWidth="0.65"
                  strokeDasharray="1.8 1.6"
                  opacity="0.72"
                />
                {/* Stamped interlocking RR maker's mark inside the ace seal */}
                <text
                  x="36.2"
                  y="44.2"
                  textAnchor="middle"
                  fill="#F6DDA0"
                  fontFamily="Cormorant Garamond, Playfair Display, Georgia, serif"
                  fontWeight="700"
                  fontSize="14.5"
                >
                  R
                </text>
                <text
                  x="43.8"
                  y="46.4"
                  textAnchor="middle"
                  fill="#F6DDA0"
                  fontFamily="Cormorant Garamond, Playfair Display, Georgia, serif"
                  fontWeight="700"
                  fontSize="14.5"
                >
                  R
                </text>
              </g>
            ) : (
              (D6_PIP_COORDS[activeValue] ?? D6_PIP_COORDS[1]).map(([cx, cy], idx) => (
                <g key={idx}>
                  {/* Lower-right catchlight on carved divot lip */}
                  <circle cx={cx + 0.55} cy={cy + 0.85} r="5.25" fill={palette.rim} opacity="0.34" />
                  {/* Upper-left recessed shadow rim */}
                  <circle cx={cx - 0.35} cy={cy - 0.45} r="5.15" fill={palette.deep} opacity="0.45" />
                  {/* Concave lacquer-filled pip */}
                  <circle
                    cx={cx}
                    cy={cy}
                    r="4.85"
                    fill={`url(#${gradPipId})`}
                  />
                  {/* Tiny specular bead inside deep pip */}
                  <circle cx={cx + 1.3} cy={cy + 1.3} r="1.15" fill="#FFFFFF" opacity="0.22" />
                </g>
              ))
            )}
          </>
        );

      case 8:
        return (
          <>
            <polygon
              points="40,6 72,40 40,74 8,40"
              fill={`url(#${gradBodyId})`}
              stroke={outerStroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {renderMaterialTexture()}
            {/* Directional octahedral facet planes */}
            <polygon points="40,6 72,40 59,40 40,18" fill={palette.deep} opacity="0.34" />
            <polygon points="40,62 59,40 72,40 40,74" fill={palette.deep} opacity="0.48" />
            <polygon points="8,40 21,40 40,62 40,74" fill={palette.shade} opacity="0.32" />
            <polygon points="40,6 40,18 21,40 8,40" fill={`url(#${gradSheenId})`} opacity={palette.specularOpacity} />
            {/* Center flat diamond face */}
            <polygon
              points="40,18 59,40 40,62 21,40"
              fill={isMaxCrit ? `url(#${gradCritId})` : palette.fill}
              fillOpacity={isMaxCrit ? '0.45' : '0.26'}
              stroke={palette.stroke}
              strokeWidth="1.2"
              opacity="0.88"
            />
            {/* Top-left chiseled rim lights */}
            <polyline
              points="10,40 40,8 57,38"
              fill="none"
              stroke={palette.rim}
              strokeWidth="1.2"
              strokeLinejoin="round"
              opacity="0.58"
            />
            <line x1="40" y1="6" x2="40" y2="18" stroke={palette.rim} strokeWidth="1" opacity="0.55" />
            <line x1="8" y1="40" x2="21" y2="40" stroke={palette.rim} strokeWidth="1" opacity="0.48" />
            <line x1="59" y1="40" x2="72" y2="40" stroke={palette.stroke} strokeWidth="0.95" opacity="0.45" />
            <line x1="40" y1="62" x2="40" y2="74" stroke={palette.stroke} strokeWidth="0.95" opacity="0.45" />
          </>
        );

      case 10:
      case 100:
        return (
          <>
            <polygon
              points="40,6 71,33 58,70 22,70 9,33"
              fill={`url(#${gradBodyId})`}
              stroke={outerStroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {renderMaterialTexture()}
            {/* Trapezohedral kite planes */}
            <polygon points="40,6 71,33 55,46 40,21" fill={palette.deep} opacity="0.32" />
            <polygon points="55,46 71,33 58,70 40,60" fill={palette.deep} opacity="0.5" />
            <polygon points="9,33 25,46 40,60 22,70" fill={palette.shade} opacity="0.35" />
            <polygon points="40,6 40,21 25,46 9,33" fill={`url(#${gradSheenId})`} opacity={palette.specularOpacity} />
            {/* Central kite face */}
            <polygon
              points="40,18 57,43 40,60 23,43"
              fill={isMaxCrit ? `url(#${gradCritId})` : palette.fill}
              fillOpacity={isMaxCrit ? '0.45' : '0.24'}
              stroke={palette.stroke}
              strokeWidth="1.2"
              opacity="0.88"
            />
            {/* Chiseled rim lights */}
            <polyline
              points="11,33 40,7.5 69,33"
              fill="none"
              stroke={palette.rim}
              strokeWidth="1.2"
              strokeLinejoin="round"
              opacity="0.56"
            />
            <line x1="40" y1="6" x2="40" y2="18" stroke={palette.rim} strokeWidth="1" opacity="0.55" />
            <line x1="9" y1="33" x2="23" y2="43" stroke={palette.rim} strokeWidth="0.95" opacity="0.45" />
            <line x1="71" y1="33" x2="57" y2="43" stroke={palette.stroke} strokeWidth="0.95" opacity="0.45" />
            <line x1="40" y1="60" x2="22" y2="70" stroke={palette.stroke} strokeWidth="0.9" opacity="0.42" />
            <line x1="40" y1="60" x2="58" y2="70" stroke={palette.stroke} strokeWidth="0.9" opacity="0.42" />
          </>
        );

      case 12:
        return (
          <>
            <polygon
              points="40,6 64,15 74,40 64,65 40,74 16,65 6,40 16,15"
              fill={`url(#${gradBodyId})`}
              stroke={outerStroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {renderMaterialTexture()}
            {/* Surrounding 5 dodecahedral shoulder bevels */}
            <polygon points="40,6 64,15 59,33 40,19" fill={palette.shade} opacity="0.24" />
            <polygon points="64,15 74,40 64,65 52,56 59,33" fill={palette.deep} opacity="0.44" />
            <polygon points="64,65 40,74 16,65 28,56 52,56" fill={palette.deep} opacity="0.5" />
            <polygon points="6,40 16,15 40,6 40,19 21,33" fill={`url(#${gradSheenId})`} opacity={palette.specularOpacity} />
            {/* Pentagonal central face */}
            <polygon
              points="40,19 59,33 52,56 28,56 21,33"
              fill={isMaxCrit ? `url(#${gradCritId})` : palette.shade}
              fillOpacity={isMaxCrit ? '0.45' : '0.26'}
              stroke={palette.stroke}
              strokeWidth="1.3"
            />
            {/* Chiseled facet ridges & top-left rim light */}
            <polyline
              points="8,40 17,16 40,7.5 63,16"
              fill="none"
              stroke={palette.rim}
              strokeWidth="1.25"
              strokeLinejoin="round"
              opacity="0.58"
            />
            <line x1="40" y1="6" x2="40" y2="19" stroke={palette.rim} strokeWidth="1" opacity="0.58" />
            <line x1="16" y1="15" x2="21" y2="33" stroke={palette.rim} strokeWidth="0.95" opacity="0.45" />
            <line x1="74" y1="40" x2="59" y2="33" stroke={palette.stroke} strokeWidth="0.95" opacity="0.45" />
            <line x1="64" y1="65" x2="52" y2="56" stroke={palette.stroke} strokeWidth="0.95" opacity="0.42" />
            <line x1="16" y1="65" x2="28" y2="56" stroke={palette.stroke} strokeWidth="0.95" opacity="0.42" />
          </>
        );

      case 20:
        return (
          <>
            <polygon
              points="40,5 70,22 70,58 40,75 10,58 10,22"
              fill={`url(#${gradBodyId})`}
              stroke={outerStroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {renderMaterialTexture()}
            {/* Distinct icosahedral peripheral facets */}
            <polygon points="40,5 70,22 62,55 40,16" fill={palette.shade} opacity="0.3" />
            <polygon points="70,22 70,58 40,75 62,55" fill={palette.deep} opacity="0.52" />
            <polygon points="18,55 62,55 40,75" fill={palette.deep} opacity="0.42" />
            <polygon points="10,22 10,58 18,55" fill={palette.shade} opacity="0.28" />
            <polygon points="40,5 40,16 18,55 10,22" fill={`url(#${gradSheenId})`} opacity={palette.specularOpacity} />
            {/* Central flat equilateral face */}
            <polygon
              points="40,16 62,55 18,55"
              fill={isMaxCrit ? `url(#${gradCritId})` : palette.shade}
              fillOpacity={isMaxCrit ? '0.48' : '0.22'}
              stroke={palette.stroke}
              strokeWidth="1.35"
            />
            {/* Chiseled facet ridges & top-left specular rim */}
            <polyline
              points="11.5,56 11.5,23 40,6.5 68.5,23"
              fill="none"
              stroke={palette.rim}
              strokeWidth="1.3"
              strokeLinejoin="round"
              opacity="0.6"
            />
            <line x1="40" y1="5" x2="40" y2="16" stroke={palette.rim} strokeWidth="1.1" opacity="0.68" />
            <line x1="10" y1="22" x2="40" y2="16" stroke={palette.rim} strokeWidth="0.9" opacity="0.42" />
            <line x1="70" y1="22" x2="40" y2="16" stroke={palette.stroke} strokeWidth="0.9" opacity="0.45" />
            <line x1="70" y1="22" x2="62" y2="55" stroke={palette.stroke} strokeWidth="1.05" opacity="0.55" />
            <line x1="10" y1="22" x2="18" y2="55" stroke={palette.rim} strokeWidth="1.05" opacity="0.52" />
            <line x1="10" y1="58" x2="18" y2="55" stroke={palette.stroke} strokeWidth="0.9" opacity="0.45" />
            <line x1="70" y1="58" x2="62" y2="55" stroke={palette.stroke} strokeWidth="0.9" opacity="0.45" />
          </>
        );

      default:
        // Custom polyhedron (d3, d5, d7, d24, d30, d1000, etc.): bespoke 10-facet jewel medallion
        return (
          <>
            <polygon
              points="40,5 60,11 73,29 73,51 60,69 40,75 20,69 7,51 7,29 20,11"
              fill={`url(#${gradBodyId})`}
              stroke={outerStroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {renderMaterialTexture()}
            {/* Jewel crown facets */}
            <polygon points="40,5 60,11 73,29 58,28 40,17" fill={palette.shade} opacity="0.28" />
            <polygon points="73,29 73,51 60,69 50,62 62,46 58,28" fill={palette.deep} opacity="0.48" />
            <polygon points="60,69 40,75 20,69 30,62 50,62" fill={palette.deep} opacity="0.44" />
            <polygon points="7,29 20,11 40,5 40,17 22,28" fill={`url(#${gradSheenId})`} opacity={palette.specularOpacity} />
            {/* Inner flat table facet */}
            <polygon
              points="40,17 58,28 62,46 50,62 30,62 18,46 22,28"
              fill={isMaxCrit ? `url(#${gradCritId})` : palette.shade}
              fillOpacity={isMaxCrit ? '0.45' : '0.22'}
              stroke={palette.stroke}
              strokeWidth="1.2"
            />
            {/* Rim light & radial facet bevel creases */}
            <polyline
              points="8.5,48 8.5,30 21,12.5 40,6.5 59,12.5"
              fill="none"
              stroke={palette.rim}
              strokeWidth="1.25"
              strokeLinejoin="round"
              opacity="0.58"
            />
            <line x1="40" y1="5" x2="40" y2="17" stroke={palette.rim} strokeWidth="0.95" opacity="0.55" />
            <line x1="20" y1="11" x2="22" y2="28" stroke={palette.rim} strokeWidth="0.9" opacity="0.42" />
            <line x1="60" y1="11" x2="58" y2="28" stroke={palette.stroke} strokeWidth="0.9" opacity="0.42" />
            <line x1="73" y1="51" x2="62" y2="46" stroke={palette.stroke} strokeWidth="0.9" opacity="0.4" />
            <line x1="7" y1="51" x2="18" y2="46" stroke={palette.stroke} strokeWidth="0.9" opacity="0.4" />
          </>
        );
    }
  };

  const handleButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!onReroll || e.detail === 0) {
      onToggleHold();
      return;
    }
    if (e.detail >= 2) {
      if (clickTimerRef.current !== null) {
        window.clearTimeout(clickTimerRef.current);
        clickTimerRef.current = null;
      }
      return;
    }
    if (clickTimerRef.current !== null) {
      window.clearTimeout(clickTimerRef.current);
    }
    clickTimerRef.current = window.setTimeout(() => {
      clickTimerRef.current = null;
      onToggleHold();
    }, 200);
  };

  const handleButtonDoubleClick = () => {
    if (!onReroll) return;
    if (clickTimerRef.current !== null) {
      window.clearTimeout(clickTimerRef.current);
      clickTimerRef.current = null;
    }
    onReroll();
  };

  const handleButtonKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (onReroll && (e.key === 'r' || e.key === 'R') && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      e.stopPropagation();
      onReroll();
    }
  };

  return (
    <button
      type="button"
      onClick={handleButtonClick}
      onDoubleClick={handleButtonDoubleClick}
      onKeyDown={handleButtonKeyDown}
      title={onReroll ? 'Click to hold · Double-click or press R to reroll' : 'Click to hold'}
      aria-pressed={die.held}
      aria-label={`d${die.sides} showing ${die.value}${die.held ? ', held' : ''}${dropped ? ', dropped' : ''}. Press to ${die.held ? 'release' : 'hold'} die${onReroll ? ', double-click or press R to reroll' : ''}.`}
      className={`group relative flex h-[86px] w-[80px] flex-col items-center justify-center rounded-xl transition-[transform,opacity] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D2E22] ${
        die.held ? 'scale-[1.04]' : 'hover:scale-105'
      } ${dropped ? 'opacity-45' : ''}`}
    >
      {/* Recessed Brass Cradle Ring beneath Held Dice */}
      {die.held && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[3px] h-[72px] w-[72px] rounded-full border border-[#E6BE72]/75 bg-[#C89B54]/10 shadow-[inset_0_1px_6px_rgba(0,0,0,0.55),0_0_14px_rgba(200,155,84,0.22)] transition-opacity duration-200"
        />
      )}

      {/* Layer 1: Soft Diffused Parlor-Lamp Cast Shadow */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[15px] h-5 w-14 rounded-full bg-black/50 blur-[7px] transition-all duration-200"
        style={{
          transform: isAirborne
            ? 'translate3d(6px, 11px, 0) scale(1.28, 0.84)'
            : die.held
              ? 'translate3d(1px, 2px, 0) scale(1.06, 0.94)'
              : 'translate3d(2px, 4px, 0) scale(1.02, 0.9)',
          opacity: isAirborne ? 0.28 : 0.56,
        }}
      />

      {/* Layer 2: Tight Contact Occlusion Shadow Hugging the Felt */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[19px] h-3 w-11 rounded-full bg-black/80 blur-[2.5px] transition-all duration-200"
        style={{
          transform: isAirborne
            ? 'translate3d(2px, 5px, 0) scale(0.75, 0.7)'
            : 'translate3d(0, 1px, 0) scale(1, 0.92)',
          opacity: isAirborne ? 0.12 : 0.78,
        }}
      />

      {/* Die Body with Physical Bounce Hop on Cast */}
      <div className={isRolling && !die.held ? 'die-bounce-hop' : ''}>
        <div
          className={`relative flex h-[72px] w-[72px] items-center justify-center drop-shadow-[0_4px_7px_rgba(0,0,0,0.44)] transition-transform ${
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
              <linearGradient id={gradBodyId} x1="12%" y1="6%" x2="88%" y2="94%">
                <stop offset="0%" stopColor={palette.hi} />
                <stop offset="46%" stopColor={palette.fill} />
                <stop offset="86%" stopColor={palette.shade} />
                <stop offset="100%" stopColor={palette.deep} />
              </linearGradient>

              <linearGradient id={gradSheenId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
                <stop offset="56%" stopColor="#FFFFFF" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>

              {/* Subtle concave thumb dish for d6 */}
              <radialGradient id={gradDishId} cx="46%" cy="44%" r="54%">
                <stop offset="0%" stopColor={palette.deep} stopOpacity="0.22" />
                <stop offset="72%" stopColor={palette.shade} stopOpacity="0.06" />
                <stop offset="100%" stopColor={palette.hi} stopOpacity="0" />
              </radialGradient>

              {/* Concave lacquer-filled pip gradients */}
              <radialGradient id={gradPipId} cx="64%" cy="66%" r="64%">
                <stop offset="0%" stopColor={palette.ink} stopOpacity="0.82" />
                <stop offset="55%" stopColor={palette.ink} />
                <stop offset="100%" stopColor="#050505" />
              </radialGradient>

              <radialGradient id={gradPipAccentId} cx="64%" cy="66%" r="64%">
                <stop offset="0%" stopColor="#DF4A48" />
                <stop offset="52%" stopColor={palette.accent} />
                <stop offset="100%" stopColor="#45080B" />
              </radialGradient>

              {/* Subtle pearlescent resin bloom */}
              <radialGradient id={gradMarbleId} cx="28%" cy="26%" r="72%">
                <stop offset="0%" stopColor={palette.marbling} stopOpacity="0.72" />
                <stop offset="55%" stopColor={palette.fill} stopOpacity="0.12" />
                <stop offset="100%" stopColor={palette.deep} stopOpacity="0" />
              </radialGradient>

              {/* Restrained gilded facet luster on max-face rolls */}
              <linearGradient id={gradCritId} x1="15%" y1="10%" x2="85%" y2="90%">
                <stop offset="0%" stopColor="#FFF0BD" stopOpacity="0.42" />
                <stop offset="52%" stopColor="#D6A146" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#7C5314" stopOpacity="0.06" />
              </linearGradient>

              {/* Fine brushed-metal grain for Brass finish */}
              <pattern
                id={patternBrassId}
                width="8"
                height="8"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(24)"
              >
                <line x1="0" y1="1.5" x2="8" y2="1.5" stroke="#FFF4CE" strokeWidth="0.6" opacity="0.55" />
                <line x1="0" y1="4.5" x2="8" y2="4.5" stroke="#4D3008" strokeWidth="0.55" opacity="0.45" />
                <line x1="0" y1="7" x2="8" y2="7" stroke="#FFEBB0" strokeWidth="0.4" opacity="0.35" />
              </pattern>

              <clipPath id={clipBodyId}>{renderClipShape()}</clipPath>
            </defs>

            {renderShape()}

            {/* Subtle one-shot warm gilded glint sweep + small antique-gold crest star on max-face rolls */}
            {isMaxCrit && (
              <>
                <g clipPath={`url(#${clipBodyId})`} pointerEvents="none">
                  <rect
                    key={`${die.id}-${die.rotation}`}
                    x="20"
                    y="-12"
                    width="16"
                    height="104"
                    fill="#FFF2C4"
                    fillOpacity="0.52"
                    className="die-crit-glint"
                  />
                </g>
                <path
                  d="M40 17.5 L41.5 21 L45 22.5 L41.5 24 L40 27.5 L38.5 24 L35 22.5 L38.5 21 Z"
                  fill="#F6D585"
                  opacity="0.88"
                  pointerEvents="none"
                />
              </>
            )}

            {/* Engraved, ink-filled stamped numeral with recessed bevel + 6/9 orientation bar */}
            {die.sides !== 6 && (
              <g>
                {/* Upper-left engraved cut shadow */}
                <text
                  x="39.45"
                  y={numeralY - 0.65}
                  textAnchor="middle"
                  fill={palette.inkCut}
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  fontSize={numeralSize}
                >
                  {displayValue}
                </text>
                {/* Lower-right rim catchlight */}
                <text
                  x="40.45"
                  y={numeralY + 0.65}
                  textAnchor="middle"
                  fill={palette.inkHighlight}
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  fontSize={numeralSize}
                >
                  {displayValue}
                </text>
                {/* Primary ink-filled numeral */}
                <text
                  x="40"
                  y={numeralY}
                  textAnchor="middle"
                  fill={isMaxCrit && palette.textureKind === 'resin' ? '#FFE6A3' : palette.ink}
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  fontSize={numeralSize}
                >
                  {displayValue}
                </text>

                {/* Stamped orientation bar under 6 and 9 on polyhedra */}
                {needsOrientationBar && (
                  <g>
                    <line
                      x1="34.5"
                      y1={numeralY + 4.3}
                      x2="45.5"
                      y2={numeralY + 4.3}
                      stroke={palette.inkCut}
                      strokeWidth="1.9"
                      strokeLinecap="round"
                    />
                    <line
                      x1="34.5"
                      y1={numeralY + 4.9}
                      x2="45.5"
                      y2={numeralY + 4.9}
                      stroke={isMaxCrit && palette.textureKind === 'resin' ? '#FFE6A3' : palette.ink}
                      strokeWidth="1.65"
                      strokeLinecap="round"
                    />
                  </g>
                )}
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Quiet label beneath die (never color-only state signaling) */}
      <span className="mt-0.5 flex items-center gap-1 text-[11px] font-mono text-[#E8DFC8] tabular-nums drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
        {die.held && <Lock className="h-2.5 w-2.5 text-[#E6BE72]" aria-hidden="true" />}
        <span className={dropped ? 'line-through text-[#C8CFCB]' : ''}>d{die.sides}</span>
        {die.held && <span className="text-[#E6BE72]">Held</span>}
        {!die.held && dropped && <span className="text-[10px] text-[#DCE6E0]">Drop</span>}
      </span>
    </button>
  );
};
