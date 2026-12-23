import type { PlayingCard } from './decks';
import {
  TRUCO_SEAT_META,
  TRUCO_SEAT_ORDER_1V1,
  TRUCO_SEAT_ORDER_2V2,
  getTrucoSeats,
  getTrucoSeatTeam,
  type TrucoCompletedTrick,
  type TrucoEnvidoState,
  type TrucoFlorState,
  type TrucoFormat,
  type TrucoHandSummary,
  type TrucoOptions,
  type TrucoPhase,
  type TrucoSeat,
  type TrucoState,
  type TrucoTeam,
  type TrucoTrickPlay,
} from './trucoEngine';
import type { LiveRoomStatus, LiveRoomVisibility, LiveSeatSlot, TableViewPosition } from './liveEuchreModel';
import { clampStatusNote, generateRoomCode, isValidRoomCodeFormat, normalizeRoomCode } from './liveEuchreModel';

export { clampStatusNote, generateRoomCode, isValidRoomCodeFormat, normalizeRoomCode };

export type LiveTrucoPhase = TrucoPhase | 'envido_reveal';

export interface LiveTrucoPublicState {
  matchId: string;
  handNumber: number;
  options: TrucoOptions;
  phase: LiveTrucoPhase;
  dealer: TrucoSeat;
  mano: TrucoSeat;
  turnSeat: TrucoSeat;
  responseTeam: TrucoTeam | null;
  handCounts: Record<TrucoSeat, number>;
  currentTrick: TrucoTrickPlay[];
  completedTricks: TrucoCompletedTrick[];
  lastTrickWinner: TrucoSeat | null;
  trucoLevel: 0 | 1 | 2 | 3;
  trucoOwnerTeam: TrucoTeam | null;
  pendingTrucoLevel: 1 | 2 | 3 | null;
  pendingTrucoCallerSeat: TrucoSeat | null;
  pendingTrucoCallerTeam: TrucoTeam | null;
  envido: TrucoEnvidoState | null;
  envidoDone: boolean;
  /** Integer Envido scores posted by each seat during `envido_reveal` after Quiero */
  envidoReveals: Partial<Record<TrucoSeat, number>>;
  flor: TrucoFlorState | null;
  florDone: boolean;
  scores: Record<TrucoTeam, number>;
  lastHandSummary: TrucoHandSummary | null;
  matchWinner: TrucoTeam | null;
  statusNote: string;
  callouts: Partial<Record<TrucoSeat, string>>;
}

export interface LiveTrucoRoomDoc {
  roomCode: string;
  gameType: 'truco';
  hostUid: string;
  status: LiveRoomStatus;
  visibility: LiveRoomVisibility;
  memberUids: string[];
  seats: Record<TrucoSeat, LiveSeatSlot>;
  version: number;
  publicState: LiveTrucoPublicState;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LiveTrucoSeatDoc {
  roomId: string;
  seat: TrucoSeat;
  ownerUid: string | null;
  hand: PlayingCard[];
  dealtHand: PlayingCard[];
  updatedAt?: unknown;
}

export const DEFAULT_TRUCO_BOT_NAMES: Record<TrucoSeat, string> = {
  south: 'El Gaucho',
  west: TRUCO_SEAT_META.west.name,
  north: 'Don Facundo',
  east: TRUCO_SEAT_META.east.name,
};

export function makeTrucoBotSeatSlot(seat: TrucoSeat): LiveSeatSlot {
  return {
    uid: null,
    displayName: DEFAULT_TRUCO_BOT_NAMES[seat],
    isBot: true,
    accountKind: 'bot',
  };
}

export function findTrucoUserSeat(
  seats: Record<TrucoSeat, LiveSeatSlot>,
  uid: string | null | undefined,
  format: TrucoFormat
): TrucoSeat | null {
  if (!uid) return null;
  for (const seat of getTrucoSeats(format)) {
    if (seats[seat]?.uid === uid) return seat;
  }
  return null;
}

export function computeTrucoMemberUids(
  seats: Record<TrucoSeat, LiveSeatSlot>,
  format: TrucoFormat
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const seat of getTrucoSeats(format)) {
    const uid = seats[seat]?.uid;
    if (uid && !seen.has(uid)) {
      seen.add(uid);
      out.push(uid);
    }
  }
  return out;
}

export function rotateTrucoSeatToView(
  canonicalSeat: TrucoSeat,
  perspectiveSeat: TrucoSeat,
  format: TrucoFormat
): TableViewPosition {
  if (format === '1v1') {
    return canonicalSeat === perspectiveSeat ? 'bottom' : 'top';
  }
  const order = TRUCO_SEAT_ORDER_2V2;
  const seatIdx = order.indexOf(canonicalSeat);
  const perspIdx = order.indexOf(perspectiveSeat);
  const delta = (seatIdx - perspIdx + 4) % 4;
  return (['bottom', 'left', 'top', 'right'] as const)[delta];
}

export function sanitizeTrucoCallouts(
  callouts?: Partial<Record<TrucoSeat, string>> | null
): Partial<Record<TrucoSeat, string>> {
  if (!callouts) return {};
  const cleaned: Partial<Record<TrucoSeat, string>> = {};
  for (const seat of TRUCO_SEAT_ORDER_2V2) {
    const val = callouts[seat];
    if (typeof val === 'string' && val.trim().length > 0) {
      cleaned[seat] = val.trim().slice(0, 40);
    }
  }
  return cleaned;
}

