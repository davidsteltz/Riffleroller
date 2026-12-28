import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownUp, Layers, Maximize2, Play, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { DominoTileVisual, getTileMicroRotation } from './DominoVisual';
import { formatDominoAriaLabel } from '../engine/brailleAccessibility';
import {
  getTilePipSum,
  isDoubleTile,
  type DominoFinishId,
  type DominoSetId,
  type DominoTileSpec,
} from '../engine/dominoEngine';
import {
  CLASSIC_SEAT_META,
  applyClassicDrawTile,
  applyClassicPassTurn,
  applyClassicPlayTile,
  createClassicDominoMatch,
  decideClassicBotMove,
  getArmOpenPip,
  getClassicHandPipSum,
  getClassicModeLabel,
  getClassicOpenEndSum,
  getLegalClassicMoves,
  isSpinnerUnlocked,
  startNextClassicRound,
  type ClassicArmId,
  type ClassicDominoMode,
  type ClassicDominoState,
  type ClassicPlacement,
} from '../engine/classicDominoEngine';
import {
  loadClassicDominoSession,
  saveClassicDominoSession,
} from '../engine/sessionStorage';
import { soundEngine } from '../engine/soundEngine';
import { hapticsEngine } from '../engine/hapticsEngine';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { ChampionFireworksBanner } from './ChampionFireworksBanner';
import { DominoRackView } from './DominoRackView';
import {
  formatRackTurnStatus,
  groupRackTilesWithDoublesFirst,
} from '../engine/dominoRackModel';
import type { TableThemeId } from '../engine/tableThemes';

interface ClassicDominoBoardProps {
  isActive: boolean;
  mode: ClassicDominoMode;
  setId: DominoSetId;
  finishId: DominoFinishId;
  tableTheme?: TableThemeId;
  onSwitchToSandbox: () => void;
  onLogEvent?: (category: 'Dominoes', summary: string, detail: string) => void;
  registerGamepadActions?: (actions: {
    primary: () => void;
    secondary: () => void;
    tertiary: () => void;
    reset: () => void;
    dpadLeft?: () => void;
    dpadRight?: () => void;
  }) => void;
}

const LANE_TILE_W_SM = 28;
const LANE_TILE_H_SM = 56;
const LANE_TILE_W_LG = 34;
const LANE_TILE_H_LG = 68;
const RACK_TILE_W_SM = 42;
const RACK_TILE_H_SM = 84;
const RACK_TILE_W_LG = 52;
const RACK_TILE_H_LG = 104;

function sortByPips(hand: readonly DominoTileSpec[]): DominoTileSpec[] {
  return [...hand].sort((x, y) => {
    const diff = getTilePipSum(y) - getTilePipSum(x);
    return diff !== 0 ? diff : y.a - x.a;
  });
}

function getPlacementDisplay(p: ClassicPlacement, arm: ClassicArmId): { a: number; b: number } {
  if (isDoubleTile(p.tile)) return { a: p.tile.a, b: p.tile.b };
  // Left/top face outward toward start; right/bottom face outward toward end
  if (arm === 'left' || arm === 'top') {
    return { a: p.openPip, b: p.innerPip };
  }
  return { a: p.innerPip, b: p.openPip };
}

