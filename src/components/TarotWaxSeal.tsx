import React, { useId } from 'react';
import type { DeckType } from '../engine/decks';
import { getTarotSealTokens, type TarotWaxMarkId } from '../engine/cardFormat';

interface TarotWaxSealProps {
  deckType: DeckType | string;
  className?: string;
}

interface WaxMarkGeometryProps {
  markId: TarotWaxMarkId;
  color: string;
  recessColor?: string;
  includeRidgeFacet?: boolean;
}

/**
 * Bespoke 24x24 geometric maker's marks for blind-debossed Tarot 78 wax seals.
 * Rendered as tone-on-tone mint-mark glyphs with generous negative space so they
 * remain quiet at table scale (~80px card width) and reward close loupe inspection.
 */
const WaxMarkGeometry: React.FC<WaxMarkGeometryProps> = ({
  markId,
  color,
  recessColor,
  includeRidgeFacet = false,
}) => {
  switch (markId) {
    case 'virgil-star':
      // Eight-point celestial star with long cardinal rays (r=10.2) and crisp shorter diagonals (r=5.6)
      return (
        <path
          d="M 12 1.8 L 12.8 10.06 L 16.0 8.0 L 13.94 11.2 L 22.2 12 L 13.94 12.8 L 16.0 16.0 L 12.8 13.94 L 12 22.2 L 11.2 13.94 L 8.0 16.0 L 10.06 12.8 L 1.8 12 L 10.06 11.2 L 8.0 8.0 L 11.2 10.06 Z"
          fill={color}
        />
      );

    case 'ferriss-spire':
      // Three-tier Art Deco stepped ziggurat spire with slender central finial
      return (
        <path
          d="M 12 2.6 L 12.85 7.4 H 15.2 V 12.2 H 17.8 V 16.8 H 20.4 V 20.6 H 3.6 V 16.8 H 6.2 V 12.2 H 8.8 V 7.4 H 11.15 Z"
          fill={color}
        />
      );

    case 'bauta-mask':
      // Minimalist Venetian bauta silhouette: winged brow, deep-set almond eye cutouts, pointed beak
      return (
        <g>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            fill={color}
            d="M 12 6.4 C 15.0 5.3, 18.2 5.9, 20.8 7.6 C 20.3 10.6, 19.4 13.0, 16.0 15.2 L 12 19.8 L 8.0 15.2 C 4.6 13.0, 3.7 10.6, 3.2 7.6 C 5.8 5.9, 9.0 5.3, 12 6.4 Z M 5.4 10.2 C 6.7 8.7, 9.0 9.0, 10.4 10.9 C 9.0 12.1, 6.8 11.9, 5.4 10.2 Z M 18.6 10.2 C 17.3 8.7, 15.0 9.0, 13.6 10.9 C 15.0 12.1, 17.2 11.9, 18.6 10.2 Z"
          />
          {includeRidgeFacet && recessColor && (
            <path
              d="M 12 6.8 L 13.25 14.1 L 12 19.2 Z"
              fill={recessColor}
              fillOpacity="0.38"
            />
          )}
        </g>
      );

    case 'benday-sunburst':
      // Bold halftone sunburst: solid central disc ringed by 6 oversized graduated dots
      return (
        <g fill={color}>
          <circle cx="12" cy="12" r="4.0" />
          <circle cx="12" cy="3.7" r="2.3" />
          <circle cx="19.19" cy="7.85" r="1.7" />
          <circle cx="19.19" cy="16.15" r="2.3" />
          <circle cx="12" cy="20.3" r="1.7" />
          <circle cx="4.81" cy="16.15" r="2.3" />
          <circle cx="4.81" cy="7.85" r="1.7" />
        </g>
      );

    case 'sweetgrass-braid':
      // Circular three-strand interlaced trefoil ring with wide negative-space crossing gaps
      return (
        <g
          fill="none"
          stroke={color}
          strokeWidth="1.95"
          strokeLinecap="round"
        >
          <g>
            <path d="M 6.97 11.26 A 5.6 5.6 0 0 1 16.64 5.67" />
            <path d="M 16.64 11.93 A 5.6 5.6 0 0 1 12.39 14.39" />
          </g>
          <g transform="rotate(120 12 12)">
            <path d="M 6.97 11.26 A 5.6 5.6 0 0 1 16.64 5.67" />
            <path d="M 16.64 11.93 A 5.6 5.6 0 0 1 12.39 14.39" />
          </g>
          <g transform="rotate(240 12 12)">
            <path d="M 6.97 11.26 A 5.6 5.6 0 0 1 16.64 5.67" />
            <path d="M 16.64 11.93 A 5.6 5.6 0 0 1 12.39 14.39" />
          </g>
        </g>
      );

    case 'harvey-star':
      // Eight-point quilted compass-prism star inside a fine stitched ring
      return (
        <g>
          <circle
            cx="12"
            cy="12"
            r="9.2"
            fill="none"
            stroke={color}
            strokeWidth="1.0"
            strokeDasharray="2.1 1.4"
          />
          <path
            d="M 12 3.8 L 13.75 9.35 L 17.8 6.2 L 14.65 10.25 L 20.2 12 L 14.65 13.75 L 17.8 17.8 L 13.75 14.65 L 12 20.2 L 10.25 14.65 L 6.2 17.8 L 9.35 13.75 L 3.8 12 L 9.35 10.25 L 6.2 6.2 L 10.25 9.35 Z"
            fill={color}
          />
        </g>
      );

    case 'masorah-star':
      // Fine blind-debossed six-pointed seal star framed inside a delicate ring
      return (
        <g>
          <circle
            cx="12"
            cy="12"
            r="9.0"
            fill="none"
            stroke={color}
            strokeWidth="0.95"
          />
          <polygon
            points="12,4.5 18.5,15.75 5.5,15.75"
            fill="none"
            stroke={color}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <polygon
            points="12,19.5 18.5,8.25 5.5,8.25"
            fill="none"
            stroke={color}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="1.45" fill={color} />
        </g>
      );

    case 'hesse-compass':
      // Concentric double ring, crosshair diamond, and centered compass dot matching Hesse — Cotton & Line
      return (
        <g>
          <circle
            cx="12"
            cy="12"
            r="9.2"
            fill="none"
            stroke={color}
            strokeWidth="1.05"
          />
          <circle
            cx="12"
            cy="12"
            r="6.2"
            fill="none"
            stroke={color}
            strokeWidth="0.9"
          />
          <polygon
            points="12,5.8 18.2,12 12,18.2 5.8,12"
            fill="none"
            stroke={color}
            strokeWidth="1.15"
            strokeLinejoin="miter"
          />
          <line x1="12" y1="2.8" x2="12" y2="21.2" stroke={color} strokeWidth="0.85" />
          <line x1="2.8" y1="12" x2="21.2" y2="12" stroke={color} strokeWidth="0.85" />
          <circle cx="12" cy="12" r="1.45" fill={color} />
        </g>
      );

    case 'rosette':
    default:
      // Quiet blind-stamped rosette ring fallback (no letters or monograms)
      return (
        <g>
          <circle
            cx="12"
            cy="12"
            r="8.2"
            fill="none"
            stroke={color}
            strokeWidth="1.25"
          />
          <g fill={color}>
            <circle cx="12" cy="12" r="1.25" />
            <circle cx="12" cy="6.8" r="1.1" />
            <circle cx="15.68" cy="8.32" r="1.1" />
            <circle cx="17.2" cy="12" r="1.1" />
            <circle cx="15.68" cy="15.68" r="1.1" />
            <circle cx="12" cy="17.2" r="1.1" />
            <circle cx="8.32" cy="15.68" r="1.1" />
            <circle cx="6.8" cy="12" r="1.1" />
            <circle cx="8.32" cy="8.32" r="1.1" />
          </g>
        </g>
      );
  }
};