export function toPublicTrucoState(
  state: TrucoState,
  extras?: {
    phaseOverride?: LiveTrucoPhase;
    envidoReveals?: Partial<Record<TrucoSeat, number>>;
    callouts?: Partial<Record<TrucoSeat, string>>;
  }
): LiveTrucoPublicState {
  return {
    matchId: state.matchId,
    handNumber: state.handNumber,
    options: {
      format: state.options.format,
      targetScore: state.options.targetScore,
      florEnabled: state.options.florEnabled,
    },
    phase: extras?.phaseOverride ?? state.phase,
    dealer: state.dealer,
    mano: state.mano,
    turnSeat: state.turnSeat,
    responseTeam: state.responseTeam,
    handCounts: {
      south: state.hands.south.length,
      west: state.hands.west.length,
      north: state.hands.north.length,
      east: state.hands.east.length,
    },
    currentTrick: state.currentTrick ?? [],
    completedTricks: state.completedTricks ?? [],
    lastTrickWinner: state.lastTrickWinner,
    trucoLevel: state.trucoLevel,
    trucoOwnerTeam: state.trucoOwnerTeam,
    pendingTrucoLevel: state.pendingTrucoLevel,
    pendingTrucoCallerSeat: state.pendingTrucoCallerSeat,
    pendingTrucoCallerTeam: state.pendingTrucoCallerTeam,
    envido: state.envido,
    envidoDone: state.envidoDone,
    envidoReveals: extras?.envidoReveals ?? {},
    flor: state.flor,
    florDone: state.florDone,
    scores: { us: state.scores.us, them: state.scores.them },
    lastHandSummary: state.lastHandSummary,
    matchWinner: state.matchWinner,
    statusNote: clampStatusNote(state.statusNote || ''),
    callouts: sanitizeTrucoCallouts(extras?.callouts),
  };
}

export function hydrateTrucoStateForSeat(
  publicState: LiveTrucoPublicState,
  seatDocs: Partial<Record<TrucoSeat, LiveTrucoSeatDoc | null>>
): TrucoState {
  return {
    matchId: publicState.matchId,
    handNumber: publicState.handNumber,
    options: publicState.options,
    phase: publicState.phase === 'envido_reveal' ? 'awaiting_envido' : publicState.phase,
    dealer: publicState.dealer,
    mano: publicState.mano,
    turnSeat: publicState.turnSeat,
    responseTeam: publicState.responseTeam,
    hands: {
      south: seatDocs.south?.hand ? [...seatDocs.south.hand] : [],
      west: seatDocs.west?.hand ? [...seatDocs.west.hand] : [],
      north: seatDocs.north?.hand ? [...seatDocs.north.hand] : [],
      east: seatDocs.east?.hand ? [...seatDocs.east.hand] : [],
    },
    dealtHands: {
      south: seatDocs.south?.dealtHand ? [...seatDocs.south.dealtHand] : [],
      west: seatDocs.west?.dealtHand ? [...seatDocs.west.dealtHand] : [],
      north: seatDocs.north?.dealtHand ? [...seatDocs.north.dealtHand] : [],
      east: seatDocs.east?.dealtHand ? [...seatDocs.east.dealtHand] : [],
    },
    currentTrick: publicState.currentTrick ?? [],
    completedTricks: publicState.completedTricks ?? [],
    lastTrickWinner: publicState.lastTrickWinner ?? null,
    trucoLevel: publicState.trucoLevel,
    trucoOwnerTeam: publicState.trucoOwnerTeam,
    pendingTrucoLevel: publicState.pendingTrucoLevel,
    pendingTrucoCallerSeat: publicState.pendingTrucoCallerSeat,
    pendingTrucoCallerTeam: publicState.pendingTrucoCallerTeam,
    envido: publicState.envido,
    envidoDone: publicState.envidoDone,
    flor: publicState.flor,
    florDone: publicState.florDone,
    scores: publicState.scores,
    lastHandSummary: publicState.lastHandSummary,
    matchWinner: publicState.matchWinner,
    statusNote: publicState.statusNote,
  };
}

export function getTrucoLiveTeamLabel(
  team: TrucoTeam,
  seats: Record<TrucoSeat, LiveSeatSlot>,
  format: TrucoFormat,
  perspectiveSeat?: TrucoSeat | null
): string {
  if (perspectiveSeat && getTrucoSeatTeam(perspectiveSeat, format) === team) {
    if (format === '1v1') return 'You';
    const partner = TRUCO_SEAT_ORDER_2V2.find(
      (s) => s !== perspectiveSeat && getTrucoSeatTeam(s, format) === team
    );
    return partner ? `You & ${seats[partner].displayName}` : 'You';
  }
  const active = format === '1v1' ? TRUCO_SEAT_ORDER_1V1 : TRUCO_SEAT_ORDER_2V2;
  const members = active.filter((s) => getTrucoSeatTeam(s, format) === team);
  return members.map((s) => seats[s].displayName).join(' & ');
}
