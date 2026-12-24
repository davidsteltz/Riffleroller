import React, { useId } from 'react';

export interface CourtPortraitFrameProps {
  /** Ink/border color for the outer engraving rule */
  borderColor: string;
  /** Subtle suit wash CSS color (rgba) for the textured antique print backdrop */
  washColor: string;
  /** Darker accent ink hex for delicate interior hairline arch & corner flourishes */
  accentInk: string;
  /** Antique gilt inner hairline color */
  goldRuleColor?: string;
  /** Optional inner vignette tint (rgba); defaults to a warm umber parlor patina */
  vignetteColor?: string;
  /**
   * True when the source JPEG already has a thick ornate frame or dark architectural arch baked in
   * (e.g., Diamonds, Euchre, Oros, King of Wands). When false, adds a matching delicate engraved
   * archway, burin crosshatch texture, and grounded baseline wash behind the multiply-blended art
   * so borderless portraits harmonize cleanly with framed ones.
   */
  hasBakedFrame?: boolean;
  /** When true, rotates only the inner isolated engraving & portrait 180° while keeping the outer mat and lighting upright */
  reversed?: boolean;
  /** Optional extra classes on the outer container */
  className?: string;
  /** Portrait <img> (or fallback glyph) rendered inside the unified frame */
  children: React.ReactNode;
  /** Optional unrotated top-lit overlay (e.g. stamped gold foil wireframe) seated above the portrait and below the mat border */
  overlay?: React.ReactNode;
  /** Optional corner seal badge rendered cleanly inside the frame above the border */
  seal?: React.ReactNode;
}

/**
 * Shared heirloom woodblock frame used by all 52 court cards across Standard 52,
 * Euchre 24, Baraja Española, and Tarot 78. Standardizes edge matting, inner rule weight,
 * corner spandrel flourishes, tactile crosshatched background grain, and grounded baseline
 * without altering any underlying character illustration.
 */
