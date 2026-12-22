import React, { useId } from 'react';
import rrCipherFoil from '../assets/images/rr_cipher_exact_foil.png';
import rrCipherMask from '../assets/images/rr_cipher_exact_mask.png';

const RR_VECTOR_LEFT_D =
  'M 43,84 C 41,68 30,62 18,67 C 11,69 10,60 18,54 C 31,45 48,52 56,67 C 66,47 84,37 105,35 C 129,33 152,38 171,50 L 163,63 C 146,52 127,48 107,50 C 84,52 67,65 63,86 L 63,142 C 73,144 85,144 97,142 L 97,158 C 85,156 72,156 63,159 L 63,218 C 64,233 72,243 85,244 C 93,245 94,254 86,257 C 73,261 59,254 52,238 C 44,253 29,258 15,250 C 8,246 9,237 17,236 C 30,235 40,224 43,206 L 43,164 C 40,156 35,152 31,149 C 35,146 40,142 43,134 Z';

const RR_VECTOR_RIGHT_D =
  'M 184,39 C 214,44 235,66 240,86 C 244,91 250,93 255,94 C 249,97 244,101 239,108 C 231,130 210,147 183,152 C 202,163 216,184 227,209 C 236,229 245,239 256,238 C 262,237 265,229 266,221 C 268,214 277,217 275,228 C 272,246 259,256 243,254 C 225,252 212,235 201,210 C 190,185 177,165 156,156 L 141,155 L 141,141 C 178,142 214,124 218,96 C 221,72 206,56 181,53 Z';

const RR_VECTOR_FRONT_D =
  'M 64,23 C 64,15 72,9 82,11 C 92,13 99,21 104,31 C 116,13 134,5 153,9 C 180,14 196,40 194,76 C 192,113 170,140 133,150 C 151,166 164,191 174,224 C 184,255 197,277 215,280 C 223,281 227,275 229,268 C 233,260 242,264 239,274 C 234,290 220,299 203,297 C 181,294 166,271 153,231 C 143,199 131,175 116,158 L 116,241 C 122,235 129,233 134,237 C 138,241 135,248 128,250 C 123,251 119,254 117,260 C 119,274 128,282 140,283 C 147,283 148,293 139,297 C 126,302 111,293 105,277 C 96,292 82,299 69,293 C 61,289 62,279 71,278 C 83,277 93,266 95,248 L 95,60 C 93,41 85,30 72,31 C 66,31 64,27 64,23 Z';

const RR_VECTOR_COUNTER_D =
  'M 116,135 C 148,125 170,104 172,76 C 173,47 161,29 144,28 C 128,27 118,41 116,64 Z';

/**
 * Clean, pure-vector SVG icon logo of the interlocking double-R monogram,
 * sculpted directly from the Ace of Spades cipher with crisp transparent
 * over/under parting gaps for pairing beside the Riffleroller™ wordmark.
 */
