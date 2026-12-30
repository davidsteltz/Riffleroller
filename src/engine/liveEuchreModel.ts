import type { PlayingCard } from './decks';
import {
  EUCHRE_SEAT_META,
  EUCHRE_SEAT_ORDER,
  getPartnerSeat,
  getSeatTeam,
  sortEuchreHand,
  type EuchreHandSummary,
  type EuchreOptions,
  type EuchrePhase,
  type EuchreSeat,
  type EuchreState,
  type EuchreSuit,
  type EuchreTeam,
  type EuchreTrickPlay,
} from './euchreEngine';
import type { AccountKind } from './parlorAuth';

export type LiveSeatAccountKind = AccountKind | 'bot';
export type TableViewPosition = 'bottom' | 'left' | 'top' | 'right';
export type LiveRoomStatus = 'lobby' | 'active' | 'finished';
export type LiveRoomVisibility = 'private' | 'open';
export const OPEN_LIVE_ROOM_STATUSES: readonly LiveRoomStatus[] = ['lobby', 'active'];

export const VIEW_POSITIONS: readonly TableViewPosition[] = ['bottom', 'left', 'top', 'right'];

export const DEFAULT_BOT_SEAT_NAMES: Record<EuchreSeat, string> = {
  south: 'Squire Bram',
  west: EUCHRE_SEAT_META.west.name,
  north: EUCHRE_SEAT_META.north.name,
  east: EUCHRE_SEAT_META.east.name,
};

export interface LiveSeatSlot {
  uid: string | null;
  displayName: string;
  isBot: boolean;
  accountKind: LiveSeatAccountKind;
}

export interface LiveEuchrePublicState {
  matchId: string;
  handNumber: number;
  options: EuchreOptions;
  phase: EuchrePhase;
  turnSeat: EuchreSeat;
  dealer: EuchreSeat;
  handCounts: Record<EuchreSeat, number>;
  upcard: PlayingCard | null;
  orderedUpcard: PlayingCard | null;
  turnedDownSuit: EuchreSuit | null;
  biddingPassCount: number;
  trump: EuchreSuit | null;
  makerTeam: EuchreTeam | null;
  makerSeat: EuchreSeat | null;
  aloneSeat: EuchreSeat | null;
  sittingOutSeat: EuchreSeat | null;
  currentTrick: EuchreTrickPlay[];
  completedTricksCount: number;
  kittyCount: number;
  lastTrickWinner: EuchreSeat | null;
  tricksWon: Record<EuchreTeam, number>;
  scores: Record<EuchreTeam, number>;
  lastHandSummary: EuchreHandSummary | null;
  matchWinner: EuchreTeam | null;
  statusNote: string;
  callouts: Partial<Record<EuchreSeat, string>>;
}

export interface LiveEuchreRoomDoc {
  roomCode: string;
  gameType: 'euchre';
  hostUid: string;
  status: LiveRoomStatus;
  visibility: LiveRoomVisibility;
  memberUids: string[];
  seats: Record<EuchreSeat, LiveSeatSlot>;
  version: number;
  publicState: LiveEuchrePublicState;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LiveEuchreSeatDoc {
  roomId: string;
  seat: EuchreSeat;
  ownerUid: string | null;
  hand: PlayingCard[];
  kitty: PlayingCard[];
  updatedAt?: unknown;
}

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateRoomCode(length = 5, rng: () => number = Math.random): string {
  const safeLen = Math.max(4, Math.min(8, Math.trunc(length)));
  let out = '';
  for (let i = 0; i < safeLen; i++) {
    const idx = Math.floor(rng() * ROOM_CODE_ALPHABET.length);
    out += ROOM_CODE_ALPHABET[idx] ?? 'R';
  }
  return out;
}

export function normalizeRoomCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
}

export function isValidRoomCodeFormat(code: string): boolean {
  return /^[A-Z0-9]{4,8}$/.test(code);
}

export function clampStatusNote(text: string): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= 180) return cleaned;
  return `${cleaned.slice(0, 179)}…`;
}