/**
 * Compact, blind-debossed programmatic SVG wax seal carrying the deck's bespoke
 * maker's mark, centered inside the bottom thumb-rest grip band on Tarot 78 card faces.
 * Always aria-hidden so screen readers rely solely on the card's accessible label.
 */
export const TarotWaxSeal: React.FC<TarotWaxSealProps> = ({ deckType, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const bodyGradId = `twx-body-${uid}`;
  const recessGradId = `twx-recess-${uid}`;
  const token = getTarotSealTokens(deckType);

  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
      data-testid="tarot-wax-seal"
      data-seal-deck={String(deckType)}
      data-seal-mark={token.markId}
      className={`pointer-events-none select-none shrink-0 overflow-visible ${className}`}
    >
      <defs>
        <radialGradient id={bodyGradId} cx="36%" cy="32%" r="68%">
          <stop offset="0%" stopColor={token.sealCatchlight} stopOpacity="0.28" />
          <stop offset="48%" stopColor={token.sealColor} stopOpacity="1" />
          <stop offset="100%" stopColor={token.sealRecess} stopOpacity="0.92" />
        </radialGradient>
        <radialGradient id={recessGradId} cx="62%" cy="66%" r="64%">
          <stop offset="0%" stopColor={token.sealCatchlight} stopOpacity="0.16" />
          <stop offset="68%" stopColor={token.sealColor} stopOpacity="0.96" />
          <stop offset="100%" stopColor={token.sealRecess} stopOpacity="0.9" />
        </radialGradient>
      </defs>

      {/* Subtle debossed paper pocket around the wax impression */}
      <circle cx="20" cy="20.7" r="16.4" fill="rgba(26,18,10,0.22)" />
      <circle cx="19.6" cy="19.5" r="16.5" fill="rgba(255,252,244,0.52)" />

      {/* Organic subtly hand-pressed wax disc rim (restrained, never blobby) */}
      <path
        d="M20 4.2 C23.2 4.1, 25.9 5.0, 28.4 6.6 C31.0 8.2, 33.4 10.6, 34.8 13.7 C36.1 16.7, 36.1 20.1, 35.4 23.2 C34.7 26.3, 33.0 29.4, 30.4 31.6 C27.8 33.8, 24.4 35.3, 20.6 35.6 C16.9 35.9, 13.2 34.9, 10.3 32.8 C7.5 30.7, 5.4 27.6, 4.7 24.0 C4.0 20.4, 4.4 16.5, 5.8 13.3 C7.3 10.1, 9.8 7.5, 12.8 5.9 C15.2 4.6, 17.6 4.3, 20 4.2 Z"
        fill={token.sealColor}
      />
      <path
        d="M20 4.2 C23.2 4.1, 25.9 5.0, 28.4 6.6 C31.0 8.2, 33.4 10.6, 34.8 13.7 C36.1 16.7, 36.1 20.1, 35.4 23.2 C34.7 26.3, 33.0 29.4, 30.4 31.6 C27.8 33.8, 24.4 35.3, 20.6 35.6 C16.9 35.9, 13.2 34.9, 10.3 32.8 C7.5 30.7, 5.4 27.6, 4.7 24.0 C4.0 20.4, 4.4 16.5, 5.8 13.3 C7.3 10.1, 9.8 7.5, 12.8 5.9 C15.2 4.6, 17.6 4.3, 20 4.2 Z"
        fill={`url(#${bodyGradId})`}
        stroke={token.sealRimColor}
        strokeWidth="0.9"
        strokeOpacity="0.68"
      />

      {/* Recessed stamped face cavity with restrained tone-on-tone inner bevel ring */}
      <circle
        cx="20"
        cy="20"
        r="11.6"
        fill={`url(#${recessGradId})`}
        stroke={token.sealRecess}
        strokeOpacity="0.65"
        strokeWidth="0.9"
      />
      <circle
        cx="20.2"
        cy="20.2"
        r="10.45"
        fill="none"
        stroke={token.sealRecess}
        strokeWidth="0.55"
        strokeOpacity="0.4"
      />
      <circle
        cx="19.85"
        cy="19.85"
        r="10.45"
        fill="none"
        stroke={token.sealCatchlight}
        strokeWidth="0.55"
        strokeOpacity="0.24"
      />

      {/* Blind-debossed two-stop inner bevel maker's mark (24x24 viewBox) */}
      <svg
        x="11.2"
        y="11.2"
        width="17.6"
        height="17.6"
        viewBox="0 0 24 24"
        overflow="visible"
        aria-hidden="true"
      >
        {/* Bottom-right deeper wax recess */}
        <g transform="translate(0.65, 0.65)" opacity="0.72">
          <WaxMarkGeometry markId={token.markId} color={token.sealRecess} />
        </g>
        {/* Faint top-left catchlight edge */}
        <g transform="translate(-0.5, -0.5)" opacity="0.46">
          <WaxMarkGeometry markId={token.markId} color={token.sealCatchlight} />
        </g>
        {/* Tone-on-tone pressed wax body */}
        <g opacity="0.96">
          <WaxMarkGeometry
            markId={token.markId}
            color={token.sealMarkBody}
            recessColor={token.sealRecess}
            includeRidgeFacet
          />
        </g>
      </svg>
    </svg>
  );
};
