import React from 'react';

/**
 * Shared dark-baize archival frame and corner registration ticks so all three
 * parlor space engravings share a single printmaker's plate geometry.
 */
const PlateCornerMarks: React.FC = () => (
  <g stroke="currentColor" strokeOpacity="0.26" strokeWidth="0.75" fill="none">
    {/* Outer hairline plate border */}
    <rect x="8" y="8" width="304" height="164" rx="4" strokeOpacity="0.16" />
    {/* Corner registration L-ticks */}
    <path d="M 14 22 L 14 14 L 22 14" />
    <path d="M 298 14 L 306 14 L 306 22" />
    <path d="M 14 158 L 14 166 L 22 166" />
    <path d="M 298 166 L 306 166 L 306 158" />
    {/* Subtle cardinal horizon ticks */}
    <line x1="160" y1="8" x2="160" y2="14" strokeOpacity="0.32" />
    <line x1="160" y1="166" x2="160" y2="172" strokeOpacity="0.32" />
    <line x1="8" y1="90" x2="14" y2="90" strokeOpacity="0.32" />
    <line x1="306" y1="90" x2="312" y2="90" strokeOpacity="0.32" />
  </g>
);

/**
 * I. Gallery Hall — Minimalist architectural woodblock engraving:
 * Classical arched print niche, flanking framed plate bays, lantern finial,
 * and an open archival folio ledger over subtle geometric compass lines.
 */
