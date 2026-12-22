import React, { useId } from 'react';

interface RRMonogramMarkProps {
  /**
   * 'medallion' — antique-gold engraved oval/circular cartouche for card backs
   * 'emboss'    — subtle blind-debossed house seal pressed into the dice tray felt
   * 'die-pip'   — crisp stamped interlocking RR mark for the d6 1-face or d2 obverse
   */
  variant?: 'medallion' | 'emboss' | 'die-pip';
  /** Optional accent ring tint (e.g. deck-matched deep ink behind the card back seal) */
  backingColor?: string;
  /** Ink override for die-pip variant */
  inkColor?: string;
  /** Highlight cut color for die-pip recessed bevel */
  cutColor?: string;
  className?: string;
}

/**
 * Shared Riffleroller™ interlocking serif "RR" maker's mark used across all four
 * card backs, the felt dice tray center seal, and stamped house dice faces.
 */
export const RRMonogramMark: React.FC<RRMonogramMarkProps> = ({
  variant = 'medallion',
  backingColor = 'rgba(12, 22, 18, 0.86)',
  inkColor = '#D4AF6A',
  cutColor = 'rgba(0,0,0,0.45)',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const goldId = `rr-gold-${uid}`;
  const goldSoftId = `rr-gold-soft-${uid}`;

  if (variant === 'die-pip') {
    return (
      <svg
        viewBox="0 0 64 64"
        className={className}
        aria-hidden="true"
        fill="none"
      >
        <g transform="translate(-0.5, -0.7)" opacity="0.58">
          <text
            x="25.5"
            y="43"
            textAnchor="middle"
            fill={cutColor}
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
            fill={cutColor}
            fontFamily="Cormorant Garamond, Playfair Display, Georgia, serif"
            fontWeight="700"
            fontSize="36"
          >
            R
          </text>
        </g>
        <circle
          cx="32"
          cy="32"
          r="25"
          stroke={inkColor}
          strokeWidth="2.1"
          opacity="0.72"
        />
        <text
          x="25.5"
          y="43"
          textAnchor="middle"
          fill={inkColor}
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
          fill={inkColor}
          fontFamily="Cormorant Garamond, Playfair Display, Georgia, serif"
          fontWeight="700"
          fontSize="36"
        >
          R
        </text>
      </svg>
    );
  }

  if (variant === 'emboss') {
    return (
      <svg
        viewBox="0 0 220 220"
        className={className}
        aria-hidden="true"
        fill="none"
      >
        {/* Outer double hairline ring pressed into the wool felt */}
        <circle cx="110" cy="110" r="98" stroke="rgba(0,0,0,0.42)" strokeWidth="1.6" />
        <circle cx="110" cy="111.2" r="98" stroke="rgba(232,199,127,0.16)" strokeWidth="0.9" />
        <circle cx="110" cy="110" r="88" stroke="rgba(232,199,127,0.14)" strokeWidth="1" strokeDasharray="3 5" />
        <circle cx="110" cy="110" r="78" stroke="rgba(0,0,0,0.34)" strokeWidth="1.1" />
        <circle cx="110" cy="111" r="78" stroke="rgba(232,199,127,0.12)" strokeWidth="0.8" />

        {/* Subtle cardinal diamond ticks */}
        <path d="M110 18 L113.5 23 L110 28 L106.5 23 Z" fill="rgba(232,199,127,0.18)" />
        <path d="M110 192 L113.5 197 L110 202 L106.5 197 Z" fill="rgba(232,199,127,0.18)" />
        <path d="M18 110 L23 113.5 L28 110 L23 106.5 Z" fill="rgba(232,199,127,0.18)" />
        <path d="M192 110 L197 113.5 L202 110 L197 106.5 Z" fill="rgba(232,199,127,0.18)" />

        {/* Blind-debossed interlocking RR serif monogram */}
        <g transform="translate(0, -1.2)">
          <text
            x="92"
            y="129"
            textAnchor="middle"
            fill="rgba(0,0,0,0.44)"
            fontFamily="Cormorant Garamond, Playfair Display, Georgia, serif"
            fontWeight="700"
            fontSize="82"
          >
            R
          </text>
          <text
            x="128"
            y="141"
            textAnchor="middle"
            fill="rgba(0,0,0,0.44)"
            fontFamily="Cormorant Garamond, Playfair Display, Georgia, serif"
            fontWeight="700"
            fontSize="82"
          >
            R
          </text>
        </g>
        <g transform="translate(0, 0.8)">
          <text
            x="92"
            y="129"
            textAnchor="middle"
            fill="rgba(236,204,136,0.16)"
            fontFamily="Cormorant Garamond, Playfair Display, Georgia, serif"
            fontWeight="700"
            fontSize="82"
          >
            R
          </text>
          <text
            x="128"
            y="141"
            textAnchor="middle"
            fill="rgba(236,204,136,0.16)"
            fontFamily="Cormorant Garamond, Playfair Display, Georgia, serif"
            fontWeight="700"
            fontSize="82"
          >
            R
          </text>
        </g>

        {/* Quiet curved house flourish below */}
        <path
          d="M78 164 Q110 176 142 164"
          stroke="rgba(232,199,127,0.18)"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <text
          x="110"
          y="181"
          textAnchor="middle"
          fill="rgba(232,199,127,0.18)"
          fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
          fontSize="7.5"
          letterSpacing="3.4"
        >
          RIFFLEROLLER
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 88 88"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <defs>
        <linearGradient id={goldId} x1="12%" y1="8%" x2="88%" y2="92%">
          <stop offset="0%" stopColor="#E9D196" />
          <stop offset="35%" stopColor="#C8A054" />
          <stop offset="70%" stopColor="#8E692A" />
          <stop offset="100%" stopColor="#DFC07D" />
        </linearGradient>
        <linearGradient id={goldSoftId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F4E3B4" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#9C7634" stopOpacity="0.82" />
        </linearGradient>
      </defs>

      {/* Dark ink enamel cartouche backing */}
      <circle cx="44" cy="44" r="39" fill={backingColor} />
      {/* Outer beveled antique-gold ring */}
      <circle cx="44" cy="44" r="39" stroke={`url(#${goldId})`} strokeWidth="2.1" />
      {/* Inner delicate rope/dotted hairline */}
      <circle
        cx="44"
        cy="44"
        r="34"
        stroke={`url(#${goldSoftId})`}
        strokeWidth="0.9"
        strokeDasharray="1.8 2.4"
        opacity="0.85"
      />
      <circle cx="44" cy="44" r="30.5" stroke={`url(#${goldId})`} strokeWidth="0.85" opacity="0.68" />

      {/* Four tiny compass diamond pips */}
      <path d="M44 8.5 L46.2 11.2 L44 13.9 L41.8 11.2 Z" fill={`url(#${goldId})`} />
      <path d="M44 74.1 L46.2 76.8 L44 79.5 L41.8 76.8 Z" fill={`url(#${goldId})`} />
      <path d="M8.5 44 L11.2 41.8 L13.9 44 L11.2 46.2 Z" fill={`url(#${goldId})`} />
      <path d="M74.1 44 L76.8 41.8 L79.5 44 L76.8 46.2 Z" fill={`url(#${goldId})`} />

      {/* Engraved shadow beneath interlocking monogram */}
      <g opacity="0.62" transform="translate(0.7, 1.0)">
        <text
          x="36"
          y="53.5"
          textAnchor="middle"
          fill="#070503"
          fontFamily="Cormorant Garamond, Playfair Display, Georgia, serif"
          fontWeight="700"
          fontSize="36"
        >
          R
        </text>
        <text
          x="52"
          y="58.5"
          textAnchor="middle"
          fill="#070503"
          fontFamily="Cormorant Garamond, Playfair Display, Georgia, serif"
          fontWeight="700"
          fontSize="36"
        >
          R
        </text>
      </g>

      {/* Primary interlocking antique-gold RR serif monogram */}
      <text
        x="36"
        y="53.5"
        textAnchor="middle"
        fill={`url(#${goldId})`}
        stroke="#2B1D08"
        strokeWidth="0.35"
        fontFamily="Cormorant Garamond, Playfair Display, Georgia, serif"
        fontWeight="700"
        fontSize="36"
      >
        R
      </text>
      <text
        x="52"
        y="58.5"
        textAnchor="middle"
        fill={`url(#${goldId})`}
        stroke="#2B1D08"
        strokeWidth="0.35"
        fontFamily="Cormorant Garamond, Playfair Display, Georgia, serif"
        fontWeight="700"
        fontSize="36"
      >
        R
      </text>
    </svg>
  );
};
