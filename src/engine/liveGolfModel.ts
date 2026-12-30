import type { PlayingCard } from './decks';
import type { LiveRoomVisibility } from './liveEuchreModel';
import {
  DEFAULT_GOLF_OPTIONS,
  computeGolfDeckCount,
  type GolfGridSlot,
  type GolfLastEvent,
  type GolfOnDiscardRule,
  type GolfOptions,
  type GolfPhase,
  type GolfPlayerState,
  type GolfState,
} from './golfEngine';

export const MAX_LIVE_GOLF_PLAYERS = 24;

export interface LiveGolfPlayerMeta {
  id: string;
  uid: string | null;
  displayName: string;
  isBot: boolean;
}

export interface LiveGolfPlayerScore {
  holeScores: number[];
  totalScore: number;
  lastHoleScore: number | null;
  lastHoleCancelledColumns: number;
}

export interface LiveGolfPublicState {
  options: GolfOptions;
  /** Queued On Discard rule change chosen mid-hole; applies on next hole or new match. */
  pendingOnDiscard?: GolfOnDiscardRule | null;
  phase: GolfPhase;
  holeNumber: number;
  deckCount: number;
  startingPlayerIndex: number;
  turnIndex: number;
  stockCount: number;
  discardCount: number;
  topDiscard: PlayingCard | null;
  drawnSource: 'stock' | 'discard' | null;
  /** Non-null only when drawnSource === 'discard' (already public); stock draws stay private. */
  publicDrawnCard: PlayingCard | null;
  finalRoundTriggeredBy: string | null;
  finalTurnsRemaining: number;
  winnerIds: string[];
  statusNote: string;
  lastEvent: GolfLastEvent;
  /** Map playerId -> 9-slot array where face-down cards are null (never leaked). */
  playerGrids: Record<string, Array<PlayingCard | null>>;
  scores: Record<string, LiveGolfPlayerScore>;
}

export interface LiveGolfRoomDoc {
  roomCode: string;
  gameType: 'golf';
  hostUid: string;
  status: 'lobby' | 'active' | 'finished';
  visibility: LiveRoomVisibility;
  memberUids: string[];
  players: LiveGolfPlayerMeta[];
  version: number;
  publicState: LiveGolfPublicState;
  createdAt?: unknown;
  updatedAt?: unknown;
}

/** Private per-player doc storing only that player's confidential drawn stock card. */
export interface LiveGolfPrivatePlayerDoc {
  roomId: string;
  playerId: string;
  ownerUid: string | null;
  drawnCard: PlayingCard | null;
  updatedAt?: unknown;
}

/** Host-only concealed shoe & face-down card registry in golfRooms/{roomId}/private/shoe. */
export interface LiveGolfPrivateShoeDoc {
  roomId: string;
  stock: PlayingCard[];
  discard: PlayingCard[];
  /** Full 9-card grids (including face-down cards) keyed by playerId. */
  fullGrids: Record<string, GolfGridSlot[]>;
  drawnCard: PlayingCard | null;
  updatedAt?: unknown;
}

export type LiveGolfActionKind =
  | 'opening_flip'
  | 'draw_stock'
  | 'take_discard'
  | 'cancel_discard'
  | 'swap'
  | 'discard_drawn'
  | 'pass_flip'
  | 'flip'
  | 'next_hole'
  | 'new_match';

export interface LiveGolfActionDoc {
  id: string;
  roomId: string;
  playerId: string;
  actorUid: string;
  kind: LiveGolfActionKind;
  slotIndex: number | null;
  processed: boolean;
  createdAt?: unknown;
  processedAt?: unknown;
}

const CONCEALED_PLACEHOLDER_CARD: PlayingCard = {
  id: 'concealed-golf-card',
  deckType: 'standard',
  name: 'Face-Down Card',
  shortRank: '?',
  suit: 'Spades',
  suitSymbol: '♠',
  colorTone: 'dark',
  numericValue: 0,
};

export function clampGolfStatusNote(note: string): string {
  const clean = note.trim();
  return clean.length <= 180 ? clean : `${clean.slice(0, 177)}…`;
}

export function findGolfUserPlayer(
  players: readonly LiveGolfPlayerMeta[],
  uid: string | null | undefined
): LiveGolfPlayerMeta | null {
  if (!uid) return null;
  return players.find((p) => p.uid === uid) ?? null;
}

