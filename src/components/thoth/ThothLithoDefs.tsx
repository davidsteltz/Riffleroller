import React from 'react';

/**
 * Shared Riffleroller Deco lithograph printmaking defs & texture overlays.
 * Provides authentic matte paper tooth, crosshatched ink shadows, metallic
 * antique-brass gradients, and sculpted art-deco backdrop builders so every
 * SVG plate harmonizes seamlessly with the flagship raster plates.
 */
export const ThothLithoDefs: React.FC<{ uid: string }> = ({ uid }) => {
  const noiseId = `thoth-grain-${uid}`;
  const hatchDarkId = `thoth-hatch-d-${uid}`;
  const hatchFineId = `thoth-hatch-f-${uid}`;
  const brassId = `thoth-brass-${uid}`;
  const brassDeepId = `thoth-brass-deep-${uid}`;
  const ivoryId = `thoth-ivory-${uid}`;
  const verdigrisId = `thoth-verdigris-${uid}`;
  const vermilionId = `thoth-vermilion-${uid}`;
  const lapisId = `thoth-lapis-${uid}`;
  const plumId = `thoth-plum-${uid}`;
  const pewterId = `thoth-pewter-${uid}`;
  const vignetteId = `thoth-vig-${uid}`;

  return (
    <defs>
      {/* Matte lithograph paper-tooth stipple pattern (zero feTurbulence GPU stall) */}
      <pattern id={noiseId} width="18" height="18" patternUnits="userSpaceOnUse">
        <circle cx="2.5" cy="3.2" r="0.55" fill="#1A1511" fillOpacity="0.11" />
        <circle cx="9.4" cy="1.8" r="0.4" fill="#F5EDE0" fillOpacity="0.12" />
        <circle cx="15.1" cy="5.5" r="0.6" fill="#1A1511" fillOpacity="0.09" />
        <circle cx="6.2" cy="8.7" r="0.45" fill="#1A1511" fillOpacity="0.1" />
        <circle cx="12.8" cy="9.9" r="0.5" fill="#F5EDE0" fillOpacity="0.11" />
        <circle cx="3.7" cy="14.2" r="0.5" fill="#F5EDE0" fillOpacity="0.1" />
        <circle cx="10.6" cy="15.4" r="0.55" fill="#1A1511" fillOpacity="0.12" />
        <circle cx="16.4" cy="13.8" r="0.4" fill="#1A1511" fillOpacity="0.08" />
        <line x1="1" y1="6" x2="4" y2="5.4" stroke="#1A1511" strokeWidth="0.3" strokeOpacity="0.07" />
        <line x1="11" y1="12.5" x2="14.5" y2="13.2" stroke="#F5EDE0" strokeWidth="0.3" strokeOpacity="0.08" />
      </pattern>

      {/* Directional engraved hatch for dark faceted shadows */}
      <pattern id={hatchDarkId} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
        <line x1="0" y1="0" x2="0" y2="4" stroke="#15100B" strokeWidth="0.58" strokeOpacity="0.18" />
      </pattern>

      {/* Cross-hatch texture for sunlit stone & brass planes */}
      <pattern id={hatchFineId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)">
        <line x1="0" y1="0" x2="0" y2="6" stroke="#1A1511" strokeWidth="0.4" strokeOpacity="0.1" />
        <line x1="0" y1="0" x2="6" y2="0" stroke="#F5EDE0" strokeWidth="0.3" strokeOpacity="0.06" />
      </pattern>

      {/* Facet-oriented woodblock hatching patterns aligned to Deco diagonal/radial axes */}
      <pattern id={`thoth-fh-a-${uid}`} width="4.4" height="4.4" patternUnits="userSpaceOnUse" patternTransform="rotate(34)">
        <line x1="0" y1="0" x2="0" y2="4.4" stroke="#15100B" strokeWidth="0.5" strokeOpacity="0.15" />
      </pattern>
      <pattern id={`thoth-fh-b-${uid}`} width="4.6" height="4.6" patternUnits="userSpaceOnUse" patternTransform="rotate(-36)">
        <line x1="0" y1="0" x2="0" y2="4.6" stroke="#15100B" strokeWidth="0.48" strokeOpacity="0.14" />
      </pattern>
      <pattern id={`thoth-fh-c-${uid}`} width="5.2" height="5.2" patternUnits="userSpaceOnUse" patternTransform="rotate(58)">
        <line x1="0" y1="0" x2="0" y2="5.2" stroke="#15100B" strokeWidth="0.45" strokeOpacity="0.12" />
        <line x1="0" y1="0" x2="5.2" y2="0" stroke="#F5EDE0" strokeWidth="0.32" strokeOpacity="0.08" />
      </pattern>

      {/* Multi-stop weathered antique brass */}
      <linearGradient id={brassId} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F1D693" />
        <stop offset="42%" stopColor="#CFA14D" />
        <stop offset="78%" stopColor="#9C7129" />
        <stop offset="100%" stopColor="#6D4B16" />
      </linearGradient>

      <linearGradient id={brassDeepId} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#CFA14D" />
        <stop offset="55%" stopColor="#895F1E" />
        <stop offset="100%" stopColor="#4A320C" />
      </linearGradient>

      {/* Warm bone ivory for sculpted figures */}
      <linearGradient id={ivoryId} x1="15%" y1="0%" x2="85%" y2="100%">
        <stop offset="0%" stopColor="#F7F0E2" />
        <stop offset="58%" stopColor="#E1D2B9" />
        <stop offset="100%" stopColor="#B8A384" />
      </linearGradient>

      {/* Patinated bronze-verdigris */}
      <linearGradient id={verdigrisId} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#77AB96" />
        <stop offset="55%" stopColor="#497967" />
        <stop offset="100%" stopColor="#26473D" />
      </linearGradient>

      {/* Weathered vermilion-ochre */}
      <linearGradient id={vermilionId} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#DF6738" />
        <stop offset="52%" stopColor="#BD3E24" />
        <stop offset="100%" stopColor="#782012" />
      </linearGradient>

      {/* Deep lapis slate */}
      <linearGradient id={lapisId} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#2D5F8D" />
        <stop offset="55%" stopColor="#1B3E61" />
        <stop offset="100%" stopColor="#0E2239" />
      </linearGradient>

      {/* Muted plum */}
      <linearGradient id={plumId} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#89576C" />
        <stop offset="55%" stopColor="#633A4B" />
        <stop offset="100%" stopColor="#3B202C" />
      </linearGradient>

      {/* Cold storm pewter */}
      <linearGradient id={pewterId} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#A9B5B3" />
        <stop offset="50%" stopColor="#667B78" />
        <stop offset="100%" stopColor="#2F403F" />
      </linearGradient>

      {/* Warm edge paper vignette */}
      <radialGradient id={vignetteId} cx="50%" cy="46%" r="68%">
        <stop offset="58%" stopColor="#1A1511" stopOpacity="0" />
        <stop offset="100%" stopColor="#1A1511" stopOpacity="0.28" />
      </radialGradient>
    </defs>
  );
};

