import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  GripHorizontal,
  Layers,
  Link2,
  Minimize2,
  RotateCw,
  Unlink2,
} from 'lucide-react';
import {
  getTilePipSum,
  type DominoFinishId,
  type DominoTileSpec,
} from '../engine/dominoEngine';
import {
  analyzeRackChains,
  buildAutoChainedRack,
  computeRackViewDimensions,
  formatRackTileAriaLabel,
  getOrientedTileEnds,
  getRackPairKey,
  groupRowIntoChainClusters,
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
  openEnds?: readonly number[];
  brokenPairKeys?: Readonly<Record<string, boolean>>;
  turnStatusLabel: string;
  isMyTurn: boolean;
  titleLabel?: string;
  onReorderIds: (nextIds: string[]) => void;
  onSortByPips: () => void;
  onGroupDoubles: () => void;
  onToggleInvert?: (tileId: string) => void;
  onSetInvertedIds?: (next: Record<string, boolean>) => void;
  onBrokenPairKeysChange?: (next: Record<string, boolean>) => void;
  onApplyAutoChain?: (orderIds: string[], invertedIds: Record<string, boolean>) => void;
  registerGamepadActions?: (actions: {
    primary: () => void;
    secondary: () => void;
    tertiary: () => void;
    reset: () => void;
    dpadLeft?: () => void;
    dpadRight?: () => void;
  }) => void;
}

interface ActiveDragState {
  tileId: string;
  pointerId: number;
  startX: number;
  startY: number;
  clientX: number;
  clientY: number;
  lastClientX: number;
  lastMoveTs: number;
  velocityX: number;
  tiltDeg: number;
  moved: boolean;
  lastSwapAt: number;
  originRectLeft: number;
  originRectTop: number;
  rafId: number | null;
}

