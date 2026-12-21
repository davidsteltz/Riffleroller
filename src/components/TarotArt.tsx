import React from 'react';
import type { PlayingCard } from '../engine/decks';

/**
 * Bespoke minimalist woodcut-inspired SVG artwork for all 22 Tarot Major Arcana
 * and 4 Minor Arcana suits.
 */
export const TarotIllustration: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const inverted = card.reversed ? 'rotate-180' : '';

  if (!card.isMajorArcana) {
    const isCourt = card.numericValue >= 11;
    const courtCrest =
      card.numericValue === 11
        ? 'PAGE'
        : card.numericValue === 12
        ? 'KNIGHT'
        : card.numericValue === 13
        ? 'QUEEN'
        : card.numericValue === 14
        ? 'KING'
        : null;

    const suitSvg =
      card.suit === 'Cups' ? (
        <svg viewBox="0 0 64 64" className="h-14 w-14 sm:h-[66px] sm:w-[66px] text-[#213B6E]" aria-hidden="true">
          <path d="M16 14 H48 C48 29 40 37 32 38 C24 37 16 29 16 14 Z" fill="currentColor" opacity="0.2" stroke="currentColor" strokeWidth="1.9" />
          <path d="M21 19 H43" stroke="#9A6E1E" strokeWidth="1.2" opacity="0.8" />
          <line x1="32" y1="38" x2="32" y2="50" stroke="currentColor" strokeWidth="2.4" />
          <path d="M20 52 H44 L40 48 H24 Z" fill="#C89B54" opacity="0.5" stroke="currentColor" strokeWidth="1.6" />
          <path d="M26 10 Q32 4 38 10" fill="none" stroke="#9A6E1E" strokeWidth="1.5" />
        </svg>
      ) : card.suit === 'Wands' ? (
        <svg viewBox="0 0 64 64" className="h-14 w-14 sm:h-[66px] sm:w-[66px] text-[#8C5F18]" aria-hidden="true">
          <line x1="32" y1="10" x2="32" y2="54" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M32 22 C37 19 41 16 43 13 M32 32 C26 29 22 26 20 23 M32 42 C37 40 41 37 43 34" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="43" cy="13" r="2.5" fill="#186043" />
          <circle cx="20" cy="23" r="2.5" fill="#186043" />
          <circle cx="43" cy="34" r="2.5" fill="#186043" />
          <path d="M28 11 L32 4 L36 11" fill="none" stroke="#B4252A" strokeWidth="1.6" />
        </svg>
      ) : card.suit === 'Swords' ? (
        <svg viewBox="0 0 64 64" className="h-14 w-14 sm:h-[66px] sm:w-[66px] text-[#232A33]" aria-hidden="true">
          <path d="M32 7 L36.5 40 H27.5 Z" fill="currentColor" opacity="0.18" stroke="currentColor" strokeWidth="1.8" />
          <line x1="32" y1="11" x2="32" y2="39" stroke="currentColor" strokeWidth="1.3" opacity="0.75" />
          <path d="M18 41 Q32 37 46 41" fill="none" stroke="#9A6E1E" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="32" y1="41" x2="32" y2="53" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" />
          <circle cx="32" cy="55" r="2.8" fill="#9A6E1E" />
        </svg>
      ) : (
        <svg viewBox="0 0 64 64" className="h-14 w-14 sm:h-[66px] sm:w-[66px] text-[#186043]" aria-hidden="true">
          <circle cx="32" cy="32" r="21" fill="#C89B54" opacity="0.22" stroke="currentColor" strokeWidth="2" />
          <circle cx="32" cy="32" r="17" fill="none" stroke="#9A6E1E" strokeWidth="1.1" strokeDasharray="2 2" />
          <polygon
            points="32,14 36.8,26.8 49.5,27.7 39.7,35.9 42.8,48.3 32,41.6 21.2,48.3 24.3,35.9 14.5,27.7 27.2,26.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );

    return (
      <div className={`relative flex flex-col items-center justify-center rounded-t-[40px] border border-[#C89B54]/45 bg-[radial-gradient(circle_at_50%_42%,rgba(200,155,84,0.18),transparent_72%)] px-3 py-2 transition-transform ${inverted}`}>
        {isCourt && (
          <svg viewBox="0 0 48 16" className="h-3.5 w-10 text-[#9A6E1E] mb-0.5" aria-hidden="true">
            {card.numericValue === 14 ? (
              <path d="M8 14 L12 4 L20 9 L24 2 L28 9 L36 4 L40 14 Z" fill="#D4A33A" stroke="#5E4011" strokeWidth="1.2" />
            ) : card.numericValue === 13 ? (
              <path d="M10 14 L14 6 L24 10 L34 6 L38 14 Z" fill="#D4A33A" stroke="#5E4011" strokeWidth="1.1" />
            ) : (
              <path d="M12 13 Q24 3 36 13 Z" fill="#D4A33A" stroke="#5E4011" strokeWidth="1.1" />
            )}
          </svg>
        )}
        {suitSvg}
        {courtCrest && (
          <span className="mt-0.5 font-mono text-[8px] font-bold tracking-[0.2em] text-[#7D571A]">
            {courtCrest}
          </span>
        )}
      </div>
    );
  }

  // Unique woodcut emblem for each of the 22 Major Arcana (0..21)
  const renderMajor = (idx: number) => {
    switch (idx) {
      case 0: // The Fool: cliff edge, rising sun, white rose
        return (
          <>
            <circle cx="56" cy="18" r="7" fill="#C89B54" opacity="0.3" stroke="currentColor" strokeWidth="1.4" />
            <path d="M10 62 L32 42 L38 62 Z" fill="currentColor" opacity="0.15" stroke="currentColor" strokeWidth="1.5" />
            <path d="M36 28 Q44 22 48 30 Q42 36 36 28 Z" fill="none" stroke="#B4252A" strokeWidth="1.4" />
            <line x1="36" y1="28" x2="26" y2="41" stroke="currentColor" strokeWidth="1.5" />
          </>
        );
      case 1: // The Magician: lemniscate infinity & vertical wand
        return (
          <>
            <path d="M24 22 C24 16 34 16 40 22 C46 28 56 28 56 22 C56 16 46 16 40 22 C34 28 24 28 24 22 Z" fill="none" stroke="currentColor" strokeWidth="1.7" />
            <line x1="40" y1="30" x2="40" y2="62" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="24" cy="48" r="4" fill="none" stroke="currentColor" strokeWidth="1.3" />
            <polygon points="56,44 60,52 52,52" fill="none" stroke="currentColor" strokeWidth="1.3" />
          </>
        );
      case 2: // The High Priestess: twin pillars & crescent moon
        return (
          <>
            <rect x="16" y="16" width="9" height="46" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="1.4" />
            <rect x="55" y="16" width="9" height="46" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <circle cx="40" cy="30" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M32 54 A10 10 0 0 0 48 54 A8 8 0 0 1 32 54 Z" fill="currentColor" opacity="0.7" />
          </>
        );
      case 3: // The Empress: Venus symbol & 3 stars crown
        return (
          <>
            <circle cx="40" cy="34" r="12" fill="currentColor" opacity="0.14" stroke="currentColor" strokeWidth="1.8" />
            <line x1="40" y1="46" x2="40" y2="62" stroke="currentColor" strokeWidth="1.8" />
            <line x1="33" y1="54" x2="47" y2="54" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="28" cy="17" r="2" fill="currentColor" />
            <circle cx="40" cy="14" r="2.4" fill="currentColor" />
            <circle cx="52" cy="17" r="2" fill="currentColor" />
          </>
        );
      case 4: // The Emperor: sovereign throne & ankh orb
        return (
          <>
            <path d="M22 60 V26 L40 16 L58 26 V60 Z" fill="currentColor" opacity="0.12" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="40" cy="34" r="6" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <line x1="40" y1="40" x2="40" y2="55" stroke="currentColor" strokeWidth="1.8" />
            <line x1="33" y1="46" x2="47" y2="46" stroke="currentColor" strokeWidth="1.8" />
          </>
        );
      case 5: // The Hierophant: crossed keys & triple cross
        return (
          <>
            <line x1="40" y1="14" x2="40" y2="58" stroke="currentColor" strokeWidth="2" />
            <line x1="33" y1="21" x2="47" y2="21" stroke="currentColor" strokeWidth="1.6" />
            <line x1="30" y1="28" x2="50" y2="28" stroke="currentColor" strokeWidth="1.6" />
            <line x1="27" y1="35" x2="53" y2="35" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="28" cy="54" r="4" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <circle cx="52" cy="54" r="4" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </>
        );
      case 6: // The Lovers: radiant sun over twin stars
        return (
          <>
            <circle cx="40" cy="24" r="9" fill="#C89B54" opacity="0.25" stroke="currentColor" strokeWidth="1.6" />
            <path d="M40 11 V14 M28 17 L30 19 M52 17 L50 19" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M25 54 Q40 38 55 54" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="26" cy="54" r="4.5" fill="none" stroke="#B4252A" strokeWidth="1.5" />
            <circle cx="54" cy="54" r="4.5" fill="none" stroke="#213B6E" strokeWidth="1.5" />
          </>
        );
      case 7: // The Chariot: starry canopy & spoked chariot wheel
        return (
          <>
            <path d="M18 22 H62 M24 16 L24 22 M56 16 L56 22" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="40" cy="46" r="14" fill="currentColor" opacity="0.1" stroke="currentColor" strokeWidth="1.8" />
            <line x1="40" y1="32" x2="40" y2="60" stroke="currentColor" strokeWidth="1.3" />
            <line x1="26" y1="46" x2="54" y2="46" stroke="currentColor" strokeWidth="1.3" />
            <line x1="30" y1="36" x2="50" y2="56" stroke="currentColor" strokeWidth="1.1" />
            <line x1="50" y1="36" x2="30" y2="56" stroke="currentColor" strokeWidth="1.1" />
          </>
        );
      case 8: // Strength: infinity halo over lion sun crest
        return (
          <>
            <path d="M26 20 C26 15 35 15 40 20 C45 25 54 25 54 20 C54 15 45 15 40 20 C35 25 26 25 26 20 Z" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="40" cy="44" r="12" fill="currentColor" opacity="0.16" stroke="currentColor" strokeWidth="1.8" />
            <path d="M33 44 L40 36 L47 44 L40 52 Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </>
        );
      case 9: // The Hermit: guiding six-point star lantern over mountain peak
        return (
          <>
            <polygon points="40,16 47,29 33,29" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <polygon points="40,33 47,20 33,20" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <path d="M14 60 L40 38 L66 60 Z" fill="currentColor" opacity="0.14" stroke="currentColor" strokeWidth="1.6" />
          </>
        );
      case 10: // Wheel of Fortune: eight-spoked alchemical wheel
        return (
          <>
            <circle cx="40" cy="40" r="22" fill="currentColor" opacity="0.12" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="40" cy="40" r="13" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <line x1="40" y1="18" x2="40" y2="62" stroke="currentColor" strokeWidth="1.3" />
            <line x1="18" y1="40" x2="62" y2="40" stroke="currentColor" strokeWidth="1.3" />
            <line x1="24" y1="24" x2="56" y2="56" stroke="currentColor" strokeWidth="1.1" />
            <line x1="56" y1="24" x2="24" y2="56" stroke="currentColor" strokeWidth="1.1" />
          </>
        );
      case 11: // Justice: upright sword & balanced scales
        return (
          <>
            <line x1="40" y1="12" x2="40" y2="62" stroke="currentColor" strokeWidth="2" />
            <line x1="20" y1="28" x2="60" y2="28" stroke="currentColor" strokeWidth="1.8" />
            <path d="M20 28 L15 44 H25 Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <path d="M60 28 L55 44 H65 Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </>
        );
      case 12: // The Hanged Man: Tau beam & inverted radiant halo
        return (
          <>
            <line x1="18" y1="18" x2="62" y2="18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="40" y1="18" x2="40" y2="44" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="40" cy="52" r="8" fill="#C89B54" opacity="0.24" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
            <circle cx="40" cy="52" r="3" fill="currentColor" />
          </>
        );
      case 13: // Death: five-petal mystic rose & rising dawn horizon
        return (
          <>
            <circle cx="40" cy="30" r="11" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="40" cy="30" r="4.5" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="1.3" />
            <line x1="14" y1="54" x2="66" y2="54" stroke="currentColor" strokeWidth="1.5" />
            <path d="M28 54 A12 12 0 0 1 52 54" fill="#C89B54" opacity="0.25" stroke="currentColor" strokeWidth="1.4" />
          </>
        );
      case 14: // Temperance: twin chalices & flowing alchemical wave
        return (
          <>
            <polygon points="18,22 30,22 24,33" fill="currentColor" opacity="0.2" stroke="currentColor" strokeWidth="1.5" />
            <polygon points="50,48 62,48 56,59" fill="currentColor" opacity="0.2" stroke="currentColor" strokeWidth="1.5" />
            <path d="M24 33 C26 44 54 36 56 48" fill="none" stroke="#213B6E" strokeWidth="2" strokeLinecap="round" />
            <polygon points="40,14 45,23 35,23" fill="none" stroke="currentColor" strokeWidth="1.3" />
          </>
        );
      case 15: // The Devil: inverted pentagram & broken link
        return (
          <>
            <polygon
              points="40,56 26,22 56,42 24,42 54,22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <circle cx="40" cy="38" r="20" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.55" />
          </>
        );
      case 16: // The Tower: stone spire & lightning bolt
        return (
          <>
            <rect x="30" y="28" width="20" height="32" fill="currentColor" opacity="0.16" stroke="currentColor" strokeWidth="1.6" />
            <path d="M28 24 L34 18 L40 23 L46 18 L52 24" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <polyline points="58,12 45,26 52,27 38,42" fill="none" stroke="#B4252A" strokeWidth="2" strokeLinejoin="round" />
          </>
        );
      case 17: // The Star: great eight-point star & seven satellites
        return (
          <>
            <path
              d="M40 16 L43.5 34.5 L62 38 L43.5 41.5 L40 60 L36.5 41.5 L18 38 L36.5 34.5 Z"
              fill="#C89B54"
              opacity="0.28"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <circle cx="22" cy="22" r="2" fill="currentColor" />
            <circle cx="58" cy="22" r="2" fill="currentColor" />
            <circle cx="22" cy="54" r="2" fill="currentColor" />
            <circle cx="58" cy="54" r="2" fill="currentColor" />
          </>
        );
      case 18: // The Moon: crescent eclipse over twin horizon towers
        return (
          <>
            <path d="M46 18 A14 14 0 1 0 46 44 A11 11 0 1 1 46 18 Z" fill="currentColor" opacity="0.24" stroke="currentColor" strokeWidth="1.6" />
            <rect x="18" y="46" width="10" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <rect x="52" y="46" width="10" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M34 62 Q40 50 46 62" fill="none" stroke="currentColor" strokeWidth="1.3" />
          </>
        );
      case 19: // The Sun: radiant 12-ray solar disc
        return (
          <>
            <circle cx="40" cy="40" r="12" fill="#C89B54" opacity="0.34" stroke="currentColor" strokeWidth="1.8" />
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * 30 * Math.PI) / 180;
              const x1 = 40 + Math.cos(angle) * 15;
              const y1 = 40 + Math.sin(angle) * 15;
              const x2 = 40 + Math.cos(angle) * (i % 2 === 0 ? 25 : 21);
              const y2 = 40 + Math.sin(angle) * (i % 2 === 0 ? 25 : 21);
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />;
            })}
          </>
        );
      case 20: // Judgement: celestial trumpet & rising wings
        return (
          <>
            <polygon points="40,14 48,34 32,34" fill="currentColor" opacity="0.2" stroke="currentColor" strokeWidth="1.5" />
            <path d="M16 46 Q28 34 40 46 Q52 34 64 46" fill="none" stroke="currentColor" strokeWidth="1.7" />
            <path d="M22 54 Q31 44 40 54 Q49 44 58 54" fill="none" stroke="currentColor" strokeWidth="1.4" opacity="0.7" />
          </>
        );
      case 21: // The World: laurel wreath & 4 corner stars
      default:
        return (
          <>
            <ellipse cx="40" cy="40" rx="15" ry="22" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 2" />
            <ellipse cx="40" cy="40" rx="11" ry="18" fill="currentColor" opacity="0.1" stroke="currentColor" strokeWidth="1.1" />
            <circle cx="18" cy="18" r="2.2" fill="currentColor" />
            <circle cx="62" cy="18" r="2.2" fill="currentColor" />
            <circle cx="18" cy="62" r="2.2" fill="currentColor" />
            <circle cx="62" cy="62" r="2.2" fill="currentColor" />
          </>
        );
    }
  };

  return (
    <div className={`relative flex items-center justify-center rounded-t-[44px] border border-[#C89B54]/52 bg-[radial-gradient(circle_at_50%_45%,rgba(200,155,84,0.22),transparent_72%)] p-2 transition-transform ${inverted}`}>
      <svg viewBox="0 0 80 80" className="h-[80px] w-[80px] sm:h-[94px] sm:w-[94px] text-[#7D571A]" aria-hidden="true">
        {renderMajor(card.numericValue)}
      </svg>
    </div>
  );
};
