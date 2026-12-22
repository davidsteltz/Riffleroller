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
  x = 16.5,
  y = 20.5,
  width = 67,
  height = 73.4,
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
   * 'shield'    — compact hot-stamped antique gold-foil escutcheon shield carrying
   *               the exact interlocking RR cipher extracted from the Ace of Spades
   * 'medallion' — alias kept for backwards compatibility (renders 'shield')
   * 'emboss'    — subtle blind-debossed RR shield seal pressed into the dice tray felt
   * 'die-pip'   — compact exact RR cipher tinted with inkColor
   */
  variant?: 'shield' | 'medallion' | 'emboss' | 'die-pip';
  /** Deep enamel tint inside the shield behind the stamped gold-foil cipher */
  backingColor?: string;
  /** Ink override for die-pip variant */
  inkColor?: string;
  className?: string;
}

/**
 * Exact concave-top heraldic escutcheon matching the shield proportions and
 * silhouette at the base of the Standard 52 Ace of Spades (viewBox 0 0 100 124).
 */
const SHIELD_OUTER_PATH =
  'M50 3 C37 14, 21 20.5, 4 19.5 C10 35, 9 58, 11 76 C13 94, 30 109, 50 121 C70 109, 87 94, 89 76 C91 58, 90 35, 96 19.5 C79 20.5, 63 14, 50 3 Z';
const SHIELD_INNER_PATH =
  'M50 11.2 C38.8 20.8, 24.5 26.2, 12.2 25.5 C16.8 39, 16.2 59, 18 75 C19.8 90.2, 34 102.5, 50 112.8 C66 102.5, 80.2 90.2, 82 75 C83.8 59, 83.2 39, 87.8 25.5 C75.5 26.2, 61.2 20.8, 50 11.2 Z';

/**
 * Shared Riffleroller™ heraldic escutcheon shield & exact Ace of Spades
 * interlocking "RR" cipher.
 */
export const RRMonogramMark: React.FC<RRMonogramMarkProps> = ({
  variant = 'shield',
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
        viewBox="12 16 76 82"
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
        viewBox="0 0 120 144"
        className={className}
        aria-hidden="true"
        fill="none"
      >
        <g transform="translate(10, 6)">
          {/* Subtle blind-debossed shield perimeter pressed into the wool felt */}
          <path
            d={SHIELD_OUTER_PATH}
            stroke="rgba(0,0,0,0.46)"
            strokeWidth="2.4"
            strokeLinejoin="round"
            transform="translate(0, -0.8)"
          />
          <path
            d={SHIELD_OUTER_PATH}
            stroke="rgba(232,199,127,0.19)"
            strokeWidth="1.2"
            strokeLinejoin="round"
            transform="translate(0, 0.9)"
          />
          <path
            d={SHIELD_INNER_PATH}
            stroke="rgba(0,0,0,0.34)"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d={SHIELD_INNER_PATH}
            stroke="rgba(232,199,127,0.14)"
            strokeWidth="0.9"
            strokeLinejoin="round"
            transform="translate(0, 0.7)"
          />

          {/* Debossed shadow + whisper-gold ridge of the EXACT Ace of Spades RR cipher */}
          <g transform="translate(0, -0.9)" opacity="0.46">
            <RRCipherGlyph x={17} y={24} width={66} height={72.3} fill="rgba(0,0,0,0.9)" />
          </g>
          <g transform="translate(0, 0.85)" opacity="0.24">
            <RRCipherGlyph x={17} y={24} width={66} height={72.3} fill="#ECCE8A" />
          </g>
        </g>

        <text
          x="60"
          y="138"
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

  // 'shield' (and legacy 'medallion' alias) — hot-stamped antique gold-foil escutcheon
  return (
    <svg
      viewBox="0 0 100 124"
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

      {/* Subtle debossed plate cavity shadow around the stamped shield */}
      <path
        d={SHIELD_OUTER_PATH}
        fill="rgba(0,0,0,0.46)"
        transform="translate(0, 1.4)"
      />

      {/* Deep deck-matched enamel cavity inside the shield */}
      <path d={SHIELD_OUTER_PATH} fill={backingColor} />

      {/* Crisp dark rim + outer hot-stamped antique gold foil rim */}
      <path
        d={SHIELD_OUTER_PATH}
        stroke="#1C1204"
        strokeWidth="4.6"
        strokeLinejoin="round"
      />
      <path
        d={SHIELD_OUTER_PATH}
        stroke={`url(#${foilId})`}
        strokeWidth="3.0"
        strokeLinejoin="round"
      />

      {/* Dark recessed stamp groove & fine inner hairline border */}
      <path
        d={SHIELD_INNER_PATH}
        stroke="rgba(10,7,2,0.78)"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path
        d={SHIELD_INNER_PATH}
        stroke={`url(#${foilId})`}
        strokeWidth="1.45"
        strokeLinejoin="round"
      />

      {/* Diagonal press sheen inside shield recess */}
      <path d={SHIELD_INNER_PATH} fill={`url(#${foilSheenId})`} />

      {/* Exact interlocking RR cipher extracted directly from the Standard Ace of Spades */}
      <image
        href={rrCipherFoil}
        x="17"
        y="24"
        width="66"
        height="72.3"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
};
