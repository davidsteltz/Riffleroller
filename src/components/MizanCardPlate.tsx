import React from 'react';
import type { PlayingCard } from '../engine/decks';
import {
  MIZAN_COURT_META,
  MIZAN_FACE_PAPER_HEX,
  MIZAN_LEATHER_HEX,
  MIZAN_RASTER_PLATES,
  getMizanCardDisplayTitle,
  getMizanPipCoordinates,
  getMizanPipSizeClass,
  getMizanRasterPlate,
  getMizanSuitSpec,
} from '../engine/mizanLayout';
import { useCardLayerVisibility } from './LooffCardPlate';
import { CardCornerIndex } from './CardCornerIndex';
import { CardPlateImage } from './CardPlateImage';

export { MIZAN_RASTER_PLATES, getMizanRasterPlate };

/**
 * Crisp, table-legible Layer 3 geometric Abbasid suit emblems for Mīzān (Baraja 48):
 * - Oros    -> Coins (Burnished brass astrolabe dinar with inlaid lapis 8-point star)
 * - Copas   -> Goblets (Enameled brass vessel with Persian turquoise & lapis lobes)
 * - Espadas -> Scimitars (Curved Damascus blade with crimson-and-gold astrolabe hilt)
 * - Bastos  -> Polo Sticks (Turned walnut & emerald-inlaid Abbasid polo mallet)
 *
 * High silhouette contrast guarantees immediate recognition at small pile & fan sizes.
 */
