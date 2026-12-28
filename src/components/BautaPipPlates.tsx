import React, { useId } from 'react';
import type { BautaPipRank, BautaPipSuit, BautaPipSpec } from '../engine/bautaPips';

interface BautaPipPlateProps {
  card: BautaPipSpec;
  compact?: boolean;
  showCornerIndices?: boolean;
}

const INK_SEPIA = '#281D12';
const INK_SEPIA_SOFT = '#44321F';
const GOLD_OUTLINE = '#5E4218';

const SUIT_INDEX_INK: Record<BautaPipSuit, string> = {
  Wands: '#3A2310',
  Cups: '#1C4539',
  Swords: '#29383C',
  Pentacles: '#6D1D23',
};

/**
 * 15th-century Venetian Renaissance 8-pointed compass-star gold medallion (Bauta Pentacle / Coin).
 * Iron-gall sepia outlines, muted antique gold leaf, crisp beaded rim, zero blur filters.
 */
export const BautaPentacleSprite: React.FC<{
  x: number;
  y: number;
  scale?: number;
  idPrefix: string;
}> = ({ x, y, scale = 1, idPrefix }) => {
  const r = 62 * scale;
  const starMajor = 42 * scale;
  const starMinor = 20 * scale;
  const starOrdinal = 33 * scale;
  const starOrdinalMinor = 15 * scale;

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Crisp engraved offset plate shadow (no soft CSS blur) */}
      <circle cx={2.2 * scale} cy={3.4 * scale} r={r} fill={INK_SEPIA} opacity={0.22} />

      {/* Outer bronze/antique-gold coin rim */}
      <circle
        cx="0"
        cy="0"
        r={r}
        fill={`url(#${idPrefix}-gold-radial)`}
        stroke={INK_SEPIA}
        strokeWidth="2.8"
      />
      <circle
        cx="0"
        cy="0"
        r={r - 4.8 * scale}
        fill="none"
        stroke={GOLD_OUTLINE}
        strokeWidth="1.25"
      />

      {/* Beaded pearl ring (24 stamped dots around coin perimeter) */}
      {Array.from({ length: 24 }).map((_, i) => {
        const rad = (i * 15 * Math.PI) / 180;
        const pr = r - 9 * scale;
        return (
          <circle
            key={i}
            cx={Math.cos(rad) * pr}
            cy={Math.sin(rad) * pr}
            r={2.1 * scale}
            fill="#F3E2AE"
            stroke={INK_SEPIA}
            strokeWidth="0.9"
          />
        );
      })}

      {/* Recessed inner gold-leaf field */}
      <circle
        cx="0"
        cy="0"
        r={r - 13.5 * scale}
        fill={`url(#${idPrefix}-gold-dark)`}
        stroke={INK_SEPIA}
        strokeWidth="1.8"
      />

      {/* Hand-cut burin radial hatch lines */}
      {Array.from({ length: 32 }).map((_, i) => {
        const rad = (i * 11.25 * Math.PI) / 180;
        const r1 = r - 13.5 * scale;
        const r2 = r - 21.5 * scale;
        return (
          <line
            key={i}
            x1={Math.cos(rad) * r1}
            y1={Math.sin(rad) * r1}
            x2={Math.cos(rad) * r2}
            y2={Math.sin(rad) * r2}
            stroke="#4F3715"
            strokeWidth="0.95"
            opacity={0.72}
          />
        );
      })}

      {/* 8-Pointed Venetian Compass Star — Cardinal rays */}
      {[0, 90, 180, 270].map((angle) => (
        <g key={`cardinal-${angle}`} transform={`rotate(${angle})`}>
          <path
            d={`M 0 0 L 0 ${-starMajor} L ${-starMinor} 0 Z`}
            fill="#F3E1AA"
            stroke={INK_SEPIA}
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
          <path
            d={`M 0 0 L 0 ${-starMajor} L ${starMinor} 0 Z`}
            fill="#8D6826"
            stroke={INK_SEPIA}
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
        </g>
      ))}

      {/* 8-Pointed Venetian Compass Star — Ordinal rays */}
      {[45, 135, 225, 315].map((angle) => (
        <g key={`ordinal-${angle}`} transform={`rotate(${angle})`}>
          <path
            d={`M 0 0 L 0 ${-starOrdinal} L ${-starOrdinalMinor} 0 Z`}
            fill="#DEC37E"
            stroke={INK_SEPIA}
            strokeWidth="0.95"
            strokeLinejoin="round"
          />
          <path
            d={`M 0 0 L 0 ${-starOrdinal} L ${starOrdinalMinor} 0 Z`}
            fill="#6B4C19"
            stroke={INK_SEPIA}
            strokeWidth="0.95"
            strokeLinejoin="round"
          />
        </g>
      ))}

      {/* Central hammered boss cabochon */}
      <circle cx="0" cy="0" r={9.2 * scale} fill={INK_SEPIA} />
      <circle cx="0" cy="0" r={7.6 * scale} fill={`url(#${idPrefix}-gold-radial)`} />
      <circle cx="0" cy="0" r={4.8 * scale} fill="#E6CA82" stroke={GOLD_OUTLINE} strokeWidth="0.85" />
      <circle cx={-1.6 * scale} cy={-1.6 * scale} r={1.8 * scale} fill="#F9EED0" opacity={0.85} />
    </g>
  );
};

/**
 * 15th-century Venetian verdigris-bronze ceremonial chalice (Bauta Cup / Chalice).
 * Aged iron-gall sepia outlines, classical gadrooning with engraved cross-hatching, antique-gold rim.
 */
