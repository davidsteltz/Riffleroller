import React from 'react';

export interface Tarot78BackFrameProps {
  stroke?: string;
  opacity?: number;
  className?: string;
}

/**
 * Quiet 180°-symmetrical inner frame for Tarot 78 card backs (Layer 4).
 * Spans evenly across the top and bottom margins outside the central art plate.
 * Features:
 * - Delicate double-hairline frame spanning the full tall silhouette (176 x 304)
 * - Subtle L-corner ticks echoing the front card geometry
 * - Single centered geometric diamond/star tick in both top and bottom bands
 * Strictly 180°-rotationally invariant (never mirrored or directional).
 */
export const Tarot78BackFrame: React.FC<Tarot78BackFrameProps> = ({
  stroke = '#9F7A36',
  opacity = 0.44,
  className = '',
}) => {
  return (
    <svg
      viewBox="0 0 176 304"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none absolute inset-0 h-full w-full select-none ${className}`}
      aria-hidden="true"
    >
      <g stroke={stroke} opacity={opacity} strokeLinecap="round" strokeLinejoin="round">
        {/* Outer delicate hairline rectangle (inset 5.5px from outer 176x304 boundary) */}
        <rect
          x="5.5"
          y="5.5"
          width="165"
          height="293"
          rx="7"
          strokeWidth="0.75"
        />

        {/* Inner hairline rectangle (inset 8px from outer boundary) */}
        <rect
          x="8"
          y="8"
          width="160"
          height="288"
          rx="5"
          strokeWidth="0.55"
        />

        {/* Four corner L-ticks echoing front card geometry */}
        {/* Top-Left */}
        <path
          d="M 12 21 V 14 Q 12 12 14 12 H 21"
          strokeWidth="0.85"
        />
        {/* Top-Right */}
        <path
          d="M 164 21 V 14 Q 164 12 162 12 H 155"
          strokeWidth="0.85"
        />
        {/* Bottom-Right (180° rotation of Top-Left around 88, 152) */}
        <path
          d="M 164 283 V 290 Q 164 292 162 292 H 155"
          strokeWidth="0.85"
        />
        {/* Bottom-Left (180° rotation of Top-Right around 88, 152) */}
        <path
          d="M 12 283 V 290 Q 12 292 14 292 H 21"
          strokeWidth="0.85"
        />

        {/* Top centered geometric diamond/star tick (centered at x=88, y=14) */}
        <g id="tarot-back-tick-top">
          {/* Central faceted lozenge diamond */}
          <polygon
            points="88,10.2 90.6,14 88,17.8 85.4,14"
            strokeWidth="0.7"
          />
          {/* Inner solid micro-diamond core */}
          <polygon
            points="88,12.5 89.1,14 88,15.5 86.9,14"
            fill={stroke}
            strokeWidth="0"
          />
          {/* Horizontal flanking ray whiskers with terminal dots */}
          <line x1="75.5" y1="14" x2="83" y2="14" strokeWidth="0.6" />
          <line x1="93" y1="14" x2="100.5" y2="14" strokeWidth="0.6" />
          <circle cx="74.5" cy="14" r="0.7" fill={stroke} strokeWidth="0" />
          <circle cx="101.5" cy="14" r="0.7" fill={stroke} strokeWidth="0" />
          {/* Subtle vertical ray accents */}
          <line x1="88" y1="8.2" x2="88" y2="9.4" strokeWidth="0.6" />
          <line x1="88" y1="18.6" x2="88" y2="19.8" strokeWidth="0.6" />
        </g>

        {/* Bottom centered geometric diamond/star tick (centered at x=88, y=290; strictly 180°-rotated) */}
        <g id="tarot-back-tick-bottom">
          {/* Central faceted lozenge diamond */}
          <polygon
            points="88,286.2 90.6,290 88,293.8 85.4,290"
            strokeWidth="0.7"
          />
          {/* Inner solid micro-diamond core */}
          <polygon
            points="88,288.5 89.1,290 88,291.5 86.9,290"
            fill={stroke}
            strokeWidth="0"
          />
          {/* Horizontal flanking ray whiskers with terminal dots */}
          <line x1="75.5" y1="290" x2="83" y2="290" strokeWidth="0.6" />
          <line x1="93" y1="290" x2="100.5" y2="290" strokeWidth="0.6" />
          <circle cx="74.5" cy="290" r="0.7" fill={stroke} strokeWidth="0" />
          <circle cx="101.5" cy="290" r="0.7" fill={stroke} strokeWidth="0" />
          {/* Subtle vertical ray accents */}
          <line x1="88" y1="284.2" x2="88" y2="285.4" strokeWidth="0.6" />
          <line x1="88" y1="294.6" x2="88" y2="295.8" strokeWidth="0.6" />
        </g>
      </g>
    </svg>
  );
};