export const GalleryHallEmblem: React.FC = () => {
  const glowId = React.useId().replace(/:/g, '');
  return (
  <svg
    viewBox="0 0 320 180"
    fill="none"
    role="img"
    aria-label="Minimal engraved emblem of the arched Gallery Hall and open archive folio"
    className="foyer-emblem-svg h-full w-full"
  >
    <defs>
      <radialGradient id={`gallery-lantern-glow-${glowId}`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFE5A3" stopOpacity="0.46" />
        <stop offset="38%" stopColor="#E6B966" stopOpacity="0.18" />
        <stop offset="100%" stopColor="#C89B54" stopOpacity="0" />
      </radialGradient>
    </defs>
    <PlateCornerMarks />

    {/* Subtle astrolabe-echo construction geometry behind the arch */}
    <g stroke="currentColor" fill="none">
      <circle cx="160" cy="82" r="70" strokeOpacity="0.13" strokeWidth="0.7" />
      <circle cx="160" cy="82" r="58" strokeOpacity="0.18" strokeWidth="0.65" strokeDasharray="2 4" />
      <line x1="30" y1="146" x2="290" y2="146" strokeOpacity="0.22" strokeWidth="0.8" />
      <line x1="48" y1="152" x2="272" y2="152" strokeOpacity="0.12" strokeWidth="0.65" />
    </g>

    {/* Flanking quiet gallery wall bays with miniature matted plate outlines */}
    <g stroke="currentColor" fill="none">
      {/* Left framed plate */}
      <rect x="34" y="54" width="38" height="52" rx="1.5" strokeOpacity="0.48" strokeWidth="1" />
      <rect x="38.5" y="58.5" width="29" height="43" rx="1" strokeOpacity="0.26" strokeWidth="0.65" />
      <path d="M 53 71 L 58 80 L 53 89 L 48 80 Z" strokeOpacity="0.45" strokeWidth="0.85" />
      <circle cx="53" cy="80" r="1.4" fill="currentColor" fillOpacity="0.45" />
      {/* Subtle hanging wire */}
      <path d="M 45 54 L 53 46 L 61 54" strokeOpacity="0.22" strokeWidth="0.65" />
      <circle cx="53" cy="46" r="1.1" fill="currentColor" fillOpacity="0.32" />

      {/* Right framed plate */}
      <rect x="248" y="54" width="38" height="52" rx="1.5" strokeOpacity="0.48" strokeWidth="1" />
      <rect x="252.5" y="58.5" width="29" height="43" rx="1" strokeOpacity="0.26" strokeWidth="0.65" />
      <path d="M 267 71 L 272 80 L 267 89 L 262 80 Z" strokeOpacity="0.45" strokeWidth="0.85" />
      <circle cx="267" cy="80" r="1.4" fill="currentColor" fillOpacity="0.45" />
      <path d="M 259 54 L 267 46 L 275 54" strokeOpacity="0.22" strokeWidth="0.65" />
      <circle cx="267" cy="46" r="1.1" fill="currentColor" fillOpacity="0.32" />
    </g>

    {/* Central Classical Gallery Arch & Fluted Pilasters */}
    <g stroke="currentColor" fill="none">
      {/* Outer & inner archivolt */}
      <path
        d="M 104 146 L 104 76 A 56 56 0 0 1 216 76 L 216 146"
        strokeOpacity="0.82"
        strokeWidth="1.35"
      />
      <path
        d="M 111 146 L 111 76 A 49 49 0 0 1 209 76 L 209 146"
        strokeOpacity="0.44"
        strokeWidth="0.85"
      />

      {/* Left & right pilasters with fine vertical woodcut fluting */}
      <rect x="92" y="76" width="12" height="70" strokeOpacity="0.62" strokeWidth="1" />
      <line x1="96" y1="82" x2="96" y2="142" strokeOpacity="0.28" strokeWidth="0.6" />
      <line x1="100" y1="82" x2="100" y2="142" strokeOpacity="0.28" strokeWidth="0.6" />
      <path d="M 88 76 L 114 76 M 90 72 L 112 72" strokeOpacity="0.72" strokeWidth="1.05" />

      <rect x="216" y="76" width="12" height="70" strokeOpacity="0.62" strokeWidth="1" />
      <line x1="220" y1="82" x2="220" y2="142" strokeOpacity="0.28" strokeWidth="0.6" />
      <line x1="224" y1="82" x2="224" y2="142" strokeOpacity="0.28" strokeWidth="0.6" />
      <path d="M 206 76 L 232 76 M 208 72 L 230 72" strokeOpacity="0.72" strokeWidth="1.05" />

      {/* Keystone at arch crown */}
      <polygon
        points="155,16 165,16 163,28 157,28"
        fill="#0A1813"
        stroke="currentColor"
        strokeOpacity="0.85"
        strokeWidth="1"
      />

      {/* Fine recessed coffered hatching inside upper arch */}
      <path d="M 122 52 A 40 40 0 0 1 198 52" strokeOpacity="0.2" strokeWidth="0.65" strokeDasharray="3 3" />

      {/* Warm lamplight halo blooming on hover / focus / selection */}
      <circle
        cx="160"
        cy="62"
        r="36"
        fill={`url(#gallery-lantern-glow-${glowId})`}
        stroke="none"
        className="foyer-emblem-part foyer-gallery-glow"
      />

      {/* Suspended parlor gallery lantern */}
      <g className="foyer-emblem-part foyer-gallery-lantern">
        <line x1="160" y1="28" x2="160" y2="54" strokeOpacity="0.65" strokeWidth="0.85" />
        <polygon
          points="160,54 166,62 160,70 154,62"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeOpacity="0.88"
          strokeWidth="1"
        />
        <circle cx="160" cy="62" r="2" fill="currentColor" fillOpacity="0.92" />
        {/* Lamplight rays */}
        <g strokeOpacity="0.6" strokeWidth="0.75" className="foyer-emblem-part foyer-gallery-rays">
          <line x1="160" y1="74" x2="160" y2="84" />
          <line x1="150" y1="70" x2="143" y2="77" />
          <line x1="170" y1="70" x2="177" y2="77" />
          <line x1="148" y1="62" x2="138" y2="62" />
          <line x1="172" y1="62" x2="182" y2="62" />
        </g>
      </g>
    </g>

    {/* Open Archival Ledger Folio on Reading Lectern */}
    <g stroke="currentColor" fill="none" className="foyer-emblem-part foyer-gallery-folio">
      {/* Subtle shaded base under open book */}
      <path
        d="M 118 134 Q 139 128 160 135 Q 181 128 202 134 L 204 139 Q 181 134 160 140 Q 139 134 116 139 Z"
        fill="currentColor"
        fillOpacity="0.1"
        strokeOpacity="0.62"
        strokeWidth="0.95"
      />
      {/* Left open folio page */}
      <path
        d="M 160 135 L 160 101 Q 140 94 121 100 L 118 134 Q 139 128 160 135 Z"
        fill="#0A1712"
        strokeOpacity="0.9"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Right open folio page */}
      <path
        d="M 160 135 L 160 101 Q 180 94 199 100 L 202 134 Q 181 128 160 135 Z"
        fill="#0A1712"
        strokeOpacity="0.9"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Engraved ruled lines on the folio pages */}
      <g strokeOpacity="0.34" strokeWidth="0.65">
        <path d="M 127 107 Q 141 103 153 107" />
        <path d="M 126.5 113 Q 141 109 153 113" />
        <path d="M 126 119 Q 141 115 153 119" />
        <path d="M 125.5 125 Q 140 121 151 125" />

        <path d="M 167 107 Q 179 103 193 107" />
        <path d="M 167 113 Q 179 109 193.5 113" />
        <path d="M 167 119 Q 179 115 194 119" />
        <path d="M 167 125 Q 178 121 189 125" />
      </g>
      {/* Delicate bookmark ribbon */}
      <path d="M 160 135 L 160 148 L 163 145 L 166 148 L 166 136" strokeOpacity="0.6" strokeWidth="0.8" />
    </g>
  </svg>
  );
};

