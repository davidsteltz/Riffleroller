import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  GripHorizontal,
  Layers,
  Minimize2,
} from 'lucide-react';
import {
  getTilePipSum,
  type DominoFinishId,
  type DominoTileSpec,
} from '../engine/dominoEngine';
import {
  computeRackViewDimensions,
  moveRackOrderItem,
  nudgeRackOrderByTileId,
  splitRackIntoRows,
} from '../engine/dominoRackModel';
import { TABLE_THEMES, type TableThemeId } from '../engine/tableThemes';
import { soundEngine } from '../engine/soundEngine';
import { hapticsEngine } from '../engine/hapticsEngine';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { DominoTileVisual } from './DominoVisual';
import { SurfaceTexture } from './SurfaceTexture';
import tableFeltTexture from '../assets/images/table_baize_felt_1797437003642.webp';

export interface DominoRackViewProps {
  isOpen: boolean;
  onClose: () => void;
  tableTheme: TableThemeId;
  finishId: DominoFinishId;
  tiles: readonly DominoTileSpec[];
  playableIds?: ReadonlySet<string>;
  invertedIds?: Readonly<Record<string, boolean>>;
  turnStatusLabel: string;
  isMyTurn: boolean;
  titleLabel?: string;
  onReorderIds: (nextIds: string[]) => void;
  onSortByPips: () => void;
  onGroupDoubles: () => void;
  registerGamepadActions?: (actions: {
    primary: () => void;
    secondary: () => void;
    tertiary: () => void;
    reset: () => void;
    dpadLeft?: () => void;
    dpadRight?: () => void;
  }) => void;
}

