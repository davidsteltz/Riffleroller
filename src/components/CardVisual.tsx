import React, { useState } from 'react';
import { Check } from 'lucide-react';
import type { DeckType, PlayingCard } from '../engine/decks';
import cardBackFiligree from '../assets/images/card_back_filigree_1797437005036.jpg';
import spanishCardBack from '../assets/images/spanish_card_back_1797604536531.jpg';
import tarotCardBack from '../assets/images/tarot_card_back_1797436999247.jpg';
import euchreCardBack from '../assets/images/euchre_card_back_1797604536496.jpg';
import jokerGrandArt from '../assets/images/joker_grand_parlor_1797871496628.jpg';
import jokerHarlequinArt from '../assets/images/joker_velvet_harlequin_1797871496626.jpg';
import courtKingArt from '../assets/images/court_king_woodcut_1797871499037.jpg';
import courtQueenArt from '../assets/images/court_queen_woodcut_1797871496684.jpg';
import courtJackArt from '../assets/images/court_jack_woodcut_1797871499963.jpg';
import spanishCaballoArt from '../assets/images/spanish_caballo_woodcut_1797871502034.jpg';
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
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.08] via-transparent to-black/[0.15]" />
      <div className="pointer-events-none absolute inset-[5px] rounded-[8px] border border-[#FAF7F0]/26" />
    </div>
  );
};

function getSuitInkColor(card: PlayingCard): string {
  switch (card.colorTone) {
    case 'red':
      return 'text-[#B02227]';
    case 'crimson':
      return 'text-[#961E24]';
    case 'gold':
      return 'text-[#916516]';
    case 'emerald':
      return 'text-[#15593E]';
    case 'indigo':
      return 'text-[#1E3768]';
    default:
      return 'text-[#16191D]';
  }
}

function getSuitHex(card: PlayingCard): { ink: string; wash: string; border: string } {
  if (card.suit === 'Hearts') return { ink: '#A32127', wash: 'rgba(176,34,39,0.09)', border: 'rgba(176,34,39,0.42)' };
  if (card.suit === 'Diamonds') return { ink: '#B52A25', wash: 'rgba(196,120,40,0.11)', border: 'rgba(181,122,42,0.48)' };
  if (card.suit === 'Clubs') return { ink: '#1B2D26', wash: 'rgba(22,74,50,0.08)', border: 'rgba(32,72,56,0.42)' };
  if (card.suit === 'Spades') return { ink: '#171C24', wash: 'rgba(26,38,62,0.08)', border: 'rgba(40,48,66,0.45)' };
  if (card.suit === 'Oros') return { ink: '#8C6214', wash: 'rgba(200,155,60,0.13)', border: 'rgba(168,124,38,0.52)' };
  if (card.suit === 'Copas') return { ink: '#881B21', wash: 'rgba(165,36,42,0.10)', border: 'rgba(148,36,42,0.46)' };
  if (card.suit === 'Espadas') return { ink: '#1D3966', wash: 'rgba(38,68,122,0.10)', border: 'rgba(44,76,130,0.46)' };
  return { ink: '#164A32', wash: 'rgba(28,104,68,0.10)', border: 'rgba(28,96,64,0.46)' };
}

/** Delicate antique botanical corner flourishes adding heirloom depth to every card face */
const OrnateCornerFlourishes: React.FC<{ stroke?: string; opacity?: number }> = ({
  stroke = '#B98E44',
  opacity = 0.58,
}) => (
  <svg
    viewBox="0 0 120 180"
    preserveAspectRatio="none"
    className="pointer-events-none absolute inset-0 h-full w-full"
    aria-hidden="true"
  >
    <g fill="none" stroke={stroke} strokeWidth="0.9" opacity={opacity} strokeLinecap="round">
      <path d="M8 22 V10 Q8 8 10 8 H22" />
      <path d="M12 16 Q12 12 16 12" />
      <circle cx="10" cy="10" r="1.2" fill={stroke} />

      <path d="M112 22 V10 Q112 8 110 8 H98" />
      <path d="M108 16 Q108 12 104 12" />
      <circle cx="110" cy="10" r="1.2" fill={stroke} />

      <path d="M8 158 V170 Q8 172 10 172 H22" />
      <path d="M12 164 Q12 168 16 168" />
      <circle cx="10" cy="170" r="1.2" fill={stroke} />

      <path d="M112 158 V170 Q112 172 110 172 H98" />
      <path d="M108 164 Q108 168 104 168" />
      <circle cx="110" cy="170" r="1.2" fill={stroke} />
    </g>
  </svg>
);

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

