import React from 'react';
import type { PlayingCard } from '../engine/decks';
import {
  BEN_DAY_FACE_PAPER_HEX,
  BEN_DAY_RASTER_PLATES,
  getBenDayMajorTitle,
  getBenDayPipCoordinates,
  getBenDayPipSizeClass,
  getBenDayRasterPlate,
  getBenDaySuitInk,
} from '../engine/benDayLayout';
import { TAROT_78_CARD_FORMAT } from '../engine/cardFormat';
import { useCardLayerVisibility } from './LooffCardPlate';
import { CardCornerIndex } from './CardCornerIndex';
import { TarotWaxSeal } from './TarotWaxSeal';
import { CardPlateImage } from './CardPlateImage';

export { BEN_DAY_RASTER_PLATES, getBenDayRasterPlate, getBenDaySuitInk };

/**
 * Crisp, pop-art comic programmatic SVG suit glyph for Ben-Day Layer 3 pips & Layer 4 corner indices.
 * Features 1960s screen-print linework and CMYK process ink tones.
 */
export const BenDaySuitGlyph: React.FC<{ suit: string; className?: string }> = ({
  suit,
  className = 'h-3 w-3',
}) => {
  const { hex } = getBenDaySuitInk(suit);

  if (suit === 'Wands') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill={hex} aria-hidden="true">
        {/* Comic flame wand with faceted dynamic crown */}
        <path d="M12 1.4 L14.6 7.2 L17.8 4.2 L16.4 10 L21.6 10.6 L16.8 13.8 L19.4 19.2 L14.2 16.4 L12 22.8 L9.8 16.4 L4.6 19.2 L7.2 13.8 L2.4 10.6 L7.6 10 L6.2 4.2 L9.4 7.2 Z" />
        <circle cx="12" cy="12" r="2.8" fill={BEN_DAY_FACE_PAPER_HEX} />
        <circle cx="12" cy="12" r="1.4" fill={hex} />
      </svg>
    );
  }

  if (suit === 'Cups') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill={hex} aria-hidden="true">
        {/* Pop-art comic chalice with bold silhouette & rim facet */}
        <path d="M5.5 3.5 H18.5 V8.5 C18.5 12.4 15.6 15.6 12 15.6 C8.4 15.6 5.5 12.4 5.5 8.5 Z" />
        <path d="M10.8 15.6 H13.2 V19.5 H16.5 V21.8 H7.5 V19.5 H10.8 Z" />
        {/* Crescent highlight on the cup bowl */}
        <path
          d="M7.8 5.6 C8.2 9.8 10.2 13.2 12.8 13.8 C10.8 13.2 9.2 10.2 8.8 6.5 Z"
          fill={BEN_DAY_FACE_PAPER_HEX}
          opacity="0.82"
        />
      </svg>
    );
  }

  if (suit === 'Swords') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill={hex} aria-hidden="true">
        {/* Sharp comic broadsword with quillons and grip */}
        <path d="M12 1.5 L14.5 4.5 L13.6 14.5 H17.5 V16.5 H13.2 V20.8 H14.4 V22.8 H9.6 V20.8 H10.8 V16.5 H6.5 V14.5 H10.4 L9.5 4.5 Z" />
        {/* Central blade fuller shine */}
        <line x1="12" y1="4.5" x2="12" y2="14" stroke={BEN_DAY_FACE_PAPER_HEX} strokeWidth="0.9" opacity="0.85" />
      </svg>
    );
  }

  if (suit === 'Pentacles') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill={hex} aria-hidden="true">
        {/* Golden pop-art coin with pentagram and outer beaded rim */}
        <circle cx="12" cy="12" r="10.2" />
        <circle cx="12" cy="12" r="8.2" fill={BEN_DAY_FACE_PAPER_HEX} />
        {/* 5-pointed star */}
        <polygon
          points="12,4.8 14.2,9.4 19.2,9.8 15.4,13.2 16.6,18.2 12,15.4 7.4,18.2 8.6,13.2 4.8,9.8 9.8,9.4"
          fill={hex}
        />
        <circle cx="12" cy="12" r="1.6" fill={BEN_DAY_FACE_PAPER_HEX} />
      </svg>
    );
  }

  // Major Arcana / Trumps / Jokers: 8-point comic pop starburst
  return (
    <svg viewBox="0 0 24 24" className={className} fill={hex} aria-hidden="true">
      <path d="M12 1.6 L14.5 8.2 L21.6 8.5 L16.4 13.2 L18.8 20 L12 16.2 L5.2 20 L7.6 13.2 L2.4 8.5 L9.5 8.2 Z" />
      <circle cx="12" cy="12" r="2.2" fill={BEN_DAY_FACE_PAPER_HEX} />
    </svg>
  );
};

