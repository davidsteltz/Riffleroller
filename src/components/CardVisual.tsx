import React, { useState } from 'react';
import type { DeckType, PlayingCard } from '../engine/decks';
import cardBackFiligree from '../assets/images/card_back_filigree_1797437005036.jpg';
import spanishCardBack from '../assets/images/spanish_card_back_1797604536531.jpg';
import tarotCardBack from '../assets/images/tarot_card_back_1797436999247.jpg';
import euchreCardBack from '../assets/images/euchre_card_back_1797604536496.jpg';
import { TarotIllustration } from './TarotArt';

export const CARD_BACK_FILIGREE = cardBackFiligree;
export const SPANISH_CARD_BACK = spanishCardBack;
export const TAROT_CARD_BACK = tarotCardBack;
export const EUCHRE_CARD_BACK = euchreCardBack;

const DECK_BACK_META: Record<
  DeckType,
  {
    src: string;
    bgClass: string;
    scaleClass: string;
    fallbackClass: string;
  }
> = {
  standard: {
    src: CARD_BACK_FILIGREE,
    bgClass: 'bg-[#0E2B21]',
    scaleClass: 'scale-[1.09]',
    fallbackClass: 'from-[#13382B] to-[#0A1F18]',
  },
  spanish: {
    src: SPANISH_CARD_BACK,
    bgClass: 'bg-[#460B12]',
    scaleClass: 'scale-[1.09]',
    fallbackClass: 'from-[#5A111A] to-[#2F070C]',
  },
  tarot: {
    src: TAROT_CARD_BACK,
    bgClass: 'bg-[#081A38]',
    scaleClass: 'scale-[1.09]',
    fallbackClass: 'from-[#0D244D] to-[#061229]',
  },
  euchre: {
    src: EUCHRE_CARD_BACK,
    bgClass: 'bg-[#260D2E]',
    scaleClass: 'scale-[1.08]',
    fallbackClass: 'from-[#361341] to-[#1B0822]',
  },
};

interface CardBackProps {
  deckType: DeckType;
  className?: string;
}

