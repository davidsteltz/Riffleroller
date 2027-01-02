import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  DoorOpen,
  Layers,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  Undo2,
  Users,
} from 'lucide-react';
import {
  computeCardLandingJitter,
  createImpactDustMotes,
  getCardDealTiming,
  type ImpactDustMote,
} from '../engine/tactileEffects';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { resolveGolfSlotConfirmTap } from '../engine/travelErgonomics';
import { formatCardAriaLabel, formatCardShortLabel } from '../engine/brailleAccessibility';
import type { PlayingCard } from '../engine/decks';
import { TablePlatePeekModal } from './TablePlatePeekModal';
import { QuickInspectLoupe } from './QuickInspectLoupe';
import { RulesFolio } from './RulesFolio';
import { useQuickInspectLoupe } from '../hooks/useQuickInspectLoupe';
import { ImpactDustLayer } from './ImpactDustLayer';
import { BidiName } from './BidiName';
import type { ContextMenuActionItem } from '../engine/tableContextMenu';
import {
  DEFAULT_GOLF_OPTIONS,
  GOLF_COLUMNS,
  GOLF_ON_DISCARD_OPTIONS,
  buildSoloGolfRoster,
  cancelGolfDiscardTake,
  chooseBotOpeningFlips,
  createGolfMatch,
  decideGolfBotAction,
  discardDrawnGolfCard,
  drawGolfFromStock,
  evaluateGolfGrid,
  flipGolfSlotAfterDiscard,
  flipOpeningGolfCard,
  getGolfCardPointLabel,
  getGolfOnDiscardMeta,
  getGolfSlotColumn,
  passGolfFlipAfterDiscard,
  startNextGolfHole,
  swapDrawnGolfCard,
  takeGolfFromDiscard,
  type GolfBotCount,
  type GolfOptions,
  type GolfPlayerState,
  type GolfState,
  type GolfTotalHoles,
} from '../engine/golfEngine';
import {
  findGolfUserPlayer,
  hydrateGolfStateForViewer,
  reconstructHostGolfState,
  type LiveGolfActionKind,
  type LiveGolfPrivatePlayerDoc,
  type LiveGolfPrivateShoeDoc,
  type LiveGolfRoomDoc,
} from '../engine/liveGolfModel';
import type { ParlorUserIdentity } from '../engine/parlorAuth';
import { TABLE_THEMES, type TableThemeId } from '../engine/tableThemes';
import { soundEngine } from '../engine/soundEngine';
import { hapticsEngine } from '../engine/hapticsEngine';
import {
  loadGolfOnDiscardPref,
  loadGolfSession,
  saveGolfOnDiscardPref,
  saveGolfSession,
} from '../engine/sessionStorage';
import { CardBackArt, CardFacePlate } from './CardVisual';
import { GameplayTableHud, HudControlButton, HudDot } from './GameplayTableHud';
import { getGolfHudSummary } from '../engine/gameplayHudModel';
import { TableFrame } from './TableFrame';
import { useTableContextMenu } from './TableContextMenu';
import { GolfLedger } from './GolfLedger';
import { ChampionFireworksBanner } from './ChampionFireworksBanner';
import { DeckBackHudPill } from './DeckBackSwitcher';
import type { CardBackId } from '../engine/cardBacks';
import { getGolfWidescreenLayoutMetrics } from '../engine/golfLayout';

interface GolfTableProps {
  isActive: boolean;
  tableTheme: TableThemeId;
  cardEdition?: 'standard' | 'adirondack' | 'thousand-islands' | 'tarija' | 'la-tigra' | 'edo' | 'venetia' | 'providence' | 'cimarron' | 'masorah' | 'observatory-52' | 'grimm' | 'wonderland' | 'encore';
  activeCardBack?: CardBackId;
  deckBackOpen?: boolean;
  onOpenDeckBackSwitcher?: (tab?: 'decks' | 'backs') => void;
  resetDealSignal?: number;
  confirmToPlay?: boolean;
  onHandInProgressChange?: (inProgress: boolean) => void;
  parlorIdentity?: ParlorUserIdentity | null;
  liveRoomCode?: string | null;
  liveRoom?: LiveGolfRoomDoc | null;
  livePrivatePlayer?: LiveGolfPrivatePlayerDoc | null;
  livePrivateShoe?: LiveGolfPrivateShoeDoc | null;
  liveSyncError?: string | null;
  onOpenLiveLobby?: () => void;
  onLeaveLiveRoom?: () => void;
  onSubmitLiveAction?: (kind: LiveGolfActionKind, slotIndex?: number) => Promise<void>;
  onStartLiveRoom?: () => Promise<void>;
  onOpenFreeShuffle?: () => void;
  onLogEvent: (category: 'Golf', summary: string, detail: string) => void;
  registerGamepadActions?: (actions: {
    primary: () => void;
    secondary: () => void;
    tertiary: () => void;
    reset: () => void;
    dpadLeft?: () => void;
    dpadRight?: () => void;
    dpadDown?: () => void;
  }) => void;
}

/** Focus cursor: -2 = Discard, -1 = Stock, 0..8 = Player 3x3 Grid slots */
type FocusTarget = -2 | -1 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

const FOCUS_ORDER: FocusTarget[] = [-1, -2, 0, 1, 2, 3, 4, 5, 6, 7, 8];

