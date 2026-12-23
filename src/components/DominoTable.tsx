import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Crown,
  Eye,
  EyeOff,
  FlipVertical2,
  Hand,
  Layers,
  Magnet,
  PenTool,
  Play,
  RotateCcw,
  RotateCw,
  Shuffle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { TableFrame } from './TableFrame';
import { DominoTileVisual } from './DominoVisual';
import type { TableThemeId } from '../engine/tableThemes';
import {
  DOMINO_BOARD_HEIGHT,
  DOMINO_BOARD_WIDTH,
  DOMINO_FINISHES,
  DOMINO_SEATS,
  DOMINO_SETS,
  DOMINO_TILE_H,
  DOMINO_TILE_W,
  analyzeDominoBoard,
  clampBoardPosition,
  computeToppleCascade,
  createDominoTableState,
  findBestDominoSnap,
  generateDominoPattern,
  getDominoSetDefinition,
  getTilePipSum,
  isDoubleTile,
  normalizeDeg,
  scatterBoneyardTiles,
  type BoardDominoTile,
  type DominoFinishId,
  type DominoPatternId,
  type DominoScoringMode,
  type DominoSeatId,
  type DominoSetId,
  type DominoSnapCandidate,
  type DominoTableState,
  type DominoTileSpec,
} from '../engine/dominoEngine';
import { loadDominoSession, saveDominoSession } from '../engine/sessionStorage';
import { soundEngine } from '../engine/soundEngine';
import { hapticsEngine } from '../engine/hapticsEngine';

interface DominoTableProps {
  isActive: boolean;
  tableTheme: TableThemeId;
  onLogEvent: (category: 'Dominoes', summary: string, detail: string) => void;
  registerGamepadActions?: (actions: {
    primary: () => void;
    secondary: () => void;
    tertiary: () => void;
    reset: () => void;
    dpadLeft?: () => void;
    dpadRight?: () => void;
  }) => void;
}

type ToolMode = 'arrange' | 'trace';

const SCORING_MODES: readonly { id: DominoScoringMode; label: string; hint: string }[] = [
  { id: 'freeform', label: 'Freeform', hint: 'Open tabletop sandbox & cascades' },
  { id: 'draw', label: 'Draw', hint: 'Draw from boneyard when blocked' },
  { id: 'block', label: 'Block', hint: 'Locked hand; lowest pips wins' },
  { id: 'all-fives', label: 'All Fives', hint: 'Open ends divisible by 5 score' },
  { id: 'mexican-train', label: 'Mexican Train', hint: 'Personal & communal train markers' },
];

const PATTERN_OPTIONS: readonly { id: DominoPatternId; label: string }[] = [
  { id: 'spiral', label: 'Spiral Topple' },
  { id: 'wave', label: 'S-Wave Trail' },
  { id: 'rosette', label: 'Rose Mandala' },
  { id: 'herringbone', label: 'Herringbone' },
];