export const DominoRackView: React.FC<DominoRackViewProps> = ({
  isOpen,
  onClose,
  tableTheme,
  finishId,
  tiles,
  playableIds,
  invertedIds,
  turnStatusLabel,
  isMyTurn,
  titleLabel = 'Private Rack View',
  onReorderIds,
  onSortByPips,
  onGroupDoubles,
  registerGamepadActions,
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [gamepadGrabbed, setGamepadGrabbed] = useState<boolean>(false);
  const [draggingTileId, setDraggingTileId] = useState<string | null>(null);
  const [dragHoverTileId, setDragHoverTileId] = useState<string | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const suppressClickRef = useRef<boolean>(false);

  const tilesRef = useRef(tiles);
  tilesRef.current = tiles;
  const finishIdRef = useRef(finishId);
  finishIdRef.current = finishId;

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const handleResize = () => setViewportWidth(window.innerWidth);
    handleResize();
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, [isOpen]);

  // Keep selected tile valid when hand changes
  useEffect(() => {
    if (!isOpen) {
      setDraggingTileId(null);
      setDragHoverTileId(null);
      setGamepadGrabbed(false);
      dragCleanupRef.current?.();
      return;
    }
    if (tiles.length === 0) {
      setSelectedTileId(null);
      return;
    }
    if (!selectedTileId || !tiles.some((t) => t.id === selectedTileId)) {
      setSelectedTileId(tiles[0].id);
    }
  }, [isOpen, tiles, selectedTileId]);

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
    };
  }, []);

  const nudgeSelected = useCallback(
    (tileId: string, delta: -1 | 1) => {
      const nextIds = nudgeRackOrderByTileId(tilesRef.current, tileId, delta);
      const currentIds = tilesRef.current.map((t) => t.id);
      if (nextIds.every((id, i) => id === currentIds[i])) return;
      onReorderIds(nextIds);
      soundEngine.playDominoClack(delta * 0.14, 0.28, finishIdRef.current);
      hapticsEngine.pulseDominoSnap();
    },
    [onReorderIds]
  );

  // Escape & arrow-key reordering while Rack View is focused
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowLeft' && selectedTileId) {
        e.preventDefault();
        nudgeSelected(selectedTileId, -1);
        return;
      }
      if (e.key === 'ArrowRight' && selectedTileId) {
        e.preventDefault();
        nudgeSelected(selectedTileId, 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, selectedTileId, nudgeSelected]);

  // Controller bindings scoped to Rack View while open
  useEffect(() => {
    if (!isOpen || !registerGamepadActions) return;
    registerGamepadActions({
      primary: () => {
        if (tiles.length === 0) return;
        if (!selectedTileId) {
          setSelectedTileId(tiles[0].id);
          setGamepadGrabbed(true);
          return;
        }
        setGamepadGrabbed((prev) => !prev);
        hapticsEngine.pulseDominoSnap();
      },
      secondary: () => onClose(),
      tertiary: () => {
        onGroupDoubles();
        soundEngine.playDominoClack(0, 0.34, finishId);
      },
      reset: () => {
        onSortByPips();
        soundEngine.playDominoClack(0, 0.34, finishId);
      },
      dpadLeft: () => {
        if (tiles.length === 0) return;
        if (gamepadGrabbed && selectedTileId) {
          nudgeSelected(selectedTileId, -1);
          return;
        }
        const curIdx = selectedTileId ? tiles.findIndex((t) => t.id === selectedTileId) : 0;
        const prevIdx = (curIdx - 1 + tiles.length) % tiles.length;
        setSelectedTileId(tiles[prevIdx].id);
      },
      dpadRight: () => {
        if (tiles.length === 0) return;
        if (gamepadGrabbed && selectedTileId) {
          nudgeSelected(selectedTileId, 1);
          return;
        }
        const curIdx = selectedTileId ? tiles.findIndex((t) => t.id === selectedTileId) : -1;
        const nextIdx = (curIdx + 1) % tiles.length;
        setSelectedTileId(tiles[nextIdx].id);
      },
    });
  }, [
    finishId,
    gamepadGrabbed,
    isOpen,
    nudgeSelected,
    onClose,
    onGroupDoubles,
    onSortByPips,
    registerGamepadActions,
    selectedTileId,
    tiles,
  ]);

  const handleTilePointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>, tileId: string) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragCleanupRef.current?.();
      suppressClickRef.current = false;

      const drag = {
        tileId,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        lastSwapAt: 0,
      };

      const findHoveredId = (clientX: number, clientY: number): string | null => {
        const el = document.elementFromPoint(clientX, clientY);
        const btn = el?.closest('[data-rack-view-tile]') as HTMLElement | null;
        return btn?.dataset.rackViewTile ?? null;
      };

      const onMove = (ev: PointerEvent) => {
        if (ev.pointerId !== drag.pointerId) return;
        if (!drag.moved) {
          if (Math.hypot(ev.clientX - drag.startX, ev.clientY - drag.startY) < 6) return;
          drag.moved = true;
          suppressClickRef.current = true;
          setDraggingTileId(drag.tileId);
          setSelectedTileId(drag.tileId);
          hapticsEngine.pulseDominoSnap();
        }
        const hoveredId = findHoveredId(ev.clientX, ev.clientY);
        setDragHoverTileId(hoveredId && hoveredId !== drag.tileId ? hoveredId : null);

        const now = performance.now();
        if (hoveredId && hoveredId !== drag.tileId && now - drag.lastSwapAt > 55) {
          drag.lastSwapAt = now;
          const ids = tilesRef.current.map((t) => t.id);
          const fromIdx = ids.indexOf(drag.tileId);
          const toIdx = ids.indexOf(hoveredId);
          if (fromIdx !== -1 && toIdx !== -1) {
            onReorderIds(moveRackOrderItem(ids, fromIdx, toIdx));
            soundEngine.playDominoClack(0, 0.24, finishIdRef.current);
            hapticsEngine.pulseDominoSnap();
          }
        }
      };

      const cleanup = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onCancel);
        dragCleanupRef.current = null;
      };

      const finish = (ev: PointerEvent) => {
        if (ev.pointerId !== drag.pointerId) return;
        cleanup();
        setDraggingTileId(null);
        setDragHoverTileId(null);
        if (drag.moved) {
          window.setTimeout(() => {
            suppressClickRef.current = false;
          }, 0);
        }
      };

      const onUp = (ev: PointerEvent) => finish(ev);
      const onCancel = (ev: PointerEvent) => finish(ev);

      dragCleanupRef.current = cleanup;
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    },
    [onReorderIds]
  );

  const themeConfig = TABLE_THEMES[tableTheme];
  const dims = useMemo(
    () => computeRackViewDimensions(tiles.length, viewportWidth),
    [tiles.length, viewportWidth]
  );
  const rows = useMemo(
    () => splitRackIntoRows(tiles, dims.maxPerRow),
    [tiles, dims.maxPerRow]
  );

  const totalPips = useMemo(
    () => tiles.reduce((sum, t) => sum + getTilePipSum(t), 0),
    [tiles]
  );

  const selectedIndex = selectedTileId ? tiles.findIndex((t) => t.id === selectedTileId) : -1;
  const selectedTile = selectedIndex >= 0 ? tiles[selectedIndex] : null;
  const playableCount = useMemo(
    () => (isMyTurn && playableIds ? tiles.filter((t) => playableIds.has(t.id)).length : 0),
    [isMyTurn, playableIds, tiles]
  );

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Focused Domino Rack View"
      data-testid="domino-rack-view"
      className={`fixed inset-0 z-[70] flex flex-col overflow-hidden opacity-100 ${
        reducedMotion ? '' : 'transition-opacity duration-150 ease-out'
      }`}
      style={{ backgroundColor: themeConfig.pageBg }}
    >
      {/* Active Table Surface Felt / Leather Backdrop */}
      <img
        src={tableFeltTexture}
        alt=""
        aria-hidden="true"
        decoding="async"
        referrerPolicy="no-referrer"
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover scale-[1.03] ${themeConfig.feltOpacityClass}`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-85"
        style={{ background: themeConfig.arenaBg }}
      />
      <SurfaceTexture theme={tableTheme} variant="arena" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,242,208,0.12),transparent_62%)]"
      />

      {/* Top Bar: Unmistakable Back to Table, Status Badge & Quick Sort Actions */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 border-b border-[#C89B54]/30 bg-[#120A05]/82 px-3 py-2.5 sm:px-6 sm:py-3 backdrop-blur-md shadow-[0_6px_24px_rgba(0,0,0,0.45)]">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            data-testid="rack-view-back"
            onClick={onClose}
            className="rr-btn-primary inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap px-4 py-2 text-xs sm:text-sm font-medium shadow-[0_4px_16px_rgba(200,155,84,0.3)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Table</span>
          </button>

          <div className="hidden sm:flex flex-col">
            <span className="font-display text-base font-semibold text-[#FAF7F0] leading-tight">
              {titleLabel}
            </span>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#C89B54] tabular-nums">
              {tiles.length} {tiles.length === 1 ? 'bone' : 'bones'} · {totalPips} pips · Local order only
            </span>
          </div>
        </div>

        {/* Quiet Turn / Playable Status Pill */}
        <div
          data-testid="rack-view-status"
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs ${
            isMyTurn
              ? 'border-[#E6C580]/60 bg-[#C89B54]/18 text-[#FFF4D6]'
              : 'border-[#FAF7F0]/16 bg-black/38 text-[#D8D0C2]'
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${
              isMyTurn ? 'bg-[#E6C580] shadow-[0_0_8px_rgba(230,197,128,0.85)]' : 'bg-[#8F877A]'
            }`}
          />
          <span dir="auto" className="parlor-display-name font-medium tracking-wide">
            {turnStatusLabel}
          </span>
          {playableCount > 0 && (
            <span className="hidden md:inline font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#F2D28E]">
              · {playableCount} playable
            </span>
          )}
        </div>

        {/* Quick Sorting & Close Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="rack-view-sort-pips"
            disabled={tiles.length < 2}
            onClick={() => {
              onSortByPips();
              soundEngine.playDominoClack(0, 0.32, finishId);
              hapticsEngine.pulseDominoSnap();
            }}
            className="rr-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap px-3 text-xs disabled:opacity-45"
          >
            <ArrowDownUp className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
            <span>Sort by Pips</span>
          </button>

          <button
            type="button"
            data-testid="rack-view-group-doubles"
            disabled={tiles.length < 2}
            onClick={() => {
              onGroupDoubles();
              soundEngine.playDominoClack(0, 0.32, finishId);
              hapticsEngine.pulseDominoSnap();
            }}
            className="rr-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap px-3 text-xs disabled:opacity-45"
          >
            <Layers className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
            <span>Group Doubles</span>
          </button>

          <button
            type="button"
            aria-label="Exit Rack View"
            onClick={onClose}
            className="rr-btn-ghost hidden lg:inline-flex min-h-[38px] items-center gap-1.5 px-2.5 text-xs text-[#C8C0B2]"
          >
            <Minimize2 className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
            <span>Esc</span>
          </button>
        </div>
      </header>

      {/* Main Focused Slotted Rack Stage */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center overflow-y-auto px-3 py-5 sm:px-8 sm:py-8">
        <div className="w-full max-w-6xl rounded-[22px] border border-[#C89B54]/40 bg-[#1B1008]/90 p-3 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(244,216,152,0.16)] backdrop-blur-md">
          {/* Sub-header guidance + Keyboard / Touch Move Controls */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 border-b border-[#C89B54]/18 pb-3">
            <div className="flex items-center gap-2 text-xs text-[#E4D9C5]">
              <GripHorizontal className="h-4 w-4 shrink-0 text-[#E6C580]" aria-hidden="true" />
              <span>
                Drag any bone to reorder your rack locally. Tiles stay in your hand until you return to the table.
              </span>
            </div>

            {tiles.length > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-testid="rack-view-move-left"
                  disabled={!selectedTile || selectedIndex <= 0}
                  onClick={() => selectedTile && nudgeSelected(selectedTile.id, -1)}
                  className="rr-btn-secondary inline-flex min-h-[34px] items-center gap-1 whitespace-nowrap px-2.5 text-xs disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                  <span>Move Left</span>
                </button>
                <button
                  type="button"
                  data-testid="rack-view-move-right"
                  disabled={!selectedTile || selectedIndex === -1 || selectedIndex >= tiles.length - 1}
                  onClick={() => selectedTile && nudgeSelected(selectedTile.id, 1)}
                  className="rr-btn-secondary inline-flex min-h-[34px] items-center gap-1 whitespace-nowrap px-2.5 text-xs disabled:opacity-40"
                >
                  <span>Move Right</span>
                  <ChevronRight className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Slotted Leather & Walnut Rack Channel Rows */}
          {tiles.length === 0 ? (
            <div className="flex min-h-[180px] flex-col items-center justify-center gap-3 rounded-xl border border-[#C89B54]/20 bg-[#0F0905]/80 px-4 py-8 text-center">
              <p className="font-display text-lg text-[#FAF7F0]">Your rack is currently empty</p>
              <button
                type="button"
                onClick={onClose}
                className="rr-btn-primary inline-flex min-h-[38px] items-center gap-1.5 px-4 text-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to Table</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-5 sm:gap-7">
              {rows.map((rowTiles, rowIdx) => (
                <div
                  key={`rack-row-${rowIdx}`}
                  className="relative rounded-xl border border-[#C89B54]/25 bg-[#120A05]/92 px-3 pt-4 pb-5 sm:px-5 sm:pt-5 sm:pb-6 shadow-[inset_0_6px_18px_rgba(0,0,0,0.78)]"
                >
                  {/* Carved Rack Slot Rail */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-4 bottom-3.5 h-[7px] rounded-full bg-[#060301] shadow-[inset_0_2px_4px_rgba(0,0,0,0.95),0_1px_0_rgba(214,172,102,0.28)]"
                  />
                  {/* Subtle stitched leather rail accent */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-6 bottom-1.5 border-t border-dashed border-[#C89B54]/20"
                  />

                  <div
                    className="relative z-10 flex flex-wrap items-end justify-center"
                    style={{ gap: `${dims.gapPx}px` }}
                  >
                    {rowTiles.map((tile) => {
                      const isPlayable = Boolean(isMyTurn && playableIds?.has(tile.id));
                      const isSelected = selectedTileId === tile.id;
                      const isDragging = draggingTileId === tile.id;
                      const isDragHovered = dragHoverTileId === tile.id;
                      const isInverted = Boolean(invertedIds?.[tile.id]);
                      const displayTile = isInverted ? { ...tile, a: tile.b, b: tile.a } : tile;

                      return (
                        <button
                          key={tile.id}
                          type="button"
                          data-rack-view-tile={tile.id}
                          aria-pressed={isSelected}
                          aria-label={`Domino ${tile.a} and ${tile.b}${isPlayable ? ', playable on your turn' : ''}${
                            isSelected ? ', selected for reordering' : ''
                          }`}
                          onPointerDown={(e) => handleTilePointerDown(e, tile.id)}
                          onClick={() => {
                            if (suppressClickRef.current) return;
                            setSelectedTileId(tile.id);
                          }}
                          className={`group relative flex flex-col items-center rounded-xl p-1 transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4D898] select-none touch-none ${
                            isDragging
                              ? 'scale-105 -translate-y-2 z-20 opacity-85 cursor-grabbing'
                              : isDragHovered
                                ? 'scale-[1.03] -translate-y-1 ring-2 ring-[#E6C580]/75 cursor-grab'
                                : isSelected
                                  ? '-translate-y-1.5 ring-2 ring-[#F4D898] bg-[#C89B54]/14 shadow-[0_10px_22px_rgba(200,155,84,0.28)] cursor-grab'
                                  : isPlayable
                                    ? 'ring-1 ring-[#D4AB60]/75 shadow-[0_0_16px_rgba(212,171,96,0.22)] hover:-translate-y-1 cursor-grab'
                                    : 'hover:-translate-y-0.5 cursor-grab'
                          }`}
                        >
                          {isPlayable && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute -top-1.5 left-1/2 -translate-x-1/2 rounded-full bg-[#D4AB60] px-1.5 py-[1px] font-mono text-[8.5px] font-semibold uppercase tracking-[0.08em] text-[#1A1107] shadow-sm"
                            >
                              Play
                            </span>
                          )}
                          <DominoTileVisual
                            tile={displayTile}
                            finishId={finishId}
                            widthPx={dims.tileWidthPx}
                            heightPx={dims.tileHeightPx}
                            selected={isSelected}
                            snappedGlow={isPlayable}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Footer Legend */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#BFB6A6]">
            <span>
              {selectedTile
                ? `Selected: ${selectedTile.a}–${selectedTile.b} (${getTilePipSum(selectedTile)} pips) · Use ← / → keys or Move Left / Right`
                : 'Select any tile to inspect or nudge it left and right.'}
            </span>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#C89B54]">
              Changes save to table rack automatically
            </span>
          </div>
        </div>
      </main>
    </div>,
    document.body
  );
};
