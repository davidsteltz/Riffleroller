import React, { useId } from 'react';

/**
 * Bespoke natural-dye Andean & Chapaco textile French suit glyphs for Tarija · Standard 52.
 * - Spades & Clubs: Deep indigo-charcoal (#1D2F53) & cactus-moss obsidian (#243E32) with saffron stitch accents.
 * - Hearts & Diamonds: Cochineal crimson (#A62639) & saffron-terracotta (#B84A2E) for crisp red-vs-black playability.
 */
export const TarijaSuitGlyph: React.FC<{ suit: string; className?: string }> = ({
  suit,
  className = 'h-5 w-5',
}) => {
  const uid = useId().replace(/:/g, '');

  if (suit === 'Hearts') {
    const gradId = `tar-h-${uid}`;
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <defs>
          <radialGradient id={gradId} cx="35%" cy="28%" r="74%">
            <stop offset="0%" stopColor="#CC3B4E" />
            <stop offset="56%" stopColor="#A62639" />
            <stop offset="100%" stopColor="#6B1624" />
          </radialGradient>
        </defs>
        <path
          d="M20 35.2 C20 35.2 6.2 26 6.2 15.5 C6.2 10.5 9.9 7.1 14.6 7.1 C17.4 7.1 19.3 8.6 20 10.7 C20.7 8.6 22.6 7.1 25.4 7.1 C30.1 7.1 33.8 10.5 33.8 15.5 C33.8 26 20 35.2 20 35.2 Z"
          fill={`url(#${gradId})`}
          stroke="#491019"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        {/* Woven aguayo weft stitch across heart */}
        <path
          d="M9.6 15.6 L13 13.6 L16.5 15.6 L20 13.6 L23.5 15.6 L27 13.6 L30.4 15.6"
          fill="none"
          stroke="#EDD08C"
          strokeWidth="0.95"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.72"
        />
        <polygon points="20,17.2 23.2,20.4 20,23.6 16.8,20.4" fill="#D49424" stroke="#491019" strokeWidth="0.6" />
        <circle cx="20" cy="20.4" r="1.15" fill="#F5EFE1" />
      </svg>
    );
  }

  if (suit === 'Diamonds') {
    const gradL = `tar-dl-${uid}`;
    const gradR = `tar-dr-${uid}`;
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={gradL} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D6623E" />
            <stop offset="58%" stopColor="#B84A2E" />
            <stop offset="100%" stopColor="#8F2233" />
          </linearGradient>
          <linearGradient id={gradR} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A62639" />
            <stop offset="100%" stopColor="#651621" />
          </linearGradient>
        </defs>
        <path
          d="M20 3.8 L35.2 20 L20 36.2 L4.8 20 Z"
          fill={`url(#${gradL})`}
          stroke="#4F1419"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <path d="M20 3.8 L35.2 20 L20 36.2 Z" fill={`url(#${gradR})`} opacity="0.52" />
        {/* Stepped toqapu diamond inlay */}
        <path
          d="M20 10.6 L23.5 14.1 L27 14.1 L27 17.6 L30.5 20 L27 22.4 L27 25.9 L23.5 25.9 L20 29.4 L16.5 25.9 L13 25.9 L13 22.4 L9.5 20 L13 17.6 L13 14.1 L16.5 14.1 Z"
          fill="none"
          stroke="#EDD08C"
          strokeWidth="0.95"
          opacity="0.86"
        />
        <polygon points="20,16 24,20 20,24 16,20" fill="#D49424" stroke="#4F1419" strokeWidth="0.55" />
        <circle cx="20" cy="20" r="1.2" fill="#F5EFE1" />
      </svg>
    );
  }

  if (suit === 'Clubs') {
    const gradId = `tar-c-${uid}`;
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <defs>
          <radialGradient id={gradId} cx="35%" cy="28%" r="76%">
            <stop offset="0%" stopColor="#3B7253" />
            <stop offset="56%" stopColor="#244B37" />
            <stop offset="100%" stopColor="#142322" />
          </radialGradient>
        </defs>
        <path
          d="M20 5.8 C15.6 5.8 12.6 9.2 13.4 13.6 C13.6 14.7 14.1 15.7 14.8 16.5 C10.6 15.1 6 18 6 22.5 C6 26.8 9.8 29.5 13.8 28.4 C15.8 27.8 17.4 26.5 18.2 24.7 C18.1 29.4 16.4 33 13.2 35.1 H26.8 C23.6 33 21.9 29.4 21.8 24.7 C22.6 26.5 24.2 27.8 26.2 28.4 C30.2 29.5 34 26.8 34 22.5 C34 18 29.4 15.1 25.2 16.5 C25.9 15.7 26.4 14.7 26.6 13.6 C27.4 9.2 24.4 5.8 20 5.8 Z"
          fill={`url(#${gradId})`}
          stroke="#131E1A"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        {/* Woodblock leaf-vein & yarn-stitch highlights */}
        <path d="M16.6 10.6 C15.5 11.4 15 12.9 15.4 14.2" fill="none" stroke="#C5DEC9" strokeWidth="0.95" strokeLinecap="round" opacity="0.56" />
        <path d="M9.6 19.3 C8.3 20.2 8 21.8 8.4 23.1" fill="none" stroke="#C5DEC9" strokeWidth="0.9" strokeLinecap="round" opacity="0.5" />
        <polygon points="20,16.8 23,19.8 20,22.8 17,19.8" fill="#D49424" stroke="#131E1A" strokeWidth="0.65" />
      </svg>
    );
  }

  // Spades — Deep Andean indigo-charcoal with stepped peak ridge & saffron loom center
  const gradL = `tar-sl-${uid}`;
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradL} x1="0%" y1="0%" x2="100%" y2="85%">
          <stop offset="0%" stopColor="#324B78" />
          <stop offset="56%" stopColor="#1D2F53" />
          <stop offset="100%" stopColor="#111824" />
        </linearGradient>
      </defs>
      <path
        d="M20 4.4 C20 4.4 7 15.5 7 22.8 C7 27.4 10.6 30.2 14.3 30.2 C16.4 30.2 18.1 29 18.8 27.2 C18.7 30.8 16.8 33.4 13.5 35.6 H26.5 C23.2 33.4 21.3 30.8 21.2 27.2 C21.9 29 23.6 30.2 25.7 30.2 C29.4 30.2 33 27.4 33 22.8 C33 15.5 20 4.4 20 4.4 Z"
        fill={`url(#${gradL})`}
        stroke="#0F141E"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      {/* Faint Illimani three-peak woodcut silhouette etched inside spade */}
      <path
        d="M11.6 24.4 L15.5 18.6 L17.6 20.6 L20 15.4 L22.5 20.4 L24.8 18.8 L28.4 24.4"
        fill="none"
        stroke="#D49424"
        strokeWidth="0.95"
        strokeLinejoin="round"
        opacity="0.72"
      />
      <circle cx="20" cy="23.4" r="1.45" fill="#F5EFE1" opacity="0.88" />
    </svg>
  );
};

/**
 * Woven wool warp-and-weft tooth + delicate aguayo geometric loom border banding
 * layered behind Tarija · Standard 52 non-court & court plates.
 */
