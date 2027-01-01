import React from 'react';

export type VictoriaFaceVariant = 'ace' | 'court' | 'pip' | 'joker';

/**
 * Strictly additive Layer 4 outer perimeter antique-brass & imperial-plum print micro-detail
 * exclusively for Victoria (`euchre`, Euchre 24) face cards.
 *
 * Aligns pixel-for-pixel with `OrnateCornerFlourishes`'s `viewBox="0 0 120 180"` margin
 * brackets (`x=2.5..117.5, y=2.5..177.5`), leaving wide clear zones around all corner indices,
 * headers, court ribbons, and Joker nameplate cartouches so zero existing artwork is touched.
 */
export const VictoriaOuterChrome: React.FC<{ variant: VictoriaFaceVariant }> = ({ variant }) => {
  const showSideRails = variant === 'court' || variant === 'pip' || variant === 'ace';
  const showCardinalDiamonds = variant === 'ace' || variant === 'pip' || variant === 'joker';
  const showTopBottomSegments = variant === 'ace' || variant === 'pip';

  return (
    <svg
      data-layer="4"
      data-layer-label="Frame, indices & orientation"
      data-victoria-chrome={variant}
      viewBox="0 0 120 180"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[15] h-full w-full select-none"
    >
      {/* Ultra-fine burnished antique-brass perimeter rails strictly clear of corner index zones */}
      <g
        fill="none"
        stroke="#A57B32"
        strokeWidth="0.55"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        opacity={variant === 'court' ? 0.34 : variant === 'joker' ? 0.36 : 0.32}
      >
        {showTopBottomSegments && (
          <>
            {/* Top rule gap leaves top-left index (x < 24) breathing completely free */}
            <path d="M26 2.5 H54.5 M65.5 2.5 H108" />
            {/* Bottom rule gap leaves mirrored bottom-right index (x > 96) breathing completely free */}
            <path d="M12 177.5 H54.5 M65.5 177.5 H94" />
          </>
        )}

        {showSideRails && (
          <>
            <path d={variant === 'court' ? 'M2.5 40 V85.5 M2.5 94.5 V140' : 'M2.5 36 V85.5 M2.5 94.5 V165'} />
            <path d={variant === 'court' ? 'M117.5 40 V85.5 M117.5 94.5 V140' : 'M117.5 15 V85.5 M117.5 94.5 V144'} />
          </>
        )}

        {variant === 'joker' && (
          <>
            <path d="M2.5 24 V85.5 M2.5 94.5 V156" />
            <path d="M117.5 24 V85.5 M117.5 94.5 V156" />
            <path d="M12 2.5 H54.5 M65.5 2.5 H108" />
            <path d="M12 177.5 H54.5 M65.5 177.5 H108" />
          </>
        )}
      </g>

      {/* Subtle 180°-symmetrical cardinal imperial-plum & antique-brass diamond clasps */}
      {showCardinalDiamonds && (
        <g>
          <path
            d="M60 1.2 L62.4 2.5 L60 3.8 L57.6 2.5 Z"
            fill="#2E0E36"
            fillOpacity="0.56"
            stroke="#B48B38"
            strokeWidth="0.5"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M60 176.2 L62.4 177.5 L60 178.8 L57.6 177.5 Z"
            fill="#2E0E36"
            fillOpacity="0.56"
            stroke="#B48B38"
            strokeWidth="0.5"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      )}

      {/* Subtle 180°-symmetrical mid-side imperial-plum & antique-brass clasp diamonds */}
      <g>
        <path
          d="M1.4 90 L2.5 87.8 L3.6 90 L2.5 92.2 Z"
          fill="#2E0E36"
          fillOpacity="0.52"
          stroke="#B48B38"
          strokeWidth="0.45"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M116.4 90 L117.5 87.8 L118.6 90 L117.5 92.2 Z"
          fill="#2E0E36"
          fillOpacity="0.52"
          stroke="#B48B38"
          strokeWidth="0.45"
          vectorEffect="non-scaling-stroke"
        />
      </g>

      {/* Delicate antique-brass dot terminals on the non-index corner brackets */}
      <g fill="#B48B38" fillOpacity="0.54">
        <circle cx="109.2" cy="2.5" r="0.65" />
        <circle cx="117.5" cy="10.8" r="0.65" />
        <circle cx="10.8" cy="177.5" r="0.65" />
        <circle cx="2.5" cy="169.2" r="0.65" />
      </g>
    </svg>
  );
};

