import React, { useId } from 'react';

/**
 * 19th-century John Tenniel-inspired pen-and-ink wood-engraved suit glyphs for Wonderland · Standard 52.
 * Clean enamel-crisp silhouettes for instantaneous table-scale playability, enriched with sparing
 * hand-tinted antique watercolor sheen, ultra-fine burin hatching, and inner highlight linework.
 */
export const WonderlandSuitGlyph: React.FC<{
  suit: string;
  className?: string;
  compact?: boolean;
}> = ({ suit, className = 'h-5 w-5', compact = false }) => {
  const uid = useId().replace(/:/g, '');

  if (suit === 'Hearts') {
    const washId = `wnd-h-w-${uid}`;
    const shadeId = `wnd-h-s-${uid}`;
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={washId} x1="12%" y1="8%" x2="88%" y2="92%">
            <stop offset="0%" stopColor="#B82B34" />
            <stop offset="52%" stopColor="#8C1D24" />
            <stop offset="100%" stopColor="#5D1016" />
          </linearGradient>
          <linearGradient id={shadeId} x1="25%" y1="20%" x2="100%" y2="95%">
            <stop offset="0%" stopColor="#4A0B10" stopOpacity="0" />
            <stop offset="100%" stopColor="#3B080C" stopOpacity="0.44" />
          </linearGradient>
        </defs>
        <path
          d="M20 35.2 C20 35.2 6.2 26.2 6.2 15.6 C6.2 10.4 10 6.8 14.7 6.8 C17.5 6.8 19.3 8.4 20 10.7 C20.7 8.4 22.5 6.8 25.3 6.8 C30 6.8 33.8 10.4 33.8 15.6 C33.8 26.2 20 35.2 20 35.2 Z"
          fill={`url(#${washId})`}
          stroke="#3E0B10"
          strokeWidth={compact ? '1.35' : '1.25'}
          strokeLinejoin="round"
        />
        {!compact && (
          <>
            {/* Hand-tinted right-side watercolor shading */}
            <path
              d="M20 10.7 C20.7 8.4 22.5 6.8 25.3 6.8 C30 6.8 33.8 10.4 33.8 15.6 C33.8 26.2 20 35.2 20 35.2 Z"
              fill={`url(#${shadeId})`}
            />
            {/* Fine wood-engraved inner contour hairline */}
            <path
              d="M20 32.1 C20 32.1 8.8 24.4 8.8 15.8 C8.8 11.9 11.4 9.4 14.7 9.4 C17.1 9.4 18.8 10.8 20 13.4 C21.2 10.8 22.9 9.4 25.3 9.4 C28.6 9.4 31.2 11.9 31.2 15.8 C31.2 24.4 20 32.1 20 32.1 Z"
              fill="none"
              stroke="#E9B8B0"
              strokeWidth="0.58"
              opacity="0.46"
            />
            {/* Delicate right-lobe pen-and-ink burin crosshatching */}
            <path
              d="M25.6 10.6 L31.1 15.4 M23.6 13.4 L30.8 19.6 M22.2 16.8 L29.2 23 M21.4 20.6 L26.9 25.6 M21 24.6 L24.5 27.8"
              stroke="#3B080C"
              strokeWidth="0.62"
              strokeLinecap="round"
              opacity="0.48"
            />
            {/* Crisp upper-left highlight arc */}
            <path
              d="M11 14.8 C11 12.1 12.6 10.6 14.8 10.6"
              fill="none"
              stroke="#F7D8D1"
              strokeWidth="1.05"
              strokeLinecap="round"
              opacity="0.72"
            />
          </>
        )}
        {compact && (
          <path
            d="M11.2 14.6 C11.2 12.2 12.7 10.8 14.8 10.8"
            fill="none"
            stroke="#F5D3CB"
            strokeWidth="1.05"
            strokeLinecap="round"
            opacity="0.58"
          />
        )}
      </svg>
    );
  }

  if (suit === 'Diamonds') {
    const washId = `wnd-d-w-${uid}`;
    const facetId = `wnd-d-f-${uid}`;
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={washId} x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#BA2D36" />
            <stop offset="52%" stopColor="#8C1D24" />
            <stop offset="100%" stopColor="#5C1016" />
          </linearGradient>
          <linearGradient id={facetId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#460B10" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#32070B" stopOpacity="0.5" />
          </linearGradient>
        </defs>
        <path
          d="M20 3.8 C23.4 11.1 28.4 16.3 34.8 20 C28.4 23.7 23.4 28.9 20 36.2 C16.6 28.9 11.6 23.7 5.2 20 C11.6 16.3 16.6 11.1 20 3.8 Z"
          fill={`url(#${washId})`}
          stroke="#3E0B10"
          strokeWidth={compact ? '1.35' : '1.25'}
          strokeLinejoin="round"
        />
        {!compact && (
          <>
            {/* Faceted lower-right shadow plane */}
            <path d="M20 4.6 L34.2 20 L20 35.4 L20 20 Z" fill={`url(#${facetId})`} />
            {/* Fine wood-engraved facet lines & inner table lozenge */}
            <path
              d="M20 8.8 L29.6 20 L20 31.2 L10.4 20 Z"
              fill="none"
              stroke="#ECC1B8"
              strokeWidth="0.62"
              opacity="0.54"
            />
            <path
              d="M20 4.8 L20 35.2 M6.2 20 L33.8 20"
              stroke="#3E0B10"
              strokeWidth="0.55"
              opacity="0.4"
            />
            {/* Engraved burin shading ticks on lower-right facet */}
            <path
              d="M22.2 22.6 L28.4 22.6 M21.8 25.4 L26.5 25.4 M21.4 28.2 L24.6 28.2"
              stroke="#34070B"
              strokeWidth="0.62"
              strokeLinecap="round"
              opacity="0.52"
            />
            {/* Specular highlight on upper-left bevel */}
            <path
              d="M18.3 9.8 L12.4 18.2"
              stroke="#F9DCD6"
              strokeWidth="0.95"
              strokeLinecap="round"
              opacity="0.7"
            />
            <circle cx="20" cy="20" r="1.45" fill="#D5AD5B" stroke="#3E0B10" strokeWidth="0.55" />
          </>
        )}
        {compact && (
          <path
            d="M18.4 10.6 L13 18.2"
            stroke="#F5D3CB"
            strokeWidth="0.95"
            strokeLinecap="round"
            opacity="0.58"
          />
        )}
      </svg>
    );
  }

  if (suit === 'Clubs') {
    const washId = `wnd-c-w-${uid}`;
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={washId} x1="15%" y1="6%" x2="86%" y2="94%">
            <stop offset="0%" stopColor="#3B3730" />
            <stop offset="52%" stopColor="#1D1A16" />
            <stop offset="100%" stopColor="#100E0C" />
          </linearGradient>
        </defs>
        <path
          d="M20 5.4 C23.7 5.4 26.6 8.3 26.6 11.9 C26.6 14.3 25.3 16.3 23.4 17.4 C24.6 16.6 26.1 16.1 27.7 16.1 C31.4 16.1 34.4 19 34.4 22.6 C34.4 26.2 31.4 29 27.7 29 C24.7 29 22.2 27.1 21.3 24.4 C21.8 29 23.6 32.6 26.5 35.2 L13.5 35.2 C16.4 32.6 18.2 29 18.7 24.4 C17.8 27.1 15.3 29 12.3 29 C8.6 29 5.6 26.2 5.6 22.6 C5.6 19 8.6 16.1 12.3 16.1 C13.9 16.1 15.4 16.6 16.6 17.4 C14.7 16.3 13.4 14.3 13.4 11.9 C13.4 8.3 16.3 5.4 20 5.4 Z"
          fill={`url(#${washId})`}
          stroke="#12100D"
          strokeWidth={compact ? '1.3' : '1.2'}
          strokeLinejoin="round"
        />
        {!compact && (
          <>
            {/* Crisp ivory burin highlights on upper-left of each trefoil leaf */}
            <path
              d="M16.8 11.2 C16.9 9.2 18.2 8 20 8 M9.2 21.6 C9.4 19.7 10.8 18.5 12.6 18.6 M25.2 20.8 C25.6 19.3 26.8 18.5 28.4 18.6"
              fill="none"
              stroke="#E6DBC4"
              strokeWidth="0.92"
              strokeLinecap="round"
              opacity="0.62"
            />
            {/* Fine woodcut crosshatch accents on right lobes & foot */}
            <path
              d="M21.8 9.2 L24.6 11.8 M29.4 19.4 L32.2 22.2 M28.6 22.6 L31.6 25.4 M19.4 29.6 L23.6 33.4"
              stroke="#090807"
              strokeWidth="0.65"
              strokeLinecap="round"
              opacity="0.6"
            />
            {/* Engraved stem spine & antique-brass trefoil heart */}
            <path d="M20 22.2 L20 33.4" stroke="#C8A04E" strokeWidth="0.72" strokeLinecap="round" opacity="0.62" />
            <circle cx="20" cy="20.2" r="1.65" fill="#C8A04E" stroke="#14120F" strokeWidth="0.55" />
          </>
        )}
        {compact && (
          <path
            d="M17.2 11 C17.3 9.3 18.5 8.3 20 8.3"
            fill="none"
            stroke="#DFD3BA"
            strokeWidth="0.95"
            strokeLinecap="round"
            opacity="0.52"
          />
        )}
      </svg>
    );
  }

  // Spades
  const washId = `wnd-s-w-${uid}`;
  const shadeId = `wnd-s-s-${uid}`;
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={washId} x1="14%" y1="6%" x2="88%" y2="92%">
          <stop offset="0%" stopColor="#3E3932" />
          <stop offset="54%" stopColor="#1D1A16" />
          <stop offset="100%" stopColor="#100E0C" />
        </linearGradient>
        <linearGradient id={shadeId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#12100D" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#080706" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <path
        d="M20 4.4 C20 4.4 33.4 15.6 33.4 23.2 C33.4 27.7 30 30.3 26.2 30.3 C23.8 30.3 22.1 29.1 21.1 27.4 C21.8 31.1 23.6 33.8 26.5 35.8 L13.5 35.8 C16.4 33.8 18.2 31.1 18.9 27.4 C17.9 29.1 16.2 30.3 13.8 30.3 C10 30.3 6.6 27.7 6.6 23.2 C6.6 15.6 20 4.4 20 4.4 Z"
        fill={`url(#${washId})`}
        stroke="#12100D"
        strokeWidth={compact ? '1.3' : '1.2'}
        strokeLinejoin="round"
      />
      {!compact && (
        <>
          {/* Right-half engraving shadow plane */}
          <path
            d="M20 5 C20 5 33 15.7 33 23.2 C33 27.4 29.8 29.9 26.2 29.9 C23.9 29.9 22.2 28.8 21.2 27.2 L20 27.2 Z"
            fill={`url(#${shadeId})`}
          />
          {/* Fine engraved inner leaf contour */}
          <path
            d="M20 7.9 C20 7.9 30.5 16.8 30.5 23 C30.5 26 28.2 27.7 25.8 27.7 C23.7 27.7 22.1 26.4 20 24.4 C17.9 26.4 16.3 27.7 14.2 27.7 C11.8 27.7 9.5 26 9.5 23 C9.5 16.8 20 7.9 20 7.9 Z"
            fill="none"
            stroke="#DED2B9"
            strokeWidth="0.56"
            opacity="0.4"
          />
          {/* Delicate copperplate burin lines on right lobe & pedestal foot */}
          <path
            d="M22.2 12 L25.6 14.8 M22 15.6 L28.4 20.6 M22 19.2 L30.6 25.6 M22.4 23 L27.6 27.4 M19.2 30.4 L23.8 34"
            stroke="#080706"
            strokeWidth="0.64"
            strokeLinecap="round"
            opacity="0.58"
          />
          {/* Crisp upper-left highlight arc */}
          <path
            d="M17.8 10 C14.6 13.4 10.2 18.2 9.8 22.4"
            fill="none"
            stroke="#EAE0CA"
            strokeWidth="0.96"
            strokeLinecap="round"
            opacity="0.62"
          />
          {/* Subtle antique-brass central vein & jewel */}
          <path d="M20 11.4 L20 25.8" stroke="#C8A04E" strokeWidth="0.72" strokeLinecap="round" opacity="0.64" />
          <circle cx="20" cy="20.4" r="1.6" fill="#C8A04E" stroke="#14120F" strokeWidth="0.55" />
        </>
      )}
      {compact && (
        <path
          d="M17.9 10.4 C15 13.5 10.7 18.2 10.2 22.2"
          fill="none"
          stroke="#E2D6BE"
          strokeWidth="0.95"
          strokeLinecap="round"
          opacity="0.52"
        />
      )}
    </svg>
  );
};