export const BautaCupSprite: React.FC<{
  x: number;
  y: number;
  scale?: number;
  idPrefix: string;
}> = ({ x, y, scale = 1, idPrefix }) => {
  const s = scale;

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Crisp engraved ground contact shadow */}
      <ellipse cx={1.5 * s} cy={67 * s} rx={40 * s} ry={8 * s} fill={INK_SEPIA} opacity={0.22} />

      {/* Stepped pedestal base */}
      <path
        d={`M ${-39 * s} ${62 * s} Q 0 ${68 * s} ${39 * s} ${62 * s} L ${42 * s} ${67 * s} Q 0 ${73 * s} ${-42 * s} ${67 * s} Z`}
        fill={`url(#${idPrefix}-verdigris-dark)`}
        stroke={INK_SEPIA}
        strokeWidth="2.0"
        strokeLinejoin="round"
      />
      <ellipse
        cx="0"
        cy={62 * s}
        rx={39 * s}
        ry={7.6 * s}
        fill={`url(#${idPrefix}-verdigris-base)`}
        stroke={INK_SEPIA}
        strokeWidth="1.9"
      />
      <ellipse
        cx="0"
        cy={58.5 * s}
        rx={30 * s}
        ry={5.6 * s}
        fill={`url(#${idPrefix}-verdigris-light)`}
        stroke={INK_SEPIA}
        strokeWidth="1.4"
      />

      {/* Turned baluster stem & knop */}
      <path
        d={`M ${-10 * s} ${58 * s} L ${-7 * s} ${41 * s} Q ${-18 * s} ${32 * s} ${-7 * s} ${23 * s} L ${-11 * s} ${15 * s} L ${11 * s} ${15 * s} L ${7 * s} ${23 * s} Q ${18 * s} ${32 * s} ${7 * s} ${41 * s} L ${10 * s} ${58 * s} Z`}
        fill={`url(#${idPrefix}-verdigris-base)`}
        stroke={INK_SEPIA}
        strokeWidth="2.0"
        strokeLinejoin="round"
      />
      {/* Antique-gold turned collar rings */}
      <ellipse
        cx="0"
        cy={32 * s}
        rx={16 * s}
        ry={4.6 * s}
        fill={`url(#${idPrefix}-gold-radial)`}
        stroke={INK_SEPIA}
        strokeWidth="1.5"
      />
      <ellipse
        cx="0"
        cy={15 * s}
        rx={12.5 * s}
        ry={3.8 * s}
        fill={`url(#${idPrefix}-gold-radial)`}
        stroke={INK_SEPIA}
        strokeWidth="1.35"
      />

      {/* Scrolled Italian swan-neck handles */}
      <path
        d={`M ${-37 * s} ${-14 * s} C ${-62 * s} ${-26 * s} ${-64 * s} ${18 * s} ${-24 * s} ${21 * s} C ${-46 * s} ${15 * s} ${-46 * s} ${-9 * s} ${-37 * s} ${-14 * s} Z`}
        fill={`url(#${idPrefix}-verdigris-base)`}
        stroke={INK_SEPIA}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d={`M ${37 * s} ${-14 * s} C ${62 * s} ${-26 * s} ${64 * s} ${18 * s} ${24 * s} ${21 * s} C ${46 * s} ${15 * s} ${46 * s} ${-9 * s} ${37 * s} ${-14 * s} Z`}
        fill={`url(#${idPrefix}-verdigris-base)`}
        stroke={INK_SEPIA}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />

      {/* Chalice bowl silhouette */}
      <path
        d={`M ${-41 * s} ${-31 * s} C ${-43 * s} ${7 * s} ${-23 * s} ${18 * s} 0 ${18 * s} C ${23 * s} ${18 * s} ${43 * s} ${7 * s} ${41 * s} ${-31 * s} Z`}
        fill={`url(#${idPrefix}-verdigris-body)`}
        stroke={INK_SEPIA}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Engraved oxblood band accent below lip */}
      <path
        d={`M ${-41 * s} ${-22 * s} Q 0 ${-14 * s} ${41 * s} ${-22 * s}`}
        fill="none"
        stroke="#6E1B20"
        strokeWidth={2.2 * s}
        opacity={0.7}
      />

      {/* Classical gadroon ribs & subtle verdigris highlight ridges */}
      {[-28, -14, 0, 14, 28].map((gx, i) => (
        <path
          key={`rib-${i}`}
          d={`M ${gx * 1.18 * s} ${-24 * s} Q ${gx * 0.88 * s} ${-2 * s} ${gx * 0.42 * s} ${16 * s}`}
          fill="none"
          stroke={INK_SEPIA}
          strokeWidth="1.35"
          opacity={0.78}
        />
      ))}
      {[-21, -7, 7, 21].map((gx, i) => (
        <path
          key={`hil-${i}`}
          d={`M ${gx * 1.2 * s} ${-21 * s} Q ${gx * 0.84 * s} ${-2 * s} ${gx * 0.42 * s} ${14 * s}`}
          fill="none"
          stroke="#7CA89C"
          strokeWidth="1.05"
          opacity={0.62}
        />
      ))}

      {/* Subtle Renaissance right-side shadow hatching */}
      {[-12, -4, 4, 10].map((hy, i) => (
        <line
          key={`hatch-${i}`}
          x1={22 * s}
          y1={hy * s}
          x2={34 * s}
          y2={(hy - 4) * s}
          stroke={INK_SEPIA}
          strokeWidth="0.9"
          opacity={0.45}
        />
      ))}

      {/* Flared antique-gold rim lip */}
      <ellipse
        cx="0"
        cy={-30 * s}
        rx={43 * s}
        ry={10.5 * s}
        fill={`url(#${idPrefix}-verdigris-dark)`}
        stroke={INK_SEPIA}
        strokeWidth="2.0"
      />
      <ellipse
        cx="0"
        cy={-32.5 * s}
        rx={41.5 * s}
        ry={9.2 * s}
        fill={`url(#${idPrefix}-gold-radial)`}
        stroke={INK_SEPIA}
        strokeWidth="1.9"
      />
      <ellipse
        cx="0"
        cy={-32.5 * s}
        rx={34.5 * s}
        ry={6.8 * s}
        fill="#1E362E"
        stroke={INK_SEPIA}
        strokeWidth="1.1"
      />
    </g>
  );
};

/**
 * Computes a point along the quadratic centerline of a curved Italian blade.
 * t=0 is tip (0, -370), t=1 is guard (0, 260).
 */
function quadPoint(t: number, curve: number, tipY: number, guardY: number) {
  const mt = 1 - t;
  const x = 2 * mt * t * curve;
  const midY = (tipY + guardY) * 0.5;
  const y = mt * mt * tipY + 2 * mt * t * midY + t * t * guardY;
  const dx = 2 * (1 - 2 * t) * curve;
  const dy = guardY - tipY;
  const len = Math.hypot(dx, dy) || 1;
  // Unit normal perpendicular to centerline (pointing right when blade points up)
  const nx = dy / len;
  const ny = -dx / len;
  return { x, y, nx, ny };
}

/**
 * Builds left/right faceted polygons along a slender gently curved Italian tarocchi blade.
 */
function buildCurvedBladePaths(s: number, curveRaw: number) {
  const tipY = -370 * s;
  const guardY = 262 * s;
  const curve = curveRaw * s;
  const steps = 16;

  // Blade width tapers from fine tip to gentle shoulders at guard
  const widthAt = (t: number) => {
    if (t < 0.08) return (t / 0.08) * 6.2 * s;
    return (6.2 + 6.4 * Math.pow(t, 0.85)) * s;
  };

  const centerPts: string[] = [];
  const leftEdge: string[] = [];
  const rightEdge: string[] = [];
  const fullerPts: string[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const p = quadPoint(t, curve, tipY, guardY);
    const w = widthAt(t);
    centerPts.push(`${p.x.toFixed(2)} ${p.y.toFixed(2)}`);
    leftEdge.push(`${(p.x - p.nx * w).toFixed(2)} ${(p.y - p.ny * w).toFixed(2)}`);
    rightEdge.push(`${(p.x + p.nx * w).toFixed(2)} ${(p.y + p.ny * w).toFixed(2)}`);
    if (i >= 2 && i <= steps - 1) {
      fullerPts.push(`${p.x.toFixed(2)} ${p.y.toFixed(2)}`);
    }
  }

  const lightSide = `M ${centerPts[0]} L ${leftEdge.slice(1).join(' L ')} L ${centerPts[centerPts.length - 1]} L ${centerPts
    .slice(1, -1)
    .reverse()
    .join(' L ')} Z`;
  const darkSide = `M ${centerPts[0]} L ${rightEdge.slice(1).join(' L ')} L ${centerPts[centerPts.length - 1]} L ${centerPts
    .slice(1, -1)
    .reverse()
    .join(' L ')} Z`;
  const spinePath = `M ${fullerPts.join(' L ')}`;

  // Gentle shadow offset copy of centerline
  const shadowPath = `M ${centerPts
    .map((pt) => {
      const [px, py] = pt.split(' ').map(Number);
      return `${(px + 2.4 * s).toFixed(2)} ${(py + 2.6 * s).toFixed(2)}`;
    })
    .join(' L ')}`;

  // Hatch tick marks along dark bevel side for authentic intaglio print character
  const hatchLines: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
  for (let i = 3; i <= steps - 2; i += 2) {
    const t = i / steps;
    const p = quadPoint(t, curve, tipY, guardY);
    const w = widthAt(t) * 0.85;
    hatchLines.push({
      x1: p.x + p.nx * 1.2 * s,
      y1: p.y + p.ny * 1.2 * s,
      x2: p.x + p.nx * w,
      y2: p.y + p.ny * w + 3 * s,
    });
  }

  return { lightSide, darkSide, spinePath, shadowPath, hatchLines };
}

