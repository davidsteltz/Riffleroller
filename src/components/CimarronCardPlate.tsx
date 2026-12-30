import React from 'react';
import type { PlayingCard } from '../engine/decks';
import {
  CIMARRON_FACE_PAPER_HEX,
  CIMARRON_RASTER_PLATES,
  getCimarronJokerDetail,
  getCimarronPipCoordinates,
  getCimarronPipSizeClass,
  getCimarronRasterPlate,
  getCimarronSuitInk,
  type CimarronJokerDetailSpec,
} from '../engine/cimarronLayout';
import { useCardLayerVisibility } from './LooffCardPlate';
import { CardCornerIndex } from './CardCornerIndex';
import { CardPlateImage } from './CardPlateImage';

export { CIMARRON_RASTER_PLATES, getCimarronRasterPlate, getCimarronSuitInk };

/**
 * Crisp, greyscale-distinct programmatic SVG suit glyph for Cimarron Layer 3 pips & Layer 4 corner indices.
 * Subtle inner bevel highlights separate Hearts vs Diamonds & Spades vs Clubs at table and loupe scale.
 */
export const CimarronSuitGlyph: React.FC<{ suit: string; className?: string }> = ({
  suit,
  className = 'h-3 w-3',
}) => {
  const { hex } = getCimarronSuitInk(suit);

  if (suit === 'Grand') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill={hex} aria-hidden="true">
        <path d="M12 1.2 L14.5 9.2 L22.8 12 L14.5 14.8 L12 22.8 L9.5 14.8 L1.2 12 L9.5 9.2 Z" />
        <path
          d="M12 4.5 L12 19.5 M4.5 12 L19.5 12"
          stroke={CIMARRON_FACE_PAPER_HEX}
          strokeWidth="0.7"
          opacity="0.38"
        />
        <circle cx="12" cy="12" r="2.7" fill={CIMARRON_FACE_PAPER_HEX} />
        <polygon points="12,9.8 14.2,12 12,14.2 9.8,12" fill="#3B868C" />
      </svg>
    );
  }

  if (suit === 'Harlequin') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill={hex} aria-hidden="true">
        <path d="M15.4 2.8 A9.4 9.4 0 1 0 20.8 17.8 A7.5 7.5 0 1 1 15.4 2.8 Z" />
        <path
          d="M9.8 5.2 A7.2 7.2 0 0 0 15.8 18.8"
          fill="none"
          stroke={CIMARRON_FACE_PAPER_HEX}
          strokeWidth="0.65"
          opacity="0.34"
        />
        <path d="M17.2 6.5 L18.2 9.0 L20.7 10 L18.2 11.0 L17.2 13.5 L16.2 11.0 L13.7 10 L16.2 9.0 Z" />
        <circle cx="17.2" cy="10" r="0.85" fill={CIMARRON_FACE_PAPER_HEX} />
      </svg>
    );
  }

  if (suit === 'Hearts') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill={hex} aria-hidden="true">
        <path d="M12 21.4 C12 21.4 3.2 15.1 3.2 8.9 C3.2 5.5 5.8 3.2 8.8 3.2 C10.6 3.2 11.7 4.4 12 5.8 C12.3 4.4 13.4 3.2 15.2 3.2 C18.2 3.2 20.8 5.5 20.8 8.9 C20.8 15.1 12 21.4 12 21.4 Z" />
        <path
          d="M7.5 6.3 C6.3 7.1 5.8 8.4 6.1 10.1"
          fill="none"
          stroke={CIMARRON_FACE_PAPER_HEX}
          strokeWidth="0.95"
          strokeLinecap="round"
          opacity="0.38"
        />
      </svg>
    );
  }

  if (suit === 'Diamonds') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill={hex} aria-hidden="true">
        <path d="M12 1.8 L20.3 12 L12 22.2 L3.7 12 Z" />
        <path d="M12 1.8 L12 22.2 M3.7 12 L20.3 12" stroke={CIMARRON_FACE_PAPER_HEX} strokeWidth="0.7" opacity="0.28" />
        <path d="M12 4.6 L17.6 12 L12 19.4 L6.4 12 Z" fill="none" stroke={CIMARRON_FACE_PAPER_HEX} strokeWidth="0.6" opacity="0.24" />
      </svg>
    );
  }

  if (suit === 'Clubs') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill={hex} aria-hidden="true">
        <circle cx="12" cy="7.3" r="4.35" />
        <circle cx="7.4" cy="12.8" r="4.15" />
        <circle cx="16.6" cy="12.8" r="4.15" />
        <path d="M10.4 13.7 H13.6 L15.2 21.4 H8.8 Z" />
      </svg>
    );
  }

  // Spades
  return (
    <svg viewBox="0 0 24 24" className={className} fill={hex} aria-hidden="true">
      <path d="M12 2.2 C12 2.2 3.4 9.2 3.4 14 C3.4 16.9 5.7 18.8 8.3 18.8 C9.8 18.8 10.9 18 11.5 16.9 L9.3 21.7 H14.7 L12.5 16.9 C13.1 18 14.2 18.8 15.7 18.8 C18.3 18.8 20.6 16.9 20.6 14 C20.6 9.2 12 2.2 12 2.2 Z" />
    </svg>
  );
};