/** Full-bleed heirloom engraved Joker card face cycling Grand Parlor & Velvet Harlequin variants */
const JokerCardFace: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const [imgError, setImgError] = useState(false);
  const isHarlequin = card.jokerVariant === 'harlequin';
  const imgSrc = isHarlequin ? jokerHarlequinArt : jokerGrandArt;
  const titleLabel = isHarlequin ? 'HARLEQUIN' : 'GRAND JOKER';
  const roman = card.name.split(' ').pop() ?? 'I';

  return (
    <div
      className={`relative flex h-full w-full flex-col overflow-hidden rounded-[11px] ${
        isHarlequin ? 'bg-[#0C152B]' : 'bg-[#F8F1E1]'
      }`}
    >
      {!imgError ? (
        <img
          src={imgSrc}
          alt={card.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`absolute inset-0 h-full w-full object-cover select-none pointer-events-none ${
            isHarlequin ? 'scale-[1.06]' : 'scale-[1.04]'
          }`}
        />
      ) : (
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center p-3 text-center ${
            isHarlequin
              ? 'bg-gradient-to-b from-[#111E3F] to-[#080F21] text-[#E8C882]'
              : 'bg-gradient-to-b from-[#FAF3E3] to-[#ECE0C4] text-[#8A1E24]'
          }`}
        >
          <span className="font-display text-4xl">✦</span>
          <span className="mt-2 font-display text-xs tracking-[0.2em] font-bold">{titleLabel}</span>
        </div>
      )}

      {/* Corner engraved indices */}
      <div
        className={`pointer-events-none absolute left-1.5 top-1.5 flex flex-col items-center rounded px-1 py-0.5 leading-none ${
          isHarlequin ? 'bg-[#0A1328]/80 text-[#F4D692]' : 'bg-[#FAF5E9]/88 text-[#8D1E23]'
        }`}
      >
        <span className="font-display text-[11px] font-bold tracking-wider">J</span>
        <span className="text-[9px]">{isHarlequin ? '☽' : '✦'}</span>
      </div>

      <div
        className={`pointer-events-none absolute right-1.5 top-1.5 rounded px-1 py-0.5 font-mono text-[9px] font-bold leading-none ${
          isHarlequin ? 'bg-[#0A1328]/80 text-[#E5C172]' : 'bg-[#FAF5E9]/88 text-[#7C5A21]'
        }`}
      >
        {roman}
      </div>

      {/* Bottom engraved ribbon caption */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 px-2 pb-1.5 pt-4 text-center ${
          isHarlequin
            ? 'bg-gradient-to-t from-[#081022]/92 via-[#081022]/65 to-transparent'
            : 'bg-gradient-to-t from-[#F7EFE0]/95 via-[#F7EFE0]/72 to-transparent'
        }`}
      >
        <span
          className={`font-display text-[9.5px] font-bold tracking-[0.22em] ${
            isHarlequin ? 'text-[#F5D896]' : 'text-[#6B1D20]'
          }`}
        >
          {titleLabel}
        </span>
      </div>

      {/* Delicate gilt frame sheen */}
      <div className="pointer-events-none absolute inset-[4px] rounded-[7px] border border-[#C89B54]/55" />
    </div>
  );
};