export const MizanSuitGlyph: React.FC<{ suit: string; className?: string }> = ({
  suit,
  className = 'h-3 w-3',
}) => {
  if (suit === 'Oros') {
    // Coins — hammered brass astrolabe dinar with deep lapis 8-point girih star center
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9.6" fill="#C79B3B" stroke="#6B4810" strokeWidth="1.25" />
        <circle cx="12" cy="12" r="7.1" fill="#DFBE68" stroke="#7E5614" strokeWidth="0.85" />
        {/* 8-point Khatam star in lapis */}
        <polygon
          points="12,6.3 13.7,9.7 17.7,12 13.7,14.3 12,17.7 10.3,14.3 6.3,12 10.3,9.7"
          fill="#203F75"
        />
        <polygon
          points="8.2,8.2 12,9.4 15.8,8.2 14.6,12 15.8,15.8 12,14.6 8.2,15.8 9.4,12"
          fill="#203F75"
          opacity="0.88"
        />
        <circle cx="12" cy="12" r="2.1" fill="#F2E5CE" stroke="#6B4810" strokeWidth="0.7" />
        <circle cx="12" cy="12" r="0.85" fill="#8E6418" />
      </svg>
    );
  }

  if (suit === 'Copas') {
    // Goblets — Persian turquoise & lapis enameled brass chalice
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        {/* Bowl */}
        <path
          d="M4.6 4.4 H19.4 L17.9 10.8 C17.1 13.8 14.8 15.3 12 15.3 C9.2 15.3 6.9 13.8 6.1 10.8 Z"
          fill="#2B7F7E"
          stroke="#164A4E"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        {/* Rim band */}
        <rect x="4.1" y="3.5" width="15.8" height="2.2" rx="1" fill="#C99E44" stroke="#6C4C16" strokeWidth="0.8" />
        {/* Lapis lower lobe */}
        <path
          d="M7.1 10.6 C8.1 13.1 9.9 14.2 12 14.2 C14.1 14.2 15.9 13.1 16.9 10.6 Q14.5 11.7 12 10.3 Q9.5 11.7 7.1 10.6 Z"
          fill="#204076"
        />
        {/* Brass stem & knop */}
        <path d="M10.7 15.2 H13.3 L13.8 18.6 H10.2 Z" fill="#C59A42" stroke="#6C4C16" strokeWidth="0.8" />
        <circle cx="12" cy="16.9" r="1.5" fill="#2B7F7E" stroke="#6C4C16" strokeWidth="0.7" />
        {/* Flared foot */}
        <path
          d="M7.4 20.8 C8.5 18.7 10.1 18.3 12 18.3 C13.9 18.3 15.5 18.7 16.6 20.8 Z"
          fill="#C59A42"
          stroke="#6C4C16"
          strokeWidth="1.05"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (suit === 'Espadas') {
    // Scimitars — curved Damascus steel blade with crimson-inlaid & brass astrolabe crossguard
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        {/* Curved scimitar blade */}
        <path
          d="M15.4 2.1 C10.4 4.8 8.3 9.7 9.6 15.5 L12.7 15.5 C11.9 10.6 13.2 6.5 16.3 3.2 Z"
          fill="#8A2332"
          stroke="#54121C"
          strokeWidth="1.05"
          strokeLinejoin="round"
        />
        {/* Bright watered-steel fuller highlight */}
        <path
          d="M14.7 3.7 C11.5 6.4 10.4 10.1 11.1 14.4"
          stroke="#EFE5D2"
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.82"
        />
        {/* Brass astrolabe semi-ring & quillons */}
        <path
          d="M6.4 15.7 C6.4 18.9 8.9 20.8 11.6 20.8 C14.3 20.8 16.8 18.9 16.8 15.7"
          stroke="#C59A42"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M5.4 15.5 H17.8"
          stroke="#6E4B14"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M5.8 15.5 H17.4"
          stroke="#D7AE54"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
        {/* Curved walnut & lapis grip */}
        <path
          d="M10.4 16.2 L12.7 16.2 L13.4 21.1 C13.4 21.8 12.6 22.2 11.6 22.2 C10.7 22.2 10 21.7 10.1 21 Z"
          fill="#203F75"
          stroke="#54121C"
          strokeWidth="0.9"
        />
        <circle cx="11.7" cy="20.7" r="0.95" fill="#2B7F7E" />
      </svg>
    );
  }

  // Bastos -> Polo Sticks — turned emerald-walnut Abbasid polo mallet with gold ferrules
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      {/* Tapered curved polo mallet head */}
      <path
        d="M5.6 4.4 C5.6 3.5 6.4 3.1 7.6 3.2 L16.2 4.3 C17.8 4.6 19.2 5.6 19.5 6.8 C19.7 7.6 19 8.3 18.1 8.1 L13.6 7.2 L7.4 7.4 C6.2 7.4 5.6 6.7 5.6 5.8 Z"
        fill="#1D5744"
        stroke="#103629"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Brass inlay stripe on mallet head */}
      <path d="M8.6 4.3 V6.5 M14.8 4.9 V6.7" stroke="#D8AE52" strokeWidth="1.05" strokeLinecap="round" />
      {/* Slender bound shaft */}
      <path
        d="M10.6 7.3 H13.1 L12.8 20.6 C12.8 21.4 12.3 21.8 11.8 21.8 C11.3 21.8 10.8 21.4 10.8 20.6 Z"
        fill="#6A4427"
        stroke="#3D2414"
        strokeWidth="1.05"
      />
      {/* Gold collar & grip ferrule */}
      <rect x="10.4" y="7.1" width="2.9" height="1.5" rx="0.4" fill="#C99E44" />
      <rect x="10.5" y="13.2" width="2.6" height="1.3" rx="0.4" fill="#C99E44" />
      <rect x="10.6" y="19.3" width="2.5" height="1.3" rx="0.4" fill="#C99E44" />
    </svg>
  );
};

/**
 * Layer 4 Abbasid manuscript girih frame with authentic Baraja 48 *la pinta* border cues:
 * - Oros (Coins): 0 breaks (continuous top & bottom rule)
 * - Copas (Goblets): 1 center break
 * - Espadas (Scimitars): 2 symmetrical breaks
 * - Bastos (Polo Sticks): 3 breaks
 *
 * Frame sits cleanly inside the outer margin and leaves top-left & bottom-right index
 * pockets unobstructed so B48 indices remain razor-clear.
 */
