import React, { createContext, useContext } from 'react';
import type { PlayingCard } from '../engine/decks';
import {
  DEFAULT_LAYER_VISIBILITY,
  FIVE_LAYER_META,
  LOOFF_RASTER_PLATES,
  getLooffPipCoordinates,
  getLooffPipSizeClass,
  getLooffRasterPlate,
  getLooffSuitInk,
  type LayerMeta,
  type LayerNumber,
  type LayerVisibilityMap,
} from '../engine/looffLayout';

export {
  DEFAULT_LAYER_VISIBILITY,
  FIVE_LAYER_META,
  LOOFF_RASTER_PLATES,
  getLooffRasterPlate,
  getLooffSuitInk,
};
export type { LayerMeta, LayerNumber, LayerVisibilityMap };

export const CardLayerVisibilityContext = createContext<LayerVisibilityMap>(DEFAULT_LAYER_VISIBILITY);

export function useCardLayerVisibility(): LayerVisibilityMap {
  return useContext(CardLayerVisibilityContext);
}

/** Crisp greyscale-distinct programmatic SVG suit glyph for Layer 3 pips & Layer 4 corner indices */
export const LooffSuitGlyph: React.FC<{ suit: string; className?: string; faceted?: boolean }> = ({
  suit,
  className = 'h-3 w-3',
  faceted = false,
}) => {
  const { hex } = getLooffSuitInk(suit);
  if (suit === 'Grand') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill={hex} aria-hidden="true">
        <path d="M12 1.8 L14.4 9.2 L22 12 L14.4 14.8 L12 22.2 L9.6 14.8 L2 12 L9.6 9.2 Z" />
      </svg>
    );
  }
  if (suit === 'Harlequin') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill={hex} aria-hidden="true">
        <path d="M15.8 3.2 A9.2 9.2 0 1 0 20.6 17.6 A7.4 7.4 0 1 1 15.8 3.2 Z" />
        <path d="M17.2 6.8 L18.1 9.1 L20.4 10 L18.1 10.9 L17.2 13.2 L16.3 10.9 L14 10 L16.3 9.1 Z" />
      </svg>
    );
  }
  if (suit === 'Hearts') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill={hex} aria-hidden="true">
        <path d="M12 21.2 C12 21.2 3.4 15.1 3.4 8.9 C3.4 5.6 5.9 3.3 8.9 3.3 C10.6 3.3 11.7 4.4 12 5.7 C12.3 4.4 13.4 3.3 15.1 3.3 C18.1 3.3 20.6 5.6 20.6 8.9 C20.6 15.1 12 21.2 12 21.2 Z" />
        {faceted && (
          <path
            d="M7.6 6.4 C6.4 7.1 5.9 8.4 6.2 10.1"
            fill="none"
            stroke="#F5EEE0"
            strokeWidth="0.9"
            strokeLinecap="round"
            opacity="0.34"
          />
        )}
      </svg>
    );
  }
  if (suit === 'Diamonds') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill={hex} aria-hidden="true">
        <path d="M12 1.8 L20.2 12 L12 22.2 L3.8 12 Z" />
        {faceted && (
          <>
            <path d="M12 1.8 L12 22.2 M3.8 12 L20.2 12" stroke="#F5EEE0" strokeWidth="0.65" opacity="0.22" />
            <path d="M12 1.8 L20.2 12 L12 12 Z" fill="#F5EEE0" opacity="0.12" />
          </>
        )}
      </svg>
    );
  }
  if (suit === 'Clubs') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill={hex} aria-hidden="true">
        <circle cx="12" cy="7.4" r="4.4" />
        <circle cx="7.4" cy="12.8" r="4.2" />
        <circle cx="16.6" cy="12.8" r="4.2" />
        <path d="M10.4 13.8 H13.6 L15.2 21.4 H8.8 Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} fill={hex} aria-hidden="true">
      <path d="M12 2.4 C12 2.4 3.6 9.3 3.6 14 C3.6 16.9 5.8 18.8 8.3 18.8 C9.8 18.8 10.9 18 11.5 16.9 L9.3 21.6 H14.7 L12.5 16.9 C13.1 18 14.2 18.8 15.7 18.8 C18.2 18.8 20.4 16.9 20.4 14 C20.4 9.3 12 2.4 12 2.4 Z" />
    </svg>
  );
};