/** Ornate illustrated French Court Cards (Jack, Queen, King) combining bespoke woodcut engravings with suit-specific heraldry */
const CourtMedallion: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const [imgError, setImgError] = useState(false);
  const { ink, wash, border } = getSuitHex(card);
  const portraitSrc =
    card.numericValue === 11
      ? courtJackArt
      : card.numericValue === 12
      ? courtQueenArt
      : courtKingArt;
  const rankLabel =
    card.numericValue === 11 ? 'JACK' : card.numericValue === 12 ? 'QUEEN' : 'KING';

  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden rounded-[6px] border"
      style={{
        borderColor: border,
        backgroundColor: '#FAF4E6',
        backgroundImage: `linear-gradient(180deg, ${wash} 0%, rgba(250,244,230,0.4) 52%, ${wash} 100%)`,
      }}
    >
      {/* Inner recessed hairline molding */}
      <div
        className="pointer-events-none absolute inset-[2.5px] z-10 rounded-[4px] border"
        style={{ borderColor: 'rgba(182,137,61,0.48)' }}
      />

      {/* Bespoke woodcut engraving portrait blended into cream stock */}
      {!imgError ? (
        <img
          src={portraitSrc}
          alt={card.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`absolute inset-0 h-full w-full object-cover object-top mix-blend-multiply select-none pointer-events-none ${
            card.numericValue === 13 ? 'scale-[1.12]' : 'scale-[1.09]'
          }`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <span className="text-4xl" style={{ color: ink }}>
            {card.suitSymbol}
          </span>
        </div>
      )}

      {/* Subtle suit-tinted vignette + engraved corners */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          boxShadow: `inset 0 0 18px ${wash}`,
        }}
      />

      {/* Suit heraldry corner medallions tying portrait unambiguously to its suit */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-1 top-1 z-10 flex h-5 w-5 items-center justify-center rounded-full border border-[#C89B54]/65 bg-[#FAF5E9]/92 text-[11px] leading-none shadow-sm"
        style={{ color: ink }}
      >
        {card.suitSymbol}
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1 bottom-4 z-10 flex h-4 w-4 items-center justify-center rounded-full border border-[#C89B54]/60 bg-[#FAF5E9]/90 text-[9px] leading-none rotate-180"
        style={{ color: ink }}
      >
        {card.suitSymbol}
      </span>

      {/* Refined engraved rank banner */}
      <div className="pointer-events-none relative z-10 mt-auto border-t border-[#C89B54]/45 bg-[#FAF4E6]/92 px-1 py-[2px] text-center">
        <span
          className="font-display text-[8.5px] font-bold tracking-[0.2em]"
          style={{ color: ink }}
        >
          {rankLabel}
        </span>
      </div>
    </div>
  );
};

const AceCenterpiece: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const { ink, wash } = getSuitHex(card);
  const isSpade = card.suit === 'Spades';

  if (isSpade) {
    return (
      <div className="relative flex h-full w-full items-center justify-center">
        <svg viewBox="0 0 100 124" className="h-[126px] w-[102px] sm:h-[144px] sm:w-[116px]" aria-hidden="true">
          {/* Outer laurel wreath halo */}
          <circle cx="50" cy="62" r="42" fill={wash} stroke="#B98E44" strokeWidth="1" strokeDasharray="3 2.5" />
          <circle cx="50" cy="62" r="36" fill="none" stroke="#B98E44" strokeWidth="1.2" />
          <circle cx="50" cy="62" r="32" fill="none" stroke="#16191D" strokeWidth="0.6" opacity="0.45" />
          {/* Decorative compass spokes */}
          <path d="M50 14 V22 M50 102 V110 M8 62 H16 M84 62 H92" stroke="#B98E44" strokeWidth="1.3" strokeLinecap="round" />
          <path
            d="M50 26 C50 26 26 48 26 62 C26 71 33 77 40 77 C44 77 47.2 74.6 48.6 71.5 C48.4 78.2 45.2 83 39.5 87 H60.5 C54.8 83 51.6 78.2 51.4 71.5 C52.8 74.6 56 77 60 77 C67 77 74 71 74 62 C74 48 50 26 50 26 Z"
            fill="#16191D"
            stroke="#C89B54"
            strokeWidth="0.8"
          />
          <circle cx="50" cy="58" r="4.2" fill="#FAF5E9" stroke="#C89B54" strokeWidth="0.9" />
          <circle cx="50" cy="58" r="1.4" fill="#16191D" />
        </svg>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <svg viewBox="0 0 96 96" className="pointer-events-none absolute h-[96px] w-[96px] sm:h-[110px] sm:w-[110px]" aria-hidden="true">
        <circle cx="48" cy="48" r="36" fill={wash} stroke="#B98E44" strokeWidth="1" strokeDasharray="3 2.5" />
        <circle cx="48" cy="48" r="29" fill="none" stroke="#B98E44" strokeWidth="0.85" opacity="0.7" />
      </svg>
      <span
        className="relative text-[56px] sm:text-[66px] leading-none drop-shadow-[0_2px_2px_rgba(0,0,0,0.14)]"
        style={{ color: ink }}
        aria-hidden="true"
      >
        {card.suitSymbol}
      </span>
    </div>
  );
};

const SpanishSuitGlyph: React.FC<{ suit: string; className?: string }> = ({ suit, className = 'w-11 h-11' }) => {
  if (suit === 'Oros') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <circle cx="32" cy="32" r="22" fill="#D4A33A" stroke="#7A530E" strokeWidth="2.4" />
        <circle cx="32" cy="32" r="16" fill="none" stroke="#FAF2D4" strokeWidth="1.4" strokeDasharray="3 2" />
        <circle cx="32" cy="32" r="11" fill="#C48F28" opacity="0.45" />
        <path d="M32 16 L35.5 27.5 L47 32 L35.5 36.5 L32 48 L28.5 36.5 L17 32 L28.5 27.5 Z" fill="#FAF2D4" />
      </svg>
    );
  }
  if (suit === 'Copas') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path
          d="M17 13 H47 C47 28 39 36 32 37 C25 36 17 28 17 13 Z"
          fill="#B32D33"
          stroke="#6B1317"
          strokeWidth="2.2"
        />
        <path d="M22 18 H42" stroke="#F6D59A" strokeWidth="1.4" opacity="0.85" />
        <rect x="29" y="36" width="6" height="12" fill="#C89B54" stroke="#6B1317" strokeWidth="1.7" />
        <path d="M19 51 H45 L41 46 H23 Z" fill="#C89B54" stroke="#6B1317" strokeWidth="1.8" />
      </svg>
    );
  }
  if (suit === 'Espadas') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path d="M32 7 L37.5 40 H26.5 Z" fill="#32558C" stroke="#182D50" strokeWidth="2" />
        <line x1="32" y1="11" x2="32" y2="39" stroke="#DCE7F7" strokeWidth="1.6" />
        <rect x="19" y="40" width="26" height="4.5" rx="2" fill="#C89B54" stroke="#182D50" strokeWidth="1.6" />
        <rect x="29.5" y="44.5" width="5" height="9" fill="#5A3724" />
        <circle cx="32" cy="55.5" r="3.4" fill="#C89B54" stroke="#182D50" strokeWidth="1.4" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path
        d="M27 12 C27 8.5 37 8.5 37 12 L40.5 50 C40.5 54 23.5 54 23.5 50 Z"
        fill="#246B49"
        stroke="#123A27"
        strokeWidth="2.2"
      />
      <path d="M26 23 L18 19 M38 29 L46 25 M25 38 L17 35 M39 42 L46 39" stroke="#123A27" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="32" cy="21" r="2.3" fill="#D4A33A" />
      <circle cx="32" cy="36" r="2.3" fill="#D4A33A" />
    </svg>
  );
};