/**
 * Layer 4 Comic registration ticks & double hairline perimeter frame.
 * Faithfully evokes 1960s mechanical art boards with trim corners and registration targets.
 */
const BenDayCardFrame: React.FC<{ suitInk: string; isMajor: boolean }> = ({ suitInk, isMajor }) => (
  <svg
    viewBox="0 0 176 304"
    preserveAspectRatio="none"
    className="h-full w-full pointer-events-none"
    fill="none"
    aria-hidden="true"
  >
    {/* Outer comic border hairline */}
    <rect
      x="5.5"
      y="5.5"
      width="165"
      height="293"
      rx="7"
      stroke="#1F3A5C"
      strokeWidth="0.85"
      opacity="0.32"
    />

    {/* Inner dashed registration guideline */}
    <rect
      x="8"
      y="8"
      width="160"
      height="288"
      rx="5"
      stroke={suitInk}
      strokeWidth="0.6"
      strokeDasharray="2.5 2.5"
      opacity="0.28"
    />

    {/* Registration targets at midpoints: top, bottom, left, right */}
    <g opacity="0.35" stroke="#1F3A5C" strokeWidth="0.6">
      {/* Top center registration crosshair */}
      <circle cx="88" cy="4" r="2.2" fill="none" />
      <line x1="88" y1="1" x2="88" y2="7" />
      <line x1="85" y1="4" x2="91" y2="4" />

      {/* Bottom center registration crosshair */}
      <circle cx="88" cy="300" r="2.2" fill="none" />
      <line x1="88" y1="297" x2="88" y2="303" />
      <line x1="85" y1="300" x2="91" y2="300" />

      {/* Left center tick */}
      <line x1="1" y1="152" x2="6" y2="152" />
      {/* Right center tick */}
      <line x1="170" y1="152" x2="175" y2="152" />
    </g>

    {/* Top-right & bottom-left comic corner L-brackets */}
    <path
      d="M 152 11 H 167 Q 170 11 170 14 V 29"
      stroke="#1F3A5C"
      strokeWidth="1.1"
      opacity="0.45"
    />
    <path
      d="M 24 293 H 9 Q 6 293 6 290 V 275"
      stroke="#1F3A5C"
      strokeWidth="1.1"
      opacity="0.45"
    />

    {/* Pop-art cyan/magenta corner dots on Majors */}
    {isMajor && (
      <>
        <circle cx="166" cy="15" r="1.5" fill="#1F6FA8" opacity="0.7" />
        <circle cx="10" cy="289" r="1.5" fill="#E05A36" opacity="0.7" />
      </>
    )}
  </svg>
);

interface BenDayCardPlateProps {
  card: PlayingCard;
  plateSrc: string | null;
  jumboIndex?: boolean;
}

/**
 * Canonical 5-Layer Framework implementation for Ben-Day (Signature Edition · Tarot 78):
 * - Dimension: Tarot 78 silhouette (11:19 / 2.75" × 4.75" / 176×304 px reference)
 * - Layer 1: Warm vintage comic book newsprint rag (`#F4EFE4`) with subtle halftone dot tooth
 * - Layer 2: 86.3% artwork core band with contain-fitted 1024×1536 raster plates & corner clipping
 * - Layer 3: Pop-art CMYK-ink suit pips (2–10) with crisp greyscale distinction
 * - Layer 4: Comic registration frame, T78 corner indices, Roman numeral top band (2.8%),
 *            and bottom thumb-rest band (10.9%) housing the 'BD' navy/gold wax seal + title banner
 * - Layer 5: 1960s Ben-Day halftone dot screen texture & soft-light print sheen
 */
