import React, { useId } from 'react';
import {
  buildNotchedCornerPaths,
  buildOctagonPoints,
  buildRadialRaySegments,
  DECO_FOIL_EDITION,
  getThothFoilConfig,
} from '../../engine/thothFinishing';

const PLATE_W = 180;
const PLATE_H = 258;

export interface ThothArtisanProps {
  suit: string;
  rankValue: number;
  isMajorArcana?: boolean;
  /** Optional override when the artwork already renders its own inner hatching */
  includeBackdropHatch?: boolean;
}

/**
 * Layer 1: Restrained interior woodblock/copperplate directional hatching.
 * Varies hatching angle across diagonal/radial geometric facets while masking
 * softly away from the face/focal safe zone so portraits, highlights, and key
 * symbols remain luminous and breathable.
 */
export const ThothInteriorHatchOverlay: React.FC<ThothArtisanProps> = ({
  suit,
  rankValue,
  isMajorArcana = false,
}) => {
  const uid = `dh-${useId().replace(/:/g, '')}`;
  const cfg = getThothFoilConfig(suit, rankValue, isMajorArcana);
  const hatchAId = `deco-ha-${uid}`;
  const hatchBId = `deco-hb-${uid}`;
  const hatchCId = `deco-hc-${uid}`;
  const maskGradId = `deco-hm-g-${uid}`;
  const maskId = `deco-hm-${uid}`;

  // Relative scale for radial face-breathing mask
  const rxPct = `${Math.round((cfg.safeZone.rx / PLATE_W) * 100)}%`;
  const ryPct = `${Math.round((cfg.safeZone.ry / PLATE_H) * 100)}%`;
  const cxPct = `${Math.round((cfg.safeZone.cx / PLATE_W) * 100)}%`;
  const cyPct = `${Math.round((cfg.safeZone.cy / PLATE_H) * 100)}%`;

  // Subtle ink opacity tuned per category so jewel pigments never muddy
  const baseOpacity = cfg.hatchOpacity;
  const strokeInk = DECO_FOIL_EDITION.engravingInk;

  return (
    <svg
      viewBox={`0 0 ${PLATE_W} ${PLATE_H}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5] h-full w-full"
    >
      <defs>
        {/* Upper-left / primary facet diagonal engraving */}
        <pattern
          id={hatchAId}
          width="4.2"
          height="4.2"
          patternUnits="userSpaceOnUse"
          patternTransform={`rotate(${cfg.hatchAngleA})`}
        >
          <line x1="0" y1="0" x2="0" y2="4.2" stroke={strokeInk} strokeWidth="0.52" strokeOpacity="0.95" />
        </pattern>

        {/* Lower-right / counter-diagonal woodblock burin lines */}
        <pattern
          id={hatchBId}
          width="4.6"
          height="4.6"
          patternUnits="userSpaceOnUse"
          patternTransform={`rotate(${cfg.hatchAngleB})`}
        >
          <line x1="0" y1="0" x2="0" y2="4.6" stroke={strokeInk} strokeWidth="0.48" strokeOpacity="0.9" />
        </pattern>

        {/* Upper-right deep corner cross-hatch */}
        <pattern
          id={hatchCId}
          width="5.2"
          height="5.2"
          patternUnits="userSpaceOnUse"
          patternTransform={`rotate(${cfg.hatchAngleA + 18})`}
        >
          <line x1="0" y1="0" x2="0" y2="5.2" stroke={strokeInk} strokeWidth="0.42" strokeOpacity="0.82" />
          <line x1="0" y1="0" x2="5.2" y2="0" stroke={strokeInk} strokeWidth="0.34" strokeOpacity="0.46" />
        </pattern>

        {/* Breathing mask keeps faces, focal symbols & highlights clean and luminous */}
        <radialGradient
          id={maskGradId}
          cx={cxPct}
          cy={cyPct}
          rx={rxPct}
          ry={ryPct}
          gradientUnits="objectBoundingBox"
        >
          <stop offset="0%" stopColor="#000000" stopOpacity="1" />
          <stop offset="68%" stopColor="#000000" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
        </radialGradient>

        <mask id={maskId}>
          <rect x="0" y="0" width={PLATE_W} height={PLATE_H} fill="#FFFFFF" />
          <ellipse
            cx={cfg.safeZone.cx}
            cy={cfg.safeZone.cy}
            rx={cfg.safeZone.rx}
            ry={cfg.safeZone.ry}
            fill={`url(#${maskGradId})`}
          />
          <ellipse
            cx={cfg.safeZone.cx}
            cy={cfg.safeZone.cy}
            rx={cfg.safeZone.rx * 0.72}
            ry={cfg.safeZone.ry * 0.72}
            fill="#000000"
          />
        </mask>
      </defs>

      <g mask={`url(#${maskId})`}>
        {/* Facet 1: Upper-left diagonal plane */}
        <polygon
          points={`0,0 ${PLATE_W * 0.74},0 ${cfg.centerX},${cfg.centerY} 0,${PLATE_H * 0.56}`}
          fill={`url(#${hatchAId})`}
          opacity={baseOpacity * 0.92}
        />
        {/* Facet 2: Upper-right shadow wedge */}
        <polygon
          points={`${PLATE_W * 0.58},0 ${PLATE_W},0 ${PLATE_W},${PLATE_H * 0.44} ${cfg.centerX},${cfg.centerY}`}
          fill={`url(#${hatchCId})`}
          opacity={baseOpacity * 0.85}
        />
        {/* Facet 3: Lower-right opposing bevel */}
        <polygon
          points={`${PLATE_W},${PLATE_H * 0.44} ${PLATE_W},${PLATE_H} ${PLATE_W * 0.24},${PLATE_H} ${cfg.centerX},${cfg.centerY}`}
          fill={`url(#${hatchBId})`}
          opacity={baseOpacity * 0.95}
        />
        {/* Facet 4: Lower-left grounded shadow plane */}
        <polygon
          points={`0,${PLATE_H * 0.56} ${cfg.centerX},${cfg.centerY} ${PLATE_W * 0.38},${PLATE_H} 0,${PLATE_H}`}
          fill={`url(#${hatchBId})`}
          opacity={baseOpacity * 0.78}
        />
      </g>
    </svg>
  );
};

/**
 * Layer 2: Unified top-layer white-gold / pale champagne-brass foil filigree
 * stamped across all 78 Deco · Tarot 78 front plates so the deck reads as one
 * cohesive edition matching the Solar Lithograph card back.
 *
 * Includes:
 *   - Pressed-in blind-deboss shadow groove
 *   - Crisp uniform non-scaling hairline white-gold filigree (octagon meridian wire,
 *     notched art-deco corners, radial sun-rays, graduated astrolabe ring & diamond pins)
 *   - Restrained diagonal catchlight sheen responding smoothly to hover/focus/flip
 */
export const ThothFoilFiligreeOverlay: React.FC<ThothArtisanProps> = ({
  suit,
  rankValue,
  isMajorArcana = false,
}) => {
  const uid = `df-${useId().replace(/:/g, '')}`;
  const cfg = getThothFoilConfig(suit, rankValue, isMajorArcana);

  const foilGradId = `deco-fg-${uid}`;
  const sheenGradId = `deco-fs-${uid}`;
  const safeMaskId = `deco-fm-${uid}`;
  const safeGradId = `deco-fmg-${uid}`;

  const octagonPts = buildOctagonPoints(PLATE_W, PLATE_H, 7.5, 29);
  const cornerPaths = buildNotchedCornerPaths(PLATE_W, PLATE_H, 3.8, 17, 4.2);
  const rays = buildRadialRaySegments(
    cfg.centerX,
    cfg.centerY,
    cfg.rayCount,
    Math.max(cfg.astrolabeRadius * 0.84, 48),
    154
  );

  // Subtle tick marks around outer astrolabe collar (echoes Solar Lithograph back)
  const tickCount = 36;
  const ticks = Array.from({ length: tickCount }, (_, i) => {
    const deg = i * (360 / tickCount);
    const rad = (deg * Math.PI) / 180;
    const isMajorTick = i % 3 === 0;
    const rIn = cfg.astrolabeRadius - (isMajorTick ? 3.8 : 2.1);
    const rOut = cfg.astrolabeRadius;
    return {
      deg,
      x1: (cfg.centerX + Math.cos(rad) * rIn).toFixed(2),
      y1: (cfg.centerY + Math.sin(rad) * rIn).toFixed(2),
      x2: (cfg.centerX + Math.cos(rad) * rOut).toFixed(2),
      y2: (cfg.centerY + Math.sin(rad) * rOut).toFixed(2),
      isMajorTick,
    };
  });

  // 4 cardinal diamond registration pins seated on the octagonal perimeter
  const pins: Array<[number, number]> = [
    [PLATE_W / 2, 7.5],
    [PLATE_W / 2, PLATE_H - 7.5],
    [7.5, PLATE_H / 2],
    [PLATE_W - 7.5, PLATE_H / 2],
  ];

  // Shared filigree geometry rendered across deboss / foil / specular passes
  const renderFiligreeGeometry = (
    stroke: string,
    maskRefId: string,
    strokeOpacityBoost = 1
  ) => (
    <>
      {/* Perimeter frame: stepped Solar Lithograph notched corner brackets & hairline bezel */}
      <g fill="none" stroke={stroke} strokeLinecap="round" strokeLinejoin="round">
        {cornerPaths.map((d, idx) => (
          <path
            key={`c-${idx}`}
            d={d}
            strokeWidth={cfg.foilStrokeWidth * 1.15}
            strokeOpacity={0.86 * strokeOpacityBoost}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {/* Signature octagonal meridian wire */}
        <polygon
          points={octagonPts}
          strokeWidth={cfg.foilStrokeWidth}
          strokeOpacity={0.62 * strokeOpacityBoost}
          vectorEffect="non-scaling-stroke"
        />
      </g>

      {/* Cardinal diamond registration pins seated cleanly along the octagon */}
      <g fill="none" stroke={stroke} strokeLinejoin="round">
        {pins.map(([px, py], idx) => (
          <polygon
            key={`p-${idx}`}
            points={`${px},${py - 2.6} ${px + 2.6},${py} ${px},${py + 2.6} ${px - 2.6},${py}`}
            strokeWidth={cfg.foilStrokeWidth * 0.95}
            strokeOpacity={0.88 * strokeOpacityBoost}
            fill={idx < 2 ? stroke : 'none'}
            fillOpacity={0.22}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>

      {/* Interior radial rays & graduated astrolabe compass arc (masked clear of faces/emblems) */}
      <g mask={`url(#${maskRefId})`} fill="none" stroke={stroke} strokeLinecap="round">
        {/* Diagonal axis hairlines connecting corner geometry */}
        <line
          x1="7.5"
          y1="7.5"
          x2={PLATE_W - 7.5}
          y2={PLATE_H - 7.5}
          strokeWidth={DECO_FOIL_EDITION.microRuleWidth}
          strokeOpacity={0.34 * strokeOpacityBoost}
          vectorEffect="non-scaling-stroke"
        />
        <line
          x1={PLATE_W - 7.5}
          y1="7.5"
          x2="7.5"
          y2={PLATE_H - 7.5}
          strokeWidth={DECO_FOIL_EDITION.microRuleWidth}
          strokeOpacity={0.34 * strokeOpacityBoost}
          vectorEffect="non-scaling-stroke"
        />

        {/* Delicate radial sunburst rays */}
        {rays.map((ray, idx) => (
          <line
            key={`r-${idx}`}
            x1={ray.x1}
            y1={ray.y1}
            x2={ray.x2}
            y2={ray.y2}
            strokeWidth={ray.isCardinal ? cfg.foilStrokeWidth * 0.95 : DECO_FOIL_EDITION.microRuleWidth}
            strokeOpacity={(ray.isCardinal ? 0.56 : 0.34) * strokeOpacityBoost}
            vectorEffect="non-scaling-stroke"
          />
        ))}

        {/* Graduated astrolabe compass ring */}
        <circle
          cx={cfg.centerX}
          cy={cfg.centerY}
          r={cfg.astrolabeRadius}
          strokeWidth={cfg.foilStrokeWidth}
          strokeOpacity={0.58 * strokeOpacityBoost}
          vectorEffect="non-scaling-stroke"
        />
        {cfg.hasDoubleRing && (
          <circle
            cx={cfg.centerX}
            cy={cfg.centerY}
            r={cfg.astrolabeRadius + 5.2}
            strokeWidth={DECO_FOIL_EDITION.microRuleWidth}
            strokeOpacity={0.38 * strokeOpacityBoost}
            strokeDasharray="2.2 2.8"
            vectorEffect="non-scaling-stroke"
          />
        )}

        {/* Fine solar dial degree ticks */}
        {ticks.map((t) => (
          <line
            key={`t-${t.deg}`}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            strokeWidth={t.isMajorTick ? DECO_FOIL_EDITION.microRuleWidth * 1.15 : DECO_FOIL_EDITION.microRuleWidth * 0.85}
            strokeOpacity={(t.isMajorTick ? 0.68 : 0.38) * strokeOpacityBoost}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>
    </>
  );

  // Harmonize foil visibility across all 78 cards while keeping artwork & faces breathable
  const foilRestOpacity =
    cfg.category === 'major' ? 0.78 : cfg.category === 'pip' ? 0.78 : 0.76;

  const debossMaskId = `${safeMaskId}-deboss`;

  return (
    <div className="deco-foil-stage pointer-events-none absolute inset-0 z-[7] isolate overflow-hidden [contain:layout_paint]">
      {/* Pass 1: Subtle pressed-in blind-deboss groove beneath foil */}
      <svg
        viewBox={`0 0 ${PLATE_W} ${PLATE_H}`}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full translate-x-[0.45px] translate-y-[0.55px] opacity-[0.18] mix-blend-multiply"
      >
        <defs>
          <mask id={debossMaskId}>
            <rect x="0" y="0" width={PLATE_W} height={PLATE_H} fill="#FFFFFF" />
            <ellipse
              cx={cfg.safeZone.cx}
              cy={cfg.safeZone.cy}
              rx={cfg.safeZone.rx}
              ry={cfg.safeZone.ry}
              fill="#000000"
            />
          </mask>
        </defs>
        {renderFiligreeGeometry(DECO_FOIL_EDITION.engravingInk, debossMaskId, 0.85)}
      </svg>

      {/* Pass 2: Crisp unified white-gold / pale champagne-brass foil filigree */}
      <svg
        viewBox={`0 0 ${PLATE_W} ${PLATE_H}`}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="deco-foil-filigree pointer-events-none absolute inset-0 h-full w-full"
        style={{ opacity: foilRestOpacity }}
      >
        <defs>
          <linearGradient id={foilGradId} gradientUnits="userSpaceOnUse" x1="8" y1="6" x2="172" y2="252">
            <stop offset="0%" stopColor={DECO_FOIL_EDITION.whiteGoldLight} />
            <stop offset="26%" stopColor={DECO_FOIL_EDITION.whiteGoldMid} />
            <stop offset="50%" stopColor={DECO_FOIL_EDITION.whiteGoldLight} />
            <stop offset="76%" stopColor={DECO_FOIL_EDITION.whiteGoldDeep} />
            <stop offset="100%" stopColor="#F5E6BF" />
          </linearGradient>

          <radialGradient
            id={safeGradId}
            cx={cfg.safeZone.cx}
            cy={cfg.safeZone.cy}
            r={Math.max(cfg.safeZone.rx, cfg.safeZone.ry)}
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#000000" />
            <stop offset="70%" stopColor="#000000" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </radialGradient>

          <mask id={safeMaskId}>
            <rect x="0" y="0" width={PLATE_W} height={PLATE_H} fill="#FFFFFF" />
            <ellipse
              cx={cfg.safeZone.cx}
              cy={cfg.safeZone.cy}
              rx={cfg.safeZone.rx}
              ry={cfg.safeZone.ry}
              fill={`url(#${safeGradId})`}
            />
            <ellipse
              cx={cfg.safeZone.cx}
              cy={cfg.safeZone.cy}
              rx={cfg.safeZone.rx * 0.72}
              ry={cfg.safeZone.ry * 0.72}
              fill="#000000"
            />
          </mask>
        </defs>

        {renderFiligreeGeometry(`url(#${foilGradId})`, safeMaskId, 1)}
      </svg>

      {/* Pass 3: Whisper-light diagonal catchlight sheen (shifts on hover/focus/tilt/scroll; calm at rest) */}
      <svg
        viewBox={`0 0 ${PLATE_W} ${PLATE_H}`}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="deco-foil-specular pointer-events-none absolute inset-0 h-full w-full mix-blend-screen"
      >
        <defs>
          <linearGradient id={sheenGradId} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={PLATE_W} y2={PLATE_H}>
            <stop offset="0%" stopColor="#FFF8E4" stopOpacity="0" />
            <stop offset="38%" stopColor="#FFF8E4" stopOpacity="0.12" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="62%" stopColor="#F0D89E" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#D8B364" stopOpacity="0" />
          </linearGradient>
        </defs>
        {renderFiligreeGeometry(`url(#${sheenGradId})`, safeMaskId, 1)}
      </svg>

      {/* Soft diagonal foil glint bar that glides smoothly on card hover/tilt (zero JS, GPU-only) */}
      <div
        aria-hidden="true"
        className="deco-foil-catchlight pointer-events-none absolute inset-[-20%] -rotate-12"
      />
    </div>
  );
};