export const DominoRackView: React.FC<DominoRackViewProps> = ({
  isOpen,
  onClose,
  tableTheme,
  finishId,
  tiles,
  playableIds,
  invertedIds,
  openEnds = [],
  brokenPairKeys,
  turnStatusLabel,
  isMyTurn,
  titleLabel = 'Private Rack View',
  onReorderIds,
  onSortByPips,
  onGroupDoubles,
  onToggleInvert,
  onSetInvertedIds,
  onBrokenPairKeysChange,
  onApplyAutoChain,
  registerGamepadActions,
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [gamepadGrabbed, setGamepadGrabbed] = useState<boolean>(false);
  const [draggingTileId, setDraggingTileId] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');
  const [settlingTileId, setSettlingTileId] = useState<string | null>(null);

  // Local fallbacks when caller omits optional orientation / chain-break state
  const [localInvertedIds, setLocalInvertedIds] = useState<Record<string, boolean>>({});
  const [localBrokenPairs, setLocalBrokenPairs] = useState<Record<string, boolean>>({});

  const effectiveInvertedIds = invertedIds ?? localInvertedIds;
  const effectiveBrokenPairs = brokenPairKeys ?? localBrokenPairs;

  const setInvertedMap = useCallback(
    (next: Record<string, boolean>) => {
      if (onSetInvertedIds) {
        onSetInvertedIds(next);
      } else {
        setLocalInvertedIds(next);
      }
    },
    [onSetInvertedIds]
  );

  const setBrokenMap = useCallback(
    (next: Record<string, boolean>) => {
      if (onBrokenPairKeysChange) {
        onBrokenPairKeysChange(next);
      } else {
        setLocalBrokenPairs(next);
      }
    },
    [onBrokenPairKeysChange]
  );

  const dragCleanupRef = useRef<(() => void) | null>(null);
  const dragStateRef = useRef<ActiveDragState | null>(null);
  const suppressClickRef = useRef<boolean>(false);
  const lastTapRef = useRef<{ tileId: string; at: number } | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const flipTimerRef = useRef<number | null>(null);

  const slotRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const buttonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const prevSlotRectsRef = useRef<Map<string, DOMRect>>(new Map());
  const prevLinkedPairsRef = useRef<Record<string, { leftId: string; rightId: string; pip: number }>>({});
  const hasMountedAnalysisRef = useRef<boolean>(false);

  const tilesRef = useRef(tiles);
  tilesRef.current = tiles;
  const finishIdRef = useRef(finishId);
  finishIdRef.current = finishId;
  const invertedRef = useRef(effectiveInvertedIds);
  invertedRef.current = effectiveInvertedIds;
  const brokenRef = useRef(effectiveBrokenPairs);
  brokenRef.current = effectiveBrokenPairs;
  const openEndsRef = useRef(openEnds);
  openEndsRef.current = openEnds;
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  const analysis = useMemo(
    () => analyzeRackChains(tiles, effectiveInvertedIds, openEnds, effectiveBrokenPairs),
    [tiles, effectiveInvertedIds, openEnds, effectiveBrokenPairs]
  );

  // Detect newly formed chain links and fire delicate magnetic clasp cue + screen-reader notice
  useEffect(() => {
    if (!isOpen) {
      hasMountedAnalysisRef.current = false;
      prevLinkedPairsRef.current = {};
      return;
    }
    if (!hasMountedAnalysisRef.current) {
      hasMountedAnalysisRef.current = true;
      prevLinkedPairsRef.current = analysis.linkedPairs;
      return;
    }
    const prevKeys = prevLinkedPairsRef.current;
    const nextKeys = analysis.linkedPairs;
    let newlyLinked: { leftId: string; rightId: string; pip: number } | null = null;
    for (const [key, link] of Object.entries(nextKeys)) {
      if (!prevKeys[key]) {
        newlyLinked = link;
        break;
      }
    }
    prevLinkedPairsRef.current = nextKeys;

    if (newlyLinked) {
      soundEngine.playDominoMagneticSnap(0, 1);
      hapticsEngine.pulseDominoSnap();
      const leftInfo = analysis.tileLinks[newlyLinked.leftId];
      const leftTile = tiles.find((t) => t.id === newlyLinked.leftId);
      const rightTile = tiles.find((t) => t.id === newlyLinked.rightId);
      if (leftTile && rightTile) {
        const leftO = getOrientedTileEnds(leftTile, effectiveInvertedIds);
        const rightO = getOrientedTileEnds(rightTile, effectiveInvertedIds);
        const runLen = leftInfo?.runLength ?? 2;
        setLiveAnnouncement(
          `Linked ${rightO.top}|${rightO.bottom} to ${leftO.top}|${leftO.bottom} · chain of ${runLen}`
        );
      }
    }
  }, [analysis, effectiveInvertedIds, isOpen, tiles]);

  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const handleResize = () => setViewportWidth(window.innerWidth);
    handleResize();
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, [isOpen]);

  // Keep selected tile valid when hand changes & clean up on close
  useEffect(() => {
    if (!isOpen) {
      setDraggingTileId(null);
      setSettlingTileId(null);
      setGamepadGrabbed(false);
      dragCleanupRef.current?.();
      prevSlotRectsRef.current.clear();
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
      if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  // FLIP gliding animation for neighboring tiles whenever order or chain spacing changes
  const captureSlotRects = useCallback(() => {
    const map = new Map<string, DOMRect>();
    slotRefs.current.forEach((el, id) => {
      map.set(id, el.getBoundingClientRect());
    });
    prevSlotRectsRef.current = map;
  }, []);

  const syncDraggedTileTransform = useCallback(() => {
    const drag = dragStateRef.current;
    if (!drag || !drag.moved) return;
    const btn = buttonRefs.current.get(drag.tileId);
    const slot = slotRefs.current.get(drag.tileId);
    if (!btn || !slot) return;
    const slotRect = slot.getBoundingClientRect();
    const dx = drag.clientX - drag.startX + (drag.originRectLeft - slotRect.left);
    const dy = drag.clientY - drag.startY + (drag.originRectTop - slotRect.top);
    const scale = reducedMotionRef.current ? 1 : 1.05;
    const rot = reducedMotionRef.current ? 0 : drag.tiltDeg;
    btn.style.transition = 'none';
    btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${scale}) rotate(${rot.toFixed(2)}deg)`;
    btn.style.zIndex = '40';
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const prevRects = prevSlotRectsRef.current;
    const animatedEls: HTMLElement[] = [];

    if (!reducedMotion && prevRects.size > 0) {
      slotRefs.current.forEach((el, id) => {
        if (id === draggingTileId) return;
        const prev = prevRects.get(id);
        if (!prev) return;
        const next = el.getBoundingClientRect();
        const deltaX = prev.left - next.left;
        const deltaY = prev.top - next.top;
        if (Math.abs(deltaX) > 0.75 || Math.abs(deltaY) > 0.75) {
          el.style.transition = 'none';
          el.style.transform = `translate3d(${deltaX.toFixed(1)}px, ${deltaY.toFixed(1)}px, 0)`;
          animatedEls.push(el);
        }
      });

      if (animatedEls.length > 0) {
        // Force synchronous reflow so the starting inverse transform commits
        void document.body.offsetHeight;
        animatedEls.forEach((el) => {
          el.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
          el.style.transform = 'translate3d(0px, 0px, 0px)';
        });
        if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
        flipTimerRef.current = window.setTimeout(() => {
          flipTimerRef.current = null;
          animatedEls.forEach((el) => {
            el.style.transition = '';
            el.style.transform = '';
          });
        }, 250);
      }
    }

    syncDraggedTileTransform();
    captureSlotRects();
  }, [tiles, analysis.totalLinkedEdges, draggingTileId, isOpen, reducedMotion, captureSlotRects, syncDraggedTileTransform]);

  // Helper to clear any explicit break flags touching a moved or flipped tile
  const clearBrokenFlagsForTile = useCallback(
    (tileId: string) => {
      const cur = brokenRef.current;
      let changed = false;
      const next: Record<string, boolean> = {};
      for (const [k, v] of Object.entries(cur)) {
        if (v && (k.startsWith(`${tileId}::`) || k.endsWith(`::${tileId}`))) {
          changed = true;
        } else if (v) {
          next[k] = true;
        }
      }
      if (changed) setBrokenMap(next);
    },
    [setBrokenMap]
  );

  const flipTileEnds = useCallback(
    (tileId: string) => {
      const tile = tilesRef.current.find((t) => t.id === tileId);
      if (!tile) return;
      captureSlotRects();
      clearBrokenFlagsForTile(tileId);
      const nextInverted = !invertedRef.current[tileId];
      if (onToggleInvert) {
        onToggleInvert(tileId);
      } else {
        setLocalInvertedIds((prev) => ({ ...prev, [tileId]: nextInverted }));
      }
      const nextTop = nextInverted ? tile.b : tile.a;
      const nextBot = nextInverted ? tile.a : tile.b;
      soundEngine.playDominoClack(0, 0.24, finishIdRef.current);
      hapticsEngine.pulseDominoClack(0.16);
      setLiveAnnouncement(`Flipped to ${nextTop}|${nextBot}`);
    },
    [captureSlotRects, clearBrokenFlagsForTile, onToggleInvert]
  );

  const nudgeSelected = useCallback(
    (tileId: string, delta: -1 | 1) => {
      const nextIds = nudgeRackOrderByTileId(tilesRef.current, tileId, delta);
      const currentIds = tilesRef.current.map((t) => t.id);
      if (nextIds.every((id, i) => id === currentIds[i])) return;
      captureSlotRects();
      clearBrokenFlagsForTile(tileId);
      onReorderIds(nextIds);
      soundEngine.playDominoClack(delta * 0.14, 0.26, finishIdRef.current);
      hapticsEngine.pulseDominoClack(0.2);
      const newIdx = nextIds.indexOf(tileId);
      const tile = tilesRef.current.find((t) => t.id === tileId);
      if (tile) {
        const o = getOrientedTileEnds(tile, invertedRef.current);
        setLiveAnnouncement(`Moved ${o.top}|${o.bottom} to slot ${newIdx + 1} of ${nextIds.length}`);
      }
    },
    [captureSlotRects, clearBrokenFlagsForTile, onReorderIds]
  );

  const handleAutoChain = useCallback(() => {
    if (tilesRef.current.length < 2) return;
    captureSlotRects();
    const result = buildAutoChainedRack(tilesRef.current, openEndsRef.current);
    setBrokenMap({});
    if (onApplyAutoChain) {
      onApplyAutoChain(result.orderIds, result.invertedIds);
    } else {
      setInvertedMap(result.invertedIds);
      onReorderIds(result.orderIds);
    }
    soundEngine.playDominoClack(0, 0.32, finishIdRef.current);
    if (result.chainCount > 0) {
      window.setTimeout(() => {
        soundEngine.playDominoMagneticSnap(0, 1.06);
      }, 65);
    }
    hapticsEngine.pulseDominoSnap();
    setLiveAnnouncement(
      result.chainCount > 0
        ? `Auto-chained ${result.chainCount} ${result.chainCount === 1 ? 'run' : 'runs'} · longest chain of ${result.longestChain}`
        : 'No matching pairs found to chain'
    );
  }, [captureSlotRects, onApplyAutoChain, onReorderIds, setBrokenMap, setInvertedMap]);

  const handleBreakChains = useCallback(() => {
    const linkedKeys = Object.keys(analysis.linkedPairs);
    if (linkedKeys.length === 0) return;
    captureSlotRects();
    const nextBroken: Record<string, boolean> = { ...brokenRef.current };
    for (const k of linkedKeys) {
      nextBroken[k] = true;
    }
    setBrokenMap(nextBroken);
    soundEngine.playDominoClack(0, 0.24, finishIdRef.current);
    hapticsEngine.pulseDominoClack(0.14);
    setLiveAnnouncement('Chains broken · tiles kept in place');
  }, [analysis.linkedPairs, captureSlotRects, setBrokenMap]);

  // Escape, arrow-key reordering, and F/R flip while Rack View is open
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
        return;
      }
      if ((e.key === 'f' || e.key === 'F' || e.key === 'r' || e.key === 'R') && selectedTileId) {
        e.preventDefault();
        flipTileEnds(selectedTileId);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, selectedTileId, nudgeSelected, flipTileEnds]);

  // Controller bindings scoped to Rack View while open
  useEffect(() => {
    if (!isOpen || !registerGamepadActions) return;
    registerGamepadActions({
      primary: () => {
        if (tiles.length === 0) return;
        if (!selectedTileId) {
          setSelectedTileId(tiles[0].id);
          setGamepadGrabbed(true);
          setLiveAnnouncement(`Grabbed ${tiles[0].a}|${tiles[0].b}`);
          return;
        }
        setGamepadGrabbed((prev) => {
          const next = !prev;
          const tile = tiles.find((t) => t.id === selectedTileId);
          if (tile) {
            const o = getOrientedTileEnds(tile, effectiveInvertedIds);
            setLiveAnnouncement(next ? `Grabbed ${o.top}|${o.bottom}` : `Placed ${o.top}|${o.bottom}`);
          }
          return next;
        });
        hapticsEngine.pulseDominoSnap();
      },
      secondary: () => onClose(),
      tertiary: () => {
        if (selectedTileId) {
          flipTileEnds(selectedTileId);
        } else {
          onGroupDoubles();
          soundEngine.playDominoClack(0, 0.34, finishId);
        }
      },
      reset: () => {
        captureSlotRects();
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
    captureSlotRects,
    effectiveInvertedIds,
    finishId,
    flipTileEnds,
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

  // Smooth 1:1 pointer drag with horizontal-velocity tilt & FLIP neighbor gliding
  const handleTilePointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>, tileId: string) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragCleanupRef.current?.();
      suppressClickRef.current = false;

      const originSlot = slotRefs.current.get(tileId);
      const originRect = originSlot?.getBoundingClientRect();

      const drag: ActiveDragState = {
        tileId,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        clientX: e.clientX,
        clientY: e.clientY,
        lastClientX: e.clientX,
        lastMoveTs: performance.now(),
        velocityX: 0,
        tiltDeg: 0,
        moved: false,
        lastSwapAt: 0,
        originRectLeft: originRect?.left ?? e.clientX,
        originRectTop: originRect?.top ?? e.clientY,
        rafId: null,
      };
      dragStateRef.current = drag;

      // Hit-test neighboring slots via geometry so the lifted tile never occludes targets
      const findNearestTargetId = (clientX: number, clientY: number): string | null => {
        let bestId: string | null = null;
        let bestDist = Infinity;
        slotRefs.current.forEach((el, id) => {
          if (id === drag.tileId) return;
          const rect = el.getBoundingClientRect();
          const padX = Math.max(12, rect.width * 0.25);
          const padY = Math.max(18, rect.height * 0.22);
          if (
            clientX >= rect.left - padX &&
            clientX <= rect.right + padX &&
            clientY >= rect.top - padY &&
            clientY <= rect.bottom + padY
          ) {
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const dist = Math.hypot(clientX - cx, clientY - cy);
            if (dist < bestDist) {
              bestDist = dist;
              bestId = id;
            }
          }
        });
        return bestId;
      };

      const pumpFrame = () => {
        drag.rafId = null;
        if (!drag.moved) return;
        // Ease velocity tilt gently back toward 0° when pausing mid-drag
        drag.velocityX *= 0.72;
        const targetTilt = Math.max(-4, Math.min(4, drag.velocityX * 3.2));
        drag.tiltDeg += (targetTilt - drag.tiltDeg) * 0.35;
        syncDraggedTileTransform();
        if (Math.abs(drag.tiltDeg) > 0.08 && dragStateRef.current === drag) {
          drag.rafId = window.requestAnimationFrame(pumpFrame);
        }
      };

      const onMove = (ev: PointerEvent) => {
        if (ev.pointerId !== drag.pointerId) return;
        const now = performance.now();
        const dt = Math.max(8, now - drag.lastMoveTs);
        const dxStep = ev.clientX - drag.lastClientX;
        drag.lastClientX = ev.clientX;
        drag.lastMoveTs = now;
        drag.clientX = ev.clientX;
        drag.clientY = ev.clientY;
        const instVx = dxStep / dt; // px / ms
        drag.velocityX = drag.velocityX * 0.45 + instVx * 0.55;
        drag.tiltDeg = Math.max(-4, Math.min(4, drag.velocityX * 3.4));

        if (!drag.moved) {
          if (Math.hypot(ev.clientX - drag.startX, ev.clientY - drag.startY) < 5) return;
          drag.moved = true;
          suppressClickRef.current = true;
          const refreshedRect = slotRefs.current.get(drag.tileId)?.getBoundingClientRect();
          if (refreshedRect) {
            drag.originRectLeft = refreshedRect.left;
            drag.originRectTop = refreshedRect.top;
          }
          captureSlotRects();
          setDraggingTileId(drag.tileId);
          setSelectedTileId(drag.tileId);
          hapticsEngine.pulseDominoSnap();
        }

        syncDraggedTileTransform();
        if (drag.rafId === null) {
          drag.rafId = window.requestAnimationFrame(pumpFrame);
        }

        const targetId = findNearestTargetId(ev.clientX, ev.clientY);
        if (targetId && now - drag.lastSwapAt > 65) {
          const ids = tilesRef.current.map((t) => t.id);
          const fromIdx = ids.indexOf(drag.tileId);
          const toIdx = ids.indexOf(targetId);
          if (fromIdx !== -1 && toIdx !== -1 && fromIdx !== toIdx) {
            drag.lastSwapAt = now;
            captureSlotRects();
            clearBrokenFlagsForTile(drag.tileId);
            onReorderIds(moveRackOrderItem(ids, fromIdx, toIdx));
            hapticsEngine.pulseDominoSnap();
          }
        }
      };

      const cleanup = () => {
        if (drag.rafId !== null) {
          window.cancelAnimationFrame(drag.rafId);
          drag.rafId = null;
        }
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onCancel);
        if (dragStateRef.current === drag) {
          dragStateRef.current = null;
        }
        dragCleanupRef.current = null;
      };

      const finish = (ev: PointerEvent) => {
        if (ev.pointerId !== drag.pointerId) return;
        const btn = buttonRefs.current.get(drag.tileId);
        cleanup();

        if (drag.moved && btn) {
          if (reducedMotionRef.current) {
            btn.style.transition = '';
            btn.style.transform = '';
            btn.style.zIndex = '';
          } else {
            // Settle smoothly with tiny ~1px woody spring rebound
            btn.style.transition = 'transform 210ms cubic-bezier(0.22, 1.32, 0.36, 1)';
            btn.style.transform = 'translate3d(0px, 1px, 0px) scale(1) rotate(0deg)';
            if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
            settleTimerRef.current = window.setTimeout(() => {
              btn.style.transition = 'transform 110ms ease-out';
              btn.style.transform = '';
              btn.style.zIndex = '';
              settleTimerRef.current = window.setTimeout(() => {
                btn.style.transition = '';
                settleTimerRef.current = null;
              }, 120);
            }, 200);
          }

          setSettlingTileId(drag.tileId);
          window.setTimeout(() => {
            setSettlingTileId((cur) => (cur === drag.tileId ? null : cur));
          }, 260);

          soundEngine.playDominoClack(0, 0.32, finishIdRef.current);
          hapticsEngine.pulseDominoClack(0.24);
          window.setTimeout(() => {
            suppressClickRef.current = false;
          }, 40);
        } else if (btn) {
          btn.style.transition = '';
          btn.style.transform = '';
          btn.style.zIndex = '';
        }

        setDraggingTileId(null);
      };

      const onUp = (ev: PointerEvent) => finish(ev);
      const onCancel = (ev: PointerEvent) => finish(ev);

      dragCleanupRef.current = cleanup;
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    },
    [captureSlotRects, clearBrokenFlagsForTile, onReorderIds, syncDraggedTileTransform]
  );

  const handleTileClick = useCallback(
    (tileId: string) => {
      if (suppressClickRef.current) return;
      const now = performance.now();
      const last = lastTapRef.current;
      // Crisp double-tap / double-click flip shortcut for both mouse and touch
      if (last && last.tileId === tileId && now - last.at < 320) {
        lastTapRef.current = null;
        setSelectedTileId(tileId);
        flipTileEnds(tileId);
        return;
      }
      lastTapRef.current = { tileId, at: now };
      setSelectedTileId(tileId);
    },
    [flipTileEnds]
  );

  const themeConfig = TABLE_THEMES[tableTheme];
  const isCompact = viewportWidth < 680;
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
  const selectedOriented = selectedTile
    ? getOrientedTileEnds(selectedTile, effectiveInvertedIds)
    : null;
  const playableCount = useMemo(
    () => (isMyTurn && playableIds ? tiles.filter((t) => playableIds.has(t.id)).length : 0),
    [isMyTurn, playableIds, tiles]
  );

  // Spacing tuned so linked clusters hug close while distinct runs breathe
  const linkedInnerGapPx = isCompact ? 5 : 7;
  const clusterOuterGapPx = dims.gapPx + (isCompact ? 10 : 14);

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
      {/* Screen-reader live region for concise link / flip / move feedback */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>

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

      {/* Top Bar: Unmistakable Back to Table, Status Badge & Quick Sort / Chain Actions */}
      <header className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 border-b border-[#C89B54]/30 bg-[#120A05]/84 px-3 py-2.5 sm:px-6 sm:py-3 backdrop-blur-md shadow-[0_6px_24px_rgba(0,0,0,0.45)]">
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
              {tiles.length} {tiles.length === 1 ? 'bone' : 'bones'} · {totalPips} pips
              {analysis.chainCount > 0
                ? ` · ${analysis.chainCount} ${analysis.chainCount === 1 ? 'chain' : 'chains'}`
                : ' · Local order only'}
            </span>
          </div>
        </div>

        {/* Quiet Turn / Playable Status Indicator */}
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

        {/* Quick Sorting, Auto-Chain & Close Controls */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            data-testid="rack-view-auto-chain"
            disabled={tiles.length < 2}
            onClick={handleAutoChain}
            className="rr-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap px-3 text-xs disabled:opacity-45"
          >
            <Link2 className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
            <span>Auto-Chain</span>
          </button>

          {analysis.totalLinkedEdges > 0 && (
            <button
              type="button"
              data-testid="rack-view-break-chains"
              onClick={handleBreakChains}
              className="rr-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap px-3 text-xs"
            >
              <Unlink2 className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
              <span>Break Chains</span>
            </button>
          )}

          <button
            type="button"
            data-testid="rack-view-sort-pips"
            disabled={tiles.length < 2}
            onClick={() => {
              captureSlotRects();
              onSortByPips();
              soundEngine.playDominoClack(0, 0.32, finishId);
              hapticsEngine.pulseDominoSnap();
            }}
            className="rr-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap px-3 text-xs disabled:opacity-45"
          >
            <ArrowDownUp className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
            <span className="hidden sm:inline">Sort by Pips</span>
            <span className="sm:hidden">Sort</span>
          </button>

          <button
            type="button"
            data-testid="rack-view-group-doubles"
            disabled={tiles.length < 2}
            onClick={() => {
              captureSlotRects();
              onGroupDoubles();
              soundEngine.playDominoClack(0, 0.32, finishId);
              hapticsEngine.pulseDominoSnap();
            }}
            className="rr-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap px-3 text-xs disabled:opacity-45"
          >
            <Layers className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
            <span className="hidden sm:inline">Group Doubles</span>
            <span className="sm:hidden">Doubles</span>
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
        <div className="relative w-full max-w-6xl rounded-[22px] border border-[#C89B54]/42 bg-[#1B1008]/92 p-3 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(244,216,152,0.18)] backdrop-blur-md">
          {/* Brass Corner Brackets */}
          <span aria-hidden="true" className="pointer-events-none absolute left-2 top-2 h-4 w-4 border-l-2 border-t-2 border-[#D4AB60]/65 rounded-tl-[4px]" />
          <span aria-hidden="true" className="pointer-events-none absolute right-2 top-2 h-4 w-4 border-r-2 border-t-2 border-[#D4AB60]/65 rounded-tr-[4px]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 h-4 w-4 border-b-2 border-l-2 border-[#D4AB60]/65 rounded-bl-[4px]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-2 h-4 w-4 border-b-2 border-r-2 border-[#D4AB60]/65 rounded-br-[4px]" />

          {/* Sub-header guidance + Flip & Keyboard / Touch Move Controls */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 border-b border-[#C89B54]/18 pb-3">
            <div className="flex items-center gap-2 text-xs text-[#E4D9C5]">
              <GripHorizontal className="h-4 w-4 shrink-0 text-[#E6C580]" aria-hidden="true" />
              <span>
                Drag bones to plan chains, double-tap or press <kbd className="rounded border border-[#C89B54]/40 bg-black/40 px-1 py-0.5 font-mono text-[10px] text-[#F2D28E]">F</kbd> to flip ends. Nothing plays until you return to the table.
              </span>
            </div>

            {tiles.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  data-testid="rack-view-flip-tile"
                  disabled={!selectedTile}
                  onClick={() => selectedTile && flipTileEnds(selectedTile.id)}
                  className="rr-btn-secondary inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap px-2.5 text-xs disabled:opacity-40"
                >
                  <RotateCw className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                  <span>Flip End</span>
                </button>
                {tiles.length > 1 && (
                  <>
                    <button
                      type="button"
                      data-testid="rack-view-move-left"
                      disabled={!selectedTile || selectedIndex <= 0}
                      onClick={() => selectedTile && nudgeSelected(selectedTile.id, -1)}
                      className="rr-btn-secondary inline-flex min-h-[34px] items-center gap-1 whitespace-nowrap px-2.5 text-xs disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                      <span>Left</span>
                    </button>
                    <button
                      type="button"
                      data-testid="rack-view-move-right"
                      disabled={!selectedTile || selectedIndex === -1 || selectedIndex >= tiles.length - 1}
                      onClick={() => selectedTile && nudgeSelected(selectedTile.id, 1)}
                      className="rr-btn-secondary inline-flex min-h-[34px] items-center gap-1 whitespace-nowrap px-2.5 text-xs disabled:opacity-40"
                    >
                      <span>Right</span>
                      <ChevronRight className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                    </button>
                  </>
                )}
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
              {rows.map((rowTiles, rowIdx) => {
                const clusters = groupRowIntoChainClusters(
                  rowTiles,
                  effectiveInvertedIds,
                  openEnds,
                  effectiveBrokenPairs
                );

                return (
                  <div
                    key={`rack-row-${rowIdx}`}
                    className="relative rounded-xl border border-[#C89B54]/25 bg-[#120A05]/92 px-3 pt-7 pb-5 sm:px-5 sm:pt-8 sm:pb-6 shadow-[inset_0_6px_18px_rgba(0,0,0,0.78)]"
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
                      style={{
                        columnGap: `${clusterOuterGapPx}px`,
                        rowGap: '34px',
                      }}
                    >
                      {clusters.map((cluster) => {
                        const isChain = !cluster.isSingle;
                        const matchesOpen = isChain && cluster.matchesOpenEnd !== null;

                        return (
                          <div
                            key={`cluster-${cluster.id}`}
                            data-testid={isChain ? 'rack-chain-cluster' : undefined}
                            className={`relative flex items-end ${
                              isChain
                                ? matchesOpen
                                  ? 'rounded-xl border border-[#E6C580]/55 bg-[#C89B54]/[0.08] px-1.5 pb-1 pt-1.5 shadow-[0_0_22px_rgba(216,174,98,0.16)]'
                                  : 'rounded-xl border border-[#C89B54]/28 bg-[#C89B54]/[0.035] px-1.5 pb-1 pt-1.5'
                                : ''
                            }`}
                            style={{
                              columnGap: `${linkedInnerGapPx}px`,
                            }}
                          >
                            {/* Quiet subtle label above each planned chain */}
                            {isChain && (
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -top-5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap"
                              >
                                <span
                                  className={`rounded-full border px-2 py-[1px] font-mono text-[9.5px] uppercase tracking-[0.08em] ${
                                    matchesOpen
                                      ? 'border-[#E6C580]/70 bg-[#2C1E0B]/95 text-[#F8DF9F] shadow-[0_2px_8px_rgba(200,155,84,0.28)]'
                                      : 'border-[#C89B54]/30 bg-[#140C06]/92 text-[#CBBF9E]'
                                  }`}
                                >
                                  {matchesOpen
                                    ? `Matches your train · ${cluster.matchesOpenEnd}`
                                    : `Chain of ${cluster.length} · open ${cluster.endPip}`}
                                </span>
                              </div>
                            )}

                            {cluster.tiles.map((oriented, cIdx) => {
                              const { tile, top, bottom, inverted } = oriented;
                              const isPlayable = Boolean(isMyTurn && playableIds?.has(tile.id));
                              const isSelected = selectedTileId === tile.id;
                              const isDragging = draggingTileId === tile.id;
                              const isSettling = settlingTileId === tile.id;
                              const displayTile = inverted ? { ...tile, a: top, b: bottom } : tile;
                              const linkInfo = analysis.tileLinks[tile.id];
                              const ariaLabel = formatRackTileAriaLabel({
                                oriented,
                                linkInfo,
                                isPlayable,
                                isSelected,
                                isGrabbed: isDragging || (gamepadGrabbed && isSelected),
                                matchesOpenEnd:
                                  cluster.tileIds[0] === tile.id ? cluster.matchesOpenEnd : null,
                              });
                              const hasNextLink =
                                cIdx < cluster.tiles.length - 1 &&
                                Boolean(
                                  analysis.linkedPairs[
                                    getRackPairKey(tile.id, cluster.tiles[cIdx + 1].tile.id)
                                  ]
                                );

                              return (
                                <React.Fragment key={tile.id}>
                                  <div
                                    ref={(el) => {
                                      if (el) {
                                        slotRefs.current.set(tile.id, el);
                                      } else {
                                        slotRefs.current.delete(tile.id);
                                      }
                                    }}
                                    className={`relative ${isDragging ? 'z-40' : 'z-10'}`}
                                  >
                                    {/* Subtle recessed slot footprint left behind when lifted */}
                                    {isDragging && (
                                      <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-1 rounded-[8px] border border-dashed border-[#D4AB60]/45 bg-[#080402]/70 shadow-[inset_0_3px_10px_rgba(0,0,0,0.88)]"
                                      />
                                    )}

                                    <button
                                      ref={(el) => {
                                        if (el) {
                                          buttonRefs.current.set(tile.id, el);
                                        } else {
                                          buttonRefs.current.delete(tile.id);
                                        }
                                      }}
                                      type="button"
                                      data-rack-view-tile={tile.id}
                                      aria-pressed={isSelected}
                                      aria-label={ariaLabel}
                                      onPointerDown={(e) => handleTilePointerDown(e, tile.id)}
                                      onClick={() => handleTileClick(tile.id)}
                                      className={`group relative flex flex-col items-center rounded-xl p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4D898] select-none touch-none ${
                                        isDragging
                                          ? 'cursor-grabbing'
                                          : reducedMotion
                                            ? isSelected
                                              ? 'ring-2 ring-[#F4D898] bg-[#C89B54]/14 cursor-grab'
                                              : isPlayable
                                                ? 'ring-1 ring-[#D4AB60]/75 cursor-grab'
                                                : 'cursor-grab'
                                            : isSelected
                                              ? '-translate-y-1.5 ring-2 ring-[#F4D898] bg-[#C89B54]/14 shadow-[0_10px_22px_rgba(200,155,84,0.28)] cursor-grab transition-transform duration-150'
                                              : isPlayable
                                                ? 'ring-1 ring-[#D4AB60]/75 shadow-[0_0_16px_rgba(212,171,96,0.22)] hover:-translate-y-1 cursor-grab transition-transform duration-150'
                                                : 'hover:-translate-y-0.5 cursor-grab transition-transform duration-150'
                                      } ${isSettling ? 'brightness-[1.03]' : ''}`}
                                    >
                                      {isPlayable && !isDragging && (
                                        <span
                                          aria-hidden="true"
                                          className="pointer-events-none absolute -top-2 left-1/2 z-10 -translate-x-1/2 rounded-full bg-[#D4AB60] px-1.5 py-[1px] font-mono text-[8.5px] font-semibold uppercase tracking-[0.08em] text-[#1A1107] shadow-sm"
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
                                        lifted={isDragging}
                                        snappedGlow={isPlayable && !isDragging}
                                      />
                                    </button>
                                  </div>

                                  {/* Delicate antique-brass linking hairline & joining clasp */}
                                  {hasNextLink && (
                                    <div
                                      aria-hidden="true"
                                      data-testid="rack-chain-clasp"
                                      className="pointer-events-none relative flex items-center justify-center self-center -mx-[3px] z-20"
                                      style={{ width: `${linkedInnerGapPx + 4}px`, height: '14px' }}
                                    >
                                      <span className="h-[1.5px] w-full bg-gradient-to-r from-[#A57A36]/75 via-[#F2D38D] to-[#A57A36]/75 shadow-[0_0_6px_rgba(230,197,128,0.5)]" />
                                      <span className="absolute h-[7px] w-[7px] rotate-45 rounded-[1.5px] border border-[#6E4E1B] bg-gradient-to-br from-[#F7DFA4] via-[#CFA04A] to-[#8C6322] shadow-[0_1px_4px_rgba(0,0,0,0.75)]" />
                                    </div>
                                  )}
                                </React.Fragment>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Footer Legend */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#BFB6A6]">
            <span>
              {selectedTile && selectedOriented
                ? `Selected: ${selectedOriented.top}|${selectedOriented.bottom} (${getTilePipSum(selectedTile)} pips) · ← / → move · F flip end`
                : 'Select any tile to inspect, flip its ends, or drag it into a chain.'}
            </span>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#C89B54]">
              Planned chains stay on your table rack
            </span>
          </div>
        </div>
      </main>
    </div>,
    document.body
  );
};