export const TarijaLoomWatermark: React.FC<{ suit: string; isAce?: boolean }> = ({
  suit,
  isAce = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const isRed = suit === 'Hearts' || suit === 'Diamonds';
  const primary = isRed ? '#A62639' : '#1D2F53';
  const secondary = isRed ? '#D49424' : '#2F5E43';
  const weaveId = `tar-weave-${uid}`;

  return (
    <svg
      viewBox="0 0 120 180"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <pattern id={weaveId} width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 1.5 H6 M0 4.5 H6" stroke="#1E1B18" strokeWidth="0.32" opacity="0.065" />
          <path d="M1.5 0 V6 M4.5 0 V6" stroke="#8C6D3B" strokeWidth="0.28" opacity="0.06" />
        </pattern>
      </defs>

      {/* Subtle alpaca-wool warp-and-weft grain */}
      <rect x="0" y="0" width="120" height="180" fill={`url(#${weaveId})`} />

      {/* Delicate top & bottom aguayo geometric loom trim bands */}
      <g opacity={isAce ? 0.24 : 0.34}>
        <line x1="6" y1="7" x2="114" y2="7" stroke={primary} strokeWidth="0.8" />
        <line x1="6" y1="11.5" x2="114" y2="11.5" stroke={secondary} strokeWidth="0.65" />
        <path
          d="M10 9.25 L14 7.4 L18 11.1 L22 7.4 L26 11.1 L30 7.4 L34 11.1 L38 7.4 L42 11.1 L46 7.4 L50 11.1 L54 7.4 L58 11.1 L62 7.4 L66 11.1 L70 7.4 L74 11.1 L78 7.4 L82 11.1 L86 7.4 L90 11.1 L94 7.4 L98 11.1 L102 7.4 L106 11.1 L110 9.25"
          fill="none"
          stroke={primary}
          strokeWidth="0.55"
        />

        <line x1="6" y1="168.5" x2="114" y2="168.5" stroke={secondary} strokeWidth="0.65" />
        <line x1="6" y1="173" x2="114" y2="173" stroke={primary} strokeWidth="0.8" />
        <path
          d="M10 170.75 L14 168.9 L18 172.6 L22 168.9 L26 172.6 L30 168.9 L34 172.6 L38 168.9 L42 172.6 L46 168.9 L50 172.6 L54 168.9 L58 172.6 L62 168.9 L66 172.6 L70 168.9 L74 172.6 L78 168.9 L82 172.6 L86 168.9 L90 172.6 L94 168.9 L98 172.6 L102 168.9 L106 172.6 L110 170.75"
          fill="none"
          stroke={primary}
          strokeWidth="0.55"
        />
      </g>

      {/* Subtle stepped Chakana loom watermark in dead center */}
      {!isAce && (
        <g transform="translate(60 90)" fill="none" stroke={primary} opacity="0.095">
          <polygon
            points="0,-28 8,-28 8,-20 18,-20 18,-10 26,-10 26,10 18,10 18,20 8,20 8,28 -8,28 -8,20 -18,20 -18,10 -26,10 -26,-10 -18,-10 -18,-20 -8,-20 -8,-28"
            strokeWidth="0.9"
          />
          <polygon points="0,-16 16,0 0,16 -16,0" stroke={secondary} strokeWidth="0.7" />
          <circle cx="0" cy="0" r="4" strokeWidth="0.7" />
        </g>
      )}

      {/* Fine double-hairline inner loom corners */}
      <g fill="none" stroke={primary} strokeWidth="0.65" opacity="0.28">
        <path d="M4 18 V4 H16 M104 4 H116 V18 M4 162 V176 H16 M104 176 H116 V162" />
      </g>
    </svg>
  );
};

/**
 * Shared woven loom framing shell for Tarija Ace, Court, and Joker plates.
 */
const TarijaPlateFrame: React.FC<{
  primary: string;
  accent: string;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ primary, accent, title, subtitle, children }) => {
  const uid = useId().replace(/:/g, '');
  const weaveId = `tar-pf-w-${uid}`;

  return (
    <svg
      viewBox="0 0 180 246"
      className="h-full w-full select-none pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <pattern id={weaveId} width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 1.5 H6 M0 4.5 H6" stroke="#1E1B18" strokeWidth="0.35" opacity="0.08" />
          <path d="M1.5 0 V6 M4.5 0 V6" stroke="#F5EFE1" strokeWidth="0.35" opacity="0.08" />
        </pattern>
      </defs>

      {/* Raw alpaca cream paper & subtle linen grain */}
      <rect x="0" y="0" width="180" height="246" fill="#F5EFE1" />
      <rect x="0" y="0" width="180" height="246" fill={`url(#${weaveId})`} />

      {/* Top & bottom aguayo woven strips */}
      <rect x="6" y="6" width="168" height="7" fill={primary} />
      <rect x="6" y="13" width="168" height="2.4" fill="#D49424" />
      <path
        d="M10 9.5 L15 7.2 L20 11.8 L25 7.2 L30 11.8 L35 7.2 L40 11.8 L45 7.2 L50 11.8 L55 7.2 L60 11.8 L65 7.2 L70 11.8 L75 7.2 L80 11.8 L85 7.2 L90 11.8 L95 7.2 L100 11.8 L105 7.2 L110 11.8 L115 7.2 L120 11.8 L125 7.2 L130 11.8 L135 7.2 L140 11.8 L145 7.2 L150 11.8 L155 7.2 L160 11.8 L165 7.2 L170 9.5"
        fill="none"
        stroke="#F5EFE1"
        strokeWidth="0.85"
        opacity="0.85"
      />

      <rect x="6" y="230.6" width="168" height="2.4" fill="#D49424" />
      <rect x="6" y="233" width="168" height="7" fill={primary} />
      <path
        d="M10 236.5 L15 234.2 L20 238.8 L25 234.2 L30 238.8 L35 234.2 L40 238.8 L45 234.2 L50 238.8 L55 234.2 L60 238.8 L65 234.2 L70 238.8 L75 234.2 L80 238.8 L85 234.2 L90 238.8 L95 234.2 L100 238.8 L105 234.2 L110 238.8 L115 234.2 L120 238.8 L125 234.2 L130 238.8 L135 234.2 L140 238.8 L145 234.2 L150 238.8 L155 234.2 L160 238.8 L165 234.2 L170 236.5"
        fill="none"
        stroke="#F5EFE1"
        strokeWidth="0.85"
        opacity="0.85"
      />

      {/* Double-hairline inner woodblock border */}
      <rect x="6" y="6" width="168" height="234" fill="none" stroke="#1E1B18" strokeWidth="1.2" opacity="0.72" />
      <rect x="10.5" y="18.5" width="159" height="209" fill="none" stroke={accent} strokeWidth="0.85" opacity="0.6" />

      {/* Plate artwork */}
      {children}

      {/* Optional engraved woodcut cartouche banner */}
      {title && (
        <g transform="translate(90 212)">
          <rect
            x="-72"
            y="-12"
            width="144"
            height="22"
            rx="2"
            fill="#F5EFE1"
            stroke={primary}
            strokeWidth="0.95"
          />
          <text
            x="0"
            y="-1.5"
            textAnchor="middle"
            fontFamily="Georgia, serif"
            fontSize="8.3"
            fontWeight="700"
            letterSpacing="0.55"
            fill="#1E1B18"
          >
            {title}
          </text>
          {subtitle && (
            <text
              x="0"
              y="7.4"
              textAnchor="middle"
              fontFamily="ui-monospace, monospace"
              fontSize="5.6"
              letterSpacing="1.1"
              fill={primary}
            >
              {subtitle}
            </text>
          )}
        </g>
      )}
    </svg>
  );
};

