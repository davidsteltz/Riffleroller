import React, { useId } from 'react';
import rrCipherFoil from '../assets/images/rr_cipher_exact_foil.png';
import rrCipherMask from '../assets/images/rr_cipher_exact_mask.png';
import rrMonogramWaxSeal from '../assets/images/rr_monogram_wax_seal.webp';
import rrMonogramHeroChiseled from '../assets/images/rr_monogram_hero_chiseled.webp';
import rrMonogramGoldFoil from '../assets/images/rr_monogram_gold_foil.webp';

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
 * Supports tone="chiseled" for chiseled 3D facet ridges and filigree bevels.
 */
export const RRVectorMonogram: React.FC<{
  tone?: 'foil' | 'chiseled' | 'current';
  foilGlint?: boolean;
  className?: string;
}> = ({ tone = 'foil', foilGlint = false, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `rr-vec-gold-${uid}`;
  const chiseledGradId = `rr-vec-chiseled-${uid}`;
  const maskId = `rr-vec-weave-${uid}`;
  const glintId = `rr-vec-glint-${uid}`;
  const ridgeMaskId = `rr-vec-ridge-${uid}`;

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
        {tone === 'chiseled' && (
          <linearGradient id={chiseledGradId} x1="12%" y1="6%" x2="88%" y2="94%">
            <stop offset="0%" stopColor="#FFF4D6" />
            <stop offset="18%" stopColor="#E6C075" />
            <stop offset="42%" stopColor="#8A5C1E" />
            <stop offset="70%" stopColor="#F3D58C" />
            <stop offset="88%" stopColor="#A6782B" />
            <stop offset="100%" stopColor="#674413" />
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

        {tone === 'chiseled' && (
          <clipPath id={ridgeMaskId}>
            <path d={RR_VECTOR_LEFT_D} />
            <path d={RR_VECTOR_RIGHT_D} />
            <path d={RR_VECTOR_FRONT_D} />
          </clipPath>
        )}
      </defs>

      <g mask={`url(#${maskId})`}>
        <rect
          width="282"
          height="309"
          fill={
            tone === 'chiseled'
              ? `url(#${chiseledGradId})`
              : tone === 'foil'
                ? `url(#${gradId})`
                : 'currentColor'
          }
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

      {/* Chiseled Center-Spine Ridges & Bevel Light Lines for tone="chiseled" */}
      {tone === 'chiseled' && (
        <g clipPath={`url(#${ridgeMaskId})`} pointerEvents="none">
          {/* Left R stem center facet line */}
          <line
            x1="53"
            y1="75"
            x2="53"
            y2="228"
            stroke="#FFF4D6"
            strokeWidth="1.6"
            strokeOpacity="0.82"
          />
          <line
            x1="54.4"
            y1="75"
            x2="54.4"
            y2="228"
            stroke="#4A2F0B"
            strokeWidth="1.4"
            strokeOpacity="0.75"
          />
          {/* Left R diamond spur chiseled facet cross */}
          <line x1="31" y1="149" x2="63" y2="149" stroke="#FFF7E0" strokeWidth="1.6" />
          <line x1="31" y1="149" x2="53" y2="137" stroke="#FFF7E0" strokeWidth="1.2" />
          <line x1="31" y1="149" x2="53" y2="161" stroke="#462C0B" strokeWidth="1.2" />

          {/* Front R vertical stem center ridge */}
          <line
            x1="106"
            y1="45"
            x2="106"
            y2="260"
            stroke="#FFF4D6"
            strokeWidth="1.8"
            strokeOpacity="0.9"
          />
          <line
            x1="107.5"
            y1="45"
            x2="107.5"
            y2="260"
            stroke="#3B2308"
            strokeWidth="1.6"
            strokeOpacity="0.82"
          />

          {/* Front R bowl arch center ridge */}
          <path
            d="M 106,31 C 145,18 183,44 182,76 C 180,105 162,130 128,142"
            fill="none"
            stroke="#FFF7E0"
            strokeWidth="1.6"
            strokeOpacity="0.85"
          />
          <path
            d="M 107.5,32.5 C 146.5,19.5 184.5,45.5 183.5,77.5 C 181.5,106.5 163.5,131.5 129.5,143.5"
            fill="none"
            stroke="#4A2F0B"
            strokeWidth="1.4"
            strokeOpacity="0.7"
          />

          {/* Front R sweeping leg center ridge */}
          <path
            d="M 128,154 C 152,185 166,218 190,260 C 205,286 220,285 228,272"
            fill="none"
            stroke="#FFF7E0"
            strokeWidth="1.6"
            strokeOpacity="0.85"
          />
          <path
            d="M 129.5,155.5 C 153.5,186.5 167.5,219.5 191.5,261.5 C 206.5,287.5 221.5,286.5 229.5,273.5"
            fill="none"
            stroke="#462C0B"
            strokeWidth="1.4"
            strokeOpacity="0.75"
          />
        </g>
      )}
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
   * 'chiseled'    — bespoke 3D metallic relief emblem with faceted bevels, burnished antique
   *                 gold reflections, and hand-engraved filigree (for the grand Hero vestibule)
   * 'wax-seal'    — authentic molten golden wax seal medallion with tactile irregular rim
   *                 and soft paper cast shadow (for chapbooks, broadside colophons, certificates)
   * 'foil'        — hot-stamped gold foil monogram with micro-embossed grain (for ledger folios,
   *                 table headers, and cards)
   * 'seal' / 'shield' / 'medallion' — compact hot-stamped antique gold-foil circular seal
   * 'card-deboss' — recessed letterpress RR impression pressed flush into card backs
   * 'emboss'      — subtle blind-debossed circular RR seal pressed into the dice tray felt
   * 'die-pip'     — compact exact RR cipher tinted with inkColor
   */
  variant?:
    | 'chiseled'
    | 'wax-seal'
    | 'foil'
    | 'seal'
    | 'shield'
    | 'medallion'
    | 'card-deboss'
    | 'emboss'
    | 'die-pip';
  /** Deep enamel tint inside the seal behind the stamped gold-foil cipher */
  backingColor?: string;
  /** Ink override for die-pip variant */
  inkColor?: string;
  /** Surface context for seal/wax/foil variants — 'paper' softens shadow into a cotton-pressed impression */
  surface?: 'dark' | 'paper';
  /** Activates subtle arrival & hover specular sheen masked strictly to the monogram silhouette */
  foilGlint?: boolean;
  className?: string;
}

/**
 * Shared Riffleroller™ house monogram mark supporting authentic chiseled 3D metallic relief,
 * molten golden wax seals, hot gold foil impressions, and card-back debossing.
 */
export const RRMonogramMark: React.FC<RRMonogramMarkProps> = ({
  variant = 'seal',
  backingColor = '#0E241C',
  inkColor = '#D4AF6A',
  surface = 'dark',
  foilGlint = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const foilId = `rr-foil-${uid}`;
  const foilSheenId = `rr-foil-sheen-${uid}`;

  if (variant === 'chiseled') {
    const maskStyle: React.CSSProperties = {
      WebkitMaskImage: `url(${rrMonogramHeroChiseled})`,
      maskImage: `url(${rrMonogramHeroChiseled})`,
      WebkitMaskSize: 'contain',
      maskSize: 'contain',
      WebkitMaskRepeat: 'no-repeat',
      maskRepeat: 'no-repeat',
      WebkitMaskPosition: 'center',
      maskPosition: 'center',
    };
    return (
      <span
        aria-hidden="true"
        className={`relative inline-flex aspect-[974/1026] items-center justify-center shrink-0 select-none ${className}`}
      >
        <img
          src={rrMonogramHeroChiseled}
          alt=""
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          className={`h-full w-full object-contain transition-transform duration-300 ${
            surface === 'paper'
              ? 'drop-shadow-[0_6px_14px_rgba(44,28,10,0.34)]'
              : 'drop-shadow-[0_8px_18px_rgba(0,0,0,0.78)]'
          }`}
        />
        {foilGlint && (
          <span
            aria-hidden="true"
            style={maskStyle}
            className="pointer-events-none absolute inset-0 overflow-hidden mix-blend-screen"
          >
            <span
              className="rr-foil-glint-raster absolute -inset-y-4 left-0 w-[56%]"
              style={{
                background:
                  'linear-gradient(90deg, rgba(255,248,220,0) 0%, rgba(255,246,214,0.68) 50%, rgba(255,248,220,0) 100%)',
              }}
            />
          </span>
        )}
      </span>
    );
  }

  if (variant === 'wax-seal') {
    return (
      <span
        aria-hidden="true"
        className={`relative inline-flex aspect-[439/437] items-center justify-center shrink-0 select-none ${className}`}
      >
        <img
          src={rrMonogramWaxSeal}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          className={`h-full w-full object-contain transition-transform duration-300 ${
            surface === 'paper'
              ? 'drop-shadow-[0_4px_10px_rgba(44,26,10,0.38)]'
              : 'drop-shadow-[0_7px_16px_rgba(0,0,0,0.68)]'
          }`}
        />
      </span>
    );
  }

  if (variant === 'foil') {
    const maskStyle: React.CSSProperties = {
      WebkitMaskImage: `url(${rrMonogramGoldFoil})`,
      maskImage: `url(${rrMonogramGoldFoil})`,
      WebkitMaskSize: 'contain',
      maskSize: 'contain',
      WebkitMaskRepeat: 'no-repeat',
      maskRepeat: 'no-repeat',
      WebkitMaskPosition: 'center',
      maskPosition: 'center',
    };
    return (
      <span
        aria-hidden="true"
        className={`relative inline-flex aspect-[384/391] items-center justify-center shrink-0 select-none ${className}`}
      >
        <img
          src={rrMonogramGoldFoil}
          alt=""
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          className={`h-full w-full object-contain transition-transform duration-300 ${
            surface === 'paper'
              ? 'drop-shadow-[0_2px_6px_rgba(48,32,12,0.34)]'
              : 'drop-shadow-[0_3px_8px_rgba(0,0,0,0.65)]'
          }`}
        />
        {foilGlint && (
          <span
            aria-hidden="true"
            style={maskStyle}
            className="pointer-events-none absolute inset-0 overflow-hidden mix-blend-screen"
          >
            <span
              className="rr-foil-glint-raster absolute -inset-y-4 left-0 w-[56%]"
              style={{
                background:
                  'linear-gradient(90deg, rgba(255,248,220,0) 0%, rgba(255,246,214,0.72) 50%, rgba(255,248,220,0) 100%)',
              }}
            />
          </span>
        )}
      </span>
    );
  }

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
    const isLight = surface === 'paper';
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
            <stop offset="0%" stopColor={isLight ? '#4A3818' : '#000000'} stopOpacity="0" />
            <stop offset="62%" stopColor={isLight ? '#4A3818' : '#000000'} stopOpacity={isLight ? '0.07' : '0.10'} />
            <stop offset="88%" stopColor={isLight ? '#4A3818' : '#000000'} stopOpacity={isLight ? '0.18' : '0.28'} />
            <stop offset="100%" stopColor={isLight ? '#3A2A10' : '#000000'} stopOpacity={isLight ? '0.30' : '0.46'} />
          </radialGradient>

          {/* Soft inner edge shading matching 135deg upper-left card light */}
          <linearGradient id={rimShadeId} x1="12%" y1="10%" x2="88%" y2="90%">
            <stop offset="0%" stopColor={isLight ? '#4A3818' : '#000000'} stopOpacity={isLight ? '0.30' : '0.48'} />
            <stop offset="50%" stopColor="#000000" stopOpacity="0.04" />
            <stop offset="100%" stopColor={isLight ? '#FFFDF4' : '#DFC484'} stopOpacity={isLight ? '0.45' : '0.20'} />
          </linearGradient>

          {/* Matte outer paper lip — whisper-subtle lower-right catchlight, no bright gloss */}
          <linearGradient id={lipCatchId} x1="10%" y1="10%" x2="90%" y2="90%">
            <stop offset="0%" stopColor={isLight ? '#5C4620' : '#000000'} stopOpacity={isLight ? '0.26' : '0.34'} />
            <stop offset="52%" stopColor="#000000" stopOpacity="0.03" />
            <stop offset="84%" stopColor={isLight ? '#B6954C' : '#CBB070'} stopOpacity="0.22" />
            <stop offset="100%" stopColor={isLight ? '#FFFDF4' : '#E6CF96'} stopOpacity={isLight ? '0.52' : '0.28'} />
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
            <stop offset="0%" stopColor={isLight ? '#4A3818' : '#000000'} stopOpacity={isLight ? '0.14' : '0.22'} />
            <stop offset="52%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor={isLight ? '#FFFDF6' : '#EBD6A0'} stopOpacity={isLight ? '0.18' : '0.08'} />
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
          <circle cx="50" cy="50" r="45.5" fill={backingColor} fillOpacity={isLight ? '0.94' : '0.86'} />

          {/* Gentle concave shading */}
          <circle cx="50" cy="50" r="45.5" fill={`url(#${pitShadowId})`} />

          {/* Feathered top-left cast shadow inside the pressed cavity (soft, zero hard bezel) */}
          <circle
            cx="50"
            cy="50"
            r="46.8"
            stroke={isLight ? 'rgba(66,48,20,0.34)' : 'rgba(0,0,0,0.58)'}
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
            stroke={isLight ? 'rgba(74,56,24,0.28)' : 'rgba(0,0,0,0.34)'}
            strokeWidth="1.2"
            transform="translate(-0.45, -0.55)"
          />
          <circle
            cx="50"
            cy="50"
            r="40.2"
            stroke={`url(#${glyphFoilId})`}
            strokeWidth="1.0"
            strokeOpacity={isLight ? '0.84' : '0.72'}
          />

          {/* Hot-stamped embossed antique gold-foil RR pressed into the floor of the dyed stock */}
          <image
            href={rrMonogramGoldFoil}
            x="17.5"
            y="16.5"
            width="65"
            height="66.2"
            preserveAspectRatio="xMidYMid meet"
            opacity="0.93"
            style={{
              filter: isLight
                ? 'drop-shadow(-0.5px -0.6px 0.4px rgba(60,42,16,0.42)) drop-shadow(0.5px 0.6px 0.4px rgba(255,252,240,0.55))'
                : 'drop-shadow(-0.6px -0.8px 0.5px rgba(0,0,0,0.68)) drop-shadow(0.5px 0.6px 0.4px rgba(240,220,166,0.22))',
            }}
          />

          {/* Gentle cavity light falloff unifying the embossed foil with the recessed stock */}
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