export const RRVectorMonogram: React.FC<{
  tone?: 'foil' | 'current';
  foilGlint?: boolean;
  className?: string;
}> = ({ tone = 'foil', foilGlint = false, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `rr-vec-gold-${uid}`;
  const maskId = `rr-vec-weave-${uid}`;
  const glintId = `rr-vec-glint-${uid}`;

  return (
    <svg
      viewBox="0 0 282 309"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        {tone === 'foil' && (
          <linearGradient id={gradId} x1="10%" y1="0%" x2="90%" y2="100%">
            <stop offset="0%" stopColor="#F7E5B4" />
            <stop offset="30%" stopColor="#D6AD5E" />
            <stop offset="62%" stopColor="#A67B31" />
            <stop offset="100%" stopColor="#E9CC87" />
          </linearGradient>
        )}
        {foilGlint && (
          <linearGradient id={glintId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFF7DC" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFF7DC" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#FFF7DC" stopOpacity="0" />
          </linearGradient>
        )}
        <mask id={maskId}>
          <rect width="282" height="309" fill="black" />
          <path fill="white" d={RR_VECTOR_LEFT_D} />
          <path fill="white" d={RR_VECTOR_RIGHT_D} />
          <path
            fill="black"
            stroke="black"
            strokeWidth="9"
            strokeLinejoin="round"
            strokeLinecap="round"
            d={RR_VECTOR_FRONT_D}
          />
          <path fill="white" d={RR_VECTOR_FRONT_D} />
          <path fill="black" d={RR_VECTOR_COUNTER_D} />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`}>
        <rect
          width="282"
          height="309"
          fill={tone === 'foil' ? `url(#${gradId})` : 'currentColor'}
        />
        {foilGlint && (
          <rect
            className="rr-foil-glint-mono"
            x="-220"
            y="-40"
            width="160"
            height="390"
            fill={`url(#${glintId})`}
            transform="skewX(-22)"
          />
        )}
      </g>
    </svg>
  );
};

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
   * 'card-deboss' — recessed letterpress RR impression pressed flush into card backs
   *                 (upper-left inner wall shadow, muted sunken foil, lower-right catchlight)
   * 'emboss'      — subtle blind-debossed circular RR seal pressed into the dice tray felt
   * 'die-pip'     — compact exact RR cipher tinted with inkColor
   */
  variant?: 'seal' | 'shield' | 'medallion' | 'card-deboss' | 'emboss' | 'die-pip';
  /** Deep enamel tint inside the seal behind the stamped gold-foil cipher */
  backingColor?: string;
  /** Ink override for die-pip variant */
  inkColor?: string;
  /** Surface context for seal variant — 'paper' softens shadow into a cotton-pressed impression */
  surface?: 'dark' | 'paper';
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
  surface = 'dark',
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

  if (variant === 'card-deboss') {
    const clipId = `rr-press-clip-${uid}`;
    const blurId = `rr-press-blur-${uid}`;
    const pitShadowId = `rr-press-pit-${uid}`;
    const rimShadeId = `rr-press-rim-${uid}`;
    const lipCatchId = `rr-press-lip-${uid}`;
    const glyphFoilId = `rr-press-glyph-${uid}`;
    const glyphShadeId = `rr-press-gshade-${uid}`;
    return (
      <svg
        viewBox="0 0 100 100"
        className={className}
        aria-hidden="true"
        fill="none"
      >
        <defs>
          <clipPath id={clipId}>
            <circle cx="50" cy="50" r="45.5" />
          </clipPath>

          <filter id={blurId} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="3.4" />
          </filter>

          {/* Soft, tonal depression falloff — keeps deck color rich rather than black */}
          <radialGradient id={pitShadowId} cx="58%" cy="60%" r="58%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0" />
            <stop offset="62%" stopColor="#000000" stopOpacity="0.10" />
            <stop offset="88%" stopColor="#000000" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.46" />
          </radialGradient>

          {/* Soft inner edge shading matching 135deg upper-left card light */}
          <linearGradient id={rimShadeId} x1="12%" y1="10%" x2="88%" y2="90%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.48" />
            <stop offset="50%" stopColor="#000000" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#DFC484" stopOpacity="0.20" />
          </linearGradient>

          {/* Matte outer paper lip — whisper-subtle lower-right catchlight, no bright gloss */}
          <linearGradient id={lipCatchId} x1="10%" y1="10%" x2="90%" y2="90%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.34" />
            <stop offset="52%" stopColor="#000000" stopOpacity="0.04" />
            <stop offset="84%" stopColor="#CBB070" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#E6CF96" stopOpacity="0.28" />
          </linearGradient>

          {/* Matte antique brass ink matched to the surrounding woodblock filigree */}
          <linearGradient id={glyphFoilId} x1="15%" y1="10%" x2="88%" y2="92%">
            <stop offset="0%" stopColor="#8E723A" />
            <stop offset="38%" stopColor="#B89956" />
            <stop offset="72%" stopColor="#CCB06C" />
            <stop offset="100%" stopColor="#A98A48" />
          </linearGradient>

          {/* Very faint top-left shadow washing softly over the pressed floor */}
          <linearGradient id={glyphShadeId} x1="12%" y1="8%" x2="88%" y2="94%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.22" />
            <stop offset="52%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#EBD6A0" stopOpacity="0.08" />
          </linearGradient>
        </defs>

        {/* Subtle matte outer impression crease (no drop shadow, no bright bezel) */}
        <circle
          cx="50"
          cy="50"
          r="46.1"
          stroke={`url(#${lipCatchId})`}
          strokeWidth="1.4"
        />

        {/* Recessed impression clipped cleanly to the circular stamp */}
        <g clipPath={`url(#${clipId})`}>
          {/* Rich dyed cardstock base — soft opacity so card texture breathes through */}
          <circle cx="50" cy="50" r="45.5" fill={backingColor} fillOpacity="0.86" />

          {/* Gentle concave shading */}
          <circle cx="50" cy="50" r="45.5" fill={`url(#${pitShadowId})`} />

          {/* Feathered top-left cast shadow inside the pressed cavity (soft, zero hard bezel) */}
          <circle
            cx="50"
            cy="50"
            r="46.8"
            stroke="rgba(0,0,0,0.58)"
            strokeWidth="6.5"
            transform="translate(2.6, 3.0)"
            filter={`url(#${blurId})`}
          />

          {/* Subtle matte pressed inner lip */}
          <circle
            cx="50"
            cy="50"
            r="44.8"
            stroke={`url(#${rimShadeId})`}
            strokeWidth="1.2"
          />

          {/* Quiet incised inner hairline ring matching filigree ink weight */}
          <circle
            cx="50"
            cy="50"
            r="40.2"
            stroke="rgba(0,0,0,0.34)"
            strokeWidth="1.2"
            transform="translate(-0.45, -0.55)"
          />
          <circle
            cx="50"
            cy="50"
            r="40.2"
            stroke={`url(#${glyphFoilId})`}
            strokeWidth="1.0"
            strokeOpacity="0.72"
          />

          {/* Exact Ace of Spades RR cipher pressed into the floor of the dyed stock */}
          <g transform="translate(-0.7, -0.85)" opacity="0.52">
            <RRCipherGlyph
              x={19.5}
              y={16.6}
              width={61}
              height={66.8}
              fill="#000000"
            />
          </g>
          <g transform="translate(0.45, 0.55)" opacity="0.16">
            <RRCipherGlyph
              x={19.5}
              y={16.6}
              width={61}
              height={66.8}
              fill="#F0DCA6"
            />
          </g>
          <RRCipherGlyph
            x={19.5}
            y={16.6}
            width={61}
            height={66.8}
            fill={`url(#${glyphFoilId})`}
            opacity={0.92}
          />

          {/* Gentle cavity light falloff unifying the cipher with the recessed stock */}
          <circle cx="50" cy="50" r="45.5" fill={`url(#${glyphShadeId})`} />
        </g>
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

      {/* Subtle debossed impression ring around the stamped circular seal */}
      {surface === 'paper' ? (
        <>
          <circle
            cx="50"
            cy="50"
            r="46.8"
            stroke="rgba(110,82,36,0.22)"
            strokeWidth="1.6"
            transform="translate(-0.4, -0.5)"
          />
          <circle
            cx="50"
            cy="50"
            r="46.8"
            stroke="rgba(255,250,238,0.72)"
            strokeWidth="1.2"
            transform="translate(0.5, 0.6)"
          />
        </>
      ) : (
        <circle
          cx="50"
          cy="50"
          r="45.5"
          fill="rgba(0,0,0,0.46)"
          transform="translate(0, 1.3)"
        />
      )}

      {/* Deep deck-matched enamel cavity inside the seal */}
      <circle cx="50" cy="50" r="45.5" fill={backingColor} />

      {/* Crisp dark rim + outer hot-stamped antique gold foil ring */}
      <circle
        cx="50"
        cy="50"
        r="45.5"
        stroke={surface === 'paper' ? '#2A1D0D' : '#1C1204'}
        strokeWidth={surface === 'paper' ? '4.2' : '5.2'}
      />
      <circle
        cx="50"
        cy="50"
        r="45.5"
        stroke={`url(#${foilId})`}
        strokeWidth={surface === 'paper' ? '3.0' : '3.8'}
      />

      {/* Fine recessed groove & inner hairline ring */}
      <circle
        cx="50"
        cy="50"
        r="39"
        stroke={surface === 'paper' ? 'rgba(18,12,4,0.62)' : 'rgba(10,7,2,0.78)'}
        strokeWidth={surface === 'paper' ? '2.1' : '2.6'}
      />
      <circle
        cx="50"
        cy="50"
        r="39"
        stroke={`url(#${foilId})`}
        strokeWidth={surface === 'paper' ? '1.35' : '1.6'}
      />

      {/* Diagonal press sheen inside recess */}
      <circle cx="50" cy="50" r="39" fill={`url(#${foilSheenId})`} />

      {/* Exact interlocking RR cipher extracted directly from the Standard Ace of Spades */}
      <image
        href={rrCipherFoil}
        x="18"
        y="14.9"
        width="64"
        height="70.2"
        preserveAspectRatio="xMidYMid meet"
      />
    </svg>
  );
};
