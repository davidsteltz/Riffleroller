import React, { useId } from 'react';

/**
 * Bespoke copperplate river-atlas French suit glyphs for Thousand Islands · Standard 52.
 * - Spades & Clubs: St. Lawrence channel indigo (#1D3347) with oxidized bridge verdigris (#3D6B62)
 *   and antique brass rivet accents.
 * - Hearts & Diamonds: Terracotta buoy red (#A94432) / ochre-crimson (#7F2B1D) with restrained brass
 *   & pink-granite highlights for instant red-vs-black playability.
 */
export const ThousandIslandsSuitGlyph: React.FC<{ suit: string; className?: string }> = ({
  suit,
  className = 'h-5 w-5',
}) => {
  const uid = useId().replace(/:/g, '');

  if (suit === 'Hearts') {
    const gradId = `ti-h-${uid}`;
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <defs>
          <radialGradient id={gradId} cx="34%" cy="28%" r="74%">
            <stop offset="0%" stopColor="#B8443C" />
            <stop offset="54%" stopColor="#8E2724" />
            <stop offset="100%" stopColor="#5D1816" />
          </radialGradient>
        </defs>
        <path
          d="M20 35.2 C20 35.2 6.2 26 6.2 15.5 C6.2 10.5 9.9 7.1 14.6 7.1 C17.4 7.1 19.3 8.6 20 10.7 C20.7 8.6 22.6 7.1 25.4 7.1 C30.1 7.1 33.8 10.5 33.8 15.5 C33.8 26 20 35.2 20 35.2 Z"
          fill={`url(#${gradId})`}
          stroke="#4F1B12"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        {/* Copperplate river-chart burin hatching along lower-right lobe */}
        <path
          d="M29.4 11.4 L32 14.2 M27.8 14.8 L32.2 19.4 M25.6 18.8 L30.6 23.8 M23.2 22.8 L28 27.4 M20.8 26.8 L24.8 30.6"
          fill="none"
          stroke="#42150D"
          strokeWidth="0.7"
          strokeLinecap="round"
          opacity="0.46"
        />
        <path
          d="M20 32.1 C20 32.1 8.8 24.4 8.8 15.8 C8.8 12 11.4 9.5 14.6 9.5 C17 9.5 18.6 10.9 20 13.2 C21.4 10.9 23 9.5 25.4 9.5 C28.6 9.5 31.2 12 31.2 15.8 C31.2 24.4 20 32.1 20 32.1 Z"
          fill="none"
          stroke="#D7B270"
          strokeWidth="0.68"
          opacity="0.58"
        />
        <path
          d="M12.2 11.9 C10.4 12.8 9.9 15 10.4 17.3"
          fill="none"
          stroke="#F4DDD0"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.68"
        />
        <circle cx="20" cy="20.4" r="1.5" fill="#C49A4A" stroke="#4F1B12" strokeWidth="0.55" />
      </svg>
    );
  }

  if (suit === 'Diamonds') {
    const gradL = `ti-dl-${uid}`;
    const gradR = `ti-dr-${uid}`;
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={gradL} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#DC7C3C" />
            <stop offset="100%" stopColor="#B85322" />
          </linearGradient>
          <linearGradient id={gradR} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A0451B" />
            <stop offset="100%" stopColor="#6E2D10" />
          </linearGradient>
        </defs>
        <path
          d="M20 3.8 C23.7 11.4 28.7 16.4 35.4 20 C28.7 23.6 23.7 28.6 20 36.2 C16.3 28.6 11.3 23.6 4.6 20 C11.3 16.4 16.3 11.4 20 3.8 Z"
          fill={`url(#${gradL})`}
          stroke="#4F1B12"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <path
          d="M20 3.8 C23.7 11.4 28.7 16.4 35.4 20 C28.7 23.6 23.7 28.6 20 36.2 Z"
          fill={`url(#${gradR})`}
          opacity="0.56"
        />
        {/* Compass-star hairlines */}
        <path
          d="M20 9.4 C22.1 14 25.4 17.4 29.6 20 C25.4 22.6 22.1 26 20 30.6 C17.9 26 14.6 22.6 10.4 20 C14.6 17.4 17.9 14 20 9.4 Z"
          fill="none"
          stroke="#DEC080"
          strokeWidth="0.85"
          opacity="0.78"
        />
        <path d="M20 11.8 V28.2 M12.2 20 H27.8" stroke="#F4DFB0" strokeWidth="0.55" opacity="0.52" />
        <circle cx="20" cy="20" r="1.75" fill="#C9A052" stroke="#4F1B12" strokeWidth="0.55" />
      </svg>
    );
  }

  if (suit === 'Clubs') {
    const gradId = `ti-c-${uid}`;
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <defs>
          <radialGradient id={gradId} cx="35%" cy="28%" r="74%">
            <stop offset="0%" stopColor="#3F6E65" />
            <stop offset="56%" stopColor="#204242" />
            <stop offset="100%" stopColor="#12232B" />
          </radialGradient>
        </defs>
        <path
          d="M20 5.8 C15.6 5.8 12.6 9.2 13.4 13.6 C13.6 14.7 14.1 15.7 14.8 16.5 C10.6 15.1 6 18 6 22.5 C6 26.8 9.8 29.5 13.8 28.4 C15.8 27.8 17.4 26.5 18.2 24.7 C18.1 29.4 16.4 33 13.2 35.1 H26.8 C23.6 33 21.9 29.4 21.8 24.7 C22.6 26.5 24.2 27.8 26.2 28.4 C30.2 29.5 34 26.8 34 22.5 C34 18 29.4 15.1 25.2 16.5 C25.9 15.7 26.4 14.7 26.6 13.6 C27.4 9.2 24.4 5.8 20 5.8 Z"
          fill={`url(#${gradId})`}
          stroke="#102029"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M22.5 8.8 L25.2 11.4 M22 11.6 L25 14.4 M28.8 18.8 L32.2 21.8 M26.8 21.4 L31.2 25.2 M20.5 28 L23.5 31.2"
          stroke="#0C181F"
          strokeWidth="0.65"
          strokeLinecap="round"
          opacity="0.52"
        />
        <path d="M16.4 10.4 C15.3 11.2 14.9 12.8 15.2 14.3" fill="none" stroke="#B9D7CF" strokeWidth="0.95" strokeLinecap="round" opacity="0.58" />
        <path d="M9.6 19.2 C8.2 20.1 7.9 21.7 8.3 23.1" fill="none" stroke="#B9D7CF" strokeWidth="0.9" strokeLinecap="round" opacity="0.52" />
        <circle cx="20" cy="19.8" r="2.05" fill="#C49A4A" stroke="#102029" strokeWidth="0.65" />
      </svg>
    );
  }

  // Spades (Pique) — Deep St. Lawrence channel indigo with oxidized verdigris rim & brass center rivet
  const gradL = `ti-sl-${uid}`;
  const gradR = `ti-sr-${uid}`;
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradL} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#35586F" />
          <stop offset="56%" stopColor="#1D3347" />
          <stop offset="100%" stopColor="#101D2A" />
        </linearGradient>
        <linearGradient id={gradR} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#122230" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#09131B" stopOpacity="0.55" />
        </linearGradient>
      </defs>
      <path
        d="M20 4.4 C20 4.4 7 15.5 7 22.8 C7 27.4 10.6 30.2 14.3 30.2 C16.4 30.2 18.1 29 18.8 27.2 C18.7 30.8 16.8 33.4 13.5 35.6 H26.5 C23.2 33.4 21.3 30.8 21.2 27.2 C21.9 29 23.6 30.2 25.7 30.2 C29.4 30.2 33 27.4 33 22.8 C33 15.5 20 4.4 20 4.4 Z"
        fill={`url(#${gradL})`}
        stroke="#0D1924"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M20 5 C20 5 33 15.5 33 22.8 C33 27.2 29.4 30 25.7 30 C23.6 30 21.9 28.8 21.2 27 L20 27 Z"
        fill={`url(#${gradR})`}
      />
      <path
        d="M21.8 11.4 L25 14.2 M21.8 15 L28 20 M21.8 18.6 L30.8 25.2 M22.2 22.4 L28.2 27.8 M19 30.4 L23.5 34"
        stroke="#081118"
        strokeWidth="0.65"
        strokeLinecap="round"
        opacity="0.52"
      />
      <path d="M18.2 9.4 C15.2 12.6 10.2 18 9.7 22.2" fill="none" stroke="#B6CAD8" strokeWidth="0.95" strokeLinecap="round" opacity="0.58" />
      <path d="M20 10.4 L20 26.4" stroke="#D5B26E" strokeWidth="1" opacity="0.72" strokeLinecap="round" />
      <circle cx="20" cy="20.8" r="1.95" fill="#C49A4A" stroke="#0D1924" strokeWidth="0.6" />
    </svg>
  );
};