const SpanishPipField: React.FC<{ suit: string; value: number }> = ({ suit, value }) => {
  if (value === 1) {
    return (
      <div className="relative flex h-full w-full items-center justify-center">
        <svg viewBox="0 0 92 114" className="pointer-events-none absolute h-[112px] w-[90px]" aria-hidden="true">
          <circle cx="46" cy="57" r="37" fill="rgba(182,137,61,0.08)" stroke="#B6893D" strokeWidth="1.2" strokeDasharray="3 2.5" />
          <circle cx="46" cy="57" r="30" fill="none" stroke="#B6893D" strokeWidth="0.95" />
        </svg>
        <SpanishSuitGlyph suit={suit} className="relative h-16 w-16 sm:h-[70px] sm:w-[70px] drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.16)]" />
      </div>
    );
  }

  const layout = PIP_LAYOUTS[value] ?? [];
  const pipSize =
    value <= 3
      ? 'h-8 w-8 sm:h-10 sm:w-10'
      : value <= 6
      ? 'h-6 w-6 sm:h-7 sm:w-7'
      : 'h-[21px] w-[21px] sm:h-6 sm:w-6';

  return (
    <div className="relative h-full w-full">
      {layout.map(([x, y, inv], idx) => (
        <div
          key={idx}
          className={`absolute -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_1px_1px_rgba(0,0,0,0.12)] ${inv ? 'rotate-180' : ''}`}
          style={{ left: `${x}%`, top: `${y}%` }}
        >
          <SpanishSuitGlyph suit={suit} className={pipSize} />
        </div>
      ))}
    </div>
  );
};

