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
import spanishSotaArt from '../assets/images/spanish_sota_woodcut_1797874137836.jpg';
import spanishReyArt from '../assets/images/spanish_rey_woodcut_1797874138572.jpg';
import aceSpadesArt from '../assets/images/ace_spades_woodcut_1797874140418.jpg';
import jackSpadesArt from '../assets/images/jack_spades_woodcut_1797877302209.jpg';
import queenSpadesArt from '../assets/images/queen_spades_woodcut_1797877302931.jpg';
import kingSpadesArt from '../assets/images/king_spades_woodcut_1797877304744.jpg';
import jackHeartsArt from '../assets/images/jack_hearts_woodcut_1797877303039.jpg';
import queenHeartsArt from '../assets/images/queen_hearts_woodcut_1797877304086.jpg';
import kingHeartsArt from '../assets/images/king_hearts_woodcut_1797877305107.jpg';
import jackClubsArt from '../assets/images/jack_clubs_woodcut_1797877320847.jpg';
import queenClubsArt from '../assets/images/queen_clubs_woodcut_1797877319199.jpg';
import kingClubsArt from '../assets/images/king_clubs_woodcut_1797877321745.jpg';
import sotaCopasArt from '../assets/images/sota_copas_woodcut_1797877320337.jpg';
import caballoCopasArt from '../assets/images/caballo_copas_woodcut_1797877322021.jpg';
import reyCopasArt from '../assets/images/rey_copas_woodcut_1797877321796.jpg';
import sotaEspadasArt from '../assets/images/sota_espadas_woodcut_1797877336068.jpg';
import caballoEspadasArt from '../assets/images/caballo_espadas_woodcut_1797877336123.jpg';
import reyEspadasArt from '../assets/images/rey_espadas_woodcut_1797877337275.jpg';
import sotaBastosArt from '../assets/images/sota_bastos_woodcut_1797877338498.jpg';
import caballoBastosArt from '../assets/images/caballo_bastos_woodcut_1797877336750.jpg';
import reyBastosArt from '../assets/images/rey_bastos_woodcut_1797877338138.jpg';
import { TarotIllustration } from './TarotArt';

interface CourtPortraitEntry {
  src: string;
  fitClass: string;
}

const FRENCH_COURT_PORTRAITS: Record<string, Record<number, CourtPortraitEntry>> = {
  Diamonds: {
    11: { src: courtJackArt, fitClass: 'object-cover object-top scale-[1.08] sepia-[0.16] contrast-[1.04]' },
    12: { src: courtQueenArt, fitClass: 'object-cover object-top scale-[1.08] sepia-[0.12] contrast-[1.12] brightness-[0.95]' },
    13: { src: courtKingArt, fitClass: 'object-cover object-top scale-[1.12] sepia-[0.06] contrast-[1.04]' },
  },
  Spades: {
    11: { src: jackSpadesArt, fitClass: 'object-cover object-top scale-[1.04] brightness-[1.03] contrast-[1.05]' },
    12: { src: queenSpadesArt, fitClass: 'object-cover object-top scale-[1.04] brightness-[1.03] contrast-[1.05]' },
    13: { src: kingSpadesArt, fitClass: 'object-cover object-top scale-[1.04] brightness-[1.03] contrast-[1.05]' },
  },
  Hearts: {
    11: { src: jackHeartsArt, fitClass: 'object-cover object-top scale-[1.03] brightness-[1.03] contrast-[1.05]' },
    12: { src: queenHeartsArt, fitClass: 'object-cover object-top scale-[1.04] brightness-[1.03] contrast-[1.05]' },
    13: { src: kingHeartsArt, fitClass: 'object-cover object-top scale-[1.04] brightness-[1.03] contrast-[1.05]' },
  },
  Clubs: {
    11: { src: jackClubsArt, fitClass: 'object-cover object-top scale-[1.03] brightness-[1.03] contrast-[1.05]' },
    12: { src: queenClubsArt, fitClass: 'object-cover object-top scale-[1.04] brightness-[1.03] contrast-[1.05]' },
    13: { src: kingClubsArt, fitClass: 'object-cover object-top scale-[1.03] brightness-[1.03] contrast-[1.05]' },
  },
};