/**
 * 180-degree symmetric Looff notched gilt & wampum-beaded pip frame (Layer 4).
 * Leaves clean open pockets for top-left & bottom-right indices so fans stay effortless at ~80px.
 */
const LooffPipFrame: React.FC<{ suitInk: string }> = ({ suitInk }) => (
  <svg
    viewBox="0 0 240 358"
    preserveAspectRatio="none"
    className="h-full w-full"
    fill="none"
    aria-hidden="true"
  >
    {/* Subtle central carousel compass-star watermark behind pips */}
    <g transform="translate(120 179)" opacity="0.085" stroke={suitInk}>
      <circle r="34" strokeWidth="1.2" />
      <circle r="27" strokeWidth="0.7" strokeDasharray="3 3" />
      <path
        d="M0 -24 L5 -5 L24 0 L5 5 L0 24 L-5 5 L-24 0 L-5 -5 Z"
        fill={suitInk}
        fillOpacity="0.45"
        strokeWidth="0.8"
      />
    </g>

    {/* Outer notched gilt-bronze hairline border stepping cleanly around both corner indices */}
    <path
      d="
        M 41 12
        L 220 12 Q 228 12 228 20
        L 228 298 Q 228 302 224 302
        L 204 302 Q 199 302 199 307
        L 199 342 Q 199 346 195 346
        L 20 346 Q 12 346 12 338
        L 12 60 Q 12 56 16 56
        L 36 56 Q 41 56 41 51
        L 41 12 Z
      "
      stroke="#85633A"
      strokeWidth="1.6"
    />

    {/* Inner wampum-plum & ivory dotted bead rail inset inside the gilt frame */}
    <path
      d="
        M 45 16
        L 218 16 Q 224 16 224 22
        L 224 294 Q 224 298 220 298
        L 199 298 Q 195 298 195 302
        L 195 338 Q 195 342 191 342
        L 22 342 Q 16 342 16 336
        L 16 64 Q 16 60 20 60
        L 41 60 Q 45 60 45 56
        L 45 16 Z
      "
      stroke="#4E2242"
      strokeWidth="2.1"
      strokeDasharray="3.2 3.2"
      strokeLinecap="butt"
      opacity="0.72"
    />

    {/* Inner warm-gold hairline border framing the clean pip field */}
    <path
      d="
        M 49 20
        L 215 20 Q 220 20 220 25
        L 220 290 Q 220 294 216 294
        L 195 294 Q 191 294 191 298
        L 191 334 Q 191 338 187 338
        L 25 338 Q 20 338 20 333
        L 20 68 Q 20 64 24 64
        L 45 64 Q 49 64 49 60
        L 49 20 Z
      "
      stroke="#B28C54"
      strokeWidth="0.95"
      opacity="0.82"
    />

    {/* Matched carved bronze rosettes in top-right and bottom-left corners */}
    {[
      [219, 21],
      [21, 337],
    ].map(([cx, cy], idx) => (
      <g key={idx} transform={`translate(${cx} ${cy})`}>
        <circle r="7.2" fill="#F5EEE0" stroke="#7A5732" strokeWidth="1.2" />
        <circle r="4.8" fill="#C49456" stroke="#6B4A27" strokeWidth="0.8" />
        <circle r="1.9" fill="#5D2448" />
      </g>
    ))}
  </svg>
);

interface LooffCardPlateProps {
  card: PlayingCard;
  plateSrc: string | null;
  jumboIndex?: boolean;
}

