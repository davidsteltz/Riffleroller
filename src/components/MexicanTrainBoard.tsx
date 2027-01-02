import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  DoorOpen,
  Layers,
  Link2,
  Maximize2,
  Play,
  RotateCcw,
  Undo2,
  Users,
  X,
} from 'lucide-react';
import { DominoTileVisual } from './DominoVisual';
import { formatDominoAriaLabel } from '../engine/brailleAccessibility';
import {
  getTilePipSum,
  type DominoFinishId,
  type DominoSetId,
  type DominoTileSpec,
} from '../engine/dominoEngine';
import {
  MT_SEAT_META,
  MT_SEAT_ORDER,
  applyMtDrawTile,
  applyMtPassTurn,
  applyMtPlayRun,
  applyMtPlayTile,
  canTileMatchPip,
  createMexicanTrainMatch,
  decideMtBotMove,
  doTilesSharePip,
  getArrangedRackRunExtension,
  getLegalMtMoves,
  getMtHandPipTotal,
  getMtMatchLeaders,
  getMtRunTrainEndpoints,
  getMtTrainLabel,
  getTrainOpenPip,
  sortDominoesIntoChains,
  startNextMexicanTrainRound,
  type MtSeat,
  type MtState,
  type MtTrainId,
} from '../engine/mexicanTrainEngine';
import {
  advanceMtRoundOrMatch,
  finalizeScoringByHost,
  fulfillMtDrawByHost,
  requestMtDraw,
  runMtHostBotStep,
  submitMtPass,
  submitMtPlayRun,
  submitMtPlayTile,
} from '../engine/liveMexicanTrain';
import {
  findDominoUserSeat,
  getDominoSetLabelShort,
  getOrderedSeatsFromPerspective,
  hydrateMtStateFromRoom,
  type LiveDominoRoomDoc,
  type LiveDominoSeatDoc,
} from '../engine/liveMexicanTrainModel';
import type { ParlorUserIdentity } from '../engine/parlorAuth';
import { soundEngine } from '../engine/soundEngine';
import { hapticsEngine } from '../engine/hapticsEngine';
import {
  loadMexicanTrainSession,
  saveMexicanTrainSession,
} from '../engine/sessionStorage';
import { GameplayTableHud, HudControlButton, HudDot } from './GameplayTableHud';
import { getMexicanTrainHudSummary } from '../engine/gameplayHudModel';
import { SteamTrainCelebration } from './SteamTrainCelebration';
import { MexicanTrainTrack, type MtTrackLayout } from './MexicanTrainTrack';
import { ChampionFireworksBanner } from './ChampionFireworksBanner';
import { DominoRackView } from './DominoRackView';
import { BidiName } from './BidiName';
import {
  formatRackTurnStatus,
  groupRackTilesWithDoublesFirst,
  sortRackTilesByPips,
} from '../engine/dominoRackModel';
import type { TableThemeId } from '../engine/tableThemes';

const MT_TRACK_LAYOUT_STORAGE_KEY = 'riffleroller-mt-track-layout-v1';

function loadMtTrackLayout(): MtTrackLayout {
  try {
    const raw = window.localStorage.getItem(MT_TRACK_LAYOUT_STORAGE_KEY);
    return raw === 'wrap' ? 'wrap' : 'follow';
  } catch {
    return 'follow';
  }
}

