import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, Copy, DoorOpen, RotateCcw, Search, Users, X } from 'lucide-react';
import type { PlayingCard } from '../engine/decks';
import { TablePlatePeekModal } from './TablePlatePeekModal';
import { QuickInspectLoupe } from './QuickInspectLoupe';
import { useQuickInspectLoupe } from '../hooks/useQuickInspectLoupe';
import { formatCardAriaLabel } from '../engine/brailleAccessibility';
import { computeCardLandingJitter } from '../engine/tactileEffects';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { resolveConfirmToPlayTap } from '../engine/travelErgonomics';
import { resolveScaledCardCompactProp } from '../engine/cardCompactLayout';
import { BidiName } from './BidiName';
import {
  EUCHRE_SEAT_META,
  EUCHRE_SUITS,
  bidRound1,
  bidRound2,
  collectCompletedTrick,
  createEuchreMatch,
  decideBotBid1,
  decideBotBid2,
  decideBotDiscard,
  decideBotPlay,
  discardDealerCard,
  getCurrentLedSuit,
  getEffectiveSuit,
  getLegalPlays,
  getOppositeTeam,
  getSeatTeam,
  isLeftBower,
  isRightBower,
  playEuchreCard,
  startNextHand,
  type EuchreHandSummary,
  type EuchreSeat,
  type EuchreState,
  type EuchreSuit,
} from '../engine/euchreEngine';
import {
  advanceLiveTrickOrHand,
  runHostBotStep,
  submitLiveBid1,
  submitLiveBid2,
  submitLiveCardPlay,
  submitLiveDealerDiscard,
  updateLiveStickTheDealer,
} from '../engine/liveEuchre';
import {
  findUserSeat,
  getCanonicalSeatAtView,
  getLiveTeamLabel,
  getPerspectivePan,
  hydrateEuchreStateForSeat,
  type LiveEuchreRoomDoc,
  type LiveEuchreSeatDoc,
} from '../engine/liveEuchreModel';
import type { ParlorUserIdentity } from '../engine/parlorAuth';
import { loadEuchreSession, saveEuchreSession } from '../engine/sessionStorage';
import { TABLE_THEMES, type TableThemeId } from '../engine/tableThemes';
import { soundEngine } from '../engine/soundEngine';
import { hapticsEngine } from '../engine/hapticsEngine';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { useMeasuredWidth } from '../hooks/useMeasuredWidth';
import {
  computeHeroFanLayout,
  computeTrickCardVisualState,
  getEuchreTrickStageLayout,
} from '../engine/tableCardGeometry';
import { CardBackArt, CardFacePlate, EuchreSuitGlyph } from './CardVisual';
import { EuchreSummaryPlaque } from './EuchreSummaryPlaque';
import { TableFrame } from './TableFrame';
import { useTableContextMenu } from './TableContextMenu';
import { ChampionFireworksBanner } from './ChampionFireworksBanner';
import { DeckBackHudPill } from './DeckBackSwitcher';
import { GameplayTableHud, HudControlButton, HudDot } from './GameplayTableHud';
import { getEuchreHudSummary } from '../engine/gameplayHudModel';
import type { CardBackId } from '../engine/cardBacks';

interface EuchreTableProps {
  isActive: boolean;
  tableTheme: TableThemeId;
  cardEdition?: 'euchre' | 'adirondack';
  activeCardBack?: CardBackId;
  deckBackOpen?: boolean;
  onOpenDeckBackSwitcher?: (tab?: 'decks' | 'backs') => void;
  resetDealSignal?: number;
  confirmToPlay?: boolean;
  onHandInProgressChange?: (inProgress: boolean) => void;
  parlorIdentity?: ParlorUserIdentity | null;
  liveRoomCode?: string | null;
  liveRoom?: LiveEuchreRoomDoc | null;
  liveSeatDocs?: Partial<Record<EuchreSeat, LiveEuchreSeatDoc | null>>;
  liveSyncError?: string | null;
  onRetryLiveSync?: () => void;
  onOpenLiveLobby?: () => void;
  onLeaveLiveRoom?: () => void;
  onLogEvent: (category: 'Euchre', summary: string, detail: string) => void;
  registerGamepadActions: (actions: {
    primary: () => void;
    secondary: () => void;
    tertiary: () => void;
    reset: () => void;
    dpadLeft?: () => void;
    dpadRight?: () => void;
    dpadDown?: () => void;
  }) => void;
}

const SEAT_PAN: Record<EuchreSeat, number> = {
  south: 0,
  west: -0.58,
  north: 0,
  east: 0.58,
};

type EuchreViewportTier = 'mobile' | 'tablet' | 'desktop' | 'wide';

function getEuchreViewportTier(): EuchreViewportTier {
  if (typeof window === 'undefined') return 'wide';
  if (window.matchMedia('(min-width: 1280px)').matches) return 'wide';
  if (window.matchMedia('(min-width: 1024px)').matches) return 'desktop';
  if (window.matchMedia('(min-width: 640px)').matches) return 'tablet';
  return 'mobile';
}

function useEuchreViewportTier(): EuchreViewportTier {
  const [tier, setTier] = useState<EuchreViewportTier>(getEuchreViewportTier);

  useEffect(() => {
    const mqs = [
      window.matchMedia('(min-width: 640px)'),
      window.matchMedia('(min-width: 1024px)'),
      window.matchMedia('(min-width: 1280px)'),
    ];
    const sync = () => setTier(getEuchreViewportTier());
    sync();
    mqs.forEach((mq) => mq.addEventListener('change', sync));
    window.addEventListener('resize', sync);
    return () => {
      mqs.forEach((mq) => mq.removeEventListener('change', sync));
      window.removeEventListener('resize', sync);
    };
  }, []);

  return tier;
}

function skinEuchreCard(card: PlayingCard, edition: 'euchre' | 'adirondack'): PlayingCard {
  if (edition !== 'adirondack') return card;
  const isRedSuit = card.suit === 'Hearts' || card.suit === 'Diamonds';
  return {
    ...card,
    id: card.id.startsWith('euc-') ? `adk-${card.id.slice(4)}` : card.id,
    deckType: 'adirondack',
    colorTone: isRedSuit ? 'red' : 'dark',
  };
}

const ScaledEuchreFace: React.FC<{
  card: PlayingCard;
  scale: number;
  edition?: 'euchre' | 'adirondack';
  className?: string;
}> = ({ card, scale, edition = 'euchre', className = '' }) => {
  const width = Math.round(176 * scale);
  const height = Math.round(248 * scale);
  const renderedCard = skinEuchreCard(card, edition);
  const compactPips = resolveScaledCardCompactProp(176, scale, renderedCard);

  return (
    <div
      className={`relative shrink-0 select-none ${className}`}
      style={{ width, height }}
    >
      <div
        className="pointer-events-none origin-top-left"
        style={{
          width: 176,
          height: 248,
          transform: `scale(${scale})`,
        }}
      >
        <CardFacePlate
          card={renderedCard}
          jumboIndex
          compactPips={compactPips}
          className="h-[248px] w-[176px]"
        />
      </div>
    </div>
  );
};