/**
 * 15th-century Venetian forged-steel Italian sword with slender gently curved blade,
 * swept Renaissance quillons, wire-wrapped oxblood grip, and iron-gall sepia outlines.
 */
export const BautaSwordSprite: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotationDeg?: number;
  flipX?: boolean;
  curveAmount?: number;
  ornamentScale?: number;
  idPrefix: string;
}> = ({
  x,
  y,
  scale = 1,
  rotationDeg = 0,
  flipX = false,
  curveAmount = 0,
  ornamentScale = 1,
  idPrefix,
}) => {
  const s = scale;
  const hs = s * ornamentScale;
  const { lightSide, darkSide, spinePath, shadowPath, hatchLines } = buildCurvedBladePaths(
    s,
    curveAmount
  );

  // Tangent angle at guard so hilt aligns naturally with curved blade entry
  const guardTanDx = -2 * curveAmount * s;
  const guardTanDy = 632 * s;
  const guardAngleDeg =
    Math.abs(curveAmount) > 1
      ? (Math.atan2(guardTanDx, guardTanDy) * 180) / Math.PI * -0.55
      : 0;

  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${rotationDeg})${flipX ? ' scale(-1, 1)' : ''}`}
    >
      {/* Crisp engraved drop shadow (zero blur filter) */}
      <path
        d={shadowPath}
        fill="none"
        stroke={INK_SEPIA}
        strokeWidth={11 * s}
        strokeLinecap="round"
        opacity={0.14}
      />

      {/* Slender Curved Italian Blade — lit steel bevel */}
      <path
        d={lightSide}
        fill={`url(#${idPrefix}-steel-lit)`}
        stroke={INK_SEPIA}
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      {/* Shaded verdigris-slate bevel */}
      <path
        d={darkSide}
        fill={`url(#${idPrefix}-steel-blade)`}
        stroke={INK_SEPIA}
        strokeWidth="1.65"
        strokeLinejoin="round"
      />

      {/* Subtle burin cross-hatching on shaded side */}
      {hatchLines.map((h, i) => (
        <line
          key={i}
          x1={h.x1}
          y1={h.y1}
          x2={h.x2}
          y2={h.y2}
          stroke={INK_SEPIA}
          strokeWidth={0.85}
          opacity={0.48}
        />
      ))}

      {/* Central ridge / fuller groove */}
      <path
        d={spinePath}
        fill="none"
        stroke={INK_SEPIA}
        strokeWidth={1.55 * s}
        strokeLinecap="round"
      />

      {/* Swept Hilt aligned gracefully with blade curve */}
      <g transform={`translate(0, ${262 * s}) rotate(${guardAngleDeg})`}>
        {/* Antique-gold & slate swept crossguard (quillons) */}
        <path
          d={`M ${-36 * hs} ${-4 * s} C ${-22 * hs} ${7 * s} ${-10 * hs} ${3 * s} 0 ${0} C ${10 * hs} ${3 * s} ${22 * hs} ${7 * s} ${36 * hs} ${-4 * s} C ${28 * hs} ${12 * s} ${12 * hs} ${11 * s} 0 ${8 * s} C ${-12 * hs} ${11 * s} ${-28 * hs} ${12 * s} ${-36 * hs} ${-4 * s} Z`}
          fill={`url(#${idPrefix}-steel-guard)`}
          stroke={INK_SEPIA}
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        {/* Antique-gold ecusson collar */}
        <path
          d={`M ${-8 * s} ${-2 * s} L 0 ${11 * s} L ${8 * s} ${-2 * s} Z`}
          fill={`url(#${idPrefix}-gold-radial)`}
          stroke={INK_SEPIA}
          strokeWidth="1.1"
        />

        {/* Quillon knop finials */}
        <circle
          cx={-36 * hs}
          cy={-4 * s}
          r={4.2 * Math.max(hs, 0.72 * s)}
          fill={`url(#${idPrefix}-steel-pommel)`}
          stroke={INK_SEPIA}
          strokeWidth="1.35"
        />
        <circle
          cx={36 * hs}
          cy={-4 * s}
          r={4.2 * Math.max(hs, 0.72 * s)}
          fill={`url(#${idPrefix}-steel-pommel)`}
          stroke={INK_SEPIA}
          strokeWidth="1.35"
        />

        {/* Graceful Italian knuckle-bow loop */}
        <path
          d={`M ${-11 * hs} ${6 * s} C ${-28 * hs} ${18 * s} ${-27 * hs} ${58 * s} ${-6 * hs} ${69 * s} L 0 ${69 * s}`}
          fill="none"
          stroke={INK_SEPIA}
          strokeWidth={4.8 * Math.max(0.65 * s, hs * 0.78)}
          strokeLinecap="round"
        />
        <path
          d={`M ${-11 * hs} ${6 * s} C ${-28 * hs} ${18 * s} ${-27 * hs} ${58 * s} ${-6 * hs} ${69 * s} L 0 ${69 * s}`}
          fill="none"
          stroke={`url(#${idPrefix}-steel-guard)`}
          strokeWidth={2.4 * Math.max(0.65 * s, hs * 0.78)}
          strokeLinecap="round"
        />

        {/* Oxblood leather & antique-gold wire-wrapped grip */}
        <rect
          x={-5.8 * s}
          y={8 * s}
          width={11.6 * s}
          height={60 * s}
          rx={3 * s}
          fill="#5B161B"
          stroke={INK_SEPIA}
          strokeWidth="1.7"
        />
        {Array.from({ length: 7 }).map((_, i) => (
          <line
            key={i}
            x1={-5.2 * s}
            y1={(14 + i * 7.5) * s}
            x2={5.2 * s}
            y2={(11 + i * 7.5) * s}
            stroke="#D6BE82"
            strokeWidth={1.3 * s}
            opacity={0.85}
          />
        ))}

        {/* Turned urn pommel & peen button */}
        <circle
          cx="0"
          cy={78 * s}
          r={9.5 * s}
          fill={`url(#${idPrefix}-steel-pommel)`}
          stroke={INK_SEPIA}
          strokeWidth="1.8"
        />
        <ellipse
          cx={-2.2 * s}
          cy={75.5 * s}
          rx={3 * s}
          ry={2 * s}
          fill="#EFE7D3"
          opacity={0.72}
        />
        <circle cx="0" cy={89 * s} r={3.2 * s} fill={`url(#${idPrefix}-gold-radial)`} stroke={INK_SEPIA} strokeWidth="1.1" />
      </g>
    </g>
  );
};

