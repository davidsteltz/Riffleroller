import React, { useId } from 'react';
import type { BautaPipRank, BautaPipSuit, BautaPipSpec, PipRelicCoordinate } from '../engine/bautaPips';
import { BAUTA_PIP_PLATES } from '../engine/bautaPips';

interface BautaPipPlateProps {
  card: BautaPipSpec;
  compact?: boolean;
}

/**
 * High-resolution 8-pointed Renaissance compass-star gold medallion (Bauta Pentacle Relic).
 * Faithfully matches the Ace of Pentacles, Page, Queen, and King of Pentacles.
 */
export const BautaPentacleSprite: React.FC<{
  x: number;
  y: number;
  scale?: number;
  idPrefix: string;
}> = ({ x, y, scale = 1, idPrefix }) => {
  const r = 64 * scale;
  const starMajor = 44 * scale;
  const starMinor = 22 * scale;
  const starOrdinal = 34 * scale;
  const starOrdinalMinor = 16 * scale;

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Soft drop shadow */}
      <circle cx="0" cy="3.5" r={r} fill="#140E08" opacity={0.32} filter="blur(3px)" />

      {/* Outer bronze/gold rim */}
      <circle cx="0" cy="0" r={r} fill={`url(#${idPrefix}-gold-radial)`} stroke="#2B2114" strokeWidth="2.2" />
      <circle cx="0" cy="0" r={r - 4.5 * scale} fill="none" stroke="#684A1C" strokeWidth="1.2" />

      {/* Beaded pearl ring (24 pearls around circumference) */}
      {Array.from({ length: 24 }).map((_, i) => {
        const angle = (i * 360) / 24;
        const rad = (angle * Math.PI) / 180;
        const pr = r - 8.5 * scale;
        const px = Math.cos(rad) * pr;
        const py = Math.sin(rad) * pr;
        return (
          <circle
            key={i}
            cx={px}
            cy={py}
            r={2.2 * scale}
            fill="#FFF4D0"
            stroke="#2B2114"
            strokeWidth="0.65"
          />
        );
      })}

      {/* Inner sunken field with intaglio concentric hairline */}
      <circle
        cx="0"
        cy="0"
        r={r - 13.5 * scale}
        fill={`url(#${idPrefix}-gold-dark)`}
        stroke="#2B2114"
        strokeWidth="1.5"
      />

      {/* Radial intaglio engraved hatch marks in gold ground */}
      {Array.from({ length: 32 }).map((_, i) => {
        const angle = (i * 360) / 32;
        const rad = (angle * Math.PI) / 180;
        const r1 = r - 13.5 * scale;
        const r2 = r - 22 * scale;
        return (
          <line
            key={i}
            x1={Math.cos(rad) * r1}
            y1={Math.sin(rad) * r1}
            x2={Math.cos(rad) * r2}
            y2={Math.sin(rad) * r2}
            stroke="#5C4217"
            strokeWidth="0.85"
            opacity={0.7}
          />
        );
      })}

      {/* 8-Pointed Renaissance Compass Star */}
      {/* 4 Cardinal points: North, South, East, West */}
      {[0, 90, 180, 270].map((angle) => (
        <g key={`cardinal-${angle}`} transform={`rotate(${angle})`}>
          {/* Light faceted half */}
          <path
            d={`M 0 0 L 0 ${-starMajor} L ${-starMinor} 0 Z`}
            fill="#FFF5D6"
            stroke="#2B2114"
            strokeWidth="0.8"
          />
          {/* Shaded faceted half */}
          <path
            d={`M 0 0 L 0 ${-starMajor} L ${starMinor} 0 Z`}
            fill="#8F6B24"
            stroke="#2B2114"
            strokeWidth="0.8"
          />
        </g>
      ))}

      {/* 4 Ordinal points: NE, SE, SW, NW */}
      {[45, 135, 225, 315].map((angle) => (
        <g key={`ordinal-${angle}`} transform={`rotate(${angle})`}>
          {/* Light faceted half */}
          <path
            d={`M 0 0 L 0 ${-starOrdinal} L ${-starOrdinalMinor} 0 Z`}
            fill="#EAD293"
            stroke="#2B2114"
            strokeWidth="0.75"
          />
          {/* Shaded faceted half */}
          <path
            d={`M 0 0 L 0 ${-starOrdinal} L ${starOrdinalMinor} 0 Z`}
            fill="#6E4D16"
            stroke="#2B2114"
            strokeWidth="0.75"
          />
        </g>
      ))}

      {/* Central domed boss cabochon with intaglio highlight ring */}
      <circle cx="0" cy="0" r={8.5 * scale} fill="#2B2114" />
      <circle cx="0" cy="0" r={7.5 * scale} fill={`url(#${idPrefix}-gold-radial)`} />
      <circle cx="0" cy="0" r={5.2 * scale} fill="#E9CC84" stroke="#503813" strokeWidth="0.8" />
      <circle cx={-1.5 * scale} cy={-1.5 * scale} r={2.0 * scale} fill="#FFFFFF" opacity={0.85} />
    </g>
  );
};