/**
 * Four Monumental Aces for Tarija · Standard 52:
 * - Spades: Snow-crowned Mount Illimani + soaring Andean condor + stepped diamond loom borders
 * - Hearts: Feathered Chuncho de San Roque crest + ribboned comadres florals + curved erke arcs
 * - Clubs: Winding Tarija grapevine & lapacho blossom + carved drop-spindle & dyed wool skeins
 * - Diamonds: Radiant Andean Inti sun & Southern Cross inside cochineal-indigo aguayo diamond geometry
 */
export const TarijaAcePlateSvg: React.FC<{ suit: string }> = ({ suit }) => {
  if (suit === 'Spades') {
    return (
      <TarijaPlateFrame
        primary="#1D2F53"
        accent="#2F5E43"
        title="ILLIMANI"
        subtitle="CORDILLERA REAL · 6,438 M"
      >
        {/* Stepped Andean diamond loom frame behind mountain */}
        <polygon
          points="90,26 112,26 112,38 134,38 134,56 154,56 154,154 134,154 134,174 112,174 112,188 68,188 68,174 46,174 46,154 26,154 26,56 46,56 46,38 68,38 68,26"
          fill="#EAE0CB"
          stroke="#1D2F53"
          strokeWidth="1.25"
        />
        <polygon
          points="90,34 108,34 108,45 128,45 128,62 146,62 146,148 128,148 128,166 108,166 108,180 72,180 72,166 52,166 52,148 34,148 34,62 52,62 52,45 72,45 72,34"
          fill="#1D2F53"
          stroke="#D49424"
          strokeWidth="1.15"
        />

        {/* High-altitude twilight woodcut sky hatching */}
        <g stroke="#F5EFE1" strokeWidth="0.5" opacity="0.24">
          <line x1="40" y1="68" x2="140" y2="68" />
          <line x1="46" y1="75" x2="134" y2="75" />
          <line x1="40" y1="82" x2="140" y2="82" />
          <line x1="44" y1="89" x2="136" y2="89" />
        </g>

        {/* Soaring Andean Condor spanning the high sky */}
        <g transform="translate(90 70)">
          <path
            d="M0,4 C-10,-8 -28,-12 -46,-6 C-34,0 -22,3 -10,6 C-6,8 -3,11 0,13 C3,11 6,8 10,6 C22,3 34,0 46,-6 C28,-12 10,-8 0,4 Z"
            fill="#1E1B18"
            stroke="#F5EFE1"
            strokeWidth="0.9"
          />
          {/* White neck ruff of Vultur gryphus */}
          <path d="M-4,5 Q0,8 4,5" fill="none" stroke="#F5EFE1" strokeWidth="2.1" strokeLinecap="round" />
          {/* Wingtip primary feathers */}
          <path d="M-44,-6 L-50,-9 M-42,-3 L-49,-4 M44,-6 L50,-9 M42,-3 L49,-4" stroke="#F5EFE1" strokeWidth="1" strokeLinecap="round" />
        </g>

        {/* Iconic three snow-capped peaks of Mount Illimani */}
        <path
          d="M34,148 L58,108 L68,118 L90,84 L110,114 L124,100 L146,148 Z"
          fill="#131D33"
          stroke="#F5EFE1"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        {/* Luminous alpaca-cream snow crests & woodcut shadow ribs */}
        <path d="M58,108 L51,123 L58,119 L64,125 L68,118 Z" fill="#F5EFE1" />
        <path d="M90,84 L79,109 L86,104 L91,112 L97,104 L103,110 Z" fill="#F5EFE1" />
        <path d="M124,100 L115,118 L122,115 L127,121 L133,117 Z" fill="#F5EFE1" />
        {/* Woodcut rock hatching on lower massif */}
        <g stroke="#3A5480" strokeWidth="0.85" opacity="0.72">
          <path d="M44,146 L56,125 M58,146 L72,118 M78,146 L90,114 M102,146 L112,120 M120,146 L130,124" />
        </g>

        {/* Foreground stepped spade silhouette & stone apacheta cairn */}
        <path
          d="M90,128 C90,128 73,144 73,154 C73,160 77.5,163.5 82.4,163.5 C85.3,163.5 87.5,162 88.5,159.5 C88.3,164.2 85.8,167.8 81.2,171 H98.8 C94.2,167.8 91.7,164.2 91.5,159.5 C92.5,162 94.7,163.5 97.6,163.5 C102.5,163.5 107,160 107,154 C107,144 90,128 90,128 Z"
          fill="#D49424"
          stroke="#1E1B18"
          strokeWidth="1.2"
        />
        {/* Tiny apacheta stacked stones inside golden spade */}
        <ellipse cx="90" cy="158" rx="6.5" ry="2.2" fill="#1D2F53" />
        <ellipse cx="90" cy="154.5" rx="4.8" ry="1.9" fill="#2F5E43" />
        <ellipse cx="90" cy="151.4" rx="3.1" ry="1.5" fill="#A62639" />
      </TarijaPlateFrame>
    );
  }

  if (suit === 'Hearts') {
    return (
      <TarijaPlateFrame
        primary="#A62639"
        accent="#D49424"
        title="SAN ROQUE · CHAPACO"
        subtitle="CHUNCHOS · ERKE · COMADRES"
      >
        {/* Warm woven cochineal-and-saffron medallion backdrop */}
        <circle cx="90" cy="108" r="66" fill="#EDE1CA" stroke="#A62639" strokeWidth="1.4" />
        <circle cx="90" cy="108" r="60" fill="none" stroke="#D49424" strokeWidth="1" strokeDasharray="3 2.5" />

        {/* Sweeping curved erke horns cradling both flanks */}
        <path
          d="M36,144 C26,112 34,76 58,56"
          fill="none"
          stroke="#B84A2E"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M36,144 C26,112 34,76 58,56"
          fill="none"
          stroke="#EDD08C"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <polygon points="56,50 66,54 58,64" fill="#1E1B18" stroke="#D49424" strokeWidth="0.9" />

        <path
          d="M144,144 C154,112 146,76 122,56"
          fill="none"
          stroke="#B84A2E"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M144,144 C154,112 146,76 122,56"
          fill="none"
          stroke="#EDD08C"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <polygon points="124,50 114,54 122,64" fill="#1E1B18" stroke="#D49424" strokeWidth="0.9" />

        {/* Ceremonial feathered Chuncho de San Roque headdress crown */}
        <g transform="translate(90 78)">
          {/* Radiating natural-dyed festival feathers */}
          <path d="M0,0 L-36,-24 C-28,-32 -16,-30 -12,-14 Z" fill="#2F5E43" stroke="#1E1B18" strokeWidth="0.8" />
          <path d="M0,0 L-22,-36 C-12,-42 -4,-34 -5,-16 Z" fill="#D49424" stroke="#1E1B18" strokeWidth="0.8" />
          <path d="M0,0 L0,-42 C8,-38 8,-22 0,-12 C-8,-22 -8,-38 0,-42 Z" fill="#A62639" stroke="#1E1B18" strokeWidth="0.85" />
          <path d="M0,0 L22,-36 C12,-42 4,-34 5,-16 Z" fill="#D49424" stroke="#1E1B18" strokeWidth="0.8" />
          <path d="M0,0 L36,-24 C28,-32 16,-30 12,-14 Z" fill="#2F5E43" stroke="#1E1B18" strokeWidth="0.8" />
          {/* Woven headband & silver mirror studs */}
          <rect x="-24" y="-6" width="48" height="10" rx="2" fill="#1D2F53" stroke="#D49424" strokeWidth="1" />
          <circle cx="-14" cy="-1" r="2.3" fill="#F5EFE1" />
          <circle cx="0" cy="-1" r="2.8" fill="#D49424" />
          <circle cx="14" cy="-1" r="2.3" fill="#F5EFE1" />
        </g>

        {/* Monumental Cochineal Heart with ribboned Comadres florals */}
        <path
          d="M90,168 C90,168 46,138 46,108 C46,92 58,82 72,82 C81,82 87,87 90,94 C93,87 99,82 108,82 C122,82 134,92 134,108 C134,138 90,168 90,168 Z"
          fill="#A62639"
          stroke="#4F101A"
          strokeWidth="1.5"
        />
        {/* Inner aguayo chevron belt across heart */}
        <path
          d="M52,114 L62,106 L72,114 L82,106 L90,113 L98,106 L108,114 L118,106 L128,114"
          fill="none"
          stroke="#EDD08C"
          strokeWidth="1.6"
        />
        {/* Comadres basil leaves & Tarija rose blossom at heart center */}
        <g transform="translate(90 129)">
          <ellipse cx="-14" cy="2" rx="9" ry="4" transform="rotate(-24 -14 2)" fill="#2F5E43" stroke="#1E1B18" strokeWidth="0.7" />
          <ellipse cx="14" cy="2" rx="9" ry="4" transform="rotate(24 14 2)" fill="#2F5E43" stroke="#1E1B18" strokeWidth="0.7" />
          <circle cx="0" cy="0" r="10.5" fill="#D49424" stroke="#4F101A" strokeWidth="0.9" />
          <circle cx="0" cy="0" r="6" fill="#F5EFE1" />
          <circle cx="0" cy="0" r="2.8" fill="#A62639" />
        </g>

        {/* Fluttering festival ribbons below heart */}
        <path d="M74,160 Q64,174 52,178 M106,160 Q116,174 128,178" fill="none" stroke="#2F5E43" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M82,164 Q76,178 66,184 M98,164 Q104,178 114,184" fill="none" stroke="#D49424" strokeWidth="1.8" strokeLinecap="round" />
      </TarijaPlateFrame>
    );
  }

  if (suit === 'Clubs') {
    return (
      <TarijaPlateFrame
        primary="#2F5E43"
        accent="#B84A2E"
        title="VALLE DE TARIJA"
        subtitle="VIÑEDOS · LAPACHO · PUSHKA"
      >
        {/* Terracotta-and-moss arched vineyard frame */}
        <path
          d="M28,184 V78 C28,44 54,28 90,28 C126,28 152,44 152,78 V184 Z"
          fill="#ECE2CC"
          stroke="#2F5E43"
          strokeWidth="1.4"
        />

        {/* Winding Tarija grapevine & clusters framing the arch */}
        <path
          d="M38,176 C32,138 38,94 52,66 C64,44 76,38 90,38 C104,38 116,44 128,66 C142,94 148,138 142,176"
          fill="none"
          stroke="#2F5E43"
          strokeWidth="2.6"
        />
        {/* High-altitude Moscatel grape clusters (indigo & saffron) */}
        <g fill="#1D2F53" stroke="#131B26" strokeWidth="0.6">
          <circle cx="46" cy="96" r="4.2" /><circle cx="53" cy="98" r="4.2" /><circle cx="49" cy="104" r="4.2" />
          <circle cx="44" cy="104" r="4" /><circle cx="54" cy="105" r="4" /><circle cx="49" cy="111" r="3.8" />
          <circle cx="134" cy="96" r="4.2" /><circle cx="127" cy="98" r="4.2" /><circle cx="131" cy="104" r="4.2" />
          <circle cx="136" cy="104" r="4" /><circle cx="126" cy="105" r="4" /><circle cx="131" cy="111" r="3.8" />
        </g>

        {/* Rosy lapacho blossoms crowning the arch */}
        {[
          [60, 56],
          [90, 42],
          [120, 56],
        ].map(([cx, cy], idx) => (
          <g key={idx} transform={`translate(${cx} ${cy})`}>
            <circle cx="-5" cy="-2" r="4.5" fill="#C9596A" />
            <circle cx="5" cy="-2" r="4.5" fill="#C9596A" />
            <circle cx="-3" cy="5" r="4.5" fill="#A62639" />
            <circle cx="3" cy="5" r="4.5" fill="#A62639" />
            <circle cx="0" cy="-5" r="4.5" fill="#D97C86" />
            <circle cx="0" cy="1" r="2.8" fill="#D49424" />
          </g>
        ))}

        {/* Monumental Club trefoil woven behind the spindle */}
        <path
          d="M90,68 C78,68 70,77 72,89 C60,86 48,94 48,107 C48,119 59,127 71,124 C77,122 82,118 84,113 C84,127 79,138 69,145 H111 C101,138 96,127 96,113 C98,118 103,122 109,124 C121,127 132,119 132,107 C132,94 120,86 108,89 C110,77 102,68 90,68 Z"
          fill="#244B37"
          stroke="#131E1A"
          strokeWidth="1.4"
        />

        {/* Carved cedar drop-spindle (pushka) with natural-dyed yarn skeins */}
        <line x1="90" y1="62" x2="90" y2="174" stroke="#7A4424" strokeWidth="3.2" strokeLinecap="round" />
        {/* Wound saffron & cochineal yarn cop */}
        <ellipse cx="90" cy="105" rx="13" ry="20" fill="#D49424" stroke="#1E1B18" strokeWidth="1" />
        <path d="M78,99 Q90,94 102,99 M77,106 Q90,101 103,106 M78,113 Q90,108 102,113" fill="none" stroke="#A62639" strokeWidth="1.4" />
        {/* Carved wooden whorl disc */}
        <ellipse cx="90" cy="136" rx="18" ry="6.2" fill="#B84A2E" stroke="#1E1B18" strokeWidth="1.1" />
        <ellipse cx="90" cy="135" rx="12" ry="3.2" fill="none" stroke="#EDD08C" strokeWidth="0.9" />

        {/* Flanking dyed wool skeins & terracotta amphora */}
        <ellipse cx="52" cy="158" rx="12" ry="16" fill="#A62639" stroke="#1E1B18" strokeWidth="1" />
        <path d="M44,152 Q52,158 60,152 M43,162 Q52,168 61,162" fill="none" stroke="#EDD08C" strokeWidth="1" />
        <ellipse cx="128" cy="158" rx="12" ry="16" fill="#1D2F53" stroke="#1E1B18" strokeWidth="1" />
        <path d="M120,152 Q128,158 136,152 M119,162 Q128,168 137,162" fill="none" stroke="#EDD08C" strokeWidth="1" />
      </TarijaPlateFrame>
    );
  }

  // Diamonds — Radiant Andean Sun & Southern Cross inside Cochineal-Indigo Aguayo Diamond Geometry
  return (
    <TarijaPlateFrame
      primary="#B84A2E"
      accent="#1D2F53"
      title="INTI · CHAKANA"
      subtitle="CRUZ DEL SUR · TOQAPU"
    >
      {/* Outer deep-indigo starfield diamond */}
      <polygon
        points="90,26 154,108 90,190 26,108"
        fill="#1D2F53"
        stroke="#D49424"
        strokeWidth="1.8"
      />
      {/* Stepped aguayo cochineal diamond */}
      <polygon
        points="90,40 142,108 90,176 38,108"
        fill="#A62639"
        stroke="#F5EFE1"
        strokeWidth="1.2"
      />
      {/* Inner saffron diamond */}
      <polygon
        points="90,54 130,108 90,162 50,108"
        fill="#D49424"
        stroke="#1E1B18"
        strokeWidth="1"
      />

      {/* Radiant alternating straight & wavy Andean sun rays */}
      <g transform="translate(90 108)">
        {Array.from({ length: 12 }).map((_, i) => (
          <line
            key={i}
            x1="0"
            y1="-20"
            x2="0"
            y2={i % 2 === 0 ? '-42' : '-34'}
            stroke={i % 2 === 0 ? '#F5EFE1' : '#1E1B18'}
            strokeWidth={i % 2 === 0 ? '1.6' : '1.1'}
            transform={`rotate(${i * 30})`}
          />
        ))}
        {/* Sun core */}
        <circle cx="0" cy="0" r="22" fill="#B84A2E" stroke="#1E1B18" strokeWidth="1.2" />
        <circle cx="0" cy="0" r="16.5" fill="#1D2F53" stroke="#EDD08C" strokeWidth="1" />

        {/* Southern Cross (Crux / Chakana) stars inside dark sapphire core */}
        <g fill="#F5EFE1">
          <polygon points="0,-12 1.6,-8.6 5,-7.8 1.6,-7 0,-3.6 -1.6,-7 -5,-7.8 -1.6,-8.6" />
          <polygon points="0,12 1.4,9.2 4.2,8.4 1.4,7.6 0,4.8 -1.4,7.6 -4.2,8.4 -1.4,9.2" />
          <polygon points="-9,-1 -6.6,-0.2 -5.8,2.2 -5,-0.2 -2.6,-1 -5,-1.8 -5.8,-4.2 -6.6,-1.8" />
          <polygon points="9,1 6.6,1.8 5.8,4.2 5,1.8 2.6,1 5,0.2 5.8,-2.2 6.6,0.2" />
          <circle cx="4.5" cy="5.5" r="1.2" fill="#EDD08C" />
        </g>
      </g>

      {/* Four corner silver topo shawl-pin stars in the outer spandrels */}
      {[
        [34, 42],
        [146, 42],
        [34, 174],
        [146, 174],
      ].map(([cx, cy], idx) => (
        <g key={idx} transform={`translate(${cx} ${cy})`}>
          <circle cx="0" cy="0" r="6" fill="#D9D3C7" stroke="#1E1B18" strokeWidth="0.9" />
          <circle cx="0" cy="0" r="2.2" fill="#A62639" />
        </g>
      ))}
    </TarijaPlateFrame>
  );
};

