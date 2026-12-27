import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, Copy, DoorOpen, RotateCcw, Sparkles, Trophy, Users, X } from 'lucide-react';
import { getDeckDefinition, type PlayingCard } from '../engine/decks';
import { formatCardAriaLabel } from '../engine/brailleAccessibility';
import { computeCardLandingJitter } from '../engine/tactileEffects';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { BidiName } from './BidiName';
import {
  ENVIDO_CALL_LABELS,
  TRUCO_BOT_NAMES_1V1,
  TRUCO_LEVEL_LABELS,
  TRUCO_SEAT_META,
  advanceTrucoTrick,
  calculateEnvidoScore,
  callTrucoEnvido,
  callTrucoFlor,
  callTrucoStake,
  canSeatCallEnvido,
  canSeatCallFlor,
  canSeatCallTruco,
  createTrucoMatch,
  dealTrucoHand,
  decideTrucoBotAction,
  foldTrucoHand,
  getNextEnvidoCalls,
  getNextTrucoLevel,
  getTantosBreakdown,
  getTrucoCardLabel,
  getTrucoSeatTeam,
  getTrucoSeats,
  hasFlor,
  playTrucoCard,
  respondTrucoEnvido,
  respondTrucoStake,
  type TrucoCallType,
  type TrucoFormat,
  type TrucoOptions,
  type TrucoSeat,
  type TrucoState,
  type TrucoTeam,
} from '../engine/trucoEngine';
import {
  postEnvidoRevealScore,
  submitTrucoAction,
} from '../engine/liveTruco';
import {
  findTrucoUserSeat,
  getTrucoLiveTeamLabel,
  hydrateTrucoStateForSeat,
  rotateTrucoSeatToView,
  type LiveTrucoRoomDoc,
  type LiveTrucoSeatDoc,
} from '../engine/liveTrucoModel';
import type { ParlorUserIdentity } from '../engine/parlorAuth';
import { type TableThemeId } from '../engine/tableThemes';
import { soundEngine } from '../engine/soundEngine';
import { hapticsEngine } from '../engine/hapticsEngine';
import { loadTrucoSession, saveTrucoSession } from '../engine/sessionStorage';
import { CardBackArt, CardFacePlate } from './CardVisual';
import { TableFrame } from './TableFrame';
import { ChampionFireworksBanner } from './ChampionFireworksBanner';
import { DeckBackHudPill } from './DeckBackSwitcher';
import type { CardBackId } from '../engine/cardBacks';

interface TrucoTableProps {
  isActive: boolean;
  tableTheme: TableThemeId;
  cardEdition?: 'spanish' | 'tarija';
  activeCardBack?: CardBackId;
  deckBackOpen?: boolean;
  onOpenDeckBackSwitcher?: (tab?: 'decks' | 'backs') => void;
  resetDealSignal?: number;
  onHandInProgressChange?: (inProgress: boolean) => void;
  parlorIdentity?: ParlorUserIdentity | null;
  liveRoomCode?: string | null;
  liveRoom?: LiveTrucoRoomDoc | null;
  liveSeatDocs?: Partial<Record<TrucoSeat, LiveTrucoSeatDoc | null>>;
  liveSyncError?: string | null;
  onOpenLiveLobby?: () => void;
  onLeaveLiveRoom?: () => void;
  onOpenSpanishDeck?: () => void;
  onLogEvent: (category: 'Truco', summary: string, detail: string) => void;
  registerGamepadActions?: (actions: {
    primary: () => void;
    secondary: () => void;
    tertiary: () => void;
    reset: () => void;
    dpadLeft?: () => void;
    dpadRight?: () => void;
  }) => void;
}

const MATCHSTICK_SQUARE_LINES: Array<{ x1: number; y1: number; x2: number; y2: number; hx: number; hy: number }> = [
  { x1: 6, y1: 6, x2: 6, y2: 26, hx: 6, hy: 6 },       // Left
  { x1: 6, y1: 6, x2: 26, y2: 6, hx: 26, hy: 6 },      // Top
  { x1: 26, y1: 6, x2: 26, y2: 26, hx: 26, hy: 26 },   // Right
  { x1: 26, y1: 26, x2: 6, y2: 26, hx: 6, hy: 26 },    // Bottom
  { x1: 7, y1: 25, x2: 25, y2: 7, hx: 25, hy: 7 },     // Diagonal (5th stick)
];

const MatchstickSquare: React.FC<{ count: number }> = ({ count }) => (
  <svg
    viewBox="0 0 32 32"
    aria-hidden="true"
    className="h-7 w-7 shrink-0 rounded bg-black/25 ring-1 ring-[#C89B54]/18"
  >
    {MATCHSTICK_SQUARE_LINES.map((seg, i) => {
      const lit = i < count;
      return (
        <g key={i} opacity={lit ? 1 : 0.14}>
          <line
            x1={seg.x1}
            y1={seg.y1}
            x2={seg.x2}
            y2={seg.y2}
            stroke={lit ? '#E8C680' : '#FAF7F0'}
            strokeWidth={lit ? 2.4 : 1.4}
            strokeLinecap="round"
          />
          {lit && <circle cx={seg.hx} cy={seg.hy} r={2.2} fill="#C64B3D" />}
        </g>
      );
    })}
  </svg>
);

const TantosMeter: React.FC<{
  label: string;
  score: number;
  targetScore: 15 | 30;
  accent: 'gold' | 'rose';
}> = ({ label, score, targetScore, accent }) => {
  const info = getTantosBreakdown(score, targetScore);
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-[#C89B54]/22 bg-black/30 px-3 py-2">
      <div className="flex items-baseline justify-between gap-2">
        <span className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-[#EFE6D2]">
          {label}
        </span>
        <span
          className={`font-display text-sm font-semibold tabular-nums ${
            accent === 'gold' ? 'text-[#F4D898]' : 'text-[#EAB3A8]'
          }`}
        >
          {score}
          <span className="ml-1 font-mono text-[9.5px] font-normal uppercase tracking-[0.1em] text-[#C6C0B4]">
            {targetScore === 30 ? info.label : `/${targetScore}`}
          </span>
        </span>
      </div>
      <div className="flex items-center gap-1.5">
        {info.squares.map((sqCount, idx) => (
          <MatchstickSquare key={idx} count={sqCount} />
        ))}
      </div>
    </div>
  );
};

const TRUCO_HIERARCHY = [
  { rank: '1 Espadas', label: 'Ancho de Espadas', power: 'Highest' },
  { rank: '1 Bastos', label: 'Ancho de Bastos', power: '2nd' },
  { rank: '7 Espadas', label: 'Siete Bravo', power: '3rd' },
  { rank: '7 Oros', label: 'Siete de Oros', power: '4th' },
  { rank: '3', label: 'All Threes (Tres)', power: '5th' },
  { rank: '2', label: 'All Twos (Dos)', power: '6th' },
  { rank: '1 Oros/Copas', label: 'Anchos Falsos', power: '7th' },
  { rank: '12 → 11 → 10', label: 'Rey, Caballo, Sota', power: '8–10th' },
  { rank: '7 Copas/Bastos', label: 'Plain Sevens', power: '11th' },
  { rank: '6 → 5 → 4', label: 'Low cards (4 weakest)', power: '12–14th' },
];

type TrucoViewportTier = 'mobile' | 'tablet' | 'desktop' | 'wide';

function getTrucoViewportTier(): TrucoViewportTier {
  if (typeof window === 'undefined') return 'wide';
  if (window.matchMedia('(min-width: 1280px)').matches) return 'wide';
  if (window.matchMedia('(min-width: 1024px)').matches) return 'desktop';
  if (window.matchMedia('(min-width: 640px)').matches) return 'tablet';
  return 'mobile';
}

function useTrucoViewportTier(): TrucoViewportTier {
  const [tier, setTier] = useState<TrucoViewportTier>(getTrucoViewportTier);

  useEffect(() => {
    const mqs = [
      window.matchMedia('(min-width: 640px)'),
      window.matchMedia('(min-width: 1024px)'),
      window.matchMedia('(min-width: 1280px)'),
    ];
    const sync = () => setTier(getTrucoViewportTier());
    sync();
    mqs.forEach((mq) => mq.addEventListener('change', sync));
    return () => mqs.forEach((mq) => mq.removeEventListener('change', sync));
  }, []);

  return tier;
}

const ScaledTrucoFace: React.FC<{
  card: PlayingCard;
  scale: number;
  className?: string;
}> = ({ card, scale, className = '' }) => {
  const width = Math.round(176 * scale);
  const height = Math.round(248 * scale);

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
        <CardFacePlate card={card} jumboIndex className="h-[248px] w-[176px]" />
      </div>
    </div>
  );
};