/**
 * High-resolution 15th-century Venetian verdigris-bronze ceremonial chalice (Bauta Cup Relic).
 * Faithfully matches the Ace of Cups and Page, Knight, Queen of Cups.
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
      {/* Soft drop shadow */}
      <ellipse cx="0" cy={68 * s} rx={42 * s} ry={9 * s} fill="#140E08" opacity={0.35} filter="blur(3.5px)" />

      {/* Pedestal Foot (stepped circular base) */}
      <path
        d={`M ${-40 * s} ${64 * s} Q 0 ${68 * s} ${40 * s} ${64 * s} L ${44 * s} ${68 * s} Q 0 ${73 * s} ${-44 * s} ${68 * s} Z`}
        fill={`url(#${idPrefix}-verdigris-dark)`}
        stroke="#182B24"
        strokeWidth="1.2"
      />
      <ellipse cx="0" cy={64 * s} rx={40 * s} ry={8 * s} fill={`url(#${idPrefix}-verdigris-base)`} stroke="#182B24" strokeWidth="1.2" />
      <ellipse cx="0" cy={61 * s} rx={32 * s} ry={6 * s} fill={`url(#${idPrefix}-verdigris-light)`} stroke="#182B24" strokeWidth="1.0" />

      {/* Stem / Turned Baluster Knop */}
      <path
        d={`M ${-10 * s} ${60 * s} L ${-7 * s} ${42 * s} Q ${-18 * s} ${33 * s} ${-7 * s} ${24 * s} L ${-11 * s} ${15 * s} L ${11 * s} ${15 * s} L ${7 * s} ${24 * s} Q ${18 * s} ${33 * s} ${7 * s} ${42 * s} L ${10 * s} ${60 * s} Z`}
        fill={`url(#${idPrefix}-verdigris-base)`}
        stroke="#182B24"
        strokeWidth="1.3"
      />
      {/* Gilded bronze collar rings on stem */}
      <ellipse cx="0" cy={33 * s} rx={16 * s} ry={4.5 * s} fill={`url(#${idPrefix}-gold-radial)`} stroke="#2B2114" strokeWidth="1.0" />
      <ellipse cx="0" cy={15 * s} rx={12 * s} ry={3.5 * s} fill={`url(#${idPrefix}-gold-radial)`} stroke="#2B2114" strokeWidth="0.9" />

      {/* Scrolled Swan-Neck Handles */}
      <path
        d={`M ${-38 * s} ${-14 * s} C ${-64 * s} ${-28 * s} ${-68 * s} ${18 * s} ${-24 * s} ${22 * s} C ${-48 * s} ${16 * s} ${-48 * s} ${-10 * s} ${-38 * s} ${-14 * s} Z`}
        fill={`url(#${idPrefix}-verdigris-base)`}
        stroke="#182B24"
        strokeWidth="1.2"
      />
      <path
        d={`M ${38 * s} ${-14 * s} C ${64 * s} ${-28 * s} ${68 * s} ${18 * s} ${24 * s} ${22 * s} C ${48 * s} ${16 * s} ${48 * s} ${-10 * s} ${38 * s} ${-14 * s} Z`}
        fill={`url(#${idPrefix}-verdigris-base)`}
        stroke="#182B24"
        strokeWidth="1.2"
      />

      {/* Chalice Bowl with Classical Fluting / Gadrooning */}
      <path
        d={`M ${-42 * s} ${-32 * s} C ${-44 * s} ${6 * s} ${-24 * s} ${18 * s} 0 ${18 * s} C ${24 * s} ${18 * s} ${44 * s} ${6 * s} ${42 * s} ${-32 * s} Z`}
        fill={`url(#${idPrefix}-verdigris-body)`}
        stroke="#182B24"
        strokeWidth="1.5"
      />

      {/* Embossed gadroon ribs on chalice bowl */}
      {[-28, -14, 0, 14, 28].map((gx, i) => (
        <path
          key={i}
          d={`M ${gx * 1.2 * s} ${-28 * s} Q ${gx * 0.9 * s} ${-4 * s} ${gx * 0.45 * s} ${16 * s}`}
          fill="none"
          stroke="#162922"
          strokeWidth="1.3"
        />
      ))}
      {[-21, -7, 7, 21].map((gx, i) => (
        <path
          key={i}
          d={`M ${gx * 1.25 * s} ${-26 * s} Q ${gx * 0.85 * s} ${-4 * s} ${gx * 0.45 * s} ${14 * s}`}
          fill="none"
          stroke="#7CB5A6"
          strokeWidth="1.1"
          opacity={0.7}
        />
      ))}

      {/* Flared Scalloped Gold Rim Lip */}
      <ellipse cx="0" cy={-32 * s} rx={44 * s} ry={11 * s} fill={`url(#${idPrefix}-verdigris-dark)`} stroke="#182B24" strokeWidth="1.4" />
      <ellipse cx="0" cy={-34 * s} rx={42 * s} ry={9.5 * s} fill={`url(#${idPrefix}-gold-radial)`} stroke="#2B2114" strokeWidth="1.2" />
      <ellipse cx="0" cy={-34 * s} rx={36 * s} ry={7.5 * s} fill="#1A332B" stroke="#182B24" strokeWidth="0.8" />
    </g>
  );
};