/**
 * Layer 4 delicate hairline border & corner L-brackets harmonized to Cimarron's
 * high-desert topographic plates, keeping corner indices cleanly uncrowded.
 */
const CimarronCardFrame: React.FC<{ isPipCard: boolean; suitInk: string }> = ({
  isPipCard,
  suitInk,
}) => (
  <svg
    viewBox="0 0 240 338"
    preserveAspectRatio="none"
    className="h-full w-full"
    fill="none"
    aria-hidden="true"
  >
    {/* Subtle center topographic contour ring behind programmatic pips */}
    {isPipCard && (
      <g transform="translate(120 169)" opacity="0.095" stroke={suitInk}>
        <path
          d="M-36 0 C-36 -26 -20 -46 0 -46 C20 -46 36 -26 36 0 C36 26 20 46 0 46 C-20 46 -36 26 -36 0 Z"
          strokeWidth="1.05"
        />
        <path
          d="M-26 2 C-26 -17 -14 -32 2 -32 C18 -32 27 -17 27 2 C27 19 16 33 0 33 C-16 33 -26 19 -26 2 Z"
          strokeWidth="0.8"
          strokeDasharray="3 2.5"
        />
        <circle r="3.4" fill={suitInk} fillOpacity="0.35" stroke="none" />
      </g>
    )}

    {/* Subtle perimeter hairline inset cleanly inside outer card margin */}
    <rect
      x="8.5"
      y="8.5"
      width="223"
      height="321"
      rx="9"
      stroke="#5C442E"
      strokeWidth="0.7"
      opacity="0.22"
    />

    {/* Top-right & bottom-left L-brackets framing the quiet non-index corners */}
    <path
      d="M 206 13 H 222 Q 227 13 227 18 V 34"
      stroke="#85623B"
      strokeWidth="1.15"
      opacity="0.58"
    />
    <path
      d="M 34 325 H 18 Q 13 325 13 320 V 304"
      stroke="#85623B"
      strokeWidth="1.15"
      opacity="0.58"
    />
    {/* Tiny survey diamonds at the two quiet corners */}
    <polygon points="222,18 224.8,20.8 222,23.6 219.2,20.8" fill="#3B868C" opacity="0.6" />
    <polygon points="18,314.4 20.8,317.2 18,320 15.2,317.2" fill="#3B868C" opacity="0.6" />
  </svg>
);

/**
 * Collector-edition Layer 4 border & stepped Pueblo/survey corner filigree crafted
 * specifically for Cimarron's two Jokers (`Hourglass Raven` & `Mirage Boot`).
 * All ornament hugs the quiet cream margin so zero illustration artwork is occluded
 * and engraved plate labels sit cleanly inside the inner perimeter rule.
 */