const SPANISH_COURT_PORTRAITS: Record<string, Record<number, CourtPortraitEntry>> = {
  Oros: {
    10: { src: spanishSotaArt, fitClass: 'object-cover object-top scale-[1.09] sepia-[0.14] contrast-[1.06] brightness-[0.98]' },
    11: { src: spanishCaballoArt, fitClass: 'object-cover object-top scale-[1.09] sepia-[0.14] contrast-[1.06] brightness-[0.98]' },
    12: { src: spanishReyArt, fitClass: 'object-cover object-top scale-[1.09] sepia-[0.08] contrast-[1.04]' },
  },
  Copas: {
    10: { src: sotaCopasArt, fitClass: 'object-cover object-top scale-[1.03] brightness-[1.03] contrast-[1.05]' },
    11: { src: caballoCopasArt, fitClass: 'object-cover object-center scale-[1.02] brightness-[1.03] contrast-[1.05]' },
    12: { src: reyCopasArt, fitClass: 'object-cover object-top scale-[1.04] brightness-[1.03] contrast-[1.05]' },
  },
  Espadas: {
    10: { src: sotaEspadasArt, fitClass: 'object-cover object-top scale-[1.03] brightness-[1.03] contrast-[1.05]' },
    11: { src: caballoEspadasArt, fitClass: 'object-cover object-center scale-[1.02] brightness-[1.03] contrast-[1.05]' },
    12: { src: reyEspadasArt, fitClass: 'object-cover object-top scale-[1.03] brightness-[1.03] contrast-[1.05]' },
  },
  Bastos: {
    10: { src: sotaBastosArt, fitClass: 'object-cover object-top scale-[1.04] brightness-[1.03] contrast-[1.05]' },
    11: { src: caballoBastosArt, fitClass: 'object-cover object-center scale-[1.02] brightness-[1.03] contrast-[1.05]' },
    12: { src: reyBastosArt, fitClass: 'object-cover object-top scale-[1.04] brightness-[1.03] contrast-[1.05]' },
  },
};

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
      return 'text-[#9F1E24]';
    case 'crimson':
      return 'text-[#8E1B20]';
    case 'gold':
      return 'text-[#8A5F14]';
    case 'emerald':
      return 'text-[#145037]';
    case 'indigo':
      return 'text-[#1B335E]';
    default:
      return 'text-[#1B1D21]';
  }
}

function getSuitHex(card: PlayingCard): { ink: string; accent: string; wash: string; border: string } {
  if (card.suit === 'Hearts') return { ink: '#9B1D23', accent: '#C48A3B', wash: 'rgba(165,30,36,0.09)', border: 'rgba(155,30,36,0.44)' };
  if (card.suit === 'Diamonds') return { ink: '#A3231F', accent: '#C49238', wash: 'rgba(186,112,34,0.11)', border: 'rgba(168,108,34,0.48)' };
  if (card.suit === 'Clubs') return { ink: '#182C24', accent: '#B58B3C', wash: 'rgba(24,72,52,0.09)', border: 'rgba(28,68,52,0.46)' };
  if (card.suit === 'Spades') return { ink: '#181D24', accent: '#B58B3C', wash: 'rgba(28,38,60,0.09)', border: 'rgba(34,42,58,0.48)' };
  if (card.suit === 'Oros') return { ink: '#7F5612', accent: '#C89B40', wash: 'rgba(196,148,52,0.14)', border: 'rgba(156,112,32,0.52)' };
  if (card.suit === 'Copas') return { ink: '#851A20', accent: '#C89B40', wash: 'rgba(158,34,40,0.11)', border: 'rgba(142,32,38,0.48)' };
  if (card.suit === 'Espadas') return { ink: '#1B3662', accent: '#C89B40', wash: 'rgba(34,62,112,0.11)', border: 'rgba(36,68,118,0.48)' };
  return { ink: '#154730', accent: '#C89B40', wash: 'rgba(26,96,62,0.11)', border: 'rgba(24,86,56,0.48)' };
}

/** Unified warm rag-paper press texture overlay shared by every single card face */
const PaperStockTint: React.FC = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 opacity-60"
    style={{
      backgroundImage:
        'radial-gradient(ellipse at 50% 42%, rgba(255,252,244,0.45) 0%, rgba(232,218,190,0.22) 72%, rgba(190,168,128,0.28) 100%)',
    }}
  />
);