/**
 * Top finish layer applied last in every SVG plate: gentle matte paper-tooth
 * stipple and subtle ink-warm vignette (keeps sculpted faces clean and luminous).
 */
export const ThothLithoFinishOverlay: React.FC<{ uid: string; width?: number; height?: number }> = ({
  uid,
  width = 180,
  height = 270,
}) => (
  <g pointerEvents="none">
    <rect x="0" y="0" width={width} height={height} fill={`url(#thoth-hatch-f-${uid})`} opacity="0.22" />
    <rect x="0" y="0" width={width} height={height} fill={`url(#thoth-grain-${uid})`} opacity="0.82" />
    <rect x="0" y="0" width={width} height={height} fill={`url(#thoth-vig-${uid})`} />
  </g>
);

export interface DecoBackdropProps {
  uid: string;
  base: string;
  facetA: string;
  facetB: string;
  facetC: string;
  rayColor: string;
  centerX?: number;
  centerY?: number;
  rayCount?: number;
  width?: number;
  height?: number;
}

/**
 * Builds angular diagonal planes, sunburst wedges, and concentric astrolabe rings
 * with interior woodblock directional hatching aligned to each facet's orientation.
 */
export const ThothDecoBackdrop: React.FC<DecoBackdropProps> = ({
  uid,
  facetA,
  facetB,
  facetC,
  base,
  rayColor,
  centerX = 90,
  centerY = 112,
  rayCount = 12,
  width = 180,
  height = 270,
}) => {
  const rays = Array.from({ length: rayCount }, (_, i) => i * (360 / rayCount));
  const hatchA = `url(#thoth-fh-a-${uid})`;
  const hatchB = `url(#thoth-fh-b-${uid})`;
  const hatchC = `url(#thoth-fh-c-${uid})`;

  return (
    <g>
      <rect x="0" y="0" width={width} height={height} fill={base} />
      {/* Bold intersecting modernist planes with oriented interior woodblock hatching */}
      <polygon points={`0,0 ${width * 0.78},0 ${width * 0.34},${height} 0,${height}`} fill={facetA} fillOpacity="0.42" />
      <polygon points={`0,0 ${width * 0.78},0 ${width * 0.34},${height} 0,${height}`} fill={hatchA} />

      <polygon points={`${width},0 ${width},${height * 0.74} ${width * 0.16},${height} 0,${height * 0.62}`} fill={facetB} fillOpacity="0.34" />
      <polygon points={`${width},0 ${width},${height * 0.74} ${width * 0.16},${height} 0,${height * 0.62}`} fill={hatchB} />

      <polygon points={`0,${height * 0.24} ${width},${height * 0.56} ${width},${height} ${width * 0.42},${height}`} fill={facetC} fillOpacity="0.28" />
      <polygon points={`0,${height * 0.24} ${width},${height * 0.56} ${width},${height} ${width * 0.42},${height}`} fill={hatchC} />

      {/* Subtle darker opposing wedge */}
      <polygon points={`${width * 0.56},0 ${width},0 ${width},${height * 0.42}`} fill="#14100D" fillOpacity="0.22" />
      <polygon points={`${width * 0.56},0 ${width},0 ${width},${height * 0.42}`} fill={hatchA} opacity="0.85" />

      {/* Alternating sunlit wedge rays */}
      <g>
        {rays.map((deg, idx) => {
          const a1 = ((deg - 7) * Math.PI) / 180;
          const a2 = ((deg + 7) * Math.PI) / 180;
          const r = Math.max(width, height) * 1.15;
          const x1 = centerX + Math.cos(a1) * r;
          const y1 = centerY + Math.sin(a1) * r;
          const x2 = centerX + Math.cos(a2) * r;
          const y2 = centerY + Math.sin(a2) * r;
          return idx % 2 === 0 ? (
            <g key={deg}>
              <polygon
                points={`${centerX},${centerY} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`}
                fill={rayColor}
                fillOpacity="0.16"
              />
              {/* Whisper-fine interior engraving spine along alternating rays */}
              <line
                x1={centerX}
                y1={centerY}
                x2={centerX + Math.cos((deg * Math.PI) / 180) * r}
                y2={centerY + Math.sin((deg * Math.PI) / 180) * r}
                stroke={rayColor}
                strokeWidth="0.4"
                strokeOpacity="0.22"
              />
            </g>
          ) : (
            <line
              key={deg}
              x1={centerX}
              y1={centerY}
              x2={centerX + Math.cos((deg * Math.PI) / 180) * r}
              y2={centerY + Math.sin((deg * Math.PI) / 180) * r}
              stroke={rayColor}
              strokeWidth="0.65"
              strokeOpacity="0.24"
            />
          );
        })}
      </g>

      {/* Crisp geometric registration arcs */}
      <circle cx={centerX} cy={centerY} r={width * 0.36} fill="none" stroke="#CFA14D" strokeWidth="1.05" strokeOpacity="0.52" />
      <circle cx={centerX} cy={centerY} r={width * 0.29} fill="none" stroke="#F5EDE0" strokeWidth="0.55" strokeOpacity="0.28" strokeDasharray="3 2" />
    </g>
  );
};