/**
 * High-resolution forged-steel Venetian swept-hilt rapier (BautaSwordRelic).
 * Faithfully matches the Ace of Swords and Knight, Queen of Swords.
 */
export const BautaSwordSprite: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotationDeg?: number;
  idPrefix: string;
}> = ({ x, y, scale = 1, rotationDeg = 0, idPrefix }) => {
  const s = scale;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotationDeg})`}>
      {/* Soft blade drop shadow */}
      <line
        x1="3"
        y1={-390 * s}
        x2="3"
        y2={390 * s}
        stroke="#140E08"
        strokeWidth={14 * s}
        opacity={0.22}
        filter="blur(4px)"
      />

      {/* Double-Edged Rapier Blade */}
      {/* Light bevel side */}
      <path
        d={`M 0 ${-380 * s} L ${-7.5 * s} ${280 * s} L 0 ${280 * s} Z`}
        fill="#FFFFFF"
        stroke="#23272A"
        strokeWidth="0.8"
      />
      {/* Shaded steel bevel side */}
      <path
        d={`M 0 ${-380 * s} L ${7.5 * s} ${280 * s} L 0 ${280 * s} Z`}
        fill={`url(#${idPrefix}-steel-blade)`}
        stroke="#23272A"
        strokeWidth="0.8"
      />
      {/* Central Fuller Groove Line */}
      <line
        x1="0"
        y1={-370 * s}
        x2="0"
        y2={275 * s}
        stroke="#1E2224"
        strokeWidth={1.8 * s}
      />
      <line
        x1={-0.6 * s}
        y1={-370 * s}
        x2={-0.6 * s}
        y2={275 * s}
        stroke="#FFFFFF"
        strokeWidth={0.8 * s}
        opacity={0.8}
      />

      {/* Swept Hilt Crossguard (Quillons) */}
      <path
        d={`M ${-48 * s} ${275 * s} C ${-28 * s} ${286 * s} ${-12 * s} ${284 * s} 0 ${282 * s} C ${12 * s} ${284 * s} ${28 * s} ${286 * s} ${48 * s} ${275 * s} C ${36 * s} ${293 * s} ${14 * s} ${291 * s} 0 ${289 * s} C ${-14 * s} ${291 * s} ${-36 * s} ${293 * s} ${-48 * s} ${275 * s} Z`}
        fill={`url(#${idPrefix}-steel-guard)`}
        stroke="#1A1C1E"
        strokeWidth="1.3"
      />
      {/* Quillon Finial Knobs */}
      <circle cx={-48 * s} cy={275 * s} r={4.5 * s} fill={`url(#${idPrefix}-steel-pommel)`} stroke="#1A1C1E" strokeWidth="0.9" />
      <circle cx={48 * s} cy={275 * s} r={4.5 * s} fill={`url(#${idPrefix}-steel-pommel)`} stroke="#1A1C1E" strokeWidth="0.9" />

      {/* Swept Knuckle-Guard & Side-Ring Loop */}
      <path
        d={`M ${-16 * s} ${284 * s} C ${-38 * s} ${300 * s} ${-36 * s} ${338 * s} ${-8 * s} ${348 * s} L 0 ${348 * s}`}
        fill="none"
        stroke={`url(#${idPrefix}-steel-guard)`}
        strokeWidth={4.2 * s}
        strokeLinecap="round"
      />
      <path
        d={`M ${-16 * s} ${284 * s} C ${-38 * s} ${300 * s} ${-36 * s} ${338 * s} ${-8 * s} ${348 * s} L 0 ${348 * s}`}
        fill="none"
        stroke="#1A1C1E"
        strokeWidth={1.2}
      />

      {/* Wire-Wrapped Grip (Oxblood & Steel wire) */}
      <rect
        x={-5.5 * s}
        y={288 * s}
        width={11 * s}
        height={58 * s}
        rx={3 * s}
        fill="#4A1216"
        stroke="#180709"
        strokeWidth="1.2"
      />
      {Array.from({ length: 8 }).map((_, i) => (
        <line
          key={i}
          x1={-5 * s}
          y1={(294 + i * 6.5) * s}
          x2={5 * s}
          y2={(291 + i * 6.5) * s}
          stroke="#C5D0D6"
          strokeWidth={1.4 * s}
        />
      ))}

      {/* Faceted Urn Pommel */}
      <circle cx="0" cy={356 * s} r={9 * s} fill={`url(#${idPrefix}-steel-pommel)`} stroke="#1A1C1E" strokeWidth="1.3" />
      <circle cx="0" cy={364 * s} r={3 * s} fill="#1A1C1E" />
      <ellipse cx={-2 * s} cy={354 * s} rx={3 * s} ry={2 * s} fill="#FFFFFF" opacity={0.7} />
    </g>
  );
};

