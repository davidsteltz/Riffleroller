import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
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
  Maximize2,
  PenTool,
  Play,
  RotateCcw,
  RotateCw,
  Shuffle,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { TableFrame } from './TableFrame';
import { DominoTileVisual } from './DominoVisual';
import { MexicanTrainBoard } from './MexicanTrainBoard';
import { ClassicDominoBoard } from './ClassicDominoBoard';
import { DominoRackView } from './DominoRackView';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import {
  analyzeRackChains,
  applyCustomTileOrder,
  formatRackTurnStatus,
  getRackPairKey,
  groupRackTilesWithDoublesFirst,
  sortRackTilesByPips,
} from '../engine/dominoRackModel';
import { formatDominoAriaLabel } from '../engine/brailleAccessibility';
import type { ClassicDominoMode } from '../engine/classicDominoEngine';
import type { LiveDominoRoomDoc, LiveDominoSeatDoc } from '../engine/liveMexicanTrainModel';
import type { MtSeat } from '../engine/mexicanTrainEngine';
import type { ParlorUserIdentity } from '../engine/parlorAuth';
import type { TableThemeId } from '../engine/tableThemes';
import { useTableContextMenu } from './TableContextMenu';
import {
  resolveDropdownPlacement,
  type DropdownPlacementResult,
} from '../engine/dropdownPlacement';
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
import {
  loadDominoClassicRulesView,
  loadDominoMtRulesView,
  loadDominoSession,
  saveDominoClassicRulesView,
  saveDominoMtRulesView,
  saveDominoSession,
} from '../engine/sessionStorage';
import { soundEngine } from '../engine/soundEngine';
import { hapticsEngine } from '../engine/hapticsEngine';