/**
 * Strictly additive Layer 4 inner plate corner miter & imperial-plum/brass jewel ticks
 * for Victoria (`euchre`, Euchre 24) Aces and 9/10 Number Pips.
 *
 * Courts already inherit `CourtPortraitFrame`'s double hairline + spandrel ticks,
 * and Jokers inherit an inset gilt plate frame, so this attaches only where the inner
 * artwork frame was previously plain or single-ruled.
 */
export const VictoriaInnerFrameChrome: React.FC<{ variant: 'ace' | 'pip' }> = ({ variant }) => (
  <svg
    data-layer="4"
    data-layer-label="Frame, indices & orientation"
    data-victoria-inner-chrome={variant}
    viewBox="0 0 100 100"
    preserveAspectRatio="none"
    aria-hidden="true"
    className={`pointer-events-none absolute ${
      variant === 'ace'
        ? 'inset-[2.5px] h-[calc(100%-5px)] w-[calc(100%-5px)]'
        : 'inset-[2px] h-[calc(100%-4px)] w-[calc(100%-4px)]'
    } select-none`}
  >
    {/* Subtle imperial-plum hairline backing echoing Pass 1 deboss separation */}
    <g
      fill="none"
      stroke="#2E0E36"
      strokeOpacity={variant === 'ace' ? 0.28 : 0.24}
      strokeWidth="1.35"
      vectorEffect="non-scaling-stroke"
      strokeLinecap="square"
    >
      <path d="M0 7 V0 H7" />
      <path d="M93 0 H100 V7" />
      <path d="M0 93 V100 H7" />
      <path d="M93 100 H100 V93" />
    </g>
    {/* Crisp antique-brass miter corner rule seated cleanly on the existing border */}
    <g
      fill="none"
      stroke="#B48B38"
      strokeOpacity={variant === 'ace' ? 0.56 : 0.48}
      strokeWidth="0.75"
      vectorEffect="non-scaling-stroke"
      strokeLinecap="square"
    >
      <path d="M0 7 V0 H7" />
      <path d="M93 0 H100 V7" />
      <path d="M0 93 V100 H7" />
      <path d="M93 100 H100 V93" />
    </g>
    {/* Micro diagonal spandrel diamond ticks tucked strictly inside the outer 4% corner zone */}
    <g
      fill="#2E0E36"
      fillOpacity={variant === 'ace' ? 0.42 : 0.34}
      stroke="#B48B38"
      strokeOpacity={variant === 'ace' ? 0.58 : 0.48}
      strokeWidth="0.45"
      vectorEffect="non-scaling-stroke"
    >
      <path d="M3.2 2.0 L4.4 3.2 L3.2 4.4 L2.0 3.2 Z" />
      <path d="M96.8 2.0 L98.0 3.2 L96.8 4.4 L95.6 3.2 Z" />
      <path d="M3.2 95.6 L4.4 96.8 L3.2 98.0 L2.0 96.8 Z" />
      <path d="M96.8 95.6 L98.0 96.8 L96.8 98.0 L95.6 96.8 Z" />
    </g>
  </svg>
);

/**
 * Strictly additive Layer 5 non-destructive rag-paper & soft-light sheen overlay
 * exclusively for Victoria (`euchre`, Euchre 24) face cards.
 *
 * Uses a restrained warm-ivory upper-left highlight fading to a barely perceptible
 * imperial-plum lower-right falloff in `soft-light` mode so existing artwork hues,
 * suit pips, court plates, and corner indices stay completely untouched.
 */
export const VictoriaSheenOverlay: React.FC = () => (
  <div
    data-layer="5"
    data-layer-label="Textural sheen & overlays"
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 z-[25] rounded-[inherit]"
    style={{
      backgroundImage:
        'linear-gradient(128deg, rgba(255,250,236,0.11) 0%, rgba(255,250,236,0.0) 36%, rgba(46,14,54,0.024) 68%, rgba(36,10,44,0.062) 100%)',
      mixBlendMode: 'soft-light',
    }}
  />
);