/** Engraved antique botanical bracket corners uniting every deck to the same woodblock press */
const OrnateCornerFlourishes: React.FC<{ stroke?: string; opacity?: number }> = ({
  stroke = '#9F7832',
  opacity = 0.56,
}) => (
  <svg
    viewBox="0 0 120 180"
    preserveAspectRatio="none"
    className="pointer-events-none absolute inset-0 h-full w-full"
    aria-hidden="true"
  >
    <g fill="none" stroke={stroke} strokeWidth="0.95" opacity={opacity} strokeLinecap="round">
      <path d="M7 20 V9 Q7 7 9 7 H20" />
      <path d="M11 14 Q11 11 14 11" />
      <circle cx="9.5" cy="9.5" r="1" fill={stroke} />

      <path d="M113 20 V9 Q113 7 111 7 H100" />
      <path d="M109 14 Q109 11 106 11" />
      <circle cx="110.5" cy="9.5" r="1" fill={stroke} />

      <path d="M7 160 V171 Q7 173 9 173 H20" />
      <path d="M11 166 Q11 169 14 169" />
      <circle cx="9.5" cy="170.5" r="1" fill={stroke} />

      <path d="M113 160 V171 Q113 173 111 173 H100" />
      <path d="M109 166 Q109 169 106 169" />
      <circle cx="110.5" cy="170.5" r="1" fill={stroke} />
    </g>
  </svg>
);

/** Hand-engraved woodcut French suit glyphs (replacing flat plain Unicode font symbols!) */
const FrenchSuitGlyph: React.FC<{ suit: string; className?: string }> = ({
  suit,
  className = 'h-5 w-5',
}) => {
  if (suit === 'Hearts') {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <path
          d="M20 35 C20 35 6 26 6 15.5 C6 10.5 9.8 7 14.5 7 C17.3 7 19.3 8.5 20 10.6 C20.7 8.5 22.7 7 25.5 7 C30.2 7 34 10.5 34 15.5 C34 26 20 35 20 35 Z"
          fill="#9E1E24"
          stroke="#4F0E12"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M12.5 12.2 C10.4 13 9.7 15.2 10.2 17.5"
          fill="none"
          stroke="#F4D3B8"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path d="M24 23 L29 18" stroke="#621317" strokeWidth="1" opacity="0.45" strokeLinecap="round" />
      </svg>
    );
  }
  if (suit === 'Diamonds') {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <path
          d="M20 4 C23.5 11.5 28.5 16.5 35 20 C28.5 23.5 23.5 28.5 20 36 C16.5 28.5 11.5 23.5 5 20 C11.5 16.5 16.5 11.5 20 4 Z"
          fill="#A9241E"
          stroke="#4E160F"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M20 9.5 C22 14 25.5 17.5 29.5 20 C25.5 22.5 22 26 20 30.5 C18 26 14.5 22.5 10.5 20 C14.5 17.5 18 14 20 9.5 Z"
          fill="none"
          stroke="#E8C684"
          strokeWidth="0.95"
          opacity="0.72"
        />
      </svg>
    );
  }
  if (suit === 'Clubs') {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
        <path
          d="M20 6 C15.6 6 12.6 9.4 13.4 13.7 C13.6 14.8 14.1 15.8 14.8 16.6 C10.6 15.2 6 18 6 22.5 C6 26.8 9.8 29.5 13.8 28.4 C15.8 27.8 17.4 26.5 18.2 24.7 C18.1 29.4 16.4 33 13.3 35 H26.7 C23.6 33 21.9 29.4 21.8 24.7 C22.6 26.5 24.2 27.8 26.2 28.4 C30.2 29.5 34 26.8 34 22.5 C34 18 29.4 15.2 25.2 16.6 C25.9 15.8 26.4 14.8 26.6 13.7 C27.4 9.4 24.4 6 20 6 Z"
          fill="#1B2622"
          stroke="#0D1412"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="19.5" r="1.9" fill="#C9A258" opacity="0.88" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <path
        d="M20 4.5 C20 4.5 7 15.5 7 22.8 C7 27.4 10.6 30.2 14.3 30.2 C16.4 30.2 18.1 29 18.8 27.2 C18.7 30.7 16.8 33.4 13.5 35.5 H26.5 C23.2 33.4 21.3 30.7 21.2 27.2 C21.9 29 23.6 30.2 25.7 30.2 C29.4 30.2 33 27.4 33 22.8 C33 15.5 20 4.5 20 4.5 Z"
        fill="#191D23"
        stroke="#0C0E12"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M20 11 L20 26" stroke="#D5B26E" strokeWidth="1" opacity="0.65" strokeLinecap="round" />
      <circle cx="20" cy="21" r="1.8" fill="#D5B26E" opacity="0.82" />
    </svg>
  );
};