const CimarronJokerFrame: React.FC<{ detail: CimarronJokerDetailSpec }> = ({ detail }) => (
  <>
    <svg
      viewBox="0 0 240 338"
      preserveAspectRatio="none"
      className="h-full w-full"
      fill="none"
      aria-hidden="true"
    >
      {/* Double fine letterpress hairline perimeter */}
      <rect
        x="8"
        y="8"
        width="224"
        height="322"
        rx="9.5"
        stroke="#85623B"
        strokeWidth="0.9"
        opacity="0.44"
      />
      <rect
        x="11.5"
        y="11.5"
        width="217"
        height="315"
        rx="6.8"
        stroke={detail.secondaryAccentHex}
        strokeWidth="0.65"
        strokeDasharray="2.2 3.2"
        opacity="0.4"
      />

      {/* Quiet top-right stepped Pueblo & survey corner clasp */}
      <g>
        <path
          d="M 197 13 H 222 Q 227 13 227 18 V 43.5"
          stroke="#85623B"
          strokeWidth="1.25"
          opacity="0.72"
        />
        <path
          d="M 204 17 H 220 Q 223 17 223 20 V 36.5"
          stroke={detail.accentHex}
          strokeWidth="0.75"
          opacity="0.52"
        />
        <polygon points="220,20 223.7,23.7 220,27.4 216.3,23.7" fill="#3B868C" opacity="0.82" />
        <polygon points="211.5,17 213.3,18.8 211.5,20.6 209.7,18.8" fill="#C8A86C" opacity="0.85" />
        <polygon points="223,32 224.8,33.8 223,35.6 221.2,33.8" fill="#C8A86C" opacity="0.85" />
      </g>

      {/* Quiet bottom-left 180° symmetrical stepped Pueblo & survey corner clasp */}
      <g transform="rotate(180 120 169)">
        <path
          d="M 197 13 H 222 Q 227 13 227 18 V 43.5"
          stroke="#85623B"
          strokeWidth="1.25"
          opacity="0.72"
        />
        <path
          d="M 204 17 H 220 Q 223 17 223 20 V 36.5"
          stroke={detail.accentHex}
          strokeWidth="0.75"
          opacity="0.52"
        />
        <polygon points="220,20 223.7,23.7 220,27.4 216.3,23.7" fill="#3B868C" opacity="0.82" />
        <polygon points="211.5,17 213.3,18.8 211.5,20.6 209.7,18.8" fill="#C8A86C" opacity="0.85" />
        <polygon points="223,32 224.8,33.8 223,35.6 221.2,33.8" fill="#C8A86C" opacity="0.85" />
      </g>
    </svg>

    {/* Engraved Joker survey hallmark (top, rotated 180° inside inner frame) & plate title (bottom, inside inner frame) */}
    <div
      aria-hidden="true"
      className="rr-cimarron-joker-detail pointer-events-none absolute left-1/2 top-[4.4%] flex max-w-[58%] -translate-x-1/2 rotate-180 items-center justify-center gap-[1.3cqi] whitespace-nowrap"
    >
      <span className="h-[0.95cqi] w-[0.95cqi] shrink-0 rotate-45 bg-[#3B868C]/72" />
      <span
        className="font-mono text-[2.05cqi] leading-none font-semibold uppercase tracking-[0.16em]"
        style={{ color: detail.accentHex, opacity: 0.72 }}
      >
        {detail.surveyCode}
      </span>
      <span className="h-[0.95cqi] w-[0.95cqi] shrink-0 rotate-45 bg-[#3B868C]/72" />
    </div>
    <div
      aria-hidden="true"
      className="rr-cimarron-joker-detail pointer-events-none absolute bottom-[4.4%] left-1/2 flex max-w-[58%] -translate-x-1/2 items-center justify-center gap-[1.4cqi] whitespace-nowrap"
    >
      <span className="h-[1cqi] w-[1cqi] shrink-0 rotate-45 bg-[#3B868C]/78" />
      <span
        className="font-display text-[2.35cqi] leading-none font-semibold uppercase tracking-[0.16em]"
        style={{ color: detail.accentHex, opacity: 0.84 }}
      >
        {detail.plateTitle}
      </span>
      <span className="h-[1cqi] w-[1cqi] shrink-0 rotate-45 bg-[#3B868C]/78" />
    </div>
  </>
);

interface CimarronCardPlateProps {
  card: PlayingCard;
  plateSrc: string | null;
  jumboIndex?: boolean;
}

/**
 * Canonical 5-Layer Framework implementation for all Cimarron (Signature Edition · Standard 52) cards:
 * - Layer 1: Warm desert cotton-rag paper stock (`#F4ECE0`) harmonized with outer plate pixels
 * - Layer 2: Contain-fitted raster Aces, Courts, and Jokers with clean corner clipping
 * - Layer 3: Crisp greyscale-distinct programmatic SVG pips (2–10) respecting compact & micro tiers
 * - Layer 4: Topographic contour hairline frame (with bespoke Pueblo survey framing on the two Jokers)
 *            + shared S52 `CardCornerIndex` piloting full vertical `JOKER` edge indices
 * - Layer 5: Subtle non-destructive risograph sheen gradient (enriched on Jokers)
 */