const MiniOpponentFan: React.FC<{
  count: number;
  deckType?: 'euchre' | 'adirondack';
  orientation?: 'horizontal' | 'vertical';
  dimmed?: boolean;
}> = ({ count, deckType = 'euchre', orientation = 'horizontal', dimmed = false }) => {
  if (count <= 0) {
    return (
      <div
        className="flex h-[54px] items-center justify-center font-mono text-[10px] uppercase tracking-[0.14em] text-[#B9C8C0]/55"
        aria-hidden="true"
      >
        {dimmed ? 'Sitting out' : 'Empty'}
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center ${
        orientation === 'vertical' ? 'h-[42px] sm:h-[58px]' : 'h-[40px] sm:h-[54px]'
      } ${dimmed ? 'opacity-30' : ''}`}
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, idx) => {
        const mid = (count - 1) / 2;
        const offset = idx - mid;
        return (
          <div
            key={idx}
            className="h-[38px] w-[27px] sm:h-[50px] sm:w-[35px] shrink-0 transition-transform duration-200"
            style={{
              marginLeft: idx === 0 ? 0 : -14,
              transform: `translateY(${Math.abs(offset) * 1.4}px) rotate(${offset * 4.5}deg)`,
            }}
          >
            <CardBackArt deckType={deckType} className="h-full w-full shadow-[0_6px_12px_rgba(0,0,0,0.45)]" />
          </div>
        );
      })}
    </div>
  );
};

export const EuchreTable: React.FC<EuchreTableProps> = ({
  isActive,
  tableTheme,
  cardEdition = 'euchre',
  activeCardBack = 'euchre',
  deckBackOpen = false,
  onOpenDeckBackSwitcher,
  resetDealSignal = 0,
  confirmToPlay = false,
  onHandInProgressChange,
  parlorIdentity = null,
  liveRoomCode = null,
  liveRoom = null,
  liveSeatDocs = {},
  liveSyncError = null,
  onRetryLiveSync,
  onOpenLiveLobby,
  onLeaveLiveRoom,
  onLogEvent,
  registerGamepadActions,
}) => {
  const viewportTier = useEuchreViewportTier();
  const reducedMotion = usePrefersReducedMotion();
  const [soloState, setSoloState] = useState<EuchreState>(() => loadEuchreSession() ?? createEuchreMatch());
  const [goAloneChecked, setGoAloneChecked] = useState(false);
  const [soloSeatCallouts, setSoloSeatCallouts] = useState<Partial<Record<EuchreSeat, string>>>({});
  const [rulesOpen, setRulesOpen] = useState(false);
  const [selectedHandIndex, setSelectedHandIndex] = useState(0);
  const [keyboardFocusActive, setKeyboardFocusActive] = useState(false);
  const [announcement, setAnnouncement] = useState('Euchre table ready.');
  const [copiedLiveCode, setCopiedLiveCode] = useState(false);
  const [liveActionError, setLiveActionError] = useState<string | null>(null);
  const [handHistory, setHandHistory] = useState<EuchreHandSummary[]>([]);
  const [customHandOrder, setCustomHandOrder] = useState<string[]>([]);
  const [draggingCardId, setDraggingCardId] = useState<string | null>(null);
  const [trickDropHover, setTrickDropHover] = useState(false);
  const [peekCardId, setPeekCardId] = useState<string | null>(null);
  const [armedCardId, setArmedCardId] = useState<string | null>(null);
  const [championBannerOpen, setChampionBannerOpen] = useState(false);
  const [hudExpanded, setHudExpanded] = useState(false);
  const [inspectCard, setInspectCard] = useState<PlayingCard | null>(null);
  const quickLoupe = useQuickInspectLoupe();
  const quickLoupeRef = useRef(quickLoupe);
  quickLoupeRef.current = quickLoupe;

  const lastLoggedHandRef = useRef<string | null>(null);
  const lastHostStepKeyRef = useRef<string | null>(null);
  const lastLiveSoundVersionRef = useRef<number>(0);
  const lastHistoryMatchIdRef = useRef<string | null>(null);
  const lastHandOrderKeyRef = useRef<string | null>(null);
  const lastCelebratedMatchKeyRef = useRef<string | null>(
    soloState.phase === 'match_complete' ? soloState.matchId : null
  );
  const rulesModalRef = useRef<HTMLDivElement | null>(null);
  const handBandRef = useRef<HTMLDivElement | null>(null);
  const handContainerRef = useRef<HTMLDivElement | null>(null);
  const trickArenaRef = useRef<HTMLDivElement | null>(null);
  const handBandWidth = useMeasuredWidth(handBandRef, 40);
  const trickArenaWidth = useMeasuredWidth(trickArenaRef, 44);
  const trickDropHoverRef = useRef(false);
  const playDropInfoRef = useRef<{
    canPlay: boolean;
    legalIds: Set<string>;
    onPlay: (card: PlayingCard) => void;
  }>({ canPlay: false, legalIds: new Set(), onPlay: () => {} });
  const handSlotRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const handButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const handFlipRectsRef = useRef<Map<string, DOMRect>>(new Map());
  const handFlipTimerRef = useRef<number | null>(null);
  const handSettleTimerRef = useRef<number | null>(null);
  const peekTimerRef = useRef<number | null>(null);
  const handDropSettleRef = useRef<{
    cardId: string;
    tx: number;
    ty: number;
    tiltDeg: number;
  } | null>(null);
  const handDragCleanupRef = useRef<(() => void) | null>(null);
  const suppressCardClickRef = useRef<boolean>(false);
  const handDragRef = useRef<{
    cardId: string;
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
  const bottomHandRef = useRef<PlayingCard[]>([]);
  useDialogFocus(rulesOpen, rulesModalRef, () => setRulesOpen(false), true);

  const themeConfig = TABLE_THEMES[tableTheme];
  const isLightSurface = themeConfig.isLightSurface;
  const { openCardContextMenu, openFeltContextMenu } = useTableContextMenu();

  const isLiveMode = Boolean(liveRoom && liveRoom.status !== 'finished');
  const isConnectingLiveRoom = Boolean(liveRoomCode && !isLiveMode);
  const myUid = parlorIdentity?.uid ?? null;
  const liveSeatedCanonical =
    isLiveMode && liveRoom ? findUserSeat(liveRoom.seats, myUid) : null;
  const myCanonicalSeat: EuchreSeat = liveSeatedCanonical ?? 'south';
  const isSpectator = isLiveMode && liveSeatedCanonical === null;
  const isRoomHost = Boolean(isLiveMode && liveRoom && myUid && liveRoom.hostUid === myUid);

  useEffect(() => {
    setLiveActionError(null);
  }, [liveRoom?.roomCode, liveRoom?.version, isLiveMode]);

  const state = useMemo<EuchreState>(() => {
    if (isLiveMode && liveRoom) {
      return hydrateEuchreStateForSeat(liveRoom.publicState, liveSeatDocs);
    }
    return soloState;
  }, [isLiveMode, liveRoom, liveSeatDocs, soloState]);

  // Trigger dramatic Grand Champion fireworks banner when Euchre match completes
  useEffect(() => {
    if (state.phase !== 'match_complete') {
      setChampionBannerOpen(false);
      return;
    }
    if (lastCelebratedMatchKeyRef.current === state.matchId) return;
    lastCelebratedMatchKeyRef.current = state.matchId;
    if (!isActive) return;

    soundEngine.playChampionFireworks();
    hapticsEngine.pulseBridgeSnap();
    setChampionBannerOpen(true);
  }, [isActive, state.matchId, state.phase]);

  const seatCallouts = useMemo(() => {
    if (isLiveMode && liveRoom) {
      return liveRoom.publicState.callouts ?? {};
    }
    return soloSeatCallouts;
  }, [isLiveMode, liveRoom, soloSeatCallouts]);

  const myTeam = getSeatTeam(myCanonicalSeat);
  const oppTeam = getOppositeTeam(myTeam);

  const getSeatLabel = useCallback(
    (canonicalSeat: EuchreSeat, short = false): string => {
      if (isLiveMode && liveRoom) {
        if (!isSpectator && canonicalSeat === myCanonicalSeat) return 'You';
        return liveRoom.seats[canonicalSeat]?.displayName ?? EUCHRE_SEAT_META[canonicalSeat].name;
      }
      return short
        ? EUCHRE_SEAT_META[canonicalSeat].shortLabel
        : EUCHRE_SEAT_META[canonicalSeat].name;
    },
    [isLiveMode, isSpectator, liveRoom, myCanonicalSeat]
  );

  const getSeatCardCount = useCallback(
    (canonicalSeat: EuchreSeat): number => {
      if (isLiveMode && liveRoom) {
        return liveRoom.publicState.handCounts[canonicalSeat] ?? state.hands[canonicalSeat].length;
      }
      return state.hands[canonicalSeat].length;
    },
    [isLiveMode, liveRoom, state.hands]
  );

  useEffect(() => {
    saveEuchreSession(soloState);
  }, [soloState]);

  useEffect(() => {
    if (isActive) {
      soundEngine.setDeckStock('euchre');
    }
  }, [isActive]);

  // Subtle tactile cue when remote players act in a live room
  useEffect(() => {
    if (!isLiveMode || !liveRoom) {
      lastLiveSoundVersionRef.current = 0;
      return;
    }
    if (lastLiveSoundVersionRef.current !== 0 && liveRoom.version > lastLiveSoundVersionRef.current) {
      const pub = liveRoom.publicState;
      const actorSeat = pub.currentTrick[pub.currentTrick.length - 1]?.seat ?? pub.turnSeat;
      const pan = getPerspectivePan(actorSeat, myCanonicalSeat);
      if (pub.currentTrick.length > 0 && pub.phase === 'playing') {
        soundEngine.playCardFlip(pan);
      } else if (pub.phase === 'trick_complete') {
        soundEngine.playCardFlip(pan);
        hapticsEngine.pulseCardTap();
      }
    }
    lastLiveSoundVersionRef.current = liveRoom.version;
  }, [isLiveMode, liveRoom, myCanonicalSeat]);

  // Announce updates cleanly for assistive technology
  useEffect(() => {
    if (state.statusNote) {
      setAnnouncement(state.statusNote);
    }
  }, [state.statusNote]);

  // Reset hand history whenever a fresh match starts
  useEffect(() => {
    if (lastHistoryMatchIdRef.current !== state.matchId) {
      lastHistoryMatchIdRef.current = state.matchId;
      setHandHistory([]);
    }
  }, [state.matchId]);

  // Log completed hands & matches into Riffleroller's Table Log and match recap ledger once per hand
  useEffect(() => {
    if (
      (state.phase === 'hand_complete' || state.phase === 'match_complete') &&
      state.lastHandSummary
    ) {
      const sum = state.lastHandSummary;
      setHandHistory((prev) => {
        if (prev.some((h) => h.handNumber === sum.handNumber)) return prev;
        return [...prev, sum].sort((a, b) => a.handNumber - b.handNumber);
      });

      const logKey = `${state.matchId}-h${sum.handNumber}`;
      if (lastLoggedHandRef.current !== logKey) {
        lastLoggedHandRef.current = logKey;
        onLogEvent(
          'Euchre',
          sum.headline,
          `${sum.detail} Score: ${state.scores[myTeam]}–${state.scores[oppTeam]}.`
        );
        soundEngine.playBridgeSpring();
        hapticsEngine.pulseBridgeSnap();
      }
    }
  }, [myTeam, onLogEvent, oppTeam, state.lastHandSummary, state.matchId, state.phase, state.scores]);

  // Clear solo bidding callouts once trick play starts or a fresh hand deals
  useEffect(() => {
    if (
      !isLiveMode &&
      soloState.phase === 'playing' &&
      soloState.completedTricks.length === 0 &&
      soloState.currentTrick.length === 0
    ) {
      const timer = window.setTimeout(() => setSoloSeatCallouts({}), 900);
      return () => window.clearTimeout(timer);
    }
  }, [
    isLiveMode,
    soloState.completedTricks.length,
    soloState.currentTrick.length,
    soloState.phase,
  ]);

  // Reset Go Alone checkbox when a new bidding round begins
  useEffect(() => {
    if (state.phase === 'bidding_r1' && state.biddingPassCount === 0) {
      setGoAloneChecked(false);
    }
  }, [state.handNumber, state.phase, state.biddingPassCount]);

  const rawBottomHand = useMemo(
    () => (isSpectator ? [] : state.hands[myCanonicalSeat]),
    [isSpectator, myCanonicalSeat, state.hands]
  );

  // Reset custom manual arrangement cleanly on each newly dealt hand
  useEffect(() => {
    const handKey = `${state.matchId}-h${state.handNumber}`;
    if (lastHandOrderKeyRef.current !== handKey) {
      lastHandOrderKeyRef.current = handKey;
      setCustomHandOrder([]);
    }
  }, [state.handNumber, state.matchId]);

  const bottomHand = useMemo(() => {
    if (rawBottomHand.length <= 1 || customHandOrder.length === 0) return rawBottomHand;
    const byId = new Map(rawBottomHand.map((c) => [c.id, c]));
    const ordered: PlayingCard[] = [];
    for (const id of customHandOrder) {
      const card = byId.get(id);
      if (card) {
        ordered.push(card);
        byId.delete(id);
      }
    }
    // Append any newly picked-up or dealt cards not yet in customHandOrder
    for (const card of rawBottomHand) {
      if (byId.has(card.id)) ordered.push(card);
    }
    return ordered;
  }, [customHandOrder, rawBottomHand]);

  bottomHandRef.current = bottomHand;

  // Cleanup hand drag/peek timers & listeners on unmount
  useEffect(() => {
    return () => {
      if (handFlipTimerRef.current !== null) window.clearTimeout(handFlipTimerRef.current);
      if (handSettleTimerRef.current !== null) window.clearTimeout(handSettleTimerRef.current);
      if (peekTimerRef.current !== null) window.clearTimeout(peekTimerRef.current);
      handDragCleanupRef.current?.();
    };
  }, []);

  const captureHandFlipSnapshot = useCallback(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      handFlipRectsRef.current.clear();
      return;
    }
    const next = new Map<string, DOMRect>();
    handSlotRefs.current.forEach((el, id) => {
      next.set(id, el.getBoundingClientRect());
    });
    handFlipRectsRef.current = next;
  }, []);

  const syncDraggedCardVisual = useCallback((): { tx: number; ty: number } | null => {
    const hd = handDragRef.current;
    if (!hd || !hd.moved) return null;
    const slotEl = handSlotRefs.current.get(hd.cardId);
    const btnEl = handButtonRefs.current.get(hd.cardId);
    if (!slotEl || !btnEl) return null;

    const slotRect = slotEl.getBoundingClientRect();
    const slotCX = slotRect.left + slotRect.width / 2;
    const slotCY = slotRect.top + slotRect.height / 2;
    const tx = hd.clientX - slotCX - hd.grabOffsetX;
    const ty = hd.clientY - slotCY - hd.grabOffsetY;

    btnEl.style.transition = 'none';
    btnEl.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(1.08) rotate(${hd.tiltDeg.toFixed(1)}deg)`;
    return { tx, ty };
  }, []);

  const moveHandCard = useCallback(
    (cardId: string, targetIndex: number) => {
      const list = bottomHandRef.current;
      const fromIndex = list.findIndex((c) => c.id === cardId);
      if (fromIndex < 0) return;
      const toIndex = Math.max(0, Math.min(list.length - 1, targetIndex));
      if (fromIndex === toIndex) return;

      captureHandFlipSnapshot();

      const nextList = [...list];
      const [moved] = nextList.splice(fromIndex, 1);
      nextList.splice(toIndex, 0, moved);
      setCustomHandOrder(nextList.map((c) => c.id));
      setSelectedHandIndex(toIndex);

      const ratio = list.length > 1 ? toIndex / (list.length - 1) : 0.5;
      soundEngine.playCardDeal(-0.24 + ratio * 0.48);
      hapticsEngine.pulseCardTap();
    },
    [captureHandFlipSnapshot]
  );

  // Keep dragged card glued to pointer while sibling cards glide smoothly via FLIP
  useLayoutEffect(() => {
    if (handDragRef.current?.moved) {
      syncDraggedCardVisual();
    }

    const dropSettle = handDropSettleRef.current;
    if (dropSettle) {
      handDropSettleRef.current = null;
      const btnEl = handButtonRefs.current.get(dropSettle.cardId);
      if (btnEl) {
        if (handSettleTimerRef.current !== null) {
          window.clearTimeout(handSettleTimerRef.current);
          handSettleTimerRef.current = null;
        }
        const reducedMotion =
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

        if (reducedMotion) {
          btnEl.style.transition = '';
          btnEl.style.transform = '';
        } else {
          btnEl.style.transition = 'none';
          btnEl.style.transform = `translate3d(${dropSettle.tx.toFixed(1)}px, ${dropSettle.ty.toFixed(1)}px, 0) scale(1.08) rotate(${dropSettle.tiltDeg.toFixed(1)}deg)`;
          void btnEl.getBoundingClientRect();
          btnEl.style.transition = 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)';
          btnEl.style.transform = 'translate3d(0px, 0px, 0) scale(1) rotate(0deg)';
          handSettleTimerRef.current = window.setTimeout(() => {
            handSettleTimerRef.current = null;
            const currentBtn = handButtonRefs.current.get(dropSettle.cardId);
            if (currentBtn && handDragRef.current?.cardId !== dropSettle.cardId) {
              currentBtn.style.transition = '';
              currentBtn.style.transform = '';
            }
          }, 215);
        }
      }
    }

    const prevRects = handFlipRectsRef.current;
    if (prevRects.size === 0) return;
    handFlipRectsRef.current = new Map();

    const activeDragId = handDragRef.current?.moved ? handDragRef.current.cardId : null;

    handSlotRefs.current.forEach((el) => {
      el.style.transition = 'none';
      el.style.transform = '';
    });

    const animatedEls: HTMLDivElement[] = [];
    handSlotRefs.current.forEach((el, id) => {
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

    void handContainerRef.current?.offsetHeight;

    animatedEls.forEach((el) => {
      el.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.transform = 'translate3d(0px, 0px, 0)';
    });

    if (handFlipTimerRef.current !== null) {
      window.clearTimeout(handFlipTimerRef.current);
    }
    handFlipTimerRef.current = window.setTimeout(() => {
      handFlipTimerRef.current = null;
      animatedEls.forEach((el) => {
        el.style.transition = '';
        el.style.transform = '';
      });
    }, 235);
  }, [bottomHand, draggingCardId, syncDraggedCardVisual]);

  const handleCardPointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>, cardId: string) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      handDragCleanupRef.current?.();
      if (peekTimerRef.current !== null) {
        window.clearTimeout(peekTimerRef.current);
        peekTimerRef.current = null;
      }
      suppressCardClickRef.current = false;
      setKeyboardFocusActive(false);

      // Dismiss active hover preview and arm stationary long-press loupe (cancels cleanly on drag)
      quickLoupeRef.current.dismissLoupe('card_action');
      const pressedCard = bottomHandRef.current.find((c) => c.id === cardId);
      if (pressedCard) {
        const skinnedPressed = skinEuchreCard(pressedCard, cardEdition);
        const holdNote = isRightBower(pressedCard, state.trump)
          ? 'Right Bower · Highest Trump'
          : isLeftBower(pressedCard, state.trump)
            ? `Left Bower · ${state.trump} Trump`
            : state.trump && getEffectiveSuit(pressedCard, state.trump) === state.trump
              ? `${state.trump} Trump`
              : undefined;
        quickLoupeRef.current.startLongPress(e, skinnedPressed, {
          contextNote: holdNote,
          sourceId: `euchre-hand-${pressedCard.id}`,
        });
      }

      const slotEl = handSlotRefs.current.get(cardId);
      const slotRect = slotEl?.getBoundingClientRect();
      const grabOffsetX = slotRect ? e.clientX - (slotRect.left + slotRect.width / 2) : 0;
      const grabOffsetY = slotRect ? e.clientY - (slotRect.top + slotRect.height / 2) : 0;

      handDragRef.current = {
        cardId,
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

      // Press-and-hold brings any overlapped card cleanly to the top to inspect
      let didPeek = false;
      peekTimerRef.current = window.setTimeout(() => {
        peekTimerRef.current = null;
        const hd = handDragRef.current;
        if (!hd || hd.cardId !== cardId || hd.moved) return;
        didPeek = true;
        suppressCardClickRef.current = true;
        setPeekCardId(cardId);
        hapticsEngine.pulseCardTap();
      }, 160);

      const handleWindowMove = (ev: PointerEvent) => {
        const hd = handDragRef.current;
        if (!hd || hd.pointerId !== ev.pointerId) return;

        const stepX = ev.clientX - hd.prevClientX;
        hd.clientX = ev.clientX;
        hd.clientY = ev.clientY;
        hd.prevClientX = ev.clientX;

        if (!hd.moved) {
          if (Math.hypot(ev.clientX - hd.startX, ev.clientY - hd.startY) < 6) return;
          if (peekTimerRef.current !== null) {
            window.clearTimeout(peekTimerRef.current);
            peekTimerRef.current = null;
          }
          quickLoupeRef.current.cancelPendingInspect();
          setPeekCardId(null);
          hd.moved = true;
          suppressCardClickRef.current = true;
          setDraggingCardId(hd.cardId);
          hapticsEngine.pulseCardTap();
        }

        hd.tiltDeg = Math.max(-6.5, Math.min(6.5, hd.tiltDeg * 0.68 + stepX * 0.42));
        syncDraggedCardVisual();

        // Check if dragging a legal card onto the center trick / felt arena to play it
        const arenaRect = trickArenaRef.current?.getBoundingClientRect();
        const dropInfo = playDropInfoRef.current;
        const canDropThisCard = dropInfo.canPlay && dropInfo.legalIds.has(hd.cardId);
        const overArena = Boolean(
          canDropThisCard &&
            arenaRect &&
            ev.clientX >= arenaRect.left - 18 &&
            ev.clientX <= arenaRect.right + 18 &&
            ev.clientY >= arenaRect.top - 12 &&
            ev.clientY <= arenaRect.bottom + 18
        );
        if (overArena !== trickDropHoverRef.current) {
          trickDropHoverRef.current = overArena;
          setTrickDropHover(overArena);
          if (overArena) hapticsEngine.pulseCardTap();
        }
        if (overArena) return;

        const now = performance.now();
        if (now - hd.lastSwapAt < 65) return;

        const list = bottomHandRef.current;
        const currentIdx = list.findIndex((c) => c.id === hd.cardId);
        if (currentIdx < 0) return;

        // Compare pointer X directly against each card's horizontal center in the fan
        let bestIdx = currentIdx;
        let bestDist = Infinity;
        list.forEach((candidate, idx) => {
          const el = handSlotRefs.current.get(candidate.id);
          if (!el) return;
          const r = el.getBoundingClientRect();
          const cx = r.left + r.width / 2;
          const dist = Math.abs(ev.clientX - cx);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = idx;
          }
        });

        if (bestIdx !== currentIdx) {
          hd.lastSwapAt = now;
          moveHandCard(hd.cardId, bestIdx);
        }
      };

      const finishCardDrag = (ev: PointerEvent) => {
        const hd = handDragRef.current;
        if (!hd || hd.pointerId !== ev.pointerId) return;

        handDragCleanupRef.current?.();
        if (peekTimerRef.current !== null) {
          window.clearTimeout(peekTimerRef.current);
          peekTimerRef.current = null;
        }
        setPeekCardId(null);

        const droppedOnArena = trickDropHoverRef.current;
        trickDropHoverRef.current = false;
        setTrickDropHover(false);

        if (hd.moved && droppedOnArena) {
          const dropInfo = playDropInfoRef.current;
          const cardObj = bottomHandRef.current.find((c) => c.id === hd.cardId);
          const btnEl = handButtonRefs.current.get(hd.cardId);
          if (btnEl) {
            btnEl.style.transition = '';
            btnEl.style.transform = '';
          }
          if (cardObj && dropInfo.canPlay && dropInfo.legalIds.has(cardObj.id)) {
            dropInfo.onPlay(cardObj);
          }
          window.setTimeout(() => {
            suppressCardClickRef.current = false;
          }, 80);
        } else if (hd.moved) {
          const finalOffset = syncDraggedCardVisual();
          if (finalOffset) {
            handDropSettleRef.current = {
              cardId: hd.cardId,
              tx: finalOffset.tx,
              ty: finalOffset.ty,
              tiltDeg: hd.tiltDeg,
            };
          }
          soundEngine.playCardDeal(0);
          window.setTimeout(() => {
            suppressCardClickRef.current = false;
          }, 80);
        } else if (didPeek) {
          window.setTimeout(() => {
            suppressCardClickRef.current = false;
          }, 80);
        }

        handDragRef.current = null;
        setDraggingCardId(null);
      };

      window.addEventListener('pointermove', handleWindowMove);
      window.addEventListener('pointerup', finishCardDrag);
      window.addEventListener('pointercancel', finishCardDrag);
      handDragCleanupRef.current = () => {
        window.removeEventListener('pointermove', handleWindowMove);
        window.removeEventListener('pointerup', finishCardDrag);
        window.removeEventListener('pointercancel', finishCardDrag);
        handDragCleanupRef.current = null;
      };
    },
    [cardEdition, moveHandCard, state.trump, syncDraggedCardVisual]
  );

  // Clear peek/keyboard focus cleanly when the phase or hand changes
  useEffect(() => {
    setPeekCardId(null);
    setKeyboardFocusActive(false);
  }, [state.handNumber, state.phase]);

  // Keep keyboard card cursor in bounds
  useEffect(() => {
    const len = bottomHand.length;
    if (selectedHandIndex >= len) {
      setSelectedHandIndex(Math.max(0, len - 1));
    }
  }, [bottomHand.length, selectedHandIndex]);

  const recordSoloSeatCallout = useCallback((seat: EuchreSeat, text: string) => {
    setSoloSeatCallouts((prev) => ({ ...prev, [seat]: text }));
  }, []);

  // Solo Automated Parlor Bot loop (gentle, readable pacing)
  useEffect(() => {
    if (isLiveMode || !isActive || rulesOpen) return;

    if (soloState.phase === 'trick_complete') {
      const timer = window.setTimeout(() => {
        setSoloState((prev) => collectCompletedTrick(prev));
      }, 1600);
      return () => window.clearTimeout(timer);
    }

    const isBotTurn = soloState.turnSeat !== 'south';
    if (!isBotTurn) return;

    if (
      soloState.phase !== 'bidding_r1' &&
      soloState.phase !== 'dealer_discard' &&
      soloState.phase !== 'bidding_r2' &&
      soloState.phase !== 'playing'
    ) {
      return;
    }

    const delayMs =
      soloState.phase === 'dealer_discard'
        ? 1100
        : soloState.phase === 'bidding_r1'
          ? 1200
          : soloState.phase === 'bidding_r2'
            ? 1250
            : soloState.currentTrick.length === 0
              ? 1120
              : 1020;
    const timer = window.setTimeout(() => {
      setSoloState((prev) => {
        if (prev.turnSeat === 'south') return prev;
        const seat = prev.turnSeat;

        if (prev.phase === 'bidding_r1') {
          const decision = decideBotBid1(prev, seat);
          if (decision.type === 'pass') {
            recordSoloSeatCallout(seat, 'Pass');
            soundEngine.playCardDeal(SEAT_PAN[seat]);
          } else {
            recordSoloSeatCallout(
              seat,
              `Order ${prev.upcard?.suit ?? ''}${decision.alone ? ' · Alone' : ''}`
            );
            soundEngine.playCardFlip(SEAT_PAN[seat]);
            hapticsEngine.pulseCardTap();
          }
          return bidRound1(prev, seat, decision);
        }

        if (prev.phase === 'dealer_discard') {
          const drop = decideBotDiscard(prev.hands[seat], prev.trump);
          soundEngine.playCardDeal(SEAT_PAN[seat]);
          return discardDealerCard(prev, seat, drop.id);
        }

        if (prev.phase === 'bidding_r2') {
          const decision = decideBotBid2(prev, seat);
          if (decision.type === 'pass') {
            recordSoloSeatCallout(seat, 'Pass');
            soundEngine.playCardDeal(SEAT_PAN[seat]);
          } else {
            recordSoloSeatCallout(
              seat,
              `${decision.suit}${decision.alone ? ' · Alone' : ''}`
            );
            soundEngine.playCardFlip(SEAT_PAN[seat]);
            hapticsEngine.pulseCardTap();
          }
          return bidRound2(prev, seat, decision);
        }

        if (prev.phase === 'playing') {
          const card = decideBotPlay(prev, seat);
          soundEngine.playCardFlip(SEAT_PAN[seat]);
          return playEuchreCard(prev, seat, card.id);
        }

        return prev;
      });
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [
    isActive,
    isLiveMode,
    recordSoloSeatCallout,
    rulesOpen,
    soloState.phase,
    soloState.turnSeat,
  ]);

  // Live Host Automated Bot & Trick-Collection Loop
  useEffect(() => {
    if (!isLiveMode || !liveRoom || !isRoomHost || !myUid || !isActive || rulesOpen) return;

    const pub = liveRoom.publicState;
    const isTrickComplete = pub.phase === 'trick_complete';
    const turnSlot = liveRoom.seats[pub.turnSeat];
    const isBotTurn =
      turnSlot?.uid === null &&
      (pub.phase === 'bidding_r1' ||
        pub.phase === 'dealer_discard' ||
        pub.phase === 'bidding_r2' ||
        pub.phase === 'playing');

    if (!isTrickComplete && !isBotTurn) return;
    if (isBotTurn && !liveSeatDocs[pub.turnSeat]) return;

    const stepKey = `${liveRoom.roomCode}-v${liveRoom.version}-${pub.phase}-${pub.turnSeat}`;
    if (lastHostStepKeyRef.current === stepKey) return;

    const delayMs = isTrickComplete
      ? 1650
      : pub.phase === 'dealer_discard'
        ? 1120
        : pub.phase === 'bidding_r1'
          ? 1220
          : pub.phase === 'bidding_r2'
            ? 1280
            : 1100;
    const timer = window.setTimeout(() => {
      lastHostStepKeyRef.current = stepKey;
      void runHostBotStep(liveRoom, liveSeatDocs, myUid)
        .then((outcome) => {
          if (outcome === 'skipped' && lastHostStepKeyRef.current === stepKey) {
            lastHostStepKeyRef.current = null;
          }
        })
        .catch((err) => {
          console.warn('Live host bot step failed:', err);
          if (lastHostStepKeyRef.current === stepKey) {
            lastHostStepKeyRef.current = null;
          }
          setLiveActionError('Could not advance the live table. Check your connection and try again.');
        });
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [isActive, isLiveMode, isRoomHost, liveRoom, liveSeatDocs, myUid, rulesOpen]);

  const handlePlayerOrderUp = useCallback(() => {
    if (isLiveMode && liveRoom && myUid) {
      if (
        isSpectator ||
        liveRoom.publicState.phase !== 'bidding_r1' ||
        liveRoom.publicState.turnSeat !== myCanonicalSeat
      ) {
        return;
      }
      setLiveActionError(null);
      void submitLiveBid1(liveRoom.roomCode, myUid, liveRoom.version, myCanonicalSeat, {
        type: 'order_up',
        alone: goAloneChecked,
      })
        .then((acted) => {
          if (acted) {
            soundEngine.playCardFlip(0);
            hapticsEngine.pulseCardTap();
          } else {
            setLiveActionError('Table state updated just before your bid. Check the current turn and try again.');
          }
        })
        .catch((err) => {
          console.warn('Live order up failed:', err);
          setLiveActionError(err instanceof Error ? err.message : 'Unable to send your bid.');
        });
      return;
    }

    setSoloState((prev) => {
      if (prev.phase !== 'bidding_r1' || prev.turnSeat !== 'south') return prev;
      recordSoloSeatCallout(
        'south',
        `${prev.dealer === 'south' ? 'Pick up' : 'Order up'}${goAloneChecked ? ' · Alone' : ''}`
      );
      soundEngine.playCardFlip(0);
      hapticsEngine.pulseCardTap();
      return bidRound1(prev, 'south', { type: 'order_up', alone: goAloneChecked });
    });
  }, [
    goAloneChecked,
    isLiveMode,
    isSpectator,
    liveRoom,
    myCanonicalSeat,
    myUid,
    recordSoloSeatCallout,
  ]);

  const handlePlayerPassR1 = useCallback(() => {
    if (isLiveMode && liveRoom && myUid) {
      if (
        isSpectator ||
        liveRoom.publicState.phase !== 'bidding_r1' ||
        liveRoom.publicState.turnSeat !== myCanonicalSeat
      ) {
        return;
      }
      setLiveActionError(null);
      void submitLiveBid1(liveRoom.roomCode, myUid, liveRoom.version, myCanonicalSeat, {
        type: 'pass',
      })
        .then((acted) => {
          if (acted) {
            soundEngine.playCardDeal(0);
          } else {
            setLiveActionError('Table state updated just before your pass. Check the current turn and try again.');
          }
        })
        .catch((err) => {
          console.warn('Live pass R1 failed:', err);
          setLiveActionError(err instanceof Error ? err.message : 'Unable to send your pass.');
        });
      return;
    }

    setSoloState((prev) => {
      if (prev.phase !== 'bidding_r1' || prev.turnSeat !== 'south') return prev;
      recordSoloSeatCallout('south', 'Pass');
      soundEngine.playCardDeal(0);
      return bidRound1(prev, 'south', { type: 'pass' });
    });
  }, [isLiveMode, isSpectator, liveRoom, myCanonicalSeat, myUid, recordSoloSeatCallout]);

  const handlePlayerCallR2 = useCallback(
    (suit: EuchreSuit) => {
      if (isLiveMode && liveRoom && myUid) {
        if (
          isSpectator ||
          liveRoom.publicState.phase !== 'bidding_r2' ||
          liveRoom.publicState.turnSeat !== myCanonicalSeat
        ) {
          return;
        }
        setLiveActionError(null);
        void submitLiveBid2(liveRoom.roomCode, myUid, liveRoom.version, myCanonicalSeat, {
          type: 'call',
          suit,
          alone: goAloneChecked,
        })
          .then((acted) => {
            if (acted) {
              soundEngine.playCardFlip(0);
              hapticsEngine.pulseCardTap();
            } else {
              setLiveActionError('Table state updated just before your call. Check the current turn and try again.');
            }
          })
          .catch((err) => {
            console.warn('Live call R2 failed:', err);
            setLiveActionError(err instanceof Error ? err.message : 'Unable to call trump.');
          });
        return;
      }

      setSoloState((prev) => {
        if (prev.phase !== 'bidding_r2' || prev.turnSeat !== 'south') return prev;
        recordSoloSeatCallout('south', `${suit}${goAloneChecked ? ' · Alone' : ''}`);
        soundEngine.playCardFlip(0);
        hapticsEngine.pulseCardTap();
        return bidRound2(prev, 'south', { type: 'call', suit, alone: goAloneChecked });
      });
    },
    [
      goAloneChecked,
      isLiveMode,
      isSpectator,
      liveRoom,
      myCanonicalSeat,
      myUid,
      recordSoloSeatCallout,
    ]
  );

  const handlePlayerPassR2 = useCallback(() => {
    if (isLiveMode && liveRoom && myUid) {
      const pub = liveRoom.publicState;
      if (isSpectator || pub.phase !== 'bidding_r2' || pub.turnSeat !== myCanonicalSeat) return;
      if (pub.dealer === myCanonicalSeat && pub.options.stickTheDealer) return;
      setLiveActionError(null);
      void submitLiveBid2(liveRoom.roomCode, myUid, liveRoom.version, myCanonicalSeat, {
        type: 'pass',
      })
        .then((acted) => {
          if (acted) {
            soundEngine.playCardDeal(0);
          } else {
            setLiveActionError('Table state updated just before your pass. Check the current turn and try again.');
          }
        })
        .catch((err) => {
          console.warn('Live pass R2 failed:', err);
          setLiveActionError(err instanceof Error ? err.message : 'Unable to send your pass.');
        });
      return;
    }

    setSoloState((prev) => {
      if (prev.phase !== 'bidding_r2' || prev.turnSeat !== 'south') return prev;
      if (prev.dealer === 'south' && prev.options.stickTheDealer) return prev;
      recordSoloSeatCallout('south', 'Pass');
      soundEngine.playCardDeal(0);
      return bidRound2(prev, 'south', { type: 'pass' });
    });
  }, [isLiveMode, isSpectator, liveRoom, myCanonicalSeat, myUid, recordSoloSeatCallout]);

  const handlePlayerCardAction = useCallback(
    (card: PlayingCard) => {
      if (isLiveMode && liveRoom && myUid) {
        const pub = liveRoom.publicState;
        if (isSpectator || pub.turnSeat !== myCanonicalSeat) return;
        if (pub.phase === 'dealer_discard' && pub.dealer === myCanonicalSeat) {
          setLiveActionError(null);
          void submitLiveDealerDiscard(
            liveRoom.roomCode,
            myUid,
            liveRoom.version,
            myCanonicalSeat,
            card.id
          )
            .then((acted) => {
              if (acted) {
                soundEngine.playCardDeal(0);
                hapticsEngine.pulseCardTap();
              } else {
                setLiveActionError('That discard could not be applied. Refresh or check the table state.');
              }
            })
            .catch((err) => {
              console.warn('Live dealer discard failed:', err);
              setLiveActionError(err instanceof Error ? err.message : 'Unable to discard that card.');
            });
          return;
        }
        if (pub.phase === 'playing') {
          const led = getCurrentLedSuit(state);
          const legal = getLegalPlays(bottomHand, led, state.trump);
          if (!legal.some((c) => c.id === card.id)) return;
          setLiveActionError(null);
          void submitLiveCardPlay(
            liveRoom.roomCode,
            myUid,
            liveRoom.version,
            myCanonicalSeat,
            card.id
          )
            .then((acted) => {
              if (acted) {
                soundEngine.playCardFlip(0);
                hapticsEngine.pulseCardTap();
              } else {
                setLiveActionError('That card play did not match the current table state.');
              }
            })
            .catch((err) => {
              console.warn('Live card play failed:', err);
              setLiveActionError(err instanceof Error ? err.message : 'Unable to play that card.');
            });
        }
        return;
      }

      setSoloState((prev) => {
        if (prev.turnSeat !== 'south') return prev;
        if (prev.phase === 'dealer_discard' && prev.dealer === 'south') {
          soundEngine.playCardDeal(0);
          hapticsEngine.pulseCardTap();
          return discardDealerCard(prev, 'south', card.id);
        }
        if (prev.phase === 'playing') {
          const led = getCurrentLedSuit(prev);
          const legal = getLegalPlays(prev.hands.south, led, prev.trump);
          if (!legal.some((c) => c.id === card.id)) return prev;
          soundEngine.playCardFlip(0);
          hapticsEngine.pulseCardTap();
          return playEuchreCard(prev, 'south', card.id);
        }
        return prev;
      });
    },
    [bottomHand, isLiveMode, isSpectator, liveRoom, myCanonicalSeat, myUid, state]
  );

  const handleAdvanceTrickOrHand = useCallback(() => {
    if (isLiveMode && liveRoom && myUid) {
      const pub = liveRoom.publicState;
      if (pub.phase === 'trick_complete') {
        if (isRoomHost || pub.lastTrickWinner === myCanonicalSeat) {
          setLiveActionError(null);
          void advanceLiveTrickOrHand(liveRoom.roomCode, myUid, liveRoom.version, false).catch(
            (err) => {
              console.warn('Live trick advance failed:', err);
              setLiveActionError(err instanceof Error ? err.message : 'Unable to collect trick.');
            }
          );
        }
        return;
      }
      if ((pub.phase === 'hand_complete' || pub.phase === 'match_complete') && isRoomHost) {
        setLiveActionError(null);
        void advanceLiveTrickOrHand(
          liveRoom.roomCode,
          myUid,
          liveRoom.version,
          pub.phase === 'match_complete'
        )
          .then((acted) => {
            if (acted) {
              soundEngine.playDeckSplit();
              hapticsEngine.pulseDeckTension(0.45);
            }
          })
          .catch((err) => {
            console.warn('Live deal next hand failed:', err);
            setLiveActionError(err instanceof Error ? err.message : 'Unable to deal the next hand.');
          });
      }
      return;
    }

    setSoloState((prev) => {
      if (prev.phase === 'trick_complete') {
        return collectCompletedTrick(prev);
      }
      if (prev.phase === 'hand_complete') {
        setSoloSeatCallouts({});
        soundEngine.playDeckSplit();
        hapticsEngine.pulseDeckTension(0.45);
        return startNextHand(prev);
      }
      if (prev.phase === 'match_complete') {
        setSoloSeatCallouts({});
        soundEngine.playDeckSplit();
        hapticsEngine.pulseDeckTension(0.5);
        return createEuchreMatch({ options: prev.options });
      }
      return prev;
    });
  }, [isLiveMode, isRoomHost, liveRoom, myCanonicalSeat, myUid]);

  const handleNewMatch = useCallback(() => {
    if (isLiveMode && liveRoom && myUid) {
      if (!isRoomHost) return;
      setGoAloneChecked(false);
      setLiveActionError(null);
      void advanceLiveTrickOrHand(liveRoom.roomCode, myUid, liveRoom.version, true)
        .then((acted) => {
          if (acted) {
            soundEngine.playDeckSplit();
            hapticsEngine.pulseDeckTension(0.45);
          }
        })
        .catch((err) => {
          console.warn('Live new match failed:', err);
          setLiveActionError(err instanceof Error ? err.message : 'Unable to start a new match.');
        });
      return;
    }

    setSoloSeatCallouts({});
    setGoAloneChecked(false);
    soundEngine.playDeckSplit();
    hapticsEngine.pulseDeckTension(0.45);
    setSoloState((prev) => createEuchreMatch({ options: prev.options }));
  }, [isLiveMode, isRoomHost, liveRoom, myUid]);

  const lastResetDealSignalRef = useRef<number>(resetDealSignal);
  useEffect(() => {
    if (resetDealSignal === lastResetDealSignalRef.current) return;
    lastResetDealSignalRef.current = resetDealSignal;
    if (!isLiveMode) {
      handleNewMatch();
    }
  }, [handleNewMatch, isLiveMode, resetDealSignal]);

  const isHandInProgress =
    !isLiveMode &&
    soloState.phase !== 'hand_complete' &&
    soloState.phase !== 'match_complete' &&
    !(
      soloState.phase === 'bidding_r1' &&
      soloState.biddingPassCount === 0 &&
      soloState.handNumber === 1 &&
      soloState.scores.us === 0 &&
      soloState.scores.them === 0
    );

  useEffect(() => {
    if (isActive) {
      onHandInProgressChange?.(isHandInProgress);
    }
  }, [isActive, isHandInProgress, onHandInProgressChange]);

  const handleToggleStickTheDealer = useCallback(() => {
    if (isLiveMode && liveRoom) {
      if (!isRoomHost) return;
      setLiveActionError(null);
      void updateLiveStickTheDealer(
        liveRoom.roomCode,
        liveRoom.version,
        !liveRoom.publicState.options.stickTheDealer
      )
        .then((acted) => {
          if (acted) {
            soundEngine.playCardDeal(0);
          }
        })
        .catch((err) => {
          console.warn('Live stick the dealer toggle failed:', err);
          setLiveActionError(err instanceof Error ? err.message : 'Unable to update table rule.');
        });
      return;
    }

    setSoloState((prev) => ({
      ...prev,
      options: {
        ...prev.options,
        stickTheDealer: !prev.options.stickTheDealer,
      },
    }));
    soundEngine.playCardDeal(0);
  }, [isLiveMode, isRoomHost, liveRoom]);

  const isMyTurn = !isSpectator && state.turnSeat === myCanonicalSeat;
  const ledSuit = getCurrentLedSuit(state);
  const legalPlayIds = useMemo(() => {
    if (state.phase === 'dealer_discard' && isMyTurn && state.dealer === myCanonicalSeat) {
      return new Set(bottomHand.map((c) => c.id));
    }
    if (state.phase === 'playing' && isMyTurn) {
      return new Set(getLegalPlays(bottomHand, ledSuit, state.trump).map((c) => c.id));
    }
    return new Set<string>();
  }, [bottomHand, isMyTurn, ledSuit, myCanonicalSeat, state.dealer, state.phase, state.trump]);

  // Register Gamepad actions when Euchre table is active
  useEffect(() => {
    if (!isActive) return;
    registerGamepadActions({
      primary: () => {
        if (state.phase === 'trick_complete' || state.phase === 'hand_complete' || state.phase === 'match_complete') {
          handleAdvanceTrickOrHand();
          return;
        }
        if (!isMyTurn) return;
        if (state.phase === 'bidding_r1') {
          handlePlayerOrderUp();
          return;
        }
        if (state.phase === 'playing' || state.phase === 'dealer_discard') {
          const target = bottomHand[selectedHandIndex] ?? bottomHand[0];
          if (target) handlePlayerCardAction(target);
        }
      },
      secondary: () => {
        if (!isMyTurn) return;
        if (state.phase === 'bidding_r1') handlePlayerPassR1();
        else if (state.phase === 'bidding_r2') handlePlayerPassR2();
      },
      tertiary: () => {
        if (state.phase === 'bidding_r1' || state.phase === 'bidding_r2') {
          setGoAloneChecked((v) => !v);
        }
      },
      reset: () => handleNewMatch(),
      dpadLeft: () => {
        if (bottomHand.length > 0) {
          setKeyboardFocusActive(true);
          setSelectedHandIndex((i) => (i - 1 + bottomHand.length) % bottomHand.length);
        }
      },
      dpadRight: () => {
        if (bottomHand.length > 0) {
          setKeyboardFocusActive(true);
          setSelectedHandIndex((i) => (i + 1) % bottomHand.length);
        }
      },
    });
  }, [
    bottomHand,
    handleAdvanceTrickOrHand,
    handleNewMatch,
    handlePlayerCardAction,
    handlePlayerOrderUp,
    handlePlayerPassR1,
    handlePlayerPassR2,
    isActive,
    isMyTurn,
    registerGamepadActions,
    selectedHandIndex,
    state.phase,
  ]);

  // Keyboard shortcuts while Euchre Table is active (1–6 plays card, ArrowLeft/Right selects, P passes, Enter confirms)
  useEffect(() => {
    if (!isActive || rulesOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('[role="dialog"]')) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      const key = e.key.toLowerCase();
      if (key >= '1' && key <= '6') {
        const idx = Number(key) - 1;
        const card = bottomHand[idx];
        if (card) {
          e.preventDefault();
          setSelectedHandIndex(idx);
          handlePlayerCardAction(card);
        }
        return;
      }

      if (e.key === 'ArrowLeft' && bottomHand.length > 0) {
        e.preventDefault();
        setKeyboardFocusActive(true);
        if (e.shiftKey) {
          const card = bottomHand[selectedHandIndex];
          if (card && selectedHandIndex > 0) {
            moveHandCard(card.id, selectedHandIndex - 1);
          }
        } else {
          setSelectedHandIndex((i) => (i - 1 + bottomHand.length) % bottomHand.length);
        }
        return;
      }
      if (e.key === 'ArrowRight' && bottomHand.length > 0) {
        e.preventDefault();
        setKeyboardFocusActive(true);
        if (e.shiftKey) {
          const card = bottomHand[selectedHandIndex];
          if (card && selectedHandIndex < bottomHand.length - 1) {
            moveHandCard(card.id, selectedHandIndex + 1);
          }
        } else {
          setSelectedHandIndex((i) => (i + 1) % bottomHand.length);
        }
        return;
      }

      if (key === 'p' && isMyTurn) {
        if (state.phase === 'bidding_r1') {
          e.preventDefault();
          handlePlayerPassR1();
        } else if (state.phase === 'bidding_r2') {
          e.preventDefault();
          handlePlayerPassR2();
        }
        return;
      }

      if (e.key === 'Enter' && !(target instanceof HTMLButtonElement)) {
        if (
          state.phase === 'trick_complete' ||
          state.phase === 'hand_complete' ||
          state.phase === 'match_complete'
        ) {
          e.preventDefault();
          handleAdvanceTrickOrHand();
        } else if (
          isMyTurn &&
          (state.phase === 'playing' || state.phase === 'dealer_discard')
        ) {
          const card = bottomHand[selectedHandIndex];
          if (card) {
            e.preventDefault();
            handlePlayerCardAction(card);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    bottomHand,
    handleAdvanceTrickOrHand,
    handlePlayerCardAction,
    handlePlayerPassR1,
    handlePlayerPassR2,
    isActive,
    isMyTurn,
    moveHandCard,
    rulesOpen,
    selectedHandIndex,
    state.phase,
  ]);

  const myTeamLabel = useMemo(() => {
    if (isLiveMode && liveRoom) {
      return getLiveTeamLabel(myTeam, liveRoom.seats, isSpectator ? null : myCanonicalSeat);
    }
    return 'You & Aunt Rue';
  }, [isLiveMode, isSpectator, liveRoom, myCanonicalSeat, myTeam]);

  const oppTeamLabel = useMemo(() => {
    if (isLiveMode && liveRoom) {
      return getLiveTeamLabel(oppTeam, liveRoom.seats, isSpectator ? null : myCanonicalSeat);
    }
    return 'Silas & Mrs. Vale';
  }, [isLiveMode, isSpectator, liveRoom, myCanonicalSeat, oppTeam]);

  const bottomPrompt = useMemo(() => {
    const turnName = getSeatLabel(state.turnSeat);
    const dealerName = getSeatLabel(state.dealer, true);

    if (state.phase === 'bidding_r1') {
      return isMyTurn
        ? state.dealer === myCanonicalSeat
          ? `Your call — pick up ${state.upcard?.name ?? ''} or pass`
          : `Your bid — order ${state.upcard?.name ?? ''} up to ${dealerName} or pass`
        : `${turnName} is considering ${state.upcard?.name ?? 'the turn-up'}…`;
    }
    if (state.phase === 'dealer_discard') {
      return isMyTurn
        ? 'Choose 1 card from your hand below to discard into the kitty'
        : `${getSeatLabel(state.dealer)} is choosing a discard…`;
    }
    if (state.phase === 'bidding_r2') {
      if (isMyTurn) {
        return state.dealer === myCanonicalSeat && state.options.stickTheDealer
          ? `Stick the Dealer — choose a trump suit other than ${state.turnedDownSuit}`
          : `Name any trump suit other than ${state.turnedDownSuit}, or pass`;
      }
      return `${turnName} is considering trump…`;
    }
    if (state.phase === 'playing') {
      if (!isSpectator && state.sittingOutSeat === myCanonicalSeat && state.aloneSeat) {
        return `${getSeatLabel(state.aloneSeat)} is going alone — sitting this hand out`;
      }
      if (isMyTurn) {
        if (!ledSuit) return 'Your lead — play any card from your hand';
        const hasLed = bottomHand.some((c) => getEffectiveSuit(c, state.trump) === ledSuit);
        return hasLed
          ? `Follow suit — play a ${ledSuit} card`
          : `Void in ${ledSuit} — trump or discard any card`;
      }
      return `Waiting for ${turnName}…`;
    }
    if (state.phase === 'trick_complete' && state.lastTrickWinner) {
      return `${getSeatLabel(state.lastTrickWinner)} takes the trick`;
    }
    if (state.phase === 'hand_complete' && state.lastHandSummary) {
      return state.lastHandSummary.headline;
    }
    if (state.phase === 'match_complete') {
      return state.matchWinner === myTeam
        ? `Victory — ${myTeamLabel} reached ${state.options.targetScore} points`
        : `Match Complete — ${oppTeamLabel} reached ${state.options.targetScore} points`;
    }
    return '';
  }, [
    bottomHand,
    getSeatLabel,
    isMyTurn,
    isSpectator,
    ledSuit,
    myCanonicalSeat,
    myTeam,
    myTeamLabel,
    oppTeamLabel,
    state.aloneSeat,
    state.dealer,
    state.lastHandSummary,
    state.lastTrickWinner,
    state.matchWinner,
    state.options.stickTheDealer,
    state.options.targetScore,
    state.phase,
    state.sittingOutSeat,
    state.trump,
    state.turnedDownSuit,
    state.turnSeat,
    state.upcard,
  ]);

  // Clear tap-safety arming whenever phase, turn, trick, hand, or setting changes
  useEffect(() => {
    setArmedCardId(null);
  }, [state.phase, state.turnSeat, state.handNumber, state.currentTrick.length, confirmToPlay]);

  // Dismiss touch/click peek and tap-safety arm cleanly when tapping outside the hero hand fan
  useEffect(() => {
    if (!peekCardId && !armedCardId) return;
    const handleOutsidePointerDown = (e: PointerEvent) => {
      if (handContainerRef.current && !handContainerRef.current.contains(e.target as Node)) {
        setPeekCardId(null);
        setArmedCardId(null);
      }
    };
    window.addEventListener('pointerdown', handleOutsidePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handleOutsidePointerDown);
  }, [armedCardId, peekCardId]);

  const trickPlayMetaBySeat = useMemo(() => {
    const map: Partial<Record<EuchreSeat, { card: PlayingCard; playOrder: number }>> = {};
    state.currentTrick.forEach((p, idx) => {
      map[p.seat] = { card: p.card, playOrder: idx };
    });
    return map;
  }, [state.currentTrick]);

  const trickStageLayout = useMemo(
    () => getEuchreTrickStageLayout(viewportTier, trickArenaWidth),
    [viewportTier, trickArenaWidth]
  );

  const draggingHandIndex = useMemo(
    () => (draggingCardId ? bottomHand.findIndex((c) => c.id === draggingCardId) : -1),
    [bottomHand, draggingCardId]
  );

  const activeFanIndex = useMemo(() => {
    if (draggingHandIndex >= 0) return null;
    const focusedCardId = peekCardId ?? armedCardId;
    if (focusedCardId) {
      const idx = bottomHand.findIndex((c) => c.id === focusedCardId);
      if (idx >= 0) return idx;
    }
    if (keyboardFocusActive && selectedHandIndex >= 0 && selectedHandIndex < bottomHand.length) {
      return selectedHandIndex;
    }
    return null;
  }, [armedCardId, bottomHand, draggingHandIndex, keyboardFocusActive, peekCardId, selectedHandIndex]);

  const heroFanLayout = useMemo(
    () =>
      computeHeroFanLayout({
        cardCount: bottomHand.length,
        availableWidth: handBandWidth,
        viewportTier,
        variant: 'euchre',
        activeIndex: activeFanIndex,
        draggingIndex: draggingHandIndex >= 0 ? draggingHandIndex : null,
        reducedMotion,
      }),
    [activeFanIndex, bottomHand.length, draggingHandIndex, handBandWidth, reducedMotion, viewportTier]
  );

  const upcardScale =
    viewportTier === 'wide'
      ? 0.76
      : viewportTier === 'desktop'
        ? 0.72
        : viewportTier === 'tablet'
          ? 0.62
          : 0.50;

  const isBottomPlayingTurn =
    isMyTurn &&
    (state.phase === 'playing' || (state.phase === 'dealer_discard' && state.dealer === myCanonicalSeat));
  playDropInfoRef.current = {
    canPlay: isBottomPlayingTurn,
    legalIds: legalPlayIds,
    onPlay: handlePlayerCardAction,
  };

  const topSeat = getCanonicalSeatAtView('top', myCanonicalSeat);
  const leftSeat = getCanonicalSeatAtView('left', myCanonicalSeat);
  const rightSeat = getCanonicalSeatAtView('right', myCanonicalSeat);
  const bottomSeat = myCanonicalSeat;

  const renderSeatPlate = (
    seat: EuchreSeat,
    viewPosition: 'top' | 'left' | 'right',
    compact = false
  ) => {
    const isTurn =
      state.turnSeat === seat &&
      state.phase !== 'trick_complete' &&
      state.phase !== 'hand_complete' &&
      state.phase !== 'match_complete';
    const isDealer = state.dealer === seat;
    const isMaker = state.makerSeat === seat;
    const isSittingOut = state.sittingOutSeat === seat;
    const callout = seatCallouts[seat];
    const displayName = getSeatLabel(seat);
    const dirLabel = seat.charAt(0).toUpperCase() + seat.slice(1);
    const roleLabel =
      viewPosition === 'top' ? `Partner · ${dirLabel}` : dirLabel;
    const isBotSlot = isLiveMode && liveRoom ? liveRoom.seats[seat]?.isBot : true;

    return (
      <div
        className={`flex flex-col items-center text-center transition-opacity duration-200 ${
          isSittingOut ? 'opacity-45' : ''
        }`}
      >
        <MiniOpponentFan
          count={getSeatCardCount(seat)}
          deckType={cardEdition}
          orientation={compact ? 'vertical' : 'horizontal'}
          dimmed={isSittingOut}
        />
        <div
          className={`mt-1.5 border-b pb-0.5 transition-colors ${
            isTurn
              ? isLightSurface
                ? 'border-[#6E4916]'
                : 'border-[#E6C580]'
              : 'border-transparent'
          }`}
        >
          <p
            className={`font-display text-xs sm:text-sm font-semibold ${
              isLightSurface ? 'text-[#1E160E]' : 'text-[#FAF7F0]'
            }`}
          >
            <BidiName name={displayName} />
          </p>
        </div>
        <p
          className={`mt-0.5 font-mono text-[10px] tracking-[0.08em] ${
            isLightSurface ? 'font-medium text-[#3A2C1D]' : 'text-[#B9C8C0]'
          }`}
        >
          {roleLabel}
          {isLiveMode && isBotSlot ? ' · Bot' : ''}
          {isDealer ? ' · Dealer' : ''}
          {isMaker ? ` · ${state.aloneSeat === seat ? 'Alone' : 'Maker'}` : ''}
        </p>
        {callout && (
          <p
            aria-live="off"
            className={`mt-0.5 font-mono text-[10.5px] font-medium ${
              isLightSurface ? 'font-semibold text-[#5E3C12]' : 'text-[#F4D898]'
            }`}
          >
            “{callout}”
          </p>
        )}
      </div>
    );
  };

  const renderTrickSlot = (
    seat: EuchreSeat,
    positionClass: string,
    viewDirection: 'top' | 'left' | 'right' | 'bottom'
  ) => {
    const playMeta = trickPlayMetaBySeat[seat];
    const played = playMeta?.card;
    const isTrickComplete = state.phase === 'trick_complete';
    const isWinner = isTrickComplete && state.lastTrickWinner === seat;
    const isSittingOut = state.sittingOutSeat === seat;
    const { cardScale, cardWidth: width, cardHeight: height } = trickStageLayout;
    const seatIdx = seat === 'north' ? 0 : seat === 'east' ? 1 : seat === 'south' ? 2 : 3;
    const seatBiasDeg =
      viewDirection === 'left'
        ? -0.9
        : viewDirection === 'right'
          ? 0.9
          : viewDirection === 'top'
            ? 0.4
            : -0.4;

    if (isSittingOut && !played) {
      return null;
    }

    const visual = played
      ? computeTrickCardVisualState({
          cardId: played.id,
          seatIndex: seatIdx,
          playOrder: playMeta?.playOrder ?? 0,
          trickComplete: isTrickComplete,
          isWinner,
          reducedMotion,
          compact: viewportTier === 'mobile',
          seatBiasDeg,
        })
      : null;

    const skinnedPlayed = played ? skinEuchreCard(played, cardEdition) : null;
    const playedContextNote = played
      ? isWinner
        ? `${getSeatLabel(seat, true)} · Trick Winner`
        : isRightBower(played, state.trump)
          ? `${getSeatLabel(seat, true)} · Right Bower`
          : isLeftBower(played, state.trump)
            ? `${getSeatLabel(seat, true)} · Left Bower`
            : `${getSeatLabel(seat, true)} played`
      : undefined;
    const playedInspectProps = quickLoupe.bindCardInspect(skinnedPlayed, {
      contextNote: playedContextNote,
      sourceId: played ? `euchre-trick-${played.id}` : undefined,
    });

    return (
      <div
        className={`group absolute flex flex-col items-center ${positionClass}`}
        style={{
          width,
          zIndex: visual ? visual.zIndex : 5,
        }}
      >
        {played && visual && skinnedPlayed ? (
          <div
            data-testid={`euchre-trick-card-${seat}`}
            data-trick-role={visual.role}
            className="transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
            style={{
              transform: `translate3d(${visual.offsetX}px, ${visual.offsetY}px, 0) rotate(${visual.rotationDeg}deg) scale(${visual.scale})`,
              opacity: visual.opacity,
            }}
          >
            <div
              {...playedInspectProps}
              onContextMenu={(e) => {
                openCardContextMenu(e, {
                  title: skinnedPlayed.name,
                  subtitle: playedContextNote ?? 'Played on Felt',
                  actions: [
                    {
                      id: 'inspect',
                      label: 'Inspect Card',
                      icon: 'inspect',
                      hint: 'Loupe',
                      onSelect: () => setInspectCard(skinnedPlayed),
                    },
                    {
                      id: 'peek',
                      label: 'Quick Peek',
                      icon: 'peek',
                      onSelect: () =>
                        quickLoupe.openPinned(skinnedPlayed, {
                          contextNote: playedContextNote,
                          sourceId: `euchre-trick-${played.id}`,
                        }),
                    },
                  ],
                });
              }}
              onClick={(e) => {
                if (quickLoupe.consumeSuppressedClick()) {
                  e.stopPropagation();
                }
              }}
              style={{ WebkitTouchCallout: 'none' }}
              className={`relative touch-none select-none rounded-[9px] transition-[box-shadow,filter] duration-200 motion-reduce:transition-none ${
                visual.role === 'winner'
                  ? 'ring-2 ring-[#F2C974] shadow-[0_18px_36px_rgba(0,0,0,0.62),0_0_24px_rgba(242,201,116,0.44)]'
                  : visual.role === 'non_winner'
                    ? 'brightness-[0.82] saturate-[0.76] shadow-[0_8px_16px_rgba(0,0,0,0.4)] ring-1 ring-[#FAF7F0]/12'
                    : 'ring-1 ring-[#FAF7F0]/18 shadow-[0_13px_24px_rgba(0,0,0,0.52)]'
              }`}
            >
              <ScaledEuchreFace card={played} scale={cardScale} edition={cardEdition} />
              {visual.showWinnerCue && (
                <span className="pointer-events-none absolute -bottom-2.5 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded border border-[#E6C580]/85 bg-[#0B0B0D]/92 px-1.5 py-0.5 font-sans text-[9px] font-semibold uppercase tracking-[0.14em] text-[#F6E2AE] shadow-[0_4px_12px_rgba(0,0,0,0.55)]">
                  Won
                </span>
              )}
              {/* Quick-Inspect Loupe trigger button on played trick cards */}
              <button
                type="button"
                data-loupe-trigger-btn="true"
                data-testid={`euchre-trick-loupe-btn-${played.id}`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  quickLoupe.openPinned(skinnedPlayed, {
                    contextNote: playedContextNote,
                    sourceId: `euchre-trick-${played.id}`,
                  });
                }}
                aria-label={`Inspect ${played.name} in loupe`}
                className="absolute top-1.5 right-1.5 z-30 flex h-6 w-6 items-center justify-center rounded-full border border-[#D4AB60]/85 bg-[#0B0B0D]/90 text-[#F6E2AE] opacity-0 transition-opacity hover:scale-110 group-hover:opacity-100 focus-visible:opacity-100 shadow-md cursor-pointer"
                title="Quick-Inspect Loupe"
              >
                <Search className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <div
            className="rounded-[9px] border border-dashed border-[#C89B54]/22 bg-black/10"
            style={{ width, height }}
            aria-hidden="true"
          />
        )}
      </div>
    );
  };

  const hostName =
    isLiveMode && liveRoom
      ? liveRoom.seats[findUserSeat(liveRoom.seats, liveRoom.hostUid) ?? 'south']?.displayName ??
        'Host'
      : '';

  const euchreHudSummary = getEuchreHudSummary({
    myTeamLabel,
    myScore: state.scores[myTeam],
    oppTeamLabel,
    oppScore: state.scores[oppTeam],
    targetScore: state.options.targetScore,
    handNumber: state.handNumber,
    phase: state.phase,
    completedTricksCount: state.completedTricks.length,
    tricksWonMyTeam: state.tricksWon[myTeam],
    tricksWonOppTeam: state.tricksWon[oppTeam],
    trump: state.trump,
    ledSuit,
    dealerName: getSeatLabel(state.dealer, true),
    turnSeatName: getSeatLabel(state.turnSeat, true),
    isMyTurn,
    aloneSeatName: state.aloneSeat ? getSeatLabel(state.aloneSeat, true) : null,
    makerTeamLabel: state.makerTeam
      ? state.makerTeam === myTeam
        ? myTeamLabel
        : oppTeamLabel
      : null,
  });

  return (
    <div className="flex flex-col gap-3 sm:gap-3.5" data-testid="euchre-table">
      {isActive && (
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>
      )}

      {/* Compact Collapsible Edge HUD */}
      <GameplayTableHud
        expanded={hudExpanded}
        onExpandedChange={setHudExpanded}
        ariaLabel="Euchre table HUD"
        gameLabel="Euchre"
        liveRoomCode={isLiveMode && liveRoom ? liveRoom.roomCode : null}
        toggleTestId="euchre-hud-toggle"
        containerTestId="euchre-hud"
        summaryTestId="euchre-scoreboard"
        disableEscapeCollapse={rulesOpen || quickLoupe.isLoupeOpen || Boolean(inspectCard)}
        collapsedSummary={
          <div className="flex min-w-0 items-center gap-x-2 overflow-hidden">
            <span className="shrink-0 font-sans text-xs sm:text-[13px] font-medium text-[#E8ECEE] tabular-nums">
              <span className="sm:hidden">Us</span>
              <span className="hidden sm:inline">{myTeamLabel}</span>{' '}
              <strong className="font-semibold text-[#E8C987]">{state.scores[myTeam]}</strong>
              <span className="mx-0.5 text-[#9AA6AE]">–</span>
              <strong className="font-semibold text-[#F4F2EC]">{state.scores[oppTeam]}</strong>{' '}
              <span className="sm:hidden text-[#C7D0D6]">Them</span>
              <span className="hidden sm:inline text-[#C7D0D6]">{oppTeamLabel}</span>
              <span className="hidden lg:inline text-[#929EA6]"> · to {state.options.targetScore}</span>
            </span>

            {state.trump ? (
              <>
                <HudDot />
                <span className="inline-flex shrink-0 items-center gap-1 font-sans text-xs font-semibold text-[#E8C987]">
                  <EuchreSuitGlyph suit={state.trump} onDarkFelt className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{state.trump}</span>
                </span>
              </>
            ) : (
              <>
                <HudDot />
                <span className="shrink-0 text-xs font-medium text-[#C8D1D7]">
                  {euchreHudSummary.trickStatus}
                </span>
              </>
            )}

            {state.trump && (
              <>
                <HudDot className="hidden sm:inline" />
                <span className="hidden sm:inline shrink-0 text-xs font-medium text-[#CFD7DC] tabular-nums">
                  {euchreHudSummary.trickStatus}
                </span>
              </>
            )}

            <HudDot className="hidden md:inline" />
            <span className="hidden md:inline truncate text-xs text-[#AEB8BF]">
              {euchreHudSummary.leadStatus}
            </span>
          </div>
        }
        metrics={euchreHudSummary.metrics}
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

              <HudControlButton
                variant={state.options.stickTheDealer ? 'active' : 'default'}
                onClick={handleToggleStickTheDealer}
                disabled={isLiveMode && !isRoomHost}
                aria-pressed={state.options.stickTheDealer}
                title={
                  isLiveMode && !isRoomHost
                    ? 'Only the table host can toggle Stick the Dealer'
                    : 'When enabled, the dealer cannot pass a second round and must name trump'
                }
              >
                Stick the Dealer: {state.options.stickTheDealer ? 'On' : 'Off'}
              </HudControlButton>

              <HudControlButton onClick={() => setRulesOpen(true)}>
                <BookOpen className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                <span>Rules</span>
              </HudControlButton>

              {(!isLiveMode || isRoomHost) && (
                <HudControlButton onClick={handleNewMatch}>
                  <RotateCcw className="h-3.5 w-3.5 text-[#C7D0D6]" aria-hidden="true" />
                  <span>New Match</span>
                </HudControlButton>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onOpenLiveLobby && (
                <HudControlButton
                  variant={isLiveMode ? 'active' : 'primary'}
                  onClick={onOpenLiveLobby}
                  data-testid="euchre-live-lobby-btn"
                >
                  <Users className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                  <span>
                    {isLiveMode && liveRoom
                      ? `Live ${liveRoom.roomCode} (${liveRoom.memberUids.length}/4)`
                      : 'Live Table'}
                  </span>
                </HudControlButton>
              )}

              {isLiveMode && liveRoom && (
                <>
                  <HudControlButton
                    onClick={async () => {
                      const url = `${window.location.origin}${window.location.pathname}#/euchre/${liveRoom.roomCode}`;
                      try {
                        await navigator.clipboard.writeText(url);
                        setCopiedLiveCode(true);
                        window.setTimeout(() => setCopiedLiveCode(false), 1800);
                      } catch {
                        // Ignore clipboard fallback
                      }
                    }}
                    title={`Copy invite link for room ${liveRoom.roomCode}`}
                  >
                    {copiedLiveCode ? (
                      <Check className="h-3.5 w-3.5 text-[#9CE2B5]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                    )}
                    <span>{copiedLiveCode ? 'Copied' : 'Invite'}</span>
                  </HudControlButton>

                  {onLeaveLiveRoom && (
                    <HudControlButton variant="danger" onClick={onLeaveLiveRoom}>
                      <DoorOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Leave</span>
                    </HudControlButton>
                  )}
                </>
              )}
            </div>
          </>
        }
      />

      {/* Live Sync or Action Error Banner */}
      {(liveSyncError || liveActionError) && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#D96B5A]/55 bg-[#461E19]/80 px-3.5 py-2.5 text-xs text-[#F8D0C8]"
        >
          <span>{liveSyncError ?? liveActionError}</span>
          <div className="flex items-center gap-2">
            {liveSyncError && onRetryLiveSync && (
              <button
                type="button"
                onClick={onRetryLiveSync}
                className="rr-btn-secondary min-h-[32px] px-3 py-1 text-xs"
              >
                Reconnect
              </button>
            )}
            {liveActionError && !liveSyncError && (
              <button
                type="button"
                onClick={() => setLiveActionError(null)}
                className="rr-btn-ghost min-h-[32px] px-2 text-xs text-[#F8D0C8]"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Felt Parlor Table */}
      <TableFrame
        theme={tableTheme}
        ariaLabel="Four-seat Euchre table"
        onFeltContextMenu={(e) =>
          openFeltContextMenu(e, {
            title: 'Euchre Table',
            subtitle: state.trump ? `Trump: ${state.trump}` : '4-Seat Parlor',
            showFeltSwatches: true,
            actions: [
              {
                id: 'rules',
                label: 'Parlor Rules',
                icon: 'rules',
                onSelect: () => setRulesOpen(true),
              },
              {
                id: 'reset-view',
                label: 'Reset View',
                icon: 'reset',
                separatorBefore: true,
                onSelect: () => {
                  quickLoupe.dismissLoupe('escape');
                  setArmedCardId(null);
                  setPeekCardId(null);
                  setRulesOpen(false);
                  document.getElementById('tabletop')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                },
              },
            ],
          })
        }
      >
        {isConnectingLiveRoom ? (
          <div className="flex min-h-[380px] flex-col items-center justify-center gap-4 px-4 py-12 text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#E6C580]">
              Live Room {liveRoomCode}
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#FAF7F0]">
              {liveSyncError ? 'Unable to sync table' : 'Connecting to your live table…'}
            </h2>
            <p className="max-w-md text-xs sm:text-sm text-[#DCE6E0]">
              {liveSyncError
                ? 'We could not reach the shared parlor state yet. Try reconnecting before playing so everyone sees the same hand.'
                : 'Holding your seat while the shared table state loads so you never drift into a separate solo game.'}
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
        ) : (
        <div className="flex flex-col justify-between gap-2 sm:gap-2.5">
          {/* Top Partner Seat */}
          <div className="flex justify-center">
            {renderSeatPlate(topSeat, 'top')}
          </div>

          {/* Middle Tier: Left Opponent — Center Felt Arena — Right Opponent */}
          <div className="grid grid-cols-2 items-center gap-2 md:grid-cols-[112px_1fr_112px] lg:grid-cols-[132px_1fr_132px] md:gap-3">
            <div className="order-1 flex justify-center md:order-1">
              {renderSeatPlate(leftSeat, 'left', true)}
            </div>

            <div className="order-2 flex justify-center md:order-3">
              {renderSeatPlate(rightSeat, 'right', true)}
            </div>

            {/* Center Trick & Bidding Arena */}
            {(() => {
              const showSummaryPlaque =
                (state.phase === 'hand_complete' || state.phase === 'match_complete') &&
                Boolean(state.lastHandSummary);
              return (
            <div
              ref={trickArenaRef}
              className={`relative order-3 col-span-2 flex min-h-[192px] sm:min-h-[224px] lg:min-h-[256px] xl:min-h-[272px] flex-col items-center justify-center rounded-2xl transition-all md:order-2 md:col-span-1 ${
                showSummaryPlaque
                  ? 'border-0 px-0 py-1.5'
                  : 'border px-2.5 py-2.5 sm:px-4 sm:py-3'
              } ${
                trickDropHover
                  ? 'ring-2 ring-[#F4D898] shadow-[inset_0_0_34px_rgba(244,216,152,0.2)]'
                  : draggingCardId && isBottomPlayingTurn && legalPlayIds.has(draggingCardId)
                    ? 'ring-1 ring-dashed ring-[#D4AB60]/70'
                    : ''
              }`}
              style={{
                backgroundColor: showSummaryPlaque ? 'transparent' : themeConfig.arenaInnerBg,
                borderColor: showSummaryPlaque
                  ? 'transparent'
                  : trickDropHover
                    ? '#F4D898'
                    : themeConfig.accentBorder,
              }}
            >
              {draggingCardId && isBottomPlayingTurn && legalPlayIds.has(draggingCardId) && (
                <span className="pointer-events-none absolute -top-2.5 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded border border-[#D4AB60]/80 bg-[#0B0B0D]/94 px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#F4D898] shadow">
                  {trickDropHover
                    ? state.phase === 'dealer_discard'
                      ? 'Release to Discard'
                      : 'Release to Play'
                    : state.phase === 'dealer_discard'
                      ? 'Drop Here to Discard'
                      : 'Drop Here to Play'}
                </span>
              )}
              {/* 1. Round 1 Bidding: Kitty + Turn-Up Card */}
              {state.phase === 'bidding_r1' && state.upcard && (
                <div className="flex flex-col items-center gap-2.5 text-center">
                  <div className="flex items-center justify-center gap-3 sm:gap-5">
                    <div className="hidden sm:flex flex-col items-center gap-1.5" aria-hidden="true">
                      <div
                        className="relative"
                        style={{
                          width: Math.round(176 * upcardScale),
                          height: Math.round(248 * upcardScale),
                        }}
                      >
                        <div className="absolute inset-0 translate-x-1 translate-y-1 rounded-[10px] border border-[#C5B08B]/60 bg-[#E6DCC6]" />
                        <CardBackArt deckType={cardEdition} className="relative h-full w-full shadow-[0_10px_20px_rgba(0,0,0,0.45)]" />
                      </div>
                      <span
                        className={`font-mono text-[10px] uppercase tracking-[0.12em] ${
                          isLightSurface ? 'font-semibold text-[#2E2216]' : 'text-[#B9C8C0]'
                        }`}
                      >
                        Kitty ({isLiveMode && liveRoom ? liveRoom.publicState.kittyCount : state.kitty.length})
                      </span>
                    </div>

                    <div className="flex flex-col items-center gap-1.5">
                      {(() => {
                        const upcard = state.upcard;
                        const skinnedUpcard = skinEuchreCard(upcard, cardEdition);
                        const upcardNote = `Turn-Up · ${upcard.suit}`;
                        const upcardInspect = quickLoupe.bindCardInspect(skinnedUpcard, {
                          contextNote: upcardNote,
                          sourceId: `euchre-upcard-${upcard.id}`,
                        });
                        return (
                          <div
                            {...upcardInspect}
                            onContextMenu={(e) => {
                              openCardContextMenu(e, {
                                title: skinnedUpcard.name,
                                subtitle: upcardNote,
                                actions: [
                                  {
                                    id: 'inspect',
                                    label: 'Inspect Card',
                                    icon: 'inspect',
                                    hint: 'Loupe',
                                    onSelect: () => setInspectCard(skinnedUpcard),
                                  },
                                  {
                                    id: 'peek',
                                    label: 'Quick Peek',
                                    icon: 'peek',
                                    onSelect: () =>
                                      quickLoupe.openPinned(skinnedUpcard, {
                                        contextNote: upcardNote,
                                        sourceId: `euchre-upcard-${upcard.id}`,
                                      }),
                                  },
                                ],
                              });
                            }}
                            data-testid="euchre-upcard"
                            style={{ WebkitTouchCallout: 'none' }}
                            className="group relative select-none card-deal-in rounded-[10px] ring-1 ring-[#D4AB60]/55 shadow-[0_14px_26px_rgba(0,0,0,0.52)]"
                          >
                            <ScaledEuchreFace card={upcard} scale={upcardScale} edition={cardEdition} />
                            <button
                              type="button"
                              data-loupe-trigger-btn="true"
                              data-testid="euchre-upcard-loupe-btn"
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                quickLoupe.openPinned(skinnedUpcard, {
                                  contextNote: upcardNote,
                                  sourceId: `euchre-upcard-${upcard.id}`,
                                });
                              }}
                              aria-label={`Inspect ${upcard.name} in loupe`}
                              className="absolute top-1.5 right-1.5 z-30 flex h-6 w-6 items-center justify-center rounded-full border border-[#D4AB60]/85 bg-[#0B0B0D]/90 text-[#F6E2AE] opacity-0 transition-opacity hover:scale-110 group-hover:opacity-100 focus-visible:opacity-100 shadow-md cursor-pointer"
                              title="Quick-Inspect Loupe"
                            >
                              <Search className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>
                        );
                      })()}
                      <span
                        className={`font-mono text-[10px] uppercase tracking-[0.12em] ${
                          isLightSurface ? 'font-semibold text-[#5E3C12]' : 'text-[#F4D898]'
                        }`}
                      >
                        Turn-Up · {state.upcard.suit}
                      </span>
                    </div>
                  </div>

                  {isMyTurn ? (
                    <div className="flex flex-col items-center gap-2.5">
                      <div className="flex flex-wrap items-center justify-center gap-2.5">
                        <button
                          type="button"
                          onClick={handlePlayerOrderUp}
                          data-testid="euchre-order-up-btn"
                          className="rr-btn-primary min-h-[40px] px-4 py-2 text-xs sm:text-sm"
                        >
                          <EuchreSuitGlyph suit={state.upcard.suit} className="h-4 w-4" />
                          <span>
                            {state.dealer === myCanonicalSeat
                              ? `Pick Up ${state.upcard.suit}`
                              : `Order Up ${state.upcard.suit}`}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={handlePlayerPassR1}
                          data-testid="euchre-pass-r1-btn"
                          className="rr-btn-secondary min-h-[40px] px-4 py-2 text-xs sm:text-sm"
                        >
                          Pass
                        </button>
                      </div>
                      <label
                        className={`inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-xs select-none ${
                          isLightSurface ? 'text-[#2D2116]' : 'text-[#DCE6E0]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={goAloneChecked}
                          onChange={(e) => setGoAloneChecked(e.target.checked)}
                          className="h-4 w-4 rounded border-[#C89B54]/60 bg-black/30 accent-[#C89B54]"
                        />
                        <span>Go Alone (partner sits out for 4 pts on a sweep)</span>
                      </label>
                    </div>
                  ) : (
                    <p
                      className={`font-display text-sm ${
                        isLightSurface ? 'font-medium text-[#231910]' : 'text-[#E8DFCB]'
                      }`}
                    >
                      {bottomPrompt}
                    </p>
                  )}
                </div>
              )}

              {/* 2. Dealer Discard Prompt */}
              {state.phase === 'dealer_discard' && (
                <div className="flex max-w-md flex-col items-center gap-2.5 text-center">
                  {state.trump && (
                    <EuchreSuitGlyph suit={state.trump} onDarkFelt={!isLightSurface} className="h-9 w-9" />
                  )}
                  <h2
                    className={`font-display text-lg font-semibold ${
                      isLightSurface ? 'text-[#1E160E]' : 'text-[#FAF7F0]'
                    }`}
                  >
                    {state.trump} is Trump
                  </h2>
                  <p className={`text-xs sm:text-sm ${isLightSurface ? 'text-[#342719]' : 'text-[#DCE6E0]'}`}>
                    {bottomPrompt}
                  </p>
                </div>
              )}

              {/* 3. Round 2 Bidding: Pick a Remaining Suit */}
              {state.phase === 'bidding_r2' && (
                <div className="flex flex-col items-center gap-3.5 text-center">
                  <p
                    className={`font-mono text-[11px] uppercase tracking-[0.14em] ${
                      isLightSurface ? 'font-semibold text-[#3A2C1D]' : 'text-[#B9C8C0]'
                    }`}
                  >
                    Round 2 · {state.turnedDownSuit} Turned Down
                  </p>
                  {isMyTurn ? (
                    <div className="flex flex-col items-center gap-3">
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {EUCHRE_SUITS.filter((s) => s !== state.turnedDownSuit).map((suit) => (
                          <button
                            key={suit}
                            type="button"
                            onClick={() => handlePlayerCallR2(suit)}
                            data-testid={`euchre-call-${suit.toLowerCase()}`}
                            className="rr-btn-secondary min-h-[40px] px-3.5 py-2 text-xs sm:text-sm !border-[#C89B54]/45 hover:!border-[#D4AB60]"
                          >
                            <EuchreSuitGlyph suit={suit} onDarkFelt={!isLightSurface} className="h-4.5 w-4.5" />
                            <span>{suit}</span>
                          </button>
                        ))}
                        {!(state.dealer === myCanonicalSeat && state.options.stickTheDealer) && (
                          <button
                            type="button"
                            onClick={handlePlayerPassR2}
                            data-testid="euchre-pass-r2-btn"
                            className="rr-btn-ghost min-h-[40px] px-3.5 py-2 text-xs sm:text-sm"
                          >
                            Pass
                          </button>
                        )}
                      </div>
                      <label
                        className={`inline-flex min-h-[36px] cursor-pointer items-center gap-2 text-xs select-none ${
                          isLightSurface ? 'text-[#2D2116]' : 'text-[#DCE6E0]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={goAloneChecked}
                          onChange={(e) => setGoAloneChecked(e.target.checked)}
                          className="h-4 w-4 rounded border-[#C89B54]/60 bg-black/30 accent-[#C89B54]"
                        />
                        <span>Go Alone (partner sits out)</span>
                      </label>
                      {state.dealer === myCanonicalSeat && state.options.stickTheDealer && (
                        <p className={`text-[11px] ${isLightSurface ? 'font-medium text-[#5E3C12]' : 'text-[#F4D898]'}`}>
                          Stick the Dealer is active — choose one of the three remaining suits.
                        </p>
                      )}
                    </div>
                  ) : (
                    <p
                      className={`font-display text-sm ${
                        isLightSurface ? 'font-medium text-[#231910]' : 'text-[#E8DFCB]'
                      }`}
                    >
                      {bottomPrompt}
                    </p>
                  )}
                </div>
              )}

              {/* 4. Trick Play & Trick Completion Diamond */}
              {(state.phase === 'playing' || state.phase === 'trick_complete') && (
                <div className="flex w-full flex-col items-center gap-2.5">
                  <div
                    data-testid="euchre-trick-stage"
                    className="relative mx-auto"
                    style={{
                      width: trickStageLayout.stageWidth,
                      height: trickStageLayout.stageHeight,
                    }}
                    onClick={state.phase === 'trick_complete' ? handleAdvanceTrickOrHand : undefined}
                  >
                    {/* Subtle engraved brass trick ring */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#C89B54]/20"
                      style={{
                        width: trickStageLayout.ringDiameter,
                        height: trickStageLayout.ringDiameter,
                      }}
                    />
                    {state.trump && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20"
                      >
                        <EuchreSuitGlyph suit={state.trump} onDarkFelt className="h-9 w-9 sm:h-10 sm:w-10" />
                      </div>
                    )}

                    {renderTrickSlot(topSeat, 'left-1/2 top-0 -translate-x-1/2', 'top')}
                    {renderTrickSlot(leftSeat, 'left-0 top-1/2 -translate-y-1/2', 'left')}
                    {renderTrickSlot(rightSeat, 'right-0 top-1/2 -translate-y-1/2', 'right')}
                    {renderTrickSlot(bottomSeat, 'left-1/2 bottom-0 -translate-x-1/2', 'bottom')}
                  </div>

                  {state.phase === 'trick_complete' && state.lastTrickWinner ? (
                    <button
                      type="button"
                      onClick={handleAdvanceTrickOrHand}
                      className="mt-1 inline-flex min-h-[36px] items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F4D898] hover:text-[#FAF7F0] transition-colors"
                    >
                      <span>
                        <BidiName name={getSeatLabel(state.lastTrickWinner)} /> won the trick
                      </span>
                      {(!isLiveMode || isRoomHost || state.lastTrickWinner === myCanonicalSeat) && (
                        <>
                          <span aria-hidden="true" className="text-[#C89B54]">·</span>
                          <span className="underline underline-offset-4">Continue</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <p className="font-mono text-[11px] text-[#B9C8C0] tabular-nums">
                      Trick {state.completedTricks.length + 1} of 5
                      {ledSuit ? ` · Led ${ledSuit}` : ''}
                    </p>
                  )}
                </div>
              )}

              {/* 5. Animated Hand Complete / Match Complete Plaque */}
              {(state.phase === 'hand_complete' || state.phase === 'match_complete') &&
                state.lastHandSummary && (
                  <EuchreSummaryPlaque
                    matchId={state.matchId}
                    tableTheme={tableTheme}
                    phase={state.phase}
                    summary={state.lastHandSummary}
                    myTeam={myTeam}
                    oppTeam={oppTeam}
                    myTeamLabel={myTeamLabel}
                    oppTeamLabel={oppTeamLabel}
                    scores={state.scores}
                    targetScore={state.options.targetScore}
                    matchWinner={state.matchWinner}
                    completedTricks={state.completedTricks}
                    handHistory={handHistory}
                    getSeatLabel={getSeatLabel}
                    canAdvance={!isLiveMode || isRoomHost}
                    hostName={hostName}
                    onAdvance={handleAdvanceTrickOrHand}
                  />
                )}
            </div>
              );
            })()}
          </div>

          {/* Bottom (You) Hand & Turn Prompt */}
          <div ref={handBandRef} className="flex w-full flex-col items-center gap-1.5 pt-1">
            <div className="relative z-20 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-center">
              <span
                className={`font-display text-sm font-semibold text-[#FAF7F0] border-b pb-0.5 ${
                  isMyTurn &&
                  state.phase !== 'trick_complete' &&
                  state.phase !== 'hand_complete' &&
                  state.phase !== 'match_complete'
                    ? 'border-[#E6C580]'
                    : 'border-transparent'
                }`}
              >
                {isSpectator
                  ? `Observing (${myCanonicalSeat.charAt(0).toUpperCase() + myCanonicalSeat.slice(1)})`
                  : `You (${myCanonicalSeat.charAt(0).toUpperCase() + myCanonicalSeat.slice(1)})`}
              </span>
              {state.dealer === myCanonicalSeat && (
                <>
                  <span aria-hidden="true" className="text-[#C89B54]/60">·</span>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#E6C580]">
                    Dealer
                  </span>
                </>
              )}
              {state.makerSeat === myCanonicalSeat && (
                <>
                  <span aria-hidden="true" className="text-[#C89B54]/60">·</span>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#F4D898]">
                    {state.aloneSeat === myCanonicalSeat ? 'Going Alone' : 'Trump Maker'}
                  </span>
                </>
              )}
              <span aria-hidden="true" className="text-[#C89B54]/60">·</span>
              <span className="text-xs text-[#DCE6E0]">{bottomPrompt}</span>
            </div>

            {/* Interactive Responsive Hero Peek Fan */}
            <div
              ref={handContainerRef}
              data-testid="euchre-hero-fan"
              className="relative flex w-full items-end justify-center overflow-visible px-2 select-none"
              style={{
                paddingTop: heroFanLayout.liftClearanceTopPx,
                paddingBottom: heroFanLayout.arcDropBottomPx + 6,
              }}
              role="group"
              aria-label="Your Euchre hand"
              onMouseLeave={() => {
                if (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
                  setPeekCardId(null);
                }
              }}
            >
              {isSpectator ? (
                <div className="py-8 flex flex-col items-center gap-2 text-center">
                  <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#E6C580]">
                    Pick an open seat in Live Table to play
                  </p>
                  {onOpenLiveLobby && (
                    <button
                      type="button"
                      onClick={onOpenLiveLobby}
                      className="rr-btn-secondary min-h-[40px] px-4 py-2 text-xs"
                    >
                      Choose Seat
                    </button>
                  )}
                </div>
              ) : bottomHand.length === 0 ? (
                <p className="py-10 font-mono text-xs uppercase tracking-[0.14em] text-[#B9C8C0]/70">
                  No cards remaining in hand
                </p>
              ) : (
                bottomHand.map((card, idx) => {
                  const isLegal = legalPlayIds.has(card.id);
                  const isTrumpCard =
                    state.trump !== null && getEffectiveSuit(card, state.trump) === state.trump;
                  const rightBower = isRightBower(card, state.trump);
                  const leftBower = isLeftBower(card, state.trump);
                  const isDisabled = !isBottomPlayingTurn || !isLegal;
                  const isDragging = draggingCardId === card.id;
                  const fanCard = heroFanLayout.cards[idx];
                  const isArmed = confirmToPlay && armedCardId === card.id && !isDisabled;
                  const isPeeking = (Boolean(fanCard?.isActive) || isArmed) && !isDragging;
                  const isElevated = isDragging || isPeeking;
                  const isKeyboardFocused =
                    keyboardFocusActive && isBottomPlayingTurn && isLegal && idx === selectedHandIndex;

                  const bowerNote = rightBower
                    ? 'Right Bower (highest trump)'
                    : leftBower
                      ? `Left Bower (counts as ${state.trump})`
                      : isTrumpCard
                        ? `Trump (${state.trump})`
                        : '';

                  const actionTitle = !isBottomPlayingTurn
                    ? `${card.name}${bowerNote ? ` · ${bowerNote}` : ''} · Tap to peek`
                    : isLegal
                      ? state.phase === 'dealer_discard'
                        ? `Discard ${card.name} · Tap to peek · Tap again to discard`
                        : `Play ${card.name}${bowerNote ? ` · ${bowerNote}` : ''} · Tap to peek · Tap again to play`
                      : `Cannot play ${card.name} — must follow ${ledSuit} · Tap to peek`;
                  const brailleAriaLabel = formatCardAriaLabel({
                    card,
                    faceUp: true,
                    playable: isBottomPlayingTurn && isLegal,
                    blocked: isBottomPlayingTurn && !isLegal,
                    selected: isPeeking || isKeyboardFocused,
                    tag: isRightBower(card, state.trump)
                      ? 'right bower'
                      : isLeftBower(card, state.trump)
                        ? 'left bower'
                        : state.phase === 'dealer_discard' && isBottomPlayingTurn
                          ? 'discard'
                          : isTrumpCard
                            ? 'trump'
                            : undefined,
                  });

                  const pan = bottomHand.length > 1 ? ((idx / (bottomHand.length - 1)) * 2 - 1) * 0.35 : 0;

                  const skinnedHandCard = skinEuchreCard(card, cardEdition);
                  const handContextNote = rightBower
                    ? 'Right Bower · Highest Trump'
                    : leftBower
                      ? `Left Bower · ${state.trump} Trump`
                      : isTrumpCard
                        ? `${state.trump} Trump`
                        : undefined;

                  return (
                    <div
                      key={card.id}
                      ref={(el) => {
                        if (el) handSlotRefs.current.set(card.id, el);
                        else handSlotRefs.current.delete(card.id);
                      }}
                      onMouseEnter={() => {
                        if (typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches) {
                          setSelectedHandIndex(idx);
                          setPeekCardId(card.id);
                        }
                      }}
                      className="relative flex shrink-0 flex-col items-center"
                      style={{
                        marginLeft: fanCard?.marginLeft ?? 0,
                        zIndex: fanCard?.zIndex ?? idx + 10,
                      }}
                    >
                      <div
                        className="relative flex flex-col items-center transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                        style={{
                          transform: fanCard
                            ? `translate3d(${fanCard.translateX}px, ${fanCard.translateY}px, 0) rotate(${fanCard.rotationDeg}deg) scale(${fanCard.scale})`
                            : undefined,
                          transformOrigin: 'bottom center',
                          willChange: isElevated ? 'transform' : undefined,
                        }}
                      >
                        <button
                          ref={(el) => {
                            if (el) handButtonRefs.current.set(card.id, el);
                            else handButtonRefs.current.delete(card.id);
                          }}
                          type="button"
                          aria-disabled={isDisabled}
                          onPointerDown={(e) => handleCardPointerDown(e, card.id)}
                          onPointerEnter={(e) =>
                            quickLoupe.scheduleHoverPause(e, skinnedHandCard, {
                              contextNote: handContextNote,
                              sourceId: `euchre-hand-${card.id}`,
                            })
                          }
                          onPointerLeave={(e) => quickLoupe.handleHoverLeave(e)}
                          onContextMenu={(e) => {
                            const isDealerDiscard = state.phase === 'dealer_discard' && isBottomPlayingTurn;
                            const playLabel = isDealerDiscard ? 'Discard Card' : 'Play Card';
                            openCardContextMenu(e, {
                              title: skinnedHandCard.name,
                              subtitle: !isDisabled
                                ? isDealerDiscard
                                  ? 'Dealer Discard'
                                  : 'Playable'
                                : 'In Hand',
                              actions: [
                                {
                                  id: 'inspect',
                                  label: 'Inspect Card',
                                  icon: 'inspect',
                                  hint: 'Loupe',
                                  onSelect: () => setInspectCard(skinnedHandCard),
                                },
                                {
                                  id: 'play',
                                  label: playLabel,
                                  icon: isDealerDiscard ? 'discard' : 'play',
                                  disabled: isDisabled,
                                  hint: !isDisabled ? 'Active' : 'Locked',
                                  onSelect: () => {
                                    quickLoupe.dismissLoupe('card_action');
                                    setArmedCardId(null);
                                    setPeekCardId(null);
                                    handlePlayerCardAction(card);
                                  },
                                },
                                {
                                  id: 'peek',
                                  label: 'Quick Peek',
                                  icon: 'peek',
                                  onSelect: () =>
                                    quickLoupe.openPinned(skinnedHandCard, {
                                      contextNote: handContextNote,
                                      sourceId: `euchre-hand-${card.id}`,
                                    }),
                                },
                              ],
                            });
                          }}
                          onDoubleClick={(e) => {
                            if (confirmToPlay && !isDisabled) return;
                            e.preventDefault();
                            quickLoupe.openPinned(skinnedHandCard, {
                              contextNote: handContextNote,
                              sourceId: `euchre-hand-${card.id}`,
                            });
                          }}
                          onFocus={() => {
                            setSelectedHandIndex(idx);
                            setPeekCardId(card.id);
                          }}
                          onBlur={(e) => {
                            const nextTarget = e.relatedTarget as Node | null;
                            if (!nextTarget || !handContainerRef.current?.contains(nextTarget)) {
                              setPeekCardId((curr) => (curr === card.id ? null : curr));
                            }
                          }}
                          onClick={() => {
                            if (suppressCardClickRef.current || quickLoupe.consumeSuppressedClick()) return;
                            quickLoupe.dismissLoupe('card_action');
                            const isAlreadyPeeked =
                              peekCardId === card.id || (keyboardFocusActive && selectedHandIndex === idx);
                            const tap = resolveConfirmToPlayTap({
                              confirmToPlay,
                              targetId: card.id,
                              armedTargetId: armedCardId,
                              alreadyPeeked: isAlreadyPeeked,
                              canCommit: !isDisabled,
                            });
                            setArmedCardId(tap.nextArmedTargetId);
                            if (tap.action === 'arm' || tap.action === 'peek_only') {
                              setSelectedHandIndex(idx);
                              setPeekCardId(card.id);
                              soundEngine.playCardSlide(pan, tap.action === 'arm' ? 0.45 : 0.42);
                              return;
                            }
                            if (tap.action === 'dismiss') {
                              setPeekCardId(null);
                              return;
                            }
                            setPeekCardId(null);
                            handlePlayerCardAction(card);
                          }}
                          style={{ WebkitTouchCallout: 'none' }}
                          title={actionTitle}
                          aria-label={brailleAriaLabel}
                          aria-pressed={isPeeking || isArmed}
                          data-testid={`euchre-hand-card-${idx}`}
                          data-peeking={isPeeking ? 'true' : 'false'}
                          data-armed={isArmed ? 'true' : 'false'}
                          className={`group relative touch-none select-none rounded-[10px] transition-[filter,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C580] ${
                            isDragging
                              ? 'cursor-grabbing shadow-[0_22px_36px_rgba(0,0,0,0.62)] ring-2 ring-[#F2C974]'
                              : isArmed
                                ? 'cursor-pointer shadow-[0_22px_40px_rgba(0,0,0,0.74),0_0_20px_rgba(242,201,116,0.34)] ring-2 ring-[#F6D78E] brightness-100 saturate-100'
                                : isPeeking
                                  ? isDisabled
                                    ? 'cursor-default brightness-[0.88] saturate-[0.85] shadow-[0_18px_32px_rgba(0,0,0,0.62)] ring-2 ring-[#D4AB60]/85'
                                    : 'cursor-pointer shadow-[0_20px_38px_rgba(0,0,0,0.68)] ring-2 ring-[#F2C974] brightness-100 saturate-100'
                                  : isBottomPlayingTurn
                                    ? isLegal
                                      ? `cursor-pointer shadow-[0_10px_22px_rgba(0,0,0,0.48)] ${
                                          isTrumpCard ? 'ring-1 ring-[#D4AB60]/70' : 'ring-1 ring-[#FAF7F0]/14'
                                        }`
                                      : 'cursor-default brightness-[0.68] saturate-[0.62] shadow-[0_8px_16px_rgba(0,0,0,0.38)] ring-1 ring-[#FAF7F0]/10'
                                    : isTrumpCard
                                      ? 'cursor-grab ring-1 ring-[#D4AB60]/45 shadow-[0_10px_22px_rgba(0,0,0,0.46)]'
                                      : 'cursor-grab ring-1 ring-[#FAF7F0]/12 shadow-[0_10px_22px_rgba(0,0,0,0.46)]'
                          }`}
                        >
                          <ScaledEuchreFace
                            card={card}
                            scale={heroFanLayout.cardScale}
                            edition={cardEdition}
                          />
                        </button>

                        {isArmed && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-6 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-md border border-[#E6C580]/80 bg-[#0B0D10]/95 px-2 py-0.5 text-center font-sans text-[9.5px] font-semibold uppercase tracking-[0.11em] text-[#F6E2AE] shadow-[0_6px_16px_rgba(0,0,0,0.65)]"
                          >
                            {state.phase === 'dealer_discard' ? 'Tap again · Discard' : 'Tap again · Play'}
                          </span>
                        )}

                        {/* Discreet Loupe Trigger nestled inside top-right corner so it never overlaps controls above */}
                        {isPeeking && (
                          <button
                            type="button"
                            data-loupe-trigger-btn="true"
                            data-testid={`euchre-hand-loupe-btn-${card.id}`}
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              quickLoupe.openPinned(skinnedHandCard, {
                                contextNote: handContextNote,
                                sourceId: `euchre-hand-${card.id}`,
                              });
                            }}
                            aria-label={`Inspect ${card.name} in loupe`}
                            className="absolute top-1.5 right-1.5 z-50 flex h-7 w-7 items-center justify-center rounded-full border border-[#D4AB60]/85 bg-[#0B0B0D]/92 text-[#F6E2AE] shadow-lg transition-transform hover:scale-105 hover:bg-[#1E1C18] cursor-pointer"
                            title="Quick-Inspect Loupe"
                          >
                            <Search className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}

                        {(rightBower || leftBower) && (
                          <span
                            className={`mt-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#F4D898] transition-opacity ${
                              isDragging ? 'opacity-0' : 'opacity-100'
                            }`}
                          >
                            {rightBower ? 'Right' : 'Left'}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
        )}
      </TableFrame>

      {/* Quiet Keyboard & Rules Strip */}
      <p className="text-center text-[11px] text-[#B9C8C0]">
        Tap or drag a card up to the felt to play · Drag sideways to reorder · Hold to peek · Keys: 1–6 play · P pass
      </p>

      {/* Euchre Parlor Rules Modal */}
      {rulesOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/48 p-4 backdrop-blur-[5px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="euchre-rules-heading"
          onClick={() => setRulesOpen(false)}
        >
          <div
            ref={rulesModalRef}
            tabIndex={-1}
            className="w-full max-w-xl rounded-2xl border border-[#C89B54]/38 bg-[#0E0E11]/[0.96] p-6 text-[#F5F1E6] shadow-[0_24px_64px_rgba(0,0,0,0.82)] focus:outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#FAF7F0]/10 pb-3.5">
              <div>
                <h2
                  id="euchre-rules-heading"
                  className="font-display text-xl font-semibold text-[#FAF7F0]"
                >
                  Parlor Euchre Rules
                </h2>
                <p className="mt-0.5 text-xs text-[#B9C8C0]">
                  24-card partnership trick-taking · First team to 10 points wins
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRulesOpen(false)}
                aria-label="Close Euchre rules"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#C9C3B4] hover:bg-[#FAF7F0]/10 hover:text-[#FAF7F0] transition-colors"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs sm:text-sm leading-relaxed text-[#D8E2DD]">
              <div>
                <h3 className="font-display text-sm font-semibold text-[#F4D898]">
                  Bowers &amp; Trump Hierarchy
                </h3>
                <p className="mt-0.5">
                  The <strong>Right Bower</strong> (Jack of the trump suit) is the highest card, followed by the{' '}
                  <strong>Left Bower</strong> (the Jack of the same color, which counts strictly as a member of the trump suit). Remaining trump cards rank A, K, Q, 10, 9.
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-[#F4D898]">
                  Two Bidding Rounds
                </h3>
                <p className="mt-0.5">
                  In Round 1, players either <strong>Order Up</strong> the turned-up card (the dealer picks it up and discards one card) or pass. If all four pass, Round 2 lets each seat name any of the three remaining suits. When <strong>Stick the Dealer</strong> is on, the dealer cannot pass a second round.
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-[#F4D898]">
                  Going Alone &amp; Scoring
                </h3>
                <p className="mt-0.5">
                  Check <strong>Go Alone</strong> while naming trump to play 1-vs-2 without your partner. Makers score <strong>+1</strong> for 3–4 tricks, <strong>+2</strong> for a 5-trick sweep (March), or <strong>+4</strong> for a lone sweep. If defenders take 3+ tricks, they score a <strong>Euchre (+2)</strong>.
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end border-t border-[#FAF7F0]/10 pt-4">
              <button
                type="button"
                onClick={() => setRulesOpen(false)}
                className="rr-btn-primary min-h-[40px] px-4 py-2 text-xs"
              >
                Back to Table
              </button>
            </div>
          </div>
        </div>
      )}

      <ChampionFireworksBanner
        visible={championBannerOpen && state.phase === 'match_complete'}
        gameTitle="Euchre"
        eyebrow={`Euchre · First to ${state.options.targetScore} Points`}
        headline={
          state.matchWinner === myTeam
            ? `${myTeamLabel} Win the Match!`
            : `${oppTeamLabel} Win the Match`
        }
        subtitle={state.lastHandSummary?.detail}
        isPlayerVictory={state.matchWinner === myTeam}
        standings={[
          {
            label: myTeamLabel,
            scoreText: `${state.scores[myTeam]} pts`,
            detail: state.matchWinner === myTeam ? 'Parlor Champions' : `Target ${state.options.targetScore}`,
            isChampion: state.matchWinner === myTeam,
            isYou: true,
          },
          {
            label: oppTeamLabel,
            scoreText: `${state.scores[oppTeam]} pts`,
            detail: state.matchWinner === oppTeam ? 'Parlor Champions' : `Target ${state.options.targetScore}`,
            isChampion: state.matchWinner === oppTeam,
          },
        ]}
        canStartNewMatch={!isLiveMode || isRoomHost}
        newMatchLabel="Play New Match"
        onNewMatch={handleNewMatch}
        onDismiss={() => setChampionBannerOpen(false)}
      />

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
    </div>
  );
};
