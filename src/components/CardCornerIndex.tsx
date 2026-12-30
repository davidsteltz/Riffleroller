import React from 'react';
import type { DeckType } from '../engine/decks';
import {
  getCornerIndexBackingStyle,
  resolveCornerIndexGeometry,
  type CornerIndexBacking,
  type CornerIndexOffset,
  type CornerIndexSilhouette,
  type JokerEdgeLabel,
} from '../engine/cardCornerIndex';

export interface CardCornerIndexProps {
  /** Active deck ID used for silhouette inference, Layer 1 parchment tone, and optional per-deck offset. */
  deckType: DeckType;
  /** Optional explicit silhouette override (defaults to silhouette inferred from deckType). */
  silhouette?: CornerIndexSilhouette;
  /** Rank string rendered in the index (e.g. 'A', 'K', '9', '10', 'JK'). */
  rank: string;
  /** Live Layer 3 programmatic SVG suit glyph (sized via the shared `.rr-corner-index-suit` box). */
  suitGlyph: React.ReactNode;
  /** Ink color hex for the rank glyph. */
  inkColor: string;
  /** Optional restrained backing patch for Courts & full-bleed illustrated plates. */
  indexBacking?: CornerIndexBacking;
  /** Optional rare per-deck anchor nudge (% of card width/height). */
  indexOffset?: CornerIndexOffset;
  /** Larger index proportions for tabletop hands & fanned fans. */
  jumboIndex?: boolean;
  /** True for Joker cards so 2-letter joker codes scale cleanly inside the column. */
  isJoker?: boolean;
  /** Edge label mode for Jokers ('code' renders rank e.g. 'JKR'; 'vertical' renders stacked J O K E R). */
  jokerEdgeLabel?: JokerEdgeLabel;
  /** Typography class for the rank glyph. */
  rankClassName?: string;
  /** Render the matching 180°-rotated bottom-right twin (default true). */
  showBottomTwin?: boolean;
}

const VERTICAL_JOKER_LETTERS = ['J', 'O', 'K', 'E', 'R'] as const;

/**
 * Shared Layer 4 corner-index component for all 5-layer card builds.
 *
 * Enforces one silhouette-level percentage anchor grid across Aces, Courts, and
 * programmatic number cards (2–10), with a true 180°-rotated bottom-right twin
 * (`bottom: indexInsetY; right: indexInsetX; transform: rotate(180deg)`) and an
 * optional deck-matched parchment backing chip seated directly on the same box
 * with zero coordinate shift.
 */
export const CardCornerIndex: React.FC<CardCornerIndexProps> = ({
  deckType,
  silhouette,
  rank,
  suitGlyph,
  inkColor,
  indexBacking = 'none',
  indexOffset,
  jumboIndex = false,
  isJoker = false,
  jokerEdgeLabel = 'code',
  rankClassName = 'font-display font-bold tabular-nums',
  showBottomTwin = true,
}) => {
  const rankLength = rank.length;
  const isTwoDigit = !isJoker && rankLength >= 2;
  const geometry = resolveCornerIndexGeometry({
    deckType,
    silhouette,
    indexOffset,
    jumboIndex,
    isTwoDigit,
    rankLength,
    isJoker,
    jokerEdgeLabel,
  });

  const isVerticalJoker = isJoker && geometry.jokerEdgeLabel === 'vertical';
  const backingStyle = indexBacking === 'parchment' ? getCornerIndexBackingStyle(deckType) : null;

  const sharedVars = {
    '--rr-ci-rank-size': `${geometry.rankFontSizeCqi}cqi`,
    '--rr-ci-suit-size': `${geometry.suitPipSizeCqi}cqi`,
    '--rr-ci-gap': `${geometry.rankPipGapCqi}cqi`,
    '--rr-ci-pad-x': `${geometry.padXCqi}cqi`,
    '--rr-ci-pad-y': `${geometry.padYCqi}cqi`,
    '--rr-ci-vletter-size': `${geometry.verticalLetterSizeCqi}cqi`,
    '--rr-ci-vletter-gap': `${geometry.verticalLetterGapCqi}cqi`,
    color: inkColor,
    backgroundColor: backingStyle ? backingStyle.backgroundColor : 'transparent',
    borderColor: backingStyle ? backingStyle.borderColor : 'transparent',
    boxShadow: backingStyle ? backingStyle.boxShadow : 'none',
  } as React.CSSProperties;

  const trackingClass = isJoker
    ? 'tracking-[0.04em]'
    : rankLength >= 5
      ? 'tracking-[-0.1em]'
      : rankLength >= 3
        ? 'tracking-[-0.09em]'
        : isTwoDigit
          ? 'tracking-[-0.08em]'
          : 'tracking-[-0.02em]';

  const boxWidthStyle = isVerticalJoker
    ? { width: geometry.topLeftAnchor.width }
    : { width: 'fit-content', minWidth: geometry.topLeftAnchor.width };

  const renderIndexContent = () => {
    if (isVerticalJoker) {
      return (
        <>
          <span
            aria-hidden="true"
            className={`rr-corner-index-vertical-word flex flex-col items-center ${rankClassName}`}
          >
            {VERTICAL_JOKER_LETTERS.map((ch, idx) => (
              <span key={idx} className="rr-corner-index-vertical-letter block leading-[0.95]">
                {ch}
              </span>
            ))}
          </span>
          <span aria-hidden="true" className="rr-corner-index-suit inline-flex items-center justify-center shrink-0">
            {suitGlyph}
          </span>
        </>
      );
    }

    return (
      <>
        <span
          data-two-digit={isTwoDigit ? 'true' : undefined}
          data-rank-length={rankLength}
          className={`rr-corner-index-rank whitespace-nowrap ${rankClassName} ${trackingClass}`}
        >
          {rank}
        </span>
        <span aria-hidden="true" className="rr-corner-index-suit inline-flex items-center justify-center shrink-0">
          {suitGlyph}
        </span>
      </>
    );
  };

  return (
    <>
      {/* Top-left corner index */}
      <div
        data-corner-index="top-left"
        data-corner-silhouette={geometry.silhouette}
        data-corner-backing={indexBacking}
        data-joker-vertical={isVerticalJoker ? 'true' : undefined}
        className="rr-corner-index absolute flex flex-col items-center justify-center rounded-[4px] border select-none"
        style={{
          ...sharedVars,
          ...boxWidthStyle,
          top: geometry.topLeftAnchor.top,
          left: geometry.topLeftAnchor.left,
        }}
      >
        {renderIndexContent()}
      </div>

      {/* Matching 180°-rotated bottom-right twin */}
      {showBottomTwin && (
        <div
          data-corner-index="bottom-right"
          data-corner-silhouette={geometry.silhouette}
          data-corner-backing={indexBacking}
          data-joker-vertical={isVerticalJoker ? 'true' : undefined}
          aria-hidden="true"
          className="rr-corner-index absolute flex flex-col items-center justify-center rounded-[4px] border select-none"
          style={{
            ...sharedVars,
            ...boxWidthStyle,
            bottom: geometry.bottomRightAnchor.bottom,
            right: geometry.bottomRightAnchor.right,
            transform: geometry.bottomRightAnchor.transform,
          }}
        >
          {renderIndexContent()}
        </div>
      )}
    </>
  );
};