interface DominoTableProps {
  isActive: boolean;
  tableTheme: TableThemeId;
  parlorIdentity?: ParlorUserIdentity | null;
  liveDominoRoomCode?: string | null;
  liveDominoRoom?: LiveDominoRoomDoc | null;
  liveDominoSeatDocs?: Partial<Record<MtSeat, LiveDominoSeatDoc | null>>;
  liveDominoBoneyard?: DominoTileSpec[];
  liveDominoSyncError?: string | null;
  requestedScoringMode?: { mode: DominoScoringMode; nonce: number } | null;
  onScoringModeChange?: (mode: DominoScoringMode) => void;
  onRetryLiveDominoSync?: () => void;
  onOpenLiveDominoLobby?: () => void;
  onLeaveLiveDominoRoom?: () => void;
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
  parlorIdentity = null,
  liveDominoRoomCode = null,
  liveDominoRoom = null,
  liveDominoSeatDocs,
  liveDominoBoneyard = [],
  liveDominoSyncError = null,
  requestedScoringMode = null,
  onScoringModeChange,
  onRetryLiveDominoSync,
  onOpenLiveDominoLobby,
  onLeaveLiveDominoRoom,
  onLogEvent,
  registerGamepadActions,
}) => {
  const { openFeltContextMenu } = useTableContextMenu();
  const [tableState, setTableState] = useState<DominoTableState>(() => {
    const saved = loadDominoSession();
    return saved ?? createDominoTableState('double-6', 'bone');
  });
  const [mtRulesView, setMtRulesView] = useState<boolean>(() => loadDominoMtRulesView());
  const [classicRulesView, setClassicRulesView] = useState<boolean>(() => loadDominoClassicRulesView());

  useEffect(() => {
    saveDominoMtRulesView(mtRulesView);
  }, [mtRulesView]);

  useEffect(() => {
    saveDominoClassicRulesView(classicRulesView);
  }, [classicRulesView]);

  useEffect(() => {
    onScoringModeChange?.(tableState.scoringMode);
  }, [onScoringModeChange, tableState.scoringMode]);

  useEffect(() => {
    if (!requestedScoringMode) return;
    if (requestedScoringMode.mode === 'mexican-train') {
      setMtRulesView(true);
    } else if (requestedScoringMode.mode === 'freeform') {
      setMtRulesView(false);
      setClassicRulesView(false);
    }
    setTableState((prev) =>
      prev.scoringMode === requestedScoringMode.mode
        ? prev
        : { ...prev, scoringMode: requestedScoringMode.mode }
    );
  }, [requestedScoringMode]);

  useEffect(() => {
    if (!liveDominoRoom && !liveDominoRoomCode) return;
    setMtRulesView(true);
    setTableState((prev) =>
      prev.scoringMode === 'mexican-train'
        ? prev
        : { ...prev, scoringMode: 'mexican-train' }
    );
  }, [liveDominoRoom, liveDominoRoomCode]);

  const isClassicMode =
    tableState.scoringMode === 'draw' ||
    tableState.scoringMode === 'block' ||
    tableState.scoringMode === 'all-fives';
  const showMtRulesBoard =
    Boolean(liveDominoRoom || liveDominoRoomCode) ||
    (tableState.scoringMode === 'mexican-train' && mtRulesView);
  const showClassicRulesBoard = !showMtRulesBoard && isClassicMode && classicRulesView;

  const [toolMode, setToolMode] = useState<ToolMode>('arrange');
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);
  const [boneyardOpen, setBoneyardOpen] = useState<boolean>(false);
  const [boneyardTarget, setBoneyardTarget] = useState<'rack' | 'felt'>('rack');
  const [boneyardWashing, setBoneyardWashing] = useState<boolean>(false);
  const [pendingSetConfirm, setPendingSetConfirm] = useState<DominoSetId | null>(null);
  const [isToppling, setIsToppling] = useState<boolean>(false);
  const [snapPreview, setSnapPreview] = useState<DominoSnapCandidate | null>(null);
  const [draggingTileId, setDraggingTileId] = useState<string | null>(null);
  const [draggingRackTileId, setDraggingRackTileId] = useState<string | null>(null);
  const [rackDropOnFelt, setRackDropOnFelt] = useState<boolean>(false);
  const rackDropOnFeltRef = useRef<boolean>(false);
  const [rackInvertedIds, setRackInvertedIds] = useState<Record<string, boolean>>({});
  const [rackBrokenPairKeys, setRackBrokenPairKeys] = useState<Record<string, boolean>>({});
  const [drawMenuOpen, setDrawMenuOpen] = useState<boolean>(false);
  const drawMenuRef = useRef<HTMLDivElement | null>(null);
  const [drawMenuPlacement, setDrawMenuPlacement] = useState<DropdownPlacementResult>({
    align: 'right',
    shiftX: 0,
  });

  useEffect(() => {
    if (!drawMenuOpen) return;
    const updatePlacement = () => {
      const anchor = drawMenuRef.current;
      if (!anchor) return;
      const rect = anchor.getBoundingClientRect();
      // Clamp against the enclosing overflow-hidden TableFrame section AND viewport
      const frameSection = anchor.closest('section');
      const frameRect = frameSection?.getBoundingClientRect();
      const boundLeft = frameRect ? Math.max(0, frameRect.left + 12) : 0;
      const boundRight = frameRect
        ? Math.min(window.innerWidth, frameRect.right - 12)
        : window.innerWidth;
      const menuWidth = Math.min(192, Math.max(120, boundRight - boundLeft - 16));
      setDrawMenuPlacement(
        resolveDropdownPlacement({
          anchorLeft: rect.left,
          anchorRight: rect.right,
          menuWidth,
          boundLeft,
          boundRight,
          padding: 8,
        })
      );
    };
    updatePlacement();
    const handleOutside = (e: MouseEvent) => {
      if (drawMenuRef.current && !drawMenuRef.current.contains(e.target as Node)) {
        setDrawMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawMenuOpen(false);
    };
    window.addEventListener('resize', updatePlacement);
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('resize', updatePlacement);
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [drawMenuOpen]);

  const arenaRef = useRef<HTMLDivElement | null>(null);
  const rackGridRef = useRef<HTMLDivElement | null>(null);
  const rackSlotRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const rackButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const rackFlipRectsRef = useRef<Map<string, DOMRect>>(new Map());
  const rackFlipTimerRef = useRef<number | null>(null);
  const rackSettleTimerRef = useRef<number | null>(null);
  const rackDropSettleRef = useRef<{
    tileId: string;
    tx: number;
    ty: number;
    tiltDeg: number;
  } | null>(null);
  const rackDragCleanupRef = useRef<(() => void) | null>(null);
  const suppressRackClickRef = useRef<boolean>(false);
  const rackDragRef = useRef<{
    tileId: string;
    pointerId: number;
    startX: number;
    startY: number;
    clientX: number;
    clientY: number;
    prevClientX: number;
    grabOffsetX: number;
    grabOffsetY: number;
    moved: boolean;
    lastSwapAt: number;
    tiltDeg: number;
  } | null>(null);
  const [arenaSize, setArenaSize] = useState<{ width: number; height: number }>({
    width: DOMINO_BOARD_WIDTH,
    height: DOMINO_BOARD_HEIGHT,
  });
  const [topplePuffs, setTopplePuffs] = useState<Array<{ id: string; x: number; y: number }>>([]);
  const reducedMotion = usePrefersReducedMotion();
  const [rackViewOpen, setRackViewOpen] = useState(false);
  const [feltImpact, setFeltImpact] = useState<{ landedId: string; sympathyId: string | null } | null>(null);
  const feltImpactTimerRef = useRef<number | null>(null);
  const triggerFeltImpact = useCallback(
    (landedId: string, sympathyId: string | null = null) => {
      if (reducedMotion) return;
      setFeltImpact({ landedId, sympathyId });
      if (feltImpactTimerRef.current !== null) window.clearTimeout(feltImpactTimerRef.current);
      feltImpactTimerRef.current = window.setTimeout(() => setFeltImpact(null), 260);
    },
    [reducedMotion]
  );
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
    setTopplePuffs([]);
  }, []);

  useEffect(() => {
    return () => {
      clearToppleTimers();
      if (washTimeoutRef.current !== null) {
        window.clearTimeout(washTimeoutRef.current);
      }
      if (rackFlipTimerRef.current !== null) {
        window.clearTimeout(rackFlipTimerRef.current);
      }
      if (rackSettleTimerRef.current !== null) {
        window.clearTimeout(rackSettleTimerRef.current);
      }
      rackDragCleanupRef.current?.();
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
      let played = false;
      let snappedTargetId: string | null = null;
      setTableState((prev) => {
        const seat = prev.activeSeat;
        const rack = prev.racks[seat];
        if (!rack.some((t) => t.id === tile.id)) return prev;
        played = true;

        const nextRack = rack.filter((t) => t.id !== tile.id);
        const offsetCount = prev.board.length % 7;
        const guess = clampBoardPosition(350 + offsetCount * 54, 280 + (offsetCount % 2 === 0 ? -12 : 12));
        const isInvertedOnRack = Boolean(rackInvertedIds[tile.id]);
        const placed: BoardDominoTile = {
          tile,
          x: guess.x,
          y: guess.y,
          rotation: isDoubleTile(tile) ? 0 : isInvertedOnRack ? 270 : 90,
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
            snappedTargetId = cand.targetTileId;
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

      if (played) {
        triggerFeltImpact(tile.id, snappedTargetId);
      }
      soundEngine.playDominoClack(0, 0.85, stateRef.current.finishId);
      hapticsEngine.pulseDominoSnap();
    },
    [rackInvertedIds, triggerFeltImpact]
  );

  // Place a rack tile at a specific dropped tabletop coordinate (supports smart snap)
  const handleDropFromRackAt = useCallback(
    (tileId: string, logicalX: number, logicalY: number) => {
      let played = false;
      let snappedTargetId: string | null = null;
      setTableState((prev) => {
        const seat = prev.activeSeat;
        const rack = prev.racks[seat];
        const tile = rack.find((t) => t.id === tileId);
        if (!tile) return prev;
        played = true;

        const nextRack = rack.filter((t) => t.id !== tileId);
        const pos = clampBoardPosition(logicalX, logicalY);
        const isInvertedOnRack = Boolean(rackInvertedIds[tile.id]);
        const placed: BoardDominoTile = {
          tile,
          x: pos.x,
          y: pos.y,
          rotation: isDoubleTile(tile) ? 0 : isInvertedOnRack ? 270 : 90,
          faceUp: true,
          posture: 'flat',
          z: prev.nextZ,
          ownerSeat: seat,
          isEngine: prev.board.length === 0 && prev.scoringMode === 'mexican-train' && isDoubleTile(tile),
        };

        if (prev.smartSnap && prev.board.length > 0) {
          const cand = findBestDominoSnap(placed, prev.board, { snapRadius: 68 });
          if (cand && cand.pipMatch) {
            placed.x = cand.x;
            placed.y = cand.y;
            placed.rotation = cand.rotation;
            snappedTargetId = cand.targetTileId;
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

      if (played) {
        triggerFeltImpact(tileId, snappedTargetId);
        soundEngine.playDominoClack(getPanFromX(logicalX), 0.85, stateRef.current.finishId);
        hapticsEngine.pulseDominoSnap();
      }
    },
    [getPanFromX, rackInvertedIds, triggerFeltImpact]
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

      steps.forEach((step, idx) => {
        const progress = steps.length <= 1 ? 0 : idx / (steps.length - 1);
        const ascendingPitch = 0.92 + progress * 0.36;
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
          if (!reducedMotion) {
            const puffId = `${step.tileId}-${Date.now()}-${idx}`;
            // Strict cap (max 4 puffs * 3 motes = 12 active particles)
            setTopplePuffs((prev) => [...prev.slice(-3), { id: puffId, x: step.x, y: step.y }]);
            const puffCleanup = window.setTimeout(() => {
              setTopplePuffs((prev) => prev.filter((p) => p.id !== puffId));
            }, 400);
            toppleTimeoutsRef.current.push(puffCleanup);
          }

          if (isActiveRef.current) {
            soundEngine.playDominoClack(
              getPanFromX(step.x),
              0.72 + progress * 0.14,
              stateRef.current.finishId,
              ascendingPitch
            );
            hapticsEngine.pulseDominoTopple();
          }
        }, step.delayMs);
        toppleTimeoutsRef.current.push(timerId);
      });

      const finalDelay = steps[steps.length - 1].delayMs + 460;
      const doneTimer = window.setTimeout(() => {
        setIsToppling(false);
        setTopplePuffs([]);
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
        triggerFeltImpact(draggedId, activeSnap.targetTileId);
        soundEngine.playDominoClack(
          getPanFromX(activeSnap.x),
          activeSnap.pipMatch ? 0.92 : 0.72,
          stateRef.current.finishId
        );
        hapticsEngine.pulseDominoSnap();
      } else {
        const landed = stateRef.current.board.find((t) => t.tile.id === draggedId);
        triggerFeltImpact(draggedId, null);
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
    if (!isActive || rackViewOpen) return;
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
    rackViewOpen,
    returnTileToRack,
    rotateSelected,
    selectedTileId,
    standingCount,
    togglePostureSelected,
    triggerTopple,
  ]);

  // Register Gamepad actions cleanly (only while the freeform sandbox felt is active)
  useEffect(() => {
    if (!isActive || rackViewOpen || showMtRulesBoard || showClassicRulesBoard || !registerGamepadActions) return;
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
    rackViewOpen,
    registerGamepadActions,
    rotateSelected,
    selectedTileId,
    showClassicRulesBoard,
    showMtRulesBoard,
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
  const rackChainAnalysis = useMemo(
    () =>
      analyzeRackChains(
        activeRack,
        rackInvertedIds,
        chainAnalysis.endValues,
        rackBrokenPairKeys
      ),
    [activeRack, rackInvertedIds, chainAnalysis.endValues, rackBrokenPairKeys]
  );

  const captureRackFlipSnapshot = useCallback(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      rackFlipRectsRef.current.clear();
      return;
    }
    const next = new Map<string, DOMRect>();
    rackSlotRefs.current.forEach((el, id) => {
      next.set(id, el.getBoundingClientRect());
    });
    rackFlipRectsRef.current = next;
  }, []);

  const syncDraggedTileVisual = useCallback((): { tx: number; ty: number } | null => {
    const rd = rackDragRef.current;
    if (!rd || !rd.moved) return null;
    const slotEl = rackSlotRefs.current.get(rd.tileId);
    const btnEl = rackButtonRefs.current.get(rd.tileId);
    if (!slotEl || !btnEl) return null;

    const slotRect = slotEl.getBoundingClientRect();
    const slotCX = slotRect.left + slotRect.width / 2;
    const slotCY = slotRect.top + slotRect.height / 2;
    const tx = rd.clientX - slotCX - rd.grabOffsetX;
    const ty = rd.clientY - slotCY - rd.grabOffsetY;

    btnEl.style.transition = 'none';
    btnEl.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(1.09) rotate(${rd.tiltDeg.toFixed(1)}deg)`;
    return { tx, ty };
  }, []);

  const handleSortActiveRack = useCallback(() => {
    captureRackFlipSnapshot();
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
  }, [captureRackFlipSnapshot]);

  const moveRackTile = useCallback(
    (tileId: string, targetIndex: number) => {
      const seat = stateRef.current.activeSeat;
      const list = stateRef.current.racks[seat];
      const fromIndex = list.findIndex((t) => t.id === tileId);
      if (fromIndex < 0) return;
      const toIndex = Math.max(0, Math.min(list.length - 1, targetIndex));
      if (fromIndex === toIndex) return;

      captureRackFlipSnapshot();

      const clampedRatio = list.length > 1 ? toIndex / (list.length - 1) : 0.5;
      setTableState((prev) => {
        const activeSeat = prev.activeSeat;
        const prevList = prev.racks[activeSeat];
        const curFrom = prevList.findIndex((t) => t.id === tileId);
        if (curFrom < 0) return prev;
        const curTo = Math.max(0, Math.min(prevList.length - 1, targetIndex));
        if (curFrom === curTo) return prev;

        const nextList = [...prevList];
        const [item] = nextList.splice(curFrom, 1);
        nextList.splice(curTo, 0, item);
        return {
          ...prev,
          racks: {
            ...prev.racks,
            [activeSeat]: nextList,
          },
        };
      });

      soundEngine.playDominoClack(-0.22 + clampedRatio * 0.44, 0.34, stateRef.current.finishId);
      hapticsEngine.pulseDominoClack(0.18);
    },
    [captureRackFlipSnapshot]
  );

  // Synchronously keep dragged domino glued to pointer + smoothly glide reordered siblings via FLIP
  useLayoutEffect(() => {
    if (rackDragRef.current?.moved) {
      syncDraggedTileVisual();
    }

    const dropSettle = rackDropSettleRef.current;
    if (dropSettle) {
      rackDropSettleRef.current = null;
      const btnEl = rackButtonRefs.current.get(dropSettle.tileId);
      if (btnEl) {
        if (rackSettleTimerRef.current !== null) {
          window.clearTimeout(rackSettleTimerRef.current);
          rackSettleTimerRef.current = null;
        }
        const reducedMotion =
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

        if (reducedMotion) {
          btnEl.style.transition = '';
          btnEl.style.transform = '';
        } else {
          btnEl.style.transition = 'none';
          btnEl.style.transform = `translate3d(${dropSettle.tx.toFixed(1)}px, ${dropSettle.ty.toFixed(1)}px, 0) scale(1.09) rotate(${dropSettle.tiltDeg.toFixed(1)}deg)`;
          void btnEl.getBoundingClientRect();
          btnEl.style.transition = 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)';
          btnEl.style.transform = 'translate3d(0px, 0px, 0) scale(1) rotate(0deg)';
          rackSettleTimerRef.current = window.setTimeout(() => {
            rackSettleTimerRef.current = null;
            const currentBtn = rackButtonRefs.current.get(dropSettle.tileId);
            if (currentBtn && rackDragRef.current?.tileId !== dropSettle.tileId) {
              currentBtn.style.transition = '';
              currentBtn.style.transform = '';
            }
          }, 215);
        }
      }
    }

    const prevRects = rackFlipRectsRef.current;
    if (prevRects.size === 0) return;
    rackFlipRectsRef.current = new Map();

    const activeDragId = rackDragRef.current?.moved ? rackDragRef.current.tileId : null;

    // Pass A: clear prior FLIP transforms before measuring final destinations
    rackSlotRefs.current.forEach((el) => {
      el.style.transition = 'none';
      el.style.transform = '';
    });

    // Pass B: batch read final layout rects & invert moved sibling slots
    const animatedEls: HTMLDivElement[] = [];
    rackSlotRefs.current.forEach((el, id) => {
      if (id === activeDragId) return;
      const prev = prevRects.get(id);
      if (!prev) return;
      const next = el.getBoundingClientRect();
      const dx = prev.left - next.left;
      const dy = prev.top - next.top;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        animatedEls.push(el);
      }
    });

    if (animatedEls.length === 0) return;

    // Force single layout flush before activating smooth compositor transition
    void rackGridRef.current?.offsetHeight;

    animatedEls.forEach((el) => {
      el.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.transform = 'translate3d(0px, 0px, 0)';
    });

    if (rackFlipTimerRef.current !== null) {
      window.clearTimeout(rackFlipTimerRef.current);
    }
    rackFlipTimerRef.current = window.setTimeout(() => {
      rackFlipTimerRef.current = null;
      animatedEls.forEach((el) => {
        el.style.transition = '';
        el.style.transform = '';
      });
    }, 235);
  }, [activeRack, draggingRackTileId, syncDraggedTileVisual]);

  const toggleRackTileInvert = useCallback((tileId: string) => {
    setRackInvertedIds((prev) => ({ ...prev, [tileId]: !prev[tileId] }));
    setRackBrokenPairKeys((prev) => {
      let changed = false;
      const next: Record<string, boolean> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (v && (k.startsWith(`${tileId}::`) || k.endsWith(`::${tileId}`))) {
          changed = true;
        } else if (v) {
          next[k] = true;
        }
      }
      return changed ? next : prev;
    });
    soundEngine.playDominoClack(0, 0.32, stateRef.current.finishId);
    hapticsEngine.pulseDominoClack(0.16);
  }, []);

  const handleRackPointerDown = (e: React.PointerEvent<HTMLButtonElement>, tileId: string) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    rackDragCleanupRef.current?.();
    suppressRackClickRef.current = false;

    const slotEl = rackSlotRefs.current.get(tileId);
    const slotRect = slotEl?.getBoundingClientRect();
    const grabOffsetX = slotRect ? e.clientX - (slotRect.left + slotRect.width / 2) : 0;
    const grabOffsetY = slotRect ? e.clientY - (slotRect.top + slotRect.height / 2) : 0;

    rackDragRef.current = {
      tileId,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      clientX: e.clientX,
      clientY: e.clientY,
      prevClientX: e.clientX,
      grabOffsetX,
      grabOffsetY,
      moved: false,
      lastSwapAt: 0,
      tiltDeg: 0,
    };

    const handleWindowMove = (ev: PointerEvent) => {
      const rd = rackDragRef.current;
      if (!rd || rd.pointerId !== ev.pointerId) return;

      const stepX = ev.clientX - rd.prevClientX;
      rd.clientX = ev.clientX;
      rd.clientY = ev.clientY;
      rd.prevClientX = ev.clientX;

      if (!rd.moved) {
        if (Math.hypot(ev.clientX - rd.startX, ev.clientY - rd.startY) < 5) return;
        rd.moved = true;
        suppressRackClickRef.current = true;
        setDraggingRackTileId(rd.tileId);
        hapticsEngine.pulseDominoClack(0.12);
      }

      rd.tiltDeg = Math.max(-6.5, Math.min(6.5, rd.tiltDeg * 0.68 + stepX * 0.42));
      syncDraggedTileVisual();

      const feltRect = arenaRef.current?.getBoundingClientRect();
      const overFelt = Boolean(
        feltRect &&
          ev.clientX >= feltRect.left &&
          ev.clientX <= feltRect.right &&
          ev.clientY >= feltRect.top &&
          ev.clientY <= feltRect.bottom
      );
      if (overFelt !== rackDropOnFeltRef.current) {
        rackDropOnFeltRef.current = overFelt;
        setRackDropOnFelt(overFelt);
        if (overFelt) hapticsEngine.pulseDominoClack(0.2);
      }
      if (overFelt) return;

      const now = performance.now();
      if (now - rd.lastSwapAt < 55) return;

      const rack = stateRef.current.racks[stateRef.current.activeSeat] ?? [];
      const currentIdx = rack.findIndex((t) => t.id === rd.tileId);
      if (currentIdx < 0) return;

      const gridRect = rackGridRef.current?.getBoundingClientRect();
      const getSlotBox = (id: string) => {
        const el = rackSlotRefs.current.get(id);
        if (!el) return null;
        if (gridRect) {
          const left = gridRect.left + el.offsetLeft;
          const top = gridRect.top + el.offsetTop;
          const width = el.offsetWidth;
          const height = el.offsetHeight;
          return {
            left,
            right: left + width,
            top,
            bottom: top + height,
            cx: left + width / 2,
            cy: top + height / 2,
          };
        }
        const r = el.getBoundingClientRect();
        return {
          left: r.left,
          right: r.right,
          top: r.top,
          bottom: r.bottom,
          cx: r.left + r.width / 2,
          cy: r.top + r.height / 2,
        };
      };

      const curBox = getSlotBox(rd.tileId);
      const curDist = curBox
        ? Math.hypot(ev.clientX - curBox.cx, ev.clientY - curBox.cy)
        : Infinity;

      let bestIdx = currentIdx;
      let bestDist = curDist;

      rack.forEach((candidate, idx) => {
        if (candidate.id === rd.tileId) return;
        const box = getSlotBox(candidate.id);
        if (!box) return;
        const inside =
          ev.clientX >= box.left + 3 &&
          ev.clientX <= box.right - 3 &&
          ev.clientY >= box.top - 6 &&
          ev.clientY <= box.bottom + 6;
        const dist = Math.hypot(ev.clientX - box.cx, ev.clientY - box.cy);
        if (inside || dist + 8 < bestDist) {
          if (inside || dist < bestDist) {
            bestDist = dist;
            bestIdx = idx;
          }
        }
      });

      if (bestIdx !== currentIdx) {
        rd.lastSwapAt = now;
        moveRackTile(rd.tileId, bestIdx);
      }
    };

    const finishRackDrag = (ev: PointerEvent) => {
      const rd = rackDragRef.current;
      if (!rd || rd.pointerId !== ev.pointerId) return;

      rackDragCleanupRef.current?.();

      const droppedOnFelt = rackDropOnFeltRef.current;
      rackDropOnFeltRef.current = false;
      setRackDropOnFelt(false);

      if (rd.moved && droppedOnFelt) {
        const pt = toLogicalCoords(ev.clientX, ev.clientY);
        const btnEl = rackButtonRefs.current.get(rd.tileId);
        if (btnEl) {
          btnEl.style.transition = '';
          btnEl.style.transform = '';
        }
        handleDropFromRackAt(rd.tileId, pt.x, pt.y);
        window.setTimeout(() => {
          suppressRackClickRef.current = false;
        }, 60);
      } else if (rd.moved) {
        const finalOffset = syncDraggedTileVisual();
        if (finalOffset) {
          rackDropSettleRef.current = {
            tileId: rd.tileId,
            tx: finalOffset.tx,
            ty: finalOffset.ty,
            tiltDeg: rd.tiltDeg,
          };
        }
        soundEngine.playDominoClack(0, 0.45, stateRef.current.finishId);
        window.setTimeout(() => {
          suppressRackClickRef.current = false;
        }, 60);
      }

      rackDragRef.current = null;
      setDraggingRackTileId(null);
    };

    window.addEventListener('pointermove', handleWindowMove);
    window.addEventListener('pointerup', finishRackDrag);
    window.addEventListener('pointercancel', finishRackDrag);
    rackDragCleanupRef.current = () => {
      window.removeEventListener('pointermove', handleWindowMove);
      window.removeEventListener('pointerup', finishRackDrag);
      window.removeEventListener('pointercancel', finishRackDrag);
      rackDragCleanupRef.current = null;
    };
  };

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
    <div className="space-y-2.5 sm:space-y-3">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {`${activeSeatMeta.label} · ${activeRack.length} bones${chainAnalysis.endValues.length > 0 ? ` · open ${chainAnalysis.endValues.join(', ')}` : ''}`}
      </div>
      {/* Editorial Top Setup & Status Bar — hidden during active Mexican Train matches (accessible via Freeform Sandbox) */}
      {!showMtRulesBoard && (
      <div className="flex flex-col gap-2.5 border-b border-[#FAF7F0]/10 pb-2.5 lg:flex-row lg:items-end lg:justify-between">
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
                  onClick={() => {
                    if (m.id === 'mexican-train') {
                      setMtRulesView(true);
                    } else if (m.id === 'draw' || m.id === 'block' || m.id === 'all-fives') {
                      setClassicRulesView(true);
                    }
                    setTableState((prev) => ({
                      ...prev,
                      scoringMode: m.id,
                    }));
                  }}
                  className="rr-seg-item min-h-[34px] px-2.5 text-xs font-medium"
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Unboxed Status Readout & Live Table Trigger (sandbox counts hidden during active scored match boards) */}
        {!showMtRulesBoard && (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#DED6C6] tabular-nums">
            {!showClassicRulesBoard && (
              <>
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
                {tableState.scoringMode === 'mexican-train' && !mtRulesView && !liveDominoRoom && (
                  <button
                    type="button"
                    onClick={() => setMtRulesView(true)}
                    className="rr-btn-secondary min-h-[32px] whitespace-nowrap px-2.5 py-1 text-xs"
                  >
                    Mexican Train Rules
                  </button>
                )}
                {isClassicMode && !classicRulesView && !showMtRulesBoard && (
                  <button
                    type="button"
                    onClick={() => setClassicRulesView(true)}
                    className="rr-btn-secondary min-h-[32px] whitespace-nowrap px-2.5 py-1 text-xs"
                  >
                    Back to Game
                  </button>
                )}
              </>
            )}
            {onOpenLiveDominoLobby && (
              <button
                type="button"
                data-testid="domino-live-table-btn"
                onClick={onOpenLiveDominoLobby}
                className="rr-btn-primary inline-flex min-h-[32px] items-center gap-1.5 whitespace-nowrap px-3 py-1 text-xs font-medium"
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Live Table</span>
              </button>
            )}
          </div>
        )}
      </div>
      )}

      {/* Inline confirm banner when switching sets with tiles already in play */}
      {pendingSetConfirm && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#C89B54]/45 bg-black/55 px-4 py-2.5 text-xs text-[#FAF7F0] backdrop-blur-sm"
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
      {showMtRulesBoard ? (
        <TableFrame
          theme={tableTheme}
          ariaLabel="Mexican Train domino parlor table"
          onFeltContextMenu={(e) =>
            openFeltContextMenu(e, {
              title: 'Mexican Train',
              subtitle: 'Domino Table',
              showFeltSwatches: true,
              actions: [
                {
                  id: 'reset-view',
                  label: 'Reset View',
                  icon: 'reset',
                  onSelect: () =>
                    document.getElementById('tabletop')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
                },
              ],
            })
          }
        >
          <MexicanTrainBoard
            isActive={isActive}
            setId={tableState.setId}
            finishId={tableState.finishId}
            tableTheme={tableTheme}
            parlorIdentity={parlorIdentity}
            liveRoomCode={liveDominoRoomCode}
            liveRoom={liveDominoRoom}
            liveSeatDocs={liveDominoSeatDocs}
            liveBoneyard={liveDominoBoneyard}
            liveSyncError={liveDominoSyncError}
            onRetryLiveSync={onRetryLiveDominoSync}
            onOpenLiveLobby={onOpenLiveDominoLobby}
            onLeaveLiveRoom={onLeaveLiveDominoRoom}
            onSwitchToSandbox={
              liveDominoRoom || liveDominoRoomCode ? undefined : () => setMtRulesView(false)
            }
            onLogEvent={onLogEvent}
            registerGamepadActions={registerGamepadActions}
          />
        </TableFrame>
      ) : showClassicRulesBoard ? (
        <TableFrame
          theme={tableTheme}
          ariaLabel="Classic domino rules parlor table"
          onFeltContextMenu={(e) =>
            openFeltContextMenu(e, {
              title: 'Classic Dominoes',
              subtitle: 'Domino Table',
              showFeltSwatches: true,
              actions: [
                {
                  id: 'reset-view',
                  label: 'Reset View',
                  icon: 'reset',
                  onSelect: () =>
                    document.getElementById('tabletop')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
                },
              ],
            })
          }
        >
          <ClassicDominoBoard
            isActive={isActive}
            mode={tableState.scoringMode as ClassicDominoMode}
            setId={tableState.setId}
            finishId={tableState.finishId}
            tableTheme={tableTheme}
            onSwitchToSandbox={() => setClassicRulesView(false)}
            onLogEvent={onLogEvent}
            registerGamepadActions={registerGamepadActions}
          />
        </TableFrame>
      ) : (
      <>
      <TableFrame
        theme={tableTheme}
        ariaLabel="Interactive domino parlor table"
        onFeltContextMenu={(e) =>
          openFeltContextMenu(e, {
            title: 'Domino Table',
            subtitle: 'Parlor Felt',
            showFeltSwatches: true,
            actions: [
              {
                id: 'reset-view',
                label: 'Reset View',
                icon: 'reset',
                onSelect: () =>
                  document.getElementById('tabletop')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
              },
            ],
          })
        }
      >
        {/* Felt Action Bar */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#FAF7F0]/10 pb-2">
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
            <div ref={drawMenuRef} className="relative z-40">
              <button
                type="button"
                aria-expanded={drawMenuOpen}
                data-testid="domino-patterns-btn"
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
                  style={
                    drawMenuPlacement.shiftX
                      ? { transform: `translateX(${drawMenuPlacement.shiftX}px)` }
                      : undefined
                  }
                  className={`absolute ${
                    drawMenuPlacement.align === 'left' ? 'left-0' : 'right-0'
                  } top-full z-50 mt-1.5 w-48 max-w-[calc(100vw-2.5rem)] rounded-lg border border-[#C89B54]/55 bg-[#0C0D10]/[0.97] p-1.5 shadow-[0_22px_50px_rgba(0,0,0,0.86)] ring-1 ring-inset ring-[#FAF7F0]/[0.06]`}
                >
                  {PATTERN_OPTIONS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      role="menuitem"
                      onClick={() => handleLoadPattern(p.id)}
                      className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs font-medium text-[#F3ECE0] hover:bg-[#C89B54]/22 hover:text-[#FAF7F0]"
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
          className={`relative w-full h-[clamp(230px,calc(100dvh-535px),480px)] min-h-[230px] overflow-hidden rounded-xl border shadow-[inset_0_8px_28px_rgba(0,0,0,0.44)] transition-all touch-none select-none ${
            rackDropOnFelt
              ? 'border-[#F4D898] ring-2 ring-[#F4D898]/80 shadow-[inset_0_0_40px_rgba(244,216,152,0.18)]'
              : 'border-[#C89B54]/30'
          } ${
            toolMode === 'trace' ? 'cursor-crosshair' : 'cursor-default'
          }`}
        >
          {rackDropOnFelt && (
            <span className="pointer-events-none absolute left-1/2 top-3 z-30 -translate-x-1/2 rounded border border-[#D4AB60]/80 bg-[#0B0B0D]/78 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F4D898] shadow backdrop-blur-md">
              Release to Place Tile
            </span>
          )}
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
                aria-label={formatDominoAriaLabel({
                  a: tile.tile.a,
                  b: tile.tile.b,
                  faceUp: tile.faceUp,
                  posture: tile.posture,
                  selected: selectedTileId === tile.tile.id,
                })}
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
                <div
                  className={
                    !reducedMotion && feltImpact?.landedId === tile.tile.id
                      ? 'domino-drop-settle relative'
                      : !reducedMotion && feltImpact?.sympathyId === tile.tile.id
                        ? 'domino-sympathy-jostle relative'
                        : 'relative'
                  }
                >
                  {!reducedMotion && feltImpact?.landedId === tile.tile.id && (
                    <span
                      aria-hidden="true"
                      className="felt-compression-pulse pointer-events-none absolute left-1/2 top-1/2 h-9 w-9 rounded-full border border-black/30 bg-black/15"
                    />
                  )}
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
              </div>
            );
          })}

          {/* Subtle dust & felt-compression puffs during toppling cascades */}
          {!reducedMotion && topplePuffs.map((puff) => (
            <div
              key={puff.id}
              aria-hidden="true"
              className="pointer-events-none absolute z-30"
              style={{
                left: boardGeom.offsetX + puff.x * boardGeom.scale,
                top: boardGeom.offsetY + puff.y * boardGeom.scale,
              }}
            >
              <span className="domino-puff-ring absolute left-0 top-0 h-11 w-11 rounded-full border border-[#EFE2C2]/45 bg-[radial-gradient(circle,rgba(235,222,190,0.22)_0%,transparent_70%)]" />
              <span
                className="domino-puff-mote absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-[#EFE2C2]/65"
                style={{ '--puff-dx': '-15px', '--puff-dy': '-11px' } as React.CSSProperties}
              />
              <span
                className="domino-puff-mote absolute left-0 top-0 h-1 w-1 rounded-full bg-[#E6C580]/70"
                style={{ '--puff-dx': '16px', '--puff-dy': '-9px' } as React.CSSProperties}
              />
              <span
                className="domino-puff-mote absolute left-0 top-0 h-1 w-1 rounded-full bg-[#EFE2C2]/55"
                style={{ '--puff-dx': '8px', '--puff-dy': '13px' } as React.CSSProperties}
              />
            </div>
          ))}

          {/* Face-Down Boneyard Scatter Overlay Basin */}
          {boneyardOpen && (
            <div
              role="dialog"
              aria-label="The Boneyard concealed tile scatter"
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute inset-2 sm:inset-4 z-50 flex flex-col overflow-hidden rounded-xl border border-[#C89B54]/50 bg-[#0C0D10]/[0.95] shadow-[0_24px_56px_rgba(0,0,0,0.86)]"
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

        </div>
      </TableFrame>

      {/* External Selected Tile Bench (zero overlap on the baize felt & zero layout jump) */}
      <section
        aria-label="Selected domino controls"
        className={`flex min-h-[50px] flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs transition-colors ${
          selectedTile
            ? 'border-[#C89B54]/50 bg-black/48 shadow-[0_10px_24px_rgba(0,0,0,0.42)] backdrop-blur-sm'
            : 'border-[#C89B54]/20 bg-black/32 backdrop-blur-sm'
        }`}
      >
        {selectedTile ? (
          <>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[11px] font-semibold text-[#F4D898] tabular-nums pr-1">
                Tile {selectedTile.tile.a}·{selectedTile.tile.b}
              </span>
              <span aria-hidden="true" className="text-[#C89B54]/35">·</span>
              <span className="text-[11px] text-[#B9B0A0] capitalize">
                {selectedTile.posture}{selectedTile.faceUp ? '' : ' · Face-down'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => rotateSelected(e.shiftKey ? -15 : -45)}
                title="Rotate left 45° (Shift for 15°, Q for -15°)"
                className="rr-btn-ghost min-h-[34px] px-2.5 text-[11px]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>−45°</span>
              </button>
              <button
                type="button"
                onClick={(e) => rotateSelected(e.shiftKey ? 15 : 45)}
                title="Rotate right 45° (Shift for 15°, R or E)"
                className="rr-btn-ghost min-h-[34px] px-2.5 text-[11px]"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>+45°</span>
              </button>
              <button
                type="button"
                onClick={() => rotateSelected(90)}
                className="rr-btn-ghost min-h-[34px] px-2.5 text-[11px]"
              >
                +90°
              </button>
              <button
                type="button"
                onClick={flipSelected}
                title="Flip face-up / face-down (F)"
                className="rr-btn-ghost min-h-[34px] px-2.5 text-[11px]"
              >
                <FlipVertical2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Flip</span>
              </button>
              <button
                type="button"
                onClick={togglePostureSelected}
                title="Stand domino upright or lay flat (U)"
                className="rr-btn-ghost min-h-[34px] px-2.5 text-[11px]"
              >
                <ArrowUpFromLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{selectedTile.posture === 'standing' ? 'Lay Flat' : 'Stand Up'}</span>
              </button>

              {selectedTile.posture === 'standing' && (
                <button
                  type="button"
                  disabled={isToppling}
                  onClick={() => triggerTopple(selectedTile.tile.id)}
                  className="rr-btn-primary min-h-[34px] px-3 text-[11px]"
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
                  className={`rr-btn-ghost min-h-[34px] px-2.5 text-[11px] ${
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
                className="rr-btn-ghost min-h-[34px] px-2.5 text-[11px]"
              >
                <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
                <span>To Rack</span>
              </button>
              <button
                type="button"
                onClick={() => returnTileToBoneyard(selectedTile.tile.id)}
                className="rr-btn-ghost min-h-[34px] px-2.5 text-[11px]"
              >
                Box
              </button>
              <button
                type="button"
                onClick={() => setSelectedTileId(null)}
                aria-label="Clear tile selection"
                title="Clear selection (Esc)"
                className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-md text-[#B8B0A0] hover:bg-[#FAF7F0]/10 hover:text-[#FAF7F0] transition-colors"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex w-full flex-wrap items-center justify-between gap-2 text-[11px] text-[#BEB5A4]">
            <span>
              Tap any tile on the felt for rotate, flip, stand, or box controls · Double-tap a tile to flip or topple
            </span>
            <span className="hidden sm:inline text-[#9E9585]">
              Hold Alt while dragging to bypass snap · Q / E rotate · F flip · U stand
            </span>
          </div>
        )}
      </section>

      {/* Private Carved-Walnut Player Racks */}
      <section
        aria-label="Private domino racks"
        className="rounded-xl border border-[#C89B54]/28 bg-black/40 p-3 sm:p-3.5 shadow-[0_14px_30px_rgba(0,0,0,0.42)] backdrop-blur-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FAF7F0]/10 pb-2">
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
              data-testid="freeform-rack-view-toggle"
              disabled={activeRack.length === 0 || activeRackConcealed}
              onClick={() => setRackViewOpen(true)}
              className="rr-btn-secondary inline-flex min-h-[36px] items-center gap-1.5 px-3 text-xs disabled:opacity-45"
            >
              <Maximize2 className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
              <span>Rack View</span>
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

        {/* Wooden Rack Tray with Carved Slotted Channel */}
        <div className="relative mt-2 min-h-[88px] rounded-lg border border-[#C89B54]/22 bg-[#160D07]/78 px-3 pt-2.5 pb-3 shadow-[inset_0_4px_14px_rgba(0,0,0,0.68)]">
          {activeRack.length > 0 && !activeRackConcealed && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 bottom-7 h-[5px] rounded-full bg-[#070402] shadow-[inset_0_2px_3px_rgba(0,0,0,0.95),0_1px_0_rgba(214,172,102,0.24)]"
            />
          )}
          {activeRack.length === 0 ? (
            <div className="flex h-[62px] items-center justify-center text-xs text-[#BFB6A6]">
              {activeSeatMeta.label} has no tiles—draw from the boneyard or return a tile from the felt.
            </div>
          ) : activeRackConcealed ? (
            <div className="flex flex-col items-center justify-center gap-2 py-1">
              <div className="flex flex-wrap items-center justify-center gap-2">
                {activeRack.map((t) => (
                  <DominoTileVisual
                    key={t.id}
                    tile={t}
                    finishId={tableState.finishId}
                    faceUp={false}
                    widthPx={isDesktopViewport ? (isCompactDesktopHeight ? 36 : 42) : 34}
                    heightPx={isDesktopViewport ? (isCompactDesktopHeight ? 72 : 84) : 68}
                  />
                ))}
              </div>
              <p className="text-[11px] text-[#C8B998]">
                Hand concealed for pass-and-play · Select Reveal Hand to inspect or play tiles
              </p>
            </div>
          ) : (
            <div className="relative z-10 space-y-2.5">
              <div
                ref={rackGridRef}
                className="relative flex flex-wrap items-end justify-center sm:justify-start"
                style={{ rowGap: '14px' }}
              >
                {activeRack.map((t, idx) => {
                  const isBeingDragged = draggingRackTileId === t.id;
                  const isInverted = Boolean(rackInvertedIds[t.id]);
                  const nextTile = idx < activeRack.length - 1 ? activeRack[idx + 1] : null;
                  const isLinkedToNext = Boolean(
                    nextTile && rackChainAnalysis.linkedPairs[getRackPairKey(t.id, nextTile.id)]
                  );
                  const linkInfo = rackChainAnalysis.tileLinks[t.id];
                  const tileInChain = Boolean(linkInfo?.isLinked);
                  return (
                    <div
                      key={t.id}
                      ref={(el) => {
                        if (el) {
                          rackSlotRefs.current.set(t.id, el);
                        } else {
                          rackSlotRefs.current.delete(t.id);
                        }
                      }}
                      className={`relative flex items-center ${isBeingDragged ? 'z-30' : 'z-10'}`}
                      style={{
                        marginRight: nextTile ? (isLinkedToNext ? '5px' : '15px') : '0px',
                      }}
                    >
                      {isBeingDragged && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-[7px] border border-dashed border-[#D4AB60]/65 bg-[#090503]/70 shadow-[inset_0_3px_10px_rgba(0,0,0,0.85)]"
                        />
                      )}
                      <button
                        ref={(el) => {
                          if (el) {
                            rackButtonRefs.current.set(t.id, el);
                          } else {
                            rackButtonRefs.current.delete(t.id);
                          }
                        }}
                        type="button"
                        onPointerDown={(e) => handleRackPointerDown(e, t.id)}
                        onContextMenu={(e) => {
                          e.preventDefault();
                          toggleRackTileInvert(t.id);
                        }}
                        onKeyDown={(e) => {
                          if ((e.shiftKey || e.altKey) && e.key === 'ArrowLeft') {
                            e.preventDefault();
                            moveRackTile(t.id, idx - 1);
                          } else if ((e.shiftKey || e.altKey) && e.key === 'ArrowRight') {
                            e.preventDefault();
                            moveRackTile(t.id, idx + 1);
                          } else if (e.key === 'r' || e.key === 'R' || e.key === 'f' || e.key === 'F') {
                            e.preventDefault();
                            toggleRackTileInvert(t.id);
                          }
                        }}
                        onClick={() => {
                          if (suppressRackClickRef.current) {
                            suppressRackClickRef.current = false;
                            return;
                          }
                          handlePlayFromRack(t);
                        }}
                        aria-label={formatDominoAriaLabel({
                          a: isInverted ? t.b : t.a,
                          b: isInverted ? t.a : t.b,
                          linkedTo: linkInfo?.prevLabel ?? null,
                          selected: isBeingDragged,
                        })}
                        title={`Click to play ${isInverted ? `${t.b}·${t.a}` : `${t.a}·${t.b}`} · Drag to reorder · Right-click to turn 180°`}
                        className={`group relative block touch-none select-none rounded-[7px] ${
                          isBeingDragged
                            ? 'cursor-grabbing ring-2 ring-[#F2C974] shadow-[0_18px_34px_rgba(0,0,0,0.82)]'
                            : tileInChain
                              ? 'cursor-grab ring-1 ring-[#D4AB60]/45 transition-transform duration-150 hover:-translate-y-1.5 focus-visible:-translate-y-1.5'
                              : 'cursor-grab transition-transform duration-150 hover:-translate-y-1.5 focus-visible:-translate-y-1.5'
                        }`}
                      >
                        <div
                          className={`transition-transform duration-150 ${
                            isInverted ? 'rotate-180' : ''
                          }`}
                        >
                          <DominoTileVisual
                            tile={t}
                            finishId={tableState.finishId}
                            faceUp
                            lifted={isBeingDragged}
                            widthPx={isDesktopViewport ? (isCompactDesktopHeight ? 38 : 46) : 36}
                            heightPx={isDesktopViewport ? (isCompactDesktopHeight ? 76 : 92) : 72}
                          />
                        </div>
                      </button>

                      {/* Preserved antique-brass chain clasp from Rack View */}
                      {isLinkedToNext && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -right-[8px] top-1/2 z-20 flex h-3 w-[11px] -translate-y-1/2 items-center justify-center"
                        >
                          <span className="h-[1.5px] w-full bg-gradient-to-r from-[#A57A36]/75 via-[#F2D38D] to-[#A57A36]/75" />
                          <span className="absolute h-[5.5px] w-[5.5px] rotate-45 rounded-[1px] border border-[#6E4E1B] bg-gradient-to-br from-[#F7DFA4] via-[#CFA04A] to-[#8C6322] shadow-sm" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {activeRack.length >= 1 && (
                <p className="text-[11px] text-[#A89E8B]">
                  Tap or drag a tile onto the felt to play · Drag sideways to arrange (Shift+←/→) · Right-click or R to turn 180°
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Optional Parlor Scorepad & Mexican Train Markers */}
      {tableState.scoringMode !== 'freeform' && (
        <section
          aria-label="Domino ledger and optional scoring"
          className="rounded-xl border border-[#C89B54]/24 bg-black/36 p-3.5 sm:p-4 backdrop-blur-sm"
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
                      ? 'border-[#C89B54]/55 bg-[#C89B54]/12'
                      : 'border-[#FAF7F0]/10 bg-black/28'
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
      </>
      )}

      {!showMtRulesBoard && !showClassicRulesBoard && (
        <DominoRackView
          isOpen={rackViewOpen}
          onClose={() => setRackViewOpen(false)}
          tableTheme={tableTheme}
          finishId={tableState.finishId}
          tiles={activeRack}
          invertedIds={rackInvertedIds}
          openEnds={chainAnalysis.endValues}
          brokenPairKeys={rackBrokenPairKeys}
          isMyTurn
          titleLabel={`${activeSeatMeta.label} · Your Rack`}
          turnStatusLabel={formatRackTurnStatus({
            isMyTurn: true,
            isFreeform: true,
            openEnds: chainAnalysis.endValues,
          })}
          onToggleInvert={toggleRackTileInvert}
          onSetInvertedIds={setRackInvertedIds}
          onBrokenPairKeysChange={setRackBrokenPairKeys}
          onApplyAutoChain={(orderIds, nextInverted) => {
            setRackBrokenPairKeys({});
            setRackInvertedIds(nextInverted);
            setTableState((prev) => ({
              ...prev,
              racks: {
                ...prev.racks,
                [prev.activeSeat]: applyCustomTileOrder(prev.racks[prev.activeSeat] ?? [], orderIds),
              },
            }));
          }}
          onReorderIds={(nextIds) => {
            setTableState((prev) => ({
              ...prev,
              racks: {
                ...prev.racks,
                [prev.activeSeat]: applyCustomTileOrder(prev.racks[prev.activeSeat] ?? [], nextIds),
              },
            }));
          }}
          onSortByPips={() => {
            setRackBrokenPairKeys({});
            setTableState((prev) => ({
              ...prev,
              racks: {
                ...prev.racks,
                [prev.activeSeat]: applyCustomTileOrder(
                  prev.racks[prev.activeSeat] ?? [],
                  sortRackTilesByPips(prev.racks[prev.activeSeat] ?? [])
                ),
              },
            }));
          }}
          onGroupDoubles={() => {
            setRackBrokenPairKeys({});
            setTableState((prev) => ({
              ...prev,
              racks: {
                ...prev.racks,
                [prev.activeSeat]: applyCustomTileOrder(
                  prev.racks[prev.activeSeat] ?? [],
                  groupRackTilesWithDoublesFirst(prev.racks[prev.activeSeat] ?? [])
                ),
              },
            }));
          }}
          registerGamepadActions={registerGamepadActions}
        />
      )}
    </div>
  );
};