export const CimarronCardPlate: React.FC<CimarronCardPlateProps> = ({
  card,
  plateSrc,
  jumboIndex = false,
}) => {
  const vis = useCardLayerVisibility();
  const isJoker = Boolean(card.isJoker);
  const jokerDetail = isJoker ? getCimarronJokerDetail(card) : null;
  const { hex } = isJoker && jokerDetail ? { hex: jokerDetail.accentHex } : getCimarronSuitInk(card.suit);
  const isAce = card.numericValue === 1;
  const isCourt = !isJoker && card.numericValue >= 11;
  const isPipCard = !plateSrc && !isAce && !isJoker && !isCourt && card.numericValue >= 2 && card.numericValue <= 10;

  const pipCoords = isPipCard ? getCimarronPipCoordinates(card.numericValue) : [];
  const pipSizeClass = isPipCard ? getCimarronPipSizeClass(card.numericValue) : '';

  return (
    <div
      data-deck-framework="5-layer"
      data-card-id={card.id}
      className="relative h-full w-full overflow-hidden bg-[#F4ECE0]"
    >
      {/* Layer 1: Warm gypsum-cream paper stock & subtle contour paper tooth */}
      <div
        data-layer="1"
        data-layer-label="Paper stock & ground"
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-150 ${
          vis[1] ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          backgroundColor: CIMARRON_FACE_PAPER_HEX,
          backgroundImage:
            'radial-gradient(ellipse at 50% 44%, rgba(255,252,244,0.44) 0%, rgba(235,222,199,0.2) 76%, rgba(196,174,142,0.22) 100%), repeating-linear-gradient(0deg, rgba(90,68,46,0.016) 0px, rgba(90,68,46,0.016) 1px, transparent 1px, transparent 3px)',
        }}
      />

      {/* Layer 2: Raster art core (contain-fitted plates with corner clip) */}
      {plateSrc ? (
        <div
          data-layer="2"
          data-layer-label="Raster art core"
          className={`relative z-10 flex h-full w-full items-center justify-center ${
            isJoker ? 'px-[4.5%] py-[6.4%]' : 'p-[2.6%]'
          } transition-opacity duration-150 ${vis[2] ? 'opacity-100' : 'opacity-0'}`}
        >
          <CardPlateImage
            src={plateSrc}
            alt={`Cimarron · Standard 52 — ${card.name}`}
            referrerPolicy="no-referrer"
            className="h-full w-auto max-h-full max-w-full object-contain select-none pointer-events-none"
            style={{ clipPath: 'inset(0.5% round 5.8% / 4.2%)' }}
          />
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

      {/* Layer 3: Programmatic 2–10 suit pips & compact (<108px) center emblem */}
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
                <CimarronSuitGlyph suit={card.suit} className="h-full w-full" />
              </div>
            ))}
          </div>
          <div
            aria-hidden="true"
            className="rr-pip-compact-emblem pointer-events-none absolute inset-0 items-center justify-center"
          >
            <CimarronSuitGlyph suit={card.suit} className="rr-pip-compact-emblem-glyph" />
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

      {/* Layer 4: Contour hairline border, Pueblo Joker filigree, and shared S52 corner indices */}
      <div
        data-layer="4"
        data-layer-label="Frame, indices & orientation"
        className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-150 ${
          vis[4] ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {isJoker && jokerDetail ? (
          <CimarronJokerFrame detail={jokerDetail} />
        ) : (
          <div className={isPipCard ? 'rr-cimarron-pip-frame absolute inset-0' : 'absolute inset-0'}>
            <CimarronCardFrame isPipCard={isPipCard} suitInk={hex} />
          </div>
        )}
        {isPipCard && (
          <div
            aria-hidden="true"
            className="rr-cimarron-compact-border pointer-events-none hidden absolute inset-[4%] rounded-[5px] border border-[#85623B]/45"
          />
        )}

        <CardCornerIndex
          deckType="cimarron"
          silhouette="S52"
          rank={card.shortRank}
          suitGlyph={<CimarronSuitGlyph suit={card.suit} className="h-full w-full" />}
          inkColor={hex}
          indexBacking="none"
          jumboIndex={jumboIndex}
          isJoker={isJoker}
          jokerEdgeLabel={isJoker ? 'vertical' : 'code'}
        />
      </div>

      {/* Layer 5: Subtle non-destructive risograph rag sheen (enriched gilt-paper lustre on Jokers) */}
      <div
        data-layer="5"
        data-layer-label="Textural sheen & overlays"
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-30 transition-opacity duration-150 ${
          vis[5] ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          backgroundImage: isJoker
            ? 'radial-gradient(circle at 88% 12%, rgba(232,198,120,0.22) 0%, transparent 42%), radial-gradient(circle at 12% 88%, rgba(59,134,140,0.12) 0%, transparent 42%), linear-gradient(128deg, rgba(255,250,236,0.2) 0%, rgba(255,250,236,0.0) 38%, rgba(59,134,140,0.04) 68%, rgba(36,24,18,0.1) 100%)'
            : 'linear-gradient(128deg, rgba(255,250,236,0.16) 0%, rgba(255,250,236,0.0) 38%, rgba(59,134,140,0.03) 68%, rgba(36,24,18,0.08) 100%)',
          mixBlendMode: 'soft-light',
        }}
      />
    </div>
  );
};