export const TrucoTable: React.FC<TrucoTableProps> = ({
  isActive,
  tableTheme,
  cardEdition = 'spanish',
  activeCardBack = 'spanish',
  deckBackOpen = false,
  onOpenDeckBackSwitcher,
  resetDealSignal = 0,
  onHandInProgressChange,
  parlorIdentity,
  liveRoomCode,
  liveRoom,
  liveSeatDocs,
  liveSyncError,
  onOpenLiveLobby,
  onLeaveLiveRoom,
  onOpenSpanishDeck,
  onLogEvent,
  registerGamepadActions,
}) => {
  const viewportTier = useTrucoViewportTier();
  const reducedMotion = usePrefersReducedMotion();
  const handScale =
    viewportTier === 'wide'
      ? 1.18
      : viewportTier === 'desktop'
        ? 1.06
        : viewportTier === 'tablet'
          ? 0.86
          : 0.64;
  const trickScale =
    viewportTier === 'wide'
      ? 0.96
      : viewportTier === 'desktop'
        ? 0.86
        : viewportTier === 'tablet'
          ? 0.72
          : 0.56;
  const isLive = Boolean(liveRoom && liveRoomCode);
  const myLiveSeat = useMemo(
    () =>
      isLive && liveRoom && parlorIdentity
        ? findTrucoUserSeat(liveRoom.seats, parlorIdentity.uid, liveRoom.publicState.options.format)
        : null,
    [isLive, liveRoom, parlorIdentity]
  );
  const perspectiveSeat: TrucoSeat = myLiveSeat ?? 'south';
  const isLiveHost = Boolean(isLive && liveRoom && parlorIdentity && liveRoom.hostUid === parlorIdentity.uid);

  const initialSavedTrucoRef = useRef<ReturnType<typeof loadTrucoSession> | undefined>(undefined);
  if (initialSavedTrucoRef.current === undefined) {
    initialSavedTrucoRef.current = loadTrucoSession();
  }
  const [soloOptions, setSoloOptions] = useState<TrucoOptions>(
    () =>
      initialSavedTrucoRef.current?.options ?? {
        format: '1v1',
        targetScore: 30,
        florEnabled: false,
        deckType: cardEdition,
      }
  );
  const [soloState, setSoloState] = useState<TrucoState>(
    () =>
      initialSavedTrucoRef.current?.state ??
      createTrucoMatch({ format: '1v1', targetScore: 30, florEnabled: false, deckType: cardEdition })
  );
  const [soloCallouts, setSoloCallouts] = useState<Partial<Record<TrucoSeat, string>>>({});
  const [rulesOpen, setRulesOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [customHandOrder, setCustomHandOrder] = useState<string[]>(
    () => initialSavedTrucoRef.current?.customHandOrder ?? []
  );

  // Persist solo Truco match & custom hand order across refreshes
  useEffect(() => {
    saveTrucoSession({ options: soloOptions, state: soloState, customHandOrder });
  }, [soloOptions, soloState, customHandOrder]);
  const [dragCardId, setDragCardId] = useState<string | null>(null);
  const [dragGhostPos, setDragGhostPos] = useState<{ x: number; y: number; card: TrucoState['hands']['south'][number] } | null>(null);
  const [trickDropHover, setTrickDropHover] = useState(false);
  const [peekCardId, setPeekCardId] = useState<string | null>(null);
  const [gamepadCardIdx, setGamepadCardIdx] = useState<number>(0);
  const [actionBusy, setActionBusy] = useState(false);
  const [championBannerOpen, setChampionBannerOpen] = useState(false);
  const peekTimerRef = useRef<number | null>(null);
  const peekConsumedRef = useRef(false);
  const calloutTimerRef = useRef<number | null>(null);
  const dragCleanupRef = useRef<(() => void) | null>(null);
  const suppressCardClickRef = useRef(false);
  const lastCelebratedMatchKeyRef = useRef<string | null>(
    (() => {
      const s = initialSavedTrucoRef.current?.state;
      if (s && s.phase === 'match_complete') {
        return `solo-${s.handNumber}-${s.scores.us}-${s.scores.them}`;
      }
      return null;
    })()
  );

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.();
      if (peekTimerRef.current !== null) window.clearTimeout(peekTimerRef.current);
    };
  }, []);

  const state: TrucoState = useMemo(() => {
    if (isLive && liveRoom) {
      return hydrateTrucoStateForSeat(liveRoom.publicState, liveSeatDocs ?? {});
    }
    return soloState;
  }, [isLive, liveRoom, liveSeatDocs, soloState]);

  const format: TrucoFormat = state.options.format;
  const activeSeats = getTrucoSeats(format);
  const myTeam: TrucoTeam = getTrucoSeatTeam(perspectiveSeat, format);
  const oppTeam: TrucoTeam = myTeam === 'us' ? 'them' : 'us';
  const callouts = isLive && liveRoom ? liveRoom.publicState.callouts : soloCallouts;
  const livePhase = isLive && liveRoom ? liveRoom.publicState.phase : state.phase;

  // Trigger dramatic Grand Champion fireworks banner when Truco target score is reached
  useEffect(() => {
    if (state.phase !== 'match_complete') {
      setChampionBannerOpen(false);
      return;
    }
    const key = `${isLive ? liveRoomCode ?? 'live' : 'solo'}-${state.handNumber}-${state.scores.us}-${state.scores.them}`;
    if (lastCelebratedMatchKeyRef.current === key) return;
    lastCelebratedMatchKeyRef.current = key;
    if (!isActive) return;

    soundEngine.playChampionFireworks();
    hapticsEngine.pulseBridgeSnap();
    setChampionBannerOpen(true);
  }, [isActive, isLive, liveRoomCode, state.handNumber, state.phase, state.scores.them, state.scores.us]);

  const flashSoloCallout = useCallback((seat: TrucoSeat, text: string) => {
    setSoloCallouts((prev) => ({ ...prev, [seat]: text }));
    if (calloutTimerRef.current !== null) window.clearTimeout(calloutTimerRef.current);
    calloutTimerRef.current = window.setTimeout(() => {
      setSoloCallouts((prev) => {
        const next = { ...prev };
        delete next[seat];
        return next;
      });
    }, 2200);
  }, []);

  const getSeatLabel = useCallback(
    (seat: TrucoSeat): string => {
      if (isLive && liveRoom) {
        return seat === perspectiveSeat ? 'You' : (liveRoom.seats[seat]?.displayName ?? seat);
      }
      if (seat === 'south') return parlorIdentity?.displayName || 'You';
      return format === '1v1' ? TRUCO_BOT_NAMES_1V1[seat] : TRUCO_SEAT_META[seat].name;
    },
    [format, isLive, liveRoom, parlorIdentity?.displayName, perspectiveSeat]
  );

  // Hand ordering (supports drag-to-reorder)
  const rawHand = state.hands[perspectiveSeat] ?? [];
  useEffect(() => {
    const ids = rawHand.map((c) => c.id);
    setCustomHandOrder((prev) => {
      const kept = prev.filter((id) => ids.includes(id));
      const added = ids.filter((id) => !kept.includes(id));
      if (kept.length === prev.length && added.length === 0) return prev;
      return [...kept, ...added];
    });
  }, [rawHand]);

  const orderedHand = useMemo(() => {
    if (customHandOrder.length === 0) return rawHand;
    const byId = new Map(rawHand.map((c) => [c.id, c]));
    const out: PlayingCard[] = [];
    for (const id of customHandOrder) {
      const c = byId.get(id);
      if (c) out.push(c);
    }
    for (const c of rawHand) {
      if (!customHandOrder.includes(c.id)) out.push(c);
    }
    return out;
  }, [customHandOrder, rawHand]);

  const moveHandCard = useCallback((fromId: string, toId: string) => {
    if (fromId === toId) return;
    setCustomHandOrder((prev) => {
      const a = prev.indexOf(fromId);
      const b = prev.indexOf(toId);
      if (a === -1 || b === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(a, 1);
      next.splice(b, 0, moved);
      return next;
    });
    hapticsEngine.pulseCardTap();
  }, []);

  // Live privacy-preserving Envido score auto-submission
  useEffect(() => {
    if (!isActive || !isLive || !liveRoom || !liveRoomCode) return;
    if (liveRoom.publicState.phase !== 'envido_reveal') return;
    const reveals = liveRoom.publicState.envidoReveals ?? {};
    const seatsToPost: TrucoSeat[] = [];
    if (myLiveSeat && typeof reveals[myLiveSeat] !== 'number' && liveSeatDocs?.[myLiveSeat]) {
      seatsToPost.push(myLiveSeat);
    }
    if (isLiveHost) {
      for (const s of activeSeats) {
        if (liveRoom.seats[s]?.uid === null && typeof reveals[s] !== 'number' && liveSeatDocs?.[s]) {
          seatsToPost.push(s);
        }
      }
    }
    if (seatsToPost.length === 0) return;
    const timer = window.setTimeout(() => {
      void postEnvidoRevealScore(liveRoomCode, seatsToPost[0]).catch((err) =>
        console.warn('Unable to post Envido count:', err)
      );
    }, 320);
    return () => window.clearTimeout(timer);
  }, [activeSeats, isActive, isLive, isLiveHost, liveRoom, liveRoomCode, liveSeatDocs, myLiveSeat]);

  // Solo bot pacing loop (~1000–1250ms per natural beat)
  useEffect(() => {
    if (!isActive || isLive) return;
    if (soloState.phase === 'hand_complete' || soloState.phase === 'match_complete') return;

    if (soloState.phase === 'trick_complete') {
      const timer = window.setTimeout(() => {
        setSoloState((prev) => advanceTrucoTrick(prev));
      }, 1250);
      return () => window.clearTimeout(timer);
    }

    const needsBot =
      (soloState.phase === 'playing' && soloState.turnSeat !== 'south') ||
      ((soloState.phase === 'awaiting_envido' || soloState.phase === 'awaiting_truco') &&
        soloState.responseTeam === 'them');

    if (!needsBot) return;

    const actorSeat: TrucoSeat =
      soloState.phase === 'playing'
        ? soloState.turnSeat
        : format === '1v1'
          ? 'north'
          : 'west';

    const timer = window.setTimeout(() => {
      setSoloState((prev) => {
        const act = decideTrucoBotAction(prev, actorSeat);
        if (!act) return prev;
        if (act.kind === 'flor') {
          flashSoloCallout(actorSeat, '¡Flor!');
          soundEngine.playCardFlip?.();
          return callTrucoFlor(prev, actorSeat);
        }
        if (act.kind === 'envido') {
          flashSoloCallout(actorSeat, `¡${ENVIDO_CALL_LABELS[act.callType]}!`);
          soundEngine.playCardDeal?.();
          return callTrucoEnvido(prev, actorSeat, act.callType);
        }
        if (act.kind === 'envido_respond') {
          flashSoloCallout(actorSeat, act.accepted ? '¡Quiero!' : 'No quiero');
          soundEngine.playCardFlip?.();
          return respondTrucoEnvido(prev, actorSeat, act.accepted);
        }
        if (act.kind === 'truco_call') {
          const nextLvl = getNextTrucoLevel(prev.pendingTrucoLevel ?? prev.trucoLevel) ?? 1;
          flashSoloCallout(actorSeat, `¡${TRUCO_LEVEL_LABELS[nextLvl]}!`);
          soundEngine.playCardDeal?.();
          return callTrucoStake(prev, actorSeat);
        }
        if (act.kind === 'truco_respond') {
          flashSoloCallout(actorSeat, act.accepted ? '¡Quiero!' : 'No quiero');
          soundEngine.playCardFlip?.();
          return respondTrucoStake(prev, actorSeat, act.accepted);
        }
        soundEngine.playCardDeal?.();
        return playTrucoCard(prev, actorSeat, act.cardId);
      });
    }, 1050);

    return () => window.clearTimeout(timer);
  }, [flashSoloCallout, format, isActive, isLive, soloState]);

  // Live host-driven bot & trick-advance pacing
  useEffect(() => {
    if (!isActive || !isLive || !isLiveHost || !liveRoom || !liveRoomCode) return;
    const pub = liveRoom.publicState;
    if (pub.phase === 'hand_complete' || pub.phase === 'match_complete' || pub.phase === 'envido_reveal') {
      return;
    }

    if (pub.phase === 'trick_complete') {
      const timer = window.setTimeout(() => {
        void submitTrucoAction(liveRoomCode, 'south', { kind: 'advance_trick' }).catch((err) =>
          console.warn('Unable to advance Truco trick:', err)
        );
      }, 1300);
      return () => window.clearTimeout(timer);
    }

    let botSeat: TrucoSeat | null = null;
    if (pub.phase === 'playing') {
      if (liveRoom.seats[pub.turnSeat]?.uid === null) botSeat = pub.turnSeat;
    } else if (pub.phase === 'awaiting_envido' || pub.phase === 'awaiting_truco') {
      const responders = activeSeats.filter(
        (s) => getTrucoSeatTeam(s, pub.options.format) === pub.responseTeam
      );
      const hasHuman = responders.some((s) => liveRoom.seats[s]?.uid !== null);
      if (!hasHuman && responders.length > 0) botSeat = responders[0];
    }

    if (!botSeat) return;
    const botDoc = liveSeatDocs?.[botSeat];
    if (!botDoc) return;

    const timer = window.setTimeout(() => {
      const botState = hydrateTrucoStateForSeat(pub, { [botSeat!]: botDoc });
      const act = decideTrucoBotAction(botState, botSeat!);
      if (!act) return;
      void submitTrucoAction(liveRoomCode, botSeat!, act).catch((err) =>
        console.warn('Unable to execute bot Truco turn:', err)
      );
    }, 1150);

    return () => window.clearTimeout(timer);
  }, [activeSeats, isActive, isLive, isLiveHost, liveRoom, liveRoomCode, liveSeatDocs]);

  const dispatchAction = useCallback(
    async (
      action:
        | { kind: 'flor' }
        | { kind: 'envido'; callType: TrucoCallType }
        | { kind: 'envido_respond'; accepted: boolean }
        | { kind: 'truco_call' }
        | { kind: 'truco_respond'; accepted: boolean }
        | { kind: 'fold' }
        | { kind: 'play'; cardId: string }
        | { kind: 'next_hand' }
        | { kind: 'rematch' }
    ) => {
      if (actionBusy) return;
      if (isLive && liveRoomCode && myLiveSeat) {
        setActionBusy(true);
        try {
          await submitTrucoAction(liveRoomCode, myLiveSeat, action);
          soundEngine.playCardFlip?.();
          hapticsEngine.pulseCardTap();
        } catch (err) {
          console.warn('Truco action failed:', err);
        } finally {
          setActionBusy(false);
        }
        return;
      }

      if (action.kind === 'flor') {
        flashSoloCallout('south', '¡Flor!');
        setSoloState((prev) => callTrucoFlor(prev, 'south'));
      } else if (action.kind === 'envido') {
        flashSoloCallout('south', `¡${ENVIDO_CALL_LABELS[action.callType]}!`);
        setSoloState((prev) => callTrucoEnvido(prev, 'south', action.callType));
      } else if (action.kind === 'envido_respond') {
        flashSoloCallout('south', action.accepted ? '¡Quiero!' : 'No quiero');
        setSoloState((prev) => respondTrucoEnvido(prev, 'south', action.accepted));
      } else if (action.kind === 'truco_call') {
        const nextLvl = getNextTrucoLevel(soloState.pendingTrucoLevel ?? soloState.trucoLevel) ?? 1;
        flashSoloCallout('south', `¡${TRUCO_LEVEL_LABELS[nextLvl]}!`);
        setSoloState((prev) => callTrucoStake(prev, 'south'));
      } else if (action.kind === 'truco_respond') {
        flashSoloCallout('south', action.accepted ? '¡Quiero!' : 'No quiero');
        setSoloState((prev) => respondTrucoStake(prev, 'south', action.accepted));
      } else if (action.kind === 'fold') {
        flashSoloCallout('south', 'Al mazo');
        setSoloState((prev) => foldTrucoHand(prev, 'south'));
      } else if (action.kind === 'play') {
        soundEngine.playCardDeal?.();
        hapticsEngine.pulseCardTap();
        setSoloState((prev) => playTrucoCard(prev, 'south', action.cardId));
      } else if (action.kind === 'next_hand') {
        onLogEvent('Truco', 'Truco Next Hand', `Hand ${soloState.handNumber + 1} dealt`);
        setSoloState((prev) => dealTrucoHand(prev, Math.random, true));
      } else if (action.kind === 'rematch') {
        onLogEvent('Truco', 'New Truco Match', `${soloOptions.format} to ${soloOptions.targetScore}`);
        setSoloState(createTrucoMatch(soloOptions));
      }
    },
    [actionBusy, flashSoloCallout, isLive, liveRoomCode, myLiveSeat, onLogEvent, soloOptions, soloState]
  );

  const handleApplySoloOption = useCallback((patch: Partial<TrucoOptions>) => {
    const nextOpts = { ...soloOptions, ...patch };
    setSoloOptions(nextOpts);
    setSoloState(createTrucoMatch(nextOpts));
    setSoloCallouts({});
  }, [soloOptions]);

  const lastResetDealSignalRef = useRef<number>(resetDealSignal);
  useEffect(() => {
    if (resetDealSignal === lastResetDealSignalRef.current) return;
    lastResetDealSignalRef.current = resetDealSignal;
    if (!isLive) {
      handleApplySoloOption({ deckType: cardEdition });
    }
  }, [cardEdition, handleApplySoloOption, isLive, resetDealSignal]);

  // Keep solo deck art updated immediately when cardEdition changes without requiring a reset
  useEffect(() => {
    if (isLive) return;
    setSoloOptions((prev) => (prev.deckType === cardEdition ? prev : { ...prev, deckType: cardEdition }));
    setSoloState((prev) =>
      prev.options.deckType === cardEdition
        ? prev
        : { ...prev, options: { ...prev.options, deckType: cardEdition } }
    );
  }, [cardEdition, isLive]);

  const isHandInProgress =
    !isLive &&
    soloState.phase !== 'hand_complete' &&
    soloState.phase !== 'match_complete' &&
    (soloState.currentTrick.length > 0 ||
      soloState.completedTricks.length > 0 ||
      Boolean(soloState.envido) ||
      soloState.trucoLevel > 0 ||
      soloState.handNumber > 1 ||
      soloState.scores.us > 0 ||
      soloState.scores.them > 0);

  useEffect(() => {
    if (isActive) {
      onHandInProgressChange?.(isHandInProgress);
    }
  }, [isActive, isHandInProgress, onHandInProgressChange]);

  const myEnvidoCount = useMemo(
    () => calculateEnvidoScore(state.dealtHands[perspectiveSeat] ?? []),
    [perspectiveSeat, state.dealtHands]
  );
  const iHaveFlor = useMemo(
    () => hasFlor(state.dealtHands[perspectiveSeat] ?? []),
    [perspectiveSeat, state.dealtHands]
  );

  const isMyTurn = state.phase === 'playing' && state.turnSeat === perspectiveSeat;
  const mustRespondEnvido = state.phase === 'awaiting_envido' && state.responseTeam === myTeam;
  const mustRespondTruco = state.phase === 'awaiting_truco' && state.responseTeam === myTeam;
  const canEnvidoNow = canSeatCallEnvido(state, perspectiveSeat);
  const canFlorNow = canSeatCallFlor(state, perspectiveSeat);
  const canTrucoNow = canSeatCallTruco(state, perspectiveSeat);
  const nextStakeLevel = getNextTrucoLevel(
    state.phase === 'awaiting_truco' && state.pendingTrucoLevel
      ? state.pendingTrucoLevel
      : state.trucoLevel
  );
  const nextEnvidoChainOptions = state.envido ? getNextEnvidoCalls(state.envido.chain) : [];

  const myTeamScore = myTeam === 'us' ? state.scores.us : state.scores.them;
  const oppTeamScore = oppTeam === 'us' ? state.scores.us : state.scores.them;
  const myTeamLabel =
    isLive && liveRoom
      ? getTrucoLiveTeamLabel(myTeam, liveRoom.seats, format, perspectiveSeat)
      : format === '1v1'
        ? 'You'
        : 'Us';
  const oppTeamLabel =
    isLive && liveRoom
      ? getTrucoLiveTeamLabel(oppTeam, liveRoom.seats, format, perspectiveSeat)
      : format === '1v1'
        ? TRUCO_BOT_NAMES_1V1.north
        : 'Them';

  const handleCopyInvite = async () => {
    if (!liveRoomCode) return;
    const url = `${window.location.origin}${window.location.pathname}#/truco/${liveRoomCode}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignore clipboard restriction
    }
  };

  // Group seats by view position around the felt
  const seatByPos = useMemo(() => {
    const map: Partial<Record<'bottom' | 'left' | 'top' | 'right', TrucoSeat>> = {};
    for (const seat of activeSeats) {
      map[rotateTrucoSeatToView(seat, perspectiveSeat, format)] = seat;
    }
    return map;
  }, [activeSeats, format, perspectiveSeat]);

  const startPeek = (cardId: string) => {
    if (peekTimerRef.current !== null) window.clearTimeout(peekTimerRef.current);
    peekConsumedRef.current = false;
    peekTimerRef.current = window.setTimeout(() => {
      peekConsumedRef.current = true;
      setPeekCardId(cardId);
      hapticsEngine.pulseCardTap();
    }, 160);
  };

  const endPeek = useCallback(() => {
    if (peekTimerRef.current !== null) {
      window.clearTimeout(peekTimerRef.current);
      peekTimerRef.current = null;
    }
    setPeekCardId(null);
  }, []);

  const isMyTurnRef = useRef(isMyTurn);
  isMyTurnRef.current = isMyTurn;
  const actionBusyRef = useRef(actionBusy);
  actionBusyRef.current = actionBusy;
  const dispatchActionRef = useRef(dispatchAction);
  dispatchActionRef.current = dispatchAction;
  const orderedHandRef = useRef(orderedHand);
  orderedHandRef.current = orderedHand;
  const moveHandCardRef = useRef(moveHandCard);
  moveHandCardRef.current = moveHandCard;

  const handleCardPointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>, card: TrucoState['hands']['south'][number]) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragCleanupRef.current?.();

      const drag = {
        cardId: card.id,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        lastSwapAt: 0,
      };
      startPeek(card.id);

      const isOverBaza = (clientX: number, clientY: number): boolean => {
        const el = document.elementFromPoint(clientX, clientY);
        return Boolean(el?.closest('[data-truco-baza-zone]'));
      };

      const getHoveredCardId = (clientX: number, clientY: number): string | null => {
        const el = document.elementFromPoint(clientX, clientY);
        const cardEl = el?.closest('[data-truco-card-id]') as HTMLElement | null;
        return cardEl?.dataset.trucoCardId ?? null;
      };

      const onMove = (ev: PointerEvent) => {
        if (ev.pointerId !== drag.pointerId) return;
        const dx = ev.clientX - drag.startX;
        const dy = ev.clientY - drag.startY;
        if (!drag.moved) {
          if (Math.hypot(dx, dy) < 8) return;
          drag.moved = true;
          suppressCardClickRef.current = true;
          endPeek();
          setDragCardId(drag.cardId);
          hapticsEngine.pulseCardTap();
        }
        setDragGhostPos({ x: ev.clientX, y: ev.clientY, card });

        const overBaza = isMyTurnRef.current && !actionBusyRef.current && isOverBaza(ev.clientX, ev.clientY);
        setTrickDropHover(overBaza);

        if (!overBaza) {
          const hoveredId = getHoveredCardId(ev.clientX, ev.clientY);
          const now = performance.now();
          if (hoveredId && hoveredId !== drag.cardId && now - drag.lastSwapAt > 65) {
            drag.lastSwapAt = now;
            moveHandCardRef.current(drag.cardId, hoveredId);
          }
        }
      };

      const finish = (ev: PointerEvent, cancelled: boolean) => {
        if (ev.pointerId !== drag.pointerId) return;
        cleanup();
        endPeek();
        setDragCardId(null);
        setTrickDropHover(false);
        setDragGhostPos(null);

        if (!cancelled && drag.moved && isMyTurnRef.current && !actionBusyRef.current && isOverBaza(ev.clientX, ev.clientY)) {
          void dispatchActionRef.current({ kind: 'play', cardId: drag.cardId });
        }
        if (drag.moved) {
          window.setTimeout(() => {
            suppressCardClickRef.current = false;
          }, 0);
        }
      };

      const onUp = (ev: PointerEvent) => finish(ev, false);
      const onCancel = (ev: PointerEvent) => finish(ev, true);

      const cleanup = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onCancel);
        dragCleanupRef.current = null;
      };

      dragCleanupRef.current = cleanup;
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
    },
    [endPeek]
  );

  // Keep gamepad cursor clamped to hand size
  useEffect(() => {
    if (orderedHand.length === 0) {
      setGamepadCardIdx(0);
    } else if (gamepadCardIdx >= orderedHand.length) {
      setGamepadCardIdx(orderedHand.length - 1);
    }
  }, [orderedHand.length, gamepadCardIdx]);

  // Register Gamepad controls for Truco
  useEffect(() => {
    if (!isActive || !registerGamepadActions) return;
    registerGamepadActions({
      primary: () => {
        if (actionBusy) return;
        if (mustRespondEnvido) {
          void dispatchAction({ kind: 'envido_respond', accepted: true });
        } else if (mustRespondTruco) {
          void dispatchAction({ kind: 'truco_respond', accepted: true });
        } else if (state.phase === 'hand_complete') {
          void dispatchAction({ kind: 'next_hand' });
        } else if (state.phase === 'match_complete') {
          void dispatchAction({ kind: 'rematch' });
        } else if (isMyTurn && orderedHand.length > 0) {
          const idx = Math.min(gamepadCardIdx, orderedHand.length - 1);
          void dispatchAction({ kind: 'play', cardId: orderedHand[idx].id });
        }
      },
      secondary: () => {
        if (actionBusy) return;
        if (mustRespondEnvido) {
          void dispatchAction({ kind: 'envido_respond', accepted: false });
        } else if (mustRespondTruco) {
          void dispatchAction({ kind: 'truco_respond', accepted: false });
        } else if (isMyTurn && canEnvidoNow) {
          void dispatchAction({ kind: 'envido', callType: 'envido' });
        }
      },
      tertiary: () => {
        if (actionBusy) return;
        if (mustRespondTruco && nextStakeLevel) {
          void dispatchAction({ kind: 'truco_call' });
        } else if (mustRespondEnvido && nextEnvidoChainOptions.length > 0) {
          void dispatchAction({ kind: 'envido', callType: nextEnvidoChainOptions[0] });
        } else if (isMyTurn && canFlorNow) {
          void dispatchAction({ kind: 'flor' });
        } else if (isMyTurn && canTrucoNow && nextStakeLevel) {
          void dispatchAction({ kind: 'truco_call' });
        }
      },
      reset: () => {
        if (actionBusy) return;
        if (state.phase === 'match_complete') {
          void dispatchAction({ kind: 'rematch' });
        } else if (isMyTurn) {
          void dispatchAction({ kind: 'fold' });
        }
      },
      dpadLeft: () => {
        if (orderedHand.length === 0) return;
        setGamepadCardIdx((i) => (i - 1 + orderedHand.length) % orderedHand.length);
      },
      dpadRight: () => {
        if (orderedHand.length === 0) return;
        setGamepadCardIdx((i) => (i + 1) % orderedHand.length);
      },
    });
  }, [
    actionBusy,
    canEnvidoNow,
    canFlorNow,
    canTrucoNow,
    dispatchAction,
    gamepadCardIdx,
    isActive,
    isMyTurn,
    mustRespondEnvido,
    mustRespondTruco,
    nextEnvidoChainOptions,
    nextStakeLevel,
    orderedHand,
    registerGamepadActions,
    state.phase,
  ]);

  const renderOpponentSeat = (seat: TrucoSeat, compact = false) => {
    const count = isLive && liveRoom ? liveRoom.publicState.handCounts[seat] : state.hands[seat].length;
    const activeTurn = state.phase === 'playing' && state.turnSeat === seat;
    const isMano = state.mano === seat;
    const bubble = callouts[seat];
    return (
      <div
        className={`relative flex flex-col items-center gap-1.5 rounded-xl border px-3 py-2 transition-colors ${
          activeTurn
            ? 'border-[#D4AB60]/75 bg-[#C89B54]/14'
            : 'border-[#FAF7F0]/12 bg-black/28'
        }`}
      >
        {bubble && (
          <div className="absolute -bottom-3.5 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-md border border-[#D4AB60]/70 bg-[#0B0B0D]/80 px-2 py-0.5 font-display text-[11px] font-semibold text-[#F6E2AE] shadow-lg backdrop-blur-md">
            {bubble}
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <BidiName
            name={getSeatLabel(seat)}
            className="max-w-[120px] truncate text-xs font-medium text-[#FAF7F0]"
          />
          {isMano && (
            <span className="rounded bg-[#C89B54]/22 px-1 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-[#F4D898]">
              Mano
            </span>
          )}
        </div>
        <div className="flex items-center -space-x-4">
          {Array.from({ length: count }).map((_, i) => (
            <div
              key={i}
              className={`overflow-hidden rounded-[5px] shadow-md ring-1 ring-black/40 ${
                compact ? 'h-[44px] w-[31px]' : 'h-[54px] w-[38px]'
              }`}
            >
              <CardBackArt deckType={state.options.deckType ?? cardEdition} className="h-full w-full" />
            </div>
          ))}
          {count === 0 && <span className="font-mono text-[10px] text-[#A8B0AC]">Empty</span>}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {isMyTurn
          ? `Your turn · trick ${state.completedTricks.length + 1}`
          : state.statusNote || `${TRUCO_SEAT_META[state.turnSeat]?.name ?? 'Opponent'} turn`}
      </div>
      {/* Slim Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#FAF7F0]/10 pb-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-2xl font-semibold text-[#FAF7F0]">
            Argentine Truco
          </h1>
          <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#D8BE87]">
            40-card Baraja · {format} · to {state.options.targetScore}
          </span>
          {onOpenSpanishDeck && !isLive && (
            <button
              type="button"
              onClick={onOpenSpanishDeck}
              className="rr-link text-xs"
            >
              ← {getDeckDefinition((state.options.deckType ?? cardEdition) === 'tarija' ? 'tarija' : 'spanish').label} Deck
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenDeckBackSwitcher && (
            <DeckBackHudPill
              deckType={(state.options.deckType ?? cardEdition) === 'tarija' ? 'tarija' : 'spanish'}
              cardBack={activeCardBack}
              isOpen={deckBackOpen}
              onClick={() => onOpenDeckBackSwitcher('decks')}
            />
          )}
          {!isLive && (
            <>
              <div className="rr-seg gap-0.5 bg-black/35">
                {(['1v1', '2v2'] as TrucoFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    data-active={soloOptions.format === fmt ? 'true' : 'false'}
                    onClick={() => handleApplySoloOption({ format: fmt })}
                    className="rr-seg-item px-2.5 py-1 text-[11px] font-medium"
                  >
                    {fmt}
                  </button>
                ))}
              </div>
              <div className="rr-seg gap-0.5 bg-black/35">
                {([15, 30] as const).map((pts) => (
                  <button
                    key={pts}
                    type="button"
                    data-active={soloOptions.targetScore === pts ? 'true' : 'false'}
                    onClick={() => handleApplySoloOption({ targetScore: pts })}
                    className="rr-seg-item px-2 py-1 text-[11px] font-medium"
                  >
                    {pts}
                  </button>
                ))}
              </div>
              <button
                type="button"
                aria-pressed={soloOptions.florEnabled}
                onClick={() => handleApplySoloOption({ florEnabled: !soloOptions.florEnabled })}
                className={`rr-btn-secondary min-h-[32px] px-2.5 text-[11px] ${
                  soloOptions.florEnabled ? '!border-[#D4AB60] !bg-[#C89B54]/20 !text-[#F6E2AE]' : ''
                }`}
              >
                <Sparkles className="h-3 w-3 text-[#E6C580]" aria-hidden="true" />
                <span>Flor {soloOptions.florEnabled ? 'On' : 'Off'}</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setRulesOpen((v) => !v)}
            className="rr-btn-ghost min-h-[32px] px-2.5 text-[11px]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
            <span>Hierarchy</span>
          </button>

          {isLive && liveRoomCode ? (
            <>
              <button
                type="button"
                onClick={() => void handleCopyInvite()}
                className="rr-btn-secondary min-h-[32px] px-2.5 font-mono text-[11px]"
              >
                {copiedCode ? <Check className="h-3 w-3 text-[#8CD9A8]" /> : <Copy className="h-3 w-3" />}
                <span>{liveRoomCode}</span>
              </button>
              {onLeaveLiveRoom && (
                <button
                  type="button"
                  onClick={onLeaveLiveRoom}
                  className="rr-btn-ghost min-h-[32px] px-2.5 text-[11px]"
                >
                  <DoorOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Leave</span>
                </button>
              )}
            </>
          ) : (
            onOpenLiveLobby && (
              <button
                type="button"
                onClick={onOpenLiveLobby}
                className="rr-btn-secondary min-h-[32px] px-2.5 text-[11px]"
              >
                <Users className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                <span>Play Live</span>
              </button>
            )
          )}
        </div>
      </div>

      {liveSyncError && (
        <div className="rounded-lg border border-[#C64B3D]/50 bg-black/45 px-3 py-2 text-xs text-[#F5C1BA]">
          {liveSyncError}
        </div>
      )}

      {rulesOpen && (
        <div className="rounded-xl border border-[#C89B54]/42 bg-[#0E0E11]/[0.95] p-4 shadow-[0_18px_44px_rgba(0,0,0,0.68)]">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#F6E2AE]">
              Argentine Truco Card Hierarchy
            </h2>
            <button
              type="button"
              onClick={() => setRulesOpen(false)}
              className="rounded p-1 text-[#C8BEAD] hover:text-[#FAF7F0]"
              aria-label="Close card hierarchy"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-5 text-[11px]">
            {TRUCO_HIERARCHY.map((row) => (
              <div
                key={row.rank}
                className="rounded-lg border border-[#FAF7F0]/10 bg-black/35 px-2.5 py-1.5"
              >
                <div className="flex items-baseline justify-between gap-1">
                  <span className="font-mono font-semibold text-[#F4D898]">{row.rank}</span>
                  <span className="font-mono text-[9.5px] text-[#B9B0A0]">{row.power}</span>
                </div>
                <p className="text-[10.5px] text-[#DCE6E0]/85">{row.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <TableFrame theme={tableTheme} ariaLabel="Argentine Truco card table">
        <div className="relative flex flex-col gap-4">
          {/* Scoreboard with visual matchsticks (fósforos) */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
            <TantosMeter
              label={myTeamLabel}
              score={myTeamScore}
              targetScore={state.options.targetScore}
              accent="gold"
            />
            <div className="flex flex-col items-center justify-center rounded-xl border border-[#C89B54]/22 bg-black/32 px-3.5 py-2 text-center">
              <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#D8BE87]">
                Hand {state.handNumber} · {TRUCO_LEVEL_LABELS[state.trucoLevel]}
              </span>
              <span className="mt-0.5 text-xs text-[#EFE6D2]">
                Your Envido: <strong className="font-display text-[#F6E2AE]">{myEnvidoCount}</strong>
                {state.options.florEnabled && iHaveFlor && (
                  <span className="ml-2 text-[#F4D898]">· Flor!</span>
                )}
              </span>
            </div>
            <TantosMeter
              label={oppTeamLabel}
              score={oppTeamScore}
              targetScore={state.options.targetScore}
              accent="rose"
            />
          </div>

          {/* Live Status Line */}
          <p className="text-center font-display italic text-sm text-[#EFE6D2]/95">
            {livePhase === 'envido_reveal'
              ? '¡Quiero! Tallying Envido counts across the table…'
              : state.statusNote}
          </p>

          {/* Table Seat Layout & Central Trick Area */}
          <div className="flex flex-col items-center gap-4 py-1">
            {seatByPos.top && renderOpponentSeat(seatByPos.top)}

            <div className="grid w-full grid-cols-1 items-center gap-3 md:grid-cols-[140px_1fr_140px]">
              <div className="hidden md:flex justify-center">
                {seatByPos.left && renderOpponentSeat(seatByPos.left, true)}
              </div>

              {/* Center Baza / Trick Stage (accepts mouse & touch dragged card drops when it is your turn) */}
              <div
                data-truco-baza-zone="true"
                className={`relative flex min-h-[172px] sm:min-h-[218px] lg:min-h-[256px] xl:min-h-[282px] flex-col items-center justify-center gap-3 rounded-2xl border px-3 py-4 sm:px-5 sm:py-5 transition-all ${
                  trickDropHover
                    ? 'border-[#F4D898] bg-[#C89B54]/20 ring-2 ring-[#F4D898]/85 shadow-[inset_0_0_28px_rgba(244,216,152,0.18)]'
                    : dragCardId && isMyTurn
                      ? 'border-dashed border-[#D4AB60]/70 bg-[#C89B54]/10'
                      : 'border-[#C89B54]/22 bg-black/22'
                }`}
              >
                {dragCardId && isMyTurn && (
                  <span className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 rounded border border-[#D4AB60]/75 bg-[#0B0B0D]/92 px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#F4D898]">
                    {trickDropHover ? 'Release to Play' : 'Drop Here to Play'}
                  </span>
                )}
                {state.completedTricks.length > 0 && (
                  <div className="flex items-center gap-2">
                    {[0, 1, 2].map((idx) => {
                      const trick = state.completedTricks[idx];
                      const wonUs = trick && trick.winningTeam === myTeam;
                      const wonThem = trick && trick.winningTeam === oppTeam;
                      return (
                        <span
                          key={idx}
                          className={`rounded-md border px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] ${
                            !trick
                              ? 'border-[#FAF7F0]/12 text-[#8E9691]'
                              : trick.winningTeam === 'tie'
                                ? 'border-[#C89B54]/45 bg-[#C89B54]/14 text-[#F4D898]'
                                : wonUs
                                  ? 'border-[#C89B54]/60 bg-[#C89B54]/22 text-[#F6E2AE]'
                                  : wonThem
                                    ? 'border-[#C64B3D]/55 bg-[#C64B3D]/18 text-[#F5C1BA]'
                                    : ''
                          }`}
                        >
                          Baza {idx + 1}: {trick ? (trick.winningTeam === 'tie' ? 'Parda' : wonUs ? 'Us' : 'Them') : '—'}
                        </span>
                      );
                    })}
                  </div>
                )}

                {state.currentTrick.length === 0 ? (
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#D8BE87]/65">
                    {isMyTurn ? 'Your lead' : `${getSeatLabel(state.turnSeat)} to play`}
                  </p>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {state.currentTrick.map((play) => {
                      const isWinner =
                        state.phase === 'trick_complete' && state.lastTrickWinner === play.seat;
                      const jitter = computeCardLandingJitter(play.card.id, {
                        reducedMotion,
                        strength: 0.8,
                      });
                      return (
                        <div key={`${play.seat}-${play.card.id}`} className="flex flex-col items-center gap-1">
                          <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#EFE6D2]/85">
                            <BidiName name={getSeatLabel(play.seat)} />
                          </span>
                          <div
                            style={
                              reducedMotion
                                ? undefined
                                : {
                                    transform: `translate3d(${jitter.xPx}px, ${jitter.yPx}px, 0) rotate(${jitter.rotateDeg}deg)`,
                                  }
                            }
                          >
                            <div
                              className={`${reducedMotion ? '' : 'card-deal-in '}relative overflow-hidden rounded-[9px] shadow-[0_12px_28px_rgba(0,0,0,0.48)] transition-transform ${
                                isWinner ? 'scale-105 ring-2 ring-[#F4D898]' : 'ring-1 ring-[#FAF7F0]/20'
                              }`}
                            >
                              <ScaledTrucoFace card={play.card} scale={trickScale} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="hidden md:flex justify-center">
                {seatByPos.right && renderOpponentSeat(seatByPos.right, true)}
              </div>

              {/* Mobile side seats row for 2v2 */}
              {(seatByPos.left || seatByPos.right) && (
                <div className="flex items-center justify-center gap-3 md:hidden">
                  {seatByPos.left && renderOpponentSeat(seatByPos.left, true)}
                  {seatByPos.right && renderOpponentSeat(seatByPos.right, true)}
                </div>
              )}
            </div>
          </div>

          {/* Pending Envido / Truco Response Bar */}
          {mustRespondEnvido && state.envido && (
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-[#D4AB60]/55 bg-[#0E0E11]/[0.95] p-3 shadow-lg">
              <span className="mr-1 font-display text-sm font-semibold text-[#F6E2AE]">
                {state.envido.chain.map((c) => ENVIDO_CALL_LABELS[c]).join(' → ')}!
              </span>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void dispatchAction({ kind: 'envido_respond', accepted: true })}
                className="rr-btn-primary min-h-[36px] px-3.5 text-xs font-semibold"
              >
                Quiero ({state.envido.acceptPoints ?? '?'} pts)
              </button>
              {nextEnvidoChainOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  disabled={actionBusy}
                  onClick={() => void dispatchAction({ kind: 'envido', callType: opt })}
                  className="rr-btn-secondary min-h-[36px] px-3 text-xs"
                >
                  {ENVIDO_CALL_LABELS[opt]}
                </button>
              ))}
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void dispatchAction({ kind: 'envido_respond', accepted: false })}
                className="rr-btn-ghost min-h-[36px] px-3 text-xs"
              >
                No quiero
              </button>
            </div>
          )}

          {mustRespondTruco && state.pendingTrucoLevel && (
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-[#D4AB60]/55 bg-[#0E0E11]/[0.95] p-3 shadow-lg">
              <span className="mr-1 font-display text-sm font-semibold text-[#F6E2AE]">
                ¡{TRUCO_LEVEL_LABELS[state.pendingTrucoLevel]}!
              </span>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void dispatchAction({ kind: 'truco_respond', accepted: true })}
                className="rr-btn-primary min-h-[36px] px-3.5 text-xs font-semibold"
              >
                Quiero ({state.pendingTrucoLevel + 1} pts)
              </button>
              {nextStakeLevel && (
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => void dispatchAction({ kind: 'truco_call' })}
                  className="rr-btn-secondary min-h-[36px] px-3 text-xs"
                >
                  {TRUCO_LEVEL_LABELS[nextStakeLevel]}!
                </button>
              )}
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void dispatchAction({ kind: 'truco_respond', accepted: false })}
                className="rr-btn-ghost min-h-[36px] px-3 text-xs"
              >
                No quiero
              </button>
            </div>
          )}

          {/* Player Call Strip */}
          {isMyTurn && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {canFlorNow && (
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => void dispatchAction({ kind: 'flor' })}
                  className="rr-btn-primary min-h-[34px] px-3 text-xs font-semibold"
                >
                  ¡Flor!
                </button>
              )}
              {canEnvidoNow && (
                <>
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => void dispatchAction({ kind: 'envido', callType: 'envido' })}
                    className="rr-btn-secondary min-h-[34px] px-3 text-xs"
                  >
                    Envido
                  </button>
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => void dispatchAction({ kind: 'envido', callType: 'real_envido' })}
                    className="rr-btn-secondary min-h-[34px] px-3 text-xs"
                  >
                    Real Envido
                  </button>
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => void dispatchAction({ kind: 'envido', callType: 'falta_envido' })}
                    className="rr-btn-secondary min-h-[34px] px-3 text-xs"
                  >
                    Falta Envido
                  </button>
                </>
              )}
              {canTrucoNow && nextStakeLevel && (
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => void dispatchAction({ kind: 'truco_call' })}
                  className="rr-btn-primary min-h-[34px] px-3.5 text-xs font-semibold"
                >
                  ¡{TRUCO_LEVEL_LABELS[nextStakeLevel]}!
                </button>
              )}
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void dispatchAction({ kind: 'fold' })}
                className="rr-btn-ghost min-h-[34px] px-2.5 text-xs"
              >
                Al mazo
              </button>
            </div>
          )}

          {/* Player Hand (Drag-to-reorder & mobile long-press peek) */}
          <div className="relative flex flex-col items-center gap-1.5">
            {callouts[perspectiveSeat] && (
              <div className="rounded-md border border-[#D4AB60]/70 bg-[#0B0B0D]/80 px-2.5 py-0.5 font-display text-xs font-semibold text-[#F6E2AE] backdrop-blur-md">
                {callouts[perspectiveSeat]}
              </div>
            )}
            <div className="flex items-end justify-center gap-2 sm:gap-4 pt-3 pb-1">
              {orderedHand.map((card, idx) => {
                const isPeeking = peekCardId === card.id;
                const isDraggingThis = dragCardId === card.id;
                const tilt = orderedHand.length === 3 ? (idx - 1) * 4 : orderedHand.length === 2 ? (idx === 0 ? -3 : 3) : 0;
                return (
                  <button
                    key={card.id}
                    data-truco-card-id={card.id}
                    type="button"
                    aria-disabled={!isMyTurn || actionBusy}
                    aria-label={formatCardAriaLabel({
                      card,
                      faceUp: true,
                      playable: isMyTurn && !actionBusy,
                      selected: isPeeking,
                    })}
                    title={getTrucoCardLabel(card)}
                    onPointerDown={(e) => handleCardPointerDown(e, card)}
                    onContextMenu={(e) => e.preventDefault()}
                    onClick={() => {
                      if (suppressCardClickRef.current) return;
                      if (peekConsumedRef.current) {
                        peekConsumedRef.current = false;
                        return;
                      }
                      if (isMyTurn && !actionBusy) void dispatchAction({ kind: 'play', cardId: card.id });
                    }}
                    style={{
                      transform: isPeeking
                        ? 'translateY(-18px) scale(1.06) rotate(0deg)'
                        : `rotate(${tilt}deg)`,
                      zIndex: isPeeking ? 45 : 10 + idx,
                      touchAction: 'none',
                    }}
                    className={`relative shrink-0 select-none overflow-hidden rounded-[11px] shadow-[0_14px_30px_rgba(0,0,0,0.52)] transition-transform duration-150 ${
                      isDraggingThis
                        ? 'opacity-35 scale-95 cursor-grabbing'
                        : isMyTurn
                          ? 'cursor-grab active:cursor-grabbing ring-1 ring-[#D4AB60]/50 [@media(hover:hover)]:hover:-translate-y-3 [@media(hover:hover)]:hover:ring-[#F4D898]'
                          : 'opacity-90 ring-1 ring-[#FAF7F0]/18 cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    <ScaledTrucoFace card={card} scale={handScale} />
                  </button>
                );
              })}
            </div>
            <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#C6C0B4]">
              {isMyTurn ? 'Tap or drag a card to the felt to play · Drag sideways to arrange' : 'Drag cards to arrange · Hold to peek'}
            </p>
          </div>

          {dragGhostPos && (
            <div
              aria-hidden="true"
              className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[11px] shadow-[0_18px_36px_rgba(0,0,0,0.65)] ring-2 ring-[#F4D898]/85"
              style={{ left: dragGhostPos.x, top: dragGhostPos.y }}
            >
              <ScaledTrucoFace card={dragGhostPos.card} scale={handScale} />
            </div>
          )}

          {/* Animated Hand / Match Summary Plaque */}
          {(state.phase === 'hand_complete' || state.phase === 'match_complete') && state.lastHandSummary && (
            <div className="mt-1 rounded-2xl border border-[#D4AB60]/55 bg-[#0E0E11]/[0.95] p-4 sm:p-5 text-center shadow-[0_24px_60px_rgba(0,0,0,0.82)]">
              <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#D8BE87]">
                {state.phase === 'match_complete' && <Trophy className="h-3.5 w-3.5 text-[#F4D898]" />}
                <span>
                  {state.phase === 'match_complete'
                    ? `Match Complete · ${state.matchWinner === myTeam ? 'Victory!' : 'Defeat'}`
                    : `Hand ${state.lastHandSummary.handNumber} Summary`}
                </span>
              </div>
              <h2 className="mt-1.5 font-display text-xl sm:text-2xl font-semibold text-[#FAF7F0]">
                {state.lastHandSummary.reason}
              </h2>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
                {state.lastHandSummary.florNote && (
                  <span className="rounded-md border border-[#C89B54]/40 bg-black/40 px-2.5 py-1 text-[#F4D898]">
                    {state.lastHandSummary.florNote}
                  </span>
                )}
                {state.lastHandSummary.envidoNote && (
                  <span className="rounded-md border border-[#C89B54]/40 bg-black/40 px-2.5 py-1 text-[#EFE6D2]">
                    {state.lastHandSummary.envidoNote}
                  </span>
                )}
                {state.lastHandSummary.trucoWinner && (
                  <span className="rounded-md border border-[#C89B54]/40 bg-black/40 px-2.5 py-1 text-[#EFE6D2]">
                    {TRUCO_LEVEL_LABELS[state.lastHandSummary.trucoLevel]}: +{state.lastHandSummary.trucoPoints}
                  </span>
                )}
              </div>

              <div className="mt-4 flex items-center justify-center gap-6 font-display text-lg tabular-nums">
                <span className="text-[#F4D898]">
                  {myTeamLabel}: {state.phase === 'match_complete' ? myTeamScore : myTeamScore}{' '}
                  <span className="font-mono text-xs text-[#C6C0B4]">
                    (+{myTeam === 'us' ? state.lastHandSummary.pointsAwarded.us : state.lastHandSummary.pointsAwarded.them})
                  </span>
                </span>
                <span className="text-[#EAB3A8]">
                  {oppTeamLabel}: {oppTeamScore}{' '}
                  <span className="font-mono text-xs text-[#C6C0B4]">
                    (+{oppTeam === 'us' ? state.lastHandSummary.pointsAwarded.us : state.lastHandSummary.pointsAwarded.them})
                  </span>
                </span>
              </div>

              <div className="mt-4 flex justify-center gap-3">
                {state.phase === 'hand_complete' ? (
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => void dispatchAction({ kind: 'next_hand' })}
                    className="rr-btn-primary min-h-[38px] px-5 text-xs font-semibold"
                  >
                    Deal Next Hand
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => void dispatchAction({ kind: 'rematch' })}
                    className="rr-btn-primary inline-flex min-h-[38px] items-center gap-1.5 px-5 text-xs font-semibold"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>New Match</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </TableFrame>

      <ChampionFireworksBanner
        visible={championBannerOpen && state.phase === 'match_complete'}
        gameTitle="Truco Argentino"
        eyebrow={`Truco · First to ${state.options.targetScore} Tantos`}
        headline={
          state.matchWinner === myTeam
            ? `${myTeamLabel} Win the Match!`
            : `${oppTeamLabel} Win the Match`
        }
        subtitle={state.lastHandSummary?.reason}
        isPlayerVictory={state.matchWinner === myTeam}
        standings={[
          {
            label: myTeamLabel,
            scoreText: `${myTeamScore} tantos`,
            detail: state.matchWinner === myTeam ? 'Match Champion' : `Target ${state.options.targetScore}`,
            isChampion: state.matchWinner === myTeam,
            isYou: true,
          },
          {
            label: oppTeamLabel,
            scoreText: `${oppTeamScore} tantos`,
            detail: state.matchWinner === oppTeam ? 'Match Champion' : `Target ${state.options.targetScore}`,
            isChampion: state.matchWinner === oppTeam,
          },
        ]}
        canStartNewMatch={(!isLive || isLiveHost) && !actionBusy}
        newMatchLabel="New Match"
        onNewMatch={() => void dispatchAction({ kind: 'rematch' })}
        onDismiss={() => setChampionBannerOpen(false)}
      />
    </div>
  );
};