export function computeGolfMemberUids(players: readonly LiveGolfPlayerMeta[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const p of players) {
    if (p.uid && !seen.has(p.uid)) {
      seen.add(p.uid);
      out.push(p.uid);
    }
  }
  return out;
}

export function toLiveGolfPublicState(state: GolfState): LiveGolfPublicState {
  const playerGrids: Record<string, Array<PlayingCard | null>> = {};
  const scores: Record<string, LiveGolfPlayerScore> = {};

  for (const p of state.players) {
    playerGrids[p.id] = p.grid.map((slot) => (slot.faceUp ? slot.card : null));
    scores[p.id] = {
      holeScores: [...p.holeScores],
      totalScore: p.totalScore,
      lastHoleScore: p.lastHoleScore,
      lastHoleCancelledColumns: p.lastHoleCancelledColumns,
    };
  }

  return {
    options: { ...state.options },
    phase: state.phase,
    holeNumber: state.holeNumber,
    deckCount: state.deckCount,
    startingPlayerIndex: state.startingPlayerIndex,
    turnIndex: state.turnIndex,
    stockCount: state.stock.length,
    discardCount: state.discard.length,
    topDiscard: state.discard.length > 0 ? state.discard[state.discard.length - 1] : null,
    drawnSource: state.drawnSource,
    publicDrawnCard: state.drawnSource === 'discard' ? state.drawnCard : null,
    finalRoundTriggeredBy: state.finalRoundTriggeredBy,
    finalTurnsRemaining: state.finalTurnsRemaining,
    winnerIds: [...state.winnerIds],
    statusNote: clampGolfStatusNote(state.statusNote),
    lastEvent: { ...state.lastEvent },
    playerGrids,
    scores,
  };
}

export function toLiveGolfFullGrids(state: GolfState): Record<string, GolfGridSlot[]> {
  const out: Record<string, GolfGridSlot[]> = {};
  for (const p of state.players) {
    out[p.id] = p.grid.map((s) => ({ card: s.card, faceUp: s.faceUp }));
  }
  return out;
}

export interface LiveGolfPrivatePlayerWrite {
  player: LiveGolfPlayerMeta;
  drawnCard: PlayingCard | null;
}

/**
 * Returns the confidential stock-drawn card that should live in
 * `golfRooms/{code}/players/{playerId}` for the given GolfState.
 * Only the active turn player holding a card drawn from stock receives a non-null card.
 */
export function getExpectedLiveGolfPrivateDrawnCard(
  state: GolfState | null,
  playerId: string
): PlayingCard | null {
  if (!state || state.drawnSource !== 'stock' || state.drawnCard === null) {
    return null;
  }
  const activePlayer = state.players[state.turnIndex];
  return activePlayer?.id === playerId ? state.drawnCard : null;
}

function arePrivateDrawnCardsEqual(a: PlayingCard | null, b: PlayingCard | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return a.id === b.id && a.shortRank === b.shortRank && a.suit === b.suit;
}

/**
 * Computes the minimal set of `golfRooms/{code}/players/{playerId}` documents
 * whose confidential `drawnCard` (or `ownerUid`, when tracked) actually changed
 * between `prevState` and `nextState`.
 */
export function computeChangedLiveGolfPrivatePlayers(
  players: readonly LiveGolfPlayerMeta[],
  prevState: GolfState | null,
  nextState: GolfState,
  syncedOwnerUids?: ReadonlyMap<string, string | null>
): LiveGolfPrivatePlayerWrite[] {
  const writes: LiveGolfPrivatePlayerWrite[] = [];
  for (const player of players) {
    const prevDrawn = getExpectedLiveGolfPrivateDrawnCard(prevState, player.id);
    const nextDrawn = getExpectedLiveGolfPrivateDrawnCard(nextState, player.id);
    const drawnChanged = !arePrivateDrawnCardsEqual(prevDrawn, nextDrawn);
    const ownerChanged =
      syncedOwnerUids !== undefined &&
      syncedOwnerUids.has(player.id) &&
      syncedOwnerUids.get(player.id) !== player.uid;

    if (drawnChanged || ownerChanged) {
      writes.push({ player, drawnCard: nextDrawn });
    }
  }
  return writes;
}

/**
 * Reconstructs the complete authoritative GolfState on the Host client using private/shoe.
 */