/**
 * 5-Layer Framework implementation for all Looff (Providence) cards:
 * - Illustrated plates (Aces, Courts, Jokers): Layer 2 raster core + Layer 3 N/A + Layer 4 corner indices
 * - Number cards (2–10): Layer 2 N/A + Layer 3 symmetrical pip vectors + Layer 4 notched wampum frame & indices
 */
export const LooffCardPlate: React.FC<LooffCardPlateProps> = ({
  card,
  plateSrc,
  jumboIndex = false,
}) => {
  const vis = useCardLayerVisibility();
  const { hex } = getLooffSuitInk(card.suit);
  const isAce = card.numericValue === 1;
  const isJoker = Boolean(card.isJoker);
  const isPipCard = !plateSrc && !isAce && !isJoker && card.numericValue >= 2 && card.numericValue <= 10;
  const isCourt = Boolean(plateSrc) && !isAce;
  const isTen = card.shortRank === '10';

  const pipCoords = isPipCard ? getLooffPipCoordinates(card.numericValue) : [];
  const pipSizeClass = isPipCard ? getLooffPipSizeClass(card.numericValue) : '';

  const indexRankClass = isJoker
    ? jumboIndex
      ? 'text-[10px] @[200px]:text-[12.5px] leading-none font-bold tracking-[0.04em]'
      : 'text-[8px] @[200px]:text-[10.5px] leading-none font-bold tracking-[0.04em]'
    : isPipCard
    ? jumboIndex
      ? `text-[16px] @[160px]:text-[18.5px] @[220px]:text-[21px] leading-none font-bold ${isTen ? 'tracking-[-0.09em]' : ''}`
      : `text-[12.5px] @[160px]:text-[15.5px] @[220px]:text-[17.5px] leading-none font-bold ${isTen ? 'tracking-[-0.09em]' : ''}`
    : jumboIndex
    ? 'text-[17px] @[200px]:text-[22px] leading-none font-bold'
    : 'text-[13px] @[200px]:text-[17px] leading-none font-bold';

  const indexGlyphClass = isPipCard
    ? jumboIndex
      ? 'h-[11.5px] w-[11.5px] @[160px]:h-[13.5px] @[160px]:w-[13.5px] @[220px]:h-[15px] @[220px]:w-[15px]'
      : 'h-[9.5px] w-[9.5px] @[160px]:h-[11.5px] @[160px]:w-[11.5px] @[220px]:h-[13px] @[220px]:w-[13px]'
    : jumboIndex
    ? 'h-[12px] w-[12px] @[200px]:h-[15px] @[200px]:w-[15px]'
    : 'h-[9.5px] w-[9.5px] @[200px]:h-[12px] @[200px]:w-[12px]';

  // Aces & Pips sit in clean corner pockets; courts stay inward of the bronze corner rosettes
  const cornerInsetClass = isPipCard
    ? 'top-[3.8%] left-[5.1%] w-[11.5%]'
    : isAce
    ? 'top-[5.8%] left-[7.4%]'
    : 'top-[10.8%] left-[8.8%]';
  const bottomCornerInsetClass = isPipCard
    ? 'bottom-[3.8%] right-[5.1%] w-[11.5%]'
    : isAce
    ? 'bottom-[5.8%] right-[7.4%]'
    : 'bottom-[10.8%] right-[8.8%]';
  const cornerBadgeClass = isCourt
    ? 'rounded-[4px] bg-[#F5EEE0]/92 px-[3.5px] py-[2.5px] ring-1 ring-[#7B5F3C]/35 shadow-[0_1px_2px_rgba(20,14,10,0.16)]'
    : '';

  return (
    <div
      data-deck-framework="5-layer"
      data-card-id={card.id}
      className="relative h-full w-full overflow-hidden bg-[#F5EEE0]"
    >
      {/* Layer 1: Paper stock & ground (lightweight CSS rag tooth, zero SVG filters) */}
      <div
        data-layer="1"
        data-layer-label="Paper stock & ground"
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-150 ${
          vis[1] ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          backgroundColor: '#F5EEE0',
          backgroundImage:
            'radial-gradient(ellipse at 50% 44%, rgba(255,252,246,0.42) 0%, rgba(232,220,196,0.18) 76%, rgba(196,178,144,0.22) 100%), repeating-linear-gradient(0deg, rgba(84,64,40,0.018) 0px, rgba(84,64,40,0.018) 1px, transparent 1px, transparent 3px)',
        }}
      />

      {/* Layer 2: Raster art core (intrinsic 2:3 aspect ratio on illustrated plates; N/A on pip ranks) */}
      {plateSrc ? (
        <div
          data-layer="2"
          data-layer-label="Raster art core"
          className={`relative z-10 flex h-full w-full items-center justify-center transition-opacity duration-150 ${
            vis[2] ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <img
            src={plateSrc}
            alt={`Looff · Providence — ${card.name}`}
            referrerPolicy="no-referrer"
            className="h-full w-full object-contain select-none pointer-events-none"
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

      {/* Layer 3: Pip vectors & counts (symmetrical 2–10 suit glyphs; N/A on illustrated plates) */}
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
                <LooffSuitGlyph suit={card.suit} faceted className="h-full w-full" />
              </div>
            ))}
          </div>
          <div
            aria-hidden="true"
            className="rr-pip-compact-emblem pointer-events-none absolute inset-0 items-center justify-center"
          >
            <LooffSuitGlyph suit={card.suit} faceted className="rr-pip-compact-emblem-glyph" />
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

      {/* Layer 4: Frame, indices & orientation (pip notched wampum frame + top-left & 180° bottom-right indices) */}
      <div
        data-layer="4"
        data-layer-label="Frame, indices & orientation"
        className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-150 ${
          vis[4] ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {isPipCard && (
          <>
            <div className="rr-looff-pip-frame absolute inset-0">
              <LooffPipFrame suitInk={hex} />
            </div>
            <div
              aria-hidden="true"
              className="rr-looff-compact-border pointer-events-none absolute inset-[4%] rounded-[5px] border border-[#85633A]/45"
            />
          </>
        )}

        {/* Top-left corner index */}
        <div
          className={`rr-looff-corner absolute ${cornerInsetClass} ${cornerBadgeClass} flex flex-col items-center gap-[2px] select-none`}
          style={{ color: hex }}
        >
          <span
            data-two-digit={isTen ? 'true' : undefined}
            className={`rr-looff-corner-rank font-display tabular-nums ${isPipCard ? '' : 'tracking-[-0.02em]'} ${indexRankClass}`}
          >
            {card.shortRank}
          </span>
          <LooffSuitGlyph suit={card.suit} className={`rr-looff-corner-suit ${indexGlyphClass}`} />
        </div>

        {/* Bottom-right 180° rotated corner index */}
        <div
          className={`rr-looff-corner absolute ${bottomCornerInsetClass} ${cornerBadgeClass} flex flex-col items-center gap-[2px] rotate-180 select-none`}
          style={{ color: hex }}
          aria-hidden="true"
        >
          <span
            data-two-digit={isTen ? 'true' : undefined}
            className={`rr-looff-corner-rank font-display tabular-nums ${isPipCard ? '' : 'tracking-[-0.02em]'} ${indexRankClass}`}
          >
            {card.shortRank}
          </span>
          <LooffSuitGlyph suit={card.suit} className={`rr-looff-corner-suit ${indexGlyphClass}`} />
        </div>
      </div>

      {/* Layer 5: Textural sheen & non-destructive overlays (lightweight CSS-only gradient) */}
      <div
        data-layer="5"
        data-layer-label="Textural sheen & overlays"
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-30 transition-opacity duration-150 ${
          vis[5] ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          backgroundImage:
            'linear-gradient(128deg, rgba(255,250,236,0.16) 0%, rgba(255,250,236,0.0) 38%, rgba(78,36,65,0.03) 68%, rgba(24,36,52,0.09) 100%)',
          mixBlendMode: 'soft-light',
        }}
      />
    </div>
  );
};