/**
 * High-contrast flat vector suit silhouettes for River Rat (Thousand Islands) 2–10 pip cards.
 * Uses solid locked River Rat suit inks plus a single ultra-fine inner woodcut highlight line
 * so every pip stays razor-sharp from Inspector close-up down to ~80px table scale.
 */
export const ThousandIslandsPipGlyph: React.FC<{ suit: string; className?: string }> = ({
  suit,
  className = 'h-6 w-6',
}) => {
  if (suit === 'Hearts') {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <path
          d="M20 35.2 C20 35.2 6.2 26 6.2 15.5 C6.2 10.5 9.9 7.1 14.6 7.1 C17.4 7.1 19.3 8.6 20 10.7 C20.7 8.6 22.6 7.1 25.4 7.1 C30.1 7.1 33.8 10.5 33.8 15.5 C33.8 26 20 35.2 20 35.2 Z"
          fill="#8E2724"
        />
        <path
          d="M12.2 11.4 C10 12.6 9.6 15.2 10.3 17.8"
          fill="none"
          stroke="#ECCAC4"
          strokeWidth="1.25"
          strokeLinecap="round"
          opacity="0.48"
        />
      </svg>
    );
  }

  if (suit === 'Diamonds') {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <path
          d="M20 3.8 C23.7 11.4 28.7 16.4 35.4 20 C28.7 23.6 23.7 28.6 20 36.2 C16.3 28.6 11.3 23.6 4.6 20 C11.3 16.4 16.3 11.4 20 3.8 Z"
          fill="#B85322"
        />
        <path
          d="M18.2 10.4 C15.8 14.4 13.1 17.2 9.4 19.3"
          fill="none"
          stroke="#F7E3CD"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.52"
        />
      </svg>
    );
  }

  if (suit === 'Clubs') {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <path
          d="M20 5.8 C15.6 5.8 12.6 9.2 13.4 13.6 C13.6 14.7 14.1 15.7 14.8 16.5 C10.6 15.1 6 18 6 22.5 C6 26.8 9.8 29.5 13.8 28.4 C15.8 27.8 17.4 26.5 18.2 24.7 C18.1 29.4 16.4 33 13.2 35.1 H26.8 C23.6 33 21.9 29.4 21.8 24.7 C22.6 26.5 24.2 27.8 26.2 28.4 C30.2 29.5 34 26.8 34 22.5 C34 18 29.4 15.1 25.2 16.5 C25.9 15.7 26.4 14.7 26.6 13.6 C27.4 9.2 24.4 5.8 20 5.8 Z"
          fill="#1F4240"
        />
        <path
          d="M16.5 10.2 C15.3 11.2 15 12.9 15.3 14.4"
          fill="none"
          stroke="#B5D4CE"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity="0.45"
        />
      </svg>
    );
  }

  // Spades — Deep river-slate / navy-charcoal with fine woodcut rim highlight
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <path
        d="M20 4.4 C20 4.4 7 15.5 7 22.8 C7 27.4 10.6 30.2 14.3 30.2 C16.4 30.2 18.1 29 18.8 27.2 C18.7 30.8 16.8 33.4 13.5 35.6 H26.5 C23.2 33.4 21.3 30.8 21.2 27.2 C21.9 29 23.6 30.2 25.7 30.2 C29.4 30.2 33 27.4 33 22.8 C33 15.5 20 4.4 20 4.4 Z"
        fill="#1D3347"
      />
      <path
        d="M18.1 9.8 C15 12.9 10.4 17.8 9.8 22.1"
        fill="none"
        stroke="#B4C8D6"
        strokeWidth="1.15"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  );
};