/**
 * II. Card Table — Minimalist architectural & geometric engraving:
 * Overhead octagonal parlor gaming table frame with brass miter points,
 * fine horological meridian crosshairs, and two opposing contour card packets
 * linked by a dotted riffle cascade arc (zero monograms, zero busy artwork).
 */
export const CardTableEmblem: React.FC = () => (
  <svg
    viewBox="0 0 320 180"
    fill="none"
    role="img"
    aria-label="Minimal engraved emblem of the octagonal Card Table and riffle arc"
    className="foyer-emblem-svg h-full w-full"
  >
    <PlateCornerMarks />

    {/* Fine horological compass circles & meridian axis behind the table */}
    <g stroke="currentColor" fill="none">
      <circle cx="160" cy="90" r="68" strokeOpacity="0.14" strokeWidth="0.7" />
      <circle cx="160" cy="90" r="52" strokeOpacity="0.2" strokeWidth="0.65" strokeDasharray="2 4" />
      <line x1="160" y1="18" x2="160" y2="162" strokeOpacity="0.16" strokeWidth="0.65" strokeDasharray="3 4" />
      <line x1="36" y1="90" x2="284" y2="90" strokeOpacity="0.14" strokeWidth="0.65" strokeDasharray="3 4" />
    </g>

    {/* Octagonal Inlaid Parlor Card Table Frame */}
    <g stroke="currentColor" fill="none">
      {/* Outer inlaid walnut rail */}
      <polygon
        points="92,24 228,24 268,62 268,118 228,156 92,156 52,118 52,62"
        strokeOpacity="0.72"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Inner recessed baize perimeter */}
      <polygon
        points="96,31 224,31 260,65 260,115 224,149 96,149 60,115 60,65"
        fill="currentColor"
        fillOpacity="0.045"
        strokeOpacity="0.34"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      {/* Delicate corner brass inlay pins on the octagonal rail */}
      {[
        [94, 27.5],
        [226, 27.5],
        [264, 63.5],
        [264, 116.5],
        [226, 152.5],
        [94, 152.5],
        [56, 116.5],
        [56, 63.5],
      ].map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r="1.4" fill="currentColor" fillOpacity="0.52" />
      ))}

      {/* Subtle flanking parlor side-markers (suggesting two opposing seats) */}
      <path d="M 32 76 Q 24 90 32 104" strokeOpacity="0.45" strokeWidth="1" />
      <path d="M 38 80 Q 32 90 38 100" strokeOpacity="0.25" strokeWidth="0.7" />
      <path d="M 288 76 Q 296 90 288 104" strokeOpacity="0.45" strokeWidth="1" />
      <path d="M 282 80 Q 288 90 282 100" strokeOpacity="0.25" strokeWidth="0.7" />
    </g>

    {/* Minimal Iconographic Opposing Riffle Packets (pure engraved contours, zero monograms) */}
    {/* Left stacked packet */}
    <g className="foyer-emblem-part foyer-card-left">
      <g
        transform="translate(114, 92) rotate(-12)"
        stroke="currentColor"
        fill="none"
      >
        {/* Underlying leaf-edge offsets */}
        <rect x="-25" y="-33" width="46" height="66" rx="4" strokeOpacity="0.28" strokeWidth="0.75" />
        <rect x="-23" y="-35" width="46" height="66" rx="4" strokeOpacity="0.42" strokeWidth="0.8" />
        {/* Top contour card */}
        <rect
          x="-21"
          y="-37"
          width="46"
          height="66"
          rx="4"
          fill="#091712"
          strokeOpacity="0.9"
          strokeWidth="1.25"
        />
        {/* Quiet hairline inner plate border + fine center diamond (no monogram) */}
        <rect x="-16" y="-32" width="36" height="56" rx="2" strokeOpacity="0.35" strokeWidth="0.7" />
        <path d="M 2 -14 L 10 -4 L 2 6 L -6 -4 Z" strokeOpacity="0.55" strokeWidth="0.85" />
        {/* Delicate corner pips */}
        <circle cx="-11.5" cy="-26.5" r="1.2" fill="currentColor" fillOpacity="0.55" />
        <circle cx="15.5" cy="18.5" r="1.2" fill="currentColor" fillOpacity="0.55" />
      </g>
    </g>

    {/* Right stacked packet */}
    <g className="foyer-emblem-part foyer-card-right">
      <g
        transform="translate(206, 92) rotate(12)"
        stroke="currentColor"
        fill="none"
      >
        {/* Underlying leaf-edge offsets */}
        <rect x="-21" y="-33" width="46" height="66" rx="4" strokeOpacity="0.28" strokeWidth="0.75" />
        <rect x="-23" y="-35" width="46" height="66" rx="4" strokeOpacity="0.42" strokeWidth="0.8" />
        {/* Top contour card */}
        <rect
          x="-25"
          y="-37"
          width="46"
          height="66"
          rx="4"
          fill="#091712"
          strokeOpacity="0.9"
          strokeWidth="1.25"
        />
        {/* Quiet hairline inner plate border + fine center diamond (no monogram) */}
        <rect x="-20" y="-32" width="36" height="56" rx="2" strokeOpacity="0.35" strokeWidth="0.7" />
        <path d="M -2 -14 L 6 -4 L -2 6 L -10 -4 Z" strokeOpacity="0.55" strokeWidth="0.85" />
        <circle cx="-15.5" cy="-26.5" r="1.2" fill="currentColor" fillOpacity="0.55" />
        <circle cx="11.5" cy="18.5" r="1.2" fill="currentColor" fillOpacity="0.55" />
      </g>
    </g>

    {/* Engraved Riffle Cascade Arc bridging the two packets */}
    <g stroke="currentColor" fill="none" className="foyer-emblem-part foyer-card-bridge">
      <path
        d="M 139 58 Q 160 40 181 58"
        strokeOpacity="0.72"
        strokeWidth="1"
        strokeDasharray="2.5 3"
      />
      <path
        d="M 142 124 Q 160 138 178 124"
        strokeOpacity="0.45"
        strokeWidth="0.85"
        strokeDasharray="2.5 3"
      />
      {/* Interleaving leaf ticks right at the bridge center */}
      <line x1="154" y1="74" x2="166" y2="74" strokeOpacity="0.78" strokeWidth="1" />
      <line x1="151" y1="82" x2="169" y2="82" strokeOpacity="0.55" strokeWidth="0.9" />
      <line x1="154" y1="90" x2="166" y2="90" strokeOpacity="0.85" strokeWidth="1.05" />
      <line x1="151" y1="98" x2="169" y2="98" strokeOpacity="0.55" strokeWidth="0.9" />
      <line x1="154" y1="106" x2="166" y2="106" strokeOpacity="0.78" strokeWidth="1" />
    </g>
  </svg>
);