interface TarijaCourtMeta {
  title: string;
  role: string;
  primary: string;
  accent: string;
  robe: string;
  hat: 'chullo' | 'montera' | 'chuncho' | 'chapaco' | 'crown';
  emblem:
    | 'llama'
    | 'loom'
    | 'illimani'
    | 'flute'
    | 'comadres'
    | 'erke'
    | 'grapes'
    | 'spindle'
    | 'maize'
    | 'topo'
    | 'toqapu'
    | 'crux';
}

const TARIJA_COURT_SPECS: Record<string, Record<number, TarijaCourtMeta>> = {
  Spades: {
    11: {
      title: 'TUPAC MAMANI',
      role: 'LLAMA HERDER · ALTIPLANO',
      primary: '#1D2F53',
      accent: '#D49424',
      robe: '#A62639',
      hat: 'chullo',
      emblem: 'llama',
    },
    12: {
      title: 'KILLA QUISPE',
      role: 'MASTER AGUAYO WEAVER',
      primary: '#1D2F53',
      accent: '#2F5E43',
      robe: '#2F5E43',
      hat: 'montera',
      emblem: 'loom',
    },
    13: {
      title: 'ANSELMO CONDORI',
      role: 'GUIDE OF ILLIMANI',
      primary: '#1D2F53',
      accent: '#B84A2E',
      robe: '#1D2F53',
      hat: 'chullo',
      emblem: 'illimani',
    },
  },
  Hearts: {
    11: {
      title: 'MATEO ARAMAYO',
      role: 'CHUNCHO DE SAN ROQUE',
      primary: '#A62639',
      accent: '#2F5E43',
      robe: '#A62639',
      hat: 'chuncho',
      emblem: 'flute',
    },
    12: {
      title: 'VALERIA CASTELLANOS',
      role: 'COMADRE CHAPACA',
      primary: '#A62639',
      accent: '#D49424',
      robe: '#B84A2E',
      hat: 'chapaco',
      emblem: 'comadres',
    },
    13: {
      title: 'DON LISANDRO VACA',
      role: 'MASTER OF ERKE & CAJA',
      primary: '#A62639',
      accent: '#1D2F53',
      robe: '#2F5E43',
      hat: 'chapaco',
      emblem: 'erke',
    },
  },
  Clubs: {
    11: {
      title: 'SEBASTIÁN OROZCO',
      role: 'VINEYARD STEWARD · URIONDO',
      primary: '#2F5E43',
      accent: '#B84A2E',
      robe: '#2F5E43',
      hat: 'chapaco',
      emblem: 'grapes',
    },
    12: {
      title: 'ROSARIO LEMA',
      role: 'SPINNER OF LAPACHO VALLEY',
      primary: '#2F5E43',
      accent: '#A62639',
      robe: '#A62639',
      hat: 'chapaco',
      emblem: 'spindle',
    },
    13: {
      title: 'DON EVARISTO MÉNDEZ',
      role: 'KEEPER OF GOLDEN MAIZE',
      primary: '#2F5E43',
      accent: '#D49424',
      robe: '#B84A2E',
      hat: 'chapaco',
      emblem: 'maize',
    },
  },
  Diamonds: {
    11: {
      title: 'INTI HUANCA',
      role: 'SILVERSMITH OF THE TOPO',
      primary: '#B84A2E',
      accent: '#1D2F53',
      robe: '#1D2F53',
      hat: 'chullo',
      emblem: 'topo',
    },
    12: {
      title: 'NAYRA CHOQUE',
      role: 'KEEPER OF THE TOQAPU',
      primary: '#B84A2E',
      accent: '#A62639',
      robe: '#A62639',
      hat: 'montera',
      emblem: 'toqapu',
    },
    13: {
      title: 'PACHAKUTI APAZA',
      role: 'WATCHER OF SOUTHERN CROSS',
      primary: '#B84A2E',
      accent: '#D49424',
      robe: '#1D2F53',
      hat: 'crown',
      emblem: 'crux',
    },
  },
};