const PIP_LAYOUTS: Record<number, Array<[number, number, boolean]>> = {
  2: [
    [50, 19, false],
    [50, 81, true],
  ],
  3: [
    [50, 19, false],
    [50, 50, false],
    [50, 81, true],
  ],
  4: [
    [29, 20, false],
    [71, 20, false],
    [29, 80, true],
    [71, 80, true],
  ],
  5: [
    [29, 20, false],
    [71, 20, false],
    [50, 50, false],
    [29, 80, true],
    [71, 80, true],
  ],
  6: [
    [29, 20, false],
    [71, 20, false],
    [29, 50, false],
    [71, 50, false],
    [29, 80, true],
    [71, 80, true],
  ],
  7: [
    [29, 19, false],
    [71, 19, false],
    [50, 34, false],
    [29, 50, false],
    [71, 50, false],
    [29, 81, true],
    [71, 81, true],
  ],
  8: [
    [29, 19, false],
    [71, 19, false],
    [50, 34, false],
    [29, 50, false],
    [71, 50, false],
    [50, 66, true],
    [29, 81, true],
    [71, 81, true],
  ],
  9: [
    [28, 17, false],
    [72, 17, false],
    [28, 39, false],
    [72, 39, false],
    [50, 50, false],
    [28, 61, true],
    [72, 61, true],
    [28, 83, true],
    [72, 83, true],
  ],
  10: [
    [28, 17, false],
    [72, 17, false],
    [50, 28, false],
    [28, 39, false],
    [72, 39, false],
    [28, 61, true],
    [72, 61, true],
    [50, 72, true],
    [28, 83, true],
    [72, 83, true],
  ],
};

/**
 * Heirloom woodcut Joker card face framed inside the SAME warm ivory paper stock margin
 * as the rest of the deck, with engraved printed indices and a dedicated bottom nameplate ribbon.
 */
