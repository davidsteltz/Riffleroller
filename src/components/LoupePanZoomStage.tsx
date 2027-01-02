import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import {
  clampLoupePan,
  clampLoupeZoom,
  computeAnchoredLoupePan,
  computeDoubleTapLoupeZoom,
  computeLoupeSwipeFollowOffset,
  evaluateLoupeSwipe,
  formatLoupeZoomPercentage,
  getNextLoupeZoomCycle,
  resolveLoupeSwipeLock,
  type LoupeSwipeLockAxis,
  type PanOffset,
} from '../engine/cardPanZoom';

export interface LoupePanZoomStageProps {
  /** Key that triggers a clean reset to 100% zoom whenever the inspected card changes. */
  resetKey: string | number;
  /** Whether the Loupe modal containing this stage is currently open. */
  isOpen: boolean;
  /** Preserved 180° plate rotation, applied cleanly inside the pan/zoom transform. */
  rotated180: boolean;
  /** Respects user/OS reduced motion preferences. */
  reducedMotion: boolean;
  /** Responsive width & height classes for the outer card silhouette viewport. */
  viewportClassName: string;
  /** Optional explicit width/height style override matching dynamic viewport-fitted framing. */
  viewportStyle?: React.CSSProperties;
  /** Optional rounded corner class matching the card silhouette. */
  roundedClassName?: string;
  /** Optional horizontal swipe-right callback (previous card) active only at 100% zoom. */
  onSwipePrev?: () => void;
  /** Optional horizontal swipe-left callback (next card) active only at 100% zoom. */
  onSwipeNext?: () => void;
  /** Whether swiping right to the previous card is currently allowed (defaults to Boolean(onSwipePrev)). */
  canSwipePrev?: boolean;
  /** Whether swiping left to the next card is currently allowed (defaults to Boolean(onSwipeNext)). */
  canSwipeNext?: boolean;
  /** Children rendered at full native card resolution inside the GPU transform layer. */
  children: React.ReactNode;
}

/**
 * GPU-accelerated 100%–500% pan-and-zoom stage for Inspect / Loupe Views across
 * all card silhouettes (Standard 52, Baraja 48, Euchre 24, Tarot 78).
 *
 * Uses CSS `translate3d + scale + rotate` so full-resolution Layer 2 raster plates,
 * live Layer 3/4 vector SVG pips/frames, and Layer 5 paper tooth/sheen scale crisply.
 */