const CourtEmblemMotif: React.FC<{ emblem: TarijaCourtMeta['emblem'] }> = ({ emblem }) => {
  switch (emblem) {
    case 'llama':
      return (
        <g transform="translate(132 152)">
          {/* Dignified llama silhouette with bright cochineal t'ika ear-tassels */}
          <path d="M-12,14 L-12,0 L-6,-14 L-2,-22 L2,-22 L2,-16 L8,-14 L8,-10 L2,-8 L2,2 L12,2 L14,14 H9 L8,6 H-6 L-7,14 Z" fill="#F5EFE1" stroke="#1E1B18" strokeWidth="1" />
          <circle cx="-4" cy="-21" r="2.2" fill="#A62639" />
          <circle cx="3" cy="-21" r="2.2" fill="#D49424" />
        </g>
      );
    case 'loom':
      return (
        <g transform="translate(132 152)">
          <rect x="-14" y="-12" width="28" height="24" fill="#F5EFE1" stroke="#1E1B18" strokeWidth="1" />
          <rect x="-14" y="-8" width="28" height="4" fill="#A62639" />
          <rect x="-14" y="-2" width="28" height="4" fill="#D49424" />
          <rect x="-14" y="4" width="28" height="4" fill="#2F5E43" />
          <line x1="-18" y1="-12" x2="18" y2="-12" stroke="#7A4424" strokeWidth="2.4" />
          <line x1="-18" y1="12" x2="18" y2="12" stroke="#7A4424" strokeWidth="2.4" />
        </g>
      );
    case 'illimani':
      return (
        <g transform="translate(132 156)">
          <path d="M-20,10 L-10,-8 L-3,-2 L4,-16 L11,-4 L16,-10 L22,10 Z" fill="#1D2F53" stroke="#1E1B18" strokeWidth="0.9" />
          <path d="M4,-16 L0,-6 L4,-8 L8,-6 Z" fill="#F5EFE1" />
          <path d="M-10,-8 L-13,-2 L-7,-3 Z" fill="#F5EFE1" />
        </g>
      );
    case 'flute':
      return (
        <g transform="translate(132 152)">
          <line x1="-12" y1="16" x2="12" y2="-16" stroke="#D49424" strokeWidth="3.6" strokeLinecap="round" />
          <line x1="-12" y1="16" x2="12" y2="-16" stroke="#1E1B18" strokeWidth="0.9" />
          <circle cx="-4" cy="5" r="1.4" fill="#1E1B18" />
          <circle cx="1" cy="-2" r="1.4" fill="#1E1B18" />
          <circle cx="6" cy="-9" r="1.4" fill="#1E1B18" />
        </g>
      );
    case 'comadres':
      return (
        <g transform="translate(132 156)">
          <path d="M-14,0 L-10,12 H10 L14,0 Z" fill="#D49424" stroke="#1E1B18" strokeWidth="1" />
          <path d="M-12,0 C-12,-14 12,-14 12,0" fill="none" stroke="#7A4424" strokeWidth="1.6" />
          <circle cx="-5" cy="-2" r="4" fill="#A62639" />
          <circle cx="4" cy="-3" r="4.2" fill="#2F5E43" />
          <circle cx="0" cy="-6" r="3.4" fill="#EDD08C" />
        </g>
      );
    case 'erke':
      return (
        <g transform="translate(132 150)">
          <path d="M-12,18 C-14,0 -6,-14 12,-18" fill="none" stroke="#B84A2E" strokeWidth="3.4" strokeLinecap="round" />
          <polygon points="10,-22 20,-18 12,-11" fill="#1E1B18" stroke="#D49424" strokeWidth="0.8" />
          <circle cx="-2" cy="12" r="8.5" fill="#EDE1CA" stroke="#1E1B18" strokeWidth="1.1" />
          <path d="M-8,12 H4" stroke="#A62639" strokeWidth="1.1" />
        </g>
      );
    case 'grapes':
      return (
        <g transform="translate(132 152)" fill="#1D2F53" stroke="#1E1B18" strokeWidth="0.7">
          <path d="M0,-14 Q6,-18 10,-12" fill="none" stroke="#2F5E43" strokeWidth="2" />
          <circle cx="-5" cy="-6" r="4" /><circle cx="3" cy="-6" r="4" />
          <circle cx="-8" cy="1" r="4" /><circle cx="0" cy="1" r="4" /><circle cx="7" cy="1" r="4" />
          <circle cx="-4" cy="8" r="3.8" /><circle cx="4" cy="8" r="3.8" /><circle cx="0" cy="14" r="3.5" />
        </g>
      );
    case 'spindle':
      return (
        <g transform="translate(132 152)">
          <line x1="0" y1="-16" x2="0" y2="18" stroke="#7A4424" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="0" cy="-2" rx="7" ry="11" fill="#A62639" stroke="#1E1B18" strokeWidth="0.9" />
          <ellipse cx="0" cy="10" rx="10" ry="3.5" fill="#D49424" stroke="#1E1B18" strokeWidth="0.9" />
        </g>
      );
    case 'maize':
      return (
        <g transform="translate(132 152)">
          <ellipse cx="0" cy="0" rx="7.5" ry="15" fill="#D49424" stroke="#1E1B18" strokeWidth="1" />
          <path d="M-5,-8 H5 M-6,-2 H6 M-6,4 H6 M-4,10 H4" stroke="#9C6A15" strokeWidth="0.9" />
          <path d="M-8,14 Q-14,4 -6,-8 M8,14 Q14,4 6,-8" fill="none" stroke="#2F5E43" strokeWidth="2.2" />
        </g>
      );
    case 'topo':
      return (
        <g transform="translate(132 152)">
          <line x1="0" y1="-4" x2="0" y2="18" stroke="#D9D3C7" strokeWidth="2.2" />
          <line x1="0" y1="-4" x2="0" y2="18" stroke="#1E1B18" strokeWidth="0.7" />
          <circle cx="0" cy="-8" r="9.5" fill="#D9D3C7" stroke="#1E1B18" strokeWidth="1" />
          <polygon points="0,-13 4,-8 0,-3 -4,-8" fill="#A62639" />
        </g>
      );
    case 'toqapu':
      return (
        <g transform="translate(132 152)">
          <rect x="-12" y="-12" width="24" height="24" fill="#1D2F53" stroke="#D49424" strokeWidth="1.2" />
          <polygon points="0,-9 9,0 0,9 -9,0" fill="#A62639" stroke="#F5EFE1" strokeWidth="0.9" />
          <rect x="-3" y="-3" width="6" height="6" fill="#D49424" />
        </g>
      );
    case 'crux':
      return (
        <g transform="translate(132 152)">
          <circle cx="0" cy="0" r="14" fill="#1D2F53" stroke="#D49424" strokeWidth="1.1" />
          <circle cx="0" cy="-8" r="2.2" fill="#F5EFE1" />
          <circle cx="0" cy="8" r="2" fill="#F5EFE1" />
          <circle cx="-7" cy="-1" r="1.9" fill="#F5EFE1" />
          <circle cx="7" cy="1" r="1.8" fill="#F5EFE1" />
          <circle cx="3.5" cy="4.5" r="1.1" fill="#EDD08C" />
        </g>
      );
  }
};