export function reconstructHostGolfState(
  room: LiveGolfRoomDoc,
  shoe: LiveGolfPrivateShoeDoc
): GolfState {
  const pub = room.publicState;
  const players: GolfPlayerState[] = room.players.map((meta) => {
    const score = pub.scores[meta.id] ?? {
      holeScores: [],
      totalScore: 0,
      lastHoleScore: null,
      lastHoleCancelledColumns: 0,
    };
    const fullGrid = shoe.fullGrids[meta.id] ?? [];
    return {
      id: meta.id,
      name: meta.displayName,
      isBot: meta.isBot,
      uid: meta.uid,
      grid: fullGrid,
      holeScores: [...score.holeScores],
      totalScore: score.totalScore,
      lastHoleScore: score.lastHoleScore,
      lastHoleCancelledColumns: score.lastHoleCancelledColumns,
    };
  });

  return {
    options: { ...DEFAULT_GOLF_OPTIONS, ...pub.options },
    phase: pub.phase,
    holeNumber: pub.holeNumber,
    deckCount: pub.deckCount || computeGolfDeckCount(players.length),
    startingPlayerIndex: pub.startingPlayerIndex,
    turnIndex: pub.turnIndex,
    players,
    stock: [...shoe.stock],
    discard: [...shoe.discard],
    drawnCard: shoe.drawnCard,
    drawnSource: pub.drawnSource,
    finalRoundTriggeredBy: pub.finalRoundTriggeredBy,
    finalTurnsRemaining: pub.finalTurnsRemaining,
    winnerIds: [...pub.winnerIds],
    statusNote: pub.statusNote,
    lastEvent: { ...pub.lastEvent },
  };
}

/**
 * Hydrates a client-safe GolfState view for any seated player (or spectator)
 * using only publicState + that player's private drawnCard doc.
 */
export function hydrateGolfStateForViewer(
  room: LiveGolfRoomDoc,
  viewerPlayerId: string | null,
  privatePlayerDoc: LiveGolfPrivatePlayerDoc | null
): GolfState {
  const pub = room.publicState;
  const activePlayer = room.players[pub.turnIndex];
  const isViewerTurn = Boolean(viewerPlayerId && activePlayer?.id === viewerPlayerId);

  const players: GolfPlayerState[] = room.players.map((meta) => {
    const pubGrid = pub.playerGrids[meta.id] ?? Array.from({ length: 9 }, () => null);
    const score = pub.scores[meta.id] ?? {
      holeScores: [],
      totalScore: 0,
      lastHoleScore: null,
      lastHoleCancelledColumns: 0,
    };
    const grid: GolfGridSlot[] = Array.from({ length: 9 }, (_, i) => {
      const card = pubGrid[i];
      if (card) return { card, faceUp: true };
      return {
        card: { ...CONCEALED_PLACEHOLDER_CARD, id: `${meta.id}-hidden-${i}` },
        faceUp: false,
      };
    });
    return {
      id: meta.id,
      name: meta.displayName,
      isBot: meta.isBot,
      uid: meta.uid,
      grid,
      holeScores: [...score.holeScores],
      totalScore: score.totalScore,
      lastHoleScore: score.lastHoleScore,
      lastHoleCancelledColumns: score.lastHoleCancelledColumns,
    };
  });

  // Only expose drawn stock card to the active player who drew it
  let drawnCard: PlayingCard | null = pub.publicDrawnCard;
  if (pub.drawnSource === 'stock') {
    drawnCard = isViewerTurn ? (privatePlayerDoc?.drawnCard ?? null) : null;
  }

  const fakeStock = Array.from({ length: pub.stockCount }, (_, i) => ({
    ...CONCEALED_PLACEHOLDER_CARD,
    id: `stock-${i}`,
  }));
  const discard = pub.topDiscard ? [pub.topDiscard] : [];

  return {
    options: { ...DEFAULT_GOLF_OPTIONS, ...pub.options },
    phase: pub.phase,
    holeNumber: pub.holeNumber,
    deckCount: pub.deckCount || computeGolfDeckCount(players.length),
    startingPlayerIndex: pub.startingPlayerIndex,
    turnIndex: pub.turnIndex,
    players,
    stock: fakeStock,
    discard,
    drawnCard,
    drawnSource: pub.drawnSource,
    finalRoundTriggeredBy: pub.finalRoundTriggeredBy,
    finalTurnsRemaining: pub.finalTurnsRemaining,
    winnerIds: [...pub.winnerIds],
    statusNote: pub.statusNote,
    lastEvent: { ...pub.lastEvent },
  };
}