/** Ultra-subtle warm-ivory cotton-rag paper grain texture for River Rat pip cards (no charts, arches, or swirls). */
export const ThousandIslandsPaperGrain: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  const filterId = `ti-grain-${uid}`;
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.04]"
      aria-hidden="true"
    >
      <filter id={filterId}>
        <feTurbulence type="fractalNoise" baseFrequency="0.92" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${filterId})`} />
    </svg>
  );
};

/** Delicate minimalist maple-leaf corner sprig reserved strictly for River Rat 10s (non-index corners). */
export const ThousandIslandsCornerMapleSprig: React.FC<{
  suit: string;
  className?: string;
  style?: React.CSSProperties;
}> = ({
  suit,
  className = 'h-3 w-3',
  style,
}) => {
  const fill =
    suit === 'Hearts'
      ? '#8E2724'
      : suit === 'Diamonds'
      ? '#B85322'
      : suit === 'Clubs'
      ? '#1F4240'
      : '#1D3347';
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true" opacity="0.34">
      <path
        d="M12 2 L13.8 6.8 L16.2 5.4 L15.4 9.2 L19.8 8.2 L18.4 10.8 L21.2 12.2 L16.2 15.2 L17.2 17.6 L12.8 16.8 L12.6 22 H11.4 L11.2 16.8 L6.8 17.6 L7.8 15.2 L2.8 12.2 L5.6 10.8 L4.2 8.2 L8.6 9.2 L7.8 5.4 L10.2 6.8 Z"
        fill={fill}
      />
    </svg>
  );
};

/**
 * Faint 19th-century hydrographic river-atlas chart watermark centering around
 * Wolfe Island (Île Wolfe, Lake Ontario gateway near Cape Vincent & Kingston)
 * and stretching northeast through Howe, Grindstone, Wellesley, Clayton & Gananoque.
 */
export const ThousandIslandsChartWatermark: React.FC<{
  suit: string;
  isAce?: boolean;
  subtle?: boolean;
}> = ({ suit, isAce = false, subtle = false }) => {
  const isRed = suit === 'Hearts' || suit === 'Diamonds';
  const lineInk = isRed ? '#7E3527' : '#1E3C4C';
  const contourInk = '#3D6B62';
  const baseOpacity = subtle ? 0.1 : isAce ? 0.18 : 0.135;

  return (
    <svg
      viewBox="0 0 120 180"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      {/* Subtle rhumb lines radiating from Lake Ontario gateway compass rose (lower-left) */}
      <g fill="none" stroke={lineInk} strokeWidth="0.4" opacity={baseOpacity * 0.8}>
        <line x1="22" y1="148" x2="118" y2="22" strokeDasharray="2 3" />
        <line x1="22" y1="148" x2="118" y2="88" strokeDasharray="1.8 2.8" />
        <line x1="22" y1="148" x2="88" y2="6" strokeDasharray="1.8 2.8" />
        <line x1="22" y1="148" x2="22" y2="8" strokeDasharray="1.5 3" />
        <line x1="22" y1="148" x2="114" y2="148" strokeDasharray="1.5 3" />
        {/* Delicate latitude/longitude survey ticks */}
        <line x1="6" y1="45" x2="11" y2="45" />
        <line x1="6" y1="90" x2="12" y2="90" />
        <line x1="6" y1="135" x2="11" y2="135" />
        <line x1="109" y1="45" x2="114" y2="45" />
        <line x1="108" y1="90" x2="114" y2="90" />
        <line x1="109" y1="135" x2="114" y2="135" />
      </g>

      {/* Authentic Wolfe Island & St. Lawrence Archipelago river-bend cartography */}
      <g fill="none" stroke={lineInk} strokeLinecap="round" strokeLinejoin="round" opacity={baseOpacity}>
        {/* North shore: Kingston / Cataraqui toward Gananoque */}
        <path d="M0 78 C14 70 28 62 44 50 C58 40 72 30 92 18 L120 4" strokeWidth="0.95" />
        {/* South shore: Cape Vincent past Clayton toward Alexandria Bay */}
        <path d="M30 180 C46 164 62 150 78 134 C94 118 106 102 120 84" strokeWidth="0.95" />

        {/* Wolfe Island (Île Wolfe) — unmistakable wedge at Lake Ontario mouth */}
        <path
          d="M14 128 C20 116 32 104 46 95 C56 89 65 89 68 96 C69 102 60 111 49 119 C38 127 25 136 16 134 Z"
          fill={lineInk}
          fillOpacity="0.16"
          strokeWidth="1"
        />
        {/* Bathymetric contour rings hugging Wolfe Island */}
        <path
          d="M10 132 C17 115 31 100 47 90 C60 83 72 84 74 96 C75 106 63 116 51 124 C38 133 21 142 11 138 Z"
          stroke={contourInk}
          strokeWidth="0.55"
          strokeDasharray="2 1.8"
        />
        <path
          d="M6 136 C14 114 31 96 49 85 C64 77 78 79 80 95 C81 108 67 121 53 130"
          stroke={contourInk}
          strokeWidth="0.45"
          strokeDasharray="1.2 2.2"
        />

        {/* Howe Island (north channel) */}
        <path
          d="M44 66 C52 58 63 51 73 48 C77 47 78 52 72 57 C64 63 54 68 46 69 Z"
          fill={lineInk}
          fillOpacity="0.13"
          strokeWidth="0.8"
        />

        {/* Grindstone Island (Île aux Pierres à Meules) */}
        <path
          d="M66 112 C74 103 84 95 92 94 C96 94 95 101 88 108 C80 115 70 118 66 115 Z"
          fill={lineInk}
          fillOpacity="0.14"
          strokeWidth="0.85"
        />

        {/* Wellesley Island & Clayton/Gananoque narrows islets */}
        <path
          d="M84 78 C92 68 104 56 114 50 C118 48 119 56 113 64 C105 73 94 82 86 82 Z"
          fill={lineInk}
          fillOpacity="0.14"
          strokeWidth="0.85"
        />
        <ellipse cx="78" cy="72" rx="3.2" ry="1.8" transform="rotate(-32 78 72)" fill={lineInk} fillOpacity="0.2" strokeWidth="0.6" />
        <ellipse cx="96" cy="40" rx="4" ry="2" transform="rotate(-36 96 40)" fill={lineInk} fillOpacity="0.18" strokeWidth="0.6" />
        <ellipse cx="106" cy="86" rx="2.6" ry="1.4" transform="rotate(-28 106 86)" fill={lineInk} fillOpacity="0.18" strokeWidth="0.55" />

        {/* Channel shipping track dashed line */}
        <path
          d="M8 158 C26 146 46 134 62 122 C76 112 90 98 116 72"
          stroke={contourInk}
          strokeWidth="0.65"
          strokeDasharray="3 2.2"
        />

        {/* Micro compass rose in lower-left Lake Ontario gateway */}
        <g transform="translate(22, 148)">
          <circle r="9.5" strokeWidth="0.6" />
          <circle r="6.8" strokeWidth="0.45" strokeDasharray="1.2 1.2" />
          <path d="M0 -13 L2.1 -2.1 L12 0 L2.1 2.1 L0 12 L-2.1 2.1 L-12 0 L-2.1 -2.1 Z" strokeWidth="0.65" />
          <circle r="1.4" fill={lineInk} />
        </g>
      </g>

      {/* Subtle hydrographic depth soundings */}
      <g
        fill={lineInk}
        opacity={baseOpacity * 0.92}
        fontSize="4.6"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        <text x="34" y="144">24</text>
        <text x="58" y="131">32</text>
        <text x="79" y="122">18</text>
        <text x="64" y="84">41</text>
        <text x="86" y="61">29</text>
        <text x="102" y="34">36</text>
      </g>

      {/* Corner survey brackets */}
      <g fill="none" stroke={lineInk} strokeWidth="0.7" opacity="0.28">
        <path d="M4 11 V4 H11 M109 4 H116 V11 M4 169 V176 H11 M109 176 H116 V169" />
      </g>
    </svg>
  );
};

interface CourtStudyMeta {
  title: string;
  place: string;
  accent: string;
  secondary: string;
  paperTint: string;
}

const TI_COURT_META: Record<string, CourtStudyMeta> = {
  'Spades-12': {
    title: 'CÉLINE DESMARAIS',
    place: 'GANANOQUE SPAN',
    accent: '#1D3347',
    secondary: '#3D6B62',
    paperTint: 'rgba(61,107,98,0.08)',
  },
  'Spades-13': {
    title: 'CAPT. HENRI LAVOIE',
    place: 'CATARAQUI PILOT',
    accent: '#1D3347',
    secondary: '#B88D48',
    paperTint: 'rgba(29,51,71,0.08)',
  },
  'Hearts-11': {
    title: 'MATHIEU GAGNON',
    place: 'HOWE ISLAND MARSH',
    accent: '#9E3C2A',
    secondary: '#3D6B62',
    paperTint: 'rgba(183,141,124,0.12)',
  },
  'Hearts-12': {
    title: 'MIREILLE TREMBLAY',
    place: 'GRINDSTONE ROOKERY',
    accent: '#9E3C2A',
    secondary: '#1D3347',
    paperTint: 'rgba(183,141,124,0.14)',
  },
  'Hearts-13': {
    title: 'LAURENT BOUCHARD',
    place: 'ALEXANDRIA BAY',
    accent: '#9E3C2A',
    secondary: '#3D6B62',
    paperTint: 'rgba(169,68,50,0.09)',
  },
  'Clubs-11': {
    title: 'OLIVIER PAQUETTE',
    place: 'CLAYTON DOCKS',
    accent: '#1D3347',
    secondary: '#B88D48',
    paperTint: 'rgba(122,70,43,0.10)',
  },
  'Clubs-12': {
    title: 'SOLANGE MOREAU',
    place: 'GRANITE TURRET',
    accent: '#1D3347',
    secondary: '#B78D7C',
    paperTint: 'rgba(61,107,98,0.09)',
  },
  'Clubs-13': {
    title: 'GASPARD ROY',
    place: 'WELLESLEY TIMBER',
    accent: '#1D3347',
    secondary: '#7A462B',
    paperTint: 'rgba(122,70,43,0.10)',
  },
  'Diamonds-11': {
    title: 'BENOÎT LEFEBVRE',
    place: 'CLAYTON SKIFFS',
    accent: '#9E3C2A',
    secondary: '#7A462B',
    paperTint: 'rgba(184,141,72,0.11)',
  },
  'Diamonds-12': {
    title: 'DELPHINE VASSEUR',
    place: 'KINGSTON FOLIO',
    accent: '#9E3C2A',
    secondary: '#1D3347',
    paperTint: 'rgba(184,141,72,0.11)',
  },
  'Diamonds-13': {
    title: 'ARMAND COUTURE',
    place: 'CAPE VINCENT',
    accent: '#9E3C2A',
    secondary: '#7A462B',
    paperTint: 'rgba(183,141,124,0.12)',
  },
};

/**
 * Heirloom copperplate hydrographic study plates for Thousand Islands Courts
 * without a generated lithograph yet — each card depicts distinct river-atlas
 * iconography over a Wolfe Island bathymetric chart with indicated dusk warmth.
 */
export const ThousandIslandsCourtStudySvg: React.FC<{
  suit: string;
  rankValue: number;
}> = ({ suit, rankValue }) => {
  const key = `${suit}-${rankValue}`;
  const meta = TI_COURT_META[key] ?? TI_COURT_META['Spades-12'];
  const uid = useId().replace(/:/g, '');
  const duskId = `ti-dusk-${uid}`;

  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-[#F4EDE0]"
      style={{
        backgroundImage: `radial-gradient(ellipse at 50% 34%, rgba(246,236,216,0.72) 0%, ${meta.paperTint} 68%, rgba(29,51,71,0.12) 100%)`,
      }}
    >
      <ThousandIslandsChartWatermark suit={suit} subtle />
      <svg
        viewBox="0 0 140 200"
        className="relative z-10 h-full w-full select-none"
        aria-hidden="true"
      >
        <defs>
          {/* Indicated painted river sunset glow — restrained mineral ochre & dusk rose */}
          <radialGradient id={duskId} cx="50%" cy="34%" r="48%">
            <stop offset="0%" stopColor="#E6B985" stopOpacity="0.42" />
            <stop offset="58%" stopColor="#C88D79" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#F4EDE0" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft indicated dusk sky wash inside arched study medallion */}
        <ellipse cx="70" cy="86" rx="52" ry="62" fill={`url(#${duskId})`} />

        {/* Engraved copperplate archival arch frame */}
        <path
          d="M16 170 V62 A54 48 0 0 1 124 62 V170 Z"
          fill="none"
          stroke={meta.accent}
          strokeWidth="1.2"
          opacity="0.72"
        />
        <path
          d="M20 166 V64 A50 44 0 0 1 120 64 V166 Z"
          fill="none"
          stroke="#B88D48"
          strokeWidth="0.75"
          strokeDasharray="2.2 1.8"
          opacity="0.75"
        />

        {/* Waterline horizon & stippled freshwater ripples */}
        <g stroke="#1D3347" strokeLinecap="round" opacity="0.58">
          <line x1="22" y1="138" x2="118" y2="138" strokeWidth="0.9" />
          <path d="M28 144 H54 M66 144 H108 M34 149 H76 M86 149 H112 M44 154 H96" strokeWidth="0.65" opacity="0.65" />
          <path d="M30 158 H62 M74 158 H104" strokeWidth="0.55" opacity="0.45" />
        </g>

        {/* Card-specific St. Lawrence river-atlas motif */}
        {key === 'Spades-12' && (
          /* Céline Desmarais — Oxidized verdigris parabolic suspension span & brass drafting calipers */
          <g>
            {/* Suspension towers */}
            <path d="M36 138 V58 M41 138 V58 M36 68 H41 M36 88 H41 M36 108 H41" stroke="#3D6B62" strokeWidth="1.8" />
            <path d="M99 138 V58 M104 138 V58 M99 68 H104 M99 88 H104 M99 108 H104" stroke="#3D6B62" strokeWidth="1.8" />
            {/* Parabolic main cable & truss deck */}
            <path d="M20 96 Q38 62 38.5 60 Q70 112 101.5 60 Q102 62 120 96" fill="none" stroke="#1D3347" strokeWidth="1.8" />
            <line x1="20" y1="114" x2="120" y2="114" stroke="#1D3347" strokeWidth="2.1" />
            <line x1="20" y1="118" x2="120" y2="118" stroke="#3D6B62" strokeWidth="1.1" />
            {/* Vertical suspender cables */}
            <path d="M48 80 V114 M56 91 V114 M64 98 V114 M70 100 V114 M76 98 V114 M84 91 V114 M92 80 V114" stroke="#3D6B62" strokeWidth="0.75" />
            {/* Crossed antique brass drafting calipers hovering in upper arch */}
            <g transform="translate(70, 56)" stroke="#B88D48" strokeWidth="1.5" fill="none" strokeLinecap="round">
              <circle cx="0" cy="-14" r="3.5" fill="#F4EDE0" stroke="#1D3347" strokeWidth="1.2" />
              <path d="M-2 -11 C-14 0 -16 14 -6 22 M2 -11 C14 0 16 14 6 22" stroke="#9C712B" strokeWidth="1.7" />
              <path d="M-11 6 H11" stroke="#1D3347" strokeWidth="0.9" strokeDasharray="1.5 1.5" />
            </g>
          </g>
        )}

        {key === 'Spades-13' && (
          /* Capt. Henri Lavoie — Spoked mahogany pilot wheel, brass binoculars & lock gate */
          <g>
            {/* Spoked helm centered */}
            <g transform="translate(70, 92)">
              <circle r="31" fill="none" stroke="#7A462B" strokeWidth="4.2" />
              <circle r="27" fill="none" stroke="#1D3347" strokeWidth="0.9" />
              <circle r="10" fill="#B88D48" stroke="#1D3347" strokeWidth="1.2" />
              <circle r="4" fill="#1D3347" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <g key={deg} transform={`rotate(${deg})`}>
                  <line x1="0" y1="-10" x2="0" y2="-39" stroke="#7A462B" strokeWidth="2.4" strokeLinecap="round" />
                  <circle cx="0" cy="-40" r="2.2" fill="#B88D48" stroke="#1D3347" strokeWidth="0.8" />
                </g>
              ))}
            </g>
            {/* Distant Seaway freighter & beacon marginalia */}
            <path d="M26 138 L31 132 H62 L64 138 Z M54 132 V126 H60 V132" fill="#1D3347" opacity="0.72" />
            <path d="M104 138 L106 122 H110 L112 138 Z M105 122 H111 L108 117 Z" fill="#A94432" stroke="#1D3347" strokeWidth="0.7" />
          </g>
        )}

        {key === 'Hearts-11' && (
          /* Mathieu Gagnon — Marsh punt, cattails, wild rice & soaring osprey */
          <g>
            {/* Soaring osprey silhouette in dusk sky */}
            <path d="M40 58 Q56 46 70 57 Q84 46 100 58 Q85 55 70 62 Q55 55 40 58 Z" fill="#1D3347" opacity="0.84" />
            {/* Cattail reeds left & right */}
            <g stroke="#3D6B62" strokeWidth="1.2" fill="none">
              <path d="M34 138 Q32 104 28 74 M42 138 Q44 110 47 84 M106 138 Q108 106 112 78 M98 138 Q95 112 91 88" />
              <path d="M36 138 Q24 114 22 92 M102 138 Q114 116 117 94" strokeWidth="0.9" />
            </g>
            <rect x="26.5" y="79" width="3.8" height="14" rx="1.9" fill="#7A462B" stroke="#1D3347" strokeWidth="0.6" />
            <rect x="109.5" y="83" width="3.6" height="13" rx="1.8" fill="#7A462B" stroke="#1D3347" strokeWidth="0.6" />
            {/* Flat-bottomed marsh punt & resting painted turtle on pink granite */}
            <path d="M38 138 Q56 126 78 128 Q94 129 102 138 Z" fill="#B78D7C" stroke="#4F1B12" strokeWidth="1" />
            <path d="M48 124 L94 124 L88 132 H54 Z" fill="#7A462B" stroke="#1D3347" strokeWidth="1.1" />
            <line x1="60" y1="124" x2="86" y2="92" stroke="#A94432" strokeWidth="1.5" strokeLinecap="round" />
            {/* Painted turtle shell study in upper medallion */}
            <ellipse cx="70" cy="96" rx="15" ry="10" fill="#3D6B62" stroke="#1D3347" strokeWidth="1.2" />
            <path d="M60 96 H80 M70 86 V106 M63 90 L77 102 M77 90 L63 102" stroke="#A94432" strokeWidth="0.8" />
          </g>
        )}

        {key === 'Hearts-12' && (
          /* Mireille Tremblay — Sovereign Crowned Great Blue Heron in dignified profile */
          <g>
            {/* Pink-granite shoal & driftwood */}
            <path d="M26 138 Q48 122 72 126 Q98 122 114 138 Z" fill="#B78D7C" stroke="#4F1B12" strokeWidth="1" />
            {/* Great Blue Heron wading majestically */}
            <g stroke="#1D3347" strokeWidth="1.2" strokeLinejoin="round">
              {/* Slender legs */}
              <path d="M68 106 L64 134 M74 106 L79 133" fill="none" strokeWidth="1.5" />
              {/* Slate-blue folded wing & plumed body */}
              <path
                d="M52 94 C54 78 72 74 88 86 C98 94 101 106 88 112 C74 116 56 108 52 94 Z"
                fill="#35586F"
              />
              <path
                d="M60 94 C66 86 78 86 90 96 C82 103 68 104 60 94 Z"
                fill="#B8C7D1"
                strokeWidth="0.8"
              />
              {/* Graceful S-curved neck */}
              <path
                d="M56 90 C48 76 54 62 66 54 C71 50 74 47 72 43"
                fill="none"
                stroke="#1D3347"
                strokeWidth="5.2"
                strokeLinecap="round"
              />
              <path
                d="M56 90 C48 76 54 62 66 54 C71 50 74 47 72 43"
                fill="none"
                stroke="#E8E1D3"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              {/* Head, dark crest plume & ochre-terracotta bill */}
              <ellipse cx="70" cy="43" rx="6.5" ry="4.4" fill="#F4EDE0" />
              <path d="M64 41 Q53 38 45 45" fill="none" stroke="#1D3347" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M76 42 L95 45 L76 46 Z" fill="#B88D48" stroke="#4F1B12" strokeWidth="0.9" />
              <circle cx="71.5" cy="42.5" r="1.2" fill="#1D3347" />
              {/* Subtle antique-brass crown halo above heron */}
              <path d="M62 34 L66 28 L70 33 L74 28 L78 34 Z" fill="#C49A4A" stroke="#4F1B12" strokeWidth="0.85" />
            </g>
            {/* Wild rice stalks */}
            <path d="M32 138 Q34 106 38 82 M108 138 Q106 108 102 86" fill="none" stroke="#3D6B62" strokeWidth="1" />
          </g>
        )}

        {key === 'Hearts-13' && (
          /* Laurent Bouchard — Spreading Heron Wings & Freshwater Muskellunge */
          <g>
            {/* Spread Great Blue Heron wings forming sovereign crest */}
            <path
              d="M70 64 C56 46 34 46 24 62 C36 68 48 74 62 78 L70 72 L78 78 C92 74 104 68 116 62 C106 46 84 46 70 64 Z"
              fill="#35586F"
              stroke="#1D3347"
              strokeWidth="1.2"
            />
            <path d="M34 62 L62 72 M42 56 L64 68 M106 62 L78 72 M98 56 L76 68" stroke="#E8E1D3" strokeWidth="0.8" opacity="0.7" />
            {/* Arching St. Lawrence Muskellunge above channel water */}
            <path
              d="M36 122 C48 98 84 96 104 114 C98 119 94 121 90 121 C76 113 54 114 40 128 L30 132 L34 124 Z"
              fill="#3D6B62"
              stroke="#1D3347"
              strokeWidth="1.3"
            />
            {/* Muskie vertical tiger bars */}
            <path d="M54 108 L52 117 M62 105 L60 115 M70 105 L69 115 M78 106 L77 116 M86 109 L85 117" stroke="#1D3347" strokeWidth="1.1" opacity="0.7" />
            <circle cx="94" cy="113" r="1.4" fill="#F4EDE0" />
            {/* Terracotta heart crest */}
            <circle cx="70" cy="84" r="6" fill="#A94432" stroke="#4F1B12" strokeWidth="1" />
            <circle cx="70" cy="84" r="2.2" fill="#E6C27A" />
          </g>
        )}

        {key === 'Clubs-11' && (
          /* Olivier Paquette — Brass Dock Lantern & Arched Island Footbridge */
          <g>
            {/* Eastern white pine bough arching from top-left */}
            <path d="M18 52 Q48 44 74 52" fill="none" stroke="#1D3347" strokeWidth="1.8" />
            <path d="M28 50 L22 42 M38 48 L34 39 M48 47 L46 38 M58 48 L60 40" stroke="#3D6B62" strokeWidth="1.2" />
            {/* Suspended antique brass kerosene dock lantern */}
            <line x1="70" y1="36" x2="70" y2="54" stroke="#1D3347" strokeWidth="1.3" />
            <path d="M60 56 H80 L76 62 H64 Z" fill="#B88D48" stroke="#1D3347" strokeWidth="1" />
            <rect x="61" y="62" width="18" height="26" rx="2" fill="#F9DF9F" stroke="#1D3347" strokeWidth="1.2" />
            {/* Warm lantern flame */}
            <path d="M70 68 Q75 76 70 83 Q65 76 70 68 Z" fill="#C96432" />
            <path d="M70 72 Q72.5 76 70 81 Q67.5 76 70 72 Z" fill="#FFF4D0" />
            <rect x="59" y="88" width="22" height="5" rx="1.2" fill="#B88D48" stroke="#1D3347" strokeWidth="1" />
            {/* Arched cedar footbridge between two pink-granite islets */}
            <path d="M22 138 Q42 124 52 138 Z M88 138 Q98 124 118 138 Z" fill="#B78D7C" stroke="#1D3347" strokeWidth="1" />
            <path d="M40 132 Q70 112 100 132" fill="none" stroke="#7A462B" strokeWidth="2.6" />
            <path d="M40 126 Q70 106 100 126" fill="none" stroke="#7A462B" strokeWidth="1.1" />
            <path d="M52 125 V120 M61 120 V115 M70 118 V113 M79 120 V115 M88 125 V120" stroke="#1D3347" strokeWidth="0.9" />
          </g>
        )}

        {key === 'Clubs-12' && (
          /* Solange Moreau — Stone Island Turret & Windswept Eastern White Pine */
          <g>
            {/* Pink-granite cliff island */}
            <path d="M24 138 L32 118 L58 114 L92 118 L114 138 Z" fill="#B78D7C" stroke="#1D3347" strokeWidth="1.1" />
            {/* Conical stone island turret */}
            <rect x="54" y="76" width="32" height="42" fill="#DDD2BF" stroke="#1D3347" strokeWidth="1.2" />
            <path d="M50 76 L70 46 L90 76 Z" fill="#3D6B62" stroke="#1D3347" strokeWidth="1.2" />
            {/* Turret finial & glowing window */}
            <line x1="70" y1="46" x2="70" y2="36" stroke="#B88D48" strokeWidth="1.4" />
            <rect x="65" y="88" width="10" height="15" rx="5" fill="#F2C879" stroke="#1D3347" strokeWidth="1.1" />
            <path d="M56 84 H84 M56 98 H84 M56 108 H84" stroke="#7A6B58" strokeWidth="0.55" opacity="0.6" />
            {/* Windswept eastern white pine leaning over granite */}
            <path d="M42 120 Q36 92 44 68" fill="none" stroke="#7A462B" strokeWidth="2.4" strokeLinecap="round" />
            <path
              d="M28 84 Q42 74 52 80 M24 72 Q40 62 50 68 M32 60 Q44 54 52 60"
              fill="none"
              stroke="#24473E"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </g>
        )}

        {key === 'Clubs-13' && (
          /* Gaspard Roy — Victorian Cedar Boathouse Gable & Timber-Wright Mallet */
          <g>
            {/* Timber cribbed dock pilings */}
            <path d="M32 138 V124 M46 138 V124 M94 138 V124 M108 138 V124" stroke="#7A462B" strokeWidth="2.6" />
            <rect x="28" y="122" width="84" height="5" fill="#7A462B" stroke="#1D3347" strokeWidth="1" />
            {/* Peaked cedar boathouse gable */}
            <path d="M34 122 V82 L70 52 L106 82 V122 Z" fill="#8A5536" stroke="#1D3347" strokeWidth="1.3" />
            <path d="M28 84 L70 48 L112 84" fill="none" stroke="#3D6B62" strokeWidth="3.2" strokeLinecap="round" />
            {/* Arched boat slip opening showing dark channel water */}
            <path d="M54 122 V98 A16 14 0 0 1 86 98 V122 Z" fill="#1D3347" stroke="#B88D48" strokeWidth="1.2" />
            {/* Upper gable attic window */}
            <circle cx="70" cy="69" r="5.5" fill="#F2C879" stroke="#1D3347" strokeWidth="1" />
            {/* Crossed timber-wright mallet & square */}
            <path d="M58 108 L82 108" stroke="#B88D48" strokeWidth="1.2" strokeDasharray="2 2" />
          </g>
        )}

        {key === 'Diamonds-11' && (
          /* Benoît Lefebvre — Double-ended St. Lawrence Skiff & Crossed Guide Paddles */
          <g>
            {/* Crossed hand-carved cedar guide paddles */}
            <g stroke="#7A462B" strokeWidth="1.3">
              <line x1="36" y1="54" x2="104" y2="112" strokeWidth="2.2" strokeLinecap="round" />
              <ellipse cx="42" cy="59" rx="11" ry="4.2" transform="rotate(40 42 59)" fill="#A66B43" />
              <line x1="104" y1="54" x2="36" y2="112" strokeWidth="2.2" strokeLinecap="round" />
              <ellipse cx="98" cy="59" rx="11" ry="4.2" transform="rotate(-40 98 59)" fill="#A66B43" />
            </g>
            {/* Double-ended varnished St. Lawrence Skiff profile */}
            <path
              d="M24 122 Q46 135 70 135 Q94 135 116 122 Q94 128 70 128 Q46 128 24 122 Z"
              fill="#8B4828"
              stroke="#1D3347"
              strokeWidth="1.3"
            />
            <path d="M36 126 Q70 123 104 126" fill="none" stroke="#E2B974" strokeWidth="1.1" />
            {/* Brass compass diamond badge */}
            <polygon points="70,74 78,84 70,94 62,84" fill="#A94432" stroke="#1D3347" strokeWidth="1.1" />
            <circle cx="70" cy="84" r="2.2" fill="#E6C27A" />
          </g>
        )}

        {key === 'Diamonds-12' && (
          /* Delphine Vasseur — Antique Brass Dividers & Hydrographic Compass Rose */
          <g>
            {/* Ornate Fleur-de-lis Compass Rose */}
            <g transform="translate(70, 96)">
              <circle r="32" fill="none" stroke="#1D3347" strokeWidth="1.1" />
              <circle r="27" fill="none" stroke="#B88D48" strokeWidth="0.9" strokeDasharray="2 2" />
              <path d="M0 -34 L6 -6 L34 0 L6 6 L0 34 L-6 6 L-34 0 L-6 -6 Z" fill="#A94432" fillOpacity="0.22" stroke="#1D3347" strokeWidth="1.1" />
              <path d="M0 -34 L6 -6 L0 0 Z M34 0 L6 6 L0 0 Z M0 34 L-6 6 L0 0 Z M-34 0 L-6 -6 L0 0 Z" fill="#1D3347" opacity="0.82" />
              <circle r="4.5" fill="#C49A4A" stroke="#1D3347" strokeWidth="1" />
            </g>
            {/* Antique brass cartographer dividers angled across chart */}
            <g transform="translate(70, 56)" stroke="#7A4E16" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="0" cy="-12" r="3.8" fill="#C49A4A" stroke="#1D3347" strokeWidth="1.1" />
              <line x1="-1.5" y1="-8.5" x2="-22" y2="38" />
              <line x1="1.5" y1="-8.5" x2="22" y2="38" />
              <path d="M-12 16 Q0 21 12 16" fill="none" stroke="#1D3347" strokeWidth="0.9" />
            </g>
          </g>
        )}

        {key === 'Diamonds-13' && (
          /* Armand Couture — Varnished Mahogany Runabout, Braided Hawser & Red Nun Buoy */
          <g>
            {/* Red terracotta nun buoy & brass cleat */}
            <g transform="translate(98, 92)">
              <path d="M-7 18 L-5 -4 L0 -14 L5 -4 L7 18 Z" fill="#A94432" stroke="#1D3347" strokeWidth="1.1" />
              <line x1="-6" y1="6" x2="6" y2="6" stroke="#F4EDE0" strokeWidth="1.2" />
            </g>
            {/* Varnished mahogany runabout bow slicing freshwater wakes */}
            <path
              d="M24 126 L56 106 L108 118 L94 134 L36 134 Z"
              fill="#7A462B"
              stroke="#1D3347"
              strokeWidth="1.3"
            />
            <path d="M56 106 L88 116 L68 122 L38 118 Z" fill="#B56E42" stroke="#1D3347" strokeWidth="0.9" />
            {/* Windshield & brass pennant */}
            <path d="M62 108 L70 100 L82 104 L76 112 Z" fill="#DDE8EC" stroke="#1D3347" strokeWidth="0.9" />
            <line x1="28" y1="124" x2="28" y2="108" stroke="#B88D48" strokeWidth="1.2" />
            <polygon points="28,108 40,112 28,116" fill="#A94432" />
            {/* Braided ferry hawser coil in upper arch */}
            <g transform="translate(56, 68)" fill="none" stroke="#B88D48" strokeWidth="1.8">
              <ellipse rx="18" ry="12" />
              <ellipse rx="13" ry="8.5" stroke="#7A462B" strokeWidth="1.4" />
              <ellipse rx="8" ry="5" stroke="#1D3347" strokeWidth="1" />
            </g>
          </g>
        )}

        {/* Engraved character nameplate inside lower copperplate cartouche */}
        <g transform="translate(70, 181)" textAnchor="middle">
          <line x1="-44" y1="-9" x2="44" y2="-9" stroke={meta.accent} strokeWidth="0.65" opacity="0.55" />
          <text
            y="-1"
            fill={meta.accent}
            fontSize="7.4"
            fontWeight="700"
            letterSpacing="1.2"
            fontFamily="Georgia, 'Times New Roman', serif"
          >
            {meta.title}
          </text>
          <text
            y="8.2"
            fill={meta.secondary}
            fontSize="5.4"
            fontWeight="600"
            letterSpacing="1.5"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          >
            {meta.place}
          </text>
        </g>
      </svg>
    </div>
  );
};