/**
 * 15th-century Venetian carved & turned walnut baton sprouting muted olive & antique-gold laurel shoots.
 * Harmonizes directly with the Bauta Ace of Wands silhouette (tapered shaft, turned collars, urn cap, spindle base).
 */
export const BautaWandSprite: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotationDeg?: number;
  flipX?: boolean;
  ornamentScale?: number;
  idPrefix: string;
}> = ({ x, y, scale = 1, rotationDeg = 0, flipX = false, ornamentScale = 1, idPrefix }) => {
  const s = scale;
  const fs = s * ornamentScale;
  const showFullSprigs = ornamentScale >= 0.48;

  // Tapered turned walnut profile (broader upper bell, graceful slender lower waist, slight flare at base)
  const shaftPath = [
    `M ${-11.5 * s} ${-336 * s}`,
    `C ${-13.5 * s} ${-260 * s} ${-11 * s} ${-160 * s} ${-8.5 * s} ${-40 * s}`,
    `C ${-6.8 * s} ${70 * s} ${-6.2 * s} ${190 * s} ${-7.8 * s} ${280 * s}`,
    `C ${-9 * s} ${312 * s} ${-8.2 * s} ${328 * s} ${-6.5 * s} ${334 * s}`,
    `L ${6.5 * s} ${334 * s}`,
    `C ${8.2 * s} ${328 * s} ${9 * s} ${312 * s} ${7.8 * s} ${280 * s}`,
    `C ${6.2 * s} ${190 * s} ${6.8 * s} ${70 * s} ${8.5 * s} ${-40 * s}`,
    `C ${11 * s} ${-160 * s} ${13.5 * s} ${-260 * s} ${11.5 * s} ${-336 * s}`,
    'Z',
  ].join(' ');

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotationDeg})${flipX ? ' scale(-1, 1)' : ''}`}>
      {/* Crisp engraved offset shadow (no blur filter) */}
      <path
        d={shaftPath}
        transform={`translate(${2.6 * s}, ${2.8 * s})`}
        fill={INK_SEPIA}
        opacity={0.18}
      />

      {/* Restrained laurel / olive shoots tucked behind shaft */}
      {[-248, -124, 0, 124, 240].map((ly, i) => {
        const dir = i % 2 === 0 ? 1 : -1;
        const reach = showFullSprigs ? 1 : 0.72;
        return (
          <g key={`shoot-${i}`} transform={`translate(${dir * 7.5 * s}, ${ly * s})`}>
            {/* Slender curved twig */}
            <path
              d={`M 0 0 C ${dir * 16 * fs * reach} ${-9 * fs} ${dir * 29 * fs * reach} ${-15 * fs} ${dir * 42 * fs * reach} ${-20 * fs}`}
              fill="none"
              stroke={INK_SEPIA}
              strokeWidth={Math.max(1.2, 1.8 * s)}
              strokeLinecap="round"
            />
            {/* Antique-gold laurel leaf (fuller teardrop silhouette legible at ~84px) */}
            <path
              d={`M ${dir * 16 * fs * reach} ${-8 * fs} Q ${dir * 31 * fs * reach} ${-30 * fs} ${dir * 52 * fs * reach} ${-26 * fs} Q ${dir * 35 * fs * reach} ${-10 * fs} ${dir * 16 * fs * reach} ${-8 * fs} Z`}
              fill={`url(#${idPrefix}-gold-leaf)`}
              stroke={INK_SEPIA}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* Muted olive companion leaf (only on fuller ranks for airy ~80px silhouettes) */}
            {showFullSprigs && (
              <path
                d={`M ${dir * 26 * fs} ${-13 * fs} Q ${dir * 45 * fs} ${0 * fs} ${dir * 60 * fs} ${-14 * fs} Q ${dir * 44 * fs} ${-25 * fs} ${dir * 26 * fs} ${-13 * fs} Z`}
                fill={`url(#${idPrefix}-olive-leaf)`}
                stroke={INK_SEPIA}
                strokeWidth="1.1"
                strokeLinejoin="round"
              />
            )}
            {/* Subtle oxblood/gold berry bud */}
            <circle
              cx={dir * 21 * fs * reach}
              cy={-19 * fs}
              r={Math.max(1.9, 2.7 * fs)}
              fill={i % 2 === 0 ? '#D8B76D' : '#7C1F25'}
              stroke={INK_SEPIA}
              strokeWidth="0.9"
            />
          </g>
        );
      })}

      {/* Carved tapered walnut shaft */}
      <path
        d={shaftPath}
        fill={`url(#${idPrefix}-wand-wood)`}
        stroke={INK_SEPIA}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />

      {/* Organic intaglio wood-grain curves & carved acanthus flourish near upper bell */}
      <path
        d={`M ${-4 * s} ${-318 * s} C ${-6 * s} ${-240 * s} ${-2.5 * s} ${-140 * s} ${-2 * s} ${-20 * s} C ${-1.5 * s} ${100 * s} ${-3 * s} ${220 * s} ${-2 * s} ${312 * s}`}
        fill="none"
        stroke="#221409"
        strokeWidth="1.05"
        opacity={0.72}
      />
      <path
        d={`M ${3 * s} ${-314 * s} C ${5 * s} ${-240 * s} ${2.2 * s} ${-130 * s} ${2.6 * s} ${10 * s} C ${2 * s} ${130 * s} ${3.2 * s} ${230 * s} ${2.8 * s} ${308 * s}`}
        fill="none"
        stroke="#9A7248"
        strokeWidth="0.95"
        opacity={0.55}
      />
      {/* Carved Renaissance C-scroll flourish on upper baton bell */}
      <path
        d={`M 0 ${-310 * s} C ${-7 * s} ${-296 * s} ${7 * s} ${-278 * s} 0 ${-262 * s} C ${-6 * s} ${-246 * s} ${6 * s} ${-230 * s} 0 ${-212 * s}`}
        fill="none"
        stroke={INK_SEPIA}
        strokeWidth="1.0"
        opacity={0.68}
      />
      {Array.from({ length: 12 }).map((_, i) => {
        const wy = (-285 + i * 52) * s;
        const hw = (wy < -60 * s ? 8.5 : 5.5) * s;
        return (
          <line
            key={`grain-${i}`}
            x1={-hw}
            y1={wy}
            x2={hw}
            y2={wy + 1.8 * s}
            stroke={INK_SEPIA}
            strokeWidth="0.95"
            opacity={0.48}
          />
        );
      })}

      {/* Sculpted turned waist rings & antique-gold inlay collars */}
      {[
        { y: -332, w: 15 },
        { y: -200, w: 12.5 },
        { y: -44, w: 11.2 },
        { y: 126, w: 10 },
        { y: 278, w: 10.6 },
        { y: 328, w: 9.8 },
      ].map((c, i) => (
        <g key={`collar-${i}`} transform={`translate(0, ${c.y * s})`}>
          <ellipse
            cx="0"
            cy="0"
            rx={c.w * s}
            ry={4.2 * s}
            fill={`url(#${idPrefix}-gold-radial)`}
            stroke={INK_SEPIA}
            strokeWidth="1.45"
          />
          <ellipse
            cx="0"
            cy={-1.2 * s}
            rx={c.w * 0.72 * s}
            ry={1.5 * s}
            fill="#F1DEAA"
            opacity={0.55}
          />
        </g>
      ))}

      {/* Upper turned domed cap / acorn finial (matches Ace of Wands head) */}
      <path
        d={`M ${-14 * s} ${-336 * s} C ${-15 * s} ${-356 * s} ${-9 * s} ${-368 * s} 0 ${-372 * s} C ${9 * s} ${-368 * s} ${15 * s} ${-356 * s} ${14 * s} ${-336 * s} Z`}
        fill={`url(#${idPrefix}-wand-wood)`}
        stroke={INK_SEPIA}
        strokeWidth="2.0"
        strokeLinejoin="round"
      />
      <ellipse
        cx="0"
        cy={-336 * s}
        rx={15 * s}
        ry={4.8 * s}
        fill={`url(#${idPrefix}-gold-radial)`}
        stroke={INK_SEPIA}
        strokeWidth="1.5"
      />
      <circle
        cx="0"
        cy={-372 * s}
        r={3.5 * s}
        fill={`url(#${idPrefix}-gold-radial)`}
        stroke={INK_SEPIA}
        strokeWidth="1.1"
      />

      {/* Lower turned wooden spindle finial (matches Ace of Wands foot) */}
      <path
        d={`M ${-9 * s} ${334 * s} L ${-5 * s} ${350 * s} Q 0 ${372 * s} 0 ${372 * s} Q 0 ${372 * s} ${5 * s} ${350 * s} L ${9 * s} ${334 * s} Z`}
        fill={`url(#${idPrefix}-wand-wood)`}
        stroke={INK_SEPIA}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <ellipse
        cx="0"
        cy={346 * s}
        rx={7.2 * s}
        ry={2.8 * s}
        fill={`url(#${idPrefix}-gold-radial)`}
        stroke={INK_SEPIA}
        strokeWidth="1.0"
      />
    </g>
  );
};