export const CourtPortraitFrame: React.FC<CourtPortraitFrameProps> = ({
  borderColor,
  washColor,
  accentInk,
  goldRuleColor = 'rgba(176, 132, 56, 0.62)',
  vignetteColor = 'rgba(38, 26, 14, 0.22)',
  hasBakedFrame = false,
  reversed = false,
  className = '',
  children,
  overlay,
  seal,
}) => {
  const uid = useId().replace(/:/g, '');
  const hatchId = `court-hatch-${uid}`;
  const dotId = `court-stipple-${uid}`;
  const backgroundImage = hasBakedFrame
    ? `radial-gradient(ellipse at 50% 42%, rgba(252,246,232,0.5) 0%, rgba(235,221,194,0.45) 72%, ${washColor} 100%)`
    : `radial-gradient(ellipse at 50% 38%, rgba(253,248,236,0.68) 0%, rgba(236,222,196,0.58) 60%, ${washColor} 100%)`;

  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-[5px] border bg-[#F3E9D6] ${className}`}
      style={{ borderColor }}
    >
      {/* Isolated inner plate so mix-blend-multiply composites identically against paper + arch whether upright or reversed */}
      <div
        className={`relative isolate h-full w-full bg-[#F3E9D6] transition-transform ${
          reversed ? 'rotate-180' : ''
        }`}
        style={{ backgroundImage }}
      >
        {/* Unified tactile engraving texture (burin crosshatch + subtle paper stipple) behind the portrait */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 156"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full select-none"
        >
          <defs>
            <pattern id={hatchId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="6"
                stroke={accentInk}
                strokeOpacity={hasBakedFrame ? 0.045 : 0.115}
                strokeWidth="0.62"
              />
              <line
                x1="0"
                y1="0"
                x2="6"
                y2="0"
                stroke={accentInk}
                strokeOpacity={hasBakedFrame ? 0.03 : 0.075}
                strokeWidth="0.48"
              />
            </pattern>
            <pattern id={dotId} width="8" height="8" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="0.45" fill="#4B3821" fillOpacity={hasBakedFrame ? 0.04 : 0.09} />
              <circle cx="6" cy="6" r="0.35" fill="#4B3821" fillOpacity={hasBakedFrame ? 0.03 : 0.07} />
            </pattern>
          </defs>

          {/* Crosshatched engraving stock */}
          <rect x="0" y="0" width="120" height="156" fill={`url(#${hatchId})`} />
          <rect x="0" y="0" width="120" height="156" fill={`url(#${dotId})`} />

          {/* For open/borderless portraits, add a delicate woodblock archway + subtle plinth ground line */}
          {!hasBakedFrame && (
            <g>
              {/* Outer spandrel tint around the top arch corners */}
              <path
                d="M0 0 H120 V156 H0 Z M10 156 V56 A50 48 0 0 1 110 56 V156 Z"
                fill={accentInk}
                fillOpacity="0.095"
                fillRule="evenodd"
              />
              {/* Delicate double Roman arch behind the figure */}
              <path
                d="M10 148 V56 A50 48 0 0 1 110 56 V148"
                fill="none"
                stroke={accentInk}
                strokeOpacity="0.38"
                strokeWidth="0.9"
              />
              <path
                d="M13.5 148 V57 A46.5 44.5 0 0 1 106.5 57 V148"
                fill="none"
                stroke="#B08438"
                strokeOpacity="0.42"
                strokeWidth="0.65"
                strokeDasharray="2.5 1.8"
              />
              {/* Subtle corner rosette ticks in the upper arch spandrels */}
              <path d="M9 14 L14 9 M111 14 L106 9" stroke={accentInk} strokeOpacity="0.32" strokeWidth="0.7" />
              <circle cx="15" cy="15" r="1.4" fill="none" stroke={accentInk} strokeOpacity="0.32" strokeWidth="0.65" />
              <circle cx="105" cy="15" r="1.4" fill="none" stroke={accentInk} strokeOpacity="0.32" strokeWidth="0.65" />
              {/* Quiet horizon & grounded lower baseline wash so figures and mounts never float */}
              <line x1="6" y1="126" x2="114" y2="126" stroke={accentInk} strokeOpacity="0.18" strokeWidth="0.6" />
              <rect x="0" y="130" width="120" height="26" fill="#3E2D1A" fillOpacity="0.105" />
              <rect x="0" y="140" width="120" height="16" fill={accentInk} fillOpacity="0.085" />
              <line x1="4" y1="145" x2="116" y2="145" stroke={accentInk} strokeOpacity="0.24" strokeWidth="0.65" />
            </g>
          )}
        </svg>

        {/* Original character portrait (no z-index isolation so mix-blend-multiply blends straight onto the crosshatching & arch) */}
        <div className="relative h-full w-full overflow-hidden">
          {children}
        </div>

        {/* Optional upper-right suit seal (rotates with the portrait) */}
        {seal}
      </div>

      {/* Optional top-lit foil wireframe overlay seated outside rotation so lighting stays overhead */}
      {overlay}

      {/* Subtle uniform aged-paper edge vignette across ALL 52 portraits */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[5]"
        style={{
          boxShadow: `inset 0 0 18px ${vignetteColor}, inset 0 0 6px rgba(32, 22, 12, 0.16)`,
        }}
      />

      {/* Unified antique mat strip + crisp double hairline border masking ragged source margins */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-[4px]"
        style={{
          boxShadow: `inset 0 0 0 2px #F6EFE0`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[2px] z-10 rounded-[3px] border"
        style={{
          borderColor: goldRuleColor,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[4px] z-10 rounded-[2px] border"
        style={{
          borderColor: borderColor,
          opacity: 0.42,
        }}
      />

      {/* Matching micro corner spandrel ticks for unified geometric parlor framing */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-[2px] z-10 h-[calc(100%-4px)] w-[calc(100%-4px)]"
      >
        {/* Top-left */}
        <path d="M0 10 V0 H10" fill="none" stroke={accentInk} strokeOpacity="0.68" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        {/* Top-right */}
        <path d="M90 0 H100 V10" fill="none" stroke={accentInk} strokeOpacity="0.68" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        {/* Bottom-left */}
        <path d="M0 90 V100 H10" fill="none" stroke={accentInk} strokeOpacity="0.68" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        {/* Bottom-right */}
        <path d="M90 100 H100 V90" fill="none" stroke={accentInk} strokeOpacity="0.68" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
};