const MizanPipFrame: React.FC<{
  pintaBreaks: 0 | 1 | 2 | 3;
  suitInk: string;
  accentHex: string;
  showWatermark: boolean;
}> = ({ pintaBreaks, suitInk, accentHex, showWatermark }) => {
  // Top rule spans x=50..226 (clears top-left index box); bottom rule mirrors x=14..190 (clears bottom-right index box)
  const renderPintaRule = (y: number, xStart: number, xEnd: number) => {
    const span = xEnd - xStart;
    if (pintaBreaks === 0) {
      return <line x1={xStart} y1={y} x2={xEnd} y2={y} stroke="#7A5B2C" strokeWidth="1.35" opacity="0.72" />;
    }
    const gapWidth = 10;
    const segments: Array<[number, number]> = [];
    const totalBreaks = pintaBreaks;
    const step = span / (totalBreaks + 1);
    let cursor = xStart;
    for (let i = 1; i <= totalBreaks; i++) {
      const center = xStart + step * i;
      segments.push([cursor, center - gapWidth / 2]);
      cursor = center + gapWidth / 2;
    }
    segments.push([cursor, xEnd]);

    return (
      <g stroke="#7A5B2C" strokeWidth="1.35" opacity="0.74" strokeLinecap="round">
        {segments.map(([a, b], idx) => (
          <line key={idx} x1={a} y1={y} x2={b} y2={y} />
        ))}
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 240 338"
      preserveAspectRatio="none"
      className="h-full w-full"
      fill="none"
      aria-hidden="true"
    >
      {/* Subtle 8-point Khatam geometric watermark behind programmatic pips */}
      {showWatermark && (
        <g transform="translate(120 169)" opacity="0.09" stroke={suitInk}>
          <circle r="44" strokeWidth="1.05" />
          <circle r="33" strokeWidth="0.75" strokeDasharray="3 2.5" />
          <rect x="-26" y="-26" width="52" height="52" strokeWidth="0.85" />
          <rect x="-26" y="-26" width="52" height="52" transform="rotate(45)" strokeWidth="0.85" />
          <circle r="4.5" fill={accentHex} fillOpacity="0.35" stroke="none" />
        </g>
      )}

      {/* Outer oiled-leather hairline frame */}
      <rect
        x="7.5"
        y="7.5"
        width="225"
        height="323"
        rx="8.5"
        stroke={MIZAN_LEATHER_HEX}
        strokeWidth="1.2"
        opacity="0.34"
      />

      {/* Side vertical rules connecting cleanly to top & bottom la pinta rules */}
      <line x1="14" y1="86" x2="14" y2="324" stroke="#7A5B2C" strokeWidth="1.1" opacity="0.58" />
      <line x1="226" y1="14" x2="226" y2="252" stroke="#7A5B2C" strokeWidth="1.1" opacity="0.58" />

      {/* Traditional Baraja la pinta top & bottom segmented rules */}
      {renderPintaRule(14, 54, 226)}
      {renderPintaRule(324, 14, 186)}

      {/* Quiet top-right & bottom-left girih corner clasps */}
      <g opacity="0.72">
        <path d="M 206 14 H 226 V 34" stroke="#A9823A" strokeWidth="1.4" />
        <polygon points="220,20 223.5,23.5 220,27 216.5,23.5" fill={accentHex} />
      </g>
      <g opacity="0.72" transform="rotate(180 120 169)">
        <path d="M 206 14 H 226 V 34" stroke="#A9823A" strokeWidth="1.4" />
        <polygon points="220,20 223.5,23.5 220,27 216.5,23.5" fill={accentHex} />
      </g>
    </svg>
  );
};

/**
 * Strictly aniconic Abbasid illuminated manuscript plate rendered for court cards (10/11/12)
 * whose raster plate slot is still `null`, keeping all 48 cards complete and museum-crisp
 * with zero broken image elements until court plates are dropped in.
 */
const MizanCourtMedallionPlate: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const suitSpec = getMizanSuitSpec(card.suit);
  const rankKey = (card.numericValue === 10 || card.numericValue === 11 || card.numericValue === 12
    ? card.numericValue
    : 12) as 10 | 11 | 12;
  const courtMeta = MIZAN_COURT_META[rankKey];

  return (
    <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-[13%] py-[14%] select-none">
      {/* Recessed muqarnas arch panel */}
      <div
        className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-[9px] border px-2 py-3 text-center"
        style={{
          backgroundColor: '#F6ECDA',
          borderColor: 'rgba(138, 102, 46, 0.55)',
          boxShadow: 'inset 0 0 0 2px rgba(76, 53, 38, 0.14)',
        }}
      >
        <svg
          viewBox="0 0 180 240"
          className="pointer-events-none absolute inset-0 h-full w-full"
          fill="none"
          aria-hidden="true"
        >
          {/* Pointed Abbasid keel-arch & 8-point girih rosette */}
          <path
            d="M 14 226 V 62 Q 14 28 90 14 Q 166 28 166 62 V 226 Z"
            stroke="#A47F3A"
            strokeWidth="1.25"
            opacity="0.58"
          />
          <g transform="translate(90 116)" opacity="0.22" stroke={suitSpec.accentHex}>
            <circle r="54" strokeWidth="1.1" />
            <circle r="44" strokeWidth="0.8" strokeDasharray="3 3" />
            <rect x="-34" y="-34" width="68" height="68" strokeWidth="0.95" />
            <rect x="-34" y="-34" width="68" height="68" transform="rotate(45)" strokeWidth="0.95" />
          </g>
        </svg>

        <span
          className="relative z-10 font-mono text-[4.4cqi] font-semibold uppercase tracking-[0.2em]"
          style={{ color: suitSpec.accentHex }}
        >
          {courtMeta.spanishRank} · {courtMeta.symbol}
        </span>

        <div
          className="relative z-10 my-[5cqi] flex h-[32cqi] w-[32cqi] items-center justify-center rounded-full border shadow-sm"
          style={{
            backgroundColor: '#FBF4E6',
            borderColor: 'rgba(164, 127, 58, 0.65)',
          }}
        >
          <MizanSuitGlyph suit={card.suit} className="h-[22cqi] w-[22cqi]" />
        </div>

        <span
          className="relative z-10 font-display text-[6.4cqi] font-semibold leading-tight"
          style={{ color: suitSpec.inkHex }}
        >
          {suitSpec.abbasidName}
        </span>
        <span
          className="relative z-10 mt-[1.5cqi] font-serif text-[4.2cqi] italic tracking-[0.04em]"
          style={{ color: '#6A5238' }}
        >
          {suitSpec.arabicTerm}
        </span>
      </div>
    </div>
  );
};