const JokerCardFace: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const [imgError, setImgError] = useState(false);
  const isHarlequin = card.jokerVariant === 'harlequin';
  const imgSrc = isHarlequin ? jokerHarlequinArt : jokerGrandArt;
  const titleLabel = isHarlequin ? 'HARLEQUIN' : 'GRAND JOKER';
  const roman = card.name.split(' ').pop() ?? 'I';
  const ink = isHarlequin ? '#1A2B4D' : '#7C1A20';

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[7px] border border-[#9E7835]/62 bg-[#F6EFE0] px-2 py-1.5">
      <PaperStockTint />
      <OrnateCornerFlourishes stroke={isHarlequin ? '#384D76' : '#9E7835'} opacity={0.55} />

      {/* Top printed margin header (zero opaque pill stickers over art) */}
      <div className="relative z-10 flex items-center justify-between border-b border-[#B88D42]/38 px-0.5 pb-1 leading-none">
        <span className="font-display text-[11px] font-bold tracking-[0.12em]" style={{ color: ink }}>
          {isHarlequin ? '☽' : '✦'} JKR
        </span>
        <span className="font-display text-[10px] font-semibold tracking-[0.16em] text-[#6D5324]">
          {roman}
        </span>
      </div>

      {/* Inset framed woodcut engraving plate */}
      <div
        className="relative my-1 flex-1 min-h-0 overflow-hidden rounded-[5px] border"
        style={{
          borderColor: isHarlequin ? 'rgba(28,46,84,0.62)' : 'rgba(138,34,36,0.48)',
          backgroundColor: isHarlequin ? '#0C152B' : '#F4EBDA',
        }}
      >
        {!imgError ? (
          <img
            src={imgSrc}
            alt={card.name}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover scale-[1.05] select-none pointer-events-none"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="font-display text-4xl" style={{ color: ink }}>
              {isHarlequin ? '☽' : '✦'}
            </span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-[2.5px] rounded-[3px] border border-[#C89B54]/45" />
      </div>

      {/* Dedicated engraved bottom nameplate cartouche (never overlapping artwork) */}
      <div className="relative z-10 flex items-center justify-center gap-1.5 border-t border-[#B88D42]/45 pt-1">
        <span aria-hidden="true" className="h-px w-3 bg-[#B88D42]/60" />
        <span
          className="font-display text-[9px] sm:text-[9.5px] font-bold tracking-[0.2em] leading-none"
          style={{ color: ink }}
        >
          {titleLabel}
        </span>
        <span aria-hidden="true" className="h-px w-3 bg-[#B88D42]/60" />
      </div>
    </div>
  );
};

/** Ornate woodcut French Court Cards (J/Q/K) with unique character portrait per suit & rank */
const CourtMedallion: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const [imgError, setImgError] = useState(false);
  const { ink, wash, border } = getSuitHex(card);
  const entry =
    FRENCH_COURT_PORTRAITS[card.suit]?.[card.numericValue] ??
    FRENCH_COURT_PORTRAITS.Diamonds[card.numericValue] ??
    FRENCH_COURT_PORTRAITS.Diamonds[13];

  return (
    <div
      className="relative h-full w-full overflow-hidden rounded-[5px] border"
      style={{
        borderColor: border,
        backgroundColor: '#F6EFE0',
        backgroundImage: `linear-gradient(180deg, ${wash} 0%, rgba(246,239,224,0.35) 52%, ${wash} 100%)`,
      }}
    >
      <div
        className="pointer-events-none absolute inset-[2px] z-10 rounded-[3px] border"
        style={{ borderColor: 'rgba(176,132,56,0.45)' }}
      />

      {!imgError ? (
        <img
          src={entry.src}
          alt={card.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`h-full w-full mix-blend-multiply select-none pointer-events-none ${entry.fitClass}`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <FrenchSuitGlyph suit={card.suit} className="h-12 w-12" />
        </div>
      )}

      {/* Subtle antique suit tint vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ boxShadow: `inset 0 0 18px ${wash}` }}
      />

      {/* Quiet woven suit seal in upper corner inside the engraving frame */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-1 top-1 z-10 flex h-5 w-5 items-center justify-center rounded-full border border-[#B0873D]/55 bg-[#F6EFE0]/92"
        style={{ color: ink }}
      >
        <FrenchSuitGlyph suit={card.suit} className="h-3.5 w-3.5" />
      </span>
    </div>
  );
};

/** Heirloom engraved Ace centerpiece using bespoke woodcut engraving for Ace of Spades */
const AceCenterpiece: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const [imgError, setImgError] = useState(false);
  const { wash } = getSuitHex(card);

  if (card.suit === 'Spades' && !imgError) {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
        <img
          src={aceSpadesArt}
          alt={card.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-[112%] w-[112%] max-w-none object-contain sepia-[0.16] contrast-[1.18] brightness-[1.03] mix-blend-multiply select-none pointer-events-none"
        />
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <svg viewBox="0 0 100 120" className="pointer-events-none absolute h-[118px] w-[102px] sm:h-[132px] sm:w-[114px]" aria-hidden="true">
        <circle cx="50" cy="60" r="42" fill={wash} stroke="#A87E32" strokeWidth="1" strokeDasharray="3 2.5" />
        <circle cx="50" cy="60" r="35" fill="none" stroke="#A87E32" strokeWidth="1.15" />
        <path d="M50 13 V20 M50 100 V107 M8 60 H15 M85 60 H92" stroke="#A87E32" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
      <FrenchSuitGlyph suit={card.suit} className="relative h-14 w-14 sm:h-[62px] sm:w-[62px] drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.14)]" />
    </div>
  );
};

/** Hand-engraved Spanish Deck suit glyphs with period ink strokes, crosshatch bands & gilt highlights */
const SpanishSuitGlyph: React.FC<{ suit: string; className?: string }> = ({
  suit,
  className = 'w-11 h-11',
}) => {
  if (suit === 'Oros') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <circle cx="32" cy="32" r="22" fill="#D5A33A" stroke="#4D330C" strokeWidth="2.5" />
        <circle cx="32" cy="32" r="17" fill="none" stroke="#FAF2D4" strokeWidth="1.25" strokeDasharray="2.5 2" />
        <circle cx="32" cy="32" r="11.5" fill="#A67418" opacity="0.28" stroke="#4D330C" strokeWidth="0.9" />
        {/* Classic six-pointed star (hexagram) */}
        <polygon points="32,16.5 45.4,39.75 18.6,39.75" fill="#FAF2D4" stroke="#4D330C" strokeWidth="1.15" strokeLinejoin="round" />
        <polygon points="32,47.5 45.4,24.25 18.6,24.25" fill="#FAF2D4" stroke="#4D330C" strokeWidth="1.15" strokeLinejoin="round" />
        <circle cx="32" cy="32" r="2.2" fill="#D5A33A" stroke="#4D330C" strokeWidth="0.9" />
      </svg>
    );
  }
  if (suit === 'Copas') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path
          d="M16 13 H48 C48 29 40 37 32 38 C24 37 16 29 16 13 Z"
          fill="#9E2429"
          stroke="#490F12"
          strokeWidth="2.4"
        />
        <path d="M21 18 H43" stroke="#F4D59E" strokeWidth="1.4" opacity="0.9" />
        <path d="M23 23 H36 M25 28 H34" stroke="#E8C2B0" strokeWidth="1" opacity="0.55" />
        <rect x="29" y="37" width="6" height="11" fill="#C89B54" stroke="#490F12" strokeWidth="1.8" />
        <path d="M18 52 H46 L41 47 H23 Z" fill="#C89B54" stroke="#490F12" strokeWidth="1.9" />
      </svg>
    );
  }
  if (suit === 'Espadas') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path d="M32 7 L38 40 H26 Z" fill="#2A4C80" stroke="#12233E" strokeWidth="2.2" />
        <line x1="32" y1="11" x2="32" y2="39" stroke="#E0EBF8" strokeWidth="1.6" />
        <rect x="18" y="40" width="28" height="4.5" rx="2" fill="#C89B54" stroke="#12233E" strokeWidth="1.7" />
        <rect x="29" y="44.5" width="6" height="9" fill="#4E3120" stroke="#12233E" strokeWidth="1.4" />
        <circle cx="32" cy="56" r="3.6" fill="#C89B54" stroke="#12233E" strokeWidth="1.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path
        d="M27 12 C27 8.5 37 8.5 37 12 L40.5 50 C40.5 54 23.5 54 23.5 50 Z"
        fill="#216243"
        stroke="#0F3020"
        strokeWidth="2.3"
      />
      <path d="M26 23 L17 19 M38 29 L47 25 M25 38 L16 34 M39 42 L47 39" stroke="#0F3020" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="31" y1="14" x2="31" y2="49" stroke="#B7D6C2" strokeWidth="1" opacity="0.5" />
      <circle cx="32" cy="21" r="2.4" fill="#D5A63E" stroke="#0F3020" strokeWidth="0.9" />
      <circle cx="32" cy="36" r="2.4" fill="#D5A63E" stroke="#0F3020" strokeWidth="0.9" />
    </svg>
  );
};