/**
 * III. Dice Table — Minimalist Renaissance polyhedral engraving:
 * Octagonal baize dice tray inside a graduated cast-ring bezel, framing
 * Leonardo / Pacioli-style geometric wireframe polyhedra (octahedron,
 * icosahedron, and isometric cube) with fine woodcut facet hatching.
 */
export const DiceTableEmblem: React.FC = () => {
  // 24 subtle degree ticks around the outer cast ring
  const ringTicks = Array.from({ length: 24 }, (_, i) => {
    const rad = ((i * 15 - 90) * Math.PI) / 180;
    const isMajor = i % 3 === 0;
    const r1 = isMajor ? 64 : 67;
    const r2 = 71;
    return {
      x1: 160 + Math.cos(rad) * r1,
      y1: 90 + Math.sin(rad) * r1,
      x2: 160 + Math.cos(rad) * r2,
      y2: 90 + Math.sin(rad) * r2,
      isMajor,
    };
  });

  return (
      <svg
      viewBox="0 0 320 180"
      fill="none"
      role="img"
      aria-label="Minimal engraved emblem of the octagonal Dice Table tray and geometric polyhedra"
      className="foyer-emblem-svg h-full w-full"
    >
      <PlateCornerMarks />

      {/* Graduated cast-ring bezel echoing the broadside horological dial */}
      <g stroke="currentColor" fill="none" className="foyer-emblem-part foyer-dice-ring">
        <circle cx="160" cy="90" r="71" strokeOpacity="0.16" strokeWidth="0.75" />
        <circle cx="160" cy="90" r="61" strokeOpacity="0.18" strokeWidth="0.65" strokeDasharray="2 4" />
        {ringTicks.map((t, idx) => (
          <line
            key={idx}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            strokeOpacity={t.isMajor ? '0.32' : '0.16'}
            strokeWidth={t.isMajor ? '0.85' : '0.6'}
          />
        ))}
      </g>

      {/* Recessed Octagonal Baize Dice Tray */}
      <g stroke="currentColor" fill="none">
        <polygon
          points="102,26 218,26 266,64 266,116 218,154 102,154 54,116 54,64"
          strokeOpacity="0.62"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <polygon
          points="106,33 214,33 258,68 258,112 214,147 106,147 62,112 62,68"
          fill="currentColor"
          fillOpacity="0.045"
          strokeOpacity="0.3"
          strokeWidth="0.75"
          strokeLinejoin="round"
        />
        {/* Brass tray corner studs */}
        {[
          [104, 29.5],
          [216, 29.5],
          [262, 66],
          [262, 114],
          [216, 150.5],
          [104, 150.5],
          [58, 114],
          [58, 66],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="1.4" fill="currentColor" fillOpacity="0.52" />
        ))}
      </g>

      {/* Left Polyhedron: Engraved Wireframe Octahedron (d8) */}
      <g className="foyer-emblem-part foyer-dice-left">
      <g transform="translate(88, 92)" stroke="currentColor" fill="none">
        {/* Shaded right facet wash */}
        <polygon points="0,-24 20,2 0,10" fill="currentColor" fillOpacity="0.09" />
        <polygon points="0,10 20,2 0,24" fill="currentColor" fillOpacity="0.14" />
        {/* Outer silhouette */}
        <polygon
          points="0,-24 20,2 0,24 -20,2"
          fill="#091712"
          fillOpacity="0.55"
          strokeOpacity="0.82"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        {/* Front crystal ridge */}
        <polyline points="-20,2 0,10 20,2" strokeOpacity="0.72" strokeWidth="0.95" />
        <line x1="0" y1="-24" x2="0" y2="24" strokeOpacity="0.72" strokeWidth="0.95" />
        {/* Subtle dashed rear edge */}
        <polyline points="-20,2 0,-6 20,2" strokeOpacity="0.22" strokeWidth="0.65" strokeDasharray="2 2.5" />
        {/* Fine parallel woodcut hatch lines on lower-right facet */}
        <line x1="4" y1="12" x2="14" y2="6" strokeOpacity="0.32" strokeWidth="0.6" />
        <line x1="3" y1="17" x2="11" y2="12" strokeOpacity="0.32" strokeWidth="0.6" />
      </g>
      </g>

      {/* Right Polyhedron: Engraved Isometric Hexahedron / Cube (d6, pure geometry) */}
      <g className="foyer-emblem-part foyer-dice-right">
      <g transform="translate(232, 92)" stroke="currentColor" fill="none">
        {/* Outer hexagon */}
        <polygon
          points="0,-23 20,-11.5 20,11.5 0,23 -20,11.5 -20,-11.5"
          fill="#091712"
          fillOpacity="0.55"
          strokeOpacity="0.82"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        {/* Shaded right plane */}
        <polygon points="0,0 20,-11.5 20,11.5 0,23" fill="currentColor" fillOpacity="0.11" />
        {/* Fine diagonal engraving hatches on right plane */}
        <line x1="4" y1="2" x2="18" y2="-6" strokeOpacity="0.32" strokeWidth="0.6" />
        <line x1="4" y1="8" x2="18" y2="0" strokeOpacity="0.32" strokeWidth="0.6" />
        <line x1="4" y1="14" x2="18" y2="6" strokeOpacity="0.32" strokeWidth="0.6" />
        {/* Front Y-edges */}
        <line x1="0" y1="0" x2="0" y2="23" strokeOpacity="0.82" strokeWidth="1.05" />
        <line x1="0" y1="0" x2="-20" y2="-11.5" strokeOpacity="0.82" strokeWidth="1.05" />
        <line x1="0" y1="0" x2="20" y2="-11.5" strokeOpacity="0.82" strokeWidth="1.05" />
        {/* Subtle dashed rear axis */}
        <line x1="0" y1="-23" x2="0" y2="0" strokeOpacity="0.2" strokeWidth="0.65" strokeDasharray="2 2.5" />
        <line x1="0" y1="0" x2="-20" y2="11.5" strokeOpacity="0.18" strokeWidth="0.65" strokeDasharray="2 2.5" />
      </g>
      </g>

      {/* Center Hero Polyhedron: Leonardo-Style Wireframe Icosahedron (d20) */}
      <g className="foyer-emblem-part foyer-dice-hero">
      <g transform="translate(160, 90)" stroke="currentColor" fill="none">
        {/* Subtle orbit halo behind hero polyhedron */}
        <circle cx="0" cy="0" r="45" strokeOpacity="0.16" strokeWidth="0.65" strokeDasharray="1.5 3.5" />

        {/* Outer hexagonal silhouette */}
        <polygon
          points="0,-40 34.6,-20 34.6,20 0,40 -34.6,20 -34.6,-20"
          fill="#091712"
          fillOpacity="0.72"
          strokeOpacity="0.92"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />

        {/* Subtle facet shading for engraved substance */}
        <polygon points="0,-24 23,14 -23,14" fill="currentColor" fillOpacity="0.06" />
        <polygon points="23,14 34.6,20 0,40" fill="currentColor" fillOpacity="0.14" />
        <polygon points="0,-24 34.6,-20 23,14" fill="currentColor" fillOpacity="0.1" />

        {/* Fine parallel burin hatching on the shaded lower-right facets */}
        <g strokeOpacity="0.34" strokeWidth="0.6">
          <line x1="22" y1="-8" x2="31" y2="-13" />
          <line x1="24" y1="-2" x2="33" y2="-7" />
          <line x1="25" y1="4" x2="33" y2="-1" />
          <line x1="9" y1="26" x2="25" y2="18" />
          <line x1="5" y1="32" x2="20" y2="24" />
        </g>

        {/* Central equilateral triangle face */}
        <polygon
          points="0,-24 23,14 -23,14"
          strokeOpacity="0.88"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />

        {/* Spokes connecting inner triangle vertices to outer hexagon */}
        <line x1="0" y1="-40" x2="0" y2="-24" strokeOpacity="0.82" strokeWidth="1" />
        <line x1="34.6" y1="-20" x2="0" y2="-24" strokeOpacity="0.74" strokeWidth="0.95" />
        <line x1="-34.6" y1="-20" x2="0" y2="-24" strokeOpacity="0.74" strokeWidth="0.95" />
        <line x1="34.6" y1="-20" x2="23" y2="14" strokeOpacity="0.74" strokeWidth="0.95" />
        <line x1="-34.6" y1="-20" x2="-23" y2="14" strokeOpacity="0.74" strokeWidth="0.95" />
        <line x1="34.6" y1="20" x2="23" y2="14" strokeOpacity="0.82" strokeWidth="1" />
        <line x1="-34.6" y1="20" x2="-23" y2="14" strokeOpacity="0.82" strokeWidth="1" />
        <line x1="0" y1="40" x2="23" y2="14" strokeOpacity="0.74" strokeWidth="0.95" />
        <line x1="0" y1="40" x2="-23" y2="14" strokeOpacity="0.74" strokeWidth="0.95" />

        {/* Faint dashed back-plane triangle (Pacioli geometric transparency) */}
        <polygon
          points="0,24 21,-12 -21,-12"
          strokeOpacity="0.18"
          strokeWidth="0.65"
          strokeDasharray="2 3"
        />
        {/* Tiny center geometric pivot point */}
        <circle cx="0" cy="1" r="1.6" fill="currentColor" fillOpacity="0.62" />
      </g>
      </g>
    </svg>
  );
};

