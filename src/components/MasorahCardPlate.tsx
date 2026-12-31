import React from 'react';
import type { PlayingCard } from '../engine/decks';
import {
  MASORAH_BORDER_INK_HEX,
  MASORAH_FACE_PAPER_HEX,
  MASORAH_RASTER_PLATES,
  MASORAH_TEKHELET_INK_HEX,
  getMasorahMajorTitle,
  getMasorahPipCoordinates,
  getMasorahPipSizeClass,
  getMasorahPlateTrim,
  getMasorahRasterPlate,
  getMasorahSuitInk,
} from '../engine/masorahLayout';
import { TAROT_78_CARD_FORMAT } from '../engine/cardFormat';
import { useCardLayerVisibility } from './LooffCardPlate';
import { CardCornerIndex } from './CardCornerIndex';
import { TarotWaxSeal } from './TarotWaxSeal';
import { CardPlateImage } from './CardPlateImage';

export { MASORAH_RASTER_PLATES, getMasorahRasterPlate, getMasorahSuitInk };

/**
 * Bespoke Hebrew-manuscript & carpet-page SVG suit emblems for Layer 3 pips and Layer 4
 * corner indices. High contrast on klaf parchment (`#F4ECE0`) preserves unmistakable
 * silhouette legibility down to ~80px tabletop scale.
 */
export const MasorahSuitGlyph: React.FC<{ suit: string; className?: string }> = ({
  suit,
  className = 'h-3 w-3',
}) => {
  const { hex } = getMasorahSuitInk(suit);

  if (suit === 'Wands') {
    // Blossoming cedar & almond staff crowned by a stylized pomegranate finial
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        {/* Pomegranate crown calyx */}
        <path
          d="M9.6 3.8 L10.8 2.2 L12 3.3 L13.2 2.2 L14.4 3.8 Z"
          fill="#C29438"
        />
        {/* Pomegranate body */}
        <circle cx="12" cy="6.6" r="3.4" fill={hex} stroke="#5E1612" strokeWidth="0.9" />
        <circle cx="12" cy="6.6" r="1.2" fill="#E6C574" />
        {/* Side almond shoots */}
        <path
          d="M10.8 11.4 C8.2 10.6 6.4 9.0 6.0 7.4 C7.9 7.6 9.8 8.8 10.9 10.6 Z"
          fill="#2D4C45"
        />
        <path
          d="M13.2 14.4 C15.8 13.6 17.6 12.0 18.0 10.4 C16.1 10.6 14.2 11.8 13.1 13.6 Z"
          fill="#2D4C45"
        />
        {/* Turned cedar staff & gold ferrule */}
        <rect x="10.7" y="9.8" width="2.6" height="11.6" rx="1.1" fill={hex} stroke="#5E1612" strokeWidth="0.85" />
        <rect x="10.1" y="9.5" width="3.8" height="1.4" rx="0.5" fill="#C29438" />
        <rect x="10.3" y="19.6" width="3.4" height="1.3" rx="0.5" fill="#C29438" />
      </svg>
    );
  }

  if (suit === 'Cups') {
    // Chased silver & tekhelet Kiddush goblet with banded waist & flared pedestal
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        {/* Cup bowl */}
        <path
          d="M5.4 3.8 H18.6 L17.6 10.2 C16.9 13.4 14.7 15.1 12 15.1 C9.3 15.1 7.1 13.4 6.4 10.2 Z"
          fill={hex}
          stroke="#0D2847"
          strokeWidth="1.05"
          strokeLinejoin="round"
        />
        {/* Burnished rim & band */}
        <rect x="4.8" y="3.1" width="14.4" height="1.9" rx="0.8" fill="#C29438" stroke="#6B4E23" strokeWidth="0.7" />
        {/* Inner silver crescent glint */}
        <path
          d="M7.6 6.2 C8.1 9.8 9.6 12.2 11.5 13.1"
          stroke={MASORAH_FACE_PAPER_HEX}
          strokeWidth="1.05"
          strokeLinecap="round"
          opacity="0.82"
        />
        {/* Turned stem & knop */}
        <rect x="10.7" y="15.0" width="2.6" height="4.2" fill="#C29438" stroke="#6B4E23" strokeWidth="0.7" />
        <circle cx="12" cy="17.1" r="1.6" fill={hex} stroke="#C29438" strokeWidth="0.75" />
        {/* Stepped pedestal foot */}
        <path
          d="M7.2 21.4 C8.2 19.4 9.8 18.8 12 18.8 C14.2 18.8 15.8 19.4 16.8 21.4 Z"
          fill={hex}
          stroke="#0D2847"
          strokeWidth="0.95"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (suit === 'Swords') {
    // Twin-edge manuscript blade with arched brass guard & pomegranate pommel
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        {/* Straight double-edged blade */}
        <path
          d="M12 1.8 L14.4 5.2 L13.6 15.2 H10.4 L9.6 5.2 Z"
          fill={hex}
          stroke="#192D28"
          strokeWidth="0.95"
          strokeLinejoin="round"
        />
        {/* Blade spine highlight */}
        <line
          x1="12"
          y1="4.4"
          x2="12"
          y2="14.4"
          stroke={MASORAH_FACE_PAPER_HEX}
          strokeWidth="0.95"
          opacity="0.86"
        />
        {/* Arched brass crossguard */}
        <path
          d="M5.6 14.8 Q12 16.6 18.4 14.8"
          stroke="#C29438"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M5.8 14.8 Q12 16.6 18.2 14.8"
          stroke="#6B4E23"
          strokeWidth="0.8"
          strokeLinecap="round"
        />
        {/* Wrapped hilt & seal pommel */}
        <rect x="10.8" y="15.8" width="2.4" height="4.2" rx="0.6" fill="#142A54" />
        <circle cx="12" cy="21.0" r="1.7" fill="#C29438" stroke="#6B4E23" strokeWidth="0.8" />
      </svg>
    );
  }

  if (suit === 'Pentacles') {
    // Illuminated carpet-page seal coin enclosing a six-point Magen David rosette
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10.0" fill={hex} stroke="#5F4010" strokeWidth="1.05" />
        <circle cx="12" cy="12" r="7.9" fill={MASORAH_FACE_PAPER_HEX} stroke="#C29438" strokeWidth="0.85" />
        {/* Interlocking six-point star */}
        <polygon
          points="12,5.3 17.8,15.3 6.2,15.3"
          stroke={hex}
          strokeWidth="1.3"
          strokeLinejoin="round"
          fill="none"
        />
        <polygon
          points="12,18.7 17.8,8.7 6.2,8.7"
          stroke={hex}
          strokeWidth="1.3"
          strokeLinejoin="round"
          fill="none"
        />
        <circle cx="12" cy="12" r="1.8" fill="#142A54" />
      </svg>
    );
  }

  // Major Arcana / Trumps / Jokers: tekhelet & gilt six-pointed carpet-page star
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <polygon
        points="12,2.4 20.3,16.8 3.7,16.8"
        fill={hex}
        fillOpacity="0.16"
        stroke={hex}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <polygon
        points="12,21.6 20.3,7.2 3.7,7.2"
        fill={hex}
        fillOpacity="0.16"
        stroke={hex}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="2.2" fill="#C29438" stroke={hex} strokeWidth="0.8" />
    </svg>
  );
};

