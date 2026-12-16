import React, { useState } from 'react';
import type { DeckType, PlayingCard } from '../engine/decks';
import cardBackFiligree from '../assets/images/card_back_filigree_1797437005036.jpg';
import tarotCardBack from '../assets/images/tarot_card_back_1797436999247.jpg';

export const CARD_BACK_FILIGREE = cardBackFiligree;
export const TAROT_CARD_BACK = tarotCardBack;

interface CardBackProps {
  deckType: DeckType;
  className?: string;
}

export const CardBackArt: React.FC<CardBackProps> = ({ deckType, className = '' }) => {
  const [imgError, setImgError] = useState(false);
  const src = deckType === 'tarot' ? TAROT_CARD_BACK : CARD_BACK_FILIGREE;

  const tintOverlay =
    deckType === 'spanish'
      ? 'bg-[#5A1E1B]/35 mix-blend-multiply'
      : deckType === 'euchre'
        ? 'bg-[#17304F]/30 mix-blend-multiply'
        : '';

  return (
    <div
      className={`relative overflow-hidden rounded-[10px] border border-[#E7DEC8]/75 bg-[#102E24] shadow-[0_6px_18px_rgba(0,0,0,0.42)] ${className}`}
    >
      {!imgError ? (
        <img
          src={src}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full scale-[1.09] object-cover select-none pointer-events-none"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#13382B] to-[#0A1F18] p-2">
          <div className="flex h-full w-full items-center justify-center rounded-md border border-[#C89B54]/60">
            <span className="font-display text-lg text-[#C89B54]">✦</span>
          </div>
        </div>
      )}
      {tintOverlay && <div className={`pointer-events-none absolute inset-0 ${tintOverlay}`} />}
      <div className="pointer-events-none absolute inset-[4px] rounded-[7px] border border-[#FAF7F0]/35" />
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
      return 'text-[#1A1D21]';
  }
}