/** Ornate Spanish Courts: Caballo uses the bespoke rearing Andalusian engraving; Sota & Rey use richly layered character medallions */
const SpanishCourtMedallion: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const [imgError, setImgError] = useState(false);
  const { ink, wash, border } = getSuitHex(card);
  const rankTitle =
    card.numericValue === 10 ? 'SOTA' : card.numericValue === 11 ? 'CABALLO' : 'REY';

  if (card.numericValue === 11 && !imgError) {
    return (
      <div
        className="relative flex h-full w-full flex-col overflow-hidden rounded-[6px] border"
        style={{ borderColor: border, backgroundColor: '#FAF4E6' }}
      >
        <img
          src={spanishCaballoArt}
          alt={card.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="absolute inset-0 h-full w-full object-cover scale-[1.06] select-none pointer-events-none"
        />
        <span className="pointer-events-none absolute right-1 top-1 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-[#C89B54]/70 bg-[#FAF5E9]/92 shadow-sm">
          <SpanishSuitGlyph suit={card.suit} className="h-4 w-4" />
        </span>
        <div className="pointer-events-none relative z-10 mt-auto border-t border-[#C89B54]/55 bg-[#FAF4E6]/92 px-1 py-[2px] text-center">
          <span className="font-display text-[9px] font-bold tracking-[0.2em]" style={{ color: ink }}>
            CABALLO
          </span>
        </div>
      </div>
    );
  }

  // Sota (10) & Rey (12) — layered baroque portrait medallion with rich character silhouettes
  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden rounded-[6px] border px-1.5 py-2"
      style={{
        borderColor: border,
        backgroundColor: '#FAF4E6',
        backgroundImage: `radial-gradient(circle at 50% 42%, rgba(255,250,235,0.95) 0%, ${wash} 100%)`,
      }}
    >
      <div className="pointer-events-none absolute inset-[3px] rounded-[3px] border border-[#C89B54]/45" />
      {/* Sunburst engraving arch behind court crest */}
      <svg viewBox="0 0 96 112" className="relative h-[86%] w-full" aria-hidden="true">
        <path d="M12 104 V42 A36 36 0 0 1 84 42 V104" fill={wash} stroke="#B98E44" strokeWidth="1.2" />
        <path d="M16 102 V44 A32 32 0 0 1 80 44 V102" fill="none" stroke="#B98E44" strokeWidth="0.7" strokeDasharray="2.5 2" />
        {card.numericValue === 12 ? (
          /* Rey: tall royal crown, dignified bearded visage, velvet cloak & scepter */
          <g>
            <path d="M22 102 Q48 78 74 102 Z" fill={ink} opacity="0.88" stroke="#C89B54" strokeWidth="1.2" />
            <path d="M31 102 L48 78 L65 102 Z" fill="#F4EAD2" opacity="0.9" />
            <ellipse cx="48" cy="52" rx="13" ry="15" fill="#F6EBCE" stroke="#2C2318" strokeWidth="1.3" />
            <path d="M37 56 Q48 72 59 56 Q55 62 48 62 Q41 62 37 56 Z" fill="#463626" />
            <path d="M40 54 Q48 59 56 54" fill="none" stroke="#463626" strokeWidth="2.1" strokeLinecap="round" />
            <circle cx="43.5" cy="49" r="1.3" fill="#2C2318" />
            <circle cx="52.5" cy="49" r="1.3" fill="#2C2318" />
            <path d="M31 41 L35 21 L42 30 L48 16 L54 30 L61 21 L65 41 Z" fill="#D4A33A" stroke="#5E4011" strokeWidth="1.3" strokeLinejoin="round" />
            <circle cx="48" cy="14" r="2.2" fill={ink} stroke="#5E4011" strokeWidth="0.8" />
            <line x1="72" y1="98" x2="77" y2="28" stroke="#B98E44" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="77" cy="26" r="4" fill="#D4A33A" stroke="#5E4011" strokeWidth="1.1" />
          </g>
        ) : (
          /* Sota: jaunty plumed velvet page cap, embroidered collar, gallant court page */
          <g>
            <path d="M24 102 Q48 74 72 102 Z" fill={ink} opacity="0.84" stroke="#C89B54" strokeWidth="1.1" />
            <path d="M34 80 Q48 88 62 80 L59 73 Q48 79 37 73 Z" fill="#F8F1E1" stroke="#C89B54" strokeWidth="0.9" />
            <ellipse cx="48" cy="54" rx="11.5" ry="13.5" fill="#F6EBCE" stroke="#2C2318" strokeWidth="1.25" />
            <circle cx="43.5" cy="51.5" r="1.2" fill="#2C2318" />
            <circle cx="52.5" cy="51.5" r="1.2" fill="#2C2318" />
            <path d="M44 59 Q48 61.5 52 59" fill="none" stroke="#6B3D2E" strokeWidth="1.1" strokeLinecap="round" />
            {/* Plumed velvet beret */}
            <path d="M32 45 Q46 28 65 40 Q61 48 34 48 Z" fill={ink} stroke="#5E4011" strokeWidth="1.1" />
            <path d="M60 35 Q74 16 82 26 Q73 30 62 39 Z" fill="#D4A33A" opacity="0.9" stroke="#5E4011" strokeWidth="0.9" />
            <circle cx="58" cy="40" r="2.2" fill="#FAF2D4" stroke="#5E4011" strokeWidth="0.8" />
          </g>
        )}
      </svg>

      {/* Bottom suit seal & court name */}
      <div className="relative z-10 flex w-full items-center justify-center gap-1.5 border-t border-[#C89B54]/45 pt-1">
        <SpanishSuitGlyph suit={card.suit} className="h-4 w-4 shrink-0" />
        <span className="font-display text-[9px] font-bold tracking-[0.2em]" style={{ color: ink }}>
          {rankTitle}
        </span>
      </div>
    </div>
  );
};

