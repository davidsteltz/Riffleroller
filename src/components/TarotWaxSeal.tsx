import React, { useId } from 'react';
import type { DeckType } from '../engine/decks';
import { getTarotSealTokens } from '../engine/cardFormat';

interface TarotWaxSealProps {
  deckType: DeckType | string;
  className?: string;
}

/**
 * Compact, restrained programmatic SVG wax seal carrying the deck's monogram,
 * centered inside the bottom thumb-rest grip band on Tarot 78 card faces only.
 * Always aria-hidden so screen readers rely solely on the card's accessible label.
 */
export const TarotWaxSeal: React.FC<TarotWaxSealProps> = ({ deckType, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const bodyGradId = `twx-body-${uid}`;
  const recessGradId = `twx-recess-${uid}`;
  const token = getTarotSealTokens(deckType);
  const monogram = token.monogram;
  const fontSize = token.isHebrew ? 18 : monogram.length > 1 ? 11.5 : 15;

  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
      data-testid="tarot-wax-seal"
      data-seal-deck={String(deckType)}
      className={`pointer-events-none select-none shrink-0 overflow-visible ${className}`}
    >
      <defs>
        <radialGradient id={bodyGradId} cx="36%" cy="32%" r="68%">
          <stop offset="0%" stopColor={token.sealHighlight} stopOpacity="0.22" />
          <stop offset="46%" stopColor={token.sealColor} stopOpacity="1" />
          <stop offset="100%" stopColor="#120E0A" stopOpacity="0.92" />
        </radialGradient>
        <radialGradient id={recessGradId} cx="62%" cy="66%" r="64%">
          <stop offset="0%" stopColor={token.sealHighlight} stopOpacity="0.16" />
          <stop offset="68%" stopColor={token.sealColor} stopOpacity="0.96" />
          <stop offset="100%" stopColor="#0E0A07" stopOpacity="0.88" />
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
        strokeOpacity="0.65"
      />

      {/* Recessed stamped face cavity */}
      <circle
        cx="20"
        cy="20"
        r="11.6"
        fill={`url(#${recessGradId})`}
        stroke="rgba(0,0,0,0.44)"
        strokeWidth="0.9"
      />
      <circle
        cx="20"
        cy="20"
        r="10.4"
        fill="none"
        stroke={token.sealHighlight}
        strokeWidth="0.65"
        strokeOpacity="0.46"
      />

      {/* Subtle debossed monogram impression */}
      <text
        x="20"
        y={token.isHebrew ? 24.8 : monogram.length > 1 ? 24 : 25.1}
        textAnchor="middle"
        fill="rgba(8,5,3,0.58)"
        transform="translate(0, -0.55)"
        fontFamily={token.isHebrew ? 'Georgia, serif' : 'Cinzel, Cormorant Garamond, Georgia, serif'}
        fontWeight="700"
        fontSize={fontSize}
        letterSpacing={monogram.length > 1 ? '0.02em' : '0.04em'}
      >
        {monogram}
      </text>
      <text
        x="20"
        y={token.isHebrew ? 24.8 : monogram.length > 1 ? 24 : 25.1}
        textAnchor="middle"
        fill={token.sealHighlight}
        fillOpacity="0.92"
        fontFamily={token.isHebrew ? 'Georgia, serif' : 'Cinzel, Cormorant Garamond, Georgia, serif'}
        fontWeight="700"
        fontSize={fontSize}
        letterSpacing={monogram.length > 1 ? '0.02em' : '0.04em'}
      >
        {monogram}
      </text>
    </svg>
  );
};