const SpanishSuitGlyph: React.FC<{ suit: string; className?: string }> = ({ suit, className = 'w-10 h-10' }) => {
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
  // Bastos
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

const TarotEmblem: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const inverted = card.reversed ? 'rotate-180' : '';

  if (card.isMajorArcana) {
    return (
      <svg viewBox="0 0 80 80" className={`h-14 w-14 text-[#8C6422] transition-transform ${inverted}`} aria-hidden="true">
        <circle cx="40" cy="40" r="30" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2.5 2.5" />
        <circle cx="40" cy="40" r="22" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <path
          d="M40 12 L44.5 33.5 L66 40 L44.5 46.5 L40 68 L35.5 46.5 L14 40 L35.5 33.5 Z"
          fill="currentColor"
          opacity="0.18"
          stroke="currentColor"
          strokeWidth="1.3"
        />
        <circle cx="40" cy="40" r="6" fill="currentColor" />
      </svg>
    );
  }

  if (card.suit === 'Cups') {
    return (
      <svg viewBox="0 0 64 64" className={`h-12 w-12 text-[#213B6E] ${inverted}`} aria-hidden="true">
        <path d="M18 14 H46 C46 28 39 36 32 37 C25 36 18 28 18 14 Z" fill="currentColor" opacity="0.18" stroke="currentColor" strokeWidth="2" />
        <line x1="32" y1="37" x2="32" y2="50" stroke="currentColor" strokeWidth="2.2" />
        <path d="M21 51 H43" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (card.suit === 'Wands') {
    return (
      <svg viewBox="0 0 64 64" className={`h-12 w-12 text-[#9A6E1E] ${inverted}`} aria-hidden="true">
        <line x1="32" y1="10" x2="32" y2="54" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M32 22 L42 16 M32 34 L22 28 M32 44 L41 39" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="32" cy="10" r="3" fill="currentColor" />
      </svg>
    );
  }
  if (card.suit === 'Swords') {
    return (
      <svg viewBox="0 0 64 64" className={`h-12 w-12 text-[#1F2937] ${inverted}`} aria-hidden="true">
        <path d="M32 8 L36 40 H28 Z" fill="currentColor" opacity="0.18" stroke="currentColor" strokeWidth="1.8" />
        <line x1="20" y1="41" x2="44" y2="41" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        <line x1="32" y1="41" x2="32" y2="54" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    );
  }
  // Pentacles
  return (
    <svg viewBox="0 0 64 64" className={`h-12 w-12 text-[#186043] ${inverted}`} aria-hidden="true">
      <circle cx="32" cy="32" r="20" fill="currentColor" opacity="0.14" stroke="currentColor" strokeWidth="2" />
      <polygon
        points="32,15 36.8,26.8 49.5,27.7 39.7,35.9 42.8,48.3 32,41.6 21.2,48.3 24.3,35.9 14.5,27.7 27.2,26.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
};

interface InteractiveCardProps {
  card: PlayingCard;
  faceUp: boolean;
  selected?: boolean;
  onFlip: () => void;
  onSelect?: () => void;
}

export const InteractiveCard: React.FC<InteractiveCardProps> = ({
  card,
  faceUp,
  selected = false,
  onFlip,
  onSelect,
}) => {
  const ink = getSuitInkColor(card);
  const isTarot = card.deckType === 'tarot';
  const isSpanish = card.deckType === 'spanish';

  const orientationText = isTarot && card.reversed ? ' (Reversed)' : '';
  const ariaLabel = faceUp
    ? `${card.name}${orientationText}. Press to turn face down.`
    : `Face-down card from ${card.deckType} deck. Press to turn face up.`;

  // Traditional Spanish "pintas" border breaks: Oros 0, Copas 1, Espadas 2, Bastos 3
  const spanishBreaks =
    card.suit === 'Oros' ? 0 : card.suit === 'Copas' ? 1 : card.suit === 'Espadas' ? 2 : 3;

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
      className={`group perspective-1200 relative h-[182px] w-[126px] shrink-0 rounded-[11px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D2E22] transition-transform duration-200 hover:-translate-y-1.5 ${
        selected ? 'ring-2 ring-[#C89B54]/80 ring-offset-2 ring-offset-[#0D2E22]' : ''
      }`}
    >
      <div
        className={`preserve-3d relative h-full w-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          faceUp ? '' : 'rotate-y-180'
        }`}
      >
        {/* Front Face */}
        <div className="backface-hidden absolute inset-0 overflow-hidden rounded-[10px] border border-[#D8CEB8] bg-[#FAF7F0] shadow-[0_8px_22px_rgba(0,0,0,0.38)]">
          <div className="flex h-full w-full flex-col justify-between p-2.5">
            {isTarot ? (
              <div className="flex h-full flex-col items-center justify-between rounded-[6px] border border-[#C89B54]/55 px-2 py-2 text-center">
                <span className="font-mono text-[11px] font-semibold tracking-wider text-[#6D5428] tabular-nums">
                  {card.shortRank}
                </span>
                <TarotEmblem card={card} />
                <div>
                  <p className="font-display text-[12px] font-semibold leading-tight text-[#1E1A16]">
                    {card.name}
                  </p>
                  <p className="mt-0.5 text-[10px] font-medium text-[#7C5A21]">
                    {card.reversed ? 'Reversed ↓' : card.isMajorArcana ? 'Major Arcana' : card.suit}
                  </p>
                </div>
              </div>
            ) : isSpanish ? (
              <div className="relative flex h-full flex-col justify-between rounded-[6px] border-2 border-[#3C2F23]/65 px-2 py-1.5">
                {/* Authentic Spanish pinta notches along top hairline */}
                {spanishBreaks > 0 && (
                  <div className="pointer-events-none absolute -top-[2px] left-1/2 flex -translate-x-1/2 gap-1.5">
                    {Array.from({ length: spanishBreaks }).map((_, i) => (
                      <span key={i} className="block h-[3px] w-2 bg-[#FAF7F0]" />
                    ))}
                  </div>
                )}
                <div className="flex items-start justify-between">
                  <span className={`font-display text-base font-bold leading-none tabular-nums ${ink}`}>
                    {card.shortRank}
                  </span>
                  <span className="text-[10px] font-medium text-[#5A4E40]">{card.suit}</span>
                </div>
                <div className="flex flex-col items-center justify-center">
                  <SpanishSuitGlyph suit={card.suit} className="h-12 w-12" />
                  {card.numericValue >= 10 && (
                    <span className={`mt-1 font-display text-[11px] font-semibold ${ink}`}>
                      {card.name.split(' ')[0]}
                    </span>
                  )}
                </div>
                <div className="flex items-end justify-between rotate-180">
                  <span className={`font-display text-base font-bold leading-none tabular-nums ${ink}`}>
                    {card.shortRank}
                  </span>
                  <span className="text-[10px] font-medium text-[#5A4E40]">{card.suit}</span>
                </div>
              </div>
            ) : (
              /* Standard 52 & Euchre */
              <>
                <div className={`flex flex-col items-start leading-none ${ink}`}>
                  <span className="font-display text-lg font-bold tracking-tight tabular-nums">
                    {card.shortRank}
                  </span>
                  <span className="text-sm">{card.suitSymbol}</span>
                </div>

                <div className="flex flex-col items-center justify-center">
                  <span className={`text-5xl leading-none ${ink}`} aria-hidden="true">
                    {card.suitSymbol}
                  </span>
                  {(card.numericValue === 1 || card.numericValue >= 11) && (
                    <span className="mt-1 font-display text-[10px] font-semibold tracking-wide text-[#57524A]">
                      {card.name.split(' ')[0]}
                    </span>
                  )}
                </div>

                <div className={`flex rotate-180 flex-col items-start leading-none ${ink}`}>
                  <span className="font-display text-lg font-bold tracking-tight tabular-nums">
                    {card.shortRank}
                  </span>
                  <span className="text-sm">{card.suitSymbol}</span>
                </div>
              </>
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