export function rotateSeatToView(
  canonicalSeat: EuchreSeat,
  perspectiveSeat: EuchreSeat
): TableViewPosition {
  const seatIdx = EUCHRE_SEAT_ORDER.indexOf(canonicalSeat);
  const perspIdx = EUCHRE_SEAT_ORDER.indexOf(perspectiveSeat);
  const delta = (seatIdx - perspIdx + 4) % 4;
  return VIEW_POSITIONS[delta];
}

export function getCanonicalSeatAtView(
  viewPosition: TableViewPosition,
  perspectiveSeat: EuchreSeat
): EuchreSeat {
  const viewIdx = VIEW_POSITIONS.indexOf(viewPosition);
  const perspIdx = EUCHRE_SEAT_ORDER.indexOf(perspectiveSeat);
  return EUCHRE_SEAT_ORDER[(perspIdx + viewIdx) % 4];
}

export function getPerspectivePan(
  canonicalSeat: EuchreSeat,
  perspectiveSeat: EuchreSeat
): number {
  const pos = rotateSeatToView(canonicalSeat, perspectiveSeat);
  if (pos === 'left') return -0.58;
  if (pos === 'right') return 0.58;
  return 0;
}

export function findUserSeat(
  seats: Record<EuchreSeat, LiveSeatSlot>,
  uid: string | null | undefined
): EuchreSeat | null {
  if (!uid) return null;
  for (const seat of EUCHRE_SEAT_ORDER) {
    if (seats[seat]?.uid === uid) return seat;
  }
  return null;
}

export function computeMemberUids(seats: Record<EuchreSeat, LiveSeatSlot>): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const seat of EUCHRE_SEAT_ORDER) {
    const uid = seats[seat]?.uid;
    if (uid && !seen.has(uid)) {
      seen.add(uid);
      out.push(uid);
    }
  }
  return out;
}

export function makeBotSeatSlot(seat: EuchreSeat): LiveSeatSlot {
  return {
    uid: null,
    displayName: DEFAULT_BOT_SEAT_NAMES[seat],
    isBot: true,
    accountKind: 'bot',
  };
}

export function sanitizePublicCallouts(
  callouts?: Partial<Record<EuchreSeat, string>> | null
): Partial<Record<EuchreSeat, string>> {
  if (!callouts) return {};
  const cleaned: Partial<Record<EuchreSeat, string>> = {};
  for (const seat of EUCHRE_SEAT_ORDER) {
    const val = callouts[seat];
    if (typeof val === 'string' && val.trim().length > 0) {
      cleaned[seat] = val.trim().slice(0, 48);
    }
  }
  return cleaned;
}

export function toPublicEuchreState(
  state: EuchreState,
  extras?: {
    callouts?: Partial<Record<EuchreSeat, string>>;
    orderedUpcard?: PlayingCard | null;
    kittyCount?: number;
    completedTricksCount?: number;
  }
): LiveEuchrePublicState {
  return {
    matchId: state.matchId,
    handNumber: state.handNumber,
    options: {
      stickTheDealer: state.options.stickTheDealer,
      targetScore: state.options.targetScore,
    },
    phase: state.phase,
    turnSeat: state.turnSeat,
    dealer: state.dealer,
    handCounts: {
      south: state.hands.south.length,
      west: state.hands.west.length,
      north: state.hands.north.length,
      east: state.hands.east.length,
    },
    upcard: state.upcard ?? null,
    orderedUpcard: extras?.orderedUpcard ?? null,
    turnedDownSuit: state.turnedDownSuit ?? null,
    biddingPassCount: state.biddingPassCount,
    trump: state.trump ?? null,
    makerTeam: state.makerTeam ?? null,
    makerSeat: state.makerSeat ?? null,
    aloneSeat: state.aloneSeat ?? null,
    sittingOutSeat: state.sittingOutSeat ?? null,
    currentTrick: state.currentTrick ?? [],
    completedTricksCount: extras?.completedTricksCount ?? state.completedTricks.length,
    kittyCount: extras?.kittyCount ?? state.kitty.length,
    lastTrickWinner: state.lastTrickWinner ?? null,
    tricksWon: {
      us: state.tricksWon.us,
      them: state.tricksWon.them,
    },
    scores: {
      us: state.scores.us,
      them: state.scores.them,
    },
    lastHandSummary: state.lastHandSummary ?? null,
    matchWinner: state.matchWinner ?? null,
    statusNote: clampStatusNote(state.statusNote || ''),
    callouts: sanitizePublicCallouts(extras?.callouts),
  };
}