const SpanishPipField: React.FC<{ suit: string; value: number }> = ({ suit, value }) => {
  if (value === 1) {
    return (
      <div className="relative flex h-full w-full items-center justify-center">
        <svg viewBox="0 0 92 114" className="pointer-events-none absolute h-[112px] w-[90px]" aria-hidden="true">
          <circle cx="46" cy="57" r="37" fill="rgba(182,137,61,0.1)" stroke="#9F7832" strokeWidth="1.2" strokeDasharray="3 2.5" />
          <circle cx="46" cy="57" r="30" fill="none" stroke="#9F7832" strokeWidth="0.95" />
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
    <div className="relative h-full w-full rounded-[4px] border border-[#B0873D]/34">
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

/** Heirloom Spanish Court Cards (Sota, Caballo, Rey) with unique character portrait per suit & rank */
const SpanishCourtMedallion: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const [imgError, setImgError] = useState(false);
  const { wash, border } = getSuitHex(card);
  const entry =
    SPANISH_COURT_PORTRAITS[card.suit]?.[card.numericValue] ??
    SPANISH_COURT_PORTRAITS.Oros[card.numericValue] ??
    SPANISH_COURT_PORTRAITS.Oros[12];

  return (
    <div
      className="relative h-full w-full overflow-hidden rounded-[5px] border"
      style={{
        borderColor: border,
        backgroundColor: '#F6EFE0',
        backgroundImage: `linear-gradient(180deg, ${wash} 0%, rgba(246,239,224,0.3) 50%, ${wash} 100%)`,
      }}
    >
      {!imgError ? (
        <img
          src={entry.src}
          alt={card.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`h-full w-full mix-blend-multiply select-none pointer-events-none ${entry.fitClass}`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center">
          <SpanishSuitGlyph suit={card.suit} className="h-14 w-14" />
        </div>
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ boxShadow: `inset 0 0 18px ${wash}` }}
      />
      <div className="pointer-events-none absolute inset-[2px] rounded-[3px] border border-[#B0873D]/42" />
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
  const { ink: suitInkHex, border: suitBorder } = getSuitHex(card);
  const isTarot = card.deckType === 'tarot';
  const isSpanish = card.deckType === 'spanish';
  const isJoker = Boolean(card.isJoker);

  const orientationText = isTarot && card.reversed ? ' (Reversed)' : '';
  const ariaLabel = faceUp
    ? `${card.name}${orientationText}. Press to turn face down.`
    : `Face-down card from ${card.deckType} deck. Press to turn face up.`;

  const spanishBreaks =
    card.suit === 'Oros' ? 0 : card.suit === 'Copas' ? 1 : card.suit === 'Espadas' ? 2 : 3;

  const spanishCourtTitle =
    card.numericValue === 10 ? 'SOTA' : card.numericValue === 11 ? 'CABALLO' : card.numericValue === 12 ? 'REY' : null;
  const frenchCourtTitle =
    card.numericValue === 11 ? 'JACK' : card.numericValue === 12 ? 'QUEEN' : card.numericValue === 13 ? 'KING' : null;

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
          {/* Front Face — Unified Warm Rag-Paper Antique Woodblock Press Frame */}
          <div className="backface-hidden absolute inset-0 overflow-hidden rounded-[12px] border border-[#C9B794] bg-[#F6EFE0] shadow-[0_12px_28px_rgba(0,0,0,0.46)]">
            <div className="flex h-full w-full flex-col justify-between p-[7px]">
              {isJoker ? (
                <JokerCardFace card={card} />
              ) : isTarot ? (
                <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[7px] border border-[#9E7835]/65 bg-[#F6EFE0] px-2 py-1.5 text-center">
                  <PaperStockTint />
                  <OrnateCornerFlourishes stroke="#9E7835" opacity={0.55} />

                  {/* Engraved Top Roman Numeral Header */}
                  <div className="relative z-10 flex items-center justify-center gap-1.5 pb-1 leading-none">
                    <span aria-hidden="true" className="h-px w-4 bg-[#B0873D]/60" />
                    <span className="font-display text-[11px] font-bold tracking-[0.2em] text-[#5C4118] tabular-nums">
                      {card.shortRank}
                    </span>
                    <span aria-hidden="true" className="h-px w-4 bg-[#B0873D]/60" />
                  </div>

                  {/* Full-bleed woodcut illustration plate */}
                  <div className="relative z-10 flex-1 min-h-0">
                    <TarotIllustration card={card} />
                  </div>

                  {/* Printed antique letterpress nameplate */}
                  <div className="relative z-10 mt-1 flex min-h-[30px] flex-col justify-center border-t border-[#B0873D]/48 pt-1 pb-[1px]">
                    <p className="font-display text-[10px] sm:text-[10.5px] font-bold uppercase tracking-[0.055em] leading-[1.15] text-[#1E1913]">
                      {card.name}
                    </p>
                    <p className="mt-[2px] font-display text-[8px] font-semibold uppercase tracking-[0.18em] text-[#7A561A]">
                      {card.reversed ? 'Reversed' : card.isMajorArcana ? 'Major Arcana' : card.suit}
                    </p>
                  </div>
                </div>
              ) : isSpanish ? (
                <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[7px] border-2 border-[#3C2F23]/72 bg-[#F6EFE0] px-1.5 py-1.5">
                  <PaperStockTint />
                  {/* Authentic Spanish 'pinta' border breaks */}
                  {spanishBreaks > 0 && (
                    <div className="pointer-events-none absolute -top-[2px] left-1/2 z-20 flex -translate-x-1/2 gap-1.5">
                      {Array.from({ length: spanishBreaks }).map((_, i) => (
                        <span key={i} className="block h-[3px] w-2.5 bg-[#F6EFE0]" />
                      ))}
                    </div>
                  )}
                  {spanishBreaks > 0 && (
                    <div className="pointer-events-none absolute -bottom-[2px] left-1/2 z-20 flex -translate-x-1/2 gap-1.5">
                      {Array.from({ length: spanishBreaks }).map((_, i) => (
                        <span key={i} className="block h-[3px] w-2.5 bg-[#F6EFE0]" />
                      ))}
                    </div>
                  )}

                  {/* Clean Integrated Spanish Header (Numeral + Miniature Suit Seal — zero loose floating plain text) */}
                  <div className="relative z-10 flex items-center justify-between px-0.5 leading-none">
                    <div className="flex items-center gap-1">
                      <span className={`font-display text-[14px] font-bold tabular-nums ${ink}`}>
                        {card.shortRank}
                      </span>
                      <SpanishSuitGlyph suit={card.suit} className="h-3.5 w-3.5" />
                    </div>
                    <span
                      className="font-display text-[8.5px] font-bold uppercase tracking-[0.14em]"
                      style={{ color: suitInkHex }}
                    >
                      {card.suit}
                    </span>
                  </div>

                  {/* Artwork or Pip Field */}
                  <div className="relative z-10 my-1 flex-1 min-h-0">
                    {card.numericValue >= 10 ? (
                      <SpanishCourtMedallion card={card} />
                    ) : (
                      <SpanishPipField suit={card.suit} value={card.numericValue} />
                    )}
                  </div>

                  {/* Dedicated printed cartouche footer (court name for 10–12, inverted index for 1–9) */}
                  {spanishCourtTitle ? (
                    <div className="relative z-10 flex items-center justify-between border-t border-[#B0873D]/48 px-0.5 pt-1 leading-none">
                      <span className={`font-display text-[11px] font-bold tabular-nums ${ink}`}>
                        {card.shortRank}
                      </span>
                      <span
                        className="font-display text-[9px] font-bold tracking-[0.2em]"
                        style={{ color: suitInkHex }}
                      >
                        {spanishCourtTitle}
                      </span>
                      <SpanishSuitGlyph suit={card.suit} className="h-3.5 w-3.5" />
                    </div>
                  ) : (
                    <div className="relative z-10 flex items-center justify-between px-0.5 leading-none rotate-180">
                      <div className="flex items-center gap-1">
                        <span className={`font-display text-[14px] font-bold tabular-nums ${ink}`}>
                          {card.shortRank}
                        </span>
                        <SpanishSuitGlyph suit={card.suit} className="h-3.5 w-3.5" />
                      </div>
                      <span
                        className="font-display text-[8.5px] font-bold uppercase tracking-[0.14em]"
                        style={{ color: suitInkHex }}
                      >
                        {card.suit}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                /* Standard 52 & Euchre — Unified engraved vector pips, heirloom Ace of Spades & framed woodcut courts */
                <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[7px] border border-[#9E7835]/52 bg-[#F6EFE0]">
                  <PaperStockTint />
                  <OrnateCornerFlourishes stroke="#9E7835" opacity={0.5} />

                  {/* Top-Left Engraved Index (rank + vector suit glyph) */}
                  <div className={`relative z-10 flex items-start justify-between px-1.5 pt-1 leading-none ${ink}`}>
                    <div className="flex flex-col items-center gap-[1px]">
                      <span className="font-display text-[15px] sm:text-[16px] font-bold tracking-tight tabular-nums">
                        {card.shortRank}
                      </span>
                      <FrenchSuitGlyph suit={card.suit} className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    </div>
                    {frenchCourtTitle && (
                      <span
                        className="pt-0.5 font-display text-[8px] font-bold uppercase tracking-[0.18em] opacity-80"
                        style={{ color: suitInkHex }}
                      >
                        {card.suit}
                      </span>
                    )}
                  </div>

                  {/* Center Artwork Field (kept clear of header & footer so nothing ever clips over portraits!) */}
                  <div
                    className={`relative mx-[21px] sm:mx-[23px] my-[2px] flex-1 min-h-0 ${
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
                          <div
                            key={idx}
                            aria-hidden="true"
                            className={`absolute -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_1px_1px_rgba(0,0,0,0.14)] ${
                              inv ? 'rotate-180' : ''
                            }`}
                            style={{ left: `${x}%`, top: `${y}%` }}
                          >
                            <FrenchSuitGlyph
                              suit={card.suit}
                              className={
                                card.numericValue >= 8
                                  ? 'h-[21px] w-[21px] sm:h-[24px] sm:w-[24px]'
                                  : 'h-[25px] w-[25px] sm:h-[30px] sm:w-[30px]'
                              }
                            />
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  {/* Bottom Footer — Dedicated printed ribbon for Courts, mirrored index for Ace/Pips */}
                  {frenchCourtTitle ? (
                    <div className="relative z-10 flex items-center justify-between px-1.5 pb-1 leading-none">
                      <span className="h-px flex-1 bg-[#B0873D]/45" aria-hidden="true" />
                      <span
                        className="mx-2 font-display text-[9px] font-bold tracking-[0.22em]"
                        style={{ color: suitInkHex }}
                      >
                        {frenchCourtTitle}
                      </span>
                      <div className={`flex rotate-180 items-center gap-0.5 ${ink}`}>
                        <span className="font-display text-[13px] font-bold tracking-tight tabular-nums">
                          {card.shortRank}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className={`relative z-10 flex items-end justify-end px-1.5 pb-1 leading-none ${ink}`}>
                      <div className="flex rotate-180 flex-col items-center gap-[1px]">
                        <span className="font-display text-[15px] sm:text-[16px] font-bold tracking-tight tabular-nums">
                          {card.shortRank}
                        </span>
                        <FrenchSuitGlyph suit={card.suit} className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      </div>
                    </div>
                  )}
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

      {/* Quiet corner multi-select badge tucked cleanly in outer margin */}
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