/**
 * Compact 15th-century Venetian suit emblem for corner indices (legible at ~80px hand-fan scale).
 */
const BautaMiniSuitGlyph: React.FC<{ suit: BautaPipSuit; idPrefix: string }> = ({
  suit,
  idPrefix,
}) => {
  if (suit === 'Pentacles') {
    return (
      <g>
        <circle r="21" fill={`url(#${idPrefix}-gold-radial)`} stroke={INK_SEPIA} strokeWidth="2.4" />
        <circle r="15.5" fill="none" stroke={GOLD_OUTLINE} strokeWidth="1.2" />
        {[0, 90, 180, 270].map((a) => (
          <path
            key={a}
            transform={`rotate(${a})`}
            d="M 0 0 L 0 -14 L -6 0 Z"
            fill="#F4E3B0"
            stroke={INK_SEPIA}
            strokeWidth="0.9"
          />
        ))}
        {[0, 90, 180, 270].map((a) => (
          <path
            key={`d-${a}`}
            transform={`rotate(${a})`}
            d="M 0 0 L 0 -14 L 6 0 Z"
            fill="#835F22"
            stroke={INK_SEPIA}
            strokeWidth="0.9"
          />
        ))}
        <circle r="4.2" fill="#6D1D23" stroke={INK_SEPIA} strokeWidth="1.1" />
      </g>
    );
  }
  if (suit === 'Cups') {
    return (
      <g>
        <path
          d="M -18 -14 C -20 4 -10 10 0 10 C 10 10 20 4 18 -14 Z"
          fill={`url(#${idPrefix}-verdigris-body)`}
          stroke={INK_SEPIA}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <ellipse
          cx="0"
          cy="-14"
          rx="18"
          ry="4.8"
          fill={`url(#${idPrefix}-gold-radial)`}
          stroke={INK_SEPIA}
          strokeWidth="1.8"
        />
        <path
          d="M -4 10 L -3 19 L 3 19 L 4 10 Z"
          fill={`url(#${idPrefix}-verdigris-base)`}
          stroke={INK_SEPIA}
          strokeWidth="1.8"
        />
        <ellipse
          cx="0"
          cy="21"
          rx="13"
          ry="3.6"
          fill={`url(#${idPrefix}-gold-radial)`}
          stroke={INK_SEPIA}
          strokeWidth="1.7"
        />
      </g>
    );
  }
  if (suit === 'Swords') {
    return (
      <g transform="rotate(14)">
        <path
          d="M 0 -25 Q -7 -7 0 11 L 5 11 Q 0 -7 0 -25 Z"
          fill={`url(#${idPrefix}-steel-lit)`}
          stroke={INK_SEPIA}
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <path
          d="M 0 -25 Q 3 -7 5 11 L 1 11 Z"
          fill={`url(#${idPrefix}-steel-blade)`}
          stroke={INK_SEPIA}
          strokeWidth="1.3"
        />
        <path
          d="M -12 10 Q 0 14 13 10"
          fill="none"
          stroke={`url(#${idPrefix}-gold-radial)`}
          strokeWidth="4.6"
          strokeLinecap="round"
        />
        <path
          d="M -12 10 Q 0 14 13 10"
          fill="none"
          stroke={INK_SEPIA}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <line x1="1" y1="12" x2="1" y2="23" stroke="#6D1D23" strokeWidth="5.2" strokeLinecap="round" />
        <circle cx="1" cy="24" r="3.4" fill={`url(#${idPrefix}-gold-radial)`} stroke={INK_SEPIA} strokeWidth="1.2" />
      </g>
    );
  }
  // Wands (turned baton with twin gold laurel leaves)
  return (
    <g transform="rotate(24)">
      <path
        d="M -2 -8 Q -13 -15 -14 -4 Q -6 0 -2 -8 Z"
        fill={`url(#${idPrefix}-gold-leaf)`}
        stroke={INK_SEPIA}
        strokeWidth="1.3"
      />
      <path
        d="M 2 1 Q 13 -5 14 5 Q 6 10 2 1 Z"
        fill={`url(#${idPrefix}-olive-leaf)`}
        stroke={INK_SEPIA}
        strokeWidth="1.3"
      />
      <path
        d="M -4.2 -20 L 4.2 -20 L 2.8 22 L -2.8 22 Z"
        fill={`url(#${idPrefix}-wand-wood)`}
        stroke={INK_SEPIA}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <ellipse cx="0" cy="-21" rx="5.2" ry="3.2" fill={`url(#${idPrefix}-gold-radial)`} stroke={INK_SEPIA} strokeWidth="1.3" />
      <ellipse cx="0" cy="-2" rx="4.6" ry="2" fill={`url(#${idPrefix}-gold-radial)`} stroke={INK_SEPIA} strokeWidth="1.1" />
      <ellipse cx="0" cy="21" rx="3.8" ry="2.2" fill={`url(#${idPrefix}-gold-radial)`} stroke={INK_SEPIA} strokeWidth="1.1" />
    </g>
  );
};

/**
 * Restrained corner index (top-left & 180°-mirrored bottom-right) positioned inside
 * the stepped Venetian hairline frame for immediate ~80px hand-fan legibility.
 */