export const CardBackArt: React.FC<CardBackProps> = ({ deckType, className = '' }) => {
  const [failedDecks, setFailedDecks] = useState<Partial<Record<DeckType, boolean>>>({});
  const meta = DECK_BACK_META[deckType];
  const imgError = Boolean(failedDecks[deckType]);

  return (
    <div
      className={`relative overflow-hidden rounded-[12px] border border-[#EDE4CF]/85 ${meta.bgClass} shadow-[0_1.5px_0_rgba(18,13,8,0.52),0_8px_22px_rgba(0,0,0,0.48)] ${className}`}
    >
      {!imgError ? (
        <img
          src={meta.src}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setFailedDecks((prev) => ({ ...prev, [deckType]: true }))}
          className={`h-full w-full ${meta.scaleClass} object-cover select-none pointer-events-none`}
        />
      ) : (
        <div
          className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${meta.fallbackClass} p-2`}
        >
          <div className="flex h-full w-full items-center justify-center rounded-md border border-[#C89B54]/60">
            <span className="font-display text-lg text-[#C89B54]">✦</span>
          </div>
        </div>
      )}
      {/* Subtle linen-finish parlor lamp sheen */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-black/[0.15]" />
      <div className="pointer-events-none absolute inset-[5px] rounded-[8px] border border-[#FAF7F0]/26" />
    </div>
  );
};

function getSuitInkColor(card: PlayingCard): string {
  switch (card.colorTone) {
    case 'red':
      return 'text-[#B4252A]';
    case 'crimson':
      return 'text-[#9F2328]';
    case 'gold':
      return 'text-[#9A6E1E]';
    case 'emerald':
      return 'text-[#186043]';
    case 'indigo':
      return 'text-[#213B6E]';
    default:
      return 'text-[#16191D]';
  }
}

/**
 * Authentic symmetrical pip layouts (x%, y%, inverted) matching classic French playing cards (2-10).
 */
const PIP_LAYOUTS: Record<number, Array<[number, number, boolean]>> = {
  2: [
    [50, 18, false],
    [50, 82, true],
  ],
  3: [
    [50, 18, false],
    [50, 50, false],
    [50, 82, true],
  ],
  4: [
    [28, 19, false],
    [72, 19, false],
    [28, 81, true],
    [72, 81, true],
  ],
  5: [
    [28, 19, false],
    [72, 19, false],
    [50, 50, false],
    [28, 81, true],
    [72, 81, true],
  ],
  6: [
    [28, 19, false],
    [72, 19, false],
    [28, 50, false],
    [72, 50, false],
    [28, 81, true],
    [72, 81, true],
  ],
  7: [
    [28, 19, false],
    [72, 19, false],
    [50, 34, false],
    [28, 50, false],
    [72, 50, false],
    [28, 81, true],
    [72, 81, true],
  ],
  8: [
    [28, 19, false],
    [72, 19, false],
    [50, 34, false],
    [28, 50, false],
    [72, 50, false],
    [50, 66, true],
    [28, 81, true],
    [72, 81, true],
  ],
  9: [
    [27, 17, false],
    [73, 17, false],
    [27, 39, false],
    [73, 39, false],
    [50, 50, false],
    [27, 61, true],
    [73, 61, true],
    [27, 83, true],
    [73, 83, true],
  ],
  10: [
    [27, 17, false],
    [73, 17, false],
    [50, 28, false],
    [27, 39, false],
    [73, 39, false],
    [27, 61, true],
    [73, 61, true],
    [50, 72, true],
    [27, 83, true],
    [73, 83, true],
  ],
};

const CourtMedallion: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const isRed = card.colorTone === 'red';
  const strokeMain = isRed ? '#A42328' : '#1A1E24';
  const accentGold = '#B6893D';
  const rankLabel = card.numericValue === 11 ? 'JACK' : card.numericValue === 12 ? 'QUEEN' : 'KING';

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center rounded-[5px] border border-[#C89B54]/65 bg-gradient-to-b from-[#F5EFE0] via-[#FAF7F0] to-[#F3ECDC] px-1.5 py-1">
      <div className="pointer-events-none absolute inset-[3px] rounded-[3px] border border-[#C89B54]/35" />
      <svg viewBox="0 0 72 92" className="h-[104px] w-[80px] sm:h-[118px] sm:w-[90px]" aria-hidden="true">
        {/* Decorative symmetrical royal frame */}
        <path d="M12 16 H60 M12 76 H60" stroke={accentGold} strokeWidth="1" opacity="0.65" />
        {/* Upper royal crest */}
        {card.numericValue === 13 && (
          <path d="M22 30 L26 19 L36 25 L46 19 L50 30 Z" fill={accentGold} stroke={strokeMain} strokeWidth="1.4" strokeLinejoin="round" />
        )}
        {card.numericValue === 12 && (
          <>
            <path d="M24 30 L28 21 L36 26 L44 21 L48 30 Z" fill={accentGold} opacity="0.85" stroke={strokeMain} strokeWidth="1.3" />
            <circle cx="36" cy="18" r="2.2" fill={strokeMain} />
          </>
        )}
        {card.numericValue === 11 && (
          <path d="M25 29 Q36 16 47 29 Z" fill={accentGold} opacity="0.65" stroke={strokeMain} strokeWidth="1.4" />
        )}

        {/* Center suit emblem */}
        <text
          x="36"
          y="53"
          textAnchor="middle"
          fill={strokeMain}
          fontSize="24"
          fontFamily="Georgia, serif"
        >
          {card.suitSymbol}
        </text>

        {/* Mirrored lower crest */}
        <g transform="rotate(180 36 46)">
          {card.numericValue === 13 && (
            <path d="M22 30 L26 19 L36 25 L46 19 L50 30 Z" fill={accentGold} stroke={strokeMain} strokeWidth="1.4" strokeLinejoin="round" />
          )}
          {card.numericValue === 12 && (
            <path d="M24 30 L28 21 L36 26 L44 21 L48 30 Z" fill={accentGold} opacity="0.85" stroke={strokeMain} strokeWidth="1.3" />
          )}
          {card.numericValue === 11 && (
            <path d="M25 29 Q36 16 47 29 Z" fill={accentGold} opacity="0.65" stroke={strokeMain} strokeWidth="1.4" />
          )}
        </g>

        <text
          x="36"
          y="87"
          textAnchor="middle"
          fill="#6E5A35"
          fontSize="7.5"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontWeight="600"
          letterSpacing="1.4"
        >
          {rankLabel}
        </text>
      </svg>
    </div>
  );
};

const AceCenterpiece: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const ink = getSuitInkColor(card);
  const isSpade = card.suit === 'Spades';

  if (isSpade) {
    return (
      <div className="relative flex h-full w-full items-center justify-center">
        <svg viewBox="0 0 80 100" className="h-[106px] w-[84px] sm:h-[120px] sm:w-[96px]" aria-hidden="true">
          <circle cx="40" cy="50" r="30" fill="none" stroke="#C89B54" strokeWidth="1.2" strokeDasharray="2.5 2.5" />
          <circle cx="40" cy="50" r="24" fill="none" stroke="#C89B54" strokeWidth="0.9" opacity="0.7" />
          <path
            d="M40 20 C40 20 21 37 21 49 C21 56 26.5 60.5 32.2 60.5 C35.5 60.5 38 58.6 39 56.2 C38.8 61.5 36.4 65.4 32 68 L48 68 C43.6 65.4 41.2 61.5 41 56.2 C42 58.6 44.5 60.5 47.8 60.5 C53.5 60.5 59 56 59 49 C59 37 40 20 40 20 Z"
            fill="#16191D"
          />
          <circle cx="40" cy="46" r="3.2" fill="#FAF7F0" />
        </svg>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full items-center justify-center">
      <span className={`text-[54px] sm:text-[62px] leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.12)] ${ink}`} aria-hidden="true">
        {card.suitSymbol}
      </span>
    </div>
  );
};

const SpanishSuitGlyph: React.FC<{ suit: string; className?: string }> = ({ suit, className = 'w-11 h-11' }) => {
  if (suit === 'Oros') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <circle cx="32" cy="32" r="22" fill="#D4A33A" stroke="#8C6214" strokeWidth="2.5" />
        <circle cx="32" cy="32" r="15" fill="none" stroke="#FAF2D4" strokeWidth="1.5" strokeDasharray="3 2" />
        <path d="M32 18 L35 28 L45 32 L35 36 L32 46 L29 36 L19 32 L29 28 Z" fill="#FAF2D4" />
      </svg>
    );
  }
  if (suit === 'Copas') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path
          d="M18 14 H46 C46 28 39 36 32 37 C25 36 18 28 18 14 Z"
          fill="#B32D33"
          stroke="#75171C"
          strokeWidth="2.2"
        />
        <rect x="29" y="36" width="6" height="12" fill="#C89B54" stroke="#75171C" strokeWidth="1.8" />
        <path d="M20 50 H44 L41 46 H23 Z" fill="#C89B54" stroke="#75171C" strokeWidth="1.8" />
      </svg>
    );
  }
  if (suit === 'Espadas') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path d="M32 8 L37 40 H27 Z" fill="#32558C" stroke="#182D50" strokeWidth="2" />
        <line x1="32" y1="12" x2="32" y2="39" stroke="#DCE7F7" strokeWidth="1.5" />
        <rect x="20" y="40" width="24" height="4.5" rx="2" fill="#C89B54" stroke="#182D50" strokeWidth="1.6" />
        <rect x="29.5" y="44.5" width="5" height="9" fill="#5A3724" />
        <circle cx="32" cy="55" r="3.2" fill="#C89B54" stroke="#182D50" strokeWidth="1.4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path
        d="M27 12 C27 9 37 9 37 12 L40 50 C40 54 24 54 24 50 Z"
        fill="#246B49"
        stroke="#133D29"
        strokeWidth="2.2"
      />
      <path d="M26 23 L19 20 M38 29 L45 25 M25 38 L18 35 M39 42 L45 39" stroke="#133D29" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="32" cy="21" r="2.2" fill="#C89B54" />
      <circle cx="32" cy="36" r="2.2" fill="#C89B54" />
    </svg>
  );
};

const SpanishPipField: React.FC<{ suit: string; value: number }> = ({ suit, value }) => {
  if (value === 1) {
    return (
      <div className="relative flex h-full w-full items-center justify-center">
        <svg viewBox="0 0 80 100" className="pointer-events-none absolute h-[96px] w-[76px] opacity-65" aria-hidden="true">
          <circle cx="40" cy="50" r="31" fill="none" stroke="#B6893D" strokeWidth="1.2" strokeDasharray="3 2.5" />
          <circle cx="40" cy="50" r="24" fill="none" stroke="#B6893D" strokeWidth="0.9" />
        </svg>
        <SpanishSuitGlyph suit={suit} className="relative h-14 w-14 sm:h-16 sm:w-16 drop-shadow-[0_1px_1px_rgba(0,0,0,0.12)]" />
      </div>
    );
  }

  const layout = PIP_LAYOUTS[value] ?? [];
  const pipSize =
    value <= 3
      ? 'h-8 w-8 sm:h-9 sm:w-9'
      : value <= 6
      ? 'h-6 w-6 sm:h-7 sm:w-7'
      : 'h-[21px] w-[21px] sm:h-6 sm:w-6';

  return (
    <div className="relative h-full w-full">
      {layout.map(([x, y, inv], idx) => (
        <div
          key={idx}
          className={`absolute -translate-x-1/2 -translate-y-1/2 ${inv ? 'rotate-180' : ''}`}
          style={{ left: `${x}%`, top: `${y}%` }}
        >
          <SpanishSuitGlyph suit={suit} className={pipSize} />
        </div>
      ))}
    </div>
  );
};

const SpanishCourtMedallion: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const rankTitle =
    card.numericValue === 10 ? 'SOTA' : card.numericValue === 11 ? 'CABALLO' : 'REY';
  const strokeAccent =
    card.suit === 'Oros'
      ? '#8C6214'
      : card.suit === 'Copas'
      ? '#75171C'
      : card.suit === 'Espadas'
      ? '#1D3966'
      : '#164A32';

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-between rounded-[5px] border border-[#C89B54]/70 bg-gradient-to-b from-[#F4ECE0] via-[#FAF7F0] to-[#EFE5D0] px-1.5 py-2">
      <div className="pointer-events-none absolute inset-[3px] rounded-[3px] border border-[#C89B54]/35" />
      <svg viewBox="0 0 80 34" className="h-6 w-14 shrink-0" aria-hidden="true">
        {card.numericValue === 12 ? (
          <>
            <path d="M18 27 L23 11 L32 19 L40 8 L48 19 L57 11 L62 27 Z" fill="#D4A33A" stroke={strokeAccent} strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="40" cy="6" r="2.1" fill={strokeAccent} />
          </>
        ) : card.numericValue === 11 ? (
          <>
            <path d="M22 27 C24 16 31 10 42 10 L51 15 L47 19 L43 17 L44 27 Z" fill="#D4A33A" stroke={strokeAccent} strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M18 28 H62" stroke={strokeAccent} strokeWidth="1.4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M22 26 Q40 8 58 26 Z" fill="#D4A33A" opacity="0.88" stroke={strokeAccent} strokeWidth="1.5" />
            <path d="M18 26 H62" stroke={strokeAccent} strokeWidth="1.6" strokeLinecap="round" />
            <path d="M40 12 L42 17 L40 20 L38 17 Z" fill="#FAF7F0" stroke={strokeAccent} strokeWidth="0.9" />
          </>
        )}
      </svg>
      <SpanishSuitGlyph suit={card.suit} className="h-12 w-12 sm:h-14 sm:w-14 drop-shadow-[0_1px_1px_rgba(0,0,0,0.14)]" />
      <span
        className="font-display text-[10px] font-bold tracking-[0.18em]"
        style={{ color: strokeAccent }}
      >
        {rankTitle}
      </span>
    </div>
  );
};

interface InteractiveCardProps {
  card: PlayingCard;
  faceUp: boolean;
  selected?: boolean;
  onFlip: () => void;
  onSelect?: () => void;
  style?: React.CSSProperties;
  className?: string;
}

export const InteractiveCard: React.FC<InteractiveCardProps> = ({
  card,
  faceUp,
  selected = false,
  onFlip,
  onSelect,
  style,
  className = '',
}) => {
  const ink = getSuitInkColor(card);
  const isTarot = card.deckType === 'tarot';
  const isSpanish = card.deckType === 'spanish';

  const orientationText = isTarot && card.reversed ? ' (Reversed)' : '';
  const ariaLabel = faceUp
    ? `${card.name}${orientationText}. Press to turn face down.`
    : `Face-down card from ${card.deckType} deck. Press to turn face up.`;

  const spanishBreaks =
    card.suit === 'Oros' ? 0 : card.suit === 'Copas' ? 1 : card.suit === 'Espadas' ? 2 : 3;

  const pipCoords = !isTarot && !isSpanish ? PIP_LAYOUTS[card.numericValue] : undefined;

  return (
    <button
      type="button"
      onClick={() => {
        onFlip();
        onSelect?.();
      }}
      onFocus={() => onSelect?.()}
      aria-label={ariaLabel}
      aria-pressed={faceUp}
      style={style}
      className={`card-deal-in group perspective-1200 relative h-[214px] w-[152px] sm:h-[238px] sm:w-[170px] shrink-0 rounded-[12px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D2E22] transition-transform duration-200 hover:-translate-y-2 hover:z-20 ${
        selected ? 'ring-2 ring-[#C89B54]/85 ring-offset-2 ring-offset-[#0D2E22]' : ''
      } ${className}`}
    >
      <div
        className={`preserve-3d relative h-full w-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          faceUp ? '' : 'rotate-y-180'
        }`}
      >
        {/* Front Face */}
        <div className="backface-hidden absolute inset-0 overflow-hidden rounded-[12px] border border-[#D4C9B1] bg-[#FAF7F0] shadow-[0_12px_28px_rgba(0,0,0,0.44)]">
          <div className="flex h-full w-full flex-col justify-between p-2.5">
            {isTarot ? (
              <div className="flex h-full flex-col items-center justify-between rounded-[7px] border border-[#C89B54]/60 bg-gradient-to-b from-[#FAF7F0] to-[#F3ECD9] px-2.5 py-2.5 text-center">
                <span className="font-mono text-xs font-semibold tracking-wider text-[#6D5428] tabular-nums">
                  {card.shortRank}
                </span>
                <TarotIllustration card={card} />
                <div>
                  <p className="font-display text-xs sm:text-[13px] font-semibold leading-tight text-[#1E1A16]">
                    {card.name}
                  </p>
                  <p className="mt-0.5 text-[10.5px] font-medium text-[#7C5A21]">
                    {card.reversed ? 'Reversed ↓' : card.isMajorArcana ? 'Major Arcana' : card.suit}
                  </p>
                </div>
              </div>
            ) : isSpanish ? (
              <div className="relative flex h-full flex-col justify-between rounded-[7px] border-2 border-[#3C2F23]/65 bg-gradient-to-b from-[#FAF7F0] to-[#F5EEDD] px-2 py-1.5">
                {spanishBreaks > 0 && (
                  <div className="pointer-events-none absolute -top-[2px] left-1/2 flex -translate-x-1/2 gap-1.5">
                    {Array.from({ length: spanishBreaks }).map((_, i) => (
                      <span key={i} className="block h-[3px] w-2.5 bg-[#FAF7F0]" />
                    ))}
                  </div>
                )}
                {spanishBreaks > 0 && (
                  <div className="pointer-events-none absolute -bottom-[2px] left-1/2 flex -translate-x-1/2 gap-1.5">
                    {Array.from({ length: spanishBreaks }).map((_, i) => (
                      <span key={i} className="block h-[3px] w-2.5 bg-[#F5EEDD]" />
                    ))}
                  </div>
                )}
                <div className="flex items-start justify-between px-0.5">
                  <span className={`font-display text-[15px] font-bold leading-none tabular-nums ${ink}`}>
                    {card.shortRank}
                  </span>
                  <span className="text-[10px] font-medium text-[#5A4E40]">{card.suit}</span>
                </div>
                <div className="relative my-1 flex-1 min-h-0 px-0.5">
                  {card.numericValue >= 10 ? (
                    <SpanishCourtMedallion card={card} />
                  ) : (
                    <SpanishPipField suit={card.suit} value={card.numericValue} />
                  )}
                </div>
                <div className="flex items-end justify-between px-0.5 rotate-180">
                  <span className={`font-display text-[15px] font-bold leading-none tabular-nums ${ink}`}>
                    {card.shortRank}
                  </span>
                  <span className="text-[10px] font-medium text-[#5A4E40]">{card.suit}</span>
                </div>
              </div>
            ) : (
              /* Standard 52 & Euchre — Corner indices + authentic pip layouts / court medallions */
              <div className="relative h-full w-full">
                {/* Top-Left Index */}
                <div className={`absolute left-0.5 top-0 flex flex-col items-center leading-none ${ink}`}>
                  <span className="font-display text-[17px] sm:text-[18px] font-bold tracking-tight tabular-nums">
                    {card.shortRank}
                  </span>
                  <span className="text-[12px] sm:text-[13px]">{card.suitSymbol}</span>
                </div>

                {/* Inner Artwork Field */}
                <div className="absolute inset-x-[22px] sm:inset-x-[25px] inset-y-[14px] sm:inset-y-[16px]">
                  {card.numericValue === 1 ? (
                    <AceCenterpiece card={card} />
                  ) : card.numericValue >= 11 ? (
                    <CourtMedallion card={card} />
                  ) : pipCoords ? (
                    <div className="relative h-full w-full">
                      {pipCoords.map(([x, y, inv], idx) => (
                        <span
                          key={idx}
                          aria-hidden="true"
                          className={`absolute -translate-x-1/2 -translate-y-1/2 leading-none ${
                            card.numericValue >= 8 ? 'text-[16px] sm:text-[19px]' : 'text-[19px] sm:text-[22px]'
                          } ${ink} ${inv ? 'rotate-180' : ''}`}
                          style={{ left: `${x}%`, top: `${y}%` }}
                        >
                          {card.suitSymbol}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>

                {/* Bottom-Right Index */}
                <div className={`absolute bottom-0 right-0.5 flex rotate-180 flex-col items-center leading-none ${ink}`}>
                  <span className="font-display text-[17px] sm:text-[18px] font-bold tracking-tight tabular-nums">
                    {card.shortRank}
                  </span>
                  <span className="text-[12px] sm:text-[13px]">{card.suitSymbol}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Back Face */}
        <div className="backface-hidden rotate-y-180 absolute inset-0">
          <CardBackArt deckType={card.deckType} className="h-full w-full" />
        </div>
      </div>
    </button>
  );
};