export const BenDayCardPlate: React.FC<BenDayCardPlateProps> = ({
  card,
  plateSrc,
  jumboIndex = false,
}) => {
  const vis = useCardLayerVisibility();
  const isMajor = Boolean(card.isMajorArcana || card.suit === 'Major Arcana');
  const isAce = !isMajor && card.numericValue === 1;
  const isCourt = !isMajor && card.numericValue >= 11;
  const isPipCard = !isMajor && !isAce && !isCourt && card.numericValue >= 2 && card.numericValue <= 10;
  const { hex } = getBenDaySuitInk(card.suit);
  const majorTitle = isMajor ? getBenDayMajorTitle(card.numericValue) : '';

  const pipCoords = isPipCard ? getBenDayPipCoordinates(card.numericValue) : [];
  const pipSizeClass = isPipCard ? getBenDayPipSizeClass(card.numericValue) : '';

  return (
    <div
      data-deck-framework="5-layer"
      data-card-id={card.id}
      data-tarot-format="true"
      style={{
        backgroundColor: BEN_DAY_FACE_PAPER_HEX,
        aspectRatio: `${TAROT_78_CARD_FORMAT.aspectRatio}`,
      }}
      className="relative flex h-full w-full flex-col overflow-hidden select-none"
    >
      {/* Layer 1: Warm comic newsprint paper stock & micro-halftone paper tooth */}
      <div
        data-layer="1"
        data-layer-label="Paper stock & ground"
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-150 ${
          vis[1] ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          backgroundColor: BEN_DAY_FACE_PAPER_HEX,
          backgroundImage:
            'radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.48) 0%, rgba(244,239,228,0.3) 70%, rgba(212,197,170,0.25) 100%), radial-gradient(rgba(31,58,92,0.025) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 4px 4px',
        }}
      />

      {/* Top Margin Band (2.8% height) */}
      <div
        aria-hidden="true"
        className="relative z-20 flex w-full shrink-0 items-center justify-center pointer-events-none"
        style={{ height: `${TAROT_78_CARD_FORMAT.topBandPct}%` }}
      >
        {isMajor && (
          <div className="flex items-center justify-center gap-1.5 leading-none">
            <span className="h-px w-3 bg-[#1F3A5C]/40" />
            <span
              className="font-display text-[2.8cqi] font-bold tracking-[0.2em] uppercase"
              style={{ color: hex }}
            >
              {card.shortRank || card.arcanaNumeral || '0'}
            </span>
            <span className="h-px w-3 bg-[#1F3A5C]/40" />
          </div>
        )}
      </div>

      {/* Layer 2: Raster Art Core (86.3% height) */}
      <div
        className="relative z-10 flex w-full shrink-0 items-center justify-center overflow-hidden"
        style={{ height: `${TAROT_78_CARD_FORMAT.coreHeightPct}%` }}
      >
        {plateSrc ? (
          <div
            data-layer="2"
            data-layer-label="Raster art core"
            className={`relative flex h-full w-full items-center justify-center p-[2%] transition-opacity duration-150 ${
              vis[2] ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <CardPlateImage
              src={plateSrc}
              alt={`Ben-Day · Tarot 78 — ${card.name}`}
              referrerPolicy="no-referrer"
              className="h-full w-auto max-h-full max-w-full object-contain select-none pointer-events-none"
              style={{
                clipPath: 'inset(0.4% round 4.8% / 3.2%)',
              }}
            />
          </div>
        ) : isMajor || isAce || isCourt ? (
          /* Graceful Pop-Art typographic fallback for yet-to-be-painted illustrated plates */
          <div
            data-layer="2"
            data-layer-label="Raster art core"
            className={`relative flex h-full w-full flex-col items-center justify-center p-6 text-center transition-opacity duration-150 ${
              vis[2] ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="flex flex-col items-center justify-center rounded-[8px] border-2 border-dashed border-[#1F3A5C]/25 bg-[#FAF6EC]/80 px-6 py-8 shadow-inner">
              <span className="font-mono text-[3cqi] tracking-[0.24em] text-[#1F6FA8] font-bold mb-2">
                TAROT 78 · BEN-DAY
              </span>
              {!isMajor && (
                <div className="my-2 h-[18cqi] w-[18cqi]">
                  <BenDaySuitGlyph suit={card.suit} className="h-full w-full" />
                </div>
              )}
              <span className="font-display text-[7.5cqi] font-extrabold text-[#1F3A5C] tracking-[0.1em] mb-1">
                {card.shortRank}
              </span>
              <span className="font-display text-[3.4cqi] font-bold text-[#E05A36] tracking-[0.16em] uppercase">
                {card.name}
              </span>
              <div className="mt-4 flex items-center gap-1">
                <span className="h-1 w-1 rounded-full bg-[#E4C57A]" />
                <span className="h-1 w-1 rounded-full bg-[#1F6FA8]" />
                <span className="h-1 w-1 rounded-full bg-[#E05A36]" />
              </div>
            </div>
          </div>
        ) : (
          <div
            data-layer="2"
            data-layer-label="Raster art core"
            data-layer-na="true"
            aria-hidden="true"
            className="pointer-events-none hidden"
          />
        )}

        {/* Layer 3: Programmatic Suit Pips for Minor Arcana 2–10 */}
        {isPipCard ? (
          <div
            data-layer="3"
            data-layer-label="Pip vectors & counts"
            className={`pointer-events-none absolute inset-0 z-15 transition-opacity duration-150 ${
              vis[3] ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="rr-pip-cluster absolute inset-0">
              {pipCoords.map(([x, y, inv], idx) => (
                <div
                  key={idx}
                  aria-hidden="true"
                  className={`absolute -translate-x-1/2 -translate-y-1/2 ${pipSizeClass} ${
                    inv ? 'rotate-180' : ''
                  }`}
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  <BenDaySuitGlyph suit={card.suit} className="h-full w-full" />
                </div>
              ))}
            </div>
            {/* Center compact emblem */}
            <div
              aria-hidden="true"
              className="rr-pip-compact-emblem pointer-events-none absolute inset-0 items-center justify-center"
            >
              <BenDaySuitGlyph suit={card.suit} className="rr-pip-compact-emblem-glyph" />
            </div>
          </div>
        ) : (
          <div
            data-layer="3"
            data-layer-label="Pip vectors & counts"
            data-layer-na="true"
            aria-hidden="true"
            className="pointer-events-none hidden"
          />
        )}
      </div>

      {/* Bottom Thumb-Rest Grip Band (10.9% height) */}
      <div
        aria-hidden="true"
        className="relative z-20 flex w-full shrink-0 flex-col items-center justify-center pointer-events-none px-2"
        style={{ height: `${TAROT_78_CARD_FORMAT.bottomBandPct}%` }}
      >
        {isMajor && majorTitle ? (
          <div
            data-major-footer-stack="vertical"
            className="flex h-full w-full flex-col items-center justify-center gap-[1.35cqi] pt-[0.35cqi] pb-[1.8cqi]"
          >
            {/* Centered Major Arcana Title above the wax seal */}
            <span className="max-w-[66%] truncate text-center font-display text-[2.45cqi] font-bold leading-none text-[#1F3A5C] tracking-[0.15em] uppercase">
              {majorTitle}
            </span>

            {/* Centered blind-debossed comic-crimson halftone sunburst wax seal */}
            <TarotWaxSeal
              deckType="ben-day"
              className="h-[46%] aspect-square max-h-[25px] shrink-0"
            />
          </div>
        ) : (
          <div className="flex h-full w-full items-center justify-center pb-[1.0cqi]">
            <TarotWaxSeal
              deckType="ben-day"
              className="h-[60%] aspect-square max-h-[25px] shrink-0"
            />
          </div>
        )}
      </div>

      {/* Layer 4: Comic Registration Frame & T78 Corner Indices */}
      <div
        data-layer="4"
        data-layer-label="Frame, indices & orientation"
        className={`pointer-events-none absolute inset-0 z-25 transition-opacity duration-150 ${
          vis[4] ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <BenDayCardFrame suitInk={hex} isMajor={isMajor} />

        <CardCornerIndex
          deckType="ben-day"
          silhouette="T78"
          rank={card.shortRank}
          suitGlyph={<BenDaySuitGlyph suit={card.suit} className="h-full w-full" />}
          inkColor={hex}
          indexBacking={plateSrc ? 'parchment' : 'none'}
          jumboIndex={jumboIndex}
        />
      </div>

      {/* Layer 5: 1960s Ben-Day Halftone Dot Screen & Comic Sheen */}
      <div
        data-layer="5"
        data-layer-label="Textural sheen & overlays"
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-30 transition-opacity duration-150 ${
          vis[5] ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(31,58,92,0.065) 1.1px, transparent 1.1px), linear-gradient(130deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.0) 42%, rgba(228,197,122,0.06) 72%, rgba(31,58,92,0.08) 100%)',
          backgroundSize: '5.5px 5.5px, 100% 100%',
          mixBlendMode: 'multiply',
        }}
      />
    </div>
  );
};