/**
 * Whisper-quiet Victorian double-ruled inner frame ornament for Wonderland 2–10 pip cards.
 * Keeps the central pip field completely open and instantaneously countable while echoing the
 * Looking-Glass chessboard ticks and antique-gold double rule of the locked Aces, Courts, and Jokers.
 */
export const WonderlandPipFrame: React.FC<{ suit: string }> = ({ suit }) => {
  const isRed = suit === 'Hearts' || suit === 'Diamonds';
  const tickStroke = isRed ? '#8C1D24' : '#2B251F';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {/* Matching 2.5px inset antique-gold inner hairline */}
      <div
        className="absolute inset-[2.5px] rounded-[3px] border"
        style={{ borderColor: 'rgba(182,139,55,0.58)' }}
      />

      {/* Whisper-quiet 180-degree symmetrical perimeter ornament strictly along the inner border */}
      <svg
        viewBox="0 0 120 180"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        {/* Faint checkered / pocket-watch hairline ticks strictly along top & bottom border rails */}
        <g stroke={tickStroke} strokeWidth="0.55" opacity="0.24" strokeLinecap="round">
          <path d="M44 2.2 V4.6 M49.3 2.2 V4.6 M54.6 2.2 V4.6 M60 1.8 V5.2 M65.4 2.2 V4.6 M70.7 2.2 V4.6 M76 2.2 V4.6" />
          <path d="M44 175.4 V177.8 M49.3 175.4 V177.8 M54.6 175.4 V177.8 M60 174.8 V178.2 M65.4 175.4 V177.8 M70.7 175.4 V177.8 M76 175.4 V177.8" />
          {/* Side midpoint hairline ticks */}
          <path d="M1.8 82 H4.4 M1.8 90 H5.2 M1.8 98 H4.4 M115.6 82 H118.2 M114.8 90 H118.2 M115.6 98 H118.2" />
        </g>

        {/* Four tiny etched antique-gold corner filigree diamond ticks inside the inner rule */}
        <g fill="#B68B37" opacity="0.52">
          <path d="M6.8 5.2 L8.3 6.7 L6.8 8.2 L5.3 6.7 Z" />
          <path d="M113.2 5.2 L114.7 6.7 L113.2 8.2 L111.7 6.7 Z" />
          <path d="M6.8 171.8 L8.3 173.3 L6.8 174.8 L5.3 173.3 Z" />
          <path d="M113.2 171.8 L114.7 173.3 L113.2 174.8 L111.7 173.3 Z" />
        </g>

        {/* Delicate inner corner hairline brackets */}
        <g fill="none" stroke="#B68B37" strokeWidth="0.6" opacity="0.45">
          <path d="M4.8 12.5 V4.8 H12.5 M107.5 4.8 H115.2 V12.5 M4.8 167.5 V175.2 H12.5 M107.5 175.2 H115.2 V167.5" />
        </g>
      </svg>
    </div>
  );
};