export const LoupePanZoomStage: React.FC<LoupePanZoomStageProps> = ({
  resetKey,
  isOpen,
  rotated180,
  reducedMotion,
  viewportClassName,
  viewportStyle,
  roundedClassName = 'rounded-[14px]',
  onSwipePrev,
  onSwipeNext,
  canSwipePrev,
  canSwipeNext,
  children,
}) => {
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState<PanOffset>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [swipeOffsetX, setSwipeOffsetX] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const [showZoomIndicator, setShowZoomIndicator] = useState(true);

  const allowSwipePrev = canSwipePrev ?? Boolean(onSwipePrev);
  const allowSwipeNext = canSwipeNext ?? Boolean(onSwipeNext);
  const hasSwipeHandlers = Boolean(onSwipePrev || onSwipeNext);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;
  const panRef = useRef(pan);
  panRef.current = pan;
  const zoomIndicatorTimerRef = useRef<number | null>(null);
  const lastTapRef = useRef<{ time: number; x: number; y: number } | null>(null);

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

  const touchSwipeRef = useRef<{
    identifier: number;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    lockAxis: LoupeSwipeLockAxis;
    multiTouchOccurred: boolean;
  } | null>(null);
  const hadMultiTouchRef = useRef(false);

  const triggerZoomIndicator = useCallback((durationMs = 2400) => {
    setShowZoomIndicator(true);
    if (zoomIndicatorTimerRef.current !== null) {
      window.clearTimeout(zoomIndicatorTimerRef.current);
    }
    zoomIndicatorTimerRef.current = window.setTimeout(() => {
      setShowZoomIndicator(false);
      zoomIndicatorTimerRef.current = null;
    }, durationMs);
  }, []);

  useEffect(() => {
    return () => {
      if (zoomIndicatorTimerRef.current !== null) {
        window.clearTimeout(zoomIndicatorTimerRef.current);
      }
    };
  }, []);

  // Reset zoom/pan when opening or switching to another card, and briefly show the quiet pill
  useEffect(() => {
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
    setIsDragging(false);
    setSwipeOffsetX(0);
    setIsSwiping(false);
    dragStartRef.current = null;
    touchPinchRef.current = null;
    touchSwipeRef.current = null;
    hadMultiTouchRef.current = false;
    if (isOpen) {
      triggerZoomIndicator(2800);
    }
  }, [resetKey, isOpen, triggerZoomIndicator]);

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

  // Keyboard zoom shortcuts (+ / =, -, 0) while open
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        handleStepZoom(0.5);
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        handleStepZoom(-0.5);
      } else if (e.key === '0') {
        e.preventDefault();
        handleResetZoom();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleStepZoom, handleResetZoom]);

  // Non-passive wheel listener for smooth cursor-anchored zoom & trackpad pinch
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || !isOpen) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const rect = el.getBoundingClientRect();
      const cursorX = e.clientX - rect.left;
      const cursorY = e.clientY - rect.top;
      const anchorX = cursorX - rect.width / 2;
      const anchorY = cursorY - rect.height / 2;

      const currentZoom = zoomRef.current;
      const currentPan = panRef.current;

      const zoomDelta = e.ctrlKey ? -e.deltaY * 0.015 : -e.deltaY * 0.0028;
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

  const applyDoubleTapAtClientPoint = useCallback(
    (clientX: number, clientY: number) => {
      const el = viewportRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const anchorX = clientX - rect.left - rect.width / 2;
      const anchorY = clientY - rect.top - rect.height / 2;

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
    },
    [triggerZoomIndicator]
  );

  // Drag panning handlers with viewport clamping (mouse & single-finger touch while zoomed)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement | null)?.closest('button')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (touchPinchRef.current) return;
    if (zoomRef.current <= 1.001) return;

    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore pointer capture error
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
    if (!dragStartRef.current || dragStartRef.current.pointerId !== e.pointerId) {
      return;
    }
    if (touchPinchRef.current) return;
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
        // ignore pointer capture release error
      }
      dragStartRef.current = null;
      setIsDragging(false);
    }
  };

  // Double-click to cycle 100% -> 250% -> 500% -> 100%
  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement | null)?.closest('button')) return;
    e.preventDefault();
    applyDoubleTapAtClientPoint(e.clientX, e.clientY);
  };

  // Touch two-finger pinch, mobile double-tap, & 1x horizontal swipe navigation handlers
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement | null)?.closest('button')) return;

    if (e.touches.length >= 2) {
      hadMultiTouchRef.current = true;
      touchSwipeRef.current = null;
      setIsSwiping(false);
      setSwipeOffsetX(0);
    }

    if (e.touches.length === 2) {
      dragStartRef.current = null;
      setIsDragging(false);
      lastTapRef.current = null;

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
    } else if (e.touches.length === 1) {
      const t = e.touches[0];
      const now = Date.now();
      const prev = lastTapRef.current;
      if (
        prev &&
        now - prev.time < 320 &&
        Math.hypot(t.clientX - prev.x, t.clientY - prev.y) < 32
      ) {
        e.preventDefault();
        lastTapRef.current = null;
        touchSwipeRef.current = null;
        setIsSwiping(false);
        setSwipeOffsetX(0);
        applyDoubleTapAtClientPoint(t.clientX, t.clientY);
      } else {
        lastTapRef.current = { time: now, x: t.clientX, y: t.clientY };
        triggerZoomIndicator();
        if (hasSwipeHandlers && zoomRef.current <= 1.001 && !hadMultiTouchRef.current) {
          touchSwipeRef.current = {
            identifier: t.identifier,
            startX: t.clientX,
            startY: t.clientY,
            lastX: t.clientX,
            lastY: t.clientY,
            lockAxis: 'undecided',
            multiTouchOccurred: false,
          };
        }
      }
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
      return;
    }

    const swipe = touchSwipeRef.current;
    if (!swipe || e.touches.length !== 1 || hadMultiTouchRef.current) return;
    if (zoomRef.current > 1.001) {
      touchSwipeRef.current = null;
      setIsSwiping(false);
      setSwipeOffsetX(0);
      return;
    }

    const touch = Array.from(e.touches).find((item) => item.identifier === swipe.identifier);
    if (!touch) return;

    swipe.lastX = touch.clientX;
    swipe.lastY = touch.clientY;
    const dx = touch.clientX - swipe.startX;
    const dy = touch.clientY - swipe.startY;

    if (swipe.lockAxis === 'undecided') {
      swipe.lockAxis = resolveLoupeSwipeLock(dx, dy);
    }

    if (swipe.lockAxis === 'horizontal') {
      setIsSwiping(true);
      setSwipeOffsetX(
        computeLoupeSwipeFollowOffset({
          dx,
          canSwipePrev: allowSwipePrev,
          canSwipeNext: allowSwipeNext,
        })
      );
    } else if (swipe.lockAxis === 'vertical') {
      setIsSwiping(false);
      setSwipeOffsetX(0);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const cancelled = e.type === 'touchcancel';
    if (e.touches.length < 2) {
      touchPinchRef.current = null;
    }

    const swipe = touchSwipeRef.current;
    if (swipe && (cancelled || e.touches.length === 0)) {
      const direction = evaluateLoupeSwipe({
        dx: swipe.lastX - swipe.startX,
        dy: swipe.lastY - swipe.startY,
        zoom: zoomRef.current,
        multiTouchOccurred: swipe.multiTouchOccurred || hadMultiTouchRef.current,
        cancelled,
        lockAxis: swipe.lockAxis,
        canSwipePrev: allowSwipePrev,
        canSwipeNext: allowSwipeNext,
      });

      touchSwipeRef.current = null;
      setIsSwiping(false);
      setSwipeOffsetX(0);

      if (direction === 'next') {
        onSwipeNext?.();
      } else if (direction === 'prev') {
        onSwipePrev?.();
      }
    }

    if (e.touches.length === 0) {
      hadMultiTouchRef.current = false;
    }
  };

  const isZoomed = zoom > 1.001;

  return (
    <div
      className="flex flex-col items-center"
      onMouseEnter={() => triggerZoomIndicator()}
      onMouseMove={() => triggerZoomIndicator()}
    >
      {/* Card Silhouette Viewport (100% unobstructed — zero overlay on top diamond tick or cartouche) */}
      <div
        ref={viewportRef}
        data-testid="loupe-card-viewport"
        style={{
          ...viewportStyle,
          transform: swipeOffsetX !== 0 ? `translate3d(${swipeOffsetX}px, 0, 0)` : undefined,
          transition:
            isSwiping || reducedMotion
              ? 'none'
              : 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className={`relative ${viewportClassName} overflow-hidden ${roundedClassName} bg-transparent shadow-[0_20px_48px_rgba(0,0,0,0.76)] select-none ${
          isZoomed || !hasSwipeHandlers ? 'touch-none' : 'touch-pan-y'
        } ${
          isZoomed ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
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
        onDragStart={(e) => e.preventDefault()}
      >
        {/* GPU-Accelerated 5-Layer Card Transform Container */}
        <div
          data-testid="loupe-transform-container"
          data-loupe-zoom={formatLoupeZoomPercentage(zoom)}
          className="relative h-full w-full select-none will-change-transform"
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom}) rotate(${
              rotated180 ? 180 : 0
            }deg)`,
            transformOrigin: 'center center',
            transition:
              isDragging || reducedMotion
                ? 'none'
                : 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {children}
        </div>
      </div>

      {/* Loupe Zoom Pill — positioned cleanly outside the card edge in the bottom control zone */}
      <div
        data-testid="loupe-zoom-pill"
        onPointerDown={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        onMouseEnter={() => {
          if (zoomIndicatorTimerRef.current !== null) {
            window.clearTimeout(zoomIndicatorTimerRef.current);
            zoomIndicatorTimerRef.current = null;
          }
          setShowZoomIndicator(true);
        }}
        onMouseLeave={() => triggerZoomIndicator()}
        className={`mt-3 flex items-center gap-1 rounded-full border border-[#C89B54]/42 bg-[#0E0C09]/92 px-2.5 py-1 shadow-[0_6px_18px_rgba(0,0,0,0.58)] backdrop-blur-md transition-opacity duration-300 select-none ${
          showZoomIndicator || isZoomed ? 'opacity-100' : 'opacity-78 hover:opacity-100'
        }`}
        role="toolbar"
        aria-label="Loupe magnification controls"
      >
        <button
          type="button"
          data-testid="loupe-zoom-out-btn"
          aria-label="Zoom out (-)"
          disabled={!isZoomed}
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

        {isZoomed && (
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
    </div>
  );
};