export const DominoTable: React.FC<DominoTableProps> = ({
  isActive,
  tableTheme,
  onLogEvent,
  registerGamepadActions,
}) => {
  const [tableState, setTableState] = useState<DominoTableState>(() => {
    const saved = loadDominoSession();
    return saved ?? createDominoTableState('double-6', 'bone');
  });

  const [toolMode, setToolMode] = useState<ToolMode>('arrange');
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [boneyardOpen, setBoneyardOpen] = useState<boolean>(false);
  const [boneyardTarget, setBoneyardTarget] = useState<'rack' | 'felt'>('rack');
  const [boneyardWashing, setBoneyardWashing] = useState<boolean>(false);
  const [pendingSetConfirm, setPendingSetConfirm] = useState<DominoSetId | null>(null);
  const [isToppling, setIsToppling] = useState<boolean>(false);
  const [snapPreview, setSnapPreview] = useState<DominoSnapCandidate | null>(null);
  const [draggingTileId, setDraggingTileId] = useState<string | null>(null);
  const [drawMenuOpen, setDrawMenuOpen] = useState<boolean>(false);

  const arenaRef = useRef<HTMLDivElement | null>(null);
  const [arenaSize, setArenaSize] = useState<{ width: number; height: number }>({
    width: DOMINO_BOARD_WIDTH,
    height: DOMINO_BOARD_HEIGHT,
  });

  const toppleTimeoutsRef = useRef<number[]>([]);
  const washTimeoutRef = useRef<number | null>(null);
  const lastScrapeTimeRef = useRef<number>(0);

  const dragStateRef = useRef<{
    tileId: string;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    lastClientX: number;
    lastClientY: number;
    startTileX: number;
    startTileY: number;
    moved: boolean;
    altBypass: boolean;
  } | null>(null);

  const traceStateRef = useRef<{
    pointerId: number;
    lastX: number;
    lastY: number;
  } | null>(null);

  const stateRef = useRef(tableState);
  stateRef.current = tableState;
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;

  // Persist domino session safely
  useEffect(() => {
    saveDominoSession(tableState);
  }, [tableState]);

  // Cleanup active timers on unmount
  const clearToppleTimers = useCallback(() => {
    toppleTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
    toppleTimeoutsRef.current = [];
    setIsToppling(false);
  }, []);

  useEffect(() => {
    return () => {
      clearToppleTimers();
      if (washTimeoutRef.current !== null) {
        window.clearTimeout(washTimeoutRef.current);
      }
    };
  }, [clearToppleTimers]);

  // Responsive board scale via ResizeObserver (re-measures whenever Dominoes becomes active on mobile/desktop)
  useEffect(() => {
    const el = arenaRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setArenaSize({ width: rect.width, height: rect.height });
      }
    };
    updateSize();
    const rafId = window.requestAnimationFrame(updateSize);
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateSize);
      observer.observe(el);
      return () => {
        window.cancelAnimationFrame(rafId);
        observer.disconnect();
      };
    }
    window.addEventListener('resize', updateSize, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateSize);
    };
  }, [isActive]);

  const boardGeom = useMemo(() => {
    const scale = Math.min(
      arenaSize.width / DOMINO_BOARD_WIDTH,
      arenaSize.height / DOMINO_BOARD_HEIGHT
    );
    const safeScale = Number.isFinite(scale) && scale > 0.1 ? scale : 0.6;
    const offsetX = (arenaSize.width - DOMINO_BOARD_WIDTH * safeScale) / 2;
    const offsetY = (arenaSize.height - DOMINO_BOARD_HEIGHT * safeScale) / 2;
    return { scale: safeScale, offsetX, offsetY };
  }, [arenaSize.height, arenaSize.width]);

  const toLogicalCoords = useCallback(
    (clientX: number, clientY: number): { x: number; y: number } => {
      const el = arenaRef.current;
      if (!el) return { x: DOMINO_BOARD_WIDTH / 2, y: DOMINO_BOARD_HEIGHT / 2 };
      const rect = el.getBoundingClientRect();
      const lx = (clientX - rect.left - boardGeom.offsetX) / boardGeom.scale;
      const ly = (clientY - rect.top - boardGeom.offsetY) / boardGeom.scale;
      return clampBoardPosition(lx, ly);
    },
    [boardGeom.offsetX, boardGeom.offsetY, boardGeom.scale]
  );

  const getPanFromX = useCallback((x: number): number => {
    return Math.max(-0.75, Math.min(0.75, ((x / DOMINO_BOARD_WIDTH) - 0.5) * 1.4));
  }, []);

  const activeSetDef = useMemo(() => getDominoSetDefinition(tableState.setId), [tableState.setId]);

  const chainAnalysis = useMemo(
    () => analyzeDominoBoard(tableState.board),
    [tableState.board]
  );

  const selectedTile = useMemo(
    () => tableState.board.find((t) => t.tile.id === selectedTileId) ?? null,
    [selectedTileId, tableState.board]
  );

  const standingCount = useMemo(
    () => tableState.board.filter((t) => t.posture === 'standing').length,
    [tableState.board]
  );

  const activeSeatMeta = useMemo(
    () => DOMINO_SEATS.find((s) => s.id === tableState.activeSeat) ?? DOMINO_SEATS[0],
    [tableState.activeSeat]
  );

  // Switch domino set cleanly (confirming if current board or racks hold tiles)
  const applySetChange = useCallback(
    (nextSetId: DominoSetId) => {
      clearToppleTimers();
      setSelectedTileId(null);
      setSnapPreview(null);
      setPendingSetConfirm(null);
      setTableState((prev) => {
        const fresh = createDominoTableState(nextSetId, prev.finishId);
        return {
          ...fresh,
          scoringMode: prev.scoringMode,
          smartSnap: prev.smartSnap,
          scores: prev.scores,
        };
      });
      const def = getDominoSetDefinition(nextSetId);
      soundEngine.playDominoWash(stateRef.current.finishId);
      onLogEvent('Dominoes', `Opened ${def.label} set`, `Shuffled ${def.tileCount} tiles into the boneyard.`);
    },
    [clearToppleTimers, onLogEvent]
  );

  const handleRequestSetChange = useCallback(
    (nextSetId: DominoSetId) => {
      if (nextSetId === tableState.setId) return;
      const totalInPlay =
        tableState.board.length +
        Object.values(tableState.racks).reduce((acc, r) => acc + r.length, 0);
      if (totalInPlay === 0) {
        applySetChange(nextSetId);
      } else {
        setPendingSetConfirm(nextSetId);
      }
    },
    [applySetChange, tableState.board.length, tableState.racks, tableState.setId]
  );

  const handleShuffleBoneyard = useCallback(() => {
    setBoneyardWashing(true);
    if (washTimeoutRef.current !== null) {
      window.clearTimeout(washTimeoutRef.current);
    }
    washTimeoutRef.current = window.setTimeout(() => {
      setBoneyardWashing(false);
    }, 520);

    setTableState((prev) => ({
      ...prev,
      boneyard: scatterBoneyardTiles(prev.boneyard.map((b) => b.tile)),
    }));
    soundEngine.playDominoWash(stateRef.current.finishId);
    hapticsEngine.pulseDominoClack(0.55);
  }, []);

  const handleDrawFromBoneyard = useCallback(
    (count: number, destination: 'rack' | 'felt' = 'rack', specificId?: string) => {
      setTableState((prev) => {
        if (prev.boneyard.length === 0) return prev;
        const pool = [...prev.boneyard];
        const drawn: DominoTileSpec[] = [];

        if (specificId) {
          const idx = pool.findIndex((b) => b.tile.id === specificId);
          if (idx >= 0) {
            drawn.push(pool.splice(idx, 1)[0].tile);
          }
        } else {
          for (let i = 0; i < count && pool.length > 0; i++) {
            const idx = Math.floor(Math.random() * pool.length);
            drawn.push(pool.splice(idx, 1)[0].tile);
          }
        }
        if (drawn.length === 0) return prev;

        if (destination === 'felt') {
          let zCursor = prev.nextZ;
          const added: BoardDominoTile[] = drawn.map((tile, idx) => {
            const col = (prev.board.length + idx) % 6;
            const row = Math.floor((prev.board.length + idx) / 6) % 3;
            const pos = clampBoardPosition(280 + col * 86, 170 + row * 110);
            return {
              tile,
              x: pos.x,
              y: pos.y,
              rotation: 0,
              faceUp: true,
              posture: 'flat',
              z: zCursor++,
            };
          });
          const last = added[added.length - 1];
          setSelectedTileId(last.tile.id);
          return {
            ...prev,
            boneyard: pool,
            board: [...prev.board, ...added],
            nextZ: zCursor,
          };
        }

        const seat = prev.activeSeat;
        return {
          ...prev,
          boneyard: pool,
          racks: {
            ...prev.racks,
            [seat]: [...prev.racks[seat], ...drawn],
          },
        };
      });

      soundEngine.playDominoClack(destination === 'rack' ? -0.2 : 0, 0.72, stateRef.current.finishId);
      hapticsEngine.pulseDominoClack(0.5);
    },
    []
  );

  // Place a tile from the active rack onto the tabletop felt
  const handlePlayFromRack = useCallback(
    (tile: DominoTileSpec) => {
      setTableState((prev) => {
        const seat = prev.activeSeat;
        const rack = prev.racks[seat];
        if (!rack.some((t) => t.id === tile.id)) return prev;

        const nextRack = rack.filter((t) => t.id !== tile.id);
        const offsetCount = prev.board.length % 7;
        const guess = clampBoardPosition(350 + offsetCount * 54, 280 + (offsetCount % 2 === 0 ? -12 : 12));
        const placed: BoardDominoTile = {
          tile,
          x: guess.x,
          y: guess.y,
          rotation: isDoubleTile(tile) ? 0 : 90,
          faceUp: true,
          posture: 'flat',
          z: prev.nextZ,
          ownerSeat: seat,
          isEngine: prev.board.length === 0 && prev.scoringMode === 'mexican-train' && isDoubleTile(tile),
        };

        // Try smart snap against open ends if already tiles on board
        if (prev.smartSnap && prev.board.length > 0) {
          const cand = findBestDominoSnap(placed, prev.board, { snapRadius: 48 });
          if (cand && cand.pipMatch) {
            placed.x = cand.x;
            placed.y = cand.y;
            placed.rotation = cand.rotation;
          }
        }

        setSelectedTileId(tile.id);
        return {
          ...prev,
          racks: {
            ...prev.racks,
            [seat]: nextRack,
          },
          board: [...prev.board, placed],
          nextZ: prev.nextZ + 1,
        };
      });

      soundEngine.playDominoClack(0, 0.85, stateRef.current.finishId);
      hapticsEngine.pulseDominoSnap();
    },
    []
  );

  // Selected tile manipulation helpers
  const mutateSelectedTile = useCallback(
    (updater: (tile: BoardDominoTile) => BoardDominoTile, playSound = true) => {
      if (!selectedTileId) return;
      let targetPan = 0;
      setTableState((prev) => ({
        ...prev,
        board: prev.board.map((t) => {
          if (t.tile.id !== selectedTileId) return t;
          targetPan = getPanFromX(t.x);
          return updater(t);
        }),
      }));
      if (playSound) {
        soundEngine.playDominoClack(targetPan, 0.52, stateRef.current.finishId);
        hapticsEngine.pulseDominoClack(0.35);
      }
    },
    [getPanFromX, selectedTileId]
  );

  const rotateSelected = useCallback(
    (deltaDeg: number) => {
      mutateSelectedTile((t) => ({
        ...t,
        rotation: normalizeDeg(t.rotation + deltaDeg),
      }));
    },
    [mutateSelectedTile]
  );

  const flipSelected = useCallback(() => {
    mutateSelectedTile((t) => ({
      ...t,
      faceUp: !t.faceUp,
    }));
  }, [mutateSelectedTile]);

  const togglePostureSelected = useCallback(() => {
    mutateSelectedTile((t) => ({
      ...t,
      posture: t.posture === 'standing' ? 'flat' : 'standing',
    }));
  }, [mutateSelectedTile]);

  const returnTileToRack = useCallback(
    (tileId: string) => {
      setTableState((prev) => {
        const target = prev.board.find((t) => t.tile.id === tileId);
        if (!target) return prev;
        const destSeat = target.ownerSeat ?? prev.activeSeat;
        return {
          ...prev,
          board: prev.board.filter((t) => t.tile.id !== tileId),
          racks: {
            ...prev.racks,
            [destSeat]: [...prev.racks[destSeat], target.tile],
          },
        };
      });
      if (selectedTileId === tileId) setSelectedTileId(null);
      soundEngine.playDominoClack(-0.2, 0.5, stateRef.current.finishId);
    },
    [selectedTileId]
  );

  const returnTileToBoneyard = useCallback(
    (tileId: string) => {
      setTableState((prev) => {
        const target = prev.board.find((t) => t.tile.id === tileId);
        if (!target) return prev;
        return {
          ...prev,
          board: prev.board.filter((t) => t.tile.id !== tileId),
          boneyard: scatterBoneyardTiles([
            ...prev.boneyard.map((b) => b.tile),
            target.tile,
          ]),
        };
      });
      if (selectedTileId === tileId) setSelectedTileId(null);
      soundEngine.playDominoClack(0.25, 0.45, stateRef.current.finishId);
    },
    [selectedTileId]
  );

  // Trigger sequential domino topple chain reaction!
  const triggerTopple = useCallback(
    (explicitStartId?: string) => {
      clearToppleTimers();
      const board = stateRef.current.board;
      const standing = board.filter((t) => t.posture === 'standing');
      if (standing.length === 0) return;

      const startId =
        explicitStartId && standing.some((t) => t.tile.id === explicitStartId)
          ? explicitStartId
          : selectedTileId && standing.some((t) => t.tile.id === selectedTileId)
            ? selectedTileId
            : standing[0].tile.id;

      const steps = computeToppleCascade(board, startId);
      if (steps.length === 0) return;

      setIsToppling(true);
      onLogEvent(
        'Dominoes',
        `Toppled ${steps.length} standing tile${steps.length === 1 ? '' : 's'}`,
        `Cascade launched from ${startId.replace('dom-', '').replace('-', '·')}.`
      );

      steps.forEach((step) => {
        const timerId = window.setTimeout(() => {
          setTableState((prev) => ({
            ...prev,
            board: prev.board.map((t) =>
              t.tile.id === step.tileId
                ? {
                    ...t,
                    posture: 'fallen',
                    x: step.x,
                    y: step.y,
                    rotation: step.rotation,
                  }
                : t
            ),
          }));
          if (isActiveRef.current) {
            soundEngine.playDominoClack(getPanFromX(step.x), 0.74, stateRef.current.finishId);
            hapticsEngine.pulseDominoTopple();
          }
        }, step.delayMs);
        toppleTimeoutsRef.current.push(timerId);
      });

      const finalDelay = steps[steps.length - 1].delayMs + 180;
      const doneTimer = window.setTimeout(() => {
        setIsToppling(false);
        toppleTimeoutsRef.current = [];
      }, finalDelay);
      toppleTimeoutsRef.current.push(doneTimer);
    },
    [clearToppleTimers, getPanFromX, onLogEvent, selectedTileId]
  );

  const handleLoadPattern = useCallback(
    (patternId: DominoPatternId) => {
      clearToppleTimers();
      setSelectedTileId(null);
      setSnapPreview(null);
      setDrawMenuOpen(false);
      setTableState((prev) => {
        const { board, boneyard } = generateDominoPattern(patternId, prev.setId);
        return {
          ...prev,
          board,
          boneyard,
          racks: { 'seat-1': [], 'seat-2': [], 'seat-3': [], 'seat-4': [] },
          nextZ: board.length + 1,
        };
      });
      const label = PATTERN_OPTIONS.find((p) => p.id === patternId)?.label ?? patternId;
      soundEngine.playDominoWash(stateRef.current.finishId);
      hapticsEngine.pulseDominoClack(0.65);
      onLogEvent('Dominoes', `Arranged ${label}`, `Constructed using the ${activeSetDef.label} set.`);
    },
    [activeSetDef.label, clearToppleTimers, onLogEvent]
  );

  const handleStandAll = useCallback(() => {
    clearToppleTimers();
    setTableState((prev) => ({
      ...prev,
      board: prev.board.map((t) => ({
        ...t,
        posture: 'standing',
      })),
    }));
    soundEngine.playDominoClack(0, 0.75, stateRef.current.finishId);
    hapticsEngine.pulseDominoSnap();
  }, [clearToppleTimers]);

  const handleClearBoard = useCallback(() => {
    clearToppleTimers();
    setSelectedTileId(null);
    setSnapPreview(null);
    setTableState((prev) => {
      const fresh = createDominoTableState(prev.setId, prev.finishId);
      return {
        ...fresh,
        scoringMode: prev.scoringMode,
        smartSnap: prev.smartSnap,
        scores: prev.scores,
      };
    });
    soundEngine.playDominoWash(stateRef.current.finishId);
    onLogEvent('Dominoes', 'Cleared domino table', `Returned all ${activeSetDef.tileCount} tiles to the boneyard.`);
  }, [activeSetDef.tileCount, clearToppleTimers, onLogEvent]);

  // Board pointer interactions (arrange drag OR standing trail trace)
  const handleTilePointerDown = (e: React.PointerEvent<HTMLDivElement>, tile: BoardDominoTile) => {
    if (toolMode === 'trace' || e.button === 2) return;
    e.stopPropagation();
    setSelectedTileId(tile.tile.id);

    const pointerTarget = e.currentTarget;
    try {
      pointerTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic capture failures
    }

    setDraggingTileId(tile.tile.id);
    dragStateRef.current = {
      tileId: tile.tile.id,
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      lastClientX: e.clientX,
      lastClientY: e.clientY,
      startTileX: tile.x,
      startTileY: tile.y,
      moved: false,
      altBypass: e.altKey,
    };

    // Bring dragged tile cleanly to front
    setTableState((prev) => ({
      ...prev,
      board: prev.board.map((t) =>
        t.tile.id === tile.tile.id ? { ...t, z: prev.nextZ } : t
      ),
      nextZ: prev.nextZ + 1,
    }));
  };

  const handleTilePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ds = dragStateRef.current;
    if (!ds || ds.pointerId !== e.pointerId) return;

    const totalScreenMove = Math.hypot(e.clientX - ds.startClientX, e.clientY - ds.startClientY);
    if (!ds.moved && totalScreenMove < 4) return;
    ds.moved = true;
    ds.altBypass = e.altKey;

    const dxLogical = (e.clientX - ds.startClientX) / boardGeom.scale;
    const dyLogical = (e.clientY - ds.startClientY) / boardGeom.scale;
    const clamped = clampBoardPosition(ds.startTileX + dxLogical, ds.startTileY + dyLogical);

    const stepPx = Math.hypot(e.clientX - ds.lastClientX, e.clientY - ds.lastClientY);
    ds.lastClientX = e.clientX;
    ds.lastClientY = e.clientY;

    const now = performance.now();
    if (now - lastScrapeTimeRef.current > 78 && stepPx > 2.5) {
      lastScrapeTimeRef.current = now;
      const speed = Math.min(1, stepPx / 24);
      soundEngine.playDominoScrape(getPanFromX(clamped.x), speed);
    }

    const currentTile = stateRef.current.board.find((t) => t.tile.id === ds.tileId);
    if (currentTile) {
      const movedCandidate: BoardDominoTile = { ...currentTile, x: clamped.x, y: clamped.y };
      const shouldSnap = stateRef.current.smartSnap && !ds.altBypass;
      const cand = shouldSnap
        ? findBestDominoSnap(movedCandidate, stateRef.current.board)
        : null;
      setSnapPreview(cand);
    }

    setTableState((prev) => ({
      ...prev,
      board: prev.board.map((t) =>
        t.tile.id === ds.tileId ? { ...t, x: clamped.x, y: clamped.y } : t
      ),
    }));
  };

  const handleTilePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const ds = dragStateRef.current;
    if (!ds || ds.pointerId !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }

    const activeSnap = snapPreview;
    const wasMoved = ds.moved;
    const draggedId = ds.tileId;
    dragStateRef.current = null;
    setDraggingTileId(null);
    setSnapPreview(null);

    if (wasMoved) {
      if (activeSnap && stateRef.current.smartSnap && !e.altKey) {
        setTableState((prev) => ({
          ...prev,
          board: prev.board.map((t) =>
            t.tile.id === draggedId
              ? {
                  ...t,
                  x: activeSnap.x,
                  y: activeSnap.y,
                  rotation: activeSnap.rotation,
                }
              : t
          ),
        }));
        soundEngine.playDominoClack(
          getPanFromX(activeSnap.x),
          activeSnap.pipMatch ? 0.92 : 0.72,
          stateRef.current.finishId
        );
        hapticsEngine.pulseDominoSnap();
      } else {
        const landed = stateRef.current.board.find((t) => t.tile.id === draggedId);
        soundEngine.playDominoClack(
          landed ? getPanFromX(landed.x) : 0,
          0.62,
          stateRef.current.finishId
        );
        hapticsEngine.pulseDominoClack(0.45);
      }
    }
  };

  // Freehand Trace Standing Trail directly onto felt
  const handleArenaPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (toolMode !== 'trace') {
      if (e.target === e.currentTarget) {
        setSelectedTileId(null);
      }
      return;
    }

    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    const pt = toLogicalCoords(e.clientX, e.clientY);
    traceStateRef.current = {
      pointerId: e.pointerId,
      lastX: pt.x,
      lastY: pt.y,
    };
  };

  const handleArenaPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ts = traceStateRef.current;
    if (!ts || ts.pointerId !== e.pointerId) return;

    const pt = toLogicalCoords(e.clientX, e.clientY);
    const dist = Math.hypot(pt.x - ts.lastX, pt.y - ts.lastY);
    if (dist < 28) return;

    const angleDeg = normalizeDeg((Math.atan2(pt.y - ts.lastY, pt.x - ts.lastX) * 180) / Math.PI + 90);
    ts.lastX = pt.x;
    ts.lastY = pt.y;

    let placedOne = false;
    setTableState((prev) => {
      if (prev.boneyard.length === 0) return prev;
      const pool = [...prev.boneyard];
      const drawn = pool.shift()!;
      placedOne = true;
      return {
        ...prev,
        boneyard: pool,
        board: [
          ...prev.board,
          {
            tile: drawn.tile,
            x: pt.x,
            y: pt.y,
            rotation: angleDeg,
            faceUp: true,
            posture: 'standing',
            z: prev.nextZ,
          },
        ],
        nextZ: prev.nextZ + 1,
      };
    });

    if (placedOne) {
      soundEngine.playDominoClack(getPanFromX(pt.x), 0.48, stateRef.current.finishId);
      hapticsEngine.pulseDominoClack(0.28);
    }
  };

  const handleArenaPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const ts = traceStateRef.current;
    if (!ts || ts.pointerId !== e.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    traceStateRef.current = null;
  };

  // Keyboard shortcuts when Domino Table is active
  useEffect(() => {
    if (!isActive) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'Escape') {
        if (boneyardOpen) {
          setBoneyardOpen(false);
        } else if (selectedTileId) {
          setSelectedTileId(null);
        }
        return;
      }

      if (e.key === 'r' || e.key === 'R') {
        if (selectedTileId) {
          e.preventDefault();
          rotateSelected(e.shiftKey ? 15 : 45);
        }
      } else if (e.key === 'q' || e.key === 'Q') {
        if (selectedTileId) {
          e.preventDefault();
          rotateSelected(-15);
        }
      } else if (e.key === 'e' || e.key === 'E') {
        if (selectedTileId) {
          e.preventDefault();
          rotateSelected(15);
        }
      } else if (e.key === 'f' || e.key === 'F') {
        if (selectedTileId) {
          e.preventDefault();
          flipSelected();
        }
      } else if (e.key === 'u' || e.key === 'U') {
        if (selectedTileId) {
          e.preventDefault();
          togglePostureSelected();
        }
      } else if (e.key === 't' || e.key === 'T') {
        if (standingCount > 0) {
          e.preventDefault();
          triggerTopple();
        }
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedTileId) {
          e.preventDefault();
          returnTileToRack(selectedTileId);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    boneyardOpen,
    flipSelected,
    isActive,
    returnTileToRack,
    rotateSelected,
    selectedTileId,
    standingCount,
    togglePostureSelected,
    triggerTopple,
  ]);

  // Register Gamepad actions cleanly
  useEffect(() => {
    if (!isActive || !registerGamepadActions) return;
    registerGamepadActions({
      primary: () => handleDrawFromBoneyard(1, 'rack'),
      secondary: () => {
        if (standingCount > 0) {
          triggerTopple();
        } else {
          handleShuffleBoneyard();
        }
      },
      tertiary: () => {
        if (selectedTileId) rotateSelected(45);
      },
      reset: () => handleClearBoard(),
    });
  }, [
    handleClearBoard,
    handleDrawFromBoneyard,
    handleShuffleBoneyard,
    isActive,
    registerGamepadActions,
    rotateSelected,
    selectedTileId,
    standingCount,
    triggerTopple,
  ]);

  // Rack helpers
  const activeRack = tableState.racks[tableState.activeSeat] ?? [];
  const activeRackConcealed = tableState.rackConcealed[tableState.activeSeat] ?? false;
  const activeRackPipSum = useMemo(
    () => activeRack.reduce((sum, t) => sum + getTilePipSum(t), 0),
    [activeRack]
  );

  const handleSortActiveRack = useCallback(() => {
    setTableState((prev) => {
      const seat = prev.activeSeat;
      const sorted = [...prev.racks[seat]].sort((x, y) => {
        const dx = isDoubleTile(x) ? 1 : 0;
        const dy = isDoubleTile(y) ? 1 : 0;
        if (dx !== dy) return dy - dx;
        return getTilePipSum(y) - getTilePipSum(x) || y.b - x.b;
      });
      return {
        ...prev,
        racks: {
          ...prev.racks,
          [seat]: sorted,
        },
      };
    });
    soundEngine.playDominoClack(-0.15, 0.45, stateRef.current.finishId);
  }, []);

  const handleScoreOpponentPips = useCallback(() => {
    setTableState((prev) => {
      const opponentPips = DOMINO_SEATS.reduce((sum, s) => {
        if (s.id === prev.activeSeat) return sum;
        return sum + (prev.racks[s.id] ?? []).reduce((acc, t) => acc + getTilePipSum(t), 0);
      }, 0);
      if (opponentPips <= 0) return prev;
      return {
        ...prev,
        scores: {
          ...prev.scores,
          [prev.activeSeat]: (prev.scores[prev.activeSeat] ?? 0) + opponentPips,
        },
      };
    });
    soundEngine.playDominoClack(0, 0.85, stateRef.current.finishId);
    hapticsEngine.pulseDominoSnap();
  }, []);

  const handleAwardAllFives = useCallback(() => {
    if (chainAnalysis.allFivesScore <= 0) return;
    const pts = chainAnalysis.allFivesScore;
    setTableState((prev) => ({
      ...prev,
      scores: {
        ...prev.scores,
        [prev.activeSeat]: (prev.scores[prev.activeSeat] ?? 0) + pts,
      },
    }));
    soundEngine.playDominoClack(0.2, 0.9, stateRef.current.finishId);
    hapticsEngine.pulseDominoSnap();
    onLogEvent(
      'Dominoes',
      `Scored +${pts} All Fives`,
      `${activeSeatMeta.label} claimed open chain total of ${pts}.`
    );
  }, [activeSeatMeta.label, chainAnalysis.allFivesScore, onLogEvent]);

  const adjustScore = useCallback((seat: DominoSeatId, delta: number) => {
    setTableState((prev) => ({
      ...prev,
      scores: {
        ...prev.scores,
        [seat]: Math.max(0, (prev.scores[seat] ?? 0) + delta),
      },
    }));
  }, []);

  return (
    <div className="space-y-4">
      {/* Editorial Top Setup & Status Bar — Unboxed & Zero Pills */}
      <div className="flex flex-col gap-3 border-b border-[#FAF7F0]/10 pb-3.5 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {/* Set selector */}
          <div className="flex max-w-full flex-col gap-1">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#A89E8B]">
              Bone Set
            </span>
            <div className="rr-seg max-w-full overflow-x-auto scrollbar-none" role="tablist" aria-label="Domino set size">
              {DOMINO_SETS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={tableState.setId === s.id}
                  data-active={tableState.setId === s.id ? 'true' : 'false'}
                  onClick={() => handleRequestSetChange(s.id)}
                  className="rr-seg-item min-h-[34px] px-2.5 text-xs font-medium"
                >
                  {s.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {/* Craft Finish selector */}
          <div className="flex max-w-full flex-col gap-1">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#A89E8B]">
              Tile Finish
            </span>
            <div className="rr-seg max-w-full overflow-x-auto scrollbar-none" role="tablist" aria-label="Domino tile craft material">
              {DOMINO_FINISHES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={tableState.finishId === f.id}
                  data-active={tableState.finishId === f.id ? 'true' : 'false'}
                  onClick={() =>
                    setTableState((prev) => ({
                      ...prev,
                      finishId: f.id as DominoFinishId,
                    }))
                  }
                  className="rr-seg-item min-h-[34px] px-2.5 text-xs font-medium"
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scoring / Ruleset selector */}
          <div className="flex max-w-full flex-col gap-1">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#A89E8B]">
              Scoring Mode
            </span>
            <div className="rr-seg max-w-full overflow-x-auto scrollbar-none" role="tablist" aria-label="Domino scoring mode">
              {SCORING_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  title={m.hint}
                  aria-selected={tableState.scoringMode === m.id}
                  data-active={tableState.scoringMode === m.id ? 'true' : 'false'}
                  onClick={() =>
                    setTableState((prev) => ({
                      ...prev,
                      scoringMode: m.id,
                    }))
                  }
                  className="rr-seg-item min-h-[34px] px-2.5 text-xs font-medium"
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Unboxed Status Readout using Typographic Interpuncts */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#DED6C6] tabular-nums">
          <span>Boneyard: {tableState.boneyard.length}</span>
          <span aria-hidden="true" className="text-[#C89B54]/45">·</span>
          <span>On Table: {tableState.board.length}</span>
          {tableState.scoringMode !== 'freeform' && chainAnalysis.connectedCount > 0 && (
            <>
              <span aria-hidden="true" className="text-[#C89B54]/45">·</span>
              <span className="text-[#F4D898]">
                Open Ends: {chainAnalysis.openPipSum}{' '}
                <span className="text-[#C9C0B0]">
                  ({chainAnalysis.endValues.join(' · ')})
                </span>
              </span>
            </>
          )}
          {tableState.scoringMode === 'all-fives' && chainAnalysis.allFivesScore > 0 && (
            <button
              type="button"
              onClick={handleAwardAllFives}
              className="rr-btn-primary min-h-[32px] px-2.5 py-1 text-xs"
            >
              +Score {chainAnalysis.allFivesScore}
            </button>
          )}
        </div>
      </div>

      {/* Inline confirm banner when switching sets with tiles already in play */}
      {pendingSetConfirm && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#C89B54]/45 bg-[#12261D] px-4 py-2.5 text-xs text-[#FAF7F0]"
        >
          <span>
            Switch to <strong>{getDominoSetDefinition(pendingSetConfirm).label}</strong>? Current mosaic &amp; racks will return to the box.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => applySetChange(pendingSetConfirm)}
              className="rr-btn-primary min-h-[34px] px-3 text-xs"
            >
              Switch Set
            </button>
            <button
              type="button"
              onClick={() => setPendingSetConfirm(null)}
              className="rr-btn-ghost min-h-[34px] px-3 text-xs"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Main Felt Tabletop Frame */}
      <TableFrame theme={tableTheme} ariaLabel="Interactive domino parlor table">
        {/* Felt Action Bar */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 border-b border-[#FAF7F0]/10 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Arrange vs Trace Standing Trail */}
            <div className="rr-seg" role="group" aria-label="Tabletop cursor mode">
              <button
                type="button"
                data-active={toolMode === 'arrange' ? 'true' : 'false'}
                onClick={() => setToolMode('arrange')}
                className="rr-seg-item min-h-[36px] px-3 text-xs font-medium"
              >
                <Hand className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Arrange</span>
              </button>
              <button
                type="button"
                data-active={toolMode === 'trace' ? 'true' : 'false'}
                onClick={() => setToolMode('trace')}
                title="Draw a continuous curve of standing dominoes directly across the baize"
                className="rr-seg-item min-h-[36px] px-3 text-xs font-medium"
              >
                <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Trace Standing Trail</span>
              </button>
            </div>

            {/* Smart Magnetic Snap Toggle */}
            <button
              type="button"
              onClick={() =>
                setTableState((prev) => ({
                  ...prev,
                  smartSnap: !prev.smartSnap,
                }))
              }
              title="Subtle magnetic alignment when near matching ends (hold Alt while dragging to bypass)"
              aria-pressed={tableState.smartSnap}
              className={`rr-btn-secondary min-h-[40px] px-3 py-1.5 text-xs ${
                tableState.smartSnap
                  ? '!border-[#D4AB60]/70 !bg-[#C89B54]/18 !text-[#F6E2AE]'
                  : 'opacity-75'
              }`}
            >
              <Magnet className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
              <span>{tableState.smartSnap ? 'Smart Snap: On' : 'Smart Snap: Free'}</span>
            </button>

            {/* Boneyard Basin Toggle */}
            <button
              type="button"
              onClick={() => {
                setDrawMenuOpen(false);
                setBoneyardOpen((o) => !o);
              }}
              aria-expanded={boneyardOpen}
              className={`rr-btn-secondary min-h-[40px] px-3 py-1.5 text-xs ${
                boneyardOpen ? '!border-[#D4AB60] !bg-[#C89B54]/22 !text-[#FAF7F0]' : ''
              }`}
            >
              <Layers className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
              <span>Boneyard ({tableState.boneyard.length})</span>
            </button>

            <button
              type="button"
              disabled={tableState.boneyard.length === 0}
              onClick={() => handleDrawFromBoneyard(1, 'rack')}
              className="rr-btn-secondary min-h-[40px] px-3 py-1.5 text-xs"
            >
              Draw 1
            </button>
            <button
              type="button"
              disabled={tableState.boneyard.length === 0}
              onClick={() => handleDrawFromBoneyard(activeSetDef.defaultDrawCount, 'rack')}
              className="rr-btn-secondary min-h-[40px] px-3 py-1.5 text-xs"
            >
              Deal {activeSetDef.defaultDrawCount}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Geometric Patterns & Mosaics */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={drawMenuOpen}
                onClick={() => setDrawMenuOpen((o) => !o)}
                className="rr-btn-secondary min-h-[40px] px-3 py-1.5 text-xs"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                <span>Patterns</span>
              </button>
              {drawMenuOpen && (
                <div
                  role="menu"
                  aria-label="Geometric domino pattern presets"
                  className="absolute right-0 top-full z-40 mt-1.5 w-48 rounded-lg border border-[#C89B54]/45 bg-[#091813]/95 p-1.5 shadow-[0_18px_36px_rgba(0,0,0,0.68)] backdrop-blur-md"
                >
                  {PATTERN_OPTIONS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      role="menuitem"
                      onClick={() => handleLoadPattern(p.id)}
                      className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs text-[#F2E9D6] hover:bg-[#C89B54]/18 hover:text-[#FAF7F0]"
                    >
                      <span>{p.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {tableState.board.length > 0 && (
              <button
                type="button"
                onClick={handleStandAll}
                className="rr-btn-secondary min-h-[40px] px-3 py-1.5 text-xs"
              >
                <ArrowUpFromLine className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                <span>Stand All</span>
              </button>
            )}

            {standingCount > 0 && (
              <button
                type="button"
                disabled={isToppling}
                onClick={() => triggerTopple()}
                className="rr-btn-primary min-h-[40px] px-3.5 py-1.5 text-xs"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isToppling ? 'Toppling…' : 'Topple!'}</span>
              </button>
            )}

            {tableState.board.length > 0 && (
              <button
                type="button"
                onClick={handleClearBoard}
                className="rr-btn-ghost min-h-[40px] px-3 py-1.5 text-xs"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Interactive Baize Playing Canvas (1000 × 560 responsive stage) */}
        <div
          ref={arenaRef}
          onPointerDown={handleArenaPointerDown}
          onPointerMove={handleArenaPointerMove}
          onPointerUp={handleArenaPointerUp}
          onPointerCancel={handleArenaPointerUp}
          onContextMenu={(e) => {
            if (toolMode === 'trace') e.preventDefault();
          }}
          className={`relative w-full aspect-[1000/560] min-h-[270px] overflow-hidden rounded-xl border border-[#C89B54]/30 shadow-[inset_0_8px_28px_rgba(0,0,0,0.44)] touch-none select-none ${
            toolMode === 'trace' ? 'cursor-crosshair' : 'cursor-default'
          }`}
        >
          {/* Faint inlaid table registration reticle */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 560"
            preserveAspectRatio="xMidYMid meet"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
          >
            <rect x="22" y="22" width="956" height="516" rx="14" fill="none" stroke="#E6C580" strokeWidth="1" />
            <circle cx="500" cy="280" r="68" fill="none" stroke="#E6C580" strokeWidth="0.9" strokeDasharray="3 5" />
            <line x1="478" y1="280" x2="522" y2="280" stroke="#E6C580" strokeWidth="0.8" />
            <line x1="500" y1="258" x2="500" y2="302" stroke="#E6C580" strokeWidth="0.8" />
          </svg>

          {/* Empty state subtle prompt */}
          {tableState.board.length === 0 && !boneyardOpen && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
              <p className="font-display italic text-lg sm:text-xl text-[#E8DFCB]/85">
                {toolMode === 'trace'
                  ? 'Sweep across the felt to stand a domino trail'
                  : 'Open the Boneyard, click a tile in your Rack, or choose a Pattern'}
              </p>
              <p className="mt-1.5 max-w-md text-xs text-[#C6C0B4]/75">
                {toolMode === 'trace'
                  ? 'Each stroke stands fresh tiles along your curve—then click Topple! or double-tap any upright bone.'
                  : 'Drag freely, rotate with R or Q/E, double-click to flip face-down, or hold Alt to bypass snapping.'}
              </p>
            </div>
          )}

          {/* Live Magnetic Snap Preview Outline */}
          {snapPreview && draggingTileId && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-10 rounded-[6px] border-2 border-dashed border-[#F2C974] bg-[#F2C974]/12 transition-all duration-75"
              style={{
                width: DOMINO_TILE_W * boardGeom.scale,
                height: DOMINO_TILE_H * boardGeom.scale,
                left: boardGeom.offsetX + snapPreview.x * boardGeom.scale,
                top: boardGeom.offsetY + snapPreview.y * boardGeom.scale,
                transform: `translate(-50%, -50%) rotate(${snapPreview.rotation}deg)`,
              }}
            />
          )}

          {/* Rendered Tabletop Dominoes */}
          {tableState.board.map((tile) => {
            const isSelected = selectedTileId === tile.tile.id;
            const isDragging = draggingTileId === tile.tile.id;
            const tileW = Math.round(DOMINO_TILE_W * boardGeom.scale);
            const tileH = Math.round(DOMINO_TILE_H * boardGeom.scale);

            return (
              <div
                key={tile.tile.id}
                role="button"
                tabIndex={0}
                aria-label={`Domino ${tile.tile.a} and ${tile.tile.b}, ${tile.posture}${tile.faceUp ? '' : ', face down'}`}
                onPointerDown={(e) => handleTilePointerDown(e, tile)}
                onPointerMove={handleTilePointerMove}
                onPointerUp={handleTilePointerUp}
                onPointerCancel={handleTilePointerUp}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  if (tile.posture === 'standing') {
                    triggerTopple(tile.tile.id);
                  } else {
                    setSelectedTileId(tile.tile.id);
                    setTableState((prev) => ({
                      ...prev,
                      board: prev.board.map((t) =>
                        t.tile.id === tile.tile.id ? { ...t, faceUp: !t.faceUp } : t
                      ),
                    }));
                    soundEngine.playDominoClack(getPanFromX(tile.x), 0.55, tableState.finishId);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedTileId(tile.tile.id);
                  }
                }}
                style={{
                  left: boardGeom.offsetX + tile.x * boardGeom.scale,
                  top: boardGeom.offsetY + tile.y * boardGeom.scale,
                  zIndex: isDragging ? 999 : tile.z,
                  transform: `translate(-50%, -50%) rotate(${tile.rotation}deg)`,
                }}
                className={`absolute touch-none focus-visible:outline-none ${
                  isDragging ? 'cursor-grabbing' : toolMode === 'trace' ? 'pointer-events-none' : 'cursor-grab'
                }`}
              >
                <DominoTileVisual
                  tile={tile.tile}
                  finishId={tableState.finishId}
                  faceUp={tile.faceUp}
                  posture={tile.posture}
                  selected={isSelected}
                  lifted={isDragging}
                  snappedGlow={Boolean(tile.isEngine)}
                  widthPx={Math.max(22, tileW)}
                  heightPx={Math.max(44, tileH)}
                />
              </div>
            );
          })}

          {/* Face-Down Boneyard Scatter Overlay Basin */}
          {boneyardOpen && (
            <div
              role="dialog"
              aria-label="The Boneyard concealed tile scatter"
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute inset-2 sm:inset-4 z-50 flex flex-col overflow-hidden rounded-xl border border-[#C89B54]/45 bg-[#071611]/95 shadow-[0_24px_56px_rgba(0,0,0,0.8)] backdrop-blur-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FAF7F0]/12 px-3.5 py-2.5">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                  <span className="font-display text-sm font-medium text-[#F4D898]">
                    The Boneyard
                  </span>
                  <span aria-hidden="true" className="text-[#C89B54]/45">·</span>
                  <span className="text-[#D2C9B8] tabular-nums">
                    {tableState.boneyard.length} face-down tiles
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="rr-seg" role="group" aria-label="Boneyard draw destination">
                    <button
                      type="button"
                      data-active={boneyardTarget === 'rack' ? 'true' : 'false'}
                      onClick={() => setBoneyardTarget('rack')}
                      className="rr-seg-item min-h-[30px] px-2 text-[11px] font-medium"
                    >
                      To {activeSeatMeta.label}
                    </button>
                    <button
                      type="button"
                      data-active={boneyardTarget === 'felt' ? 'true' : 'false'}
                      onClick={() => setBoneyardTarget('felt')}
                      className="rr-seg-item min-h-[30px] px-2 text-[11px] font-medium"
                    >
                      To Felt
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={tableState.boneyard.length < 2}
                    onClick={handleShuffleBoneyard}
                    className="rr-btn-secondary min-h-[32px] px-2.5 text-xs"
                  >
                    <Shuffle className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                    <span>Shuffle Wash</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBoneyardOpen(false)}
                    className="rr-btn-ghost min-h-[32px] px-2.5 text-xs"
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="relative flex-1 overflow-hidden">
                {tableState.boneyard.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-xs text-[#C6C0B4]">
                    The boneyard is empty—all tiles are in hands or on the felt.
                  </div>
                ) : (
                  tableState.boneyard.map((entry, idx) => (
                    <button
                      key={entry.tile.id}
                      type="button"
                      onClick={() =>
                        handleDrawFromBoneyard(1, boneyardTarget, entry.tile.id)
                      }
                      aria-label={`Draw concealed bone tile #${idx + 1}`}
                      style={{
                        left: `${entry.x}%`,
                        top: `${entry.y}%`,
                        transform: `translate(-50%, -50%) rotate(${
                          entry.rotation + (boneyardWashing ? (idx % 2 === 0 ? 22 : -22) : 0)
                        }deg)`,
                      }}
                      className="group absolute transition-transform duration-300 hover:z-30 hover:scale-110 focus-visible:z-30 focus-visible:scale-110"
                    >
                      <DominoTileVisual
                        tile={entry.tile}
                        finishId={tableState.finishId}
                        faceUp={false}
                        widthPx={26}
                        heightPx={52}
                      />
                    </button>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Selected Tile Precision Action Dock */}
          {selectedTile && !boneyardOpen && (
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute bottom-2.5 left-1/2 z-40 flex max-w-[96%] -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-xl border border-[#C89B54]/45 bg-[#081712]/94 px-2.5 py-1.5 text-xs shadow-[0_14px_34px_rgba(0,0,0,0.72)] backdrop-blur-md"
            >
              <span className="px-1.5 font-mono text-[11px] font-medium text-[#F4D898] tabular-nums">
                {selectedTile.tile.a}·{selectedTile.tile.b}
              </span>
              <span aria-hidden="true" className="text-[#C89B54]/40">|</span>

              <button
                type="button"
                onClick={(e) => rotateSelected(e.shiftKey ? -15 : -45)}
                title="Rotate left 45° (Shift for 15°, Q for -15°)"
                className="rr-btn-ghost min-h-[32px] px-2 text-[11px]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>−45°</span>
              </button>
              <button
                type="button"
                onClick={(e) => rotateSelected(e.shiftKey ? 15 : 45)}
                title="Rotate right 45° (Shift for 15°, R or E)"
                className="rr-btn-ghost min-h-[32px] px-2 text-[11px]"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>+45°</span>
              </button>
              <button
                type="button"
                onClick={() => rotateSelected(90)}
                className="rr-btn-ghost min-h-[32px] px-2 text-[11px]"
              >
                +90°
              </button>
              <button
                type="button"
                onClick={flipSelected}
                title="Flip face-up / face-down (F)"
                className="rr-btn-ghost min-h-[32px] px-2 text-[11px]"
              >
                <FlipVertical2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Flip</span>
              </button>
              <button
                type="button"
                onClick={togglePostureSelected}
                title="Stand domino upright or lay flat (U)"
                className="rr-btn-ghost min-h-[32px] px-2 text-[11px]"
              >
                <ArrowUpFromLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{selectedTile.posture === 'standing' ? 'Lay Flat' : 'Stand Up'}</span>
              </button>

              {selectedTile.posture === 'standing' && (
                <button
                  type="button"
                  disabled={isToppling}
                  onClick={() => triggerTopple(selectedTile.tile.id)}
                  className="rr-btn-primary min-h-[32px] px-2.5 text-[11px]"
                >
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>Topple</span>
                </button>
              )}

              {tableState.scoringMode === 'mexican-train' && isDoubleTile(selectedTile.tile) && (
                <button
                  type="button"
                  onClick={() =>
                    setTableState((prev) => ({
                      ...prev,
                      board: prev.board.map((t) => ({
                        ...t,
                        isEngine: t.tile.id === selectedTile.tile.id ? !t.isEngine : false,
                      })),
                    }))
                  }
                  className={`rr-btn-ghost min-h-[32px] px-2 text-[11px] ${
                    selectedTile.isEngine ? '!border-[#D4AB60] !text-[#F4D898]' : ''
                  }`}
                >
                  <Crown className="h-3 w-3" aria-hidden="true" />
                  <span>{selectedTile.isEngine ? 'Engine' : 'Set Engine'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => returnTileToRack(selectedTile.tile.id)}
                className="rr-btn-ghost min-h-[32px] px-2 text-[11px]"
              >
                <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span>To Rack</span>
              </button>
              <button
                type="button"
                onClick={() => returnTileToBoneyard(selectedTile.tile.id)}
                className="rr-btn-ghost min-h-[32px] px-2 text-[11px]"
              >
                Box
              </button>
            </div>
          )}
        </div>
      </TableFrame>

      {/* Private Carved-Walnut Player Racks */}
      <section
        aria-label="Private domino racks"
        className="rounded-xl border border-[#C89B54]/28 bg-[#0A1A14]/88 p-3.5 sm:p-4 shadow-[0_14px_30px_rgba(0,0,0,0.42)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#FAF7F0]/10 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="rr-seg" role="tablist" aria-label="Player rack seats">
              {DOMINO_SEATS.map((seat) => {
                const count = (tableState.racks[seat.id] ?? []).length;
                const active = tableState.activeSeat === seat.id;
                return (
                  <button
                    key={seat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    data-active={active ? 'true' : 'false'}
                    onClick={() =>
                      setTableState((prev) => ({
                        ...prev,
                        activeSeat: seat.id,
                      }))
                    }
                    className="rr-seg-item min-h-[34px] px-2.5 text-xs font-medium tabular-nums"
                  >
                    <span>{seat.label}</span>
                    {count > 0 && <span className="opacity-75">({count})</span>}
                  </button>
                );
              })}
            </div>

            <span className="text-xs text-[#C8C0B2] tabular-nums">
              {activeRack.length} {activeRack.length === 1 ? 'tile' : 'tiles'} · {activeRackPipSum} pips
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setTableState((prev) => ({
                  ...prev,
                  rackConcealed: {
                    ...prev.rackConcealed,
                    [prev.activeSeat]: !prev.rackConcealed[prev.activeSeat],
                  },
                }))
              }
              aria-pressed={activeRackConcealed}
              className="rr-btn-secondary min-h-[36px] px-3 text-xs"
            >
              {activeRackConcealed ? (
                <>
                  <Eye className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                  <span>Reveal Hand</span>
                </>
              ) : (
                <>
                  <EyeOff className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                  <span>Conceal Hand</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={activeRack.length < 2}
              onClick={handleSortActiveRack}
              className="rr-btn-ghost min-h-[36px] px-3 text-xs"
            >
              Sort
            </button>

            <button
              type="button"
              disabled={tableState.boneyard.length === 0}
              onClick={() => handleDrawFromBoneyard(1, 'rack')}
              className="rr-btn-secondary min-h-[36px] px-3 text-xs"
            >
              Draw to Rack
            </button>
          </div>
        </div>

        {/* Wooden Rack Tray */}
        <div className="mt-3 min-h-[96px] rounded-lg border border-[#C89B54]/20 bg-[#180E08]/75 px-3 py-3 shadow-[inset_0_4px_14px_rgba(0,0,0,0.65)]">
          {activeRack.length === 0 ? (
            <div className="flex h-[70px] items-center justify-center text-xs text-[#BFB6A6]">
              {activeSeatMeta.label} has no tiles—draw from the boneyard or return a tile from the felt.
            </div>
          ) : activeRackConcealed ? (
            <div className="flex flex-col items-center justify-center gap-2.5 py-1">
              <div className="flex flex-wrap items-center justify-center gap-2">
                {activeRack.map((t) => (
                  <DominoTileVisual
                    key={t.id}
                    tile={t}
                    finishId={tableState.finishId}
                    faceUp={false}
                    widthPx={34}
                    heightPx={68}
                  />
                ))}
              </div>
              <p className="text-[11px] text-[#C8B998]">
                Hand concealed for pass-and-play · Select Reveal Hand to inspect or play tiles
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              {activeRack.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handlePlayFromRack(t)}
                  title={`Play ${t.a}·${t.b} onto tabletop felt`}
                  className="group rounded-[7px] transition-transform duration-150 hover:-translate-y-1.5 focus-visible:-translate-y-1.5"
                >
                  <DominoTileVisual
                    tile={t}
                    finishId={tableState.finishId}
                    faceUp
                    widthPx={38}
                    heightPx={76}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Optional Parlor Scorepad & Mexican Train Markers */}
      {tableState.scoringMode !== 'freeform' && (
        <section
          aria-label="Domino ledger and optional scoring"
          className="rounded-xl border border-[#C89B54]/24 bg-[#081510]/85 p-3.5 sm:p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FAF7F0]/10 pb-2.5">
            <div>
              <h2 className="font-display text-base font-medium text-[#F4D898]">
                {SCORING_MODES.find((m) => m.id === tableState.scoringMode)?.label} Ledger
              </h2>
              <p className="text-xs text-[#C4BCB0]">
                {SCORING_MODES.find((m) => m.id === tableState.scoringMode)?.hint}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {tableState.scoringMode === 'mexican-train' && (
                <button
                  type="button"
                  onClick={() =>
                    setTableState((prev) => ({
                      ...prev,
                      trainsOpen: {
                        ...prev.trainsOpen,
                        mexican: !prev.trainsOpen.mexican,
                      },
                    }))
                  }
                  className={`rr-btn-secondary min-h-[34px] px-3 text-xs ${
                    tableState.trainsOpen.mexican ? '!border-[#D4AB60] !text-[#F4D898]' : ''
                  }`}
                >
                  Mexican Train: {tableState.trainsOpen.mexican ? 'Open' : 'Closed'}
                </button>
              )}
              <button
                type="button"
                onClick={handleScoreOpponentPips}
                className="rr-btn-secondary min-h-[34px] px-3 text-xs"
              >
                Score Opponent Pips
              </button>
              <button
                type="button"
                onClick={() =>
                  setTableState((prev) => ({
                    ...prev,
                    scores: { 'seat-1': 0, 'seat-2': 0, 'seat-3': 0, 'seat-4': 0 },
                  }))
                }
                className="rr-btn-ghost min-h-[34px] px-2.5 text-xs"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {DOMINO_SEATS.map((seat) => {
              const score = tableState.scores[seat.id] ?? 0;
              const rackSum = (tableState.racks[seat.id] ?? []).reduce(
                (acc, t) => acc + getTilePipSum(t),
                0
              );
              const trainOpen = tableState.trainsOpen[seat.id] ?? false;

              return (
                <div
                  key={seat.id}
                  className={`flex flex-col justify-between rounded-lg border px-3 py-2.5 ${
                    tableState.activeSeat === seat.id
                      ? 'border-[#C89B54]/55 bg-[#0F241C]/80'
                      : 'border-[#FAF7F0]/10 bg-[#0A1813]/60'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-medium text-[#EFE8DA]">{seat.label}</span>
                    <span className="font-mono text-lg font-semibold text-[#F4D898] tabular-nums">
                      {score}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-[#BFB7A8] tabular-nums">
                    <span>Hand: {rackSum} pips</span>
                    {tableState.scoringMode === 'mexican-train' && (
                      <button
                        type="button"
                        onClick={() =>
                          setTableState((prev) => ({
                            ...prev,
                            trainsOpen: {
                              ...prev.trainsOpen,
                              [seat.id]: !prev.trainsOpen[seat.id],
                            },
                          }))
                        }
                        className={`underline underline-offset-2 ${
                          trainOpen ? 'text-[#F2C974]' : 'text-[#A8A092]'
                        }`}
                      >
                        Train: {trainOpen ? 'Open' : 'Closed'}
                      </button>
                    )}
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => adjustScore(seat.id, -1)}
                      className="rr-btn-ghost min-h-[28px] flex-1 text-[11px]"
                    >
                      −1
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustScore(seat.id, 1)}
                      className="rr-btn-ghost min-h-[28px] flex-1 text-[11px]"
                    >
                      +1
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustScore(seat.id, 5)}
                      className="rr-btn-secondary min-h-[28px] flex-1 text-[11px]"
                    >
                      +5
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