/**
 * High-resolution carved walnut Renaissance baton sprouting fresh laurel shoots (BautaWandRelic).
 * Faithfully matches the Ace of Wands and Page, Knight, Queen of Wands.
 */
export const BautaWandSprite: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotationDeg?: number;
  idPrefix: string;
}> = ({ x, y, scale = 1, rotationDeg = 0, idPrefix }) => {
  const s = scale;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotationDeg})`}>
      {/* Drop shadow */}
      <line
        x1="3"
        y1={-390 * s}
        x2="3"
        y2={390 * s}
        stroke="#140E08"
        strokeWidth={14 * s}
        opacity={0.22}
        filter="blur(4px)"
      />

      {/* Carved Turned Walnut Baton Shaft */}
      <rect
        x={-8.5 * s}
        y={-370 * s}
        width={17 * s}
        height={740 * s}
        rx={4 * s}
        fill={`url(#${idPrefix}-wand-wood)`}
        stroke="#281608"
        strokeWidth="1.4"
      />

      {/* Walnut wood grain intaglio hatching */}
      {Array.from({ length: 14 }).map((_, i) => {
        const wy = (-330 + i * 50) * s;
        return (
          <g key={i}>
            <line
              x1={-7 * s}
              y1={wy}
              x2={7 * s}
              y2={wy + 2 * s}
              stroke="#2B1607"
              strokeWidth={1.1 * s}
              opacity={0.75}
            />
            <line
              x1={-3 * s}
              y1={wy - 18 * s}
              x2={-3 * s}
              y2={wy + 18 * s}
              stroke="#8B5E34"
              strokeWidth={1.2 * s}
              opacity={0.65}
            />
          </g>
        );
      })}

      {/* Turned Gilded Bronze Finial Caps at ends and node collars */}
      <circle cx="0" cy={-372 * s} r={12 * s} fill={`url(#${idPrefix}-gold-radial)`} stroke="#2B2114" strokeWidth="1.3" />
      <circle cx="0" cy={-372 * s} r={6 * s} fill="#FFEAA8" />
      <circle cx="0" cy={372 * s} r={12 * s} fill={`url(#${idPrefix}-gold-radial)`} stroke="#2B2114" strokeWidth="1.3" />
      <circle cx="0" cy={372 * s} r={6 * s} fill="#FFEAA8" />

      {/* Node collars along shaft */}
      {[-240, -120, 0, 120, 240].map((ny, i) => (
        <rect
          key={i}
          x={-10.5 * s}
          y={(ny - 4) * s}
          width={21 * s}
          height={8 * s}
          rx={2 * s}
          fill={`url(#${idPrefix}-gold-radial)`}
          stroke="#2B2114"
          strokeWidth="1.0"
        />
      ))}

      {/* Sprouting Fresh Laurel / Olive Shoots and Leaves */}
      {[-280, -160, -40, 80, 200].map((ly, i) => {
        const isRight = i % 2 === 0;
        const dir = isRight ? 1 : -1;
        return (
          <g key={i} transform={`translate(${dir * 8 * s}, ${ly * s})`}>
            {/* Curved shoot stem */}
            <path
              d={`M 0 0 C ${dir * 18 * s} ${-8 * s} ${dir * 32 * s} ${-14 * s} ${dir * 46 * s} ${-18 * s}`}
              fill="none"
              stroke="#2A3D1E"
              strokeWidth={1.6 * s}
            />
            {/* Leaf 1 (golden laurel) */}
            <path
              d={`M ${dir * 24 * s} ${-10 * s} Q ${dir * 38 * s} ${-28 * s} ${dir * 54 * s} ${-26 * s} Q ${dir * 40 * s} ${-14 * s} ${dir * 24 * s} ${-10 * s} Z`}
              fill={`url(#${idPrefix}-gold-leaf)`}
              stroke="#2B2114"
              strokeWidth="0.8"
            />
            {/* Leaf 2 (verdant olive) */}
            <path
              d={`M ${dir * 36 * s} ${-15 * s} Q ${dir * 52 * s} ${-6 * s} ${dir * 66 * s} ${-18 * s} Q ${dir * 50 * s} ${-24 * s} ${dir * 36 * s} ${-15 * s} Z`}
              fill={`url(#${idPrefix}-olive-leaf)`}
              stroke="#202D15"
              strokeWidth="0.8"
            />
            {/* Small golden berry */}
            <circle cx={dir * 28 * s} cy={-20 * s} r={2.8 * s} fill="#FFE28A" stroke="#4A340C" strokeWidth="0.7" />
          </g>
        );
      })}
    </g>
  );
};

