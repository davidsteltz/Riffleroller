import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, CornerDownLeft, CornerDownRight } from 'lucide-react';
import { DominoTileVisual, getTileMicroRotation } from './DominoVisual';
import { isDoubleTile, type DominoFinishId } from '../engine/dominoEngine';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  MT_SEAT_META,
  getMtPlacementDisplayPips,
  type MtTilePlacement,
} from '../engine/mexicanTrainEngine';

export type MtTrackLayout = 'follow' | 'wrap';

interface MexicanTrainTrackProps {
  placements: readonly MtTilePlacement[];
  enginePip: number;
  openPip: number;
  finishId: DominoFinishId;
  layout: MtTrackLayout;
  isPlayableTarget: boolean;
  isDropHovered: boolean;
  draggingTileId: string | null;
  isDoubleTarget: boolean;
  largeTiles?: boolean;
  onQuickPlay?: () => void;
}

const TILE_GAP = 4;
const HUB_BADGE_W = 28;
const TAIL_SLOT_W = 46;
const ELBOW_GUTTER = 18;

interface ResolvedPlacement {
  placement: MtTilePlacement;
  index: number;
  leftPip: number;
  rightPip: number;
  isDouble: boolean;
  isLast: boolean;
  widthPx: number;
}

export const MexicanTrainTrack: React.FC<MexicanTrainTrackProps> = ({
  placements,
  enginePip,
  openPip,
  finishId,
  layout,
  isPlayableTarget,
  isDropHovered,
  draggingTileId,
  isDoubleTarget,
  largeTiles = false,
  onQuickPlay,
}) => {
  const laneTileW = largeTiles ? 32 : 28;
  const laneTileH = largeTiles ? 64 : 56;
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const wrapContainerRef = useRef<HTMLDivElement | null>(null);
  const didInitialScrollRef = useRef(false);
  const prevCountRef = useRef(placements.length);
  const prevEngineRef = useRef(enginePip);

  const [scrollState, setScrollState] = useState<{
    overflowLeft: boolean;
    overflowRight: boolean;
    hiddenLeftApprox: number;
  }>({ overflowLeft: false, overflowRight: false, hiddenLeftApprox: 0 });
  const [wrapWidth, setWrapWidth] = useState(560);

  const resolved: ResolvedPlacement[] = useMemo(() => {
    let prevPip = enginePip;
    return placements.map((placement, index) => {
      const display = getMtPlacementDisplayPips(placement, prevPip);
      prevPip = placement.openPip;
      const dbl = isDoubleTile(placement.tile);
      return {
        placement,
        index,
        leftPip: display.leftPip,
        rightPip: display.rightPip,
        isDouble: dbl,
        isLast: index === placements.length - 1,
        widthPx: dbl ? laneTileW : laneTileH,
      };
    });
  }, [placements, enginePip, laneTileW, laneTileH]);

  const updateScrollIndicators = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const left = el.scrollLeft;
    const overflowLeft = left > 12;
    const overflowRight = maxScroll - left > 20;
    const avgStep = 50;
    const hiddenLeftApprox = overflowLeft ? Math.max(1, Math.round(left / avgStep)) : 0;
    setScrollState((prev) =>
      prev.overflowLeft === overflowLeft &&
      prev.overflowRight === overflowRight &&
      prev.hiddenLeftApprox === hiddenLeftApprox
        ? prev
        : { overflowLeft, overflowRight, hiddenLeftApprox }
    );
  }, []);

  const scrollToEnd = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ left: el.scrollWidth, behavior });
  }, []);

  const scrollToStart = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ left: 0, behavior });
  }, []);

  // Auto-scroll to active tail on mount, new round, layout switch, or new tile played
  useEffect(() => {
    if (layout !== 'follow') return;
    const el = scrollRef.current;
    if (!el) return;

    const roundChanged = prevEngineRef.current !== enginePip;
    const countChanged = prevCountRef.current !== placements.length;
    prevEngineRef.current = enginePip;
    prevCountRef.current = placements.length;

    const frame = window.requestAnimationFrame(() => {
      if (!didInitialScrollRef.current || roundChanged) {
        didInitialScrollRef.current = true;
        scrollToEnd('auto');
      } else if (countChanged && placements.length > 0) {
        scrollToEnd('smooth');
      }
      updateScrollIndicators();
    });

    return () => window.cancelAnimationFrame(frame);
  }, [layout, placements.length, enginePip, scrollToEnd, updateScrollIndicators]);

  // Keep overflow indicators accurate on resize in Follow mode
  useEffect(() => {
    if (layout !== 'follow') return;
    const el = scrollRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      updateScrollIndicators();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [layout, updateScrollIndicators]);

  // Measure available width dynamically in Wrap (serpentine switchback) mode
  useEffect(() => {
    if (layout !== 'wrap') return;
    const el = wrapContainerRef.current;
    if (!el) return;
    const measure = () => {
      const next = Math.floor(el.clientWidth);
      if (next > 120) setWrapWidth(next);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [layout]);

  const serpentineRows = useMemo(() => {
    if (resolved.length === 0) return [];
    const usable = Math.max(180, wrapWidth - ELBOW_GUTTER * 2);
    const rows: ResolvedPlacement[][] = [];
    let current: ResolvedPlacement[] = [];
    let used = HUB_BADGE_W + TILE_GAP + 10;

    for (let i = 0; i < resolved.length; i += 1) {
      const item = resolved[i];
      const reserveTail = item.isLast ? TAIL_SLOT_W + TILE_GAP + 6 : 0;
      const needed = (current.length > 0 ? TILE_GAP : 0) + item.widthPx + reserveTail;

      if (current.length > 0 && used + needed > usable) {
        rows.push(current);
        current = [item];
        used = item.widthPx + reserveTail;
      } else {
        used += needed;
        current.push(item);
      }
    }
    if (current.length > 0) rows.push(current);
    return rows;
  }, [resolved, wrapWidth]);

  const reducedMotion = usePrefersReducedMotion();
  const prevTileIdsRef = useRef<string[]>(placements.map((p) => p.tile.id));
  const [recentLandedId, setRecentLandedId] = useState<string | null>(null);
  const [sympathyId, setSympathyId] = useState<string | null>(null);

  useEffect(() => {
    const prevIds = prevTileIdsRef.current;
    const nextIds = placements.map((p) => p.tile.id);
    prevTileIdsRef.current = nextIds;

    if (reducedMotion || nextIds.length <= prevIds.length) {
      return;
    }

    const landedId = nextIds[nextIds.length - 1] ?? null;
    const neighborId = nextIds.length >= 2 ? nextIds[nextIds.length - 2] : null;
    setRecentLandedId(landedId);
    setSympathyId(neighborId);

    const timer = window.setTimeout(() => {
      setRecentLandedId(null);
      setSympathyId(null);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [placements, reducedMotion]);

  const renderTile = (item: ResolvedPlacement, reverseDirection: boolean) => {
    const baseDeg = item.isDouble ? 0 : reverseDirection ? 90 : -90;
    const microDeg = getTileMicroRotation(item.placement.tile.id);
    const tileId = item.placement.tile.id;
    const isLanded = !reducedMotion && recentLandedId === tileId;
    const isSympathy = !reducedMotion && sympathyId === tileId;

    return (
      <div
        key={`${tileId}-${item.index}`}
        className={`relative flex shrink-0 items-center justify-center ${
          isLanded ? 'domino-drop-settle' : isSympathy ? 'domino-sympathy-jostle' : ''
        }`}
        style={{
          width: item.widthPx,
          height: item.isDouble ? laneTileH : laneTileW,
        }}
        title={`${item.placement.tile.a}·${item.placement.tile.b} (${MT_SEAT_META[item.placement.playedBy].label})${item.isLast ? ' — active end' : ''}`}
      >
        {isLanded && (
          <span
            aria-hidden="true"
            className="felt-compression-pulse pointer-events-none absolute left-1/2 top-1/2 h-8 w-8 rounded-full border border-black/30 bg-black/15"
          />
        )}
        <div style={{ transform: `rotate(${baseDeg + microDeg}deg)` }}>
          <DominoTileVisual
            tile={{
              id: tileId,
              a: item.leftPip,
              b: item.rightPip,
            }}
            finishId={finishId}
            widthPx={laneTileW}
            heightPx={laneTileH}
            snappedGlow={item.isLast}
          />
        </div>
      </div>
    );
  };

  const renderOpenEndSlot = () => {
    const label = isDropHovered
      ? `Drop ${openPip}`
      : draggingTileId && isPlayableTarget
        ? `${openPip}`
        : `${openPip}`;
    const baseClasses = isDropHovered
      ? 'border-[#F4D898] bg-[#C89B54]/35 text-[#FFF4D6] shadow-[0_0_16px_rgba(244,216,152,0.42)]'
      : isPlayableTarget
        ? 'border-[#F2C974] bg-[#C89B54]/20 text-[#F9E3AE] shadow-[0_0_12px_rgba(242,201,116,0.22)] hover:bg-[#C89B54]/32'
        : isDoubleTarget
          ? 'border-[#E08A4E] bg-[#5C2B10]/55 text-[#FFE0C2]'
          : 'border-[#C89B54]/40 bg-black/45 text-[#E6C580]';

    if (isPlayableTarget && onQuickPlay) {
      return (
        <button
          type="button"
          onClick={onQuickPlay}
          title={`Play selected tile on open end ${openPip}`}
          className={`inline-flex h-7 min-w-[42px] shrink-0 items-center justify-center rounded border border-dashed px-1.5 font-mono text-[11px] font-semibold tabular-nums transition-all cursor-pointer ${baseClasses}`}
        >
          {label}
        </button>
      );
    }

    return (
      <span
        aria-label={`Open end matches ${openPip}`}
        title={`Open end matches ${openPip}`}
        className={`inline-flex h-7 min-w-[34px] shrink-0 items-center justify-center rounded border border-dashed px-1.5 font-mono text-[11px] font-semibold tabular-nums ${baseClasses}`}
      >
        {openPip}
      </span>
    );
  };

  const renderHubBadge = () => (
    <span
      aria-hidden="true"
      title={`Engine hub ${enginePip}·${enginePip}`}
      className="mr-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[#C89B54]/55 bg-black/55 font-mono text-[11px] font-semibold text-[#F4D898] tabular-nums"
    >
      {enginePip}
    </span>
  );

  // Empty train lane (shared across both modes)
  if (resolved.length === 0) {
    return (
      <div className="flex items-center gap-2 py-1">
        {renderHubBadge()}
        <span className="h-[1.5px] w-3 shrink-0 bg-[#C89B54]/35" aria-hidden="true" />
        {renderOpenEndSlot()}
        <span className="px-1 text-[11px] italic text-[#8FA096]">
          No tiles played yet — matches {enginePip}
        </span>
      </div>
    );
  }

  // Serpentine Switchback View: wraps cleanly with alternating L→R / R→L brass elbow turns
  if (layout === 'wrap') {
    return (
      <div
        ref={wrapContainerRef}
        className="relative w-full py-1"
        aria-label={`Track with ${resolved.length} tiles, active end ${openPip}`}
      >
        {serpentineRows.map((row, rowIdx) => {
          const isReverse = rowIdx % 2 === 1;
          const isLastRow = rowIdx === serpentineRows.length - 1;
          return (
            <div key={rowIdx}>
              <div
                className={`relative flex items-center gap-1 ${
                  isReverse ? 'flex-row-reverse' : 'flex-row'
                }`}
                style={{
                  minHeight: row.some((t) => t.isDouble) ? laneTileH : laneTileW + 6,
                  paddingLeft: ELBOW_GUTTER,
                  paddingRight: ELBOW_GUTTER,
                }}
              >
                {/* Subtle continuous brass track line behind this row */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 h-[1px] -translate-y-1/2 bg-[#C89B54]/22"
                  style={{ left: ELBOW_GUTTER, right: ELBOW_GUTTER }}
                />

                {rowIdx === 0 && (
                  <div className="relative z-10 flex shrink-0 items-center">
                    {renderHubBadge()}
                    <span
                      aria-hidden="true"
                      className="h-[1.5px] w-2 bg-[#C89B54]/45"
                    />
                  </div>
                )}

                {row.map((item) => (
                  <div key={`${item.placement.tile.id}-${item.index}`} className="relative z-10">
                    {renderTile(item, isReverse)}
                  </div>
                ))}

                {isLastRow && (
                  <div
                    className={`relative z-10 flex shrink-0 items-center gap-1 ${
                      isReverse ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-[1.5px] w-2 ${
                        isPlayableTarget ? 'bg-[#F2C974]' : 'bg-[#C89B54]/55'
                      }`}
                    />
                    {renderOpenEndSlot()}
                  </div>
                )}
              </div>

              {/* Brass switchback elbow rail between consecutive rows */}
              {!isLastRow && (
                <div
                  aria-hidden="true"
                  className="relative flex h-4 w-full items-center"
                  style={{ paddingLeft: 6, paddingRight: 6 }}
                >
                  {isReverse ? (
                    /* Odd row ended on the left -> turn down on the left edge into next L→R row */
                    <div className="flex h-full w-full items-center">
                      <div className="relative h-full w-5 shrink-0 border-l-2 border-t-2 border-b-2 border-[#C89B54]/55 rounded-l-md">
                        <CornerDownRight className="absolute -bottom-[6px] left-[10px] h-3 w-3 text-[#C89B54]/75" />
                      </div>
                      <span className="h-[1px] flex-1 border-t border-dashed border-[#C89B54]/20" />
                    </div>
                  ) : (
                    /* Even row ended on the right -> turn down on the right edge into next R→L row */
                    <div className="flex h-full w-full items-center">
                      <span className="h-[1px] flex-1 border-t border-dashed border-[#C89B54]/20" />
                      <div className="relative h-full w-5 shrink-0 border-r-2 border-t-2 border-b-2 border-[#C89B54]/55 rounded-r-md">
                        <CornerDownLeft className="absolute -bottom-[6px] right-[10px] h-3 w-3 text-[#C89B54]/75" />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // Default Auto-Follow View: compact single rail that keeps active tail & open end in view
  return (
    <div className="relative">
      <div
        ref={scrollRef}
        onScroll={updateScrollIndicators}
        className="flex items-center gap-1 overflow-x-auto pb-1.5 pt-0.5 [scrollbar-width:thin] [scrollbar-color:rgba(200,155,84,0.45)_transparent]"
      >
        <div className="relative flex items-center gap-1 min-w-max pr-1">
          {/* Subtle horizontal brass rail behind tiles */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 h-[1px] -translate-y-1/2 bg-[#C89B54]/22"
          />

          <div className="relative z-10 flex shrink-0 items-center">
            {renderHubBadge()}
            <span aria-hidden="true" className="h-[1.5px] w-1.5 bg-[#C89B54]/40" />
          </div>

          {resolved.map((item) => (
            <div key={`${item.placement.tile.id}-${item.index}`} className="relative z-10">
              {renderTile(item, false)}
            </div>
          ))}

          {/* Active end coupler + target pip slot */}
          <div className="relative z-10 flex shrink-0 items-center gap-1 pl-0.5">
            <span
              aria-hidden="true"
              className={`h-[1.5px] w-2 ${isPlayableTarget ? 'bg-[#F2C974]' : 'bg-[#C89B54]/55'}`}
            />
            {renderOpenEndSlot()}
          </div>
        </div>
      </div>

      {/* Left overflow fade & jump-to-hub button */}
      {scrollState.overflowLeft && (
        <div className="pointer-events-none absolute inset-y-0 left-0 z-20 flex items-center bg-gradient-to-r from-[#090807]/80 via-[#090807]/38 to-transparent pr-6 pb-1.5">
          <button
            type="button"
            onClick={() => scrollToStart('smooth')}
            title="Scroll back to the engine hub"
            className="pointer-events-auto inline-flex items-center gap-0.5 rounded border border-[#C89B54]/45 bg-[#12100E]/92 px-1.5 py-0.5 font-mono text-[10px] text-[#E6C580] shadow-md transition hover:border-[#F4D898] hover:text-[#FFF4D6] tabular-nums"
          >
            <ChevronLeft className="h-3 w-3" aria-hidden="true" />
            <span>+{scrollState.hiddenLeftApprox}</span>
          </button>
        </div>
      )}

      {/* Right overflow fade & jump-back-to-active-end button */}
      {scrollState.overflowRight && (
        <div className="pointer-events-none absolute inset-y-0 right-0 z-20 flex items-center bg-gradient-to-l from-[#090807]/80 via-[#090807]/38 to-transparent pl-6 pb-1.5">
          <button
            type="button"
            onClick={() => scrollToEnd('smooth')}
            title="Jump to active open end"
            className="pointer-events-auto inline-flex items-center gap-0.5 rounded border border-[#F2C974]/70 bg-[#1B150E]/95 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#F4D898] shadow-md transition hover:border-[#FFF4D6] hover:bg-[#C89B54]/25 tabular-nums"
          >
            <span>End {openPip}</span>
            <ChevronRight className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};