/**
 * Layer 4 klaf manuscript double-ruled frame with 180-degree symmetrical corner
 * carpet knots and subtle tekhelet/carmine studs on Major Arcana plates.
 */
const MasorahCardFrame: React.FC<{ suitInk: string; isMajor: boolean }> = ({
  suitInk,
  isMajor,
}) => (
  <svg
    viewBox="0 0 176 304"
    preserveAspectRatio="none"
    className="h-full w-full pointer-events-none"
    fill="none"
    aria-hidden="true"
  >
    {/* Outer klaf ruling hairline */}
    <rect
      x="5.5"
      y="5.5"
      width="165"
      height="293"
      rx="7"
      stroke={MASORAH_BORDER_INK_HEX}
      strokeWidth="0.85"
      opacity="0.46"
    />

    {/* Inner carpet-page ruling hairline */}
    <rect
      x="8.2"
      y="8.2"
      width="159.6"
      height="287.6"
      rx="5"
      stroke={suitInk}
      strokeWidth="0.55"
      opacity="0.34"
    />

    {/* Stepped diagonal corner braces (180° symmetrical) */}
    <g stroke={MASORAH_BORDER_INK_HEX} strokeWidth="0.85" opacity="0.5">
      <path d="M 151 11 H 165 Q 168 11 168 14 V 28" />
      <path d="M 25 293 H 11 Q 8 293 8 290 V 276" />
    </g>

    {/* Side midpoint micro-lozenges */}
    <g fill={MASORAH_BORDER_INK_HEX} opacity="0.4">
      <polygon points="3.5,152 5.5,149.2 7.5,152 5.5,154.8" />
      <polygon points="168.5,152 170.5,149.2 172.5,152 170.5,154.8" />
    </g>

    {isMajor && (
      <>
        <polygon points="164.5,14.5 166.5,16.5 164.5,18.5 162.5,16.5" fill="#142A54" opacity="0.72" />
        <polygon points="11.5,285.5 13.5,287.5 11.5,289.5 9.5,287.5" fill="#9B2B23" opacity="0.72" />
      </>
    )}
  </svg>
);