/**
 * Classical Venetian Renaissance connecting scrollwork, ribbons, and foliate tendrils
 * calibrated per suit and count.
 */
const VenetianBackgroundScrollwork: React.FC<{
  suit: BautaPipSuit;
  rank: BautaPipRank;
  idPrefix: string;
}> = ({ suit, rank, idPrefix }) => {
  return (
    <g className="pointer-events-none select-none">
      {/* Soft warm vellum intaglio background plate with whisper-quiet double hairline frame */}
      <rect
        x="62"
        y="60"
        width="724"
        height="1144"
        fill="none"
        stroke="#8B6C30"
        strokeWidth="0.8"
        strokeDasharray="4 4"
        opacity={0.35}
      />

      {/* Specialized classical Tarocchi motifs */}
      {suit === 'Pentacles' && rank === 2 && (
        /* The iconic Venetian S-curve heraldic ribbon winding between the two gold coins */
        <g>
          {/* Ribbon shadow */}
          <path
            d="M 424 380 C 650 490 650 636 424 636 C 198 636 198 780 424 890"
            fill="none"
            stroke="#140E08"
            strokeWidth="38"
            opacity={0.25}
            filter="blur(5px)"
          />
          {/* Oxblood silk folded ribbon */}
          <path
            d="M 424 380 C 650 490 650 636 424 636 C 198 636 198 780 424 890"
            fill="none"
            stroke={`url(#${idPrefix}-oxblood-ribbon)`}
            strokeWidth="32"
            strokeLinecap="round"
          />
          {/* Fresco-gold hairline border on ribbon */}
          <path
            d="M 424 380 C 650 490 650 636 424 636 C 198 636 198 780 424 890"
            fill="none"
            stroke={`url(#${idPrefix}-gold-radial)`}
            strokeWidth="2.4"
          />
          {/* Verdigris inner pinstripe */}
          <path
            d="M 424 380 C 650 490 650 636 424 636 C 198 636 198 780 424 890"
            fill="none"
            stroke="#2B4C44"
            strokeWidth="1.2"
          />
          {/* Renaissance swallowtail folded banner ends */}
          <path
            d="M 424 380 L 370 330 L 350 355 L 424 380 Z"
            fill="#5A1218"
            stroke="#2B2114"
            strokeWidth="1.2"
          />
          <path
            d="M 424 890 L 478 940 L 498 915 L 424 890 Z"
            fill="#5A1218"
            stroke="#2B2114"
            strokeWidth="1.2"
          />
        </g>
      )}

      {suit === 'Pentacles' && (rank === 4 || rank === 6 || rank === 8 || rank === 10) && (
        /* Central vertical Renaissance candelabra vine and central rosette */
        <g opacity={0.65}>
          <line x1="424" y1="240" x2="424" y2="1030" stroke="#7A602B" strokeWidth="1.4" strokeDasharray="6 4" />
          <circle cx="424" cy="636" r="14" fill={`url(#${idPrefix}-gold-radial)`} stroke="#2B2114" strokeWidth="1.2" />
          <circle cx="424" cy="636" r="5" fill="#FFEBB2" />
          {/* Acanthus scrolls curling toward medallions */}
          <path
            d="M 424 636 C 360 636 340 560 300 560 M 424 636 C 488 636 508 560 548 560"
            fill="none"
            stroke="#5A6D47"
            strokeWidth="1.5"
          />
          <path
            d="M 424 636 C 360 636 340 712 300 712 M 424 636 C 488 636 508 712 548 712"
            fill="none"
            stroke="#5A6D47"
            strokeWidth="1.5"
          />
        </g>
      )}

      {suit === 'Cups' && (
        /* Verona marble console base line and festoon garlands */
        <g opacity={0.55}>
          {rank === 2 && (
            <path
              d="M 290 636 Q 424 720 558 636"
              fill="none"
              stroke="#5A171B"
              strokeWidth="2.4"
            />
          )}
          {/* Subtle architectural horizontal guide lines */}
          <line x1="160" y1="636" x2="688" y2="636" stroke="#8A6E35" strokeWidth="0.8" strokeDasharray="3 5" />
        </g>
      )}

      {suit === 'Swords' && (rank === 2 || rank === 3) && (
        /* Central crossed intersection knot with gilded laurel wreath */
        <g transform="translate(424, 636)">
          <circle r="46" fill="none" stroke={`url(#${idPrefix}-gold-radial)`} strokeWidth="5.5" />
          <circle r="46" fill="none" stroke="#2B2114" strokeWidth="1.2" />
          {/* Oxblood silk bow knot */}
          <ellipse cx="0" cy="0" rx="14" ry="10" fill="#6A161D" stroke="#2B2114" strokeWidth="1.2" />
          <path
            d="M -12 0 C -28 -14 -42 6 -12 0 M 12 0 C 28 -14 42 6 12 0"
            fill="#801C24"
            stroke="#2B2114"
            strokeWidth="1.2"
          />
        </g>
      )}

      {suit === 'Wands' && (rank === 4) && (
        /* Pergola floral canopy festoon across the 4 pergola pillars */
        <g>
          <path
            d="M 265 280 Q 424 230 583 280"
            fill="none"
            stroke="#3B4F2A"
            strokeWidth="4"
          />
          <path
            d="M 265 280 Q 424 230 583 280"
            fill="none"
            stroke={`url(#${idPrefix}-gold-radial)`}
            strokeWidth="2.2"
          />
          {/* Pomegranate and laurel fruits */}
          {[-120, -60, 0, 60, 120].map((ox, i) => (
            <circle
              key={i}
              cx={424 + ox}
              cy={255 + Math.abs(ox) * 0.15}
              r="6.5"
              fill="#821C24"
              stroke="#2B2114"
              strokeWidth="1.0"
            />
          ))}
        </g>
      )}
    </g>
  );
};