export function hydrateEuchreStateForSeat(
  publicState: LiveEuchrePublicState,
  seatDocs: Partial<Record<EuchreSeat, LiveEuchreSeatDoc | null>>
): EuchreState {
  const hands: Record<EuchreSeat, PlayingCard[]> = {
    south: seatDocs.south?.hand ? [...seatDocs.south.hand] : [],
    west: seatDocs.west?.hand ? [...seatDocs.west.hand] : [],
    north: seatDocs.north?.hand ? [...seatDocs.north.hand] : [],
    east: seatDocs.east?.hand ? [...seatDocs.east.hand] : [],
  };

  // During dealer_discard, orderedUpcard lives on publicState until dealer discards,
  // so non-dealer bidders don't require write access to the dealer's private seat doc.
  if (publicState.phase === 'dealer_discard' && publicState.orderedUpcard) {
    const dealerHand = hands[publicState.dealer];
    if (dealerHand.length > 0 && !dealerHand.some((c) => c.id === publicState.orderedUpcard!.id)) {
      hands[publicState.dealer] = sortEuchreHand(
        [...dealerHand, publicState.orderedUpcard],
        publicState.trump
      );
    }
  } else if (publicState.trump) {
    for (const seat of EUCHRE_SEAT_ORDER) {
      if (hands[seat].length > 0) {
        hands[seat] = sortEuchreHand(hands[seat], publicState.trump);
      }
    }
  }

  const dealerKitty = seatDocs[publicState.dealer]?.kitty ?? [];
  const count = Math.max(0, Math.min(5, Math.trunc(publicState.completedTricksCount ?? 0)));
  const completedTricks = Array.from({ length: count }, () => ({
    leader: publicState.dealer,
    ledSuit: (publicState.trump ?? 'Spades') as EuchreSuit,
    plays: [],
    winner: publicState.dealer,
    winningTeam: getSeatTeam(publicState.dealer),
  }));

  return {
    matchId: publicState.matchId,
    handNumber: publicState.handNumber,
    options: publicState.options,
    dealer: publicState.dealer,
    turnSeat: publicState.turnSeat,
    phase: publicState.phase,
    hands,
    kitty: [...dealerKitty],
    upcard: publicState.upcard,
    turnedDownSuit: publicState.turnedDownSuit,
    biddingPassCount: publicState.biddingPassCount,
    trump: publicState.trump,
    makerTeam: publicState.makerTeam,
    makerSeat: publicState.makerSeat,
    aloneSeat: publicState.aloneSeat,
    sittingOutSeat: publicState.sittingOutSeat,
    currentTrick: publicState.currentTrick ?? [],
    completedTricks,
    lastTrickWinner: publicState.lastTrickWinner,
    tricksWon: publicState.tricksWon,
    scores: publicState.scores,
    lastHandSummary: publicState.lastHandSummary,
    matchWinner: publicState.matchWinner,
    statusNote: publicState.statusNote,
  };
}

export function getLiveTeamLabel(
  team: EuchreTeam,
  seats: Record<EuchreSeat, LiveSeatSlot>,
  perspectiveSeat?: EuchreSeat | null
): string {
  const firstSeat: EuchreSeat = team === 'us' ? 'south' : 'west';
  const secondSeat: EuchreSeat = getPartnerSeat(firstSeat);
  if (perspectiveSeat && getSeatTeam(perspectiveSeat) === team) {
    const partner = getPartnerSeat(perspectiveSeat);
    return `You & ${seats[partner].displayName}`;
  }
  return `${seats[firstSeat].displayName} & ${seats[secondSeat].displayName}`;
}

export function formatSeatShortName(
  seat: EuchreSeat,
  seats: Record<EuchreSeat, LiveSeatSlot>,
  perspectiveSeat?: EuchreSeat | null
): string {
  if (perspectiveSeat && seat === perspectiveSeat) return 'You';
  return seats[seat]?.displayName ?? DEFAULT_BOT_SEAT_NAMES[seat];
}
