import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  RotateCcw,
  RotateCw,
  X,
} from 'lucide-react';
import { createDeck, type PlayingCard } from '../engine/decks';
import { getCardFormat, isTarot78Format } from '../engine/cardFormat';
import {
  clampLoupePan,
  clampLoupeZoom,
  computeAnchoredLoupePan,
  computeDoubleTapLoupeZoom,
  formatLoupeZoomPercentage,
  getNextLoupeZoomCycle,
  type PanOffset,
} from '../engine/cardPanZoom';
import { getCardLore, DECK_LORE_META } from '../data/lore';
import {
  RELATIONSHIP_CATEGORY_LABELS,
  getRelationshipsForCard,
} from '../data/relationships';
import { getTarotCardReading } from '../engine/tarotMeanings';
import { CardBackArt, CardFacePlate } from './CardVisual';
import { DeckFullLabel } from './DeckTitle';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export interface TablePlatePeekModalProps {
  card: PlayingCard | null;
  canonicalDeck?: PlayingCard[];
  faceUpCards?: PlayingCard[];
  faceUpCardIds?: Set<string>;
  onSelectCard?: (card: PlayingCard) => void;
  onClose: () => void;
}

export const TablePlatePeekModal: React.FC<TablePlatePeekModalProps> = ({
  card,
  canonicalDeck,
  faceUpCards = [],
  faceUpCardIds,
  onSelectCard,
  onClose,
}) => {
  const [inspectCard, setInspectCard] = useState<PlayingCard | null>(card);
  const [flipped, setFlipped] = useState(false);
  const [rotated180, setRotated180] = useState(false);
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState<PanOffset>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [showZoomIndicator, setShowZoomIndicator] = useState(false);
  const [expandedTieId, setExpandedTieId] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const panRef = useRef(pan);
  panRef.current = pan;
  const zoomIndicatorTimerRef = useRef<number | null>(null);

  const dragStartRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    initialPanX: number;
    initialPanY: number;
  } | null>(null);

  const touchPinchRef = useRef<{
    initialDistance: number;
    initialZoom: number;
    initialPan: PanOffset;
    midpointX: number;
    midpointY: number;
  } | null>(null);

  const reducedMotion = usePrefersReducedMotion();
  const isOpen = Boolean(card && inspectCard);

  useDialogFocus(isOpen, dialogRef, onClose, true);

  const triggerZoomIndicator = useCallback(() => {
    setShowZoomIndicator(true);
    if (zoomIndicatorTimerRef.current) {
      window.clearTimeout(zoomIndicatorTimerRef.current);
    }
    zoomIndicatorTimerRef.current = window.setTimeout(() => {
      setShowZoomIndicator(false);
    }, 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (zoomIndicatorTimerRef.current) {
        window.clearTimeout(zoomIndicatorTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setInspectCard(card);
    setFlipped(false);
    setRotated180(false);
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
    setExpandedTieId(null);
  }, [card]);

  const currentFaceUpIndex = useMemo(() => {
    if (!inspectCard || faceUpCards.length === 0) return -1;
    return faceUpCards.findIndex((c) => c.id === inspectCard.id);
  }, [inspectCard, faceUpCards]);

  const canStepFaceUp = faceUpCards.length > 1 && currentFaceUpIndex >= 0;

  const stepFaceUpCard = useCallback(
    (delta: -1 | 1) => {
      if (!canStepFaceUp) return;
      const nextIdx = (currentFaceUpIndex + delta + faceUpCards.length) % faceUpCards.length;
      const nextCard = faceUpCards[nextIdx];
      setInspectCard(nextCard);
      setFlipped(false);
      setZoom(1.0);
      setPan({ x: 0, y: 0 });
      setExpandedTieId(null);
      onSelectCard?.(nextCard);
    },
    [canStepFaceUp, currentFaceUpIndex, faceUpCards, onSelectCard]
  );

  const handleStepZoom = useCallback(
    (delta: number) => {
      const el = viewportRef.current;
      const rect = el?.getBoundingClientRect();
      const width = rect?.width ?? 275;
      const height = rect?.height ?? 387;
      const nextZoom = clampLoupeZoom(zoomRef.current + delta);
      const nextPan = computeAnchoredLoupePan({
        currentPan: panRef.current,
        currentZoom: zoomRef.current,
        targetZoom: nextZoom,
        anchorX: 0,
        anchorY: 0,
        frameWidth: width,
        frameHeight: height,
      });
      setZoom(nextZoom);
      setPan(nextPan);
      triggerZoomIndicator();
    },
    [triggerZoomIndicator]
  );

  const handleResetZoom = useCallback(() => {
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
    triggerZoomIndicator();
  }, [triggerZoomIndicator]);

  const handleCycleZoom = useCallback(() => {
    const el = viewportRef.current;
    const rect = el?.getBoundingClientRect();
    const width = rect?.width ?? 275;
    const height = rect?.height ?? 387;
    const nextZoom = getNextLoupeZoomCycle(zoomRef.current);
    if (nextZoom <= 1.001) {
      setZoom(1.0);
      setPan({ x: 0, y: 0 });
    } else {
      const nextPan = computeAnchoredLoupePan({
        currentPan: panRef.current,
        currentZoom: zoomRef.current,
        targetZoom: nextZoom,
        anchorX: 0,
        anchorY: 0,
        frameWidth: width,
        frameHeight: height,
      });
      setZoom(nextZoom);
      setPan(nextPan);
    }
    triggerZoomIndicator();
  }, [triggerZoomIndicator]);

  // Keyboard navigation & zoom shortcuts
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      const isInput =
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement;
      if (isInput) return;

      if (e.key === ' ' || e.key === 'f' || e.key === 'F') {
        if (!(e.target instanceof HTMLButtonElement)) {
          e.preventDefault();
          setFlipped((v) => !v);
        }
      } else if (e.key === 'r' || e.key === 'R') {
        if (!(e.target instanceof HTMLButtonElement)) {
          e.preventDefault();
          setRotated180((v) => !v);
        }
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        handleStepZoom(0.5);
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        handleStepZoom(-0.5);
      } else if (e.key === '0') {
        e.preventDefault();
        handleResetZoom();
      } else if (e.key === 'ArrowLeft' && canStepFaceUp) {
        e.preventDefault();
        stepFaceUpCard(-1);
      } else if (e.key === 'ArrowRight' && canStepFaceUp) {
        e.preventDefault();
        stepFaceUpCard(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, canStepFaceUp, stepFaceUpCard, handleStepZoom, handleResetZoom]);

  // Non-passive wheel listener for smooth cursor-anchored zoom & trackpad pinch
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || !isOpen) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const cursorX = e.clientX - rect.left;
      const cursorY = e.clientY - rect.top;
      const anchorX = cursorX - rect.width / 2;
      const anchorY = cursorY - rect.height / 2;

      const currentZoom = zoomRef.current;
      const currentPan = panRef.current;

      const zoomDelta = e.ctrlKey ? -e.deltaY * 0.015 : -e.deltaY * 0.0025;
      const targetZoom = clampLoupeZoom(currentZoom + zoomDelta);
      if (Math.abs(targetZoom - currentZoom) < 0.001) return;

      const targetPan = computeAnchoredLoupePan({
        currentPan,
        currentZoom,
        targetZoom,
        anchorX,
        anchorY,
        frameWidth: rect.width,
        frameHeight: rect.height,
      });

      setZoom(targetZoom);
      setPan(targetPan);
      triggerZoomIndicator();
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheel);
    };
  }, [isOpen, triggerZoomIndicator]);

  // Drag panning handlers with viewport clamping
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if (zoomRef.current <= 1.001) return;

    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    dragStartRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      initialPanX: panRef.current.x,
      initialPanY: panRef.current.y,
    };
    setIsDragging(true);
    triggerZoomIndicator();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current || dragStartRef.current.pointerId !== e.pointerId) {
      return;
    }
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - dragStartRef.current.startX;
    const dy = e.clientY - dragStartRef.current.startY;

    const rawPanX = dragStartRef.current.initialPanX + dx;
    const rawPanY = dragStartRef.current.initialPanY + dy;

    const clamped = clampLoupePan(
      rawPanX,
      rawPanY,
      rect.width,
      rect.height,
      zoomRef.current
    );

    setPan(clamped);
    triggerZoomIndicator();
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current && dragStartRef.current.pointerId === e.pointerId) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      dragStartRef.current = null;
      setIsDragging(false);
    }
  };

  // Double-click to cycle 100% -> 250% -> 500% -> 100%
  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const anchorX = e.clientX - rect.left - rect.width / 2;
    const anchorY = e.clientY - rect.top - rect.height / 2;

    const next = computeDoubleTapLoupeZoom({
      currentPan: panRef.current,
      currentZoom: zoomRef.current,
      anchorX,
      anchorY,
      frameWidth: rect.width,
      frameHeight: rect.height,
    });

    setZoom(next.zoom);
    setPan(next.pan);
    triggerZoomIndicator();
  };

  // Touch pinch handlers for mobile
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      const el = viewportRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const midClientX = (t1.clientX + t2.clientX) / 2;
      const midClientY = (t1.clientY + t2.clientY) / 2;

      touchPinchRef.current = {
        initialDistance: dist,
        initialZoom: zoomRef.current,
        initialPan: panRef.current,
        midpointX: midClientX - rect.left - rect.width / 2,
        midpointY: midClientY - rect.top - rect.height / 2,
      };
      triggerZoomIndicator();
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && touchPinchRef.current) {
      e.preventDefault();
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      const { initialDistance, initialZoom, initialPan, midpointX, midpointY } =
        touchPinchRef.current;
      if (initialDistance < 5) return;

      const el = viewportRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();

      const scaleFactor = dist / initialDistance;
      const targetZoom = clampLoupeZoom(initialZoom * scaleFactor);

      const targetPan = computeAnchoredLoupePan({
        currentPan: initialPan,
        currentZoom: initialZoom,
        targetZoom,
        anchorX: midpointX,
        anchorY: midpointY,
        frameWidth: rect.width,
        frameHeight: rect.height,
      });

      setZoom(targetZoom);
      setPan(targetPan);
      triggerZoomIndicator();
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      touchPinchRef.current = null;
    }
  };

  const resolvedDeck = useMemo(() => {
    if (canonicalDeck && canonicalDeck.length > 0) return canonicalDeck;
    if (inspectCard) return createDeck(inspectCard.deckType);
    return [];
  }, [canonicalDeck, inspectCard]);

  const resolvedFaceUpCardIds = useMemo(() => {
    if (faceUpCardIds) return faceUpCardIds;
    return new Set(faceUpCards.map((c) => c.id));
  }, [faceUpCardIds, faceUpCards]);

  const deckCardMap = useMemo(() => {
    const map = new Map<string, PlayingCard>();
    for (const c of resolvedDeck) {
      map.set(c.id, c);
    }
    return map;
  }, [resolvedDeck]);

  if (!card || !inspectCard) return null;

  const lore = getCardLore(inspectCard.id);
  const ties = getRelationshipsForCard(inspectCard.id);
  const tarotReading = getTarotCardReading(inspectCard);
  const cycleMeta = inspectCard.isJoker
    ? DECK_LORE_META.jokers
    : DECK_LORE_META[inspectCard.deckType];
  const isJumped = inspectCard.id !== card.id;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="table-peek-title"
      data-testid="table-plate-peek-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060504]/85 p-3 sm:p-6 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="scrollbar-quiet relative flex max-h-[92vh] w-full max-w-4xl flex-col gap-6 overflow-y-auto rounded-2xl border border-[#C89B54]/42 bg-[#0E0C09]/[0.96] p-4 sm:p-7 shadow-[0_32px_80px_rgba(0,0,0,0.88)] focus:outline-none md:flex-row md:items-start md:gap-9"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close plate peek"
          data-testid="table-peek-close-btn"
          className="absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-lg text-[#C9C0B0] hover:bg-[#FAF5E8]/10 hover:text-[#FAF5E8] transition-colors"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Magnified Card Column (Solid, Opaque Cardstock Plate) */}
        {(() => {
          const isTarot = isTarot78Format(inspectCard.deckType);
          const fmt = getCardFormat(inspectCard.deckType);
          return (
        <div className="flex flex-col items-center shrink-0 md:sticky md:top-0">
          <div
            ref={viewportRef}
            data-testid="loupe-card-viewport"
            className={`relative ${
              isTarot
                ? 'h-[395px] w-[228px] sm:h-[474px] sm:w-[275px] lg:h-[532px] lg:w-[308px]'
                : 'h-[322px] w-[228px] sm:h-[387px] sm:w-[275px] lg:h-[434px] lg:w-[308px]'
            } overflow-hidden rounded-[14px] bg-transparent shadow-[0_20px_48px_rgba(0,0,0,0.76)] select-none touch-none ${
              zoom > 1.05 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default'
            }`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onDoubleClick={handleDoubleClick}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
            onMouseEnter={triggerZoomIndicator}
            onMouseMove={triggerZoomIndicator}
            onDragStart={(e) => e.preventDefault()}
          >
            {/* Quiet Loupe Controls Pill (Auto-fading) */}
            <div
              data-testid="loupe-zoom-pill"
              onMouseEnter={() => {
                if (zoomIndicatorTimerRef.current) {
                  window.clearTimeout(zoomIndicatorTimerRef.current);
                }
                setShowZoomIndicator(true);
              }}
              onMouseLeave={triggerZoomIndicator}
              className={`absolute top-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 rounded-full border border-[#C89B54]/45 bg-[#0E0C09]/85 px-2.5 py-1 shadow-[0_8px_20px_rgba(0,0,0,0.7)] backdrop-blur-md transition-opacity duration-300 ${
                showZoomIndicator ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
              }`}
              role="toolbar"
              aria-label="Loupe magnification controls"
            >
              <button
                type="button"
                data-testid="loupe-zoom-out-btn"
                aria-label="Zoom out (-)"
                disabled={zoom <= 1.001}
                onClick={() => handleStepZoom(-0.5)}
                className="flex h-6 w-6 items-center justify-center rounded-full text-[#D4CBB9] hover:bg-[#FAF5E8]/15 hover:text-[#FAF5E8] disabled:opacity-30 disabled:pointer-events-none transition-colors"
              >
                <Minus className="h-3 w-3" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-testid="loupe-zoom-level"
                title="Cycle zoom (100% → 250% → 500%)"
                onClick={handleCycleZoom}
                className="px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#E6C580] hover:text-[#FAF5E8] tabular-nums transition-colors"
              >
                {formatLoupeZoomPercentage(zoom)}
              </button>

              <button
                type="button"
                data-testid="loupe-zoom-in-btn"
                aria-label="Zoom in (+)"
                disabled={zoom >= 4.999}
                onClick={() => handleStepZoom(0.5)}
                className="flex h-6 w-6 items-center justify-center rounded-full text-[#D4CBB9] hover:bg-[#FAF5E8]/15 hover:text-[#FAF5E8] disabled:opacity-30 disabled:pointer-events-none transition-colors"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
              </button>

              {zoom > 1.001 && (
                <button
                  type="button"
                  data-testid="loupe-zoom-reset-btn"
                  onClick={handleResetZoom}
                  title="Reset zoom to 100% (0)"
                  className="ml-1 rounded px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#CFA962] hover:bg-[#FAF5E8]/15 hover:text-[#FAF5E8] transition-colors"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Transformed Card Wrapper (GPU CSS transforms: translate3d + scale + rotate) */}
            <div
              data-testid="loupe-transform-container"
              className="relative h-full w-full select-none will-change-transform"
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom}) rotate(${
                  rotated180 ? 180 : 0
                }deg)`,
                transformOrigin: 'center center',
                transition: isDragging
                  ? 'none'
                  : reducedMotion
                  ? 'none'
                  : 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <div
                style={{ width: fmt.baseWidth, height: fmt.baseHeight }}
                className="relative origin-top-left scale-[1.3] sm:scale-[1.56] lg:scale-[1.75] pointer-events-none select-none"
              >
                {flipped ? (
                  <CardBackArt deckType={inspectCard.deckType} alt="Face-down card" className="h-full w-full" />
                ) : (
                  <CardFacePlate card={inspectCard} className="h-full w-full" />
                )}
              </div>
            </div>
          </div>

          {/* Quick-Inspect Action Controls */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {canStepFaceUp && (
              <button
                type="button"
                onClick={() => stepFaceUpCard(-1)}
                aria-label="Previous face-up card"
                className="rr-btn-ghost flex h-9 w-9 items-center justify-center p-0"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              data-testid="loupe-flip-btn"
              onClick={() => setFlipped((f) => !f)}
              className="rr-btn-secondary min-h-[36px] px-3.5 py-1.5 text-xs"
              title="Flip between front face and card back (F)"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
              <span>{flipped ? 'Show Front' : 'Flip Back'}</span>
            </button>
            <button
              type="button"
              data-testid="loupe-rotate-btn"
              aria-pressed={rotated180}
              onClick={() => setRotated180((r) => !r)}
              className={`rr-btn-secondary min-h-[36px] px-3.5 py-1.5 text-xs ${
                rotated180 ? '!border-[#D4AB60] !bg-[#C89B54]/22 !text-[#FAF7F0]' : ''
              }`}
              title="Rotate plate 180° (R)"
            >
              <RotateCw className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
              <span>Rotate 180°</span>
            </button>
            {canStepFaceUp && (
              <button
                type="button"
                onClick={() => stepFaceUpCard(1)}
                aria-label="Next face-up card"
                className="rr-btn-ghost flex h-9 w-9 items-center justify-center p-0"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
          {canStepFaceUp && (
            <p className="mt-2 font-mono text-[10px] text-[#9F9584] tabular-nums">
              {currentFaceUpIndex + 1} / {faceUpCards.length} on table
            </p>
          )}
        </div>
          );
        })()}

        {/* Dossier Details Column */}
        <div className="flex-1 min-w-0 pr-3">
          {isJumped && (
            <button
              type="button"
              onClick={() => {
                setInspectCard(card);
                setFlipped(false);
                setExpandedTieId(null);
              }}
              className="rr-link mb-3 text-xs font-medium"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to {getCardLore(card.id)?.character ?? card.name}</span>
            </button>
          )}

          <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#CFA962]">
            <DeckFullLabel deck={inspectCard.deckType} />
            <span aria-hidden="true" className="mx-1.5 text-[#C89B54]/50">·</span>
            {cycleMeta.cycleTitle}
          </p>

          <h2
            id="table-peek-title"
            className="mt-1.5 font-display text-2xl sm:text-[28px] font-semibold text-[#FAF5E8]"
          >
            {lore?.character ? lore.character : inspectCard.name}
          </h2>
          {lore?.character && (
            <p className="mt-0.5 text-xs text-[#B9B0A0]">
              {inspectCard.name}
              {tarotReading?.orientation === 'Reversed' ? ' · Reversed' : ''}
            </p>
          )}

          {lore?.lore && (
            <blockquote className="mt-4 border-t border-b border-[#C89B54]/24 py-3 font-display italic text-[16px] leading-relaxed text-[#F2E5C6]">
              “{lore.lore}”
            </blockquote>
          )}

          {tarotReading && (
            <p className="mt-3 text-xs leading-relaxed text-[#D4CBB9]">
              <span className="font-mono uppercase tracking-[0.12em] text-[#CFA962] mr-2">
                {tarotReading.orientation} · {tarotReading.tag}
              </span>
              {tarotReading.meaning}
            </p>
          )}

          {ties.length > 0 && (
            <div className="mt-5 border-t border-[#FAF5E8]/12 pt-4" data-testid="table-peek-ties">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#CFA962]">
                  Ledger Ties
                </h3>
                <span className="font-mono text-[10.5px] text-[#9F9584] tabular-nums">
                  {ties.length} {ties.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>

              <ul className="mt-2.5 divide-y divide-[#FAF5E8]/10 border-t border-b border-[#FAF5E8]/10">
                {ties.map((tie) => {
                  const counterpartCard = deckCardMap.get(tie.counterpartId);
                  const counterpartLore = getCardLore(tie.counterpartId);
                  const counterpartName =
                    counterpartLore?.character ?? counterpartCard?.name ?? tie.counterpartId;
                  const onTableNow = resolvedFaceUpCardIds.has(tie.counterpartId);
                  const isExpanded = expandedTieId === tie.relationship.id;
                  return (
                    <li key={tie.relationship.id} className="py-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs text-[#E7DEC8]">
                            {counterpartCard ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setInspectCard(counterpartCard);
                                  setFlipped(false);
                                  setExpandedTieId(null);
                                }}
                                className="rr-link font-display text-[14px] font-semibold !text-[#F5DFAD] hover:!text-[#FFF0CC]"
                              >
                                {counterpartName}
                              </button>
                            ) : (
                              <span className="font-display text-[14px] font-semibold text-[#F5DFAD]">
                                {counterpartName}
                              </span>
                            )}
                            <span aria-hidden="true" className="mx-1.5 text-[#C89B54]/60">·</span>
                            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#CFA962]">
                              {RELATIONSHIP_CATEGORY_LABELS[tie.relationship.category]}
                            </span>
                            {onTableNow && (
                              <>
                                <span aria-hidden="true" className="mx-1.5 text-[#C89B54]/60">·</span>
                                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#9ED4A7]">
                                  On the baize
                                </span>
                              </>
                            )}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#C9C0B0]">
                            {tie.stanceLabel}
                          </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 pt-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedTieId((prev) =>
                                prev === tie.relationship.id ? null : tie.relationship.id
                              )
                            }
                            aria-expanded={isExpanded}
                            className="rr-link-subtle text-[11px] font-medium whitespace-nowrap"
                          >
                            {isExpanded ? 'Hide' : 'Scene'}
                          </button>
                          {counterpartCard && (
                            <button
                              type="button"
                              onClick={() => {
                                setInspectCard(counterpartCard);
                                setFlipped(false);
                                setExpandedTieId(null);
                              }}
                              aria-label={`Peek ${counterpartName}`}
                              className="rr-link text-[11px] font-medium whitespace-nowrap"
                            >
                              <span>Peek</span>
                              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>

                      {isExpanded && (
                        <p className="mt-2 border-t border-[#FAF5E8]/8 pt-2 font-display italic text-[13.5px] leading-relaxed text-[#E9DBBA]">
                          “{tie.relationship.scene}”
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <p className="mt-5 font-mono text-[10px] text-[#8E8575]">
            Your active table spread stays untouched behind this plate · {canStepFaceUp ? '← / → step · ' : ''}Double-click or +/- zoom (up to 500%) · Space/F flip · R rotate 180° · 0 reset · Esc close
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
};