interface MasorahCardPlateProps {
  card: PlayingCard;
  plateSrc: string | null;
  jumboIndex?: boolean;
}

/**
 * Canonical 5-Layer Framework implementation for דוד — Masorah (Tarot 78):
 * - Silhouette: Tarot 78 (2.75" x 4.75" / 11:19 / 176x304 reference)
 * - Layer 1: Warm archival klaf vellum (`#F4ECE0`) with fine parchment grain
 * - Layer 2: 86.3% artwork core band with approved illuminated plates (non-destructive trim)
 *            and serene klaf manuscript fallback cards for pending batch slots
 * - Layer 3: Programmatic jewel-tone Minor Arcana pips (2–10)
 * - Layer 4: Klaf double-ruled carpet frame, T78 corner indices, Roman numeral header (2.8%),
 *            and bottom thumb-rest grip band (10.9%) housing the blind-debossed Magen David wax seal
 * - Layer 5: Warm parchment sheen & soft-light manuscript patina
 */
export const MasorahCardPlate: React.FC<MasorahCardPlateProps> = ({
  card,
  plateSrc,
  jumboIndex = false,
}) => {
  const vis = useCardLayerVisibility();
  const isMajor = Boolean(card.isMajorArcana || card.suit === 'Major Arcana');
  const isAce = !isMajor && card.numericValue === 1;
  const isCourt = !isMajor && card.numericValue >= 11;
  const isPipCard =
    !isMajor && !isAce && !isCourt && card.numericValue >= 2 && card.numericValue <= 10;
  const { hex } = getMasorahSuitInk(card.suit);
  const majorTitle = isMajor ? getMasorahMajorTitle(card.numericValue) : '';
  const numeralText = card.shortRank || card.arcanaNumeral || '0';
  const numeralFontClass =
    numeralText.length >= 4
      ? 'text-[2.25cqi] tracking-[0.14em]'
      : numeralText.length >= 3
        ? 'text-[2.55cqi] tracking-[0.17em]'
        : 'text-[2.8cqi] tracking-[0.2em]';

  const pipCoords = isPipCard ? getMasorahPipCoordinates(card.numericValue) : [];
  const pipSizeClass = isPipCard ? getMasorahPipSizeClass(card.numericValue) : '';
  const plateTrim = getMasorahPlateTrim(plateSrc);

  return (
    <div
      data-deck-framework="5-layer"
      data-card-id={card.id}
      data-tarot-format="true"
      style={{
        backgroundColor: MASORAH_FACE_PAPER_HEX,
        aspectRatio: `${TAROT_78_CARD_FORMAT.aspectRatio}`,
      }}
      className="relative flex h-full w-full flex-col overflow-hidden select-none"
    >
      {/* Layer 1: Archival klaf vellum parchment ground */}
      <div
        data-layer="1"
        data-layer-label="Paper stock & ground"
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-150 ${
          vis[1] ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          backgroundColor: MASORAH_FACE_PAPER_HEX,
          backgroundImage:
            'radial-gradient(ellipse at 50% 48%, rgba(255,252,244,0.48) 0%, rgba(244,236,224,0.28) 68%, rgba(206,184,148,0.24) 100%), radial-gradient(rgba(107,78,35,0.025) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 5px 5px',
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
            <span className="h-px w-3 bg-[#6B4E23]/45" />
            <span
              className={`font-display font-bold uppercase tabular-nums ${numeralFontClass}`}
              style={{ color: MASORAH_TEKHELET_INK_HEX }}
            >
              {numeralText}
            </span>
            <span className="h-px w-3 bg-[#6B4E23]/45" />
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
            className={`relative flex h-full w-full items-center justify-center p-[2.2%] transition-opacity duration-150 ${
              vis[2] ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
              <CardPlateImage
                src={plateSrc}
                alt={`דוד (David) · Masorah, Tarot 78 — ${card.name}`}
                referrerPolicy="no-referrer"
                className="h-full w-auto max-h-full max-w-full object-contain select-none pointer-events-none"
                style={{
                  backgroundColor: MASORAH_FACE_PAPER_HEX,
                  clipPath: plateTrim.clipPath,
                  transform:
                    plateTrim.scale !== 1 ? `scale(${plateTrim.scale})` : undefined,
                  transformOrigin: 'center center',
                }}
              />
            </div>
          </div>
        ) : isMajor || isAce || isCourt ? (
          /* Serene klaf manuscript fallback for un-uploaded illustrated plates awaiting future batches */
          <div
            data-layer="2"
            data-layer-label="Raster art core"
            className={`relative flex h-full w-full flex-col items-center justify-center p-[8%] text-center transition-opacity duration-150 ${
              vis[2] ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <div className="flex h-full w-full flex-col items-center justify-center rounded-[7px] border border-[#6B4E23]/30 bg-[#FAF4E8]/85 px-4 py-6 shadow-inner">
              <div className="mb-2 flex items-center gap-1.5">
                <span className="h-px w-3 bg-[#6B4E23]/35" />
                <span
                  lang="he"
                  dir="rtl"
                  style={{ fontFamily: '"David", Georgia, serif' }}
                  className="text-[3.4cqi] font-bold tracking-[0.04em] text-[#142A54]"
                >
                  דוד · מסורה
                </span>
                <span className="h-px w-3 bg-[#6B4E23]/35" />
              </div>

              <div className="my-2 h-[17cqi] w-[17cqi]">
                <MasorahSuitGlyph suit={card.suit} className="h-full w-full" />
              </div>

              <span
                className="font-display text-[7.2cqi] font-bold tracking-[0.12em] tabular-nums"
                style={{ color: hex }}
              >
                {card.shortRank}
              </span>
              <span className="mt-1 max-w-[85%] font-display text-[3.3cqi] font-bold tracking-[0.15em] text-[#6B4E23] uppercase">
                {card.name}
              </span>

              <div className="mt-4 flex items-center gap-1.5">
                <span className="h-1 w-1 rotate-45 bg-[#142A54]/70" />
                <span className="h-1 w-1 rotate-45 bg-[#C29438]" />
                <span className="h-1 w-1 rotate-45 bg-[#9B2B23]/70" />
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
                  <MasorahSuitGlyph suit={card.suit} className="h-full w-full" />
                </div>
              ))}
            </div>
            {/* Compact emblem at miniature table fan zoom */}
            <div
              aria-hidden="true"
              className="rr-pip-compact-emblem pointer-events-none absolute inset-0 items-center justify-center"
            >
              <MasorahSuitGlyph suit={card.suit} className="rr-pip-compact-emblem-glyph" />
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
            <span className="max-w-[66%] truncate text-center font-display text-[2.45cqi] font-bold leading-none text-[#142A54] tracking-[0.15em] uppercase">
              {majorTitle}
            </span>
            <TarotWaxSeal
              deckType="masorah"
              className="h-[46%] aspect-square max-h-[25px] shrink-0"
            />
          </div>
        ) : (
          <div className="flex h-full w-full items-center justify-center pb-[1.0cqi]">
            <TarotWaxSeal
              deckType="masorah"
              className="h-[60%] aspect-square max-h-[25px] shrink-0"
            />
          </div>
        )}
      </div>

      {/* Layer 4: Klaf Carpet-Page Frame & T78 Corner Indices */}
      <div
        data-layer="4"
        data-layer-label="Frame, indices & orientation"
        className={`pointer-events-none absolute inset-0 z-25 transition-opacity duration-150 ${
          vis[4] ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <MasorahCardFrame suitInk={hex} isMajor={isMajor} />

        <CardCornerIndex
          deckType="masorah"
          silhouette="T78"
          rank={card.shortRank}
          suitGlyph={<MasorahSuitGlyph suit={card.suit} className="h-full w-full" />}
          inkColor={hex}
          indexBacking={plateSrc ? 'parchment' : 'none'}
          jumboIndex={jumboIndex}
        />
      </div>

      {/* Layer 5: Warm klaf vellum tooth & manuscript print sheen */}
      <div
        data-layer="5"
        data-layer-label="Textural sheen & overlays"
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-30 transition-opacity duration-150 ${
          vis[5] ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(107,78,35,0.03) 0.9px, transparent 0.9px), linear-gradient(132deg, rgba(255,253,246,0.22) 0%, rgba(255,253,246,0.0) 44%, rgba(194,148,56,0.06) 74%, rgba(20,42,84,0.05) 100%)',
          backgroundSize: '6px 6px, 100% 100%',
          mixBlendMode: 'multiply',
        }}
      />
    </div>
  );
};