/**
 * Faceted art-deco sculpted face rendered in 3/4 or frontal poise with
 * lit cheek vs shadow plane, crisp sculpted brow/nose ridge, and ink outline.
 */
export const DecoSculptedHead: React.FC<{
  cx: number;
  cy: number;
  scale?: number;
  tone?: 'ivory' | 'verdigris' | 'bronze' | 'plum';
  facing?: 'front' | 'left' | 'right';
}> = ({ cx, cy, scale = 1, tone = 'ivory', facing = 'front' }) => {
  const palette =
    tone === 'verdigris'
      ? { lit: '#8DBCAE', mid: '#568875', shadow: '#2E4E43' }
      : tone === 'bronze'
        ? { lit: '#E2BA78', mid: '#B68542', shadow: '#6B471C' }
        : tone === 'plum'
          ? { lit: '#B6889A', mid: '#7E5163', shadow: '#452633' }
          : { lit: '#F7EFE0', mid: '#DECAAF', shadow: '#A88E6D' };

  const flip = facing === 'left' ? -1 : 1;

  return (
    <g transform={`translate(${cx},${cy}) scale(${scale * flip},${scale})`}>
      {/* Neck with shadow wedge */}
      <polygon points="-5,10 5,10 6.5,20 -6.5,20" fill={palette.mid} stroke="#1A1511" strokeWidth="1.4" strokeLinejoin="round" />
      <polygon points="0,10 5,10 6.5,20 0,20" fill={palette.shadow} opacity="0.65" />

      {facing === 'front' ? (
        <>
          {/* Symmetrical sculpted chiseled face */}
          <polygon
            points="0,-15 10,-9 11,2 5,11 0,13 -5,11 -11,2 -10,-9"
            fill={palette.lit}
            stroke="#1A1511"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Right shadow half-plane */}
          <polygon points="0,-15 10,-9 11,2 5,11 0,13" fill={palette.mid} opacity="0.72" />
          <polygon points="4,-8 10,-8 10.5,2 4,10" fill={palette.shadow} opacity="0.48" />
          {/* Brow & nose ridge */}
          <polyline points="-7,-4 -2,-3 0,4 2,-3 7,-4" fill="none" stroke="#1A1511" strokeWidth="1.1" strokeLinejoin="round" />
          <line x1="0" y1="-8" x2="0" y2="4" stroke="#1A1511" strokeWidth="0.9" strokeOpacity="0.65" />
          {/* Calm eyes & sculpted lips */}
          <line x1="-6.5" y1="-1" x2="-3" y2="-1" stroke="#1A1511" strokeWidth="1.25" strokeLinecap="round" />
          <line x1="3" y1="-1" x2="6.5" y2="-1" stroke="#1A1511" strokeWidth="1.25" strokeLinecap="round" />
          <path d="M-3 7.2 Q0 8.6 3 7.2" fill="none" stroke="#1A1511" strokeWidth="1.15" strokeLinecap="round" />
        </>
      ) : (
        <>
          {/* Expressive 3/4 art-deco profile */}
          <polygon
            points="-6,-15 6,-12 10,-4 12,1 9,3 10,6 7,11 0,13 -9,8 -10,-6"
            fill={palette.lit}
            stroke="#1A1511"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Faceted rear cheek & temple shadow */}
          <polygon points="-6,-15 1,-12 0,12 -9,8 -10,-6" fill={palette.shadow} opacity="0.62" />
          <polygon points="-1,-5 6,-4 4,5 -2,8" fill={palette.mid} opacity="0.55" />
          {/* Brow, eye & nose */}
          <polyline points="2,-4 7,-3 11.2,0.8" fill="none" stroke="#1A1511" strokeWidth="1.15" strokeLinejoin="round" />
          <line x1="2.5" y1="-1.2" x2="6.2" y2="-1.2" stroke="#1A1511" strokeWidth="1.3" strokeLinecap="round" />
          <line x1="4.5" y1="6.8" x2="8.2" y2="6.8" stroke="#1A1511" strokeWidth="1.15" strokeLinecap="round" />
        </>
      )}
    </g>
  );
};