export const ClassicDominoBoard: React.FC<ClassicDominoBoardProps> = ({
  isActive,
  mode,
  setId,
  finishId,
  tableTheme = 'emerald',
  onSwitchToSandbox,
  onLogEvent,
  registerGamepadActions,
}) => {
  const initialRef = useRef<{ mode: ClassicDominoMode; saved: ReturnType<typeof loadClassicDominoSession> } | null>(null);
  if (!initialRef.current || initialRef.current.mode !== mode) {
    initialRef.current = { mode, saved: loadClassicDominoSession(mode) };
  }

  const [state, setState] = useState<ClassicDominoState>(
    () => initialRef.current?.saved?.state ?? createClassicDominoMatch(mode, setId)
  );
  const [customHandOrder, setCustomHandOrder] = useState<string[]>(
    () => initialRef.current?.saved?.customHandOrder ?? []
  );
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [rackViewOpen, setRackViewOpen] = useState<boolean>(false);
  const [rackInvertedIds, setRackInvertedIds] = useState<Record<string, boolean>>({});
  const [rackBrokenPairKeys, setRackBrokenPairKeys] = useState<Record<string, boolean>>({});
  const [draggingTileId, setDraggingTileId] = useState<string | null>(null);
  const [dragHoverArm, setDragHoverArm] = useState<ClassicArmId | null>(null);
  const [dragGhostPos, setDragGhostPos] = useState<{ x: number; y: number; tile: DominoTileSpec } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [isCompactDesktopHeight, setIsCompactDesktopHeight] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.innerWidth >= 1024 && window.innerHeight <= 960
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sync = () => {
      const desktop = window.innerWidth >= 1024;
      setIsDesktopViewport(desktop);
      setIsCompactDesktopHeight(desktop && window.innerHeight <= 960);
    };
    sync();
    window.addEventListener('resize', sync, { passive: true });
    return () => window.removeEventListener('resize', sync);
  }, []);

  const laneTileW = isDesktopViewport
    ? isCompactDesktopHeight
      ? 26
      : LANE_TILE_W_LG
    : LANE_TILE_W_SM;
  const laneTileH = isDesktopViewport
    ? isCompactDesktopHeight
      ? 52
      : LANE_TILE_H_LG
    : LANE_TILE_H_SM;
  const rackTileW = isDesktopViewport
    ? isCompactDesktopHeight
      ? 38
      : RACK_TILE_W_LG
    : RACK_TILE_W_SM;
  const rackTileH = isDesktopViewport
    ? isCompactDesktopHeight
      ? 76
      : RACK_TILE_H_LG
    : RACK_TILE_H_SM;
  const [targetArmIdx, setTargetArmIdx] = useState(0);
  const [championBannerOpen, setChampionBannerOpen] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const [lastPlacedInfo, setLastPlacedInfo] = useState<{
    arm: ClassicArmId;
    landedId: string;
    neighborId: string | null;
  } | null>(null);
  const prevArmCountsRef = useRef<Record<ClassicArmId, number>>({
    left: state.arms.left.length,
    right: state.arms.right.length,
    top: state.arms.top.length,
    bottom: state.arms.bottom.length,
  });

  useEffect(() => {
    const prevCounts = prevArmCountsRef.current;
    const arms: ClassicArmId[] = ['left', 'right', 'top', 'bottom'];
    let detected: { arm: ClassicArmId; landedId: string; neighborId: string | null } | null = null;
    for (const arm of arms) {
      const list = state.arms[arm];
      if (list.length > prevCounts[arm] && list.length > 0) {
        const landedId = list[list.length - 1].tile.id;
        const neighborId = list.length >= 2 ? list[list.length - 2].tile.id : null;
        detected = { arm, landedId, neighborId };
      }
      prevCounts[arm] = list.length;
    }
    if (!reducedMotion && detected) {
      setLastPlacedInfo(detected);
      const t = window.setTimeout(() => setLastPlacedInfo(null), 260);
      return () => window.clearTimeout(t);
    }
  }, [state.arms, reducedMotion]);

  const botTimerRef = useRef<number | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const suppressClickRef = useRef(false);
  const prevModeRef = useRef<ClassicDominoMode>(mode);
  const prevSetIdRef = useRef<DominoSetId>(setId);
  const lastCelebratedMatchKeyRef = useRef<string | null>(
    (() => {
      const s = initialRef.current?.saved?.state;
      if (s && s.phase === 'match_complete') {
        return `${s.mode}-r${s.roundNumber}-${s.scores.south}-${s.scores.north}`;
      }
      return null;
    })()
  );

  // Switch cleanly between Draw, Block, and All Fives while preserving each mode's saved game
  useEffect(() => {
    if (prevModeRef.current !== mode) {
      prevModeRef.current = mode;
      const saved = loadClassicDominoSession(mode);
      const nextState = saved?.state ?? createClassicDominoMatch(mode, setId);
      lastCelebratedMatchKeyRef.current =
        nextState.phase === 'match_complete'
          ? `${nextState.mode}-r${nextState.roundNumber}-${nextState.scores.south}-${nextState.scores.north}`
          : null;
      setChampionBannerOpen(false);
      setState(nextState);
      setCustomHandOrder(saved?.customHandOrder ?? []);
      setSelectedTileId(null);
      setActionError(null);
    }
  }, [mode, setId]);

  // Reset only when the user explicitly changes set size
  useEffect(() => {
    if (prevSetIdRef.current !== setId) {
      prevSetIdRef.current = setId;
      setState(createClassicDominoMatch(mode, setId));
      setCustomHandOrder([]);
      setSelectedTileId(null);
      setActionError(null);
    }
  }, [setId, mode]);

  // Persist current mode state & custom rack order
  useEffect(() => {
    saveClassicDominoSession({ state, customHandOrder });
  }, [state, customHandOrder]);

  // Trigger dramatic Grand Champion fireworks banner when target match score is reached
  useEffect(() => {
    if (state.phase !== 'match_complete') {
      setChampionBannerOpen(false);
      return;
    }
    const key = `${state.mode}-r${state.roundNumber}-${state.scores.south}-${state.scores.north}`;
    if (lastCelebratedMatchKeyRef.current === key) return;
    lastCelebratedMatchKeyRef.current = key;
    if (!isActive) return;

    soundEngine.playChampionFireworks();
    hapticsEngine.pulseDominoClack();
    setChampionBannerOpen(true);
  }, [isActive, state.mode, state.phase, state.roundNumber, state.scores.north, state.scores.south]);

  useEffect(() => {
    return () => {
      if (botTimerRef.current !== null) window.clearTimeout(botTimerRef.current);
      dragCleanupRef.current?.();
    };
  }, []);

  const myHand = useMemo(() => {
    const raw = state.hands.south;
    if (customHandOrder.length === 0) return sortByPips(raw);
    const byId = new Map(raw.map((t) => [t.id, t]));
    const ordered: DominoTileSpec[] = [];
    const seen = new Set<string>();
    for (const id of customHandOrder) {
      const tile = byId.get(id);
      if (tile && !seen.has(id)) {
        ordered.push(tile);
        seen.add(id);
      }
    }
    const extras = raw.filter((t) => !seen.has(t.id));
    if (extras.length > 0) ordered.push(...sortByPips(extras));
    return ordered;
  }, [state.hands.south, customHandOrder]);

  const isMyTurn = state.phase === 'playing' && state.turnSeat === 'south';
  const legalMoves = useMemo(
    () => (isMyTurn ? getLegalClassicMoves(state, 'south') : []),
    [isMyTurn, state]
  );
  const legalTileIds = useMemo(() => new Set(legalMoves.map((m) => m.tileId)), [legalMoves]);

  const activeTileId = draggingTileId ?? selectedTileId;
  const validMovesByArm = useMemo(() => {
    const map = new Map<ClassicArmId, number>();
    if (!activeTileId) return map;
    for (const move of legalMoves) {
      if (move.tileId === activeTileId) {
        map.set(move.arm, move.resultingFivesScore);
      }
    }
    return map;
  }, [activeTileId, legalMoves]);

  useEffect(() => {
    if (selectedTileId && (!myHand.some((t) => t.id === selectedTileId) || !isMyTurn)) {
      setSelectedTileId(null);
    }
  }, [myHand, selectedTileId, isMyTurn]);

  // Bot pacing
  useEffect(() => {
    if (!isActive || state.phase !== 'playing' || state.turnSeat !== 'north') return;
    botTimerRef.current = window.setTimeout(() => {
      setState((prev) => {
        if (prev.phase !== 'playing' || prev.turnSeat !== 'north') return prev;
        try {
          const act = decideClassicBotMove(prev, 'north');
          if (act.kind === 'play') {
            soundEngine.playDominoClack(0, 0.56, finishId);
            return applyClassicPlayTile(prev, 'north', act.tileId, act.arm);
          }
          if (act.kind === 'draw') {
            soundEngine.playDominoClack(0, 0.3, finishId);
            return applyClassicDrawTile(prev, 'north');
          }
          return applyClassicPassTurn(prev, 'north');
        } catch {
          return prev;
        }
      });
    }, 760);

    return () => {
      if (botTimerRef.current !== null) {
        window.clearTimeout(botTimerRef.current);
        botTimerRef.current = null;
      }
    };
  }, [isActive, state, finishId]);

  const handlePlayOnArm = useCallback(
    (tileId: string, arm: ClassicArmId) => {
      if (!isMyTurn) return;
      setActionError(null);
      try {
        const next = applyClassicPlayTile(state, 'south', tileId, arm);
        setState(next);
        soundEngine.playDominoClack(0, 0.78, finishId);
        hapticsEngine.pulseDominoClack();
        setSelectedTileId(null);
        setDraggingTileId(null);
        setDragHoverArm(null);
        if (next.lastPointsScored?.seat === 'south') {
          onLogEvent?.(
            'Dominoes',
            `${getClassicModeLabel(mode)} +${next.lastPointsScored.points}`,
            next.lastPointsScored.label
          );
        }
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Unable to play tile.');
      }
    },
    [isMyTurn, state, finishId, mode, onLogEvent]
  );

  const handleDraw = useCallback(() => {
    if (!isMyTurn || state.mode === 'block' || state.boneyard.length === 0) return;
    setActionError(null);
    try {
      setState((prev) => applyClassicDrawTile(prev, 'south'));
      soundEngine.playDominoClack(0, 0.4, finishId);
      hapticsEngine.pulseDominoSnap();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to draw tile.');
    }
  }, [isMyTurn, state.mode, state.boneyard.length, finishId]);

  const handlePass = useCallback(() => {
    if (!isMyTurn) return;
    setActionError(null);
    try {
      setState((prev) => applyClassicPassTurn(prev, 'south'));
      setSelectedTileId(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Cannot pass right now.');
    }
  }, [isMyTurn]);

  const handleAdvanceRound = useCallback(() => {
    soundEngine.playDominoWash(finishId);
    setActionError(null);
    setSelectedTileId(null);
    setCustomHandOrder([]);
    setState((prev) => {
      const next =
        prev.phase === 'match_complete'
          ? createClassicDominoMatch(prev.mode, prev.setId)
          : startNextClassicRound(prev);
      onLogEvent?.(
        'Dominoes',
        prev.phase === 'match_complete'
          ? `New ${getClassicModeLabel(prev.mode)}`
          : `${getClassicModeLabel(prev.mode)} Round ${next.roundNumber}`,
        `Score ${next.scores.south}–${next.scores.north}`
      );
      return next;
    });
  }, [finishId, onLogEvent]);

  const handleNewMatch = useCallback(() => {
    soundEngine.playDominoWash(finishId);
    setState(createClassicDominoMatch(mode, setId));
    setCustomHandOrder([]);
    setSelectedTileId(null);
    setActionError(null);
  }, [finishId, mode, setId]);

  const myHandRef = useRef(myHand);
  myHandRef.current = myHand;
  const legalMovesRef = useRef(legalMoves);
  legalMovesRef.current = legalMoves;
  const handlePlayOnArmRef = useRef(handlePlayOnArm);
  handlePlayOnArmRef.current = handlePlayOnArm;
  const finishIdRef = useRef(finishId);
  finishIdRef.current = finishId;

  const moveTileInRack = useCallback((fromId: string, toId: string) => {
    if (fromId === toId) return;
    const ids = myHandRef.current.map((t) => t.id);
    const fromIdx = ids.indexOf(fromId);
    const toIdx = ids.indexOf(toId);
    if (fromIdx === -1 || toIdx === -1) return;
    const next = [...ids];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setCustomHandOrder(next);
    soundEngine.playDominoClack(0, 0.24, finishIdRef.current);
    hapticsEngine.pulseDominoSnap();
  }, []);

  const handleRackPointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>, tile: DominoTileSpec, playable: boolean) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragCleanupRef.current?.();

      const drag = {
        tileId: tile.id,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        lastSwapAt: 0,
        playable,
      };

      const findHoveredArm = (clientX: number, clientY: number): ClassicArmId | null => {
        const el = document.elementFromPoint(clientX, clientY);
        const armEl = el?.closest('[data-classic-arm]') as HTMLElement | null;
        if (!armEl) return null;
        const arm = armEl.dataset.classicArm as ClassicArmId | undefined;
        if (!arm) return null;
        const ok = legalMovesRef.current.some((m) => m.tileId === drag.tileId && m.arm === arm);
        return ok ? arm : null;
      };

      const findHoveredTileId = (clientX: number, clientY: number): string | null => {
        const el = document.elementFromPoint(clientX, clientY);
        const slotEl = el?.closest('[data-classic-rack-tile]') as HTMLElement | null;
        return slotEl?.dataset.classicRackTile ?? null;
      };

      const onMove = (ev: PointerEvent) => {
        if (ev.pointerId !== drag.pointerId) return;
        if (!drag.moved) {
          if (Math.hypot(ev.clientX - drag.startX, ev.clientY - drag.startY) < 6) return;
          drag.moved = true;
          suppressClickRef.current = true;
          setDraggingTileId(drag.tileId);
          hapticsEngine.pulseDominoSnap();
        }
        setDragGhostPos({ x: ev.clientX, y: ev.clientY, tile });

        const hoveredArm = drag.playable ? findHoveredArm(ev.clientX, ev.clientY) : null;
        setDragHoverArm(hoveredArm);

        if (!hoveredArm) {
          const hoveredTile = findHoveredTileId(ev.clientX, ev.clientY);
          const now = performance.now();
          if (hoveredTile && hoveredTile !== drag.tileId && now - drag.lastSwapAt > 55) {
            drag.lastSwapAt = now;
            moveTileInRack(drag.tileId, hoveredTile);
          }
        }
      };

      const finish = (ev: PointerEvent, cancelled: boolean) => {
        if (ev.pointerId !== drag.pointerId) return;
        cleanup();
        setDraggingTileId(null);
        setDragHoverArm(null);
        setDragGhostPos(null);
        if (!cancelled && drag.moved && drag.playable) {
          const arm = findHoveredArm(ev.clientX, ev.clientY);
          if (arm) handlePlayOnArmRef.current(drag.tileId, arm);
        }
        if (drag.moved) {
          window.setTimeout(() => {
            suppressClickRef.current = false;
          }, 0);
        }
      };

      const cleanup = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onCancel);
        dragCleanupRef.current = null;
      };
      const onUp = (ev: PointerEvent) => finish(ev, false);
      const onCancel = (ev: PointerEvent) => finish(ev, true);

      dragCleanupRef.current = cleanup;
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    },
    [moveTileInRack]
  );

  const canDrawNow = isMyTurn && state.mode !== 'block' && state.boneyard.length > 0 && legalMoves.length === 0;
  const canPassNow = isMyTurn && legalMoves.length === 0 && (state.mode === 'block' || state.boneyard.length === 0);
  const openEndSum = getClassicOpenEndSum(state);
  const spinnerOpen = isSpinnerUnlocked(state);
  const myPipSum = getClassicHandPipSum(myHand);

  // Gamepad controls
  useEffect(() => {
    if (!isActive || rackViewOpen || !registerGamepadActions) return;
    registerGamepadActions({
      primary: () => {
        if (state.phase !== 'playing') {
          handleAdvanceRound();
          return;
        }
        if (!isMyTurn) return;
        if (selectedTileId && validMovesByArm.size > 0) {
          const arms = Array.from(validMovesByArm.keys());
          const arm = arms[targetArmIdx % arms.length];
          handlePlayOnArm(selectedTileId, arm);
        } else if (legalMoves.length > 0) {
          setSelectedTileId(legalMoves[0].tileId);
        } else if (canDrawNow) {
          handleDraw();
        } else if (canPassNow) {
          handlePass();
        }
      },
      secondary: () => {
        if (canDrawNow) handleDraw();
        else if (canPassNow) handlePass();
      },
      tertiary: () => {
        if (validMovesByArm.size > 1) {
          setTargetArmIdx((i) => i + 1);
        }
      },
      reset: () => setCustomHandOrder([]),
      dpadLeft: () => {
        const playable = myHand.filter((t) => legalTileIds.has(t.id));
        if (playable.length === 0) return;
        const cur = selectedTileId ? playable.findIndex((t) => t.id === selectedTileId) : 0;
        setSelectedTileId(playable[(cur - 1 + playable.length) % playable.length].id);
        setTargetArmIdx(0);
      },
      dpadRight: () => {
        const playable = myHand.filter((t) => legalTileIds.has(t.id));
        if (playable.length === 0) return;
        const cur = selectedTileId ? playable.findIndex((t) => t.id === selectedTileId) : -1;
        setSelectedTileId(playable[(cur + 1) % playable.length].id);
        setTargetArmIdx(0);
      },
    });
  }, [
    canDrawNow,
    canPassNow,
    handleAdvanceRound,
    handleDraw,
    handleNewMatch,
    handlePass,
    handlePlayOnArm,
    isActive,
    isMyTurn,
    legalMoves,
    legalTileIds,
    myHand,
    rackViewOpen,
    registerGamepadActions,
    selectedTileId,
    state.phase,
    targetArmIdx,
    validMovesByArm,
  ]);

  const renderArmZone = (arm: ClassicArmId, label: string, vertical = false) => {
    const placements = state.arms[arm];
    const openPip = getArmOpenPip(state, arm);
    const isTarget = validMovesByArm.has(arm);
    const isHovered = isTarget && dragHoverArm === arm;
    const scorePreview = validMovesByArm.get(arm) ?? 0;

    return (
      <div
        data-classic-arm={arm}
        className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 transition-all ${
          isHovered
            ? 'border-[#F4D898] bg-[#C89B54]/26 ring-2 ring-[#F4D898]/85 shadow-[0_0_24px_rgba(244,216,152,0.28)]'
            : isTarget
              ? 'border-[#F2C974] bg-[#C89B54]/14 shadow-[0_0_16px_rgba(242,201,116,0.16)]'
              : 'border-[#FAF7F0]/10 bg-black/26'
        } ${vertical ? 'min-w-[116px]' : 'min-w-[160px] flex-1'}`}
      >
        <div className="flex w-full items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.12em]">
          <span className="text-[#D8BE87]">{label}</span>
          <span className="text-[#C9C0B0] tabular-nums">
            {openPip !== null ? `End: ${openPip}` : 'Empty'}
          </span>
        </div>

        <div
          className={`flex items-center justify-center gap-1 ${
            vertical ? 'flex-col max-h-[150px] overflow-y-auto' : 'flex-row overflow-x-auto max-w-full'
          } scrollbar-none py-0.5`}
        >
          {placements.length === 0 ? (
            <span className="px-2 py-2 text-[11px] italic text-[#9A9080]">
              {state.centerTile ? `Matches ${openPip}` : 'Play first bone'}
            </span>
          ) : (
            (arm === 'left' || arm === 'top' ? [...placements].reverse() : placements).map((p, idx) => {
              const display = getPlacementDisplay(p, arm);
              const dbl = isDoubleTile(p.tile);
              const rotateHorizontal = vertical ? dbl : !dbl;
              const baseDeg = rotateHorizontal ? -90 : 0;
              const microDeg = getTileMicroRotation(p.tile.id);
              const isLanded = !reducedMotion && lastPlacedInfo?.arm === arm && lastPlacedInfo.landedId === p.tile.id;
              const isSympathy = !reducedMotion && lastPlacedInfo?.arm === arm && lastPlacedInfo.neighborId === p.tile.id;
              return (
                <div
                  key={`${p.tile.id}-${idx}`}
                  className={`relative flex shrink-0 items-center justify-center ${
                    isLanded ? 'domino-drop-settle' : isSympathy ? 'domino-sympathy-jostle' : ''
                  }`}
                  style={{
                    width: rotateHorizontal ? laneTileH : laneTileW,
                    height: rotateHorizontal ? laneTileW : laneTileH,
                  }}
                >
                  {isLanded && (
                    <span
                      aria-hidden="true"
                      className="felt-compression-pulse pointer-events-none absolute left-1/2 top-1/2 h-8 w-8 rounded-full border border-black/30 bg-black/15"
                    />
                  )}
                  <div style={{ transform: `rotate(${baseDeg + microDeg}deg)` }}>
                    <DominoTileVisual
                      tile={{ id: p.tile.id, a: display.a, b: display.b }}
                      finishId={finishId}
                      widthPx={laneTileW}
                      heightPx={laneTileH}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>

        {isTarget && (
          <button
            type="button"
            onClick={() => activeTileId && handlePlayOnArm(activeTileId, arm)}
            className="rr-btn-primary mt-0.5 min-h-[28px] whitespace-nowrap px-2.5 text-[11px] font-medium"
          >
            {isHovered ? 'Drop to Play' : 'Play Here'}
            {state.mode === 'all-fives' && scorePreview > 0 ? ` (+${scorePreview})` : ''}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-2.5 sm:space-y-3">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {isMyTurn
          ? `Your turn · ${legalTileIds.size} playable`
          : `${CLASSIC_SEAT_META.north.name} turn`}
      </div>
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#FAF7F0]/12 pb-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-display text-lg font-semibold text-[#FAF7F0]">
            {getClassicModeLabel(mode)}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C89B54]">
            Round {state.roundNumber} · First to {state.targetScore}
          </span>
          {state.mode !== 'block' && (
            <span className="text-xs text-[#C9C0B0] tabular-nums">
              Boneyard: {state.boneyard.length}
            </span>
          )}
          {state.centerTile && (
            <span className="text-xs text-[#F4D898] tabular-nums">
              Open Ends: {openEndSum}
              {state.mode === 'all-fives' && openEndSum > 0 && openEndSum % 5 === 0 && (
                <span className="ml-1 font-semibold">(×5!)</span>
              )}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleNewMatch}
            className="rr-btn-secondary inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap px-3 text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
            <span>New Match</span>
          </button>
          <button
            type="button"
            onClick={onSwitchToSandbox}
            className="rr-link whitespace-nowrap text-xs"
          >
            Freeform Sandbox
          </button>
        </div>
      </div>

      {/* Scoreboard & Status Strip */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div
          className={`flex items-center justify-between rounded-lg border px-3.5 py-2 ${
            isMyTurn ? 'border-[#D4AB60] bg-[#C89B54]/14' : 'border-[#FAF7F0]/12 bg-black/32'
          }`}
        >
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#E6C580]">You</p>
            <p className="text-[11px] text-[#C9C0B0] tabular-nums">{myHand.length} left · {myPipSum} pips</p>
          </div>
          <p className="font-display text-2xl font-semibold text-[#FAF7F0] tabular-nums">
            {state.scores.south}
          </p>
        </div>

        <div className="px-2 text-center">
          <p className="text-xs text-[#EFE6D2]">{state.statusNote}</p>
          {state.lastPointsScored && (
            <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] text-[#F4D898]">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>{state.lastPointsScored.label}</span>
            </p>
          )}
        </div>

        <div
          className={`flex items-center justify-between rounded-lg border px-3.5 py-2 ${
            state.phase === 'playing' && state.turnSeat === 'north'
              ? 'border-[#D4AB60] bg-[#C89B54]/14'
              : 'border-[#FAF7F0]/12 bg-black/32'
          }`}
        >
          <p className="font-display text-2xl font-semibold text-[#FAF7F0] tabular-nums">
            {state.scores.north}
          </p>
          <div className="text-right">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C89B54]">
              {CLASSIC_SEAT_META.north.name}
            </p>
            <p className="text-[11px] text-[#C9C0B0] tabular-nums">{state.hands.north.length} left</p>
          </div>
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-md border border-[#D96B5A]/55 bg-[#461E19]/75 px-3 py-2 text-xs text-[#F8D0C8]"
        >
          {actionError}
        </div>
      )}

      {/* Round / Match Summary */}
      {(state.phase === 'round_complete' || state.phase === 'match_complete') &&
        state.lastRoundSummary && (
          <div className="rounded-xl border border-[#D4AB60]/60 bg-[#0E0E11]/[0.95] p-4 text-center shadow-xl">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#E6C580]">
              {state.phase === 'match_complete' && <Trophy className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>
                {state.phase === 'match_complete' ? 'Match Complete' : `Round ${state.roundNumber} Complete`}
              </span>
            </div>
            <h3 className="mt-1 font-display text-xl font-semibold text-[#FAF7F0]">
              {state.lastRoundSummary.reason}
            </h3>
            <div className="mt-3 flex flex-wrap justify-center gap-5 text-xs text-[#DED6C6] tabular-nums">
              <span>
                You: {state.lastRoundSummary.handPips.south} pips left (+{state.lastRoundSummary.bonusAwarded.south} bonus)
              </span>
              <span>
                {CLASSIC_SEAT_META.north.name}: {state.lastRoundSummary.handPips.north} pips left (+{state.lastRoundSummary.bonusAwarded.north} bonus)
              </span>
            </div>
            <button
              type="button"
              onClick={handleAdvanceRound}
              className="rr-btn-primary mt-4 inline-flex min-h-[38px] items-center gap-1.5 px-5 text-xs font-medium"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{state.phase === 'match_complete' ? 'Play New Match' : `Deal Round ${state.roundNumber + 1}`}</span>
            </button>
          </div>
        )}

      {/* Board Area */}
      <div className="flex max-h-[clamp(200px,calc(100dvh-510px),420px)] flex-col items-center gap-2.5 overflow-y-auto rounded-xl border border-[#FAF7F0]/12 bg-black/26 p-2.5 sm:p-3 backdrop-blur-sm scrollbar-quiet">
        {!state.centerTile ? (
          <div
            data-classic-arm="left"
            className={`flex min-h-[112px] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-4 text-center transition-all ${
              dragHoverArm
                ? 'border-[#F4D898] bg-[#C89B54]/20 text-[#FAF7F0]'
                : isMyTurn
                  ? 'border-[#D4AB60]/55 bg-[#C89B54]/8 text-[#EFE6D2]'
                  : 'border-[#FAF7F0]/14 text-[#A89E8B]'
            }`}
          >
            <p className="font-display text-lg">
              {isMyTurn ? 'Lead the First Bone' : `${CLASSIC_SEAT_META.north.name} is opening…`}
            </p>
            <p className="text-xs text-[#C9C0B0]">
              {isMyTurn
                ? 'Tap a bone in your rack or drag it right onto the felt to begin.'
                : 'Waiting for the opening tile.'}
            </p>
          </div>
        ) : (
          <div className="flex w-full flex-col items-center gap-3">
            {spinnerOpen && renderArmZone('top', 'Spinner Top', true)}

            <div className="flex w-full flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              {renderArmZone('left', 'Left End')}

              <div className="flex shrink-0 flex-col items-center justify-center gap-1 self-center rounded-xl border border-[#D4AB60]/65 bg-black/48 p-2 shadow-[0_0_20px_rgba(200,155,84,0.16)]">
                <div className={isDoubleTile(state.centerTile) ? '' : '-rotate-90'}>
                  <DominoTileVisual
                    tile={state.centerTile}
                    finishId={finishId}
                    widthPx={isDesktopViewport ? 38 : 32}
                    heightPx={isDesktopViewport ? 76 : 64}
                    snappedGlow={spinnerOpen}
                  />
                </div>
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-[#E6C580]">
                  {spinnerOpen ? 'Spinner' : 'Anchor'}
                </span>
              </div>

              {renderArmZone('right', 'Right End')}
            </div>

            {spinnerOpen && renderArmZone('bottom', 'Spinner Bottom', true)}
          </div>
        )}
      </div>

      {/* Player Rack */}
      <section className="rounded-lg border border-[#C89B54]/30 bg-black/42 p-2.5 sm:p-3 backdrop-blur-md" aria-label="Your domino rack">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="font-mono uppercase tracking-[0.14em] text-[#E6C580]">
              Your Rack ({myHand.length})
            </span>
            <button
              type="button"
              onClick={() => setCustomHandOrder([])}
              className="rr-btn-ghost inline-flex min-h-[28px] items-center gap-1 whitespace-nowrap px-2 text-[11px] text-[#DED6C6]"
            >
              <ArrowDownUp className="h-3 w-3 text-[#E6C580]" aria-hidden="true" />
              <span>Sort by Pips</span>
            </button>
            <button
              type="button"
              data-testid="classic-rack-view-toggle"
              onClick={() => setRackViewOpen(true)}
              className="rr-btn-secondary inline-flex min-h-[28px] items-center gap-1 whitespace-nowrap px-2.5 text-[11px]"
            >
              <Maximize2 className="h-3 w-3 text-[#E6C580]" aria-hidden="true" />
              <span>Rack View</span>
            </button>
            <span className="hidden text-[11px] text-[#9A9080] sm:inline">
              Drag any bone to arrange · Drag playable bones to an end
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {state.mode !== 'block' && (
              <button
                type="button"
                disabled={!canDrawNow}
                onClick={handleDraw}
                className="rr-btn-secondary inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap px-3 text-xs disabled:opacity-45"
              >
                <Layers className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                <span>Draw ({state.boneyard.length})</span>
              </button>
            )}
            <button
              type="button"
              disabled={!canPassNow}
              onClick={handlePass}
              className="rr-btn-secondary inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap px-3 text-xs disabled:opacity-45"
            >
              <span>Pass</span>
            </button>
          </div>
        </div>

        {/* Carved Walnut Slotted Rack Channel */}
        <div className="relative rounded-lg border border-[#C89B54]/22 bg-[#160D07]/75 px-3 pt-2 pb-2.5 shadow-[inset_0_4px_14px_rgba(0,0,0,0.68)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 bottom-2 h-[5px] rounded-full bg-[#070402] shadow-[inset_0_2px_3px_rgba(0,0,0,0.95),0_1px_0_rgba(214,172,102,0.24)]"
          />
          <div className="relative z-10 flex flex-wrap items-end gap-2">
            {myHand.map((tile) => {
              const playable = legalTileIds.has(tile.id);
              const selected = selectedTileId === tile.id;
              const isDragging = draggingTileId === tile.id;
              const justDrawn = state.drawnTileId === tile.id;
              return (
                <button
                  key={tile.id}
                  data-classic-rack-tile={tile.id}
                  type="button"
                  aria-disabled={!playable}
                  aria-pressed={selected}
                  aria-label={formatDominoAriaLabel({
                    a: tile.a,
                    b: tile.b,
                    playable,
                    selected,
                  })}
                  onPointerDown={(e) => handleRackPointerDown(e, tile, playable)}
                  onClick={() => {
                    if (suppressClickRef.current || !playable) return;
                    if (!state.centerTile) {
                      handlePlayOnArm(tile.id, 'left');
                      return;
                    }
                    const tileMoves = legalMoves.filter((m) => m.tileId === tile.id);
                    if (tileMoves.length === 1) {
                      handlePlayOnArm(tile.id, tileMoves[0].arm);
                      return;
                    }
                    setSelectedTileId((prev) => (prev === tile.id ? null : tile.id));
                    setTargetArmIdx(0);
                    hapticsEngine.pulseDominoSnap();
                  }}
                  style={{ touchAction: 'none' }}
                  className={`relative select-none rounded-[7px] transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4D898] ${
                    isDragging
                      ? 'opacity-35 scale-95 cursor-grabbing'
                      : selected
                        ? '-translate-y-2.5 cursor-grab active:cursor-grabbing'
                        : playable
                          ? 'hover:-translate-y-1.5 cursor-grab active:cursor-grabbing'
                          : 'opacity-75 hover:opacity-95 cursor-grab active:cursor-grabbing'
                  }`}
                >
                  <DominoTileVisual
                    tile={tile}
                    finishId={finishId}
                    widthPx={rackTileW}
                    heightPx={rackTileH}
                    selected={selected}
                    snappedGlow={playable && !selected && justDrawn}
                  />
                  {justDrawn && (
                    <span
                      aria-hidden="true"
                      className="absolute -top-2 left-1/2 -translate-x-1/2 rounded bg-[#C89B54] px-1 text-[9px] font-bold uppercase text-[#14100C]"
                    >
                      New
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {dragGhostPos && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_14px_24px_rgba(0,0,0,0.55)]"
          style={{ left: dragGhostPos.x, top: dragGhostPos.y }}
        >
          <DominoTileVisual
            tile={dragGhostPos.tile}
            finishId={finishId}
            widthPx={rackTileW}
            heightPx={rackTileH}
            selected={Boolean(dragHoverArm)}
          />
        </div>
      )}

      {(() => {
        const classicMatchWinner =
          state.scores.south > state.scores.north
            ? 'south'
            : state.scores.north > state.scores.south
              ? 'north'
              : null;
        return (
          <ChampionFireworksBanner
            visible={championBannerOpen && state.phase === 'match_complete'}
            gameTitle={getClassicModeLabel(state.mode)}
            eyebrow={`${getClassicModeLabel(state.mode)} · First to ${state.targetScore} pts`}
            headline={
              classicMatchWinner === 'south'
                ? 'You Win the Match!'
                : classicMatchWinner === 'north'
                  ? `${CLASSIC_SEAT_META.north.name} Wins the Match`
                  : 'Match Tied!'
            }
            subtitle={state.lastRoundSummary?.reason}
            isPlayerVictory={classicMatchWinner === 'south'}
            standings={[
              {
                label: 'You',
                scoreText: `${state.scores.south} pts`,
                detail: classicMatchWinner === 'south' ? 'Match Champion' : `Target ${state.targetScore}`,
                isChampion: classicMatchWinner === 'south',
                isYou: true,
              },
              {
                label: CLASSIC_SEAT_META.north.name,
                scoreText: `${state.scores.north} pts`,
                detail: classicMatchWinner === 'north' ? 'Match Champion' : `Target ${state.targetScore}`,
                isChampion: classicMatchWinner === 'north',
              },
            ]}
            canStartNewMatch
            newMatchLabel="Play New Match"
            onNewMatch={handleNewMatch}
            onDismiss={() => setChampionBannerOpen(false)}
          />
        );
      })()}

      {(() => {
        const classicOpenEnds = (
          spinnerOpen
            ? (['left', 'right', 'top', 'bottom'] as ClassicArmId[])
            : (['left', 'right'] as ClassicArmId[])
        )
          .map((arm) => getArmOpenPip(state, arm))
          .filter((pip): pip is number => pip !== null);

        return (
          <DominoRackView
            isOpen={rackViewOpen}
            onClose={() => setRackViewOpen(false)}
            tableTheme={tableTheme}
            finishId={finishId}
            tiles={myHand}
            playableIds={legalTileIds}
            invertedIds={rackInvertedIds}
            openEnds={classicOpenEnds}
            brokenPairKeys={rackBrokenPairKeys}
            isMyTurn={isMyTurn}
            titleLabel={`${getClassicModeLabel(state.mode)} · Your Rack`}
            turnStatusLabel={formatRackTurnStatus({
              isMyTurn,
              openEnds: classicOpenEnds,
              opponentName: CLASSIC_SEAT_META.north.name,
            })}
            onToggleInvert={(tileId) =>
              setRackInvertedIds((prev) => ({ ...prev, [tileId]: !prev[tileId] }))
            }
            onSetInvertedIds={setRackInvertedIds}
            onBrokenPairKeysChange={setRackBrokenPairKeys}
            onApplyAutoChain={(orderIds, nextInverted) => {
              setRackBrokenPairKeys({});
              setRackInvertedIds(nextInverted);
              setCustomHandOrder(orderIds);
            }}
            onReorderIds={(nextIds) => setCustomHandOrder(nextIds)}
            onSortByPips={() => {
              setRackBrokenPairKeys({});
              setCustomHandOrder([]);
            }}
            onGroupDoubles={() => {
              setRackBrokenPairKeys({});
              setCustomHandOrder(groupRackTilesWithDoublesFirst(myHand));
            }}
            registerGamepadActions={registerGamepadActions}
          />
        );
      })()}
    </div>
  );
};