interface InteractiveCardProps {
  card: PlayingCard;
  faceUp: boolean;
  selected?: boolean;
  marked?: boolean;
  onFlip: () => void;
  onSelect?: () => void;
  onToggleMark?: () => void;
  style?: React.CSSProperties;
  className?: string;
}

export const InteractiveCard: React.FC<InteractiveCardProps> = ({
  card,
  faceUp,
  selected = false,
  marked = false,
  onFlip,
  onSelect,
  onToggleMark,
  style,
  className = '',
}) => {
  const ink = getSuitInkColor(card);
  const { border: suitBorder } = getSuitHex(card);
  const isTarot = card.deckType === 'tarot';
  const isSpanish = card.deckType === 'spanish';
  const isJoker = Boolean(card.isJoker);

  const orientationText = isTarot && card.reversed ? ' (Reversed)' : '';
  const ariaLabel = faceUp
    ? `${card.name}${orientationText}. Press to turn face down.`
    : `Face-down card from ${card.deckType} deck. Press to turn face up.`;

  const spanishBreaks =
    card.suit === 'Oros' ? 0 : card.suit === 'Copas' ? 1 : card.suit === 'Espadas' ? 2 : 3;

  const pipCoords = !isTarot && !isSpanish && !isJoker ? PIP_LAYOUTS[card.numericValue] : undefined;

  return (
    <div
      style={style}
      className={`card-deal-in group relative h-[222px] w-[158px] sm:h-[248px] sm:w-[176px] shrink-0 transition-transform duration-200 hover:-translate-y-2 hover:z-20 ${className}`}
    >
      <button
        type="button"
        onClick={(e) => {
          if (e.shiftKey && onToggleMark) {
            onToggleMark();
            return;
          }
          onFlip();
          onSelect?.();
        }}
        onFocus={() => onSelect?.()}
        aria-label={ariaLabel}
        aria-pressed={faceUp}
        className={`perspective-1200 relative h-full w-full rounded-[12px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D2E22] ${
          marked
            ? 'ring-2 ring-[#F2C974] ring-offset-2 ring-offset-[#0D2E22]'
            : selected
            ? 'ring-2 ring-[#C89B54]/85 ring-offset-2 ring-offset-[#0D2E22]'
            : ''
        }`}
      >
        <div
          className={`preserve-3d relative h-full w-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            faceUp ? '' : 'rotate-y-180'
          }`}
        >
          {/* Front Face */}
          <div className="backface-hidden absolute inset-0 overflow-hidden rounded-[12px] border border-[#D4C6A8] bg-[#FAF6EC] shadow-[0_12px_28px_rgba(0,0,0,0.46)]">
            <div className={`flex h-full w-full flex-col justify-between ${isJoker ? 'p-1' : 'p-2'}`}>
              {isJoker ? (
                <JokerCardFace card={card} />
              ) : isTarot ? (
                <div className="relative flex h-full flex-col items-center justify-between overflow-hidden rounded-[7px] border border-[#C89B54]/72 bg-gradient-to-b from-[#FAF5E8] via-[#FBF7EE] to-[#F0E6CE] px-2 py-2 text-center">
                  <div className="pointer-events-none absolute inset-[3px] rounded-[5px] border border-[#C89B54]/38" />
                  <OrnateCornerFlourishes stroke="#A87E32" opacity={0.62} />
                  <span className="relative font-mono text-[11px] font-semibold tracking-widest text-[#6D5428] tabular-nums">
                    {card.shortRank}
                  </span>
                  <div className="relative flex flex-1 items-center justify-center">
                    <TarotIllustration card={card} />
                  </div>
                  <div className="relative w-full border-t border-[#C89B54]/35 pt-1">
                    <p className="font-display text-xs sm:text-[13px] font-semibold leading-tight text-[#1E1A16]">
                      {card.name}
                    </p>
                    <p className="mt-0.5 text-[10px] font-medium text-[#7C5A21]">
                      {card.reversed ? 'Reversed ↓' : card.isMajorArcana ? 'Major Arcana' : card.suit}
                    </p>
                  </div>
                </div>
              ) : isSpanish ? (
                <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[7px] border-2 border-[#3C2F23]/70 bg-gradient-to-b from-[#FAF6EC] via-[#FBF8F1] to-[#F2E9D3] px-2 py-1.5">
                  <div className="pointer-events-none absolute inset-[2px] rounded-[4px] border border-[#C89B54]/32" />
                  {spanishBreaks > 0 && (
                    <div className="pointer-events-none absolute -top-[2px] left-1/2 flex -translate-x-1/2 gap-1.5">
                      {Array.from({ length: spanishBreaks }).map((_, i) => (
                        <span key={i} className="block h-[3px] w-2.5 bg-[#FAF6EC]" />
                      ))}
                    </div>
                  )}
                  {spanishBreaks > 0 && (
                    <div className="pointer-events-none absolute -bottom-[2px] left-1/2 flex -translate-x-1/2 gap-1.5">
                      {Array.from({ length: spanishBreaks }).map((_, i) => (
                        <span key={i} className="block h-[3px] w-2.5 bg-[#F2E9D3]" />
                      ))}
                    </div>
                  )}
                  <div className="relative z-10 flex items-start justify-between px-0.5">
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
                  <div className="relative z-10 flex items-end justify-between px-0.5 rotate-180">
                    <span className={`font-display text-[15px] font-bold leading-none tabular-nums ${ink}`}>
                      {card.shortRank}
                    </span>
                    <span className="text-[10px] font-medium text-[#5A4E40]">{card.suit}</span>
                  </div>
                </div>
              ) : (
                /* Standard 52 & Euchre — Ornate layered frame + corner indices + woodcut courts / embossed pips */
                <div className="relative h-full w-full overflow-hidden rounded-[7px] border border-[#C89B54]/45 bg-gradient-to-b from-[#FAF6EC] via-[#FCF9F2] to-[#F2E9D6]">
                  <OrnateCornerFlourishes stroke="#B98E44" opacity={0.5} />

                  {/* Top-Left Index */}
                  <div className={`absolute left-1.5 top-1 flex flex-col items-center leading-none ${ink}`}>
                    <span className="font-display text-[16px] sm:text-[17px] font-bold tracking-tight tabular-nums">
                      {card.shortRank}
                    </span>
                    <span className="text-[11px] sm:text-[12px]">{card.suitSymbol}</span>
                  </div>

                  {/* Inner Artwork Field */}
                  <div
                    className={`absolute inset-x-[23px] sm:inset-x-[25px] inset-y-[12px] sm:inset-y-[13px] ${
                      card.numericValue <= 10 && card.numericValue >= 2
                        ? 'rounded-[5px] border'
                        : ''
                    }`}
                    style={
                      card.numericValue <= 10 && card.numericValue >= 2
                        ? { borderColor: suitBorder }
                        : undefined
                    }
                  >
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
                            className={`absolute -translate-x-1/2 -translate-y-1/2 leading-none drop-shadow-[0_1px_0.8px_rgba(0,0,0,0.14)] ${
                              card.numericValue >= 8 ? 'text-[16px] sm:text-[19px]' : 'text-[20px] sm:text-[23px]'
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
                  <div className={`absolute bottom-1 right-1.5 flex rotate-180 flex-col items-center leading-none ${ink}`}>
                    <span className="font-display text-[16px] sm:text-[17px] font-bold tracking-tight tabular-nums">
                      {card.shortRank}
                    </span>
                    <span className="text-[11px] sm:text-[12px]">{card.suitSymbol}</span>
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

      {/* Quiet corner multi-select badge for batch returning selected cards */}
      {onToggleMark && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleMark();
          }}
          aria-pressed={marked}
          aria-label={
            marked
              ? `Deselect ${faceUp ? card.name : 'card'} from return batch`
              : `Select ${faceUp ? card.name : 'card'} to return to deck`
          }
          title="Select card to return (or Shift+click card)"
          className={`absolute right-1 top-1 z-30 flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full border transition-[opacity,background-color,transform] focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF7F0] ${
            marked
              ? 'opacity-100 border-[#FAF7F0] bg-[#C89B54] text-[#111915] shadow-md scale-105'
              : 'opacity-75 sm:opacity-0 sm:group-hover:opacity-100 border-[#C89B54]/80 bg-[#0D1112]/80 text-[#FAF7F0] hover:bg-[#C89B54]/90 hover:text-[#111915]'
          }`}
        >
          {marked ? (
            <Check className="h-3.5 w-3.5 stroke-[2.8]" aria-hidden="true" />
          ) : (
            <span className="h-2 w-2 rounded-full border border-[#FAF7F0]/75" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
};