/**
 * Twelve bespoke hand-carved woodcut & woven-textile court portraits for Tarija · Standard 52.
 */
export const TarijaCourtPlateSvg: React.FC<{ suit: string; numericValue: number }> = ({
  suit,
  numericValue,
}) => {
  const spec = TARIJA_COURT_SPECS[suit]?.[numericValue] ?? TARIJA_COURT_SPECS.Spades[11];

  return (
    <TarijaPlateFrame
      primary={spec.primary}
      accent={spec.accent}
      title={spec.title}
      subtitle={spec.role}
    >
      {/* Arched highland/valley woodcut backdrop */}
      <path
        d="M22,194 V76 C22,42 52,26 90,26 C128,26 158,42 158,76 V194 Z"
        fill="#EAE0CB"
        stroke={spec.primary}
        strokeWidth="1.25"
      />
      {/* Subtle sun-ray or Andean mountain horizon */}
      <path
        d="M22,138 L46,112 L68,128 L92,98 L118,124 L140,108 L158,132 V194 H22 Z"
        fill={spec.primary}
        opacity="0.14"
      />
      {/* Woven aguayo shoulder halo arch */}
      <path
        d="M36,118 C36,68 144,68 144,118"
        fill="none"
        stroke={spec.accent}
        strokeWidth="2.2"
        strokeDasharray="4 2.5"
        opacity="0.65"
      />

      {/* Dignified Portrait Figure — Woven Poncho / Lliclla Shawl & Traditional Hat */}
      <g transform="translate(82 118)">
        {/* Woven aguayo poncho / shawl shoulders */}
        <path
          d="M-50,74 C-46,38 -28,22 0,22 C28,22 46,38 50,74 Z"
          fill={spec.robe}
          stroke="#1E1B18"
          strokeWidth="1.4"
        />
        {/* Rhythmic aguayo geometric stripes across poncho */}
        <path d="M-38,44 H38" stroke="#D49424" strokeWidth="4" />
        <path d="M-42,54 H42" stroke="#1D2F53" strokeWidth="3.5" />
        <path d="M-44,64 H44" stroke="#F5EFE1" strokeWidth="2.2" />
        <path
          d="M-36,44 L-28,39 L-20,44 L-12,39 L-4,44 L4,39 L12,44 L20,39 L28,44 L36,39"
          fill="none"
          stroke="#F5EFE1"
          strokeWidth="1"
        />
        {/* Silver topo clasp at collar */}
        <circle cx="0" cy="29" r="4.5" fill="#D9D3C7" stroke="#1E1B18" strokeWidth="0.9" />
        <circle cx="0" cy="29" r="1.6" fill="#A62639" />

        {/* Neck & dignified woodcut portrait head */}
        <rect x="-7" y="10" width="14" height="14" rx="4" fill="#D9AF8B" stroke="#1E1B18" strokeWidth="1" />
        <ellipse cx="0" cy="-6" rx="18" ry="22" fill="#E3BE9D" stroke="#1E1B18" strokeWidth="1.25" />
        {/* Woodcut facial planes — calm eyes, nose bridge, composed mouth */}
        <path d="M-9,-10 Q-5,-12 -2,-10 M2,-10 Q5,-12 9,-10" fill="none" stroke="#1E1B18" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="-5.5" cy="-6.5" r="1.45" fill="#1E1B18" />
        <circle cx="5.5" cy="-6.5" r="1.45" fill="#1E1B18" />
        <path d="M0,-8 L-1.5,1 L1.5,1" fill="none" stroke="#6E4A32" strokeWidth="1" strokeLinecap="round" />
        <path d="M-5,6 Q0,8.5 5,6" fill="none" stroke="#6E3B2B" strokeWidth="1.2" strokeLinecap="round" />

        {/* Dark braided hair framing cheeks */}
        <path d="M-17,-6 C-21,6 -20,22 -16,32" fill="none" stroke="#1E1B18" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M17,-6 C21,6 20,22 16,32" fill="none" stroke="#1E1B18" strokeWidth="4.2" strokeLinecap="round" />

        {/* Regionally authentic headdress */}
        {spec.hat === 'chullo' && (
          <g>
            <path d="M-20,-14 C-20,-34 20,-34 20,-14 L22,6 L14,6 L14,-10 H-14 L-14,6 L-22,6 Z" fill="#A62639" stroke="#1E1B18" strokeWidth="1.1" />
            <rect x="-18" y="-21" width="36" height="5" fill="#D49424" />
            <circle cx="0" cy="-31" r="4" fill="#2F5E43" stroke="#1E1B18" strokeWidth="0.9" />
          </g>
        )}
        {spec.hat === 'montera' && (
          <g>
            <ellipse cx="0" cy="-20" rx="28" ry="7" fill="#1E1B18" stroke="#D49424" strokeWidth="1.1" />
            <path d="M-16,-20 C-15,-36 15,-36 16,-20 Z" fill="#1D2F53" stroke="#1E1B18" strokeWidth="1" />
            <rect x="-15" y="-24" width="30" height="4" fill="#A62639" />
          </g>
        )}
        {spec.hat === 'chuncho' && (
          <g>
            {/* Feathered San Roque Chuncho turbante */}
            <path d="M0,-24 L-26,-50 C-16,-54 -8,-44 -6,-26 Z" fill="#2F5E43" stroke="#1E1B18" strokeWidth="0.8" />
            <path d="M0,-24 L-12,-56 C-4,-58 2,-48 0,-26 Z" fill="#D49424" stroke="#1E1B18" strokeWidth="0.8" />
            <path d="M0,-24 L12,-56 C4,-58 -2,-48 0,-26 Z" fill="#A62639" stroke="#1E1B18" strokeWidth="0.8" />
            <path d="M0,-24 L26,-50 C16,-54 8,-44 6,-26 Z" fill="#2F5E43" stroke="#1E1B18" strokeWidth="0.8" />
            <rect x="-20" y="-28" width="40" height="9" rx="2" fill="#A62639" stroke="#D49424" strokeWidth="1.1" />
            <circle cx="-10" cy="-23.5" r="2" fill="#F5EFE1" />
            <circle cx="0" cy="-23.5" r="2.5" fill="#D49424" />
            <circle cx="10" cy="-23.5" r="2" fill="#F5EFE1" />
          </g>
        )}
        {spec.hat === 'chapaco' && (
          <g>
            {/* Tilted Tarija Chapaco felt hat with ribboned florals */}
            <ellipse cx="2" cy="-21" rx="30" ry="7.5" transform="rotate(-7 2 -21)" fill="#3E3228" stroke="#1E1B18" strokeWidth="1.1" />
            <path d="M-15,-22 C-14,-37 16,-39 18,-23 Z" fill="#524235" stroke="#1E1B18" strokeWidth="1.1" />
            <path d="M-15,-24 L18,-26" stroke="#A62639" strokeWidth="3.2" />
            <circle cx="-14" cy="-23" r="4" fill="#D49424" stroke="#1E1B18" strokeWidth="0.7" />
            <circle cx="-19" cy="-20" r="3" fill="#A62639" />
          </g>
        )}
        {spec.hat === 'crown' && (
          <g>
            {/* Stepped Andean golden solar headband */}
            <polygon points="-20,-18 -14,-34 -6,-24 0,-38 6,-24 14,-34 20,-18" fill="#D49424" stroke="#1E1B18" strokeWidth="1.1" />
            <rect x="-20" y="-21" width="40" height="5" fill="#1D2F53" stroke="#D49424" strokeWidth="0.8" />
            <circle cx="0" cy="-28" r="3" fill="#A62639" />
          </g>
        )}
      </g>

      {/* Regional attribute emblem in lower right foreground */}
      <CourtEmblemMotif emblem={spec.emblem} />
    </TarijaPlateFrame>
  );
};