export const GolfTable: React.FC<GolfTableProps> = ({
  isActive,
  tableTheme,
  cardEdition = 'standard',
  activeCardBack = 'standard',
  deckBackOpen = false,
  onOpenDeckBackSwitcher,
  resetDealSignal = 0,
  confirmToPlay = false,
  onHandInProgressChange,
  parlorIdentity,
  liveRoomCode = null,
  liveRoom = null,
  livePrivatePlayer = null,
  livePrivateShoe = null,
  liveSyncError = null,
  onOpenLiveLobby,
  onLeaveLiveRoom,
  onSubmitLiveAction,
  onStartLiveRoom,
  onOpenFreeShuffle,
  onLogEvent,
  registerGamepadActions,
}) => {
  const themeConfig = TABLE_THEMES[tableTheme];
  const isLightSurface = themeConfig.isLightSurface;
  const { openCardContextMenu, openFeltContextMenu } = useTableContextMenu();
  const presentGolfCard = useCallback(
    (card: PlayingCard): PlayingCard => {
      const isRedSuit = card.suit === 'Hearts' || card.suit === 'Diamonds';
      if (!cardEdition || cardEdition === 'standard') {
        return card.deckType === 'standard'
          ? card
          : { ...card, deckType: 'standard', colorTone: isRedSuit ? 'red' : 'dark' };
      }
      return {
        ...card,
        deckType: cardEdition,
        colorTone:
          cardEdition === 'thousand-islands' || cardEdition === 'tarija'
            ? (isRedSuit ? 'red' : 'indigo')
            : cardEdition === 'la-tigra'
              ? (isRedSuit ? 'red' : 'emerald')
              : cardEdition === 'cimarron' ||
                  cardEdition === 'masorah' ||
                  cardEdition === 'observatory-52' ||
                  cardEdition === 'grimm' ||
                  cardEdition === 'wonderland' ||
                  cardEdition === 'encore' ||
                  cardEdition === 'venetia' ||
                  cardEdition === 'providence'
                ? (isRedSuit ? 'crimson' : 'dark')
                : (isRedSuit ? 'red' : 'dark'),
      };
    },
    [cardEdition]
  );

  const [soloState, setSoloState] = useState<GolfState>(() => {
    const saved = loadGolfSession();
    if (saved) return saved;
    const preferredOnDiscard = loadGolfOnDiscardPref();
    const initialOptions: GolfOptions = {
      ...DEFAULT_GOLF_OPTIONS,
      onDiscard: preferredOnDiscard,
    };
    return createGolfMatch(initialOptions, buildSoloGolfRoster(initialOptions.botCount));
  });

  const [hudExpanded, setHudExpanded] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [rulesFolioOpen, setRulesFolioOpen] = useState(false);
  const [ledgerOpen, setLedgerOpen] = useState(false);
  const [inspectCard, setInspectCard] = useState<PlayingCard | null>(null);
  const quickLoupe = useQuickInspectLoupe({
    onPinnedInspect: (card) => setInspectCard(card),
  });
  const [mobileOpponentsExpanded, setMobileOpponentsExpanded] = useState(false);
  const [armedSlotIdx, setArmedSlotIdx] = useState<number | null>(null);
  const [focusCursor, setFocusCursor] = useState<FocusTarget>(0);
  const [busyLive, setBusyLive] = useState(false);
  const [liveErrorNote, setLiveErrorNote] = useState<string | null>(null);
  const [recentColsFlash, setRecentColsFlash] = useState<Record<string, number[]>>({});
  const [liveNotice, setLiveNotice] = useState<string>('');
  const [championBannerDismissed, setChampionBannerDismissed] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const [discardDustMotes, setDiscardDustMotes] = useState<ImpactDustMote[]>([]);
  const discardDustTimerRef = useRef<number | null>(null);

  // Draft house rules inside popover
  const [draftOptions, setDraftOptions] = useState<GolfOptions>(soloState.options);

  const isLive = Boolean(liveRoomCode && liveRoom);
  const isLiveHost = Boolean(isLive && liveRoom && parlorIdentity && liveRoom.hostUid === parlorIdentity.uid);

  const liveViewerPlayer = useMemo(() => {
    if (!isLive || !liveRoom) return null;
    return findGolfUserPlayer(liveRoom.players, parlorIdentity?.uid);
  }, [isLive, liveRoom, parlorIdentity?.uid]);

  const gameState = useMemo<GolfState>(() => {
    if (isLive && liveRoom) {
      if (isLiveHost && livePrivateShoe && liveRoom.status !== 'lobby') {
        // Host reconstructs cleanly, then masks non-host face-down slots? No — host should also
        // only see face-up cards in the UI! So always hydrate via viewer projection for display!
        const viewerState = hydrateGolfStateForViewer(
          liveRoom,
          liveViewerPlayer?.id ?? null,
          livePrivatePlayer
        );
        // If it's the host's own turn and drawnSource === 'stock', read drawnCard from shoe if private doc lags
        const activeP = liveRoom.players[liveRoom.publicState.turnIndex];
        if (
          liveRoom.publicState.drawnSource === 'stock' &&
          liveViewerPlayer &&
          activeP?.id === liveViewerPlayer.id &&
          !viewerState.drawnCard &&
          livePrivateShoe.drawnCard
        ) {
          return { ...viewerState, drawnCard: livePrivateShoe.drawnCard };
        }
        return viewerState;
      }
      return hydrateGolfStateForViewer(
        liveRoom,
        liveViewerPlayer?.id ?? null,
        livePrivatePlayer
      );
    }
    return soloState;
  }, [isLive, isLiveHost, livePrivatePlayer, livePrivateShoe, liveRoom, liveViewerPlayer, soloState]);

  const viewerPlayerId = isLive
    ? (liveViewerPlayer?.id ?? gameState.players[0]?.id ?? 'p-0')
    : (gameState.players[0]?.id ?? 'p-0');

  const viewerPlayer = useMemo(
    () => gameState.players.find((p) => p.id === viewerPlayerId) ?? gameState.players[0],
    [gameState.players, viewerPlayerId]
  );

  const opponents = useMemo(
    () => gameState.players.filter((p) => p.id !== viewerPlayer?.id),
    [gameState.players, viewerPlayer?.id]
  );

  const widescreenLayout = useMemo(
    () => getGolfWidescreenLayoutMetrics(opponents.length),
    [opponents.length]
  );

  const activePlayer = gameState.players[gameState.turnIndex] ?? gameState.players[0];
  const isViewerTurn =
    (!isLive || liveRoom?.status === 'active') &&
    Boolean(viewerPlayer) &&
    activePlayer?.id === viewerPlayer.id;

  const viewerEval = useMemo(
    () =>
      viewerPlayer
        ? evaluateGolfGrid(viewerPlayer.grid, gameState.options)
        : evaluateGolfGrid([], gameState.options),
    [viewerPlayer, gameState.options]
  );

  const viewerNeedsOpeningFlip =
    (!isLive || liveRoom?.status === 'active') &&
    gameState.phase === 'opening_flip' &&
    viewerEval.faceUpCount < 2;

  const isLobbyWaiting = isLive && liveRoom?.status === 'lobby';
  const topDiscard = gameState.discard.length > 0 ? gameState.discard[gameState.discard.length - 1] : null;
  const stockCount = isLive && liveRoom ? liveRoom.publicState.stockCount : gameState.stock.length;
  const discardCount = isLive && liveRoom ? liveRoom.publicState.discardCount : gameState.discard.length;

  // Refs for keyboard focus synchronization
  const stockBtnRef = useRef<HTMLButtonElement | null>(null);
  const discardBtnRef = useRef<HTMLButtonElement | null>(null);
  const slotBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastEventSeqRef = useRef<number>(gameState.lastEvent.seq);

  // Persist solo state to localStorage
  useEffect(() => {
    if (!isLive) {
      saveGolfSession(soloState);
    }
  }, [isLive, soloState]);

  // Keep draft options synced when solo state options change
  useEffect(() => {
    setDraftOptions(gameState.options);
  }, [gameState.options]);

  // Sound, haptics, and brass column-cancel flash on state transitions
  useEffect(() => {
    const ev = gameState.lastEvent;
    if (ev.seq === lastEventSeqRef.current) return;
    lastEventSeqRef.current = ev.seq;

    if (ev.cancelledCols && ev.cancelledCols.length > 0 && ev.playerId) {
      const col = ev.cancelledCols[0];
      const pan = col === 0 ? -0.35 : col === 2 ? 0.35 : 0;
      soundEngine.playBrassChime(pan);
      hapticsEngine.pulseBridgeSnap();
      const pid = ev.playerId;
      const cols = ev.cancelledCols;
      const owner = gameState.players.find((p) => p.id === pid)?.name ?? 'Player';
      setLiveNotice(`${owner} C${cols.map((c) => c + 1).join('+')} cancelled · 0 pts`);
      setRecentColsFlash((prev) => ({ ...prev, [pid]: cols }));
      const timer = window.setTimeout(() => {
        setRecentColsFlash((prev) => {
          const next = { ...prev };
          delete next[pid];
          return next;
        });
      }, 1500);
      return () => window.clearTimeout(timer);
    }

    if (ev.type === 'hole_complete') {
      soundEngine.playBrassChime(0);
      hapticsEngine.pulseCardTap();
      setLedgerOpen(true);
      const summary = `Hole ${gameState.holeNumber} complete`;
      const detail = gameState.players
        .map((p) => `${p.name}: ${p.lastHoleScore ?? 0} (Total ${p.totalScore})`)
        .join(' · ');
      onLogEvent('Golf', summary, detail);
    } else if (ev.type === 'match_complete') {
      setLedgerOpen(true);
      setChampionBannerDismissed(false);
      const viewerWon = Boolean(viewerPlayer && gameState.winnerIds.includes(viewerPlayer.id));
      if (viewerWon) {
        hapticsEngine.pulseBridgeSnap();
      } else {
        soundEngine.playBrassChime(0);
        hapticsEngine.pulseCardTap();
      }
      const winners = gameState.players
        .filter((p) => gameState.winnerIds.includes(p.id))
        .map((p) => p.name)
        .join(' & ');
      onLogEvent(
        'Golf',
        `${gameState.options.totalHoles}-Hole Golf Winner: ${winners}`,
        gameState.players.map((p) => `${p.name} ${p.totalScore}`).join(' · ')
      );
    }
  }, [gameState.holeNumber, gameState.lastEvent, gameState.options.totalHoles, gameState.players, gameState.winnerIds, onLogEvent, viewerPlayer]);

  // Solo Bot Automation: Opening Flips (after human finishes their 2 opening flips)
  useEffect(() => {
    if (isLive || !isActive) return;
    if (soloState.phase !== 'opening_flip') return;
    const human = soloState.players[0];
    if (!human) return;
    const humanFlipped = human.grid.filter((s) => s.faceUp).length;
    if (humanFlipped < 2) return;

    const nextBot = soloState.players.find(
      (p) => p.isBot && p.grid.filter((s) => s.faceUp).length < 2
    );
    if (!nextBot) return;

    const timer = window.setTimeout(() => {
      setSoloState((prev) => {
        if (prev.phase !== 'opening_flip') return prev;
        const bot = prev.players.find(
          (p) => p.id === nextBot.id && p.grid.filter((s) => s.faceUp).length < 2
        );
        if (!bot) return prev;
        const [firstSlot] = chooseBotOpeningFlips(bot.grid);
        soundEngine.playCardFlip(0.18);
        return flipOpeningGolfCard(prev, bot.id, firstSlot);
      });
    }, 240);

    return () => window.clearTimeout(timer);
  }, [isActive, isLive, soloState]);

  // Solo Bot Automation: Active Turns
  useEffect(() => {
    if (isLive || !isActive) return;
    if (
      soloState.phase !== 'turn_choose' &&
      soloState.phase !== 'turn_resolve_stock' &&
      soloState.phase !== 'turn_resolve_discard' &&
      soloState.phase !== 'turn_flip_after_discard'
    ) {
      return;
    }

    const current = soloState.players[soloState.turnIndex];
    if (!current || !current.isBot) return;

    const delayMs =
      soloState.phase === 'turn_choose'
        ? 560
        : soloState.phase === 'turn_resolve_stock' || soloState.phase === 'turn_resolve_discard'
          ? 640
          : 440;

    const timer = window.setTimeout(() => {
      setSoloState((prev) => {
        const actor = prev.players[prev.turnIndex];
        if (!actor || !actor.isBot) return prev;
        const decision = decideGolfBotAction(prev, actor.id);
        if (!decision) return prev;
        const pan = prev.turnIndex % 2 === 0 ? -0.25 : 0.25;
        switch (decision.type) {
          case 'draw_stock':
            soundEngine.playCardDeal(pan);
            return drawGolfFromStock(prev, actor.id);
          case 'take_discard':
            soundEngine.playCardDeal(pan);
            return takeGolfFromDiscard(prev, actor.id);
          case 'swap':
            soundEngine.playCardFlip(pan);
            return swapDrawnGolfCard(prev, actor.id, decision.slotIndex);
          case 'discard_drawn':
            soundEngine.playCardDeal(pan);
            return discardDrawnGolfCard(prev, actor.id);
          case 'pass_flip':
            soundEngine.playCardDeal(pan);
            return passGolfFlipAfterDiscard(prev, actor.id);
          case 'flip':
            soundEngine.playCardFlip(pan);
            return flipGolfSlotAfterDiscard(prev, actor.id, decision.slotIndex);
        }
      });
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [isActive, isLive, soloState]);

  // Dispatch unified player actions (Solo direct or Live action)
  const runAction = useCallback(
    async (kind: LiveGolfActionKind, slotIndex?: number) => {
      if (isLive) {
        if (!onSubmitLiveAction || busyLive) return;
        setBusyLive(true);
        setLiveErrorNote(null);
        try {
          await onSubmitLiveAction(kind, slotIndex);
        } catch (err) {
          setLiveErrorNote(err instanceof Error ? err.message : 'Unable to send table move.');
        } finally {
          setBusyLive(false);
        }
        return;
      }

      const pid = viewerPlayerId;
      setSoloState((prev) => {
        switch (kind) {
          case 'opening_flip': {
            if (slotIndex === undefined) return prev;
            const col = getGolfSlotColumn(slotIndex);
            soundEngine.playCardFlip(col === 0 ? -0.3 : col === 2 ? 0.3 : 0);
            hapticsEngine.pulseCardTap();
            return flipOpeningGolfCard(prev, pid, slotIndex);
          }
          case 'draw_stock':
            soundEngine.playCardDeal(-0.18);
            hapticsEngine.pulseCardTap();
            return drawGolfFromStock(prev, pid);
          case 'take_discard':
            soundEngine.playCardDeal(0.18);
            hapticsEngine.pulseCardTap();
            return takeGolfFromDiscard(prev, pid);
          case 'cancel_discard':
            soundEngine.playCardDeal(0.1);
            return cancelGolfDiscardTake(prev, pid);
          case 'swap': {
            if (slotIndex === undefined) return prev;
            const col = getGolfSlotColumn(slotIndex);
            soundEngine.playCardFlip(col === 0 ? -0.3 : col === 2 ? 0.3 : 0);
            hapticsEngine.pulseCardTap();
            if (!reducedMotion) {
              setDiscardDustMotes((m) =>
                createImpactDustMotes(68, 52, 0.78, m, {
                  reducedMotion,
                  seed: `swap-${prev.holeNumber}-${slotIndex}-${Date.now()}`,
                  radiusPx: 14,
                })
              );
              if (discardDustTimerRef.current !== null) window.clearTimeout(discardDustTimerRef.current);
              discardDustTimerRef.current = window.setTimeout(() => setDiscardDustMotes([]), 420);
            }
            return swapDrawnGolfCard(prev, pid, slotIndex);
          }
          case 'discard_drawn':
            soundEngine.playCardDeal(0.16, 0.85);
            hapticsEngine.pulseCardTap();
            if (!reducedMotion) {
              setDiscardDustMotes((m) =>
                createImpactDustMotes(72, 48, 0.8, m, {
                  reducedMotion,
                  seed: `disc-${prev.holeNumber}-${Date.now()}`,
                  radiusPx: 15,
                })
              );
              if (discardDustTimerRef.current !== null) window.clearTimeout(discardDustTimerRef.current);
              discardDustTimerRef.current = window.setTimeout(() => setDiscardDustMotes([]), 420);
            }
            return discardDrawnGolfCard(prev, pid);
          case 'pass_flip':
            soundEngine.playCardDeal(0.12);
            hapticsEngine.pulseCardTap();
            return passGolfFlipAfterDiscard(prev, pid);
          case 'flip': {
            if (slotIndex === undefined) return prev;
            const col = getGolfSlotColumn(slotIndex);
            soundEngine.playCardFlip(col === 0 ? -0.3 : col === 2 ? 0.3 : 0);
            hapticsEngine.pulseCardTap();
            return flipGolfSlotAfterDiscard(prev, pid, slotIndex);
          }
          case 'next_hole':
            soundEngine.playCardDeal(0);
            hapticsEngine.pulseCardTap();
            return startNextGolfHole(prev);
          case 'new_match':
            soundEngine.playCardDeal(0);
            hapticsEngine.pulseCardTap();
            setChampionBannerDismissed(false);
            return createGolfMatch(
              prev.options,
              buildSoloGolfRoster(prev.options.botCount, 'You')
            );
        }
      });
    },
    [busyLive, isLive, onSubmitLiveAction, viewerPlayerId]
  );

  const handleApplySoloOptions = useCallback(
    (nextOpts: GolfOptions) => {
      if (isLive) return;
      soundEngine.playCardDeal(0);
      hapticsEngine.pulseCardTap();
      saveGolfOnDiscardPref(nextOpts.onDiscard);
      setChampionBannerDismissed(false);
      setSoloState(createGolfMatch(nextOpts, buildSoloGolfRoster(nextOpts.botCount, 'You')));
      setRulesOpen(false);
    },
    [isLive]
  );

  const lastResetDealSignalRef = useRef<number>(resetDealSignal);
  useEffect(() => {
    if (resetDealSignal === lastResetDealSignalRef.current) return;
    lastResetDealSignalRef.current = resetDealSignal;
    if (!isLive) {
      soundEngine.playCardDeal(0);
      hapticsEngine.pulseCardTap();
      setChampionBannerDismissed(false);
      setSoloState((prev) =>
        createGolfMatch(prev.options, buildSoloGolfRoster(prev.options.botCount, 'You'))
      );
    }
  }, [isLive, resetDealSignal]);

  const isHandInProgress =
    !isLive &&
    soloState.phase !== 'hole_complete' &&
    soloState.phase !== 'match_complete' &&
    (soloState.holeNumber > 1 ||
      soloState.phase !== 'opening_flip' ||
      soloState.players.some((p) => p.grid.some((c) => c.faceUp)));

  useEffect(() => {
    if (isActive) {
      onHandInProgressChange?.(isHandInProgress);
    }
  }, [isActive, isHandInProgress, onHandInProgressChange]);

  const canDrawStock =
    !isLobbyWaiting && isViewerTurn && gameState.phase === 'turn_choose' && stockCount > 0;
  const canTakeDiscard =
    !isLobbyWaiting && isViewerTurn && gameState.phase === 'turn_choose' && Boolean(topDiscard);
  const canSwapGrid =
    !isLobbyWaiting &&
    isViewerTurn &&
    (gameState.phase === 'turn_resolve_stock' || gameState.phase === 'turn_resolve_discard') &&
    Boolean(gameState.drawnCard);
  const canDiscardDrawn =
    !isLobbyWaiting &&
    isViewerTurn &&
    gameState.phase === 'turn_resolve_stock' &&
    Boolean(gameState.drawnCard);
  const canCancelDiscard =
    !isLobbyWaiting &&
    isViewerTurn &&
    gameState.phase === 'turn_resolve_discard' &&
    Boolean(gameState.drawnCard);
  const canFlipAfterDiscard =
    !isLobbyWaiting && isViewerTurn && gameState.phase === 'turn_flip_after_discard';
  const onDiscardRule = gameState.options.onDiscard ?? 'no-flip';
  const canPassFlip = canFlipAfterDiscard && onDiscardRule === 'optional-flip';

  const isSlotInteractive = useCallback(
    (slotIndex: number): boolean => {
      if (isLobbyWaiting || !viewerPlayer) return false;
      const slot = viewerPlayer.grid[slotIndex];
      if (!slot) return false;
      if (viewerNeedsOpeningFlip) return !slot.faceUp;
      if (canSwapGrid) return true;
      if (canFlipAfterDiscard) return !slot.faceUp;
      return false;
    },
    [canFlipAfterDiscard, canSwapGrid, isLobbyWaiting, viewerNeedsOpeningFlip, viewerPlayer]
  );

  // Clear tap-safety arming whenever phase, hole, turn, drawn source, or toggle changes
  useEffect(() => {
    setArmedSlotIdx(null);
  }, [gameState.phase, gameState.holeNumber, gameState.turnIndex, gameState.drawnSource, confirmToPlay]);

  const handleSlotActivate = useCallback(
    (slotIndex: number) => {
      if (quickLoupe.consumeSuppressedClick()) return;
      quickLoupe.dismissLoupe('card_action');
      const tap = resolveGolfSlotConfirmTap({
        confirmToPlay,
        slotIdx: slotIndex,
        armedSlotIdx,
        canInteract: isSlotInteractive(slotIndex),
      });
      setArmedSlotIdx(tap.nextArmedSlotIdx);
      if (tap.action === 'arm') {
        soundEngine.playCardSlide(0, 0.42);
        return;
      }
      if (!tap.shouldCommit) return;
      if (viewerNeedsOpeningFlip) {
        void runAction('opening_flip', slotIndex);
      } else if (canSwapGrid) {
        void runAction('swap', slotIndex);
      } else if (canFlipAfterDiscard) {
        void runAction('flip', slotIndex);
      }
    },
    [
      armedSlotIdx,
      canFlipAfterDiscard,
      canSwapGrid,
      confirmToPlay,
      isSlotInteractive,
      quickLoupe,
      runAction,
      viewerNeedsOpeningFlip,
    ]
  );

  const focusDomTarget = useCallback((target: FocusTarget) => {
    setFocusCursor(target);
    if (target === -1) {
      stockBtnRef.current?.focus();
    } else if (target === -2) {
      discardBtnRef.current?.focus();
    } else {
      slotBtnRefs.current[target]?.focus();
    }
  }, []);

  // Keyboard navigation across Stock, Discard, and all 9 grid slots
  useEffect(() => {
    if (!isActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        setLedgerOpen((o) => !o);
        return;
      }

      if (e.key === 's' || e.key === 'S') {
        if (canDrawStock) {
          e.preventDefault();
          void runAction('draw_stock');
        }
        return;
      }

      if (e.key === 'd' || e.key === 'D') {
        if (canTakeDiscard) {
          e.preventDefault();
          void runAction('take_discard');
        }
        return;
      }

      if (e.key === 'x' || e.key === 'X' || e.key === 'Backspace') {
        if (canDiscardDrawn) {
          e.preventDefault();
          void runAction('discard_drawn');
        }
        return;
      }

      if (e.key === 'p' || e.key === 'P') {
        if (canPassFlip) {
          e.preventDefault();
          void runAction('pass_flip');
        }
        return;
      }

      if (e.key === 'Escape') {
        if (quickLoupe.isLoupeOpen || inspectCard) return;
        if (rulesOpen) {
          e.preventDefault();
          setRulesOpen(false);
        } else if (canCancelDiscard) {
          e.preventDefault();
          void runAction('cancel_discard');
        }
        return;
      }

      if (e.key === 'n' || e.key === 'N') {
        if (gameState.phase === 'hole_complete' && (!isLive || isLiveHost)) {
          e.preventDefault();
          void runAction('next_hole');
        }
        return;
      }

      // Direct 1-9 grid slot shortcuts
      if (/^[1-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const idx = Number(e.key) - 1;
        e.preventDefault();
        focusDomTarget(idx as FocusTarget);
        if (isSlotInteractive(idx)) {
          handleSlotActivate(idx);
        }
        return;
      }

      // Arrow key spatial navigation across Stock (-1), Discard (-2), and 3x3 Grid (0..8)
      if (
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown'
      ) {
        e.preventDefault();
        if (focusCursor === -1) {
          if (e.key === 'ArrowRight') focusDomTarget(-2);
          else if (e.key === 'ArrowDown') focusDomTarget(0);
          else if (e.key === 'ArrowLeft') focusDomTarget(-2);
          return;
        }
        if (focusCursor === -2) {
          if (e.key === 'ArrowLeft') focusDomTarget(-1);
          else if (e.key === 'ArrowDown') focusDomTarget(2);
          else if (e.key === 'ArrowRight') focusDomTarget(-1);
          return;
        }
        const row = Math.floor(focusCursor / 3);
        const col = focusCursor % 3;
        if (e.key === 'ArrowLeft') {
          focusDomTarget((row * 3 + ((col + 2) % 3)) as FocusTarget);
        } else if (e.key === 'ArrowRight') {
          focusDomTarget((row * 3 + ((col + 1) % 3)) as FocusTarget);
        } else if (e.key === 'ArrowUp') {
          if (row === 0) {
            focusDomTarget(col === 2 ? -2 : -1);
          } else {
            focusDomTarget(((row - 1) * 3 + col) as FocusTarget);
          }
        } else if (e.key === 'ArrowDown') {
          if (row < 2) {
            focusDomTarget(((row + 1) * 3 + col) as FocusTarget);
          } else {
            focusDomTarget(col === 2 ? -2 : -1);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    canCancelDiscard,
    canDiscardDrawn,
    canDrawStock,
    canPassFlip,
    canTakeDiscard,
    focusCursor,
    focusDomTarget,
    gameState.phase,
    handleSlotActivate,
    inspectCard,
    isActive,
    isLive,
    isLiveHost,
    isSlotInteractive,
    quickLoupe.isLoupeOpen,
    rulesOpen,
    runAction,
  ]);

  // Gamepad controller support
  useEffect(() => {
    if (!isActive || !registerGamepadActions) return;
    registerGamepadActions({
      primary: () => {
        if (gameState.phase === 'hole_complete' && (!isLive || isLiveHost)) {
          void runAction('next_hole');
          return;
        }
        if (focusCursor === -1 && canDrawStock) {
          void runAction('draw_stock');
        } else if (focusCursor === -2 && canTakeDiscard) {
          void runAction('take_discard');
        } else if (focusCursor >= 0 && isSlotInteractive(focusCursor)) {
          handleSlotActivate(focusCursor);
        } else if (canDrawStock) {
          void runAction('draw_stock');
        }
      },
      secondary: () => {
        if (canDiscardDrawn) {
          void runAction('discard_drawn');
        } else if (canPassFlip) {
          void runAction('pass_flip');
        } else if (canCancelDiscard) {
          void runAction('cancel_discard');
        }
      },
      tertiary: () => {
        if (canTakeDiscard) {
          void runAction('take_discard');
        } else {
          setLedgerOpen((o) => !o);
        }
      },
      reset: () => {
        if (gameState.phase === 'hole_complete' && (!isLive || isLiveHost)) {
          void runAction('next_hole');
        } else if (!isLive || isLiveHost) {
          void runAction('new_match');
        }
      },
      dpadLeft: () => {
        const idx = FOCUS_ORDER.indexOf(focusCursor);
        const next = FOCUS_ORDER[(idx - 1 + FOCUS_ORDER.length) % FOCUS_ORDER.length];
        focusDomTarget(next);
      },
      dpadRight: () => {
        const idx = FOCUS_ORDER.indexOf(focusCursor);
        const next = FOCUS_ORDER[(idx + 1) % FOCUS_ORDER.length];
        focusDomTarget(next);
      },
      dpadDown: () => {
        if (focusCursor < 0) {
          focusDomTarget(0);
        } else {
          const nextRow = (Math.floor(focusCursor / 3) + 1) % 3;
          focusDomTarget((nextRow * 3 + (focusCursor % 3)) as FocusTarget);
        }
      },
    });
  }, [
    canCancelDiscard,
    canDiscardDrawn,
    canDrawStock,
    canPassFlip,
    canTakeDiscard,
    focusCursor,
    focusDomTarget,
    gameState.phase,
    handleSlotActivate,
    isActive,
    isLive,
    isLiveHost,
    isSlotInteractive,
    registerGamepadActions,
    runAction,
  ]);

  // Clear concise single-line phase prompt for the fixed-height status band
  const turnInstruction = useMemo(() => {
    if (isLobbyWaiting && liveRoom) {
      return `Live Lobby ${liveRoom.roomCode} — ${liveRoom.players.length} seated (${gameState.deckCount} ${gameState.deckCount === 1 ? 'deck' : 'decks'}).`;
    }
    if (gameState.phase === 'opening_flip') {
      if (viewerNeedsOpeningFlip) {
        const left = Math.max(0, 2 - viewerEval.faceUpCount);
        return `Hole ${gameState.holeNumber} of ${gameState.options.totalHoles} · Flip ${left} ${left === 1 ? 'card' : 'cards'} face up to begin.`;
      }
      return `Waiting for other players to flip their 2 opening cards…`;
    }
    if (gameState.phase === 'turn_choose') {
      if (isViewerTurn) {
        return gameState.finalRoundTriggeredBy
          ? `Final Turn! Draw from Stock or take the top Discard.`
          : `Your turn — Draw from Stock or take the top Discard.`;
      }
      return `${activePlayer?.name ?? 'Player'} is choosing from Stock or Discard…`;
    }
    if (gameState.phase === 'turn_resolve_stock') {
      if (isViewerTurn) {
        if (onDiscardRule === 'must-flip') {
          return `Swap with any of your 9 cards, or discard & flip a face-down card.`;
        }
        if (onDiscardRule === 'optional-flip') {
          return `Swap with any of your 9 cards, or discard (flip optional).`;
        }
        return `Swap with any of your 9 cards, or discard to end your turn.`;
      }
      return `${activePlayer?.name ?? 'Player'} drew from Stock…`;
    }
    if (gameState.phase === 'turn_resolve_discard') {
      if (isViewerTurn) {
        return `Select any of your 9 cards to swap with ${gameState.drawnCard?.shortRank ?? ''}${gameState.drawnCard?.suitSymbol ?? ''}.`;
      }
      return `${activePlayer?.name ?? 'Player'} took from Discard…`;
    }
    if (gameState.phase === 'turn_flip_after_discard') {
      if (isViewerTurn) {
        return onDiscardRule === 'optional-flip'
          ? `Flip one face-down card, or press Pass to end your turn.`
          : `Flip one face-down card.`;
      }
      return `${activePlayer?.name ?? 'Player'} is flipping a card…`;
    }
    return gameState.statusNote;
  }, [
    activePlayer?.name,
    gameState.deckCount,
    gameState.drawnCard?.shortRank,
    gameState.drawnCard?.suitSymbol,
    gameState.finalRoundTriggeredBy,
    gameState.holeNumber,
    gameState.options.totalHoles,
    gameState.phase,
    gameState.statusNote,
    isLobbyWaiting,
    isViewerTurn,
    liveRoom,
    onDiscardRule,
    viewerEval.faceUpCount,
    viewerNeedsOpeningFlip,
  ]);

  const canAdvanceHole = !isLive || isLiveHost;
  const canStartNewMatch = !isLive || isLiveHost;
  const matchWinners = useMemo(
    () => gameState.players.filter((p) => gameState.winnerIds.includes(p.id)),
    [gameState.players, gameState.winnerIds]
  );
  const viewerWonMatch =
    gameState.phase === 'match_complete' &&
    Boolean(viewerPlayer && gameState.winnerIds.includes(viewerPlayer.id));

  const renderOpponentCard = (opp: GolfPlayerState) => {
    const oppEval = evaluateGolfGrid(opp.grid, gameState.options);
    const isOppTurn =
      !isLobbyWaiting &&
      gameState.phase !== 'opening_flip' &&
      gameState.phase !== 'hole_complete' &&
      gameState.phase !== 'match_complete' &&
      activePlayer?.id === opp.id;
    const flashCols = recentColsFlash[opp.id] ?? [];

    return (
      <div
        key={opp.id}
        data-golf-opponent={opp.id}
        className={`flex shrink-0 flex-col gap-1 rounded-xl border px-2 py-1.5 transition-colors ${widescreenLayout.opponentTrayClass} ${
          isLightSurface
            ? isOppTurn
              ? 'border-[#6E4916]/65 bg-[#2A1F14]/[0.11] shadow-[0_2px_12px_rgba(36,24,12,0.14)]'
              : 'border-[#3A2B1C]/22 bg-[#2A1F14]/[0.06]'
            : isOppTurn
              ? 'border-[#E6C580]/65 bg-black/42 shadow-[0_0_20px_rgba(200,155,84,0.16)]'
              : 'border-[#C89B54]/20 bg-black/28'
        }`}
      >
        {/* Opponent Header */}
        <div className="flex items-center justify-between gap-2 text-[11px] xl:text-xs">
          <div className="flex min-w-0 items-center gap-1.5">
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                isOppTurn
                  ? isLightSurface
                    ? 'bg-[#7A4F14] shadow-[0_0_6px_rgba(122,79,20,0.45)]'
                    : 'bg-[#F0CC7A] shadow-[0_0_8px_#F0CC7A]'
                  : isLightSurface
                    ? 'bg-[#3A2B1C]/35'
                    : 'bg-[#FAF7F0]/25'
              }`}
              aria-hidden="true"
            />
            <BidiName
              name={opp.name}
              className={`max-w-[92px] ${
                widescreenLayout.opponentTier === 'spotlight'
                  ? 'xl:max-w-[144px]'
                  : widescreenLayout.opponentTier === 'duo'
                    ? 'xl:max-w-[116px]'
                    : ''
              } truncate font-medium ${
                isLightSurface ? 'text-[#1E160E]' : 'text-[#FAF7F0]'
              }`}
            />
          </div>
          <div className="flex shrink-0 items-baseline gap-1.5 font-mono text-[10px] xl:text-[11px] tabular-nums">
            <span className={isLightSurface ? 'font-semibold text-[#5E3C12]' : 'text-[#F0D18E]'}>
              {oppEval.visibleScore}
            </span>
            {opp.holeScores.length > 0 && (
              <span className={isLightSurface ? 'text-[#4C3D2C]' : 'text-[#B8C4BC]'}>
                ({opp.totalScore})
              </span>
            )}
          </div>
        </div>

        {/* Mini 3x3 Opponent Grid organized by 3 columns for hairline cancellation glow */}
        <div className={`grid grid-cols-3 ${widescreenLayout.opponentGridGapClass}`}>
          {GOLF_COLUMNS.map((colIndices, colIdx) => {
            const cancelled = oppEval.cancelledColumns[colIdx];
            const flashing = flashCols.includes(colIdx);
            return (
              <div
                key={colIdx}
                data-cancelled={cancelled ? 'true' : 'false'}
                className={`flex flex-col ${widescreenLayout.opponentGridGapClass} rounded-md p-[2px] transition-all duration-300 ${
                  cancelled
                    ? `ring-1 ring-[#E6C57A]/80 bg-[#C89B54]/14 shadow-[0_0_12px_rgba(218,176,94,0.34)] ${
                        flashing ? 'scale-[1.03]' : ''
                      }`
                    : ''
                }`}
              >
                {colIndices.map((slotIdx) => {
                  const slot = opp.grid[slotIdx];
                  const faceUp = Boolean(slot?.faceUp);
                  const presentedOppCard = faceUp && slot ? presentGolfCard(slot.card) : null;
                  const oppNote =
                    faceUp && slot
                      ? `${opp.name} · ${getGolfCardPointLabel(slot.card, gameState.options)} pts`
                      : undefined;
                  const oppInspectProps = quickLoupe.bindCardInspect(presentedOppCard, {
                    contextNote: oppNote,
                    sourceId: `golf-opp-${opp.id}-${slotIdx}`,
                  });
                  return (
                    <div
                      key={slotIdx}
                      data-testid={`golf-opp-slot-${opp.id}-${slotIdx}`}
                      {...oppInspectProps}
                      onContextMenu={(e) => {
                        if (!presentedOppCard) return;
                        openCardContextMenu(e, {
                          title: presentedOppCard.name,
                          subtitle: oppNote ?? opp.name,
                          actions: [
                            {
                              id: 'inspect',
                              label: 'Inspect Card',
                              icon: 'inspect',
                              hint: 'Inspector',
                              onSelect: () => setInspectCard(presentedOppCard),
                            },
                          ],
                        });
                      }}
                      style={presentedOppCard ? { WebkitTouchCallout: 'none' } : undefined}
                      className={`relative ${widescreenLayout.opponentCardHeightVarClass} h-[var(--golf-opp-h)] w-[calc(var(--golf-opp-h)*5/7)] aspect-[5/7] shrink-0 overflow-hidden ${widescreenLayout.opponentCardRadiusClass} shadow-[0_2px_6px_rgba(0,0,0,0.45)] ${
                        presentedOppCard ? 'cursor-zoom-in select-none' : ''
                      }`}
                    >
                      {presentedOppCard ? (
                        <CardFacePlate
                          card={presentedOppCard}
                          jumboIndex
                          className="h-full w-full !rounded-[inherit]"
                        />
                      ) : (
                        <CardBackArt deckType={cardEdition} backId={activeCardBack} alt="Face-down card" className="h-full w-full !rounded-[inherit]" />
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const viewerScoreDisplay = viewerPlayer?.holeScores.length
    ? viewerPlayer.totalScore
    : viewerEval.visibleScore;
  const golfFinalRoundActive = Boolean(
    gameState.finalRoundTriggeredBy &&
      gameState.phase !== 'hole_complete' &&
      gameState.phase !== 'match_complete'
  );
  const golfLeader = useMemo(() => {
    if (gameState.players.length === 0) return null;
    const ranked = gameState.players.map((p) => {
      const score = p.holeScores.length
        ? p.totalScore
        : evaluateGolfGrid(p.grid, gameState.options).visibleScore;
      return { name: p.name, score };
    });
    ranked.sort((a, b) => a.score - b.score);
    return ranked[0] ?? null;
  }, [gameState.options, gameState.players]);

  const golfHudSummary = getGolfHudSummary({
    holeNumber: gameState.holeNumber,
    totalHoles: gameState.options.totalHoles,
    phase: gameState.phase,
    viewerScore: viewerScoreDisplay,
    viewerHasCompletedHoles: Boolean(viewerPlayer?.holeScores.length),
    leaderName: golfLeader?.name ?? null,
    leaderScore: golfLeader?.score ?? null,
    finalRoundTriggered: golfFinalRoundActive,
    deckCount: gameState.deckCount,
    isLobbyWaiting: Boolean(isLobbyWaiting),
  });

  const urgentGolfPhaseAction =
    isLobbyWaiting && isLiveHost && onStartLiveRoom ? (
      <HudControlButton
        variant="primary"
        data-testid="golf-live-start-btn"
        disabled={(liveRoom?.players.length ?? 0) < 2}
        onClick={() => void onStartLiveRoom()}
      >
        Deal Hole 1
      </HudControlButton>
    ) : gameState.phase === 'hole_complete' && canAdvanceHole ? (
      <HudControlButton
        variant="primary"
        data-testid="golf-next-hole-btn"
        onClick={() => void runAction('next_hole')}
      >
        <span>Next Hole</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </HudControlButton>
    ) : gameState.phase === 'match_complete' && canStartNewMatch ? (
      <HudControlButton
        variant="primary"
        data-testid="golf-play-again-btn"
        onClick={() => void runAction('new_match')}
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Play Again</span>
      </HudControlButton>
    ) : null;

  return (
    <div className="flex flex-col gap-2 sm:gap-2.5" data-testid="golf-table">
      {/* Screen reader status */}
      {isActive && (
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {liveNotice || turnInstruction}
        </div>
      )}

      {/* Compact Collapsible Edge HUD */}
      <GameplayTableHud
        expanded={hudExpanded}
        onExpandedChange={(next) => {
          setHudExpanded(next);
          if (!next) setRulesOpen(false);
        }}
        ariaLabel="9-Card Golf table HUD"
        gameLabel="9-Card Golf"
        liveRoomCode={isLive && liveRoom ? liveRoom.roomCode : null}
        toggleTestId="golf-hud-toggle"
        containerTestId="golf-hud"
        summaryTestId="golf-status-bar"
        alertTone={golfFinalRoundActive}
        disableEscapeCollapse={rulesOpen || rulesFolioOpen || quickLoupe.isLoupeOpen || Boolean(inspectCard)}
        onOpenRules={() => setRulesFolioOpen(true)}
        rulesOpen={rulesFolioOpen}
        rulesTestId="golf-rules-folio-btn"
        onOpenLive={onOpenLiveLobby}
        liveTestId="golf-hud-live-btn"
        collapsedSummary={
          <div className="flex min-w-0 items-center gap-x-2 overflow-hidden">
            <span className="shrink-0 font-sans text-xs sm:text-[13px] font-semibold text-[#E8C987] tabular-nums">
              {golfHudSummary.holeStatus}
            </span>
            <HudDot />
            <span className="shrink-0 font-sans text-xs sm:text-[13px] font-medium text-[#EFF2F4] tabular-nums">
              {golfHudSummary.scoreStatus}
            </span>
            <HudDot className="hidden sm:inline" />
            <span
              className={`hidden sm:inline truncate text-xs ${
                golfFinalRoundActive
                  ? 'font-medium text-[#F3B079]'
                  : isViewerTurn || viewerNeedsOpeningFlip
                    ? 'font-medium text-[#E9EEF1]'
                    : 'text-[#B2BCC3]'
              }`}
            >
              {turnInstruction.replace(/^Hole\s+\d+\s+of\s+\d+\s*·\s*/i, '')}
            </span>
          </div>
        }
        inlineAction={urgentGolfPhaseAction}
        metrics={golfHudSummary.metrics}
        expandedStatus={
          <div className="flex flex-col gap-2">
            <p className="font-sans text-xs text-[#D5DDE2]">{turnInstruction}</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#C6D0D6] tabular-nums">
              {gameState.players.map((player) => {
                const ev = evaluateGolfGrid(player.grid, gameState.options);
                const score = player.holeScores.length ? player.totalScore : ev.visibleScore;
                const isTurn =
                  !isLobbyWaiting &&
                  gameState.phase !== 'opening_flip' &&
                  gameState.phase !== 'hole_complete' &&
                  gameState.phase !== 'match_complete' &&
                  activePlayer?.id === player.id;
                return (
                  <span key={player.id} className="inline-flex items-center gap-1.5">
                    <BidiName
                      name={player.name}
                      className={isTurn ? 'font-semibold text-[#E8C987]' : 'font-medium text-[#E5E9EC]'}
                    />
                    <span className="text-[#9FAAB1]">{score}</span>
                  </span>
                );
              })}
            </div>
          </div>
        }
        expandedControls={
          <>
            <div className="flex flex-wrap items-center gap-2">
              {onOpenDeckBackSwitcher && (
                <DeckBackHudPill
                  deckType={cardEdition}
                  cardBack={activeCardBack}
                  isOpen={deckBackOpen}
                  onClick={() => onOpenDeckBackSwitcher('decks')}
                />
              )}

              {/* House Rules Popover Trigger (Solo) */}
              {!isLive && (
                <div className="sm:relative">
                  <HudControlButton
                    variant={rulesOpen ? 'active' : 'default'}
                    data-testid="golf-rules-btn"
                    aria-expanded={rulesOpen}
                    onClick={() => {
                      setDraftOptions(soloState.options);
                      setRulesOpen((o) => !o);
                    }}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                    <span>House Rules</span>
                  </HudControlButton>

                  {rulesOpen && (
                    <div
                      data-testid="golf-rules-popover"
                      role="dialog"
                      aria-label="9-Card Golf House Rules"
                      className="scrollbar-quiet absolute left-0 right-0 top-full z-40 mx-auto mt-2 max-h-[75dvh] w-full max-w-[348px] overflow-y-auto rounded-xl border border-[#C89B54]/40 bg-[#101416]/[0.97] p-4 text-[#F5F1E6] shadow-[0_20px_50px_rgba(0,0,0,0.72)] sm:left-0 sm:right-auto sm:mx-0 sm:w-[328px] sm:max-w-none"
                    >
                      <div className="flex items-center justify-between border-b border-[#FAF7F0]/10 pb-2">
                        <h2 className="font-sans text-sm font-semibold text-[#FAF7F0]">
                          House Rules &amp; Table
                        </h2>
                        <span className="font-sans text-[11px] font-medium text-[#C89B54]">
                          Solo
                        </span>
                      </div>

                      <div className="mt-3 space-y-3 text-xs">
                        {/* Opponents */}
                        <div>
                          <p className="mb-1.5 font-sans text-[11px] font-medium text-[#AEB8BF]">
                            Parlor Bots
                          </p>
                          <div className="rr-seg w-full grid grid-cols-3" style={{ backgroundColor: themeConfig.controlTrayBg }}>
                            {([1, 2, 3] as GolfBotCount[]).map((cnt) => (
                              <button
                                key={cnt}
                                type="button"
                                data-active={draftOptions.botCount === cnt ? 'true' : 'false'}
                                onClick={() => setDraftOptions((o) => ({ ...o, botCount: cnt }))}
                                className="rr-seg-item py-1.5 text-xs font-medium"
                              >
                                {cnt} {cnt === 1 ? 'Bot' : 'Bots'}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Course length */}
                        <div>
                          <p className="mb-1.5 font-sans text-[11px] font-medium text-[#AEB8BF]">
                            Course Length
                          </p>
                          <div className="rr-seg w-full grid grid-cols-3" style={{ backgroundColor: themeConfig.controlTrayBg }}>
                            {([3, 9, 18] as GolfTotalHoles[]).map((holes) => (
                              <button
                                key={holes}
                                type="button"
                                data-active={draftOptions.totalHoles === holes ? 'true' : 'false'}
                                onClick={() => setDraftOptions((o) => ({ ...o, totalHoles: holes }))}
                                className="rr-seg-item py-1.5 text-xs font-medium"
                              >
                                {holes} Holes
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* 2s scoring toggle */}
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="font-medium text-[#FAF7F0]">Twos (2s)</p>
                            <p className="text-[11px] text-[#AEB8BF]">Bonus −2 or face value 2</p>
                          </div>
                          <div className="rr-seg" style={{ backgroundColor: themeConfig.controlTrayBg }}>
                            <button
                              type="button"
                              data-testid="golf-rule-twos-minus"
                              data-active={draftOptions.twosMinusTwo ? 'true' : 'false'}
                              onClick={() => setDraftOptions((o) => ({ ...o, twosMinusTwo: true }))}
                              className="rr-seg-item px-2.5 py-1 text-[11px] font-medium"
                            >
                              −2
                            </button>
                            <button
                              type="button"
                              data-testid="golf-rule-twos-face"
                              data-active={!draftOptions.twosMinusTwo ? 'true' : 'false'}
                              onClick={() =>
                                setDraftOptions((o) => ({
                                  ...o,
                                  twosMinusTwo: false,
                                  keepTripleTwos: false,
                                }))
                              }
                              className="rr-seg-item px-2.5 py-1 text-[11px] font-medium"
                            >
                              +2
                            </button>
                          </div>
                        </div>

                        {/* Triple 2s column rule */}
                        <div
                          className={`flex items-center justify-between gap-2 transition-opacity ${
                            draftOptions.twosMinusTwo ? 'opacity-100' : 'opacity-60'
                          }`}
                        >
                          <div>
                            <p className="font-medium text-[#FAF7F0]">Triple 2s Column</p>
                            <p className="text-[11px] text-[#AEB8BF]">
                              {draftOptions.twosMinusTwo
                                ? 'Cancel to 0 or stack three 2s for −6'
                                : 'Requires 2s = −2'}
                            </p>
                          </div>
                          <div className="rr-seg shrink-0" style={{ backgroundColor: themeConfig.controlTrayBg }}>
                            <button
                              type="button"
                              data-testid="golf-rule-triple-twos-cancel"
                              data-active={!(draftOptions.twosMinusTwo && draftOptions.keepTripleTwos) ? 'true' : 'false'}
                              onClick={() =>
                                setDraftOptions((o) => ({ ...o, keepTripleTwos: false }))
                              }
                              className="rr-seg-item px-2 py-1 text-[11px] font-medium whitespace-nowrap"
                            >
                              0
                            </button>
                            <button
                              type="button"
                              data-testid="golf-rule-triple-twos-stack"
                              data-active={Boolean(draftOptions.twosMinusTwo && draftOptions.keepTripleTwos) ? 'true' : 'false'}
                              onClick={() =>
                                setDraftOptions((o) => ({
                                  ...o,
                                  twosMinusTwo: true,
                                  keepTripleTwos: true,
                                }))
                              }
                              className="rr-seg-item px-2 py-1 text-[11px] font-medium whitespace-nowrap"
                            >
                              −6
                            </button>
                          </div>
                        </div>

                        {/* Jokers toggle */}
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="font-medium text-[#FAF7F0]">Jokers (−2 pts)</p>
                            <p className="text-[11px] text-[#AEB8BF]">2 Jokers per deck</p>
                          </div>
                          <div className="rr-seg" style={{ backgroundColor: themeConfig.controlTrayBg }}>
                            <button
                              type="button"
                              data-testid="golf-rule-jokers-off"
                              data-active={!draftOptions.includeJokers ? 'true' : 'false'}
                              onClick={() =>
                                setDraftOptions((o) => ({
                                  ...o,
                                  includeJokers: false,
                                  wildJokers: false,
                                }))
                              }
                              className="rr-seg-item px-2.5 py-1 text-[11px] font-medium"
                            >
                              Off
                            </button>
                            <button
                              type="button"
                              data-testid="golf-rule-jokers-on"
                              data-active={draftOptions.includeJokers ? 'true' : 'false'}
                              onClick={() => setDraftOptions((o) => ({ ...o, includeJokers: true }))}
                              className="rr-seg-item px-2.5 py-1 text-[11px] font-medium"
                            >
                              On
                            </button>
                          </div>
                        </div>

                        {/* Wild Jokers toggle */}
                        <div
                          className={`flex items-center justify-between gap-2 transition-opacity ${
                            draftOptions.includeJokers ? 'opacity-100' : 'opacity-60'
                          }`}
                        >
                          <div>
                            <p className="font-medium text-[#FAF7F0]">Wild Jokers</p>
                            <p className="text-[11px] text-[#AEB8BF]">
                              Match any rank to cancel a column
                            </p>
                          </div>
                          <div className="rr-seg shrink-0" style={{ backgroundColor: themeConfig.controlTrayBg }}>
                            <button
                              type="button"
                              data-testid="golf-rule-wild-jokers-off"
                              data-active={!(draftOptions.includeJokers && draftOptions.wildJokers) ? 'true' : 'false'}
                              onClick={() =>
                                setDraftOptions((o) => ({ ...o, wildJokers: false }))
                              }
                              className="rr-seg-item px-2.5 py-1 text-[11px] font-medium"
                            >
                              Off
                            </button>
                            <button
                              type="button"
                              data-testid="golf-rule-wild-jokers-on"
                              data-active={Boolean(draftOptions.includeJokers && draftOptions.wildJokers) ? 'true' : 'false'}
                              onClick={() =>
                                setDraftOptions((o) => ({
                                  ...o,
                                  includeJokers: true,
                                  wildJokers: true,
                                }))
                              }
                              className="rr-seg-item px-2.5 py-1 text-[11px] font-medium"
                            >
                              On
                            </button>
                          </div>
                        </div>

                        {/* On Discard rule segmented control */}
                        <div>
                          <p className="mb-1.5 font-sans text-[11px] font-medium text-[#AEB8BF]">
                            On Discard
                          </p>
                          <div
                            role="group"
                            aria-label="On Discard rule"
                            className="rr-seg w-full grid grid-cols-3"
                            style={{ backgroundColor: themeConfig.controlTrayBg }}
                          >
                            {GOLF_ON_DISCARD_OPTIONS.map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                data-testid={`golf-rule-ondiscard-${opt.id}`}
                                data-active={draftOptions.onDiscard === opt.id ? 'true' : 'false'}
                                onClick={() => {
                                  saveGolfOnDiscardPref(opt.id);
                                  setDraftOptions((o) => ({ ...o, onDiscard: opt.id }));
                                }}
                                className="rr-seg-item py-1.5 text-[11px] font-medium whitespace-nowrap"
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                          <p
                            data-testid="golf-rule-ondiscard-caption"
                            className="mt-1 text-[11px] leading-snug text-[#AEB8BF]"
                          >
                            {getGolfOnDiscardMeta(draftOptions.onDiscard).description}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#FAF7F0]/10 pt-3">
                        <HudControlButton onClick={() => setRulesOpen(false)}>
                          Cancel
                        </HudControlButton>
                        <HudControlButton
                          variant="primary"
                          data-testid="golf-rules-apply"
                          onClick={() => handleApplySoloOptions(draftOptions)}
                        >
                          Apply &amp; Deal
                        </HudControlButton>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Scorecard Toggle */}
              <HudControlButton
                variant={ledgerOpen ? 'active' : 'default'}
                data-testid="golf-ledger-toggle"
                aria-expanded={ledgerOpen}
                onClick={() => setLedgerOpen((o) => !o)}
              >
                <ClipboardList className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                <span>Scorecard</span>
                <span className="font-semibold text-[#E8C987] tabular-nums">
                  {viewerScoreDisplay}
                </span>
              </HudControlButton>

              {/* New Match */}
              {canStartNewMatch && (
                <HudControlButton
                  data-testid="golf-new-match-btn"
                  onClick={() => void runAction('new_match')}
                  title="Deal a fresh match"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#C7D0D6]" aria-hidden="true" />
                  <span>New Match</span>
                </HudControlButton>
              )}

              {onOpenFreeShuffle && (
                <HudControlButton variant="subtle" onClick={onOpenFreeShuffle}>
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Card Table</span>
                </HudControlButton>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onOpenLiveLobby && (
                <HudControlButton
                  variant={isLive ? 'active' : 'primary'}
                  data-testid="golf-live-btn"
                  onClick={onOpenLiveLobby}
                >
                  <Users className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                  <span>{isLive && liveRoom ? `Live · ${liveRoom.roomCode}` : 'Live Table'}</span>
                </HudControlButton>
              )}

              {isLive && onLeaveLiveRoom && (
                <HudControlButton
                  variant="danger"
                  onClick={onLeaveLiveRoom}
                  title="Leave live Golf room"
                >
                  <DoorOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Leave</span>
                </HudControlButton>
              )}
            </div>
          </>
        }
        expandedFooter={
          <div className="flex flex-wrap items-center justify-between gap-2 tabular-nums">
            <span data-testid="golf-rules-summary-strip">
              Rules: 2s = {gameState.options.twosMinusTwo ? '−2' : '+2'}
              {gameState.options.twosMinusTwo && gameState.options.keepTripleTwos
                ? ' (3×2 = −6)'
                : ''}{' '}
              · {getGolfOnDiscardMeta(onDiscardRule).shortLabel}
              {gameState.options.includeJokers
                ? gameState.options.wildJokers
                  ? ' · Jokers −2 (Wild)'
                  : ' · Jokers −2'
                : ''}
            </span>
            {gameState.deckCount > 1 && (
              <span data-testid="golf-deck-count" className="text-[#E6C580]">
                {gameState.deckCount} Decks ·{' '}
                {gameState.deckCount * (gameState.options.includeJokers ? 54 : 52)} Cards
              </span>
            )}
          </div>
        }
      />

      {/* Sync / Error notice */}
      {(liveSyncError || liveErrorNote) && (
        <div
          role="alert"
          className="rounded-lg border border-[#D47A6A]/45 bg-[#3A1612]/80 px-3.5 py-2 text-xs text-[#F7D7D0]"
        >
          {liveErrorNote ?? liveSyncError}
        </div>
      )}

      {/* Main Baize & Walnut Table */}
      <TableFrame
        theme={tableTheme}
        ariaLabel="9-Card Golf tabletop"
        onFeltContextMenu={(e) =>
          openFeltContextMenu(e, {
            title: '9-Card Golf',
            subtitle: `Hole ${gameState.holeNumber} of ${gameState.options.totalHoles}`,
            showFeltSwatches: true,
            actions: [
              {
                id: 'rules-folio',
                label: 'Rules',
                icon: 'rules' as const,
                onSelect: () => setRulesFolioOpen(true),
              },
              ...(!isLive
                ? [
                    {
                      id: 'house-rules',
                      label: 'House Rules',
                      icon: 'rules' as const,
                      onSelect: () => {
                        setHudExpanded(true);
                        setRulesOpen(true);
                      },
                    },
                  ]
                : []),
              {
                id: 'reset-view',
                label: 'Reset View',
                icon: 'reset',
                separatorBefore: true,
                onSelect: () => {
                  quickLoupe.dismissLoupe('escape');
                  setArmedSlotIdx(null);
                  setRulesOpen(false);
                  setRulesFolioOpen(false);
                  document.getElementById('tabletop')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                },
              },
            ],
          })
        }
      >
        <div className="flex flex-col gap-2">
          {/* Match Champion Celebration Banner */}
          <ChampionFireworksBanner
            visible={gameState.phase === 'match_complete' && matchWinners.length > 0 && !championBannerDismissed}
            gameTitle="9-Card Golf"
            eyebrow={`${gameState.options.totalHoles}-Hole Course Complete`}
            headline={
              matchWinners.length === 1
                ? `${matchWinners[0].name} Wins the Course`
                : `Course Tied: ${matchWinners.map((w) => w.name).join(' & ')}`
            }
            subtitle={`Lowest cumulative score wins (${matchWinners[0]?.totalScore ?? 0} pts)`}
            isPlayerVictory={viewerWonMatch}
            standings={[...gameState.players]
              .sort((a, b) => a.totalScore - b.totalScore)
              .map((p) => ({
                label: p.name,
                scoreText: `${p.totalScore} pts`,
                detail: `${p.holeScores.length} holes`,
                isChampion: gameState.winnerIds.includes(p.id),
                isYou: p.id === viewerPlayerId,
              }))}
            canStartNewMatch={canStartNewMatch}
            newMatchLabel="Deal New Course"
            onNewMatch={() => void runAction('new_match')}
            onDismiss={() => setChampionBannerDismissed(true)}
          />

          {/* Opponents Rail — Desktop/Tablet Full Mini Grids; Mobile Compact Collapsible Strip */}
          {opponents.length > 0 && (
            <section
              aria-label="Opponents"
              data-opponent-tier={widescreenLayout.opponentTier}
              className="w-full"
            >
              {/* Mobile Compact Summary Strip (< sm) */}
              <div className="sm:hidden">
                <div className="flex items-center justify-between gap-2 rounded-lg border border-[#C89B54]/22 bg-black/28 px-2.5 py-1.5">
                  <div className="flex min-w-0 items-center gap-2 overflow-x-auto scrollbar-none">
                    {opponents.map((opp) => {
                      const oEval = evaluateGolfGrid(opp.grid, gameState.options);
                      const isTurn =
                        !isLobbyWaiting &&
                        activePlayer?.id === opp.id &&
                        gameState.phase !== 'opening_flip' &&
                        gameState.phase !== 'hole_complete' &&
                        gameState.phase !== 'match_complete';
                      return (
                        <div
                          key={opp.id}
                          className={`flex shrink-0 items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] ${
                            isTurn
                              ? 'border-[#E6C580]/65 bg-[#C89B54]/16 text-[#FAF7F0]'
                              : 'border-[#FAF7F0]/12 bg-black/25 text-[#E6DFCE]'
                          }`}
                        >
                          <BidiName name={opp.name} className="max-w-[68px] truncate font-medium" />
                          <span className="font-mono text-[10.5px] text-[#F0D18E] tabular-nums">
                            {oEval.visibleScore}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    aria-expanded={mobileOpponentsExpanded}
                    onClick={() => setMobileOpponentsExpanded((v) => !v)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#C89B54]/30 px-2 py-1 text-[11px] font-medium text-[#E6C580]"
                  >
                    <span>{mobileOpponentsExpanded ? 'Hide' : 'Cards'}</span>
                    {mobileOpponentsExpanded ? (
                      <ChevronUp className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3 w-3" aria-hidden="true" />
                    )}
                  </button>
                </div>

                {mobileOpponentsExpanded && (
                  <div className="mt-2 flex gap-2.5 overflow-x-auto pb-1 scrollbar-quiet">
                    {opponents.map(renderOpponentCard)}
                  </div>
                )}
              </div>

              {/* Desktop / Tablet Opponents Rail (>= sm; adaptive headcount sizing at >= xl) */}
              <div
                className={`hidden sm:flex items-stretch justify-center gap-3 overflow-x-auto pb-1 scrollbar-quiet ${widescreenLayout.opponentRailLayoutClass}`}
              >
                {opponents.map(renderOpponentCard)}
              </div>
            </section>
          )}

          {/* Core Felt Workspace: Three-Wing Widescreen Parlor (Left Stock/Discard · Center 3x3 Grid · Right Docked Ledger) */}
          <div
            data-testid="golf-workspace"
            className="grid grid-cols-1 gap-4 items-start xl:grid-cols-[minmax(300px,1fr)_auto_minmax(300px,1fr)] xl:items-center xl:gap-6 2xl:gap-8"
          >
            {/* Active Stage: Below xl keeps Stock/Discard + Grid together; at xl `contents` promotes each wing into its dedicated column */}
            <div className="flex flex-col items-center justify-center gap-3 md:flex-row md:items-center md:gap-5 lg:gap-7 xl:contents">
              {/* Left Wing: Fixed-Geometry Stock / Held / Discard Station */}
              <div
                aria-label="Stock and Discard piles"
                className={`flex flex-row md:flex-col items-center justify-center gap-2 sm:gap-2.5 shrink-0 ${widescreenLayout.pileCardHeightVarClass} xl:col-start-1 xl:justify-self-start xl:self-center xl:gap-3.5 xl:pl-2`}
              >
                {/* Stock & Discard Row */}
                <div className="flex items-start gap-2.5 sm:gap-3 xl:gap-3.5">
                  {/* Stock Pile */}
                  <div
                    className="flex flex-col items-center gap-1.5"
                    onContextMenu={(e) => {
                      if (stockCount <= 0) return;
                      openCardContextMenu(e, {
                        title: 'Stock Deck',
                        subtitle: `${stockCount} remaining`,
                        actions: [
                          {
                            id: 'draw-stock',
                            label: 'Draw from Stock',
                            icon: 'draw',
                            disabled: !canDrawStock,
                            hint: canDrawStock ? 'S' : 'Wait',
                            onSelect: () => void runAction('draw_stock'),
                          },
                        ],
                      });
                    }}
                  >
                    <button
                      ref={stockBtnRef}
                      type="button"
                      data-testid="golf-stock-pile"
                      disabled={!canDrawStock}
                      onClick={() => void runAction('draw_stock')}
                      onFocus={() => setFocusCursor(-1)}
                      aria-label={`Stock · ${stockCount} left`}
                      className={`group relative block h-[var(--golf-pile-h)] w-[calc(var(--golf-pile-h)*5/7)] aspect-[5/7] shrink-0 rounded-[10px] transition-[transform,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D2E22] ${
                        canDrawStock
                          ? 'cursor-pointer ring-2 ring-[#E6C57A]/80 shadow-[0_8px_22px_rgba(0,0,0,0.52),0_0_20px_rgba(200,155,84,0.28)] hover:-translate-y-1'
                          : 'cursor-default opacity-80 shadow-[0_6px_16px_rgba(0,0,0,0.45)]'
                      }`}
                    >
                      {/* Stacked deck edge depth */}
                      {stockCount > 3 && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-1 -right-1 inset-0 rounded-[10px] border border-[#FAF7F0]/25 bg-[#1B1712]"
                        />
                      )}
                      {stockCount > 0 ? (
                        <CardBackArt deckType={cardEdition} backId={activeCardBack} className="relative h-full w-full !rounded-[10px]" />
                      ) : (
                        <div
                          className={`flex h-full w-full items-center justify-center rounded-[10px] border border-dashed font-mono text-[10px] uppercase tracking-[0.12em] ${
                            isLightSurface
                              ? 'border-[#4A3824]/45 bg-[#2A1F14]/[0.07] text-[#3B2D1E]'
                              : 'border-[#C89B54]/40 bg-black/25 text-[#B8C4BC]'
                          }`}
                        >
                          Empty
                        </div>
                      )}
                    </button>
                    <span
                      className={`font-mono text-[10.5px] uppercase tracking-[0.12em] tabular-nums ${
                        isLightSurface ? 'font-semibold text-[#231910]' : 'text-[#DED6C4]'
                      }`}
                    >
                      Stock · {stockCount}
                    </span>
                  </div>

                  {/* Discard Pile */}
                  <div className="relative flex flex-col items-center gap-1.5">
                    <ImpactDustLayer motes={discardDustMotes} reducedMotion={reducedMotion} />
                    {(() => {
                      const presentedDiscard = topDiscard ? presentGolfCard(topDiscard) : null;
                      const discardNote = topDiscard
                        ? `Discard Pile · ${getGolfCardPointLabel(topDiscard, gameState.options)} pts`
                        : undefined;
                      const discardInspectProps = quickLoupe.bindCardInspect(presentedDiscard, {
                        contextNote: discardNote,
                        sourceId: topDiscard ? `golf-discard-${topDiscard.id}` : undefined,
                      });
                      return (
                        <div
                          {...discardInspectProps}
                          onContextMenu={(e) => {
                            if (!presentedDiscard || !topDiscard) return;
                            openCardContextMenu(e, {
                              title: presentedDiscard.name,
                              subtitle: discardNote ?? 'Discard Pile',
                              actions: [
                                {
                                  id: 'inspect',
                                  label: 'Inspect Card',
                                  icon: 'inspect',
                                  hint: 'Inspector',
                                  onSelect: () => setInspectCard(presentedDiscard),
                                },
                                {
                                  id: 'take-discard',
                                  label: 'Take Discard',
                                  icon: 'draw',
                                  disabled: !canTakeDiscard,
                                  hint: canTakeDiscard ? 'D' : 'Locked',
                                  onSelect: () => {
                                    quickLoupe.dismissLoupe('card_action');
                                    void runAction('take_discard');
                                  },
                                },
                              ],
                            });
                          }}
                          style={{ WebkitTouchCallout: 'none' }}
                          className={`group relative flex select-none ${presentedDiscard && !canTakeDiscard ? 'cursor-zoom-in' : ''}`}
                        >
                          <button
                            ref={discardBtnRef}
                            type="button"
                            data-testid="golf-discard-pile"
                            disabled={!canTakeDiscard}
                            onClick={() => {
                              if (quickLoupe.consumeSuppressedClick()) return;
                              quickLoupe.dismissLoupe('card_action');
                              void runAction('take_discard');
                            }}
                            onFocus={() => setFocusCursor(-2)}
                            aria-label={
                              topDiscard
                                ? `${formatCardShortLabel(topDiscard)} · discard · ${getGolfCardPointLabel(topDiscard, gameState.options)} pts`
                                : 'Discard · empty'
                            }
                            style={
                              topDiscard
                                ? (() => {
                                    const j = computeCardLandingJitter(topDiscard.id, {
                                      reducedMotion,
                                      strength: 0.9,
                                    });
                                    return {
                                      transform: `translate3d(${j.xPx}px, ${j.yPx}px, 0) rotate(${j.rotateDeg}deg)`,
                                    };
                                  })()
                                : undefined
                            }
                            className={`relative block h-[var(--golf-pile-h)] w-[calc(var(--golf-pile-h)*5/7)] aspect-[5/7] shrink-0 rounded-[10px] transition-[transform,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D2E22] disabled:pointer-events-none ${
                              canTakeDiscard
                                ? 'cursor-pointer ring-2 ring-[#E6C57A]/80 shadow-[0_8px_22px_rgba(0,0,0,0.52),0_0_20px_rgba(200,155,84,0.28)] hover:-translate-y-1'
                                : 'cursor-default shadow-[0_6px_16px_rgba(0,0,0,0.45)]'
                            }`}
                          >
                            {presentedDiscard && topDiscard ? (
                              <CardFacePlate
                                key={topDiscard.id}
                                card={presentedDiscard}
                                jumboIndex
                                className={`${reducedMotion ? '' : 'card-deal-in '}h-full w-full !rounded-[10px]`}
                              />
                            ) : (
                              <div
                                className={`flex h-full w-full items-center justify-center rounded-[10px] border border-dashed font-mono text-[10px] uppercase tracking-[0.12em] ${
                                  isLightSurface
                                    ? 'border-[#4A3824]/45 bg-[#2A1F14]/[0.07] text-[#3B2D1E]'
                                    : 'border-[#C89B54]/35 bg-black/25 text-[#B8C4BC]'
                                }`}
                              >
                                Discard
                              </div>
                            )}
                          </button>
                          {presentedDiscard && topDiscard && (
                            <button
                              type="button"
                              data-loupe-trigger-btn="true"
                              data-testid={`golf-discard-loupe-btn-${topDiscard.id}`}
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                quickLoupe.openPinned(presentedDiscard, {
                                  contextNote: discardNote,
                                  sourceId: `golf-discard-${topDiscard.id}`,
                                });
                              }}
                              aria-label={`Inspect ${topDiscard.name}`}
                              className="absolute top-1.5 right-1.5 z-30 flex h-6 w-6 items-center justify-center rounded-full border border-[#D4AB60]/85 bg-[#0B0B0D]/90 text-[#F6E2AE] opacity-0 transition-opacity hover:scale-110 group-hover:opacity-100 focus-visible:opacity-100 shadow-md cursor-pointer"
                              title="Inspect Card"
                            >
                              <Search className="h-3 w-3" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      );
                    })()}
                    <span
                      className={`font-mono text-[10.5px] uppercase tracking-[0.12em] tabular-nums ${
                        isLightSurface ? 'font-semibold text-[#231910]' : 'text-[#DED6C4]'
                      }`}
                    >
                      Discard · {discardCount}
                    </span>
                  </div>
                </div>

                {/* Fixed-Height Drawn Card Staging Bay (never shifts layout when drawing/discarding) */}
                <div
                  data-testid="golf-drawn-slot"
                  className={`flex min-h-[clamp(96px,13.2dvh,136px)] xl:min-h-[clamp(112px,14.2dvh,150px)] w-[134px] sm:w-[172px] xl:w-[200px] flex-col items-center justify-center gap-1.5 rounded-xl border px-2.5 py-1.5 xl:px-3 xl:py-2 ${
                    isLightSurface
                      ? 'border-[#3E2E1D]/28 bg-[#2A1F14]/[0.075]'
                      : 'border-[#C89B54]/24 bg-black/25'
                  }`}
                >
                  {gameState.drawnCard && isViewerTurn ? (
                    <>
                      {(() => {
                        const presentedDrawn = presentGolfCard(gameState.drawnCard);
                        const drawnNote = `In Hand · ${getGolfCardPointLabel(gameState.drawnCard, gameState.options)} pts`;
                        const drawnInspectProps = quickLoupe.bindCardInspect(presentedDrawn, {
                          contextNote: drawnNote,
                          sourceId: `golf-drawn-${gameState.drawnCard.id}`,
                        });
                        return (
                          <div
                            {...drawnInspectProps}
                            onContextMenu={(e) => {
                              const actions: ContextMenuActionItem[] = [
                                {
                                  id: 'inspect',
                                  label: 'Inspect Card',
                                  icon: 'inspect',
                                  hint: 'Inspector',
                                  onSelect: () => setInspectCard(presentedDrawn),
                                },
                              ];
                              if (canDiscardDrawn) {
                                actions.push({
                                  id: 'discard-drawn',
                                  label: onDiscardRule === 'must-flip' ? 'Discard & Flip' : 'Discard Card',
                                  icon: 'discard',
                                  hint: 'X',
                                  onSelect: () => {
                                    quickLoupe.dismissLoupe('card_action');
                                    void runAction('discard_drawn');
                                  },
                                });
                              }
                              if (canCancelDiscard) {
                                actions.push({
                                  id: 'put-back',
                                  label: 'Put Back on Discard',
                                  icon: 'return',
                                  hint: 'Undo',
                                  onSelect: () => {
                                    quickLoupe.dismissLoupe('card_action');
                                    void runAction('cancel_discard');
                                  },
                                });
                              }
                              openCardContextMenu(e, {
                                title: presentedDrawn.name,
                                subtitle: drawnNote,
                                actions,
                              });
                            }}
                            style={{ WebkitTouchCallout: 'none' }}
                            className="group relative h-[var(--golf-pile-h)] w-[calc(var(--golf-pile-h)*5/7)] aspect-[5/7] shrink-0 select-none rounded-[9px] ring-2 ring-[#F0CE84] shadow-[0_12px_26px_rgba(0,0,0,0.58)] transition-transform duration-200 cursor-zoom-in"
                          >
                            <CardFacePlate
                              card={presentedDrawn}
                              jumboIndex
                              className="h-full w-full !rounded-[9px]"
                            />
                            <button
                              type="button"
                              data-loupe-trigger-btn="true"
                              data-testid={`golf-drawn-loupe-btn-${gameState.drawnCard.id}`}
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                quickLoupe.openPinned(presentedDrawn, {
                                  contextNote: drawnNote,
                                  sourceId: `golf-drawn-${gameState.drawnCard!.id}`,
                                });
                              }}
                              aria-label={`Inspect ${gameState.drawnCard.name}`}
                              className="absolute top-1 right-1 z-30 flex h-5 w-5 items-center justify-center rounded-full border border-[#D4AB60]/85 bg-[#0B0B0D]/90 text-[#F6E2AE] opacity-0 transition-opacity hover:scale-110 group-hover:opacity-100 focus-visible:opacity-100 shadow-md cursor-pointer"
                              title="Inspect Card"
                            >
                              <Search className="h-2.5 w-2.5" aria-hidden="true" />
                            </button>
                          </div>
                        );
                      })()}
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`font-mono text-[10.5px] font-semibold tabular-nums ${
                            isLightSurface ? 'text-[#5B3A11]' : 'text-[#F0D18E]'
                          }`}
                        >
                          {getGolfCardPointLabel(gameState.drawnCard, gameState.options)} pts
                        </span>
                        {canDiscardDrawn && (
                          <button
                            type="button"
                            data-testid="golf-discard-drawn-btn"
                            onClick={() => void runAction('discard_drawn')}
                            className="rounded-md border border-[#C89B54]/55 bg-[#1B2A22] px-2.5 py-1 text-[11px] font-semibold text-[#FAF7F0] hover:border-[#F0CE84] hover:bg-[#273B30] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] whitespace-nowrap"
                          >
                            {onDiscardRule === 'must-flip' ? 'Discard & Flip' : 'Discard'}
                          </button>
                        )}
                        {canCancelDiscard && (
                          <button
                            type="button"
                            data-testid="golf-cancel-discard-btn"
                            onClick={() => void runAction('cancel_discard')}
                            className="inline-flex items-center gap-1 rounded-md border border-[#FAF7F0]/22 bg-black/35 px-2 py-1 text-[11px] font-medium text-[#E8DFCE] hover:border-[#C89B54]/60 transition-colors"
                          >
                            <Undo2 className="h-3 w-3" aria-hidden="true" />
                            <span>Put Back</span>
                          </button>
                        )}
                      </div>
                    </>
                  ) : gameState.drawnSource && !isViewerTurn ? (
                    <div className="flex flex-col items-center gap-1.5 text-center">
                      <div className="h-[clamp(72px,10.2dvh,96px)] w-[calc(clamp(72px,10.2dvh,96px)*5/7)] xl:h-[var(--golf-pile-h)] xl:w-[calc(var(--golf-pile-h)*5/7)] aspect-[5/7] shrink-0 rounded-[8px] opacity-85 shadow-md">
                        {gameState.drawnSource === 'discard' && gameState.drawnCard ? (
                          <CardFacePlate
                            card={presentGolfCard(gameState.drawnCard)}
                            jumboIndex
                            className="h-full w-full !rounded-[8px]"
                          />
                        ) : (
                          <CardBackArt deckType={cardEdition} backId={activeCardBack} alt="Face-down card" className="h-full w-full !rounded-[8px]" />
                        )}
                      </div>
                      <span
                        className={`font-mono text-[10px] uppercase tracking-[0.1em] ${
                          isLightSurface ? 'font-medium text-[#3A2C1D]' : 'text-[#D8CFAF]'
                        }`}
                      >
                        <BidiName name={activePlayer?.name} /> holding
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 text-center">
                      <div
                        className={`flex h-[var(--golf-pile-h)] w-[calc(var(--golf-pile-h)*5/7)] aspect-[5/7] shrink-0 items-center justify-center rounded-[9px] border border-dashed ${
                          isLightSurface
                            ? 'border-[#4A3824]/40 bg-[#2A1F14]/[0.06]'
                            : 'border-[#C89B54]/30 bg-black/15'
                        }`}
                      >
                        <Sparkles
                          className={`h-4 w-4 ${isLightSurface ? 'text-[#6B4A1B]/60' : 'text-[#C89B54]/45'}`}
                          aria-hidden="true"
                        />
                      </div>
                      <div className="flex h-[28px] items-center justify-center">
                        {canPassFlip ? (
                          <button
                            type="button"
                            data-testid="golf-pass-flip-btn"
                            onClick={() => void runAction('pass_flip')}
                            className="h-[28px] rounded-md border border-[#C89B54]/70 bg-[#1B2A22] px-3 text-[11px] font-semibold text-[#FAF7F0] hover:border-[#F0CE84] hover:bg-[#273B30] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] focus-visible:ring-offset-1 focus-visible:ring-offset-[#0D2E22] whitespace-nowrap"
                          >
                            Pass
                          </button>
                        ) : (
                          <span
                            className={`font-mono text-[10px] uppercase tracking-[0.12em] ${
                              isLightSurface ? 'font-medium text-[#3A2C1D]' : 'text-[#B8C4BC]'
                            }`}
                          >
                            {canFlipAfterDiscard
                              ? 'Flip a card'
                              : viewerNeedsOpeningFlip
                                ? 'Opening flip'
                                : 'In Hand'}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Center Stage: Active Viewer's Generous Centered 3x3 Grid */}
              {viewerPlayer && (
                <section
                  aria-label={`${viewerPlayer.name}'s 3 by 3 Golf grid`}
                  data-testid="golf-player-grid"
                  className="flex flex-col items-center gap-1.5 sm:gap-2 xl:col-start-2 xl:justify-self-center xl:self-center xl:gap-2.5"
                >
                  {/* Player Bar */}
                  <div className="flex w-full items-baseline justify-between gap-4 px-1">
                    <div className="flex items-center gap-2">
                      <BidiName
                        name={viewerPlayer.name}
                        className={`font-display text-base sm:text-lg font-semibold ${
                          isLightSurface ? 'text-[#1E160E]' : 'text-[#FAF7F0]'
                        }`}
                      />
                      {viewerWonMatch && (
                        <Trophy
                          className={`h-4 w-4 ${isLightSurface ? 'text-[#7A4F14]' : 'text-[#F0CC7A]'}`}
                          aria-hidden="true"
                        />
                      )}
                      {viewerEval.cancelledCount > 0 && (
                        <span
                          data-testid="golf-cancelled-count"
                          className={`font-mono text-[10.5px] uppercase tracking-[0.1em] ${
                            isLightSurface ? 'font-semibold text-[#644012]' : 'text-[#F0D18E]'
                          }`}
                        >
                          {viewerEval.cancelledCount}{' '}
                          {viewerEval.cancelledCount === 1 ? 'column' : 'columns'} cancelled
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline gap-3 font-mono text-xs tabular-nums">
                      <span
                        className={isLightSurface ? 'font-semibold text-[#5B3A11]' : 'text-[#F0D18E]'}
                        data-testid="golf-visible-score"
                      >
                        Hole: <strong>{viewerEval.visibleScore}</strong>
                      </span>
                      {viewerPlayer.holeScores.length > 0 && (
                        <span
                          className={isLightSurface ? 'text-[#3A2C1D]' : 'text-[#C8D4CC]'}
                          data-testid="golf-total-score"
                        >
                          Total: <strong>{viewerPlayer.totalScore}</strong>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 3 Vertical Columns — Enables Unified Antique-Brass Hairline Column Cancellation Glow */}
                  <div className="grid grid-cols-3 gap-2 sm:gap-2.5 xl:gap-3">
                    {GOLF_COLUMNS.map((colIndices, colIdx) => {
                      const cancelled = viewerEval.cancelledColumns[colIdx];
                      const colScore = viewerEval.columnScores[colIdx];
                      const flashing = (recentColsFlash[viewerPlayer.id] ?? []).includes(colIdx);

                      return (
                        <div
                          key={colIdx}
                          data-golf-column={colIdx}
                          data-cancelled={cancelled ? 'true' : 'false'}
                          className={`relative flex flex-col items-center gap-1 sm:gap-1.5 xl:gap-2 rounded-xl p-1 xl:p-1.5 transition-all duration-300 ${
                            cancelled
                              ? `ring-1 ring-[#E8C57B]/85 bg-gradient-to-b from-[#C89B54]/18 via-[#C89B54]/10 to-[#C89B54]/16 shadow-[0_0_24px_rgba(218,176,94,0.34),inset_0_0_0_1px_rgba(248,225,168,0.22)] ${
                                  flashing ? 'scale-[1.02]' : ''
                                }`
                              : isLightSurface
                                ? 'bg-[#2A1F14]/[0.06] ring-1 ring-[#3A2B1C]/15'
                                : 'bg-black/14 ring-1 ring-[#FAF7F0]/6'
                          }`}
                        >
                          {colIndices.map((slotIdx) => {
                            const slot = viewerPlayer.grid[slotIdx];
                            const faceUp = Boolean(slot?.faceUp);
                            const interactive = isSlotInteractive(slotIdx);
                            const highlightSwap = canSwapGrid && interactive;
                            const highlightFlip = (viewerNeedsOpeningFlip || canFlipAfterDiscard) && interactive;

                            const gridRow = Math.floor(slotIdx / 3);
                            const gridCol = colIdx;
                            const slotLabel = slot
                              ? formatCardAriaLabel({
                                  card: slot.card,
                                  faceUp,
                                  row: gridRow,
                                  col: gridCol,
                                  points: faceUp
                                    ? getGolfCardPointLabel(slot.card, gameState.options)
                                    : undefined,
                                  tag: highlightSwap
                                    ? 'swap'
                                    : highlightFlip
                                      ? 'flip'
                                      : undefined,
                                })
                              : `Facedown · R${gridRow + 1} C${gridCol + 1}`;

                            const presentedSlotCard = faceUp && slot ? presentGolfCard(slot.card) : null;
                            const isArmedSlot = confirmToPlay && armedSlotIdx === slotIdx && interactive;
                            const slotContextNote =
                              faceUp && slot
                                ? `Column ${colIdx + 1} · ${getGolfCardPointLabel(slot.card, gameState.options)} pts`
                                : undefined;
                            const slotInspectProps = quickLoupe.bindCardInspect(presentedSlotCard, {
                              contextNote: slotContextNote,
                              sourceId: `golf-slot-${slotIdx}`,
                              enableDoubleClick: !(confirmToPlay && interactive),
                            });

                            return (
                              <div
                                key={`${gameState.holeNumber}-${slotIdx}`}
                                {...slotInspectProps}
                                onContextMenu={(e) => {
                                  const actions = [];
                                  if (presentedSlotCard && slot) {
                                    actions.push({
                                      id: 'inspect',
                                      label: 'Inspect Card',
                                      icon: 'inspect' as const,
                                      hint: 'Inspector',
                                      onSelect: () => setInspectCard(presentedSlotCard),
                                    });
                                  }
                                  if (highlightSwap) {
                                    actions.push({
                                      id: 'swap-slot',
                                      label: 'Swap Drawn Card Here',
                                      icon: 'play' as const,
                                      hint: `Slot ${slotIdx + 1}`,
                                      onSelect: () => handleSlotActivate(slotIdx),
                                    });
                                  } else if (highlightFlip) {
                                    actions.push({
                                      id: 'flip-slot',
                                      label: 'Flip Card',
                                      icon: 'flip' as const,
                                      hint: `Slot ${slotIdx + 1}`,
                                      onSelect: () => handleSlotActivate(slotIdx),
                                    });
                                  } else if (!presentedSlotCard) {
                                    actions.push({
                                      id: 'flip-disabled',
                                      label: 'Flip Card',
                                      icon: 'flip' as const,
                                      disabled: true,
                                      hint: 'Locked',
                                      onSelect: () => {},
                                    });
                                  }
                                  openCardContextMenu(e, {
                                    title: presentedSlotCard ? presentedSlotCard.name : `Slot ${slotIdx + 1}`,
                                    subtitle: presentedSlotCard
                                      ? slotContextNote ?? 'Face Up'
                                      : highlightSwap
                                        ? 'Face Down · Swap Target'
                                        : highlightFlip
                                          ? 'Face Down · Flip Target'
                                          : 'Face Down',
                                    actions,
                                  });
                                }}
                                style={presentedSlotCard ? { WebkitTouchCallout: 'none' } : undefined}
                                className={`group relative ${widescreenLayout.viewerCardHeightVarClass} h-[var(--golf-slot-h)] w-[calc(var(--golf-slot-h)*5/7)] aspect-[5/7] shrink-0 select-none ${presentedSlotCard ? 'touch-none ' : ''}${presentedSlotCard && !interactive ? 'cursor-zoom-in' : ''}`}
                              >
                                <button
                                  ref={(el) => {
                                    slotBtnRefs.current[slotIdx] = el;
                                  }}
                                  type="button"
                                  data-testid={`golf-slot-${slotIdx}`}
                                  data-face-up={faceUp ? 'true' : 'false'}
                                  data-interactive={interactive ? 'true' : 'false'}
                                  data-armed={isArmedSlot ? 'true' : 'false'}
                                  disabled={!interactive}
                                  aria-label={slotLabel}
                                  onFocus={() => setFocusCursor(slotIdx as FocusTarget)}
                                  onClick={() => handleSlotActivate(slotIdx)}
                                  style={
                                    reducedMotion
                                      ? undefined
                                      : {
                                          animationDelay: `${getCardDealTiming(slotIdx, 9, reducedMotion).delayMs}ms`,
                                        }
                                  }
                                  className={`${reducedMotion ? '' : 'card-deal-in '}perspective-1200 relative block h-full w-full rounded-[11px] text-left transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6BE72] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D2E22] disabled:pointer-events-none ${
                                    isArmedSlot
                                      ? 'cursor-pointer -translate-y-1.5 ring-2 ring-[#F6D78E] shadow-[0_14px_28px_rgba(0,0,0,0.6),0_0_20px_rgba(242,201,116,0.34)]'
                                      : highlightSwap
                                        ? 'cursor-pointer ring-2 ring-[#E8C57B]/80 shadow-[0_8px_22px_rgba(0,0,0,0.48),0_0_16px_rgba(218,176,94,0.22)] hover:-translate-y-1.5'
                                        : highlightFlip
                                          ? 'cursor-pointer ring-2 ring-[#E8C57B]/75 shadow-[0_8px_20px_rgba(0,0,0,0.46),0_0_14px_rgba(218,176,94,0.2)] hover:-translate-y-1.5'
                                          : 'cursor-default shadow-[0_6px_16px_rgba(0,0,0,0.42)]'
                                  }`}
                                >
                                  <div
                                    className={`preserve-3d relative h-full w-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                      faceUp ? '' : 'rotate-y-180'
                                    }`}
                                  >
                                    {/* Face-Up Woodblock/Ivory Plate (mounted only when faceUp to prevent screen-reader peeking) */}
                                    <div
                                      aria-hidden={!faceUp}
                                      className="backface-hidden absolute inset-0 h-full w-full"
                                    >
                                      {presentedSlotCard && (
                                        <CardFacePlate
                                          card={presentedSlotCard}
                                          jumboIndex
                                          faceDown={!faceUp}
                                          className="h-full w-full !rounded-[11px]"
                                        />
                                      )}
                                    </div>

                                    {/* Face-Down Card Back */}
                                    <div
                                      aria-hidden={faceUp}
                                      className="backface-hidden rotate-y-180 absolute inset-0 h-full w-full"
                                    >
                                      <CardBackArt
                                        deckType={cardEdition}
                                        backId={activeCardBack}
                                        alt={faceUp ? '' : 'Face-down card'}
                                        className="h-full w-full !rounded-[11px]"
                                      />
                                    </div>

                                    {!reducedMotion && faceUp && slot && (
                                      <div
                                        key={`sheen-${slot.card.id}`}
                                        aria-hidden="true"
                                        className="card-flip-sheen pointer-events-none absolute inset-0 z-20 rounded-[11px]"
                                      />
                                    )}
                                  </div>

                                  {/* Subtle slot index hint on hover/focus when targetable */}
                                  {!isArmedSlot && interactive ? (
                                    <span
                                      aria-hidden="true"
                                      className="pointer-events-none absolute right-1.5 bottom-1.5 z-20 rounded bg-[#14110D]/80 px-1 py-0.5 font-mono text-[9px] font-semibold text-[#F0D18E] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                                    >
                                      {slotIdx + 1}
                                    </span>
                                  ) : null}
                                </button>

                                {isArmedSlot && (
                                  <span
                                    aria-hidden="true"
                                    className="pointer-events-none absolute -top-2.5 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-md border border-[#E6C580]/80 bg-[#0B0D10]/95 px-2 py-0.5 text-center font-sans text-[9px] font-semibold uppercase tracking-[0.11em] text-[#F6E2AE] shadow-[0_6px_14px_rgba(0,0,0,0.65)]"
                                  >
                                    Tap again
                                  </span>
                                )}

                                {/* Sibling Discreet Quick-Inspect Loupe Trigger (valid HTML, works even when slot is non-interactive) */}
                                {presentedSlotCard && slot && (
                                  <button
                                    type="button"
                                    data-loupe-trigger-btn="true"
                                    data-testid={`golf-slot-loupe-btn-${slotIdx}`}
                                    onPointerDown={(e) => e.stopPropagation()}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      quickLoupe.openPinned(presentedSlotCard, {
                                        contextNote: slotContextNote,
                                        sourceId: `golf-slot-${slotIdx}`,
                                      });
                                    }}
                                    aria-label={`Inspect ${slot.card.name}`}
                                    className="absolute top-1.5 right-1.5 z-30 flex h-6 w-6 items-center justify-center rounded-full border border-[#D4AB60]/85 bg-[#0B0B0D]/90 text-[#F6E2AE] opacity-0 transition-opacity hover:scale-110 group-hover:opacity-100 focus-visible:opacity-100 shadow-md cursor-pointer"
                                    title="Inspect Card"
                                  >
                                    <Search className="h-3 w-3" aria-hidden="true" />
                                  </button>
                                )}
                              </div>
                            );
                          })}

                          {/* Column Subtotal / Cancelled Readout */}
                          <div
                            className={`pt-0.5 font-mono text-[10.5px] uppercase tracking-[0.12em] tabular-nums ${
                              cancelled ? 'font-semibold text-[#F2D38B]' : 'text-[#C6D2CA]'
                            }`}
                          >
                            {cancelled ? '0 · Cancelled' : `${colScore} pts`}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>

            {/* Right Wing: Heirloom Cream-and-Brass Parlor Scorecard Ledger */}
            {ledgerOpen && (
              <GolfLedger
                players={gameState.players}
                viewerPlayerId={viewerPlayerId}
                holeNumber={gameState.holeNumber}
                options={gameState.options}
                phase={gameState.phase}
                winnerIds={gameState.winnerIds}
                canAdvanceHole={canAdvanceHole}
                canStartNewMatch={canStartNewMatch}
                onNextHole={() => void runAction('next_hole')}
                onNewMatch={() => void runAction('new_match')}
                onClose={() => setLedgerOpen(false)}
                className="xl:col-start-3 xl:justify-self-end xl:self-start xl:w-full xl:max-w-[384px]"
              />
            )}
          </div>
        </div>
      </TableFrame>

      {/* Shared Quick-Inspect Loupe */}
      <QuickInspectLoupe
        item={quickLoupe.loupeItem}
        onDismiss={quickLoupe.dismissLoupe}
        onOpenFullDossier={(card) => setInspectCard(card)}
      />

      {/* Optional Full Lore & Ledger Dossier */}
      <TablePlatePeekModal
        card={inspectCard}
        onClose={() => setInspectCard(null)}
      />

      {/* Deck-Native Parchment Rules Folio */}
      <RulesFolio
        open={rulesFolioOpen}
        onClose={() => setRulesFolioOpen(false)}
        gameId="golf"
        deckType={cardEdition}
      />
    </div>
  );
};

// Re-export helper so host live controller can use reconstructHostGolfState if needed
export { reconstructHostGolfState };