const BautaPipCornerIndex: React.FC<{
  suit: BautaPipSuit;
  numeral: string;
  idPrefix: string;
  mirrored?: boolean;
}> = ({ suit, numeral, idPrefix, mirrored = false }) => {
  const ink = SUIT_INDEX_INK[suit];
  const isTen = numeral === '10';

  return (
    <g
      transform={mirrored ? 'rotate(180, 424, 632)' : undefined}
      aria-hidden="true"
      className="pointer-events-none select-none"
    >
      <text
        x="132"
        y={isTen ? '178' : '180'}
        textAnchor="middle"
        fontSize={isTen ? 74 : 84}
        fontWeight="700"
        letterSpacing={isTen ? '-3' : '0'}
        fill={ink}
        style={{ fontFamily: 'var(--font-display, Georgia, serif)' }}
      >
        {numeral}
      </text>
      <g transform="translate(132, 226)">
        <BautaMiniSuitGlyph suit={suit} idPrefix={idPrefix} />
      </g>
      {/* Whisper-quiet antique-gold diamond stop */}
      <path d="M 132 264 L 137 269 L 132 274 L 127 269 Z" fill="#B89143" stroke={INK_SEPIA} strokeWidth="0.9" />
    </g>
  );
};

/**
 * Restrained 15th-century Venetian Renaissance stepped inner hairline frame, ribbons, and scrollwork.
 * Zero modern blur filters; strictly aged iron-gall sepia, oxblood, verdigris, and antique gold.
 */