/**
 * Two bespoke Tarija · Standard 52 Jokers:
 * - Grand: El Diablo Chapaco (Carnaval Chapaco folk mask, albahaca basil & erke ribbon streamers)
 * - Harlequin: La Alpaca T'ika (highland alpaca adorned with bright natural-dyed wool ear-tassels)
 */
export const TarijaJokerPlateSvg: React.FC<{ variant: 'grand' | 'harlequin' }> = ({ variant }) => {
  if (variant === 'grand') {
    return (
      <TarijaPlateFrame
        primary="#A62639"
        accent="#D49424"
        title="CARNAVAL CHAPACO"
        subtitle="EL DIABLO · ALBAHACA"
      >
        {/* Festive aguayo starburst behind Carnaval mask */}
        <circle cx="90" cy="106" r="58" fill="#1D2F53" stroke="#D49424" strokeWidth="1.6" />
        <polygon
          points="90,54 102,84 134,84 108,104 118,136 90,116 62,136 72,104 46,84 78,84"
          fill="#D49424"
          opacity="0.28"
        />
        {/* Sweeping festival ribbons */}
        <path d="M34,158 Q60,136 90,146 Q120,156 146,134" fill="none" stroke="#2F5E43" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M36,168 Q68,148 90,156 Q112,164 144,146" fill="none" stroke="#A62639" strokeWidth="2.6" strokeLinecap="round" />

        {/* Hand-carved Carnaval folk mask with saffron horns & rosy cheeks */}
        <g transform="translate(90 104)">
          <path d="M-24,-24 C-34,-42 -20,-50 -10,-32" fill="#D49424" stroke="#1E1B18" strokeWidth="1.2" />
          <path d="M24,-24 C34,-42 20,-50 10,-32" fill="#D49424" stroke="#1E1B18" strokeWidth="1.2" />
          <path d="M-28,-18 C-28,-36 28,-36 28,-18 C28,12 18,30 0,34 C-18,30 -28,12 -28,-18 Z" fill="#A62639" stroke="#1E1B18" strokeWidth="1.4" />
          <ellipse cx="-11" cy="-6" rx="6.5" ry="4.5" fill="#F5EFE1" stroke="#1E1B18" strokeWidth="1" />
          <ellipse cx="11" cy="-6" rx="6.5" ry="4.5" fill="#F5EFE1" stroke="#1E1B18" strokeWidth="1" />
          <circle cx="-11" cy="-6" r="2.2" fill="#1D2F53" />
          <circle cx="11" cy="-6" r="2.2" fill="#1D2F53" />
          <path d="M-12,12 Q0,22 12,12" fill="none" stroke="#EDD08C" strokeWidth="2.4" strokeLinecap="round" />
          {/* Basil sprigs (albahaca) tucked behind mask ears */}
          <ellipse cx="-32" cy="-2" rx="8" ry="3.8" transform="rotate(-30 -32 -2)" fill="#2F5E43" stroke="#1E1B18" strokeWidth="0.8" />
          <ellipse cx="32" cy="-2" rx="8" ry="3.8" transform="rotate(30 32 -2)" fill="#2F5E43" stroke="#1E1B18" strokeWidth="0.8" />
        </g>
      </TarijaPlateFrame>
    );
  }

  return (
    <TarijaPlateFrame
      primary="#1D2F53"
      accent="#2F5E43"
      title="LA ALPACA T’IKA"
      subtitle="ALTIPLANO · BORLAS DE LANA"
    >
      {/* Terraced Andean mountainside background */}
      <rect x="22" y="30" width="136" height="158" fill="#EAE0CB" stroke="#1D2F53" strokeWidth="1.2" />
      <path d="M22,128 L58,86 L90,108 L122,74 L158,122 V188 H22 Z" fill="#1D2F53" opacity="0.2" />
      <path d="M22,150 H158 M22,162 H158 M22,174 H158" stroke="#2F5E43" strokeWidth="1.2" opacity="0.45" />

      {/* Proud wool-fleeced highland alpaca crowned with bright t'ika ear-tassels */}
      <g transform="translate(90 124)">
        {/* Thick alpaca fleece body */}
        <ellipse cx="4" cy="18" rx="36" ry="22" fill="#F5EFE1" stroke="#1E1B18" strokeWidth="1.4" />
        {/* Woven aguayo saddle blanket */}
        <path d="M-14,0 H26 L22,22 H-10 Z" fill="#A62639" stroke="#1E1B18" strokeWidth="1.1" />
        <path d="M-12,8 H24" stroke="#D49424" strokeWidth="3.4" />
        <path d="M-11,15 H23" stroke="#2F5E43" strokeWidth="2.8" />
        {/* Legs */}
        <rect x="-22" y="32" width="7" height="24" rx="2" fill="#EAE0CB" stroke="#1E1B18" strokeWidth="1.1" />
        <rect x="-8" y="34" width="7" height="22" rx="2" fill="#EAE0CB" stroke="#1E1B18" strokeWidth="1.1" />
        <rect x="14" y="34" width="7" height="22" rx="2" fill="#EAE0CB" stroke="#1E1B18" strokeWidth="1.1" />
        <rect x="26" y="32" width="7" height="24" rx="2" fill="#EAE0CB" stroke="#1E1B18" strokeWidth="1.1" />
        {/* Graceful neck & head */}
        <path d="M-24,14 C-28,-12 -24,-34 -18,-44 C-10,-46 -4,-40 -4,-30 C-6,-14 -8,4 -8,14 Z" fill="#F5EFE1" stroke="#1E1B18" strokeWidth="1.35" />
        <ellipse cx="-22" cy="-42" rx="12" ry="9" fill="#F5EFE1" stroke="#1E1B18" strokeWidth="1.2" />
        {/* Ears */}
        <ellipse cx="-16" cy="-54" rx="3" ry="8" transform="rotate(14 -16 -54)" fill="#F5EFE1" stroke="#1E1B18" strokeWidth="1" />
        <ellipse cx="-10" cy="-54" rx="3" ry="8" transform="rotate(24 -10 -54)" fill="#F5EFE1" stroke="#1E1B18" strokeWidth="1" />
        <circle cx="-24" cy="-43" r="1.8" fill="#1E1B18" />

        {/* Ceremonial cochineal, saffron, and moss-green t'ika wool ear-tassels & neck garland */}
        <circle cx="-17" cy="-50" r="3.6" fill="#A62639" stroke="#1E1B18" strokeWidth="0.7" />
        <circle cx="-10" cy="-49" r="3.6" fill="#D49424" stroke="#1E1B18" strokeWidth="0.7" />
        <circle cx="-22" cy="-24" r="3.2" fill="#2F5E43" />
        <circle cx="-15" cy="-20" r="3.2" fill="#A62639" />
        <circle cx="-8" cy="-18" r="3.2" fill="#D49424" />
      </g>
    </TarijaPlateFrame>
  );
};
