import React, { useId } from 'react';
import rrCipherFoil from '../assets/images/rr_cipher_exact_foil.png';
import rrCipherMask from '../assets/images/rr_cipher_exact_mask.png';

/**
 * Renders the exact interlocking "RR" cipher extracted directly from the
 * shield at the base of the Standard 52 Ace of Spades, tinted to any color via
 * an SVG alpha mask (used for the Dice Tray blind-deboss, d6 ace pip, and d2 obverse).
 */
export const RRCipherGlyph: React.FC<{
  fill: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  showShadow?: boolean;
  opacity?: number;
}> = ({
  fill,
  x = 18.5,
  y = 15,
  width = 63,
  height = 69,
  showShadow = false,
  opacity = 1,
}) => {
  const uid = useId().replace(/:/g, '');
  const maskId = `rr-exact-mask-${uid}`;

  return (
    <g opacity={opacity}>
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x={x - 2} y={y - 2} width={width + 4} height={height + 4}>
          <image
            href={rrCipherMask}
            x={x}
            y={y}
            width={width}
            height={height}
            preserveAspectRatio="xMidYMid meet"
          />
        </mask>
      </defs>
      {showShadow && (
        <g transform="translate(0.55, 1.15)" opacity="0.48">
          <rect
            x={x - 1}
            y={y - 1}
            width={width + 2}
            height={height + 2}
            fill="#070401"
            mask={`url(#${maskId})`}
          />
        </g>
      )}
      <rect
        x={x - 1}
        y={y - 1}
        width={width + 2}
        height={height + 2}
        fill={fill}
        mask={`url(#${maskId})`}
      />
    </g>
  );
};

interface RRMonogramMarkProps {
  /**
   * 'seal' / 'shield' / 'medallion' — compact hot-stamped antique gold-foil
   *                                   circular seal carrying the exact interlocking
   *                                   RR cipher from the Standard Ace of Spades
   * 'emboss'    — subtle blind-debossed circular RR seal pressed into the dice tray felt
   * 'die-pip'   — compact exact RR cipher tinted with inkColor
   */
  variant?: 'seal' | 'shield' | 'medallion' | 'emboss' | 'die-pip';
  /** Deep enamel tint inside the seal behind the stamped gold-foil cipher */
  backingColor?: string;
  /** Ink override for die-pip variant */
  inkColor?: string;
  className?: string;
}

/**
 * Shared Riffleroller™ circular house seal carrying the exact Ace of Spades
 * interlocking "RR" cipher.
 */
export const RRMonogramMark: React.FC<RRMonogramMarkProps> = ({
  variant = 'seal',
  backingColor = '#0E241C',
  inkColor = '#D4AF6A',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const foilId = `rr-foil-${uid}`;
  const foilSheenId = `rr-foil-sheen-${uid}`;

  if (variant === 'die-pip') {
    return (
      <svg
        viewBox="12 12 76 76"
        className={className}
        aria-hidden="true"
        fill="none"
      >
        <RRCipherGlyph fill={inkColor} showShadow />
      </svg>
    );
  }

  if (variant === 'emboss') {
    return (
      <svg
        viewBox="0 0 120 132"
        className={className}
        aria-hidden="true"
        fill="none"
      >
        {/* Subtle blind-debossed circular double hairline pressed into the wool felt */}
        <circle
          cx="60"
          cy="58"
          r="50"
          stroke="rgba(0,0,0,0.46)"
          strokeWidth="2.1"
          transform="translate(0, -0.7)"
        />
        <circle
          cx="60"
          cy="58"
          r="50"
          stroke="rgba(232,199,127,0.19)"
          strokeWidth="1.0"
          transform="translate(0, 0.85)"
        />
        <circle
          cx="60"
          cy="58"
          r="43.5"
          stroke="rgba(0,0,0,0.34)"
          strokeWidth="1.0"
        />
        <circle
          cx="60"
          cy="58"
          r="43.5"
          stroke="rgba(232,199,127,0.14)"
          strokeWidth="0.8"
          transform="translate(0, 0.65)"
        />

        {/* Debossed shadow + whisper-gold ridge of the EXACT Ace of Spades RR cipher */}
        <g transform="translate(0, -0.9)" opacity="0.46">
          <RRCipherGlyph x={29.5} y={24.5} width={61} height={66.8} fill="rgba(0,0,0,0.9)" />
        </g>
        <g transform="translate(0, 0.85)" opacity="0.24">
          <RRCipherGlyph x={29.5} y={24.5} width={61} height={66.8} fill="#ECCE8A" />
        </g>

        <text
          x="60"
          y="124"
          textAnchor="middle"
          fill="rgba(232,199,127,0.22)"
          fontFamily="Cinzel, Cormorant Garamond, Georgia, serif"
          fontSize="6.4"
          letterSpacing="2.8"
        >
          RIFFLEROLLER
        </text>
      </svg>
    );
  }

  // 'seal' (default) — compact hot-stamped antique gold-foil circular mark
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <defs>
        {/* Warm antique hot-stamped gold foil metallic ramp */}
        <linearGradient id={foilId} x1="12%" y1="4%" x2="88%" y2="96%">
          <stop offset="0%" stopColor="#F6E2AD" />
          <stop offset="28%" stopColor="#D2A85A" />
          <stop offset="56%" stopColor="#9C742F" />
          <stop offset="80%" stopColor="#E6C880" />
          <stop offset="100%" stopColor="#8F6726" />
        </linearGradient>

        {/* Subtle diagonal press sheen across the stamped foil recess */}
        <linearGradient id={foilSheenId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF4D2" stopOpacity="0.18" />
          <stop offset="42%" stopColor="#FFF4D2" stopOpacity="0.02" />
          <stop offset="68%" stopColor="#000000" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.26" />
        </linearGradient>
      </defs>

      {/* Subtle debossed cavity shadow around the stamped circular seal */}
      <circle
        cx="50"
        cy="50"
        r="45.5"
        fill="rgba(0,0,0,0.46)"
        transform="translate(0, 1.3)"
      />

      {/* Deep deck-matched enamel cavity inside the seal */}
      <circle cx="50" cy="50" r="45.5" fill={backingColor} />

      {/* Crisp dark rim + outer hot-stamped antique gold foil ring */}
      <circle cx="50" cy="50" r="45.5" stroke="#1C1204" strokeWidth="4.2" />
      <circle cx="50" cy="50" r="45.5" stroke={`url(#${foilId})`} strokeWidth="2.8" />

      {/* Dark recessed stamp groove & fine inner hairline ring */}
      <circle cx="50" cy="50" r="39.5" stroke="rgba(10,7,2,0.78)" strokeWidth="2.5" />
      <circle cx="50" cy="50" r="39.5" stroke={`url(#${foilId})`} strokeWidth="1.35" />

      {/* Diagonal press sheen inside recess */}
      <circle cx="50" cy="50" r="39.5" fill={`url(#${foilSheenId})`} />

      {/* Exact interlocking RR cipher extracted directly from the Standard Ace of Spades */}
      <image
        href={rrCipherFoil}
        x="21"
        y="18.2"
        width="58"
        height="63.6"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
};
