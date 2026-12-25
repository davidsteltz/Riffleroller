import React, { useId } from 'react';
import {
  ThothDecoBackdrop,
  ThothLithoDefs,
  ThothLithoFinishOverlay,
} from './ThothLithoDefs';

/**
 * Bold sculpted art-deco emblem plates for the four Elemental Aces
 * (Ace of Wands, Ace of Cups, Ace of Swords, Ace of Disks) inside radial
 * facet grids matching the matte lithograph grain and brass linework of
 * the flagship Deco Major Arcana.
 */
export const ThothAceLithoPlate: React.FC<{ suit: string }> = ({ suit }) => {
  const uid = `ace-${suit}-${useId().replace(/:/g, '')}`;
  const brass = `url(#thoth-brass-${uid})`;
  const brassDeep = `url(#thoth-brass-deep-${uid})`;
  const ivory = `url(#thoth-ivory-${uid})`;
  const verdigris = `url(#thoth-verdigris-${uid})`;
  const vermilion = `url(#thoth-vermilion-${uid})`;
  const lapis = `url(#thoth-lapis-${uid})`;
  const plum = `url(#thoth-plum-${uid})`;
  const pewter = `url(#thoth-pewter-${uid})`;
  const hatch = `url(#thoth-hatch-d-${uid})`;

  return (
    <svg
      viewBox="0 0 180 258"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <ThothLithoDefs uid={uid} />

      {/* ACE OF WANDS — The Kiln of Mirrors: Sculpted Torch-Ember & Split Arch */}
      {suit === 'Wands' && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#2D1610"
            facetA="#9E3119"
            facetB="#DF9E3C"
            facetC="#5E2318"
            rayColor="#F5EDE0"
            centerY={118}
            rayCount={16}
          />

          {/* Stepped mirrored kiln keystone arch */}
          <path
            d="M22 250 V98 L62 42 H118 L158 98 V250 Z"
            fill="#1D120E"
            fillOpacity="0.65"
            stroke="#CFA14D"
            strokeWidth="1.2"
          />
          <path
            d="M22 250 V98 L62 42 H118 L158 98 V250 Z"
            fill={`url(#thoth-fh-c-${uid})`}
            opacity="0.72"
          />
          <path
            d="M34 250 V104 L68 54 H112 L146 104 V250"
            fill="none"
            stroke="#DF9E3C"
            strokeWidth="0.8"
            strokeOpacity="0.55"
          />

          {/* Radial astrolabe rings behind the torch */}
          <circle cx="90" cy="112" r="56" fill="none" stroke="#CFA14D" strokeWidth="1.3" strokeOpacity="0.7" />
          <polygon
            points="90,34 148,112 90,190 32,112"
            fill="none"
            stroke="#F5EDE0"
            strokeWidth="0.8"
            strokeOpacity="0.4"
          />

          {/* Sculpted Torch Shaft & Brass Pommel */}
          <polygon points="82,134 98,134 95,232 85,232" fill={brassDeep} stroke="#1A1511" strokeWidth="1.8" />
          <polygon points="90,134 98,134 95,232 90,232" fill={hatch} />
          <polygon points="72,126 108,126 102,138 78,138" fill={brass} stroke="#1A1511" strokeWidth="1.6" />
          <polygon points="78,228 102,228 96,242 84,242" fill={brass} stroke="#1A1511" strokeWidth="1.5" />

          {/* Jagged Art-Deco Twin Mirror Flame */}
          <polygon
            points="90,24 128,94 114,104 124,126 56,126 66,104 52,94"
            fill={vermilion}
            stroke="#1A1511"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polygon
            points="90,40 112,92 102,104 108,126 72,126 78,104 68,92"
            fill={brass}
            stroke="#1A1511"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <polygon points="90,56 100,98 90,122 80,98" fill={ivory} stroke="#1A1511" strokeWidth="1.2" />

          {/* 10 floating ember facets (Tree-like kiln sparks) */}
          <polygon points="90,14 94,20 90,26 86,20" fill="#F5EDE0" stroke="#1A1511" strokeWidth="0.9" />
          <polygon points="48,66 52,72 48,78 44,72" fill="#DF9E3C" stroke="#1A1511" strokeWidth="0.9" />
          <polygon points="132,66 136,72 132,78 128,72" fill="#DF9E3C" stroke="#1A1511" strokeWidth="0.9" />
          <polygon points="38,144 42,150 38,156 34,150" fill="#DF9E3C" stroke="#1A1511" strokeWidth="0.9" />
          <polygon points="142,144 146,150 142,156 138,150" fill="#DF9E3C" stroke="#1A1511" strokeWidth="0.9" />

          <ThothLithoFinishOverlay uid={uid} width={180} height={258} />
        </g>
      )}

      {/* ACE OF CUPS — The Cistern of Indigo: Vaulted Chalice & Prism Rings */}
      {suit === 'Cups' && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#10253A"
            facetA="#1D446B"
            facetB="#518772"
            facetC="#DF9E3C"
            rayColor="#E2E9EC"
            centerY={108}
            rayCount={16}
          />

          {/* Vaulted Cistern Arch */}
          <path
            d="M20 250 V108 A70 70 0 0 1 160 108 V250 Z"
            fill="#0D1E30"
            fillOpacity="0.62"
            stroke="#518772"
            strokeWidth="1.2"
          />
          <path
            d="M20 250 V108 A70 70 0 0 1 160 108 V250 Z"
            fill={`url(#thoth-fh-b-${uid})`}
            opacity="0.68"
          />
          <circle cx="90" cy="108" r="54" fill="none" stroke="#CFA14D" strokeWidth="1.15" strokeOpacity="0.7" />
          <circle cx="90" cy="108" r="42" fill="none" stroke="#E2E9EC" strokeWidth="0.7" strokeOpacity="0.45" />

          {/* Concentric Cistern Water Ripples below */}
          <ellipse cx="90" cy="212" rx="64" ry="18" fill={lapis} stroke="#CFA14D" strokeWidth="1.1" />
          <ellipse cx="90" cy="212" rx="46" ry="11" fill={verdigris} fillOpacity="0.45" stroke="#E2E9EC" strokeWidth="0.8" />
          <ellipse cx="90" cy="212" rx="28" ry="6" fill="none" stroke="#F5EDE0" strokeWidth="0.7" />

          {/* Monumental Art-Deco Chalice */}
          {/* Pedestal & fluted stem */}
          <polygon points="62,208 118,208 106,192 74,192" fill={brassDeep} stroke="#1A1511" strokeWidth="1.8" />
          <polygon points="82,148 98,148 100,192 80,192" fill={brass} stroke="#1A1511" strokeWidth="1.8" />
          <polygon points="90,148 98,148 100,192 90,192" fill={hatch} />
          {/* Chalice Bowl */}
          <polygon
            points="44,80 136,80 118,146 62,146"
            fill={lapis}
            stroke="#1A1511"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Left lit pearl facet / right indigo shadow facet */}
          <polygon points="44,80 90,80 90,146 62,146" fill={verdigris} fillOpacity="0.58" />
          <polygon points="90,80 136,80 118,146 90,146" fill={hatch} />
          <polygon points="56,88 124,88 112,136 68,136" fill="none" stroke="#CFA14D" strokeWidth="1.1" />

          {/* Rising Prism Drop / Cistern Fountain */}
          <polygon points="90,34 106,62 90,80 74,62" fill={ivory} stroke="#1A1511" strokeWidth="1.7" />
          <polygon points="90,42 98,62 90,74 82,62" fill={verdigris} stroke="#1A1511" strokeWidth="1" />
          <path d="M52 72 Q90 40 128 72" fill="none" stroke="#CFA14D" strokeWidth="1.4" strokeDasharray="3 2" />

          <ThothLithoFinishOverlay uid={uid} width={180} height={258} />
        </g>
      )}

      {/* ACE OF SWORDS — The Draftsman's Gale: Honed Blade & Brass Compass Crown */}
      {suit === 'Swords' && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#1B2A29"
            facetA="#3F5D59"
            facetB="#1D446B"
            facetC="#B8964A"
            rayColor="#E8E6DC"
            centerY={118}
            rayCount={16}
          />

          {/* Intersecting Draftsman's Set-Squares */}
          <polygon
            points="22,226 90,36 158,226"
            fill="none"
            stroke="#E8E6DC"
            strokeWidth="0.9"
            strokeOpacity="0.4"
          />
          <polygon
            points="28,154 90,36 152,154"
            fill="#1E2D2B"
            fillOpacity="0.45"
            stroke="#CFA14D"
            strokeWidth="1.1"
          />
          <polygon
            points="28,154 90,36 152,154"
            fill={`url(#thoth-fh-a-${uid})`}
            opacity="0.68"
          />

          {/* Crowned Brass Astrolabe Ring Pierced by Blade */}
          <circle cx="90" cy="76" r="34" fill="none" stroke={brass} strokeWidth="3.4" />
          <circle cx="90" cy="76" r="34" fill="none" stroke="#1A1511" strokeWidth="1.1" />
          <circle cx="90" cy="76" r="24" fill="none" stroke="#E8E6DC" strokeWidth="0.8" strokeOpacity="0.6" />
          {/* Crown teeth */}
          <polygon points="68,46 76,34 84,42 90,30 96,42 104,34 112,46" fill={brass} stroke="#1A1511" strokeWidth="1.3" />

          {/* Vertical Two-Tone Honed Sword Blade */}
          <polygon points="90,22 100,52 100,192 80,192 80,52" fill={ivory} stroke="#1A1511" strokeWidth="1.9" strokeLinejoin="round" />
          {/* Shadow half of fuller */}
          <polygon points="90,22 100,52 100,192 90,192" fill={pewter} />
          <line x1="90" y1="30" x2="90" y2="192" stroke="#1A1511" strokeWidth="1.3" />

          {/* Winged Draftsman's Crossguard */}
          <polygon points="40,188 90,178 140,188 134,198 90,194 46,198" fill={brass} stroke="#1A1511" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="84,196 96,196 94,228 86,228" fill={brassDeep} stroke="#1A1511" strokeWidth="1.5" />
          <polygon points="90,226 100,236 90,246 80,236" fill={brass} stroke="#1A1511" strokeWidth="1.5" />

          {/* Gale chevron lines */}
          <polyline points="30,104 60,122 30,140" fill="none" stroke="#CFA14D" strokeWidth="1.3" strokeOpacity="0.7" />
          <polyline points="150,104 120,122 150,140" fill="none" stroke="#CFA14D" strokeWidth="1.3" strokeOpacity="0.7" />

          <ThothLithoFinishOverlay uid={uid} width={180} height={258} />
        </g>
      )}

      {/* ACE OF DISKS — The Mint of Angles: Embossed Meridian Coin-Seal */}
      {suit === 'Disks' && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#2D1B22"
            facetA="#724658"
            facetB="#4E6B48"
            facetC="#C9963B"
            rayColor="#EDE4DC"
            centerY={126}
            rayCount={16}
          />

          {/* Mint Winged Brackets & Octagonal Seal Frame */}
          <polygon
            points="44,44 136,44 156,64 156,190 136,210 44,210 24,190 24,64"
            fill="#1D1216"
            fillOpacity="0.55"
            stroke="#CFA14D"
            strokeWidth="1.2"
          />
          <polygon
            points="44,44 136,44 156,64 156,190 136,210 44,210 24,190 24,64"
            fill={`url(#thoth-fh-c-${uid})`}
            opacity="0.72"
          />

          {/* Olive Geometric Corner Fronds */}
          <polygon points="28,74 52,50 64,62 40,86" fill={verdigris} stroke="#1A1511" strokeWidth="1.2" />
          <polygon points="152,74 128,50 116,62 140,86" fill={verdigris} stroke="#1A1511" strokeWidth="1.2" />
          <polygon points="28,180 52,204 64,192 40,168" fill={verdigris} stroke="#1A1511" strokeWidth="1.2" />
          <polygon points="152,180 128,204 116,192 140,168" fill={verdigris} stroke="#1A1511" strokeWidth="1.2" />

          {/* Monumental Notched Meridian Coin */}
          <circle cx="90" cy="126" r="56" fill={brassDeep} stroke="#1A1511" strokeWidth="2.2" />
          <circle cx="90" cy="126" r="49" fill={brass} stroke="#1A1511" strokeWidth="1.5" />
          <circle cx="90" cy="126" r="41" fill={plum} stroke="#1A1511" strokeWidth="1.4" />
          <circle cx="90" cy="126" r="41" fill={hatch} />

          {/* Inner Hexagram / Rotated Meridian Square Seal */}
          <rect
            x="61"
            y="97"
            width="58"
            height="58"
            fill="none"
            stroke="#F5EDE0"
            strokeWidth="1.4"
            strokeOpacity="0.85"
          />
          <rect
            x="61"
            y="97"
            width="58"
            height="58"
            transform="rotate(45 90 126)"
            fill={brass}
            fillOpacity="0.28"
            stroke="#CFA14D"
            strokeWidth="1.5"
          />

          {/* Sculpted Central Meridian Winged Emblem */}
          <polygon points="90,94 116,126 90,158 64,126" fill={ivory} stroke="#1A1511" strokeWidth="1.8" />
          <polygon points="90,94 116,126 90,158" fill={brass} opacity="0.72" />
          <circle cx="90" cy="126" r="10" fill={verdigris} stroke="#1A1511" strokeWidth="1.5" />
          <circle cx="90" cy="126" r="3.5" fill="#1A1511" />

          <ThothLithoFinishOverlay uid={uid} width={180} height={258} />
        </g>
      )}
    </svg>
  );
};