/**
 * IV. Domino Table — Minimalist woodblock architectural engraving:
 * Upright double-six bone centerpiece flanked by a graceful toppling cascade
 * arc across inlaid table compass lines and brass spinner pins.
 */
export const DominoTableEmblem: React.FC = () => (
  <svg
    viewBox="0 0 320 180"
    fill="none"
    role="img"
    aria-label="Minimal engraved emblem of the Domino Table and toppling bone arc"
    className="foyer-emblem-svg h-full w-full"
  >
    <PlateCornerMarks />

    {/* Geometric table construction ellipse & axis crosshairs */}
    <g stroke="currentColor" fill="none">
      <ellipse cx="160" cy="94" rx="112" ry="52" strokeOpacity="0.14" strokeWidth="0.7" />
      <ellipse
        cx="160"
        cy="94"
        rx="92"
        ry="40"
        strokeOpacity="0.2"
        strokeWidth="0.65"
        strokeDasharray="2 4"
      />
      <line x1="36" y1="138" x2="284" y2="138" strokeOpacity="0.24" strokeWidth="0.8" />
      <line x1="60" y1="145" x2="260" y2="145" strokeOpacity="0.12" strokeWidth="0.65" />
    </g>

    {/* Left flat laid-down tiles forming a geometric corner joint */}
    <g className="foyer-emblem-part foyer-domino-left" stroke="currentColor" fill="none">
      <g transform="translate(76, 108) rotate(-14)">
        <rect
          x="-16"
          y="-32"
          width="32"
          height="64"
          rx="4"
          fill="#091712"
          strokeOpacity="0.82"
          strokeWidth="1.15"
        />
        <rect x="-12" y="-28" width="24" height="56" rx="2.5" strokeOpacity="0.28" strokeWidth="0.65" />
        <line x1="-12" y1="0" x2="12" y2="0" strokeOpacity="0.65" strokeWidth="0.9" />
        <circle cx="0" cy="0" r="1.6" fill="currentColor" fillOpacity="0.72" />
        {/* Engraved pips: 3 over 2 */}
        <circle cx="-6" cy="-20" r="1.4" fill="currentColor" fillOpacity="0.75" />
        <circle cx="0" cy="-14" r="1.4" fill="currentColor" fillOpacity="0.75" />
        <circle cx="6" cy="-8" r="1.4" fill="currentColor" fillOpacity="0.75" />
        <circle cx="-5.5" cy="10" r="1.4" fill="currentColor" fillOpacity="0.75" />
        <circle cx="5.5" cy="20" r="1.4" fill="currentColor" fillOpacity="0.75" />
      </g>
    </g>

    {/* Toppling perspective standing arc on the right */}
    <g className="foyer-emblem-part foyer-domino-arc" stroke="currentColor" fill="none">
      {[
        { x: 214, y: 102, rot: 14, op: 0.72 },
        { x: 235, y: 105, rot: 26, op: 0.62 },
        { x: 256, y: 111, rot: 42, op: 0.52 },
        { x: 274, y: 121, rot: 64, op: 0.44 },
      ].map((step, i) => (
        <g key={i} transform={`translate(${step.x}, ${step.y}) rotate(${step.rot})`}>
          <rect
            x="-9"
            y="-25"
            width="18"
            height="50"
            rx="2.5"
            fill="#091712"
            strokeOpacity={step.op}
            strokeWidth="1"
          />
          <line x1="-6" y1="0" x2="6" y2="0" strokeOpacity={step.op * 0.7} strokeWidth="0.75" />
          <circle cx="0" cy="0" r="1.1" fill="currentColor" fillOpacity={step.op} />
        </g>
      ))}
      <path
        d="M 192 64 Q 238 56 276 92"
        strokeOpacity="0.45"
        strokeWidth="0.85"
        strokeDasharray="2.5 3"
      />
    </g>

    {/* Center Hero Upright Double-Six Bone */}
    <g className="foyer-emblem-part foyer-domino-hero" stroke="currentColor" fill="none">
      <g transform="translate(154, 88)">
        {/* Subtle depth edge */}
        <rect
          x="-20"
          y="-42"
          width="46"
          height="88"
          rx="5.5"
          fill="#091712"
          strokeOpacity="0.34"
          strokeWidth="0.9"
        />
        <rect
          x="-23"
          y="-45"
          width="46"
          height="88"
          rx="5.5"
          fill="#091712"
          strokeOpacity="0.92"
          strokeWidth="1.35"
        />
        <rect x="-18.5" y="-40.5" width="37" height="79" rx="3.5" strokeOpacity="0.34" strokeWidth="0.75" />
        {/* Brass spinner pin & divider */}
        <line x1="-17" y1="-1" x2="17" y2="-1" strokeOpacity="0.78" strokeWidth="1.1" />
        <circle cx="0" cy="-1" r="2.2" fill="currentColor" fillOpacity="0.88" />
        {/* Top half: 6 engraved pips */}
        {[
          [-8, -31],
          [8, -31],
          [-8, -21],
          [8, -21],
          [-8, -11],
          [8, -11],
        ].map(([cx, cy], idx) => (
          <circle key={`t-${idx}`} cx={cx} cy={cy} r="2" fill="currentColor" fillOpacity="0.86" />
        ))}
        {/* Bottom half: 6 engraved pips */}
        {[
          [-8, 9],
          [8, 9],
          [-8, 19],
          [8, 19],
          [-8, 29],
          [8, 29],
        ].map(([cx, cy], idx) => (
          <circle key={`b-${idx}`} cx={cx} cy={cy} r="2" fill="currentColor" fillOpacity="0.86" />
        ))}
      </g>
    </g>
  </svg>
);