interface MexicanTrainBoardProps {
  isActive: boolean;
  setId: DominoSetId;
  finishId: DominoFinishId;
  tableTheme?: TableThemeId;
  parlorIdentity?: ParlorUserIdentity | null;
  liveRoomCode?: string | null;
  liveRoom?: LiveDominoRoomDoc | null;
  liveSeatDocs?: Partial<Record<MtSeat, LiveDominoSeatDoc | null>>;
  liveBoneyard?: DominoTileSpec[];
  liveSyncError?: string | null;
  onRetryLiveSync?: () => void;
  onOpenLiveLobby?: () => void;
  onLeaveLiveRoom?: () => void;
  onSwitchToSandbox?: () => void;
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

const RACK_TILE_W_SM = 40;
const RACK_TILE_H_SM = 80;
const RACK_TILE_W_LG = 48;
const RACK_TILE_H_LG = 96;

/** Miniature cast-brass locomotive token for Mexican Train communal track & open-train markers */
const BrassLocomotiveToken: React.FC<{ variant: 'communal' | 'open'; className?: string }> = ({
  variant,
  className = '',
}) => (
  <svg
    viewBox="0 0 28 16"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id={`mt-loco-${variant}`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={variant === 'open' ? '#F8B9A8' : '#FAE3A6'} />
        <stop offset="52%" stopColor={variant === 'open' ? '#D4644E' : '#C89B54'} />
        <stop offset="100%" stopColor={variant === 'open' ? '#7D281A' : '#6E4C16'} />
      </linearGradient>
    </defs>
    {/* Smokestack & boiler */}
    <path
      d="M5 10.5 V4.5 H11.5 V6.2 H18.2 V3.4 H20.8 V6.2 H22.4 L25 9.2 V10.5 Z"
      fill={`url(#mt-loco-${variant})`}
      stroke={variant === 'open' ? '#4C140C' : '#3C2709'}
      strokeWidth="0.9"
      strokeLinejoin="round"
    />
    {/* Cab window */}
    <rect x="6.7" y="6" width="3" height="2.3" rx="0.4" fill="#18120B" opacity="0.72" />
    {/* Brass cowcatcher & chassis bar */}
    <line x1="4" y1="11" x2="25.5" y2="11" stroke={variant === 'open' ? '#F6C2B4' : '#F4D898'} strokeWidth="1" strokeLinecap="round" />
    {/* Wheels */}
    <circle cx="8.2" cy="12.7" r="2.1" fill="#2A1C0C" stroke={variant === 'open' ? '#F4A696' : '#E6C276'} strokeWidth="0.9" />
    <circle cx="14.5" cy="12.7" r="2.1" fill="#2A1C0C" stroke={variant === 'open' ? '#F4A696' : '#E6C276'} strokeWidth="0.9" />
    <circle cx="20.4" cy="13.1" r="1.65" fill="#2A1C0C" stroke={variant === 'open' ? '#F4A696' : '#E6C276'} strokeWidth="0.85" />
  </svg>
);

function sortRack(
  hand: readonly DominoTileSpec[],
  mode: 'pips' | 'suit' | 'chains',
  preferredStartPips: readonly number[] = []
): DominoTileSpec[] {
  if (mode === 'chains') {
    return sortDominoesIntoChains(hand, preferredStartPips);
  }
  return [...hand].sort((x, y) => {
    if (mode === 'pips') {
      const diff = getTilePipSum(y) - getTilePipSum(x);
      return diff !== 0 ? diff : y.a - x.a;
    }
    const maxDiff = Math.max(y.a, y.b) - Math.max(x.a, x.b);
    if (maxDiff !== 0) return maxDiff;
    return Math.min(y.a, y.b) - Math.min(x.a, x.b);
  });
}

function playCascadingRunClacks(count: number, finishId: DominoFinishId, intensity = 0.72): void {
  const clamped = Math.max(1, Math.min(count, 10));
  for (let i = 0; i < clamped; i += 1) {
    const pitchMult = 0.94 + Math.min(i, 7) * 0.045;
    if (i === 0) {
      soundEngine.playDominoClack(0, intensity, finishId, pitchMult);
    } else {
      window.setTimeout(() => {
        soundEngine.playDominoClack(0, Math.max(0.42, intensity - 0.05), finishId, pitchMult);
      }, i * 68);
    }
  }
}

export const MexicanTrainBoard: React.FC<MexicanTrainBoardProps> = ({
  isActive,
  setId,
  finishId,
  tableTheme = 'emerald',
  parlorIdentity,
  liveRoomCode = null,
  liveRoom,
  liveSeatDocs,
  liveBoneyard = [],
  liveSyncError = null,
  onRetryLiveSync,
  onOpenLiveLobby,
  onLeaveLiveRoom,
  onSwitchToSandbox,
  onLogEvent,
  registerGamepadActions,
}) => {
  const isLive = Boolean(liveRoom);
  const isConnectingLive = Boolean(liveRoomCode && !liveRoom);
  const myLiveSeat = useMemo(
    () => (liveRoom && parlorIdentity ? findDominoUserSeat(liveRoom.seats, parlorIdentity.uid) : null),
    [liveRoom, parlorIdentity]
  );
  const isHost = Boolean(liveRoom && parlorIdentity && liveRoom.hostUid === parlorIdentity.uid);
  const perspectiveSeat: MtSeat = isLive ? myLiveSeat ?? 'south' : 'south';

  // Local solo state (zero sign-in required, persisted across refreshes)
  const initialSavedMtRef = useRef<ReturnType<typeof loadMexicanTrainSession> | undefined>(
    undefined
  );
  if (initialSavedMtRef.current === undefined) {
    initialSavedMtRef.current = loadMexicanTrainSession();
  }
  const [soloState, setSoloState] = useState<MtState>(
    () => initialSavedMtRef.current?.state ?? createMexicanTrainMatch({ setId })
  );
  const [runQueue, setRunQueue] = useState<string[]>([]);
  const [arrangeMode, setArrangeMode] = useState(false);
  const [arrangeSelectedId, setArrangeSelectedId] = useState<string | null>(null);
  const [hudExpanded, setHudExpanded] = useState(false);
  const [rackViewOpen, setRackViewOpen] = useState(false);
  const [draggingTileId, setDraggingTileId] = useState<string | null>(null);
  const [dragHoverTrainId, setDragHoverTrainId] = useState<MtTrainId | null>(null);
  const [celebration, setCelebration] = useState<{
    winnerName: string;
    roundNumber: number;
    isMatchComplete: boolean;
  } | null>(null);
  const [championBannerOpen, setChampionBannerOpen] = useState(false);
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
  const pendingChampionAfterTrainRef = useRef(false);
  const lastCelebratedKeyRef = useRef<string | null>(
    (() => {
      const s = initialSavedMtRef.current?.state;
      if (
        s &&
        (s.phase === 'round_complete' || s.phase === 'match_complete') &&
        s.lastRoundSummary &&
        !s.lastRoundSummary.blocked &&
        s.lastRoundSummary.winnerSeat
      ) {
        return `solo-r${s.roundNumber}-${s.lastRoundSummary.winnerSeat}`;
      }
      return null;
    })()
  );
  const lastCelebratedMatchKeyRef = useRef<string | null>(
    (() => {
      const s = initialSavedMtRef.current?.state;
      if (s && s.phase === 'match_complete') {
        return `solo-match-${s.roundNumber}-${s.enginePip}`;
      }
      return null;
    })()
  );
  const [rackSortMode, setRackSortMode] = useState<'pips' | 'suit' | 'chains'>(
    () => initialSavedMtRef.current?.rackSortMode ?? 'pips'
  );
  const [customHandOrder, setCustomHandOrder] = useState<string[]>(
    () => initialSavedMtRef.current?.customHandOrder ?? []
  );
  const [rackInvertedIds, setRackInvertedIds] = useState<Record<string, boolean>>({});
  const [rackBrokenPairKeys, setRackBrokenPairKeys] = useState<Record<string, boolean>>({});
  const [dragGhostPos, setDragGhostPos] = useState<{ x: number; y: number; tile: DominoTileSpec } | null>(null);
  const [doubleBlankFifty, setDoubleBlankFifty] = useState<boolean>(
    () => initialSavedMtRef.current?.state.options.doubleBlankFifty ?? false
  );
  const [allowChainRuns, setAllowChainRuns] = useState<boolean>(
    () => Boolean(initialSavedMtRef.current?.state.options.allowChainRuns)
  );
  const [trackLayout, setTrackLayout] = useState<MtTrackLayout>(loadMtTrackLayout);
  const [targetTrainIdx, setTargetTrainIdx] = useState(0);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const botStepTimerRef = useRef<number | null>(null);
  const hostWorkInFlightRef = useRef(false);
  const rackDragCleanupRef = useRef<(() => void) | null>(null);
  const suppressRackClickRef = useRef(false);
  const rackDragRef = useRef<{
    tileId: string;
    pointerId: number;
    startX: number;
    startY: number;
    moved: boolean;
    lastSwapAt: number;
    playable: boolean;
  } | null>(null);

  // Persist solo Mexican Train progress safely so refreshes never drop the match
  useEffect(() => {
    saveMexicanTrainSession({ state: soloState, rackSortMode, customHandOrder });
  }, [soloState, rackSortMode, customHandOrder]);

  useEffect(() => {
    try {
      window.localStorage.setItem(MT_TRACK_LAYOUT_STORAGE_KEY, trackLayout);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [trackLayout]);

  // Sync solo set changes only when user switches set cleanly outside a live room
  const prevSetIdRef = useRef<DominoSetId>(setId);
  useEffect(() => {
    if (isLive) {
      prevSetIdRef.current = setId;
      return;
    }
    if (prevSetIdRef.current !== setId) {
      prevSetIdRef.current = setId;
      setSoloState(createMexicanTrainMatch({ setId, doubleBlankFifty, allowChainRuns }));
      setRunQueue([]);
      setArrangeSelectedId(null);
    }
  }, [setId, isLive, doubleBlankFifty, allowChainRuns]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (botStepTimerRef.current !== null) window.clearTimeout(botStepTimerRef.current);
      rackDragCleanupRef.current?.();
    };
  }, []);

  const state: MtState = useMemo(() => {
    if (liveRoom) {
      return hydrateMtStateFromRoom(liveRoom, liveSeatDocs ?? {}, liveBoneyard);
    }
    return soloState;
  }, [liveRoom, liveSeatDocs, liveBoneyard, soloState]);

  const chainRunsEnabled = Boolean(state.options.allowChainRuns);
  const selectedTileId = runQueue[0] ?? null;

  const preferredChainStartPips = useMemo(() => {
    const ownPip = getTrainOpenPip(state.trains[perspectiveSeat], state.enginePip);
    const mexPip = getTrainOpenPip(state.trains.mexican, state.enginePip);
    return [ownPip, mexPip];
  }, [state.trains, perspectiveSeat, state.enginePip]);

  const myHand = useMemo(() => {
    const rawHand = state.hands[perspectiveSeat] ?? [];
    if (customHandOrder.length === 0) {
      return sortRack(rawHand, rackSortMode, preferredChainStartPips);
    }
    const byId = new Map<string, DominoTileSpec>();
    for (const tile of rawHand) byId.set(tile.id, tile);
    const ordered: DominoTileSpec[] = [];
    const seen = new Set<string>();
    for (const id of customHandOrder) {
      const tile = byId.get(id);
      if (tile && !seen.has(id)) {
        ordered.push(tile);
        seen.add(id);
      }
    }
    const extras = rawHand.filter((t) => !seen.has(t.id));
    if (extras.length > 0) {
      ordered.push(...sortRack(extras, rackSortMode, preferredChainStartPips));
    }
    return ordered;
  }, [state.hands, perspectiveSeat, rackSortMode, customHandOrder, preferredChainStartPips]);

  const isMyTurn =
    state.phase === 'playing' &&
    state.turnSeat === perspectiveSeat &&
    (!isLive || myLiveSeat === perspectiveSeat);

  const legalMoves = useMemo(
    () => (isMyTurn ? getLegalMtMoves(state, perspectiveSeat, state.hands[perspectiveSeat]) : []),
    [isMyTurn, state, perspectiveSeat]
  );

  const legalTileIds = useMemo(
    () => new Set(legalMoves.map((m) => m.tileId)),
    [legalMoves]
  );

  const runEndpoints = useMemo(() => {
    if (!isMyTurn || runQueue.length === 0) return [];
    return getMtRunTrainEndpoints(state, perspectiveSeat, runQueue, state.hands[perspectiveSeat]);
  }, [isMyTurn, state, perspectiveSeat, runQueue]);

  const validTrainsForSelected = useMemo(() => {
    if (draggingTileId) {
      const set = new Set<MtTrainId>();
      for (const move of legalMoves) {
        if (move.tileId === draggingTileId) set.add(move.trainId);
      }
      return set;
    }
    return new Set<MtTrainId>(runEndpoints.map((ep) => ep.trainId));
  }, [draggingTileId, legalMoves, runEndpoints]);

  const extendableTileIds = useMemo(() => {
    if (!isMyTurn || !chainRunsEnabled || runQueue.length === 0 || runEndpoints.length === 0) {
      return new Set<string>();
    }
    const used = new Set(runQueue);
    const trailingPips = new Set(runEndpoints.map((ep) => ep.trailingPip));
    const nextIds = new Set<string>();
    for (const tile of myHand) {
      if (used.has(tile.id)) continue;
      for (const pip of trailingPips) {
        if (canTileMatchPip(tile, pip)) {
          nextIds.add(tile.id);
          break;
        }
      }
    }
    return nextIds;
  }, [isMyTurn, chainRunsEnabled, runQueue, runEndpoints, myHand]);

  const arrangedRackExtension = useMemo(() => {
    if (!isMyTurn || !chainRunsEnabled || runQueue.length === 0) return [];
    return getArrangedRackRunExtension(state, perspectiveSeat, myHand, runQueue);
  }, [isMyTurn, chainRunsEnabled, state, perspectiveSeat, myHand, runQueue]);

  const runPreviewChain = useMemo(() => {
    if (runQueue.length === 0) return null;
    if (runEndpoints.length > 0) {
      const primary = runEndpoints[0];
      return primary.steps.map((s) => `${s.matchedPip}·${s.nextOpenPip}`).join(' → ');
    }
    const byId = new Map(myHand.map((t) => [t.id, t]));
    return runQueue
      .map((id) => byId.get(id))
      .filter((t): t is DominoTileSpec => Boolean(t))
      .map((t) => `${t.a}·${t.b}`)
      .join(' → ');
  }, [runQueue, runEndpoints, myHand]);

  // Keep staged run & arrange selection valid when hand or turn changes
  useEffect(() => {
    if (runQueue.length === 0) return;
    const handIds = new Set(myHand.map((t) => t.id));
    if (!isMyTurn || !runQueue.every((id) => handIds.has(id))) {
      setRunQueue([]);
      return;
    }
    if (!chainRunsEnabled && runQueue.length > 1) {
      setRunQueue([runQueue[0]]);
    }
  }, [myHand, runQueue, isMyTurn, chainRunsEnabled]);

  useEffect(() => {
    if (!arrangeSelectedId) return;
    if (!myHand.some((t) => t.id === arrangeSelectedId)) {
      setArrangeSelectedId(null);
    }
  }, [myHand, arrangeSelectedId]);

  useEffect(() => {
    if (!isMyTurn && draggingTileId) {
      setDraggingTileId(null);
      setDragHoverTrainId(null);
    }
  }, [isMyTurn, draggingTileId]);

  // Auto-step SOLO bots smoothly
  useEffect(() => {
    if (isLive || !isActive) return;
    if (soloState.phase !== 'playing' || soloState.turnSeat === 'south') return;

    botStepTimerRef.current = window.setTimeout(() => {
      setSoloState((prev) => {
        if (prev.phase !== 'playing' || prev.turnSeat === 'south') return prev;
        try {
          const action = decideMtBotMove(prev, prev.turnSeat);
          if (action.kind === 'play_run') {
            playCascadingRunClacks(action.tileIds.length, finishId, 0.56);
            return applyMtPlayRun(prev, prev.turnSeat, action.tileIds, action.trainId);
          }
          if (action.kind === 'play') {
            soundEngine.playDominoClack(0, 0.55, finishId);
            return applyMtPlayTile(prev, prev.turnSeat, action.tileId, action.trainId);
          }
          if (action.kind === 'draw') {
            soundEngine.playDominoClack(0, 0.3, finishId);
            return applyMtDrawTile(prev, prev.turnSeat);
          }
          return applyMtPassTurn(prev, prev.turnSeat);
        } catch {
          return prev;
        }
      });
    }, 680);

    return () => {
      if (botStepTimerRef.current !== null) {
        window.clearTimeout(botStepTimerRef.current);
        botStepTimerRef.current = null;
      }
    };
  }, [isLive, isActive, soloState, finishId]);

  // Host automation in LIVE mode: fulfill remote draws, finalize scoring, and step bots
  useEffect(() => {
    if (!isLive || !liveRoom || !isHost || !parlorIdentity || !isActive) return;
    if (hostWorkInFlightRef.current) return;

    const phase = liveRoom.publicState.phase;
    const turnSeat = liveRoom.publicState.turnSeat;

    if (phase === 'awaiting_draw') {
      hostWorkInFlightRef.current = true;
      void fulfillMtDrawByHost(liveRoom.roomCode, parlorIdentity.uid)
        .catch((err) => console.warn('Draw fulfillment error:', err))
        .finally(() => {
          hostWorkInFlightRef.current = false;
        });
      return;
    }

    if (phase === 'awaiting_scoring') {
      hostWorkInFlightRef.current = true;
      void finalizeScoringByHost(liveRoom.roomCode, parlorIdentity.uid)
        .catch((err) => console.warn('Round scoring error:', err))
        .finally(() => {
          hostWorkInFlightRef.current = false;
        });
      return;
    }

    if (phase === 'playing' && liveRoom.seats[turnSeat].isBot) {
      botStepTimerRef.current = window.setTimeout(() => {
        if (hostWorkInFlightRef.current) return;
        hostWorkInFlightRef.current = true;
        void runMtHostBotStep(liveRoom.roomCode, parlorIdentity.uid)
          .then(() => {
            soundEngine.playDominoClack(0, 0.45, finishId);
          })
          .catch((err) => console.warn('Bot step error:', err))
          .finally(() => {
            hostWorkInFlightRef.current = false;
          });
      }, 780);

      return () => {
        if (botStepTimerRef.current !== null) {
          window.clearTimeout(botStepTimerRef.current);
          botStepTimerRef.current = null;
        }
      };
    }
  }, [isLive, liveRoom, isHost, parlorIdentity, isActive, finishId]);

  const handleSelectTile = useCallback(
    (tileId: string) => {
      if (arrangeMode) {
        setArrangeSelectedId((prev) => (prev === tileId ? null : tileId));
        hapticsEngine.pulseDominoSnap();
        return;
      }
      if (!isMyTurn) return;
      setActionError(null);

      // Standard 1-tile mode
      if (!chainRunsEnabled) {
        if (!legalTileIds.has(tileId)) return;
        setRunQueue((prev) => (prev[0] === tileId ? [] : [tileId]));
        hapticsEngine.pulseDominoSnap();
        return;
      }

      // Chain Runs mode: click tiles to assemble or trim any-length matching run
      const existingIdx = runQueue.indexOf(tileId);
      if (existingIdx !== -1) {
        if (existingIdx === runQueue.length - 1) {
          setRunQueue((prev) => prev.slice(0, -1));
        } else {
          setRunQueue((prev) => prev.slice(0, existingIdx + 1));
        }
        hapticsEngine.pulseDominoSnap();
        return;
      }

      if (runQueue.length > 0 && extendableTileIds.has(tileId)) {
        const nextLen = runQueue.length + 1;
        setRunQueue((prev) => [...prev, tileId]);
        soundEngine.playDominoClack(0, 0.34, finishId, 0.96 + Math.min(nextLen, 7) * 0.04);
        hapticsEngine.pulseDominoSnap();
        return;
      }

      if (legalTileIds.has(tileId)) {
        setRunQueue([tileId]);
        hapticsEngine.pulseDominoSnap();
      }
    },
    [arrangeMode, isMyTurn, chainRunsEnabled, legalTileIds, runQueue, extendableTileIds, finishId]
  );

  const handlePlayRunOnTrain = useCallback(
    async (tileIds: readonly string[], trainId: MtTrainId) => {
      if (!isMyTurn || tileIds.length === 0) return;
      const validEndpoints = getMtRunTrainEndpoints(
        state,
        perspectiveSeat,
        tileIds,
        state.hands[perspectiveSeat]
      );
      if (!validEndpoints.some((ep) => ep.trainId === trainId)) return;
      setActionError(null);

      const isMulti = tileIds.length > 1;

      if (isLive && liveRoom) {
        setActionBusy(true);
        try {
          const acted = isMulti
            ? await submitMtPlayRun(liveRoom.roomCode, perspectiveSeat, tileIds, trainId)
            : await submitMtPlayTile(liveRoom.roomCode, perspectiveSeat, tileIds[0], trainId);
          if (acted) {
            playCascadingRunClacks(tileIds.length, finishId, 0.75);
            hapticsEngine.pulseDominoClack();
            setRunQueue([]);
            setDraggingTileId(null);
            setDragHoverTrainId(null);
            onLogEvent?.(
              'Dominoes',
              isMulti ? 'Mexican Train chain run' : 'Mexican Train play',
              isMulti
                ? `Ran ${tileIds.length} tiles on ${getMtTrainLabel(trainId, perspectiveSeat)} (${liveRoom.roomCode}).`
                : `Played tile on ${getMtTrainLabel(trainId, perspectiveSeat)} (${liveRoom.roomCode}).`
            );
          } else {
            setActionError('Table state updated before your play. Check the current turn and try again.');
          }
        } catch (err) {
          setActionError(err instanceof Error ? err.message : 'Unable to play run.');
        } finally {
          setActionBusy(false);
        }
        return;
      }

      try {
        setSoloState((prev) =>
          isMulti
            ? applyMtPlayRun(prev, perspectiveSeat, tileIds, trainId)
            : applyMtPlayTile(prev, perspectiveSeat, tileIds[0], trainId)
        );
        playCascadingRunClacks(tileIds.length, finishId, 0.75);
        hapticsEngine.pulseDominoClack();
        setRunQueue([]);
        setDraggingTileId(null);
        setDragHoverTrainId(null);
        onLogEvent?.(
          'Dominoes',
          isMulti ? 'Mexican Train chain run' : 'Mexican Train play',
          isMulti
            ? `Ran ${tileIds.length} tiles on ${getMtTrainLabel(trainId, perspectiveSeat)}.`
            : `Played tile on ${getMtTrainLabel(trainId, perspectiveSeat)}.`
        );
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Unable to play run.');
      }
    },
    [isMyTurn, state, isLive, liveRoom, perspectiveSeat, onLogEvent, finishId]
  );

  const handlePlayTileOnTrain = useCallback(
    async (tileId: string, trainId: MtTrainId) => {
      await handlePlayRunOnTrain([tileId], trainId);
    },
    [handlePlayRunOnTrain]
  );

  const handlePlayOnTrain = useCallback(
    async (trainId: MtTrainId) => {
      if (runQueue.length === 0) return;
      await handlePlayRunOnTrain(runQueue, trainId);
    },
    [runQueue, handlePlayRunOnTrain]
  );

  const handleGrabArrangedRun = useCallback(() => {
    if (arrangedRackExtension.length === 0) return;
    setRunQueue((prev) => [...prev, ...arrangedRackExtension]);
    playCascadingRunClacks(Math.min(arrangedRackExtension.length, 4), finishId, 0.36);
    hapticsEngine.pulseDominoSnap();
  }, [arrangedRackExtension, finishId]);

  const handleDraw = useCallback(async () => {
    if (!isMyTurn || state.hasDrawnThisTurn || state.boneyardCount <= 0) return;
    setActionError(null);

    if (isLive && liveRoom) {
      setActionBusy(true);
      try {
        const acted = await requestMtDraw(liveRoom.roomCode, perspectiveSeat);
        if (acted) {
          soundEngine.playDominoClack(0, 0.4, finishId);
        } else {
          setActionError('Table state updated before your draw request.');
        }
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Could not draw tile.');
      } finally {
        setActionBusy(false);
      }
      return;
    }

    try {
      setSoloState((prev) => applyMtDrawTile(prev, perspectiveSeat));
      soundEngine.playDominoClack(0, 0.4, finishId);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not draw tile.');
    }
  }, [isMyTurn, state.hasDrawnThisTurn, state.boneyardCount, isLive, liveRoom, perspectiveSeat, finishId]);

  const handlePass = useCallback(async () => {
    if (!isMyTurn) return;
    if (!state.hasDrawnThisTurn && state.boneyardCount > 0) return;
    setActionError(null);

    if (isLive && liveRoom) {
      setActionBusy(true);
      try {
        const acted = await submitMtPass(liveRoom.roomCode, perspectiveSeat);
        if (acted) {
          setRunQueue([]);
        } else {
          setActionError('Table state updated before your pass.');
        }
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Could not pass turn.');
      } finally {
        setActionBusy(false);
      }
      return;
    }

    try {
      setSoloState((prev) => applyMtPassTurn(prev, perspectiveSeat));
      setRunQueue([]);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not pass turn.');
    }
  }, [isMyTurn, state.hasDrawnThisTurn, state.boneyardCount, isLive, liveRoom, perspectiveSeat]);

  const handleAdvanceRoundOrNewMatch = useCallback(async () => {
    setActionError(null);
    if (isLive && liveRoom && parlorIdentity) {
      setActionBusy(true);
      try {
        await advanceMtRoundOrMatch(liveRoom.roomCode, parlorIdentity.uid);
        soundEngine.playDominoWash(finishId);
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Could not advance round.');
      } finally {
        setActionBusy(false);
      }
      return;
    }

    soundEngine.playDominoWash(finishId);
    setSoloState((prev) =>
      prev.phase === 'match_complete'
        ? createMexicanTrainMatch({ setId, doubleBlankFifty, allowChainRuns })
        : startNextMexicanTrainRound(prev)
    );
    setRunQueue([]);
    setArrangeSelectedId(null);
    setCustomHandOrder([]);
  }, [isLive, liveRoom, parlorIdentity, setId, doubleBlankFifty, allowChainRuns, finishId]);

  const handleResetSolo = () => {
    soundEngine.playDominoWash(finishId);
    setSoloState(createMexicanTrainMatch({ setId, doubleBlankFifty, allowChainRuns }));
    setRunQueue([]);
    setArrangeSelectedId(null);
    setCustomHandOrder([]);
    setActionError(null);
  };

  const myHandRef = useRef(myHand);
  myHandRef.current = myHand;
  const legalMovesRef = useRef(legalMoves);
  legalMovesRef.current = legalMoves;
  const handlePlayTileOnTrainRef = useRef(handlePlayTileOnTrain);
  handlePlayTileOnTrainRef.current = handlePlayTileOnTrain;
  const finishIdRef = useRef(finishId);
  finishIdRef.current = finishId;

  const nudgeTileInRack = useCallback((tileId: string, delta: -1 | 1) => {
    const baseIds = myHandRef.current.map((t) => t.id);
    const idx = baseIds.indexOf(tileId);
    if (idx === -1) return;
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= baseIds.length) return;
    const next = [...baseIds];
    [next[idx], next[nextIdx]] = [next[nextIdx], next[idx]];
    setCustomHandOrder(next);
    soundEngine.playDominoClack(0, 0.24, finishIdRef.current);
    hapticsEngine.pulseDominoSnap();
  }, []);

  const handleAutoChainRack = useCallback(() => {
    const rawHand = state.hands[perspectiveSeat] ?? [];
    const grouped = sortDominoesIntoChains(rawHand, preferredChainStartPips);
    setCustomHandOrder(grouped.map((t) => t.id));
    setRackSortMode('chains');
    soundEngine.playDominoClack(0, 0.36, finishIdRef.current);
    hapticsEngine.pulseDominoSnap();
  }, [state.hands, perspectiveSeat, preferredChainStartPips]);

  // Keyboard shortcuts for rack arranging & run editing
  useEffect(() => {
    if (!isActive || rackViewOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      if (arrangeMode && arrangeSelectedId) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          nudgeTileInRack(arrangeSelectedId, -1);
          return;
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          nudgeTileInRack(arrangeSelectedId, 1);
          return;
        }
        if (e.key === 'Escape') {
          setArrangeMode(false);
          setArrangeSelectedId(null);
          return;
        }
      }
      if (runQueue.length > 0) {
        if (e.key === 'Escape') {
          setRunQueue([]);
        } else if (e.key === 'Backspace' && chainRunsEnabled) {
          e.preventDefault();
          setRunQueue((prev) => prev.slice(0, -1));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isActive, rackViewOpen, arrangeMode, arrangeSelectedId, nudgeTileInRack, runQueue.length, chainRunsEnabled]);

  const moveTileInRack = useCallback((fromId: string, toId: string) => {
    if (fromId === toId) return;
    const baseIds = myHandRef.current.map((t) => t.id);
    const fromIdx = baseIds.indexOf(fromId);
    const toIdx = baseIds.indexOf(toId);
    if (fromIdx === -1 || toIdx === -1) return;
    const next = [...baseIds];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setCustomHandOrder(next);
    soundEngine.playDominoClack(0, 0.24, finishIdRef.current);
    hapticsEngine.pulseDominoSnap();
  }, []);

  const handleRackPointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>, tile: DominoTileSpec, playable: boolean) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      rackDragCleanupRef.current?.();

      const drag = {
        tileId: tile.id,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        lastSwapAt: 0,
        playable: playable && !actionBusy,
      };
      rackDragRef.current = drag;

      const findHoveredTrain = (clientX: number, clientY: number): MtTrainId | null => {
        const el = document.elementFromPoint(clientX, clientY);
        const trainEl = el?.closest('[data-mt-train-id]') as HTMLElement | null;
        if (!trainEl) return null;
        const candidate = trainEl.dataset.mtTrainId as MtTrainId | undefined;
        if (!candidate) return null;
        const valid = legalMovesRef.current.some(
          (m) => m.tileId === drag.tileId && m.trainId === candidate
        );
        return valid ? candidate : null;
      };

      const findHoveredRackTileId = (clientX: number, clientY: number): string | null => {
        const el = document.elementFromPoint(clientX, clientY);
        const slotEl = el?.closest('[data-mt-rack-tile-id]') as HTMLElement | null;
        return slotEl?.dataset.mtRackTileId ?? null;
      };

      const onMove = (ev: PointerEvent) => {
        if (ev.pointerId !== drag.pointerId) return;
        const dx = ev.clientX - drag.startX;
        const dy = ev.clientY - drag.startY;
        if (!drag.moved) {
          if (Math.hypot(dx, dy) < 6) return;
          drag.moved = true;
          suppressRackClickRef.current = true;
          setDraggingTileId(drag.tileId);
          hapticsEngine.pulseDominoSnap();
        }
        setDragGhostPos({ x: ev.clientX, y: ev.clientY, tile });

        const hoveredTrain = drag.playable ? findHoveredTrain(ev.clientX, ev.clientY) : null;
        setDragHoverTrainId(hoveredTrain);

        if (!hoveredTrain) {
          const hoveredTileId = findHoveredRackTileId(ev.clientX, ev.clientY);
          const now = performance.now();
          if (hoveredTileId && hoveredTileId !== drag.tileId && now - drag.lastSwapAt > 55) {
            drag.lastSwapAt = now;
            moveTileInRack(drag.tileId, hoveredTileId);
          }
        }
      };

      const finish = (ev: PointerEvent, cancelled: boolean) => {
        if (ev.pointerId !== drag.pointerId) return;
        cleanup();
        setDraggingTileId(null);
        setDragHoverTrainId(null);
        setDragGhostPos(null);
        rackDragRef.current = null;

        if (!cancelled && drag.moved && drag.playable) {
          const dropTrain = findHoveredTrain(ev.clientX, ev.clientY);
          if (dropTrain) {
            void handlePlayTileOnTrainRef.current(drag.tileId, dropTrain);
          }
        }
        if (drag.moved) {
          window.setTimeout(() => {
            suppressRackClickRef.current = false;
          }, 0);
        }
      };

      const onUp = (ev: PointerEvent) => finish(ev, false);
      const onCancel = (ev: PointerEvent) => finish(ev, true);

      const cleanup = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onCancel);
        rackDragCleanupRef.current = null;
      };

      rackDragCleanupRef.current = cleanup;
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    },
    [actionBusy, moveTileInRack]
  );

  const handleCopyInvite = async () => {
    if (!liveRoom) return;
    const url = `${window.location.origin}${window.location.pathname}#/dominoes/${liveRoom.roomCode}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedCode(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const orderedLanes: MtTrainId[] = useMemo(() => {
    const seats = getOrderedSeatsFromPerspective(perspectiveSeat);
    return [seats[0], 'mexican', seats[1], seats[2], seats[3]];
  }, [perspectiveSeat]);

  const seatDisplayName = useCallback(
    (seat: MtSeat): string => {
      if (liveRoom) return liveRoom.seats[seat].displayName;
      return seat === 'south' ? 'You' : MT_SEAT_META[seat].botName;
    },
    [liveRoom]
  );

  // Trigger celebratory steam whistle + Da Vinci locomotive animation whenever someone goes out
  useEffect(() => {
    const summary = state.lastRoundSummary;
    if (
      (state.phase !== 'round_complete' && state.phase !== 'match_complete') ||
      !summary ||
      summary.blocked ||
      !summary.winnerSeat
    ) {
      return;
    }
    const key = `${isLive ? liveRoom?.roomCode ?? 'live' : 'solo'}-r${state.roundNumber}-${summary.winnerSeat}`;
    if (lastCelebratedKeyRef.current === key) return;
    lastCelebratedKeyRef.current = key;
    if (!isActive) return;

    const winnerLabel = seatDisplayName(summary.winnerSeat);
    soundEngine.playSteamTrainCelebration();
    hapticsEngine.pulseDominoSnap();
    if (state.phase === 'match_complete') {
      pendingChampionAfterTrainRef.current = true;
    }
    setCelebration({
      winnerName: winnerLabel,
      roundNumber: state.roundNumber,
      isMatchComplete: state.phase === 'match_complete',
    });
  }, [isActive, isLive, liveRoom?.roomCode, seatDisplayName, state.lastRoundSummary, state.phase, state.roundNumber]);

  // Trigger dramatic Grand Champion fireworks banner when full match finishes
  useEffect(() => {
    if (state.phase !== 'match_complete') {
      pendingChampionAfterTrainRef.current = false;
      setChampionBannerOpen(false);
      return;
    }
    const matchKey = `${isLive ? liveRoom?.roomCode ?? 'live' : 'solo'}-match-${state.roundNumber}-${state.enginePip}`;
    if (lastCelebratedMatchKeyRef.current === matchKey) return;
    lastCelebratedMatchKeyRef.current = matchKey;
    if (!isActive) return;

    // If round ended with a train celebration, wait until the user dismisses it;
    // if the final round was blocked, launch fireworks immediately.
    if (!state.lastRoundSummary || state.lastRoundSummary.blocked || !state.lastRoundSummary.winnerSeat) {
      soundEngine.playChampionFireworks();
      hapticsEngine.pulseDominoClack();
      setChampionBannerOpen(true);
    } else {
      pendingChampionAfterTrainRef.current = true;
    }
  }, [isActive, isLive, liveRoom?.roomCode, state.enginePip, state.lastRoundSummary, state.phase, state.roundNumber]);

  const handPipSum = getMtHandPipTotal(myHand, state.options.doubleBlankFifty);
  const canPassNow = isMyTurn && (state.hasDrawnThisTurn || state.boneyardCount === 0);
  const canDrawNow = isMyTurn && !state.hasDrawnThisTurn && state.boneyardCount > 0;
  const leaders = getMtMatchLeaders(state.scores);

  // Register Gamepad controls for Mexican Train
  useEffect(() => {
    if (!isActive || rackViewOpen || !registerGamepadActions) return;
    registerGamepadActions({
      primary: () => {
        if (actionBusy) return;
        if (state.phase === 'round_complete' || state.phase === 'match_complete') {
          if (!isLive || isHost) void handleAdvanceRoundOrNewMatch();
          return;
        }
        if (!isMyTurn) return;
        if (runQueue.length > 0 && validTrainsForSelected.size > 0) {
          const trains = Array.from(validTrainsForSelected);
          const target = trains[targetTrainIdx % trains.length];
          void handlePlayRunOnTrain(runQueue, target);
        } else if (legalMoves.length > 0) {
          setRunQueue([legalMoves[0].tileId]);
          setTargetTrainIdx(0);
        } else if (canDrawNow) {
          void handleDraw();
        } else if (canPassNow) {
          void handlePass();
        }
      },
      secondary: () => {
        if (actionBusy) return;
        if (canDrawNow) void handleDraw();
        else if (canPassNow) void handlePass();
      },
      tertiary: () => {
        if (validTrainsForSelected.size > 1) {
          setTargetTrainIdx((i) => i + 1);
        }
      },
      reset: () => {
        setCustomHandOrder([]);
        setRackSortMode((m) => (m === 'pips' ? 'suit' : m === 'suit' ? 'chains' : 'pips'));
      },
      dpadLeft: () => {
        const playable = myHand.filter((t) => legalTileIds.has(t.id));
        if (playable.length === 0) return;
        const cur = selectedTileId ? playable.findIndex((t) => t.id === selectedTileId) : 0;
        setRunQueue([playable[(cur - 1 + playable.length) % playable.length].id]);
        setTargetTrainIdx(0);
      },
      dpadRight: () => {
        const playable = myHand.filter((t) => legalTileIds.has(t.id));
        if (playable.length === 0) return;
        const cur = selectedTileId ? playable.findIndex((t) => t.id === selectedTileId) : -1;
        setRunQueue([playable[(cur + 1) % playable.length].id]);
        setTargetTrainIdx(0);
      },
    });
  }, [
    actionBusy,
    canDrawNow,
    canPassNow,
    handleAdvanceRoundOrNewMatch,
    handleDraw,
    handlePass,
    handlePlayRunOnTrain,
    isActive,
    isHost,
    isLive,
    isMyTurn,
    legalMoves,
    legalTileIds,
    myHand,
    rackViewOpen,
    registerGamepadActions,
    runQueue,
    selectedTileId,
    state.phase,
    targetTrainIdx,
    validTrainsForSelected,
  ]);

  if (isConnectingLive) {
    return (
      <div className="flex min-h-[340px] flex-col items-center justify-center gap-4 px-4 py-12 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#E6C580]">
          Live Domino Room {liveRoomCode}
        </p>
        <h2 className="font-display text-2xl font-semibold text-[#FAF7F0]">
          {liveSyncError ? 'Unable to sync domino table' : 'Connecting to your live table…'}
        </h2>
        <p className="max-w-md text-xs sm:text-sm text-[#DCE6E0]">
          {liveSyncError
            ? 'We could not reach the shared domino table yet. Try reconnecting before playing so everyone sees the same trains.'
            : 'Holding your seat while the shared Mexican Train state loads so you never drift into a separate solo game.'}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {onRetryLiveSync && (
            <button
              type="button"
              onClick={onRetryLiveSync}
              className="rr-btn-primary min-h-[40px] px-4 py-2 text-xs"
            >
              Reconnect
            </button>
          )}
          {onLeaveLiveRoom && (
            <button
              type="button"
              onClick={onLeaveLiveRoom}
              className="rr-btn-secondary min-h-[40px] px-4 py-2 text-xs"
            >
              Switch to Solo
            </button>
          )}
        </div>
      </div>
    );
  }

  const mtTurnGuidance = isMyTurn
    ? state.mustSatisfyOwnDouble
      ? 'Cover your double or draw'
      : legalMoves.length > 0
        ? chainRunsEnabled
          ? runQueue.length > 1
            ? `Run of ${runQueue.length} ready — extend or play`
            : 'Click tiles to build a run or play 1'
          : 'Tap or drag a highlighted tile'
        : canDrawNow
          ? 'No match — draw 1'
          : 'No match — pass & open train'
    : null;

  const mtHudSummary = getMexicanTrainHudSummary({
    setLabelShort: getDominoSetLabelShort(state.options.setId),
    roundNumber: state.roundNumber,
    enginePip: state.enginePip,
    boneyardCount: state.boneyardCount,
    viewerScore: state.scores[perspectiveSeat] ?? 0,
    viewerTilesLeft: state.handCounts[perspectiveSeat] ?? 0,
    isMyTurn,
    turnSeatName: seatDisplayName(state.turnSeat),
    hasPendingDouble: Boolean(state.pendingDouble),
    mustSatisfyOwnDouble: Boolean(state.mustSatisfyOwnDouble),
    phase: state.phase,
  });

  return (
    <div className="space-y-2" data-testid="mexican-train-board">
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {state.statusNote}
        {mtTurnGuidance ? ` · ${mtTurnGuidance}` : ''}
      </div>

      {/* Compact Collapsible Edge HUD */}
      <GameplayTableHud
        expanded={hudExpanded}
        onExpandedChange={setHudExpanded}
        ariaLabel="Mexican Train table HUD"
        leadingMark={<BrassLocomotiveToken variant="communal" className="h-3.5 w-6 shrink-0" />}
        gameLabel="Mexican Train"
        liveRoomCode={isLive && liveRoom ? liveRoom.roomCode : null}
        toggleTestId="mt-hud-toggle"
        containerTestId="mt-hud"
        onOpenLive={onOpenLiveLobby}
        liveTestId="mt-hud-live-btn"
        alertTone={Boolean(state.pendingDouble)}
        collapsedSummary={
          <div className="flex min-w-0 items-center gap-x-2 overflow-hidden">
            <span className="shrink-0 font-sans text-xs sm:text-[13px] font-semibold text-[#E8C987] tabular-nums">
              {mtHudSummary.roundStatus}
            </span>
            <HudDot />
            <span className="shrink-0 font-sans text-xs font-medium text-[#E5EAED] tabular-nums">
              {mtHudSummary.engineStatus}
            </span>
            <HudDot className="hidden sm:inline" />
            <span className="hidden sm:inline shrink-0 font-sans text-xs font-medium text-[#CFD7DC] tabular-nums">
              {mtHudSummary.scoreStatus}
            </span>
            <HudDot className="hidden md:inline" />
            <span
              className={`hidden md:inline-flex min-w-0 items-center gap-1.5 truncate text-xs ${
                state.pendingDouble
                  ? 'font-semibold text-[#F3B079]'
                  : isMyTurn
                    ? 'font-medium text-[#E8C987]'
                    : 'text-[#AEB8BF]'
              }`}
            >
              {state.pendingDouble && (
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#F2B177]" aria-hidden="true" />
              )}
              <span className="truncate">{mtTurnGuidance ?? state.statusNote}</span>
            </span>
          </div>
        }
        metrics={mtHudSummary.metrics}
        expandedStatus={
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-[#E5EAED]">
              {state.pendingDouble && (
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#F2B177]" aria-hidden="true" />
              )}
              <span>{state.statusNote}</span>
            </div>
            {mtTurnGuidance && (
              <span className="font-medium text-[#E8C987]">{mtTurnGuidance}</span>
            )}
          </div>
        }
        expandedControls={
          isLive && liveRoom ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <HudControlButton onClick={() => void handleCopyInvite()}>
                  {copiedCode ? (
                    <Check className="h-3.5 w-3.5 text-[#9CE2B5]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                  )}
                  <span className="tabular-nums">
                    {copiedCode ? 'Copied' : `Room ${liveRoom.roomCode}`}
                  </span>
                </HudControlButton>
                {onOpenLiveLobby && (
                  <HudControlButton onClick={onOpenLiveLobby}>
                    <Users className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                    <span>Seats</span>
                  </HudControlButton>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {onLeaveLiveRoom && (
                  <HudControlButton variant="danger" onClick={onLeaveLiveRoom}>
                    <DoorOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Leave</span>
                  </HudControlButton>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <label
                  title="House rule: play any length matching run of dominoes onto one train in a single turn"
                  className="inline-flex min-h-[40px] sm:min-h-[36px] cursor-pointer items-center gap-2 rounded-lg border border-[#C9D1D7]/20 bg-[#171B1D] px-3 py-1.5 text-xs font-medium text-[#E9E7E1] hover:border-[#C89B54]/45"
                >
                  <input
                    type="checkbox"
                    data-testid="mt-chain-runs-toggle"
                    checked={allowChainRuns}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setAllowChainRuns(next);
                      if (!next) {
                        setRunQueue((prev) => (prev.length > 1 ? [prev[0]] : prev));
                      }
                      setSoloState((prev) => ({
                        ...prev,
                        options: { ...prev.options, allowChainRuns: next },
                      }));
                    }}
                    className="h-3.5 w-3.5 accent-[#D4AB60]"
                  />
                  <span>Chain Runs</span>
                </label>

                <label className="inline-flex min-h-[40px] sm:min-h-[36px] cursor-pointer items-center gap-2 rounded-lg border border-[#C9D1D7]/20 bg-[#171B1D] px-3 py-1.5 text-xs font-medium text-[#E9E7E1] hover:border-[#C89B54]/45">
                  <input
                    type="checkbox"
                    checked={doubleBlankFifty}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setDoubleBlankFifty(next);
                      setSoloState((prev) => ({
                        ...prev,
                        options: { ...prev.options, doubleBlankFifty: next },
                      }));
                    }}
                    className="h-3.5 w-3.5 accent-[#D4AB60]"
                  />
                  <span>0·0 = 50 pts</span>
                </label>

                <HudControlButton onClick={handleResetSolo}>
                  <RotateCcw className="h-3.5 w-3.5 text-[#C7D0D6]" aria-hidden="true" />
                  <span>New Match</span>
                </HudControlButton>

                {onSwitchToSandbox && (
                  <HudControlButton variant="subtle" onClick={onSwitchToSandbox}>
                    <span>Freeform Sandbox</span>
                  </HudControlButton>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {onOpenLiveLobby && (
                  <HudControlButton variant="primary" onClick={onOpenLiveLobby}>
                    <Users className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                    <span>Live Table</span>
                  </HudControlButton>
                )}
              </div>
            </>
          )
        }
      />

      {(liveSyncError || actionError) && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#D96B5A]/55 bg-[#461E19]/75 px-3 py-2 text-xs text-[#F8D0C8]"
        >
          <span>{liveSyncError ?? actionError}</span>
          {liveSyncError && onRetryLiveSync && (
            <button
              type="button"
              onClick={onRetryLiveSync}
              className="rr-btn-secondary min-h-[30px] px-2.5 py-1 text-xs"
            >
              Reconnect
            </button>
          )}
        </div>
      )}

      {/* Center Engine Hub & Cumulative Scoreboard Strip */}
      <div className="grid grid-cols-1 gap-2 rounded-lg border border-[#FAF7F0]/12 bg-black/36 px-3 py-1.5 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="flex items-center gap-2.5">
          <div className="rounded-md border border-[#D4AB60]/65 bg-black/48 p-1 shadow-[0_0_20px_rgba(200,155,84,0.18)]">
            <DominoTileVisual
              tile={state.engineTile}
              finishId={finishId}
              widthPx={28}
              heightPx={56}
              snappedGlow
            />
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C89B54]">
              Center Hub
            </p>
            <p className="font-display text-lg leading-tight text-[#FAF7F0]">
              {state.enginePip}·{state.enginePip}
            </p>
            <p className="text-[11px] text-[#A8B6AE]">
              {state.enginePip} rounds left
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {MT_SEAT_ORDER.map((seat) => {
            const isTurn = state.phase === 'playing' && state.turnSeat === seat;
            const isMarked = state.markers[seat];
            return (
              <div
                key={seat}
                className={`rounded-md border px-2.5 py-1.5 text-xs ${
                  isTurn
                    ? 'border-[#D4AB60] bg-[#C89B54]/14'
                    : 'border-[#FAF7F0]/10 bg-black/30'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <BidiName
                    name={seatDisplayName(seat)}
                    className="truncate font-medium text-[#FAF7F0]"
                  />
                  {isMarked && (
                    <span
                      title="Open train marker — anyone may play on this track"
                      aria-label="Open train"
                      className="inline-flex items-center"
                    >
                      <BrassLocomotiveToken variant="open" className="h-3.5 w-6 drop-shadow-[0_0_6px_rgba(217,107,90,0.65)]" />
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] text-[#B9C8C0] tabular-nums">
                  {state.handCounts[seat]} left · {state.scores[seat]} pts
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Round / Match Complete Summary Panel */}
      {(state.phase === 'round_complete' || state.phase === 'match_complete') &&
        state.lastRoundSummary && (
          <div className="rounded-lg border border-[#D4AB60]/60 bg-[#0B0B0D]/82 p-4 shadow-[0_14px_38px_rgba(0,0,0,0.45)] backdrop-blur-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#E6C580]">
                  {state.phase === 'match_complete' ? 'Final Match Ledger' : `Round ${state.roundNumber} Complete`}
                </p>
                <h3 className="mt-0.5 font-display text-2xl text-[#FAF7F0]">
                  {state.phase === 'match_complete'
                    ? leaders.length === 1
                      ? `${seatDisplayName(leaders[0])} Wins!`
                      : 'Match Tie!'
                    : state.lastRoundSummary.blocked
                      ? 'Blocked Round — Lowest Pips Tally'
                      : `${state.lastRoundSummary.winnerSeat ? seatDisplayName(state.lastRoundSummary.winnerSeat) : ''} Went Out!`}
                </h3>
              </div>

              {(!isLive || isHost) && (
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => void handleAdvanceRoundOrNewMatch()}
                  className="rr-btn-primary inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap px-4 text-xs font-medium"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {state.phase === 'match_complete'
                      ? 'Start New Match'
                      : `Deal Round ${state.roundNumber + 1} (${state.enginePip - 1}·${state.enginePip - 1})`}
                  </span>
                </button>
              )}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {MT_SEAT_ORDER.map((seat) => (
                <div
                  key={seat}
                  className="rounded-md border border-[#FAF7F0]/12 bg-black/40 px-3 py-2 text-xs tabular-nums"
                >
                  <p className="truncate font-medium text-[#FAF7F0]">
                    <BidiName name={seatDisplayName(seat)} />
                  </p>
                  <p className="text-[#C89B54]">+{state.lastRoundSummary!.deltas[seat]} this round</p>
                  <p className="text-[11px] text-[#B9C8C0]">
                    Total: {state.lastRoundSummary!.endScores[seat]} pts
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

      {/* Track View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#A8B6AE]">
          5 Train Tracks · {trackLayout === 'follow' ? 'Auto-follows active end' : 'Bends back in alternating rows'}
        </span>
        <div
          role="group"
          aria-label="Train layout mode"
          className="inline-flex overflow-hidden rounded-md border border-[#FAF7F0]/14 bg-black/40 p-0.5"
        >
          <button
            type="button"
            aria-pressed={trackLayout === 'follow'}
            onClick={() => setTrackLayout('follow')}
            className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
              trackLayout === 'follow'
                ? 'bg-[#C89B54]/24 text-[#F4D898]'
                : 'text-[#B9C8C0] hover:text-[#FAF7F0]'
            }`}
          >
            Follow Tail
          </button>
          <button
            type="button"
            aria-pressed={trackLayout === 'wrap'}
            onClick={() => setTrackLayout('wrap')}
            className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
              trackLayout === 'wrap'
                ? 'bg-[#C89B54]/24 text-[#F4D898]'
                : 'text-[#B9C8C0] hover:text-[#FAF7F0]'
            }`}
          >
            Table Wrap
          </button>
        </div>
      </div>

      {/* 5 Train Lanes (bounded height so Your Rack always remains cleanly above the fold) */}
      <div
        className="max-h-[clamp(220px,calc(100dvh-510px),440px)] space-y-1.5 overflow-y-auto pr-0.5 scrollbar-quiet"
        aria-label="Mexican Train lanes"
      >
        {orderedLanes.map((trainId) => {
          const placements = state.trains[trainId];
          const isEmptyLane = placements.length === 0;
          const openPip = getTrainOpenPip(placements, state.enginePip);
          const isMexican = trainId === 'mexican';
          const isOpenMarker = !isMexican && state.markers[trainId];
          const isDoubleTarget = state.pendingDouble?.trainId === trainId;
          const isPlayableTarget = validTrainsForSelected.has(trainId);
          const isDropHovered = isPlayableTarget && dragHoverTrainId === trainId;

          const laneNameNode = isMexican ? (
            'Mexican Train (Communal)'
          ) : trainId === perspectiveSeat ? (
            <>
              Your Train (<BidiName name={seatDisplayName(trainId)} />)
            </>
          ) : (
            <>
              <BidiName name={seatDisplayName(trainId)} />&apos;s Train
            </>
          );

          const laneClasses = isDropHovered
            ? 'border-[#F4D898] bg-[#C89B54]/26 ring-2 ring-[#F4D898]/85 shadow-[0_0_26px_rgba(244,216,152,0.32)]'
            : isPlayableTarget
              ? 'border-[#F2C974] bg-[#C89B54]/14 shadow-[0_0_20px_rgba(242,201,116,0.18)]'
              : isDoubleTarget
                ? 'border-[#E08A4E]/75 bg-[#3A1E10]/55'
                : isMexican
                  ? 'border-[#C89B54]/35 bg-[#C89B54]/10'
                  : 'border-[#FAF7F0]/12 bg-black/34';

          // Compact single-line unplayed track row
          if (isEmptyLane) {
            return (
              <div
                key={trainId}
                data-mt-train-id={trainId}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-1.5 transition-all ${laneClasses}`}
              >
                <div className="flex flex-wrap items-center gap-2 text-xs min-w-0">
                  {isMexican && (
                    <BrassLocomotiveToken variant="communal" className="h-3.5 w-6" />
                  )}
                  <span
                    className={`font-medium ${
                      isMexican ? 'text-[#F4D898]' : 'text-[#FAF7F0]'
                    }`}
                  >
                    {laneNameNode}
                  </span>
                  {isOpenMarker && (
                    <span className="inline-flex items-center gap-1 rounded border border-[#D96B5A]/60 bg-[#4A1D18]/80 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#FFD0C8]">
                      <BrassLocomotiveToken variant="open" className="h-2.5 w-4" />
                      Open
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 pl-0.5">
                    <span
                      aria-hidden="true"
                      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[#C89B54]/50 bg-black/55 font-mono text-[10px] font-semibold text-[#F4D898] tabular-nums"
                    >
                      {state.enginePip}
                    </span>
                    <span className="h-[1px] w-2.5 bg-[#C89B54]/40" aria-hidden="true" />
                    {isPlayableTarget && !actionBusy ? (
                      <button
                        type="button"
                        onClick={() => void handlePlayOnTrain(trainId)}
                        title={`Play selected tile on open end ${openPip}`}
                        className="inline-flex h-6 min-w-[34px] items-center justify-center rounded border border-dashed border-[#F2C974] bg-[#C89B54]/22 px-1.5 font-mono text-[10px] font-semibold text-[#FFF4D6] tabular-nums transition-colors hover:bg-[#C89B54]/36"
                      >
                        {openPip}
                      </button>
                    ) : (
                      <span className="inline-flex h-6 min-w-[28px] items-center justify-center rounded border border-dashed border-[#C89B54]/35 bg-black/40 px-1.5 font-mono text-[10px] text-[#E6C580] tabular-nums">
                        {openPip}
                      </span>
                    )}
                    <span className="hidden text-[11px] italic text-[#8FA096] sm:inline">
                      Empty track · matches {state.enginePip}
                    </span>
                  </span>
                </div>

                {isPlayableTarget && (
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => void handlePlayOnTrain(trainId)}
                    className="rr-btn-primary min-h-[28px] whitespace-nowrap px-2.5 text-[11px] font-medium"
                  >
                    {isDropHovered
                      ? 'Drop to Play'
                      : draggingTileId
                        ? 'Drop Here'
                        : runQueue.length > 1
                          ? `Play Run (${runQueue.length})`
                          : 'Play Here'}
                  </button>
                )}
              </div>
            );
          }

          return (
              <div
                key={trainId}
                data-mt-train-id={trainId}
                className={`rounded-lg border px-2.5 py-1.5 transition-all ${laneClasses}`}
              >
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {isMexican && (
                    <BrassLocomotiveToken variant="communal" className="h-3.5 w-6" />
                  )}
                  <span
                    className={`font-medium ${
                      isMexican ? 'text-[#F4D898]' : 'text-[#FAF7F0]'
                    }`}
                  >
                    {laneNameNode}
                  </span>
                  {isOpenMarker && (
                    <span className="inline-flex items-center gap-1 rounded border border-[#D96B5A]/60 bg-[#4A1D18]/80 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#FFD0C8]">
                      <BrassLocomotiveToken variant="open" className="h-2.5 w-4" />
                      Open
                    </span>
                  )}
                  {isDoubleTarget && (
                    <span className="rounded border border-[#E08A4E]/70 bg-[#5C2B10]/80 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#FFE0C2]">
                      Must Cover {state.pendingDouble!.pip}·{state.pendingDouble!.pip}
                    </span>
                  )}
                  <span className="font-mono text-[11px] text-[#B9C8C0] tabular-nums">
                    Open end: {openPip}
                  </span>
                </div>

                {isPlayableTarget && (
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => void handlePlayOnTrain(trainId)}
                    className="rr-btn-primary min-h-[30px] whitespace-nowrap px-3 text-xs font-medium"
                  >
                    {isDropHovered
                      ? 'Drop to Play'
                      : draggingTileId
                        ? 'Drop Here'
                        : runQueue.length > 1
                          ? `Play Run (${runQueue.length})`
                          : 'Play Here'}
                  </button>
                )}
              </div>

              <MexicanTrainTrack
                placements={placements}
                enginePip={state.enginePip}
                openPip={openPip}
                finishId={finishId}
                layout={trackLayout}
                isPlayableTarget={isPlayableTarget}
                isDropHovered={isDropHovered}
                draggingTileId={draggingTileId}
                isDoubleTarget={isDoubleTarget}
                largeTiles={isDesktopViewport && !isCompactDesktopHeight}
                onQuickPlay={
                  isPlayableTarget && !actionBusy
                    ? () => void handlePlayOnTrain(trainId)
                    : undefined
                }
              />
            </div>
          );
        })}
      </div>

      {/* Private Player Rack & Action Controls */}
      <section
        aria-label="Your domino rack"
        className="rounded-lg border border-[#C89B54]/30 bg-black/42 px-3 py-2 sm:px-3.5 sm:py-2.5 backdrop-blur-md"
      >
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs">
            <span className="font-mono uppercase tracking-[0.14em] text-[#E6C580]">
              Your Rack ({myHand.length})
            </span>
            <span className="text-[#C9C0B0] tabular-nums">
              {handPipSum} pips
            </span>
            <button
              type="button"
              onClick={() => {
                const nextMode: 'pips' | 'suit' | 'chains' =
                  customHandOrder.length > 0
                    ? rackSortMode
                    : rackSortMode === 'pips'
                      ? 'suit'
                      : rackSortMode === 'suit'
                        ? 'chains'
                        : 'pips';
                setCustomHandOrder([]);
                setRackSortMode(nextMode);
              }}
              className="rr-btn-ghost inline-flex min-h-[30px] items-center gap-1 whitespace-nowrap px-2 text-[11px] text-[#DCE6E0]"
            >
              <ArrowDownUp className="h-3 w-3 text-[#E6C580]" aria-hidden="true" />
              <span>
                {customHandOrder.length > 0
                  ? `Re-sort (${rackSortMode === 'pips' ? 'Pips' : rackSortMode === 'suit' ? 'Suit' : 'Chains'})`
                  : `Sort: ${rackSortMode === 'pips' ? 'Pips' : rackSortMode === 'suit' ? 'Suit' : 'Chains'}`}
              </span>
            </button>
            <button
              type="button"
              data-testid="mt-rack-view-toggle"
              onClick={() => setRackViewOpen(true)}
              className="rr-btn-secondary inline-flex min-h-[30px] items-center gap-1 whitespace-nowrap px-2.5 text-[11px]"
            >
              <Maximize2 className="h-3 w-3 text-[#E6C580]" aria-hidden="true" />
              <span>Rack View</span>
            </button>
            <button
              type="button"
              data-testid="mt-arrange-toggle"
              aria-pressed={arrangeMode}
              onClick={() => {
                setArrangeMode((prev) => {
                  const next = !prev;
                  if (next) {
                    setRunQueue([]);
                  } else {
                    setArrangeSelectedId(null);
                  }
                  return next;
                });
              }}
              className={`inline-flex min-h-[30px] items-center gap-1 whitespace-nowrap rounded-md border px-2.5 text-[11px] font-medium transition-colors ${
                arrangeMode
                  ? 'border-[#E6C580]/75 bg-[#C89B54]/24 text-[#FFF4D6]'
                  : 'border-[#FAF7F0]/14 bg-black/28 text-[#DCE6E0] hover:border-[#C89B54]/45 hover:text-[#FAF7F0]'
              }`}
            >
              <Link2 className="h-3 w-3 text-[#E6C580]" aria-hidden="true" />
              <span>{arrangeMode ? 'Done Arranging' : 'Arrange Rack'}</span>
            </button>
            {!arrangeMode && runQueue.length === 0 && (
              <span className="hidden text-[11px] text-[#9A9080] md:inline">
                {chainRunsEnabled
                  ? 'Drag to arrange · click tiles in order to build a run'
                  : 'Drag any bone sideways to arrange your hand'}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!canDrawNow || actionBusy}
              onClick={() => void handleDraw()}
              className="rr-btn-secondary inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap px-3 text-xs disabled:opacity-45"
            >
              <Layers className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
              <span>Draw 1 ({state.boneyardCount})</span>
            </button>
            <button
              type="button"
              disabled={!canPassNow || actionBusy}
              onClick={() => void handlePass()}
              className="rr-btn-secondary inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap px-3 text-xs disabled:opacity-45"
            >
              <span>Pass &amp; Mark Open</span>
            </button>
          </div>
        </div>

        {/* Arrange Rack Control Strip (works anytime — even during bot turns) */}
        {arrangeMode && myHand.length > 1 && (
          <div
            data-testid="mt-arrange-bar"
            className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#C89B54]/40 bg-[#1B130B]/85 px-2.5 py-1.5 text-xs text-[#EFE5D1]"
          >
            <span className="text-[11px] text-[#E6D6B8]">
              {arrangeSelectedId
                ? 'Move selected bone left or right (or use ← / → keys) to line up matching pips.'
                : 'Tap any bone to move it left or right, drag sideways, or Auto-Chain.'}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-testid="mt-nudge-left"
                disabled={
                  !arrangeSelectedId ||
                  myHand.findIndex((t) => t.id === arrangeSelectedId) <= 0
                }
                onClick={() => arrangeSelectedId && nudgeTileInRack(arrangeSelectedId, -1)}
                className="rr-btn-secondary inline-flex min-h-[28px] items-center gap-1 whitespace-nowrap px-2 text-[11px] disabled:opacity-40"
              >
                <ArrowLeft className="h-3 w-3 text-[#E6C580]" aria-hidden="true" />
                <span>Left</span>
              </button>
              <button
                type="button"
                data-testid="mt-nudge-right"
                disabled={
                  !arrangeSelectedId ||
                  myHand.findIndex((t) => t.id === arrangeSelectedId) === -1 ||
                  myHand.findIndex((t) => t.id === arrangeSelectedId) >= myHand.length - 1
                }
                onClick={() => arrangeSelectedId && nudgeTileInRack(arrangeSelectedId, 1)}
                className="rr-btn-secondary inline-flex min-h-[28px] items-center gap-1 whitespace-nowrap px-2 text-[11px] disabled:opacity-40"
              >
                <span>Right</span>
                <ArrowRight className="h-3 w-3 text-[#E6C580]" aria-hidden="true" />
              </button>
              <button
                type="button"
                data-testid="mt-auto-chain"
                onClick={handleAutoChainRack}
                className="rr-btn-secondary inline-flex min-h-[28px] items-center gap-1 whitespace-nowrap px-2.5 text-[11px] text-[#F4D898]"
              >
                <Link2 className="h-3 w-3 text-[#E6C580]" aria-hidden="true" />
                <span>Auto-Chain</span>
              </button>
            </div>
          </div>
        )}

        {/* Active Chain Run Builder Strip (only when Chain Runs is ON and 1+ tiles staged) */}
        {!arrangeMode && chainRunsEnabled && runQueue.length > 0 && isMyTurn && (
          <div
            data-testid="mt-run-builder-bar"
            className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#D4AB60]/55 bg-[#20160B]/88 px-2.5 py-1.5 text-xs text-[#FAF7F0]"
          >
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#E6C580] whitespace-nowrap">
                {runQueue.length > 1 ? `Run (${runQueue.length})` : 'Start Tile'}
              </span>
              {runPreviewChain && (
                <span className="font-mono text-[11.5px] text-[#F5ECD9] tabular-nums truncate">
                  {runPreviewChain}
                </span>
              )}
              {extendableTileIds.size > 0 && arrangedRackExtension.length === 0 && (
                <span className="text-[11px] text-[#B9C8C0] hidden sm:inline">
                  · Tap any glowing bone to extend, or play on a train
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {arrangedRackExtension.length > 0 && (
                <button
                  type="button"
                  data-testid="mt-grab-arranged-run"
                  onClick={handleGrabArrangedRun}
                  className="rr-btn-secondary inline-flex min-h-[28px] items-center gap-1 whitespace-nowrap border-[#E6C580]/60 bg-[#C89B54]/20 px-2.5 text-[11px] font-medium text-[#FFF4D6] hover:bg-[#C89B54]/34"
                >
                  <Link2 className="h-3 w-3 text-[#F4D898]" aria-hidden="true" />
                  <span>Grab Arranged (+{arrangedRackExtension.length})</span>
                </button>
              )}
              {runEndpoints.length === 1 && runQueue.length > 1 && (
                <button
                  type="button"
                  data-testid="mt-quick-play-run"
                  disabled={actionBusy}
                  onClick={() => void handlePlayRunOnTrain(runQueue, runEndpoints[0].trainId)}
                  className="rr-btn-primary inline-flex min-h-[28px] items-center gap-1 whitespace-nowrap px-2.5 text-[11px] font-medium"
                >
                  <Play className="h-3 w-3" aria-hidden="true" />
                  <span>
                    Play Run ({runQueue.length}) on {getMtTrainLabel(runEndpoints[0].trainId, perspectiveSeat)}
                  </span>
                </button>
              )}
              {runQueue.length > 1 && (
                <button
                  type="button"
                  onClick={() => setRunQueue((prev) => prev.slice(0, -1))}
                  className="rr-btn-ghost inline-flex min-h-[28px] items-center gap-1 whitespace-nowrap px-2 text-[11px] text-[#DCE6E0]"
                >
                  <Undo2 className="h-3 w-3" aria-hidden="true" />
                  <span>Undo</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setRunQueue([])}
                className="rr-btn-ghost inline-flex min-h-[28px] items-center gap-1 whitespace-nowrap px-2 text-[11px] text-[#C9C0B0]"
              >
                <X className="h-3 w-3" aria-hidden="true" />
                <span>Clear</span>
              </button>
            </div>
          </div>
        )}

        {isLive && !myLiveSeat ? (
          <p className="py-4 text-center text-xs text-[#B9C8C0]">
            Spectating table {liveRoom?.roomCode}. Open Seats to take a seat if one is available.
          </p>
        ) : myHand.length === 0 ? (
          <p className="py-4 text-center text-xs text-[#F4D898]">
            Your rack is empty!
          </p>
        ) : (
          /* Carved Walnut Slotted Rack Channel */
          <div className="relative rounded-lg border border-[#C89B54]/22 bg-[#160D07]/75 px-3 pt-2 pb-2.5 shadow-[inset_0_4px_14px_rgba(0,0,0,0.68)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 bottom-2 h-[5px] rounded-full bg-[#070402] shadow-[inset_0_2px_3px_rgba(0,0,0,0.95),0_1px_0_rgba(214,172,102,0.24)]"
            />
            <div className="relative z-10 flex flex-wrap items-end gap-y-2.5 gap-x-1.5">
              {myHand.map((tile, idx) => {
                const playable = legalTileIds.has(tile.id);
                const runIndex = runQueue.indexOf(tile.id);
                const inRun = runIndex !== -1;
                const canExtend = !arrangeMode && extendableTileIds.has(tile.id);
                const arrangeSelected = arrangeMode && arrangeSelectedId === tile.id;
                const selected = arrangeSelected || inRun;
                const canClick =
                  !actionBusy &&
                  (arrangeMode || playable || inRun || canExtend);
                const isDraggingThis = draggingTileId === tile.id;
                const justDrawn = state.drawnTileId === tile.id;
                const nextTile = idx < myHand.length - 1 ? myHand[idx + 1] : null;
                const sharedPipWithNext = nextTile ? doTilesSharePip(tile, nextTile) : null;
                const bothInRunConsecutive =
                  inRun &&
                  nextTile !== null &&
                  runQueue[runIndex + 1] === nextTile.id;

                return (
                  <React.Fragment key={tile.id}>
                    <button
                      data-mt-rack-tile-id={tile.id}
                      data-in-run={inRun ? String(runIndex + 1) : undefined}
                      data-extendable={canExtend ? 'true' : undefined}
                      type="button"
                      aria-disabled={!canClick}
                      aria-pressed={selected}
                      aria-label={formatDominoAriaLabel({
                        a: tile.a,
                        b: tile.b,
                        playable: !arrangeMode && playable,
                        selected: arrangeMode ? arrangeSelected : selected,
                        stagedStep: inRun ? runIndex + 1 : null,
                        canExtend: !arrangeMode && canExtend,
                      })}
                      onPointerDown={(e) => handleRackPointerDown(e, tile, playable && !arrangeMode)}
                      onClick={() => {
                        if (suppressRackClickRef.current) return;
                        if (!canClick) return;
                        handleSelectTile(tile.id);
                      }}
                      style={{ touchAction: 'none' }}
                      className={`relative select-none rounded-[7px] transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F4D898] ${
                        isDraggingThis
                          ? 'opacity-35 scale-95 cursor-grabbing'
                          : selected
                            ? '-translate-y-2.5 cursor-grab active:cursor-grabbing'
                            : canExtend
                              ? '-translate-y-1 ring-2 ring-[#E6C580]/80 hover:-translate-y-2 cursor-pointer'
                              : playable || arrangeMode
                                ? 'hover:-translate-y-1.5 cursor-grab active:cursor-grabbing'
                                : runQueue.length > 0 && chainRunsEnabled
                                  ? 'opacity-50 hover:opacity-80 cursor-grab active:cursor-grabbing'
                                  : 'opacity-75 hover:opacity-95 cursor-grab active:cursor-grabbing'
                      }`}
                    >
                      <DominoTileVisual
                        tile={tile}
                        finishId={finishId}
                        widthPx={rackTileW}
                        heightPx={rackTileH}
                        selected={selected}
                        snappedGlow={(playable && !selected && justDrawn) || canExtend}
                      />
                      {inRun && runQueue.length > 1 && (
                        <span
                          aria-hidden="true"
                          className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded border border-[#4E350E] bg-[#E6C580] px-1.5 py-0 font-mono text-[10px] font-bold leading-4 text-[#16100A] shadow-[0_2px_6px_rgba(0,0,0,0.55)] tabular-nums"
                        >
                          {runIndex + 1}
                        </span>
                      )}
                      {justDrawn && !(inRun && runQueue.length > 1) && (
                        <span
                          aria-hidden="true"
                          className="absolute -top-2 left-1/2 -translate-x-1/2 rounded bg-[#C89B54] px-1 text-[9px] font-bold uppercase text-[#14100C]"
                        >
                          New
                        </span>
                      )}
                    </button>
                    {sharedPipWithNext !== null && (chainRunsEnabled || arrangeMode) && (
                      <span
                        aria-hidden="true"
                        title={`Adjacent match on ${sharedPipWithNext}`}
                        className={`mb-6 inline-flex h-1.5 w-2.5 shrink-0 items-center justify-center rounded-full transition-opacity ${
                          bothInRunConsecutive
                            ? 'bg-[#F4D898] shadow-[0_0_8px_rgba(244,216,152,0.85)]'
                            : 'bg-[#C89B54]/55'
                        }`}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}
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
            selected={Boolean(dragHoverTrainId)}
          />
        </div>
      )}

      <SteamTrainCelebration
        visible={Boolean(celebration)}
        winnerName={celebration?.winnerName ?? ''}
        roundNumber={celebration?.roundNumber ?? state.roundNumber}
        isMatchComplete={celebration?.isMatchComplete}
        onDismiss={() => {
          setCelebration(null);
          if (pendingChampionAfterTrainRef.current && state.phase === 'match_complete') {
            pendingChampionAfterTrainRef.current = false;
            soundEngine.playChampionFireworks();
            hapticsEngine.pulseDominoClack();
            setChampionBannerOpen(true);
          }
        }}
      />

      <ChampionFireworksBanner
        visible={championBannerOpen && state.phase === 'match_complete'}
        gameTitle="Mexican Train"
        eyebrow={`Grand Finale · Terminus Reached (${state.roundNumber} Rounds)`}
        headline={
          leaders.length === 1
            ? `${seatDisplayName(leaders[0])} ${leaders[0] === perspectiveSeat ? 'Win' : 'Wins'} the Match!`
            : `Co-Champions: ${leaders.map((s) => seatDisplayName(s)).join(' & ')}`
        }
        subtitle="Lowest cumulative score across the full engine line claims the laurel crown."
        isPlayerVictory={leaders.includes(perspectiveSeat)}
        standings={[...MT_SEAT_ORDER]
          .sort((a, b) => state.scores[a] - state.scores[b])
          .map((seat) => ({
            label: seatDisplayName(seat),
            scoreText: `${state.scores[seat]} pts`,
            detail: leaders.includes(seat) ? 'Lowest Tally · Champion' : 'Final Ledger',
            isChampion: leaders.includes(seat),
            isYou: seat === perspectiveSeat,
          }))}
        canStartNewMatch={!isLive || isHost}
        newMatchLabel="Start New Match"
        onNewMatch={() => void handleAdvanceRoundOrNewMatch()}
        onDismiss={() => setChampionBannerOpen(false)}
      />

      {(() => {
        const mtOpenEnds = [
          getTrainOpenPip(state.trains[perspectiveSeat], state.enginePip),
          getTrainOpenPip(state.trains.mexican, state.enginePip),
          ...MT_SEAT_ORDER.filter(
            (s) => s !== perspectiveSeat && state.markers[s]
          ).map((s) => getTrainOpenPip(state.trains[s], state.enginePip)),
        ];

        return (
          <DominoRackView
            isOpen={rackViewOpen}
            onClose={() => setRackViewOpen(false)}
            tableTheme={tableTheme}
            finishId={finishId}
            tiles={myHand}
            playableIds={legalTileIds}
            invertedIds={rackInvertedIds}
            openEnds={mtOpenEnds}
            brokenPairKeys={rackBrokenPairKeys}
            isMyTurn={isMyTurn}
            titleLabel="Mexican Train · Your Rack"
            turnStatusLabel={formatRackTurnStatus({
              isMyTurn,
              openEnds: mtOpenEnds,
              opponentName: seatDisplayName(state.turnSeat),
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
              setCustomHandOrder(sortRackTilesByPips(myHand).reverse());
              setRackSortMode('pips');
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