const VenetianBackgroundScrollwork: React.FC<{
  suit: BautaPipSuit;
  rank: BautaPipRank;
  idPrefix: string;
}> = ({ suit, rank, idPrefix }) => {
  // Stepped corner path clears BautaTemplateOverlay's 4 corner rosette brackets (42..94, 40..92)
  const outerSteppedPath =
    'M 104 60 H 744 V 102 H 788 V 1162 H 744 V 1204 H 104 V 1162 H 60 V 102 H 104 Z';
  const goldSteppedPath =
    'M 110 66 H 738 V 108 H 782 V 1156 H 738 V 1198 H 110 V 1156 H 66 V 108 H 110 Z';
  const innerSteppedPath =
    'M 116 72 H 732 V 114 H 776 V 1150 H 732 V 1192 H 116 V 1150 H 72 V 114 H 116 Z';

  return (
    <g className="pointer-events-none select-none">
      {/* Restrained double sepia & antique-gold Renaissance stepped hairline frame */}
      <path
        d={outerSteppedPath}
        fill="none"
        stroke={INK_SEPIA_SOFT}
        strokeWidth="1.5"
        strokeLinejoin="miter"
        opacity={0.72}
      />
      <path
        d={goldSteppedPath}
        fill="none"
        stroke={`url(#${idPrefix}-frame-gold)`}
        strokeWidth="2.4"
        strokeLinejoin="miter"
        opacity={0.92}
      />
      <path
        d={innerSteppedPath}
        fill="none"
        stroke={INK_SEPIA}
        strokeWidth="0.95"
        strokeDasharray="10 6"
        opacity={0.28}
      />
      {/* Delicate antique-gold corner pin lozenges inside stepped inner shoulders */}
      {[
        [104, 102],
        [744, 102],
        [104, 1162],
        [744, 1162],
      ].map(([lx, ly], i) => (
        <path
          key={`pin-${i}`}
          d={`M ${lx} ${ly - 5} L ${lx + 5} ${ly} L ${lx} ${ly + 5} L ${lx - 5} ${ly} Z`}
          fill={`url(#${idPrefix}-gold-radial)`}
          stroke={INK_SEPIA}
          strokeWidth="0.95"
        />
      ))}

      {/* Two of Pentacles — iconic Venetian S-curve oxblood ribbon winding between coins */}
      {suit === 'Pentacles' && rank === 2 && (
        <g>
          {/* Crisp offset shadow */}
          <path
            d="M 424 386 C 652 496 652 636 424 636 C 196 636 196 776 424 886"
            transform="translate(4, 5)"
            fill="none"
            stroke={INK_SEPIA}
            strokeWidth="36"
            strokeLinecap="round"
            opacity={0.18}
          />
          {/* Sepia outer border */}
          <path
            d="M 424 386 C 652 496 652 636 424 636 C 196 636 196 776 424 886"
            fill="none"
            stroke={INK_SEPIA}
            strokeWidth="36"
            strokeLinecap="round"
          />
          {/* Oxblood silk folded ribbon */}
          <path
            d="M 424 386 C 652 496 652 636 424 636 C 196 636 196 776 424 886"
            fill="none"
            stroke={`url(#${idPrefix}-oxblood-ribbon)`}
            strokeWidth="31"
            strokeLinecap="round"
          />
          {/* Antique-gold woven border & verdigris pinstripe */}
          <path
            d="M 424 386 C 652 496 652 636 424 636 C 196 636 196 776 424 886"
            fill="none"
            stroke={`url(#${idPrefix}-gold-radial)`}
            strokeWidth="2.8"
          />
          <path
            d="M 424 386 C 652 496 652 636 424 636 C 196 636 196 776 424 886"
            fill="none"
            stroke="#2D554B"
            strokeWidth="1.2"
          />
          {/* Split-notch Venetian swallowtail banner ends */}
          <path
            d="M 424 386 C 392 356 364 334 332 320 L 348 344 L 320 356 C 356 368 390 378 424 386 Z"
            fill="#62161C"
            stroke={INK_SEPIA}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M 424 886 C 456 916 484 938 516 952 L 500 928 L 528 916 C 492 904 458 894 424 886 Z"
            fill="#62161C"
            stroke={INK_SEPIA}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* Even Pentacles (4, 6, 8, 10) — restrained vertical candelabra line & central rosette */}
      {suit === 'Pentacles' && (rank === 4 || rank === 6 || rank === 8 || rank === 10) && (
        <g opacity={0.62}>
          <line
            x1="424"
            y1="226"
            x2="424"
            y2="1046"
            stroke={INK_SEPIA_SOFT}
            strokeWidth="1.3"
            strokeDasharray="6 5"
          />
          <path
            d="M 424 636 C 362 636 336 558 298 558 M 424 636 C 486 636 512 558 550 558"
            fill="none"
            stroke="#50633E"
            strokeWidth="1.5"
          />
          <path
            d="M 424 636 C 362 636 336 714 298 714 M 424 636 C 486 636 512 714 550 714"
            fill="none"
            stroke="#50633E"
            strokeWidth="1.5"
          />
          <circle
            cx="424"
            cy="636"
            r="13"
            fill={`url(#${idPrefix}-gold-radial)`}
            stroke={INK_SEPIA}
            strokeWidth="1.6"
          />
          <circle cx="424" cy="636" r="4.5" fill="#761C22" stroke={INK_SEPIA} strokeWidth="0.9" />
        </g>
      )}

      {/* Two of Cups — vertical symmetrical Venetian olive-and-oxblood knot linking upper & lower chalices */}
      {suit === 'Cups' && rank === 2 && (
        <g opacity={0.9}>
          <path
            d="M 424 470 C 362 522 486 584 424 636 C 362 688 486 750 424 802"
            fill="none"
            stroke={INK_SEPIA}
            strokeWidth="6.2"
            strokeLinecap="round"
          />
          <path
            d="M 424 470 C 362 522 486 584 424 636 C 362 688 486 750 424 802"
            fill="none"
            stroke="#781D23"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M 424 470 C 486 522 362 584 424 636 C 486 688 362 750 424 802"
            fill="none"
            stroke={INK_SEPIA}
            strokeWidth="5.2"
            strokeLinecap="round"
          />
          <path
            d="M 424 470 C 486 522 362 584 424 636 C 486 688 362 750 424 802"
            fill="none"
            stroke="#3D6B5F"
            strokeWidth="2.9"
            strokeLinecap="round"
          />
          {/* Central gilded rosette clasp */}
          <circle
            cx="424"
            cy="636"
            r="21"
            fill={`url(#${idPrefix}-gold-radial)`}
            stroke={INK_SEPIA}
            strokeWidth="2.2"
          />
          <circle cx="424" cy="636" r="8.5" fill="#781D23" stroke={INK_SEPIA} strokeWidth="1.4" />
        </g>
      )}

      {/* Two & Three of Swords — Renaissance laurel wreath & oxblood silk knot inside curved almond */}
      {suit === 'Swords' && (rank === 2 || rank === 3) && (
        <g transform="translate(424, 636)">
          <circle r="68" fill="none" stroke={INK_SEPIA} strokeWidth="9.5" opacity={0.85} />
          <circle r="68" fill="none" stroke={`url(#${idPrefix}-gold-radial)`} strokeWidth="5.6" />
          {/* Laurel leaf sprigs around the wreath */}
          {Array.from({ length: 16 }).map((_, i) => (
            <g key={i} transform={`rotate(${i * 22.5})`}>
              <path
                d="M 0 -68 Q -9 -76 -4 -84 Q 2 -78 0 -68 Z"
                fill={`url(#${idPrefix}-olive-leaf)`}
                stroke={INK_SEPIA}
                strokeWidth="1.05"
              />
              <path
                d="M 0 -68 Q 9 -76 4 -84 Q -2 -78 0 -68 Z"
                fill={`url(#${idPrefix}-gold-leaf)`}
                stroke={INK_SEPIA}
                strokeWidth="0.95"
              />
            </g>
          ))}
          {/* Oxblood silk bow */}
          <path
            d="M -14 0 C -40 -24 -54 12 -14 2 M 14 0 C 40 -24 54 12 14 2"
            fill="#781C22"
            stroke={INK_SEPIA}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <ellipse
            cx="0"
            cy="0"
            rx="15"
            ry="11"
            fill="#601419"
            stroke={INK_SEPIA}
            strokeWidth="1.8"
          />
        </g>
      )}

      {/* Four of Wands — Venetian pergola festoon anchored cleanly to the upper gold baton collars */}
      {suit === 'Wands' && rank === 4 && (
        <g>
          <path
            d="M 224 324 Q 424 252 624 324"
            fill="none"
            stroke={INK_SEPIA}
            strokeWidth="9.5"
            strokeLinecap="round"
          />
          <path
            d="M 224 324 Q 424 252 624 324"
            fill="none"
            stroke="#445A32"
            strokeWidth="5.8"
            strokeLinecap="round"
          />
          <path
            d="M 224 324 Q 424 252 624 324"
            fill="none"
            stroke={`url(#${idPrefix}-gold-radial)`}
            strokeWidth="2.0"
          />
          {[-140, -70, 0, 70, 140].map((ox, i) => (
            <circle
              key={i}
              cx={424 + ox}
              cy={289 + Math.abs(ox) * 0.16}
              r={i === 2 ? 10 : 7.5}
              fill={i % 2 === 0 ? '#781C22' : '#D5B56E'}
              stroke={INK_SEPIA}
              strokeWidth="1.6"
            />
          ))}
        </g>
      )}
    </g>
  );
};

/**
 * Standalone high-fidelity SVG canvas rendering the 36 Bauta Minor pip cards.
 * Sits inside the identical 848×1264 coordinate system as the illustrated Bauta plates.
 */
export const BautaPipComposition: React.FC<BautaPipPlateProps> = ({
  card,
  showCornerIndices = true,
}) => {
  const uid = useId().replace(/:/g, '');
  const idPrefix = `pip-${card.id}-${uid}`;

  return (
    <svg
      viewBox="0 0 848 1264"
      aria-label={`Bauta Tarot 78 — ${card.caption}, 15th-century Venetian Renaissance intaglio engraving`}
      className="pointer-events-none h-full w-full select-none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Antique-gold linear gradient matching BautaTemplateOverlay outer hairline */}
        <linearGradient id={`${idPrefix}-frame-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#C8A252" />
          <stop offset="45%" stopColor="#DFC179" />
          <stop offset="100%" stopColor="#9B7532" />
        </linearGradient>

        {/* Warm laid-paper horizontal chain line pattern */}
        <pattern
          id={`${idPrefix}-laid-paper`}
          width="64"
          height="14"
          patternUnits="userSpaceOnUse"
        >
          <line x1="0" y1="6" x2="64" y2="6" stroke="#C7B28A" strokeWidth="0.6" opacity="0.26" />
          <line x1="0" y1="13" x2="64" y2="13" stroke="#BBA478" strokeWidth="0.5" opacity="0.18" />
          <line x1="32" y1="0" x2="32" y2="14" stroke="#BFA97E" strokeWidth="0.45" opacity="0.16" />
        </pattern>

        {/* Muted antique gold leaf gradients */}
        <radialGradient id={`${idPrefix}-gold-radial`} cx="38%" cy="34%" r="68%">
          <stop offset="0%" stopColor="#F4E3B0" />
          <stop offset="38%" stopColor="#D6B56A" />
          <stop offset="76%" stopColor="#A9823A" />
          <stop offset="100%" stopColor="#6D4E1D" />
        </radialGradient>
        <radialGradient id={`${idPrefix}-gold-dark`} cx="50%" cy="50%" r="58%">
          <stop offset="0%" stopColor="#C8A55C" />
          <stop offset="68%" stopColor="#926E2D" />
          <stop offset="100%" stopColor="#563D17" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-gold-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F1DFA8" />
          <stop offset="58%" stopColor="#CFA95D" />
          <stop offset="100%" stopColor="#896626" />
        </linearGradient>

        {/* Venetian verdigris slate gradients */}
        <radialGradient id={`${idPrefix}-verdigris-body`} cx="36%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#77A396" />
          <stop offset="44%" stopColor="#416F63" />
          <stop offset="82%" stopColor="#25473E" />
          <stop offset="100%" stopColor="#162D27" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-verdigris-base`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1D3730" />
          <stop offset="30%" stopColor="#4D7C6F" />
          <stop offset="70%" stopColor="#325B50" />
          <stop offset="100%" stopColor="#162B25" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-verdigris-light`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2C4F45" />
          <stop offset="45%" stopColor="#6B988B" />
          <stop offset="100%" stopColor="#1E3B33" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-verdigris-dark`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#12221D" />
          <stop offset="50%" stopColor="#24443B" />
          <stop offset="100%" stopColor="#0E1915" />
        </linearGradient>

        {/* Aged forged steel / verdigris-slate blade gradients */}
        <linearGradient id={`${idPrefix}-steel-lit`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#EFE8D7" />
          <stop offset="65%" stopColor="#D4CFC1" />
          <stop offset="100%" stopColor="#B8B7AE" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-steel-blade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#A5B4B6" />
          <stop offset="52%" stopColor="#6E8285" />
          <stop offset="100%" stopColor="#415154" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-steel-guard`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#CCD4D3" />
          <stop offset="50%" stopColor="#728386" />
          <stop offset="100%" stopColor="#3B4749" />
        </linearGradient>
        <radialGradient id={`${idPrefix}-steel-pommel`} cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#EAE3D3" />
          <stop offset="42%" stopColor="#9EABAE" />
          <stop offset="86%" stopColor="#526064" />
          <stop offset="100%" stopColor="#273133" />
        </radialGradient>

        {/* Turned walnut baton & muted olive leaf gradients */}
        <linearGradient id={`${idPrefix}-wand-wood`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#39210E" />
          <stop offset="32%" stopColor="#83572F" />
          <stop offset="68%" stopColor="#5A371A" />
          <stop offset="100%" stopColor="#281508" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-olive-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7D9160" />
          <stop offset="58%" stopColor="#4B6033" />
          <stop offset="100%" stopColor="#2B391C" />
        </linearGradient>

        {/* Venetian oxblood crimson silk ribbon */}
        <linearGradient id={`${idPrefix}-oxblood-ribbon`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#852026" />
          <stop offset="50%" stopColor="#5C1419" />
          <stop offset="100%" stopColor="#3A0B0E" />
        </linearGradient>

        {/* Warm antique parchment vignette */}
        <radialGradient id={`${idPrefix}-vignette`} cx="50%" cy="50%" r="58%">
          <stop offset="62%" stopColor="#F3E8CE" stopOpacity="0" />
          <stop offset="92%" stopColor="#D9C59F" stopOpacity="0.46" />
          <stop offset="100%" stopColor="#C1AA80" stopOpacity="0.68" />
        </radialGradient>
      </defs>

      {/* Warm laid-parchment ground */}
      <rect x="50" y="48" width="748" height="1168" fill="#F3E8CE" />
      <rect x="50" y="48" width="748" height="1168" fill={`url(#${idPrefix}-laid-paper)`} />
      <rect x="50" y="48" width="748" height="1168" fill={`url(#${idPrefix}-vignette)`} />

      {/* Connecting Venetian scrollwork, ribbons, and laurel ties */}
      <VenetianBackgroundScrollwork suit={card.suit} rank={card.rank} idPrefix={idPrefix} />

      {/* Symmetrically composed suit relic sprites */}
      {card.relics.map((coord, idx) => {
        const key = `${card.id}-relic-${idx}`;
        if (card.suit === 'Pentacles') {
          return (
            <BautaPentacleSprite
              key={key}
              x={coord.x}
              y={coord.y}
              scale={coord.scale ?? 1}
              idPrefix={idPrefix}
            />
          );
        }
        if (card.suit === 'Cups') {
          return (
            <BautaCupSprite
              key={key}
              x={coord.x}
              y={coord.y}
              scale={coord.scale ?? 1}
              idPrefix={idPrefix}
            />
          );
        }
        if (card.suit === 'Swords') {
          return (
            <BautaSwordSprite
              key={key}
              x={coord.x}
              y={coord.y}
              scale={coord.scale ?? 1}
              rotationDeg={coord.rotationDeg ?? 0}
              flipX={coord.flipX ?? false}
              curveAmount={coord.curveAmount ?? 0}
              ornamentScale={coord.ornamentScale ?? 1}
              idPrefix={idPrefix}
            />
          );
        }
        return (
          <BautaWandSprite
            key={key}
            x={coord.x}
            y={coord.y}
            scale={coord.scale ?? 1}
            rotationDeg={coord.rotationDeg ?? 0}
            flipX={coord.flipX ?? false}
            ornamentScale={coord.ornamentScale ?? 1}
            idPrefix={idPrefix}
          />
        );
      })}

      {/* Foreground oxblood silk & gilded clasp tying crossed Wands (2 & 3) */}
      {card.suit === 'Wands' && (card.rank === 2 || card.rank === 3) && (
        <g transform="translate(424, 636)" className="pointer-events-none select-none">
          <path
            d="M -18 0 C -58 -32 -66 22 -18 8 M 18 0 C 58 -32 66 22 18 8"
            fill="#781C22"
            stroke={INK_SEPIA}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <ellipse
            cx="0"
            cy="0"
            rx="20"
            ry="13"
            fill={`url(#${idPrefix}-gold-radial)`}
            stroke={INK_SEPIA}
            strokeWidth="2.2"
          />
          <circle cx="0" cy="0" r="6" fill="#781C22" stroke={INK_SEPIA} strokeWidth="1.3" />
        </g>
      )}

      {/* Subtle matching Renaissance corner indices (top-left + 180° bottom-right) */}
      {showCornerIndices && (
        <>
          <BautaPipCornerIndex suit={card.suit} numeral={card.numeral} idPrefix={idPrefix} />
          <BautaPipCornerIndex
            suit={card.suit}
            numeral={card.numeral}
            idPrefix={idPrefix}
            mirrored
          />
        </>
      )}
    </svg>
  );
};

/**
 * Standalone 15th-century Venetian suit glyph with scoped metallic/pigment gradient defs
 * for Gallery suit headers and Wing IV Macro Emblem cards.
 */
export const BautaSuitGlyph: React.FC<{ suit: BautaPipSuit; className?: string }> = ({
  suit,
  className = 'h-5 w-5',
}) => {
  const uid = useId().replace(/:/g, '');
  const idPrefix = `bauta-glyph-${uid}`;
  return (
    <svg
      viewBox="-28 -28 56 56"
      aria-hidden="true"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <radialGradient id={`${idPrefix}-gold-radial`} cx="38%" cy="34%" r="68%">
          <stop offset="0%" stopColor="#F4E3B0" />
          <stop offset="38%" stopColor="#D6B56A" />
          <stop offset="76%" stopColor="#A9823A" />
          <stop offset="100%" stopColor="#6D4E1D" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-gold-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F1DFA8" />
          <stop offset="58%" stopColor="#CFA95D" />
          <stop offset="100%" stopColor="#896626" />
        </linearGradient>
        <radialGradient id={`${idPrefix}-verdigris-body`} cx="36%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#77A396" />
          <stop offset="44%" stopColor="#416F63" />
          <stop offset="82%" stopColor="#25473E" />
          <stop offset="100%" stopColor="#162D27" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-verdigris-base`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1D3730" />
          <stop offset="30%" stopColor="#4D7C6F" />
          <stop offset="70%" stopColor="#325B50" />
          <stop offset="100%" stopColor="#162B25" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-steel-lit`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#EFE8D7" />
          <stop offset="65%" stopColor="#D4CFC1" />
          <stop offset="100%" stopColor="#B8B7AE" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-steel-blade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#A5B4B6" />
          <stop offset="52%" stopColor="#6E8285" />
          <stop offset="100%" stopColor="#415154" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-wand-wood`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#39210E" />
          <stop offset="32%" stopColor="#83572F" />
          <stop offset="68%" stopColor="#5A371A" />
          <stop offset="100%" stopColor="#281508" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-olive-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7D9160" />
          <stop offset="58%" stopColor="#4B6033" />
          <stop offset="100%" stopColor="#2B391C" />
        </linearGradient>
      </defs>
      <BautaMiniSuitGlyph suit={suit} idPrefix={idPrefix} />
    </svg>
  );
};
