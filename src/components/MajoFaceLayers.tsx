import React from 'react';

export type MajoFaceVariant = 'ace' | 'court' | 'pip' | 'joker';

/**
 * Strictly additive Layer 4 outer perimeter antique-brass & Granada carmine micro-detail
 * exclusively for Majo (`spanish`, Baraja 48) face cards.
 *
 * Designed around two hard geometry constraints:
 * 1. Never touches or crosses the authentic Iberian 'la pinta' border breaks centered at
 *    the top and bottom edges (0 Oros, 1 Copas, 2 Espadas, 3 Bastos).
 * 2. Leaves wide breathing room around corner numerals, suit glyphs, suit word headers,
 *    court cartouches, and Joker nameplates so zero existing element is shifted or obscured.
 */
export const MajoOuterChrome: React.FC<{ variant: MajoFaceVariant }> = ({ variant }) => {
  const isJoker = variant === 'joker';
  const railOpacity = variant === 'court' ? 0.34 : isJoker ? 0.38 : 0.32;

  return (
    <svg
      data-layer="4"
      data-layer-label="Frame, indices & orientation"
      data-majo-chrome={variant}
      viewBox="0 0 120 180"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[15] h-full w-full select-none"
    >
      {/* Ultra-fine antique-brass perimeter rails clear of headers, footers & la pinta zones */}
      <g
        fill="none"
        stroke="#A87C32"
        strokeWidth="0.55"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        opacity={railOpacity}
      >
        {isJoker ? (
          <>
            <path d="M2.5 24 V85.5 M2.5 94.5 V156" />
            <path d="M117.5 24 V85.5 M117.5 94.5 V156" />
            <path d="M12 2.5 H54.5 M65.5 2.5 H108" />
            <path d="M12 177.5 H54.5 M65.5 177.5 H108" />
          </>
        ) : (
          <>
            {/* Side register rails strictly between header and footer bands */}
            <path
              d={
                variant === 'court'
                  ? 'M2.2 38 V85.2 M2.2 94.8 V142'
                  : 'M2.2 36 V85.2 M2.2 94.8 V144'
              }
            />
            <path
              d={
                variant === 'court'
                  ? 'M117.8 38 V85.2 M117.8 94.8 V142'
                  : 'M117.8 36 V85.2 M117.8 94.8 V144'
              }
            />
          </>
        )}
      </g>

      {/* Restrained 180°-symmetrical Granada carmine & antique-brass side diamond clasps */}
      <g>
        <path
          d={isJoker ? 'M1.4 90 L2.5 87.6 L3.6 90 L2.5 92.4 Z' : 'M1.1 90 L2.2 87.7 L3.3 90 L2.2 92.3 Z'}
          fill="#6B151B"
          fillOpacity="0.58"
          stroke="#B48836"
          strokeWidth="0.45"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={
            isJoker
              ? 'M116.4 90 L117.5 87.6 L118.6 90 L117.5 92.4 Z'
              : 'M116.7 90 L117.8 87.7 L118.9 90 L117.8 92.3 Z'
          }
          fill="#6B151B"
          fillOpacity="0.58"
          stroke="#B48836"
          strokeWidth="0.45"
          vectorEffect="non-scaling-stroke"
        />
      </g>

      {/* Top/bottom cardinal diamond clasps ONLY on Jokers (no la pinta breaks) */}
      {isJoker && (
        <g>
          <path
            d="M60 1.2 L62.4 2.5 L60 3.8 L57.6 2.5 Z"
            fill="#6B151B"
            fillOpacity="0.58"
            stroke="#B48836"
            strokeWidth="0.5"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M60 176.2 L62.4 177.5 L60 178.8 L57.6 177.5 Z"
            fill="#6B151B"
            fillOpacity="0.58"
            stroke="#B48836"
            strokeWidth="0.5"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      )}

      {/* Whisper-fine antique-brass dot terminals capping the side rails */}
      <g fill="#B48836" fillOpacity="0.52">
        {isJoker ? (
          <>
            <circle cx="109.2" cy="2.5" r="0.65" />
            <circle cx="117.5" cy="10.8" r="0.65" />
            <circle cx="10.8" cy="177.5" r="0.65" />
            <circle cx="2.5" cy="169.2" r="0.65" />
          </>
        ) : (
          <>
            <circle cx="2.2" cy={variant === 'court' ? 36.8 : 34.8} r="0.6" />
            <circle cx="2.2" cy={variant === 'court' ? 143.2 : 145.2} r="0.6" />
            <circle cx="117.8" cy={variant === 'court' ? 36.8 : 34.8} r="0.6" />
            <circle cx="117.8" cy={variant === 'court' ? 143.2 : 145.2} r="0.6" />
          </>
        )}
      </g>
    </svg>
  );
};