/**
 * Heirloom copperplate hydrographic study plates for the two Mille-Îles Jokers:
 * - Grand: Le Passeur du Pont de Glace (winter ice-bridge punt-sled across Wolfe Island channel)
 * - Harlequin: La Loutre des Mille-Îles (northern river otter beside pink-granite shoal & nun buoy)
 */
export const ThousandIslandsJokerStudySvg: React.FC<{ variant: 'grand' | 'harlequin' }> = ({
  variant,
}) => {
  const isGrand = variant === 'grand';
  const uid = useId().replace(/:/g, '');
  const glowId = `ti-jglow-${uid}`;

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F4EDE0]">
      <ThousandIslandsChartWatermark suit={isGrand ? 'Spades' : 'Hearts'} isAce />
      <svg viewBox="0 0 140 190" className="relative z-10 h-full w-full select-none" aria-hidden="true">
        <defs>
          <radialGradient id={glowId} cx="50%" cy="38%" r="46%">
            <stop offset="0%" stopColor={isGrand ? '#E2AE7B' : '#B7D4CC'} stopOpacity="0.46" />
            <stop offset="100%" stopColor="#F4EDE0" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="70" cy="86" r="56" fill={`url(#${glowId})`} />
        <rect x="8" y="8" width="124" height="174" rx="5" fill="none" stroke="#1D3347" strokeWidth="1.1" opacity="0.65" />
        <rect x="12" y="12" width="116" height="166" rx="3" fill="none" stroke="#B88D48" strokeWidth="0.7" strokeDasharray="2 2" opacity="0.75" />

        {isGrand ? (
          /* Le Passeur du Pont de Glace — Ice-Bridge Punt-Sled across Wolfe Island winter channel */
          <g>
            {/* Indicated winter dusk sun & compass rays */}
            <circle cx="70" cy="54" r="14" fill="#D59A6F" opacity="0.45" stroke="#A94432" strokeWidth="0.9" />
            <path d="M70 30 V36 M70 72 V78 M46 54 H52 M88 54 H94 M53 37 L57 41 M83 67 L87 71 M87 37 L83 41 M57 67 L53 71" stroke="#B88D48" strokeWidth="0.85" />
            {/* Cracked St. Lawrence winter ice field */}
            <path d="M16 132 H124 M26 142 L54 134 L78 144 L112 136 M36 154 L72 148 L104 156" fill="none" stroke="#1D3347" strokeWidth="0.85" opacity="0.65" />
            {/* Cedar punt fitted with iron ice-bridge sled runners */}
            <path d="M30 120 L110 120 L98 130 H42 Z" fill="#7A462B" stroke="#1D3347" strokeWidth="1.3" />
            <path d="M26 134 H114 M42 130 V134 M98 130 V134" stroke="#1D3347" strokeWidth="2.1" strokeLinecap="round" />
            {/* Standing ice-bridge runner with pike pole & brass mail lantern */}
            <path d="M62 120 L65 92 L75 92 L78 120 Z" fill="#1D3347" />
            <circle cx="70" cy="84" r="5.5" fill="#F4EDE0" stroke="#1D3347" strokeWidth="1.2" />
            <path d="M64 81 Q70 74 76 81 Z" fill="#A94432" stroke="#1D3347" strokeWidth="0.9" />
            <line x1="56" y1="132" x2="86" y2="74" stroke="#7A462B" strokeWidth="1.7" strokeLinecap="round" />
            <rect x="82" y="96" width="8" height="11" rx="1.5" fill="#F4CE7C" stroke="#1D3347" strokeWidth="0.9" />
          </g>
        ) : (
          /* La Loutre des Mille-Îles — Northern River Otter, Pink Granite & Red Nun Buoy */
          <g>
            {/* Red terracotta nun buoy */}
            <path d="M98 118 L101 94 L106 84 L111 94 L114 118 Z" fill="#A94432" stroke="#1D3347" strokeWidth="1.1" />
            <line x1="99" y1="104" x2="113" y2="104" stroke="#F4EDE0" strokeWidth="1.3" />
            {/* Pink-granite shoal */}
            <path d="M18 138 Q38 116 62 126 Q74 132 82 138 Z" fill="#B78D7C" stroke="#1D3347" strokeWidth="1.1" />
            {/* Arching playful northern river otter */}
            <path
              d="M34 124 C42 96 64 84 82 94 C92 100 96 112 90 120 C84 114 78 106 68 104 C56 102 48 112 44 126 Z"
              fill="#4E3528"
              stroke="#1D3347"
              strokeWidth="1.3"
            />
            <circle cx="84" cy="96" r="6.2" fill="#5D4031" stroke="#1D3347" strokeWidth="1.1" />
            <circle cx="86" cy="94.5" r="1.2" fill="#F4EDE0" />
            {/* Brass dividers held playfully near otter */}
            <path d="M62 62 L50 86 M62 62 L74 86" stroke="#B88D48" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="62" cy="60" r="2.6" fill="#C49A4A" stroke="#1D3347" strokeWidth="0.9" />
            {/* Freshwater ripples */}
            <path d="M22 142 H118 M32 149 H108 M44 156 H96" stroke="#1D3347" strokeWidth="0.85" opacity="0.6" />
          </g>
        )}

        <text
          x="70"
          y="170"
          textAnchor="middle"
          fill="#1D3347"
          fontSize="6.5"
          fontWeight="700"
          letterSpacing="1.3"
          fontFamily="Georgia, 'Times New Roman', serif"
        >
          {isGrand ? 'PONT DE GLACE · ÎLE WOLFE' : 'LA LOUTRE · LES MILLE-ÎLES'}
        </text>
      </svg>
    </div>
  );
};