/**
 * Standalone high-fidelity SVG canvas rendering the 36 Bauta Minor pip cards.
 * Sits inside the identical 848×1264 Priestess coordinate system.
 */
export const BautaPipComposition: React.FC<BautaPipPlateProps> = ({ card }) => {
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
        {/* Fresco-gold gradients */}
        <radialGradient id={`${idPrefix}-gold-radial`} cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFF2D1" />
          <stop offset="35%" stopColor="#E2C278" />
          <stop offset="75%" stopColor="#B68E42" />
          <stop offset="100%" stopColor="#7A561C" />
        </radialGradient>
        <radialGradient id={`${idPrefix}-gold-dark`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#D4B065" />
          <stop offset="65%" stopColor="#9C7730" />
          <stop offset="100%" stopColor="#5E4315" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-gold-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF4D2" />
          <stop offset="60%" stopColor="#DDBB6F" />
          <stop offset="100%" stopColor="#967027" />
        </linearGradient>

        {/* Verdigris bronze gradients */}
        <radialGradient id={`${idPrefix}-verdigris-body`} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#7AB3A3" />
          <stop offset="42%" stopColor="#43776B" />
          <stop offset="82%" stopColor="#254B41" />
          <stop offset="100%" stopColor="#142C25" />
        </radialGradient>
        <linearGradient id={`${idPrefix}-verdigris-base`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1C3830" />
          <stop offset="30%" stopColor="#4C8072" />
          <stop offset="70%" stopColor="#356155" />
          <stop offset="100%" stopColor="#152B24" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-verdigris-light`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2C5247" />
          <stop offset="45%" stopColor="#6DA495" />
          <stop offset="100%" stopColor="#203E35" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-verdigris-dark`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#11231D" />
          <stop offset="50%" stopColor="#25463C" />
          <stop offset="100%" stopColor="#0E1A16" />
        </linearGradient>

        {/* Forged steel rapier gradients */}
        <linearGradient id={`${idPrefix}-steel-blade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#BAC5CA" />
          <stop offset="50%" stopColor="#87959B" />
          <stop offset="100%" stopColor="#4C575C" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-steel-guard`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#D5DEE2" />
          <stop offset="50%" stopColor="#7A8990" />
          <stop offset="100%" stopColor="#3E484C" />
        </linearGradient>
        <radialGradient id={`${idPrefix}-steel-pommel`} cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="40%" stopColor="#AAB7BD" />
          <stop offset="85%" stopColor="#536066" />
          <stop offset="100%" stopColor="#222B2F" />
        </radialGradient>

        {/* Walnut wood baton gradient */}
        <linearGradient id={`${idPrefix}-wand-wood`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3B220F" />
          <stop offset="35%" stopColor="#7E522B" />
          <stop offset="70%" stopColor="#5C3717" />
          <stop offset="100%" stopColor="#2B1607" />
        </linearGradient>
        <linearGradient id={`${idPrefix}-olive-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#829C64" />
          <stop offset="60%" stopColor="#4D6633" />
          <stop offset="100%" stopColor="#29391A" />
        </linearGradient>

        {/* Oxblood ribbon gradient */}
        <linearGradient id={`${idPrefix}-oxblood-ribbon`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8A1E26" />
          <stop offset="50%" stopColor="#5E1318" />
          <stop offset="100%" stopColor="#3C0A0E" />
        </linearGradient>
      </defs>

      {/* Aged Vellum / Rag Paper Stock Field */}
      <rect x="50" y="48" width="748" height="1168" fill="#F6EEDB" />

      {/* Subtle Intaglio Vignette Shading */}
      <radialGradient id={`${idPrefix}-vignette`} cx="50%" cy="50%" r="55%">
        <stop offset="65%" stopColor="#F6EEDB" stopOpacity="0" />
        <stop offset="95%" stopColor="#E0D2B4" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#CBB892" stopOpacity="0.65" />
      </radialGradient>
      <rect x="50" y="48" width="748" height="1168" fill={`url(#${idPrefix}-vignette)`} />

      {/* Connecting Scrollwork & Ribbons */}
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
              idPrefix={idPrefix}
            />
          );
        }
        // Wands
        return (
          <BautaWandSprite
            key={key}
            x={coord.x}
            y={coord.y}
            scale={coord.scale ?? 1}
            rotationDeg={coord.rotationDeg ?? 0}
            idPrefix={idPrefix}
          />
        );
      })}
    </svg>
  );
};