/**
 * Strictly additive Layer 4 inner miter corners & Mudéjar diamond corner ticks
 * for Majo (`spanish`, Baraja 48) Number Pips (2–9).
 *
 * Aces already carry `SpanishAceEngravingMat` (crosshatching + double brass rules + lozenges),
 * Courts inherit `CourtPortraitFrame`, and Jokers inherit an inset gilt frame—so this attaches
 * exclusively to the number-pip field where the frame was previously plain double hairlines.
 */
export const MajoInnerPipChrome: React.FC = () => (
  <svg
    data-layer="4"
    data-layer-label="Frame, indices & orientation"
    data-majo-inner-chrome="pip"
    viewBox="0 0 100 100"
    preserveAspectRatio="none"
    aria-hidden="true"
    className="pointer-events-none absolute inset-[2px] h-[calc(100%-4px)] w-[calc(100%-4px)] select-none"
  >
    {/* Subtle Granada carmine hairline backing echoing Pass 1 deboss separation */}
    <g
      fill="none"
      stroke="#5A141A"
      strokeOpacity="0.22"
      strokeWidth="1.35"
      vectorEffect="non-scaling-stroke"
      strokeLinecap="square"
    >
      <path d="M0 7.2 V0 H7.2" />
      <path d="M92.8 0 H100 V7.2" />
      <path d="M0 92.8 V100 H7.2" />
      <path d="M92.8 100 H100 V92.8" />
    </g>

    {/* Crisp antique-brass corner miter rule seated on the existing inner box */}
    <g
      fill="none"
      stroke="#B0873D"
      strokeOpacity="0.52"
      strokeWidth="0.72"
      vectorEffect="non-scaling-stroke"
      strokeLinecap="square"
    >
      <path d="M0 7.2 V0 H7.2" />
      <path d="M92.8 0 H100 V7.2" />
      <path d="M0 92.8 V100 H7.2" />
      <path d="M92.8 100 H100 V92.8" />
    </g>

    {/* Micro 4-corner carmine-and-brass Mudéjar diamond ticks inside outer 4% margin */}
    <g
      fill="#6B151B"
      fillOpacity="0.38"
      stroke="#B48836"
      strokeOpacity="0.52"
      strokeWidth="0.45"
      vectorEffect="non-scaling-stroke"
    >
      <path d="M3.1 1.9 L4.3 3.1 L3.1 4.3 L1.9 3.1 Z" />
      <path d="M96.9 1.9 L98.1 3.1 L96.9 4.3 L95.7 3.1 Z" />
      <path d="M3.1 95.7 L4.3 96.9 L3.1 98.1 L1.9 96.9 Z" />
      <path d="M96.9 95.7 L98.1 96.9 L96.9 98.1 L95.7 96.9 Z" />
    </g>
  </svg>
);

/**
 * Strictly additive Layer 5 non-destructive rag-paper & soft-light sheen overlay
 * exclusively for Majo (`spanish`, Baraja 48) face cards.
 *
 * Uses a restrained warm-vellum upper-left highlight fading to a barely perceptible
 * Granada carmine-sepia lower-right falloff in `soft-light` mode so existing artwork
 * hues, suit pips, court linework, and corner indices stay completely unaltered.
 */
export const MajoSheenOverlay: React.FC = () => (
  <div
    data-layer="5"
    data-layer-label="Textural sheen & overlays"
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 z-[25] rounded-[inherit]"
    style={{
      backgroundImage:
        'linear-gradient(128deg, rgba(255,248,232,0.12) 0%, rgba(255,248,232,0.0) 36%, rgba(92,24,28,0.02) 70%, rgba(76,18,22,0.055) 100%)',
      mixBlendMode: 'soft-light',
    }}
  />
);
