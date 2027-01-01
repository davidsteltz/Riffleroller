import React from 'react';

export type EmeraldFiligreeFaceVariant = 'ace' | 'court' | 'pip' | 'joker';

/**
 * Strictly additive Layer 4 outer perimeter antique-brass & deep-emerald print micro-detail
 * exclusively for Emerald Filigree (`standard`) face cards.
 *
 * Aligns pixel-for-pixel with `OrnateCornerFlourishes`'s `viewBox="0 0 120 180"` margin
 * brackets (`x=2.5..117.5, y=2.5..177.5`), leaving wide clear gaps around all corner indices,
 * headers, court ribbons, and nameplate cartouches so nothing existing is touched or obscured.
 */
export const EmeraldFiligreeOuterChrome: React.FC<{ variant: EmeraldFiligreeFaceVariant }> = ({
  variant,
}) => {
  const showSideRails = variant === 'court' || variant === 'pip' || variant === 'ace';
  const showCardinalDiamonds = variant === 'ace' || variant === 'pip' || variant === 'joker';
  const showTopBottomSegments = variant === 'ace' || variant === 'pip';

  return (
    <svg
      data-layer="4"
      data-layer-label="Frame, indices & orientation"
      data-emerald-chrome={variant}
      viewBox="0 0 120 180"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[15] h-full w-full select-none"
    >
      {/* Ultra-fine antique-brass perimeter segments strictly clear of corner index zones */}
      <g
        fill="none"
        stroke="#9E7835"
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
            {/* Left vertical rail stays well below top-left index and above bottom-left bracket */}
            <path d={variant === 'court' ? 'M2.5 40 V85.5 M2.5 94.5 V140' : 'M2.5 36 V85.5 M2.5 94.5 V165'} />
            {/* Right vertical rail stays well below top-right bracket and above bottom-right index */}
            <path d={variant === 'court' ? 'M117.5 40 V85.5 M117.5 94.5 V140' : 'M117.5 15 V85.5 M117.5 94.5 V144'} />
          </>
        )}

        {variant === 'joker' && (
          <>
            {/* Subtle side register rails framing the inset plate without crossing header or cartouche */}
            <path d="M2.5 24 V85.5 M2.5 94.5 V156" />
            <path d="M117.5 24 V85.5 M117.5 94.5 V156" />
            <path d="M12 2.5 H54.5 M65.5 2.5 H108" />
            <path d="M12 177.5 H54.5 M65.5 177.5 H108" />
          </>
        )}
      </g>

      {/* Subtle 180°-symmetrical cardinal emerald-and-brass diamond clasps */}
      {showCardinalDiamonds && (
        <g>
          <path
            d="M60 1.2 L62.4 2.5 L60 3.8 L57.6 2.5 Z"
            fill="#0C2E1D"
            fillOpacity="0.54"
            stroke="#B48B38"
            strokeWidth="0.5"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M60 176.2 L62.4 177.5 L60 178.8 L57.6 177.5 Z"
            fill="#0C2E1D"
            fillOpacity="0.54"
            stroke="#B48B38"
            strokeWidth="0.5"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      )}

      {/* Subtle 180°-symmetrical mid-side emerald & brass clasp pearls */}
      <g>
        <path
          d="M1.4 90 L2.5 87.8 L3.6 90 L2.5 92.2 Z"
          fill="#0C2E1D"
          fillOpacity="0.50"
          stroke="#B48B38"
          strokeWidth="0.45"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M116.4 90 L117.5 87.8 L118.6 90 L117.5 92.2 Z"
          fill="#0C2E1D"
          fillOpacity="0.50"
          stroke="#B48B38"
          strokeWidth="0.45"
          vectorEffect="non-scaling-stroke"
        />
      </g>

      {/* Delicate antique-brass dot terminals on the non-index corner brackets (top-right & bottom-left) */}
      <g fill="#B48B38" fillOpacity="0.55">
        <circle cx="109.2" cy="2.5" r="0.65" />
        <circle cx="117.5" cy="10.8" r="0.65" />
        <circle cx="10.8" cy="177.5" r="0.65" />
        <circle cx="2.5" cy="169.2" r="0.65" />
      </g>
    </svg>
  );
};

/**
 * Strictly additive Layer 4 inner plate corner miter & emerald-brass jewel ticks
 * for Emerald Filigree Aces and Number Pips (2–10).
 *
 * Courts already inherit `CourtPortraitFrame`'s double hairline + spandrel ticks,
 * and Jokers already inherit an inset gilt plate frame, so this attaches only where
 * the inner artwork frame was previously a plain single border.
 */
export const EmeraldFiligreeInnerFrameChrome: React.FC<{ variant: 'ace' | 'pip' }> = ({
  variant,
}) => (
  <svg
    data-layer="4"
    data-layer-label="Frame, indices & orientation"
    data-emerald-inner-chrome={variant}
    viewBox="0 0 100 100"
    preserveAspectRatio="none"
    aria-hidden="true"
    className={`pointer-events-none absolute ${
      variant === 'ace'
        ? 'inset-[2.5px] h-[calc(100%-5px)] w-[calc(100%-5px)]'
        : 'inset-[2px] h-[calc(100%-4px)] w-[calc(100%-4px)]'
    } select-none`}
  >
    {/* Subtle deep-emerald hairline backing echoing Pass 21.1's deboss separation */}
    <g
      fill="none"
      stroke="#0C2E1D"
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
      fill="#0C2E1D"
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
 * matching the canonical 5-layer card rendering standard (`LooffCardPlate`, `CimarronCardPlate`,
 * `MizanCardPlate`, `MasorahCardPlate`, `BenDayCardPlate`).
 *
 * Uses a restrained warm-ivory upper-left highlight and barely perceptible deep-emerald
 * lower-right falloff in `soft-light` mode so existing artwork hues and contrasts stay intact.
 */
export const EmeraldFiligreeSheenOverlay: React.FC = () => (
  <div
    data-layer="5"
    data-layer-label="Textural sheen & overlays"
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 z-[25] rounded-[inherit]"
    style={{
      backgroundImage:
        'linear-gradient(128deg, rgba(255,250,236,0.11) 0%, rgba(255,250,236,0.0) 36%, rgba(12,46,29,0.025) 68%, rgba(10,36,23,0.07) 100%)',
      mixBlendMode: 'soft-light',
    }}
  />
);