interface MizanCardPlateProps {
  card: PlayingCard;
  plateSrc: string | null;
  jumboIndex?: boolean;
}

/**
 * Canonical 5-Layer Framework implementation for Mīzān (ميزان · Baraja 48 · Abbasid / House of Wisdom):
 * - Layer 1: Warm bone-ivory manuscript parchment (`#F2E5CE`) harmonized with card back & Ace plates
 * - Layer 2: Contain-fitted raster plates (intrinsic aspect ratio, clean margin clip without black corner cutouts)
 * - Layer 3: Programmatic geometric Abbasid SVG pips (2–9) & aniconic court medallions for pending court plates
 * - Layer 4: Abbasid girih frame with authentic Baraja la pinta border breaks + shared B48 `CardCornerIndex`
 *            with true 180°-rotated twins and adaptive sizing
 * - Layer 5: Subtle non-destructive manuscript parchment lustre
 */
export const MizanCardPlate: React.FC<MizanCardPlateProps> = ({
  card,
  plateSrc,
  jumboIndex = false,
}) => {
  const vis = useCardLayerVisibility();
  const suitSpec = getMizanSuitSpec(card.suit);
  const isCourt = !card.isJoker && card.numericValue >= 10 && card.numericValue <= 12;
  const isPipCard = !plateSrc && !card.isJoker && card.numericValue >= 2 && card.numericValue <= 9;
  const displayTitle = getMizanCardDisplayTitle(card);

  const pipCoords = isPipCard ? getMizanPipCoordinates(card.numericValue) : [];
  const pipSizeClass = isPipCard ? getMizanPipSizeClass(card.numericValue) : '';

  return (
    <div
      data-deck-framework="5-layer"
      data-card-id={card.id}
      className="relative h-full w-full overflow-hidden bg-[#F2E5CE]"
    >
      {/* Layer 1: Warm Abbasid manuscript paper stock */}
      <div
        data-layer="1"
        data-layer-label="Paper stock & ground"
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-150 ${
          vis[1] ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          backgroundColor: MIZAN_FACE_PAPER_HEX,
          backgroundImage:
            'radial-gradient(ellipse at 50% 44%, rgba(255,250,238,0.48) 0%, rgba(236,220,192,0.22) 74%, rgba(188,162,126,0.24) 100%), repeating-linear-gradient(0deg, rgba(76,53,38,0.018) 0px, rgba(76,53,38,0.018) 1px, transparent 1px, transparent 3px)',
        }}
      />

      {/* Layer 2: Raster art core (contain-fitted at intrinsic ratio, no black corner cutouts) */}
      {plateSrc ? (
        <div
          data-layer="2"
          data-layer-label="Raster art core"
          className={`relative z-10 flex h-full w-full items-center justify-center p-[2.2%] transition-opacity duration-150 ${
            vis[2] ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <CardPlateImage
            src={plateSrc}
            alt={`Mīzān · Baraja 48 — ${displayTitle}`}
            referrerPolicy="no-referrer"
            className="h-full w-auto max-h-full max-w-full object-contain select-none pointer-events-none"
            style={{ clipPath: 'inset(0.6% round 5.4% / 3.8%)' }}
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

      {/* Layer 3: Programmatic 2–9 suit pips (or aniconic court medallion when court raster awaits upload) */}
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
                <MizanSuitGlyph suit={card.suit} className="h-full w-full" />
              </div>
            ))}
          </div>
          <div
            aria-hidden="true"
            className="rr-pip-compact-emblem pointer-events-none absolute inset-0 items-center justify-center"
          >
            <MizanSuitGlyph suit={card.suit} className="rr-pip-compact-emblem-glyph" />
          </div>
        </div>
      ) : !plateSrc && isCourt ? (
        <div
          data-layer="3"
          data-layer-label="Aniconic court medallion"
          className={`pointer-events-none absolute inset-0 z-15 transition-opacity duration-150 ${
            vis[3] ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <MizanCourtMedallionPlate card={card} />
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

      {/* Layer 4: Abbasid girih la pinta frame (on programmatic cards) + shared B48 corner indices */}
      <div
        data-layer="4"
        data-layer-label="Frame, indices & orientation"
        className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-150 ${
          vis[4] ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {!plateSrc && (
          <div className={isPipCard ? 'rr-cimarron-pip-frame absolute inset-0' : 'absolute inset-0'}>
            <MizanPipFrame
              pintaBreaks={suitSpec.pintaBreaks}
              suitInk={suitSpec.inkHex}
              accentHex={suitSpec.accentHex}
              showWatermark={isPipCard}
            />
          </div>
        )}
        {isPipCard && (
          <div
            aria-hidden="true"
            className="rr-cimarron-compact-border pointer-events-none hidden absolute inset-[4%] rounded-[5px] border border-[#8A662E]/45"
          />
        )}

        <CardCornerIndex
          deckType="mizan"
          silhouette="B48"
          rank={card.shortRank}
          suitGlyph={<MizanSuitGlyph suit={card.suit} className="h-full w-full" />}
          inkColor={suitSpec.inkHex}
          indexBacking={plateSrc ? 'parchment' : 'none'}
          jumboIndex={jumboIndex}
        />
      </div>

      {/* Layer 5: Subtle non-destructive manuscript parchment lustre */}
      <div
        data-layer="5"
        data-layer-label="Textural sheen & overlays"
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-30 transition-opacity duration-150 ${
          vis[5] ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          backgroundImage:
            'linear-gradient(132deg, rgba(255,249,234,0.18) 0%, rgba(255,249,234,0.0) 40%, rgba(32,63,117,0.03) 72%, rgba(46,30,18,0.08) 100%)',
          mixBlendMode: 'soft-light',
        }}
      />
    </div>
  );
};
