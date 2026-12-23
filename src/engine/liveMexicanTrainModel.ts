import type { DominoSetId, DominoTileSpec } from './dominoEngine';
import {
  MT_SEAT_META,
  MT_SEAT_ORDER,
  type MtOptions,
  type MtPendingDouble,
  type MtPhase,
  type MtRoundSummary,
  type MtSeat,
  type MtState,
  type MtTilePlacement,
  type MtTrainId,
} from './mexicanTrainEngine';
import type { LiveSeatSlot, LiveRoomStatus, LiveRoomVisibility } from './liveEuchreModel';

export interface LiveDominoPublicState {
  options: MtOptions;
  phase: MtPhase;
  roundNumber: number;
  enginePip: number;
  engineTile: DominoTileSpec;
  starterSeat: MtSeat;
  turnSeat: MtSeat;
  hasDrawnThisTurn: boolean;
  drawnTileId: string | null;
  mustSatisfyOwnDouble: boolean;
  pendingDouble: MtPendingDouble | null;
  consecutivePasses: number;
  trains: Record<MtTrainId, MtTilePlacement[]>;
  markers: Record<MtSeat, boolean>;
  mexicanTrainStarted: boolean;
  handCounts: Record<MtSeat, number>;
  boneyardCount: number;
  scores: Record<MtSeat, number>;
  lastRoundSummary: MtRoundSummary | null;
  /** Used when a remote human triggers round end so the host knows whether it was blocked or went out. */
  scoringWinnerSeat: MtSeat | null;
  scoringBlocked: boolean;
  statusNote: string;
}

export interface LiveDominoRoomDoc {
  roomCode: string;
  gameType: 'mexican-train';
  hostUid: string;
  status: LiveRoomStatus;
  visibility: LiveRoomVisibility;
  memberUids: string[];
  seats: Record<MtSeat, LiveSeatSlot>;
  version: number;
  publicState: LiveDominoPublicState;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LiveDominoSeatDoc {
  roomId: string;
  seat: MtSeat;
  ownerUid: string | null;
  hand: DominoTileSpec[];
  updatedAt?: unknown;
}

export interface LiveDominoBoneyardDoc {
  roomId: string;
  tiles: DominoTileSpec[];
  updatedAt?: unknown;
}

export function extractDominoPublicState(state: MtState): LiveDominoPublicState {
  return {
    options: { ...state.options },
    phase: state.phase,
    roundNumber: state.roundNumber,
    enginePip: state.enginePip,
    engineTile: state.engineTile,
    starterSeat: state.starterSeat,
    turnSeat: state.turnSeat,
    hasDrawnThisTurn: state.hasDrawnThisTurn,
    drawnTileId: state.drawnTileId,
    mustSatisfyOwnDouble: state.mustSatisfyOwnDouble,
    pendingDouble: state.pendingDouble ? { ...state.pendingDouble } : null,
    consecutivePasses: state.consecutivePasses,
    trains: {
      south: [...state.trains.south],
      west: [...state.trains.west],
      north: [...state.trains.north],
      east: [...state.trains.east],
      mexican: [...state.trains.mexican],
    },
    markers: { ...state.markers },
    mexicanTrainStarted: state.mexicanTrainStarted,
    handCounts: { ...state.handCounts },
    boneyardCount: state.boneyardCount,
    scores: { ...state.scores },
    lastRoundSummary: state.lastRoundSummary
      ? {
          ...state.lastRoundSummary,
          deltas: { ...state.lastRoundSummary.deltas },
          endScores: { ...state.lastRoundSummary.endScores },
        }
      : null,
    scoringWinnerSeat: null,
    scoringBlocked: false,
    statusNote: state.statusNote.slice(0, 180),
  };
}

export function hydrateMtStateFromRoom(
  room: LiveDominoRoomDoc,
  seatDocs: Partial<Record<MtSeat, LiveDominoSeatDoc | null>>,
  boneyardTiles: DominoTileSpec[] = []
): MtState {
  const pub = room.publicState;
  const hands: Record<MtSeat, DominoTileSpec[]> = {
    south: seatDocs.south?.hand ? [...seatDocs.south.hand] : [],
    west: seatDocs.west?.hand ? [...seatDocs.west.hand] : [],
    north: seatDocs.north?.hand ? [...seatDocs.north.hand] : [],
    east: seatDocs.east?.hand ? [...seatDocs.east.hand] : [],
  };

  return {
    options: { ...pub.options },
    phase: pub.phase,
    roundNumber: pub.roundNumber,
    enginePip: pub.enginePip,
    engineTile: pub.engineTile,
    starterSeat: pub.starterSeat,
    turnSeat: pub.turnSeat,
    hasDrawnThisTurn: pub.hasDrawnThisTurn,
    drawnTileId: pub.drawnTileId,
    mustSatisfyOwnDouble: pub.mustSatisfyOwnDouble,
    pendingDouble: pub.pendingDouble ? { ...pub.pendingDouble } : null,
    consecutivePasses: pub.consecutivePasses,
    trains: {
      south: [...(pub.trains.south ?? [])],
      west: [...(pub.trains.west ?? [])],
      north: [...(pub.trains.north ?? [])],
      east: [...(pub.trains.east ?? [])],
      mexican: [...(pub.trains.mexican ?? [])],
    },
    markers: { ...pub.markers },
    mexicanTrainStarted: pub.mexicanTrainStarted,
    hands,
    handCounts: { ...pub.handCounts },
    boneyard: [...boneyardTiles],
    boneyardCount: pub.boneyardCount,
    scores: { ...pub.scores },
    lastRoundSummary: pub.lastRoundSummary,
    statusNote: pub.statusNote,
  };
}

export function findDominoUserSeat(
  seats: Record<MtSeat, LiveSeatSlot>,
  uid: string | null | undefined
): MtSeat | null {
  if (!uid) return null;
  for (const seat of MT_SEAT_ORDER) {
    if (seats[seat].uid === uid) return seat;
  }
  return null;
}

export function createInitialDominoSeats(hostSlot: LiveSeatSlot): Record<MtSeat, LiveSeatSlot> {
  return {
    south: hostSlot,
    west: { uid: null, displayName: MT_SEAT_META.west.botName, isBot: true, accountKind: 'bot' },
    north: { uid: null, displayName: MT_SEAT_META.north.botName, isBot: true, accountKind: 'bot' },
    east: { uid: null, displayName: MT_SEAT_META.east.botName, isBot: true, accountKind: 'bot' },
  };
}

export function getDominoSetLabelShort(setId: DominoSetId): string {
  switch (setId) {
    case 'double-12':
      return 'Double-12';
    case 'double-9':
      return 'Double-9';
    case 'double-6':
      return 'Double-6';
  }
}

export function getOrderedSeatsFromPerspective(perspective: MtSeat): MtSeat[] {
  const start = MT_SEAT_ORDER.indexOf(perspective);
  return [
    MT_SEAT_ORDER[start],
    MT_SEAT_ORDER[(start + 1) % 4],
    MT_SEAT_ORDER[(start + 2) % 4],
    MT_SEAT_ORDER[(start + 3) % 4],
  ];
}
