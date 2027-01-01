import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  MT_SEAT_META,
  MT_SEAT_ORDER,
  applyMtDrawTile,
  applyMtPassTurn,
  applyMtPlayRun,
  applyMtPlayTile,
  createMexicanTrainMatch,
  decideMtBotMove,
  finalizeMtRound,
  startNextMexicanTrainRound,
  type MtOptions,
  type MtSeat,
  type MtState,
  type MtTrainId,
} from './mexicanTrainEngine';
import type { DominoTileSpec } from './dominoEngine';
import {
  generateRoomCode,
  isValidRoomCodeFormat,
  normalizeRoomCode,
  type LiveRoomVisibility,
} from './liveEuchreModel';
import {
  createInitialDominoSeats,
  extractDominoPublicState,
  findDominoUserSeat,
  hydrateMtStateFromRoom,
  type LiveDominoBoneyardDoc,
  type LiveDominoRoomDoc,
  type LiveDominoSeatDoc,
} from './liveMexicanTrainModel';
import { sanitizeDisplayName, type ParlorUserIdentity } from './parlorAuth';

const DOMINO_ROOMS = 'dominoRooms';

function roomRef(roomCode: string) {
  return doc(db, DOMINO_ROOMS, roomCode);
}

function seatRef(roomCode: string, seat: MtSeat) {
  return doc(db, DOMINO_ROOMS, roomCode, 'seats', seat);
}

function boneyardRef(roomCode: string) {
  return doc(db, DOMINO_ROOMS, roomCode, 'private', 'boneyard');
}

function assertRoomCode(raw: string): string {
  const code = normalizeRoomCode(raw);
  if (!isValidRoomCodeFormat(code)) {
    throw new Error('Room code must be 4 to 8 letters or numbers.');
  }
  return code;
}

function sortMemberUids(seats: LiveDominoRoomDoc['seats']): string[] {
  const uids: string[] = [];
  for (const seat of MT_SEAT_ORDER) {
    const uid = seats[seat].uid;
    if (uid && !uids.includes(uid)) {
      uids.push(uid);
    }
  }
  return uids;
}

export async function getLiveDominoRoom(rawCode: string): Promise<LiveDominoRoomDoc | null> {
  const roomCode = assertRoomCode(rawCode);
  try {
    const snap = await getDoc(roomRef(roomCode));
    if (!snap.exists()) return null;
    return snap.data() as LiveDominoRoomDoc;
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `${DOMINO_ROOMS}/${roomCode}`);
  }
}

export async function fetchOpenDominoRooms(): Promise<LiveDominoRoomDoc[]> {
  try {
    const q = query(
      collection(db, DOMINO_ROOMS),
      where('visibility', '==', 'open'),
      where('status', 'in', ['lobby', 'active']),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as LiveDominoRoomDoc);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, DOMINO_ROOMS);
  }
}

export async function createLiveMexicanTrainRoom(
  identity: ParlorUserIdentity,
  options: {
    visibility: LiveRoomVisibility;
    mtOptions: Partial<MtOptions>;
  }
): Promise<LiveDominoRoomDoc> {
  const initialState = createMexicanTrainMatch(options.mtOptions);
  const publicState = extractDominoPublicState(initialState);
  const hostSlot = {
    uid: identity.uid,
    displayName: identity.displayName.slice(0, 32),
    isBot: false,
    accountKind: identity.accountKind,
  };
  const seats = createInitialDominoSeats(hostSlot);

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const roomCode = generateRoomCode();
    const existing = await getDoc(roomRef(roomCode));
    if (existing.exists()) continue;

    const roomDoc: LiveDominoRoomDoc = {
      roomCode,
      gameType: 'mexican-train',
      hostUid: identity.uid,
      status: 'active',
      visibility: options.visibility,
      memberUids: [identity.uid],
      seats,
      version: 1,
      publicState,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const batch = writeBatch(db);
      batch.set(roomRef(roomCode), roomDoc);
      for (const seat of MT_SEAT_ORDER) {
        const seatDoc: LiveDominoSeatDoc = {
          roomId: roomCode,
          seat,
          ownerUid: seat === 'south' ? identity.uid : null,
          hand: initialState.hands[seat],
          updatedAt: serverTimestamp(),
        };
        batch.set(seatRef(roomCode, seat), seatDoc);
      }
      const boneyardDoc: LiveDominoBoneyardDoc = {
        roomId: roomCode,
        tiles: initialState.boneyard,
        updatedAt: serverTimestamp(),
      };
      batch.set(boneyardRef(roomCode), boneyardDoc);
      await batch.commit();
      return roomDoc;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `${DOMINO_ROOMS}/${roomCode}`);
    }
  }
  throw new Error('Could not allocate an available room code. Please try again.');
}

export interface LiveDominoSubscriptionCallbacks {
  onRoom: (room: LiveDominoRoomDoc | null) => void;
  onSeats: (seatDocs: Partial<Record<MtSeat, LiveDominoSeatDoc | null>>) => void;
  onBoneyard: (tiles: DominoTileSpec[]) => void;
  onError?: (err: unknown) => void;
}

export function subscribeLiveDominoRoom(
  rawCode: string,
  uid: string,
  callbacks: LiveDominoSubscriptionCallbacks
): Unsubscribe {
  const roomCode = assertRoomCode(rawCode);
  let activeSeatUnsubs: Partial<Record<MtSeat, Unsubscribe>> = {};
  let activeSeatKeys: Partial<Record<MtSeat, string>> = {};
  let seatRetryTimers: Partial<Record<MtSeat, ReturnType<typeof setTimeout>>> = {};
  let seatRetryCounts: Partial<Record<MtSeat, number>> = {};
  let boneyardUnsub: Unsubscribe | null = null;
  let boneyardRetryTimer: ReturnType<typeof setTimeout> | null = null;
  let boneyardRetryCount = 0;
  let lastRoom: LiveDominoRoomDoc | null = null;
  let seatDocsCache: Partial<Record<MtSeat, LiveDominoSeatDoc | null>> = {};
  let disposed = false;

  const emitSeats = () => {
    if (!disposed) {
      callbacks.onSeats({ ...seatDocsCache });
    }
  };

  const clearSeatRetry = (seat: MtSeat) => {
    const timer = seatRetryTimers[seat];
    if (timer !== undefined) {
      clearTimeout(timer);
      delete seatRetryTimers[seat];
    }
  };

  const clearBoneyardRetry = () => {
    if (boneyardRetryTimer !== null) {
      clearTimeout(boneyardRetryTimer);
      boneyardRetryTimer = null;
    }
  };

  const cleanupSeats = () => {
    for (const seat of MT_SEAT_ORDER) {
      clearSeatRetry(seat);
      delete seatRetryCounts[seat];
      activeSeatUnsubs[seat]?.();
    }
    activeSeatUnsubs = {};
    activeSeatKeys = {};
    seatDocsCache = {};
  };

  const cleanupBoneyard = () => {
    clearBoneyardRetry();
    boneyardRetryCount = 0;
    boneyardUnsub?.();
    boneyardUnsub = null;
  };

  const reconcileSubListeners = (room: LiveDominoRoomDoc) => {
    lastRoom = room;
    const isHost = room.hostUid === uid;
    const isScoring = room.publicState.phase === 'awaiting_scoring';

    // Reconcile private seat subscriptions
    for (const seat of MT_SEAT_ORDER) {
      const ownerUid = room.seats[seat].uid;
      const canRead = ownerUid === uid || (isHost && (ownerUid === null || isScoring));
      const subKey = canRead ? `${ownerUid ?? 'bot'}:${isScoring ? 'score' : 'play'}` : '';

      if (!canRead) {
        clearSeatRetry(seat);
        delete seatRetryCounts[seat];
        if (activeSeatUnsubs[seat]) {
          activeSeatUnsubs[seat]?.();
          delete activeSeatUnsubs[seat];
          delete activeSeatKeys[seat];
          delete seatDocsCache[seat];
          emitSeats();
        }
        continue;
      }

      if (activeSeatKeys[seat] === subKey) continue;
      clearSeatRetry(seat);
      activeSeatUnsubs[seat]?.();
      activeSeatKeys[seat] = subKey;
      activeSeatUnsubs[seat] = onSnapshot(
        seatRef(roomCode, seat),
        (seatSnap) => {
          if (disposed) return;
          delete seatRetryCounts[seat];
          seatDocsCache[seat] = seatSnap.exists()
            ? (seatSnap.data() as LiveDominoSeatDoc)
            : null;
          emitSeats();
        },
        (err) => {
          if (disposed) return;
          activeSeatUnsubs[seat]?.();
          delete activeSeatUnsubs[seat];
          delete activeSeatKeys[seat];

          const attempts = (seatRetryCounts[seat] ?? 0) + 1;
          seatRetryCounts[seat] = attempts;
          if (attempts <= 3) {
            clearSeatRetry(seat);
            seatRetryTimers[seat] = setTimeout(() => {
              delete seatRetryTimers[seat];
              if (!disposed && lastRoom) {
                reconcileSubListeners(lastRoom);
              }
            }, 900 * attempts);
          } else {
            callbacks.onError?.(err);
          }
        }
      );
    }

    // Reconcile host-only boneyard subscription
    if (isHost && !boneyardUnsub) {
      clearBoneyardRetry();
      boneyardUnsub = onSnapshot(
        boneyardRef(roomCode),
        (bSnap) => {
          if (disposed) return;
          boneyardRetryCount = 0;
          const data = bSnap.exists() ? (bSnap.data() as LiveDominoBoneyardDoc) : null;
          callbacks.onBoneyard(data?.tiles ?? []);
        },
        (err) => {
          if (disposed) return;
          boneyardUnsub?.();
          boneyardUnsub = null;
          boneyardRetryCount += 1;
          if (boneyardRetryCount <= 3) {
            clearBoneyardRetry();
            boneyardRetryTimer = setTimeout(() => {
              boneyardRetryTimer = null;
              if (!disposed && lastRoom) {
                reconcileSubListeners(lastRoom);
              }
            }, 900 * boneyardRetryCount);
          } else {
            callbacks.onError?.(err);
          }
        }
      );
    } else if (!isHost && (boneyardUnsub || boneyardRetryTimer !== null)) {
      cleanupBoneyard();
      callbacks.onBoneyard([]);
    }
  };

  const roomUnsub = onSnapshot(
    roomRef(roomCode),
    (snap) => {
      if (disposed) return;
      // Ignore transient empty cache snapshot before the server confirms deletion
      if (!snap.exists() && (snap as any).metadata.fromCache) return;
      if (!snap.exists()) {
        lastRoom = null;
        cleanupSeats();
        cleanupBoneyard();
        callbacks.onRoom(null);
        callbacks.onSeats({});
        callbacks.onBoneyard([]);
        return;
      }

      const room = snap.data() as LiveDominoRoomDoc;
      callbacks.onRoom(room);
      reconcileSubListeners(room);
    },
    (err) => {
      if (!disposed) callbacks.onError?.(err);
    }
  );

  return () => {
    disposed = true;
    roomUnsub();
    cleanupSeats();
    cleanupBoneyard();
  };
}

export async function claimDominoSeat(
  rawCode: string,
  targetSeat: MtSeat,
  identity: ParlorUserIdentity
): Promise<LiveDominoRoomDoc> {
  const roomCode = assertRoomCode(rawCode);
  try {
    return await runTransaction(db, async (tx) => {
      const rSnap = await tx.get(roomRef(roomCode));
      if (!rSnap.exists()) throw new Error('That domino table no longer exists.');
      const room = rSnap.data() as LiveDominoRoomDoc;
      if (room.status === 'finished') throw new Error('That domino table has already ended.');

      const existingSeat = findDominoUserSeat(room.seats, identity.uid);
      if (existingSeat === targetSeat) return room;

      const targetSlot = room.seats[targetSeat];
      if (targetSlot.uid !== null && targetSlot.uid !== identity.uid) {
        throw new Error(`The ${MT_SEAT_META[targetSeat].label} seat is already taken.`);
      }

      const targetSeatSnap = await tx.get(seatRef(roomCode, targetSeat));
      if (!targetSeatSnap.exists()) throw new Error('Seat record missing.');
      const targetSeatData = targetSeatSnap.data() as LiveDominoSeatDoc;

      const nextSeats = { ...room.seats };
      if (existingSeat) {
        const oldSeatSnap = await tx.get(seatRef(roomCode, existingSeat));
        const oldSeatData = oldSeatSnap.data() as LiveDominoSeatDoc;
        nextSeats[existingSeat] = {
          uid: null,
          displayName: MT_SEAT_META[existingSeat].botName,
          isBot: true,
          accountKind: 'bot',
        };
        tx.update(seatRef(roomCode, existingSeat), {
          ownerUid: null,
          hand: oldSeatData.hand,
          updatedAt: serverTimestamp(),
        });
      }

      nextSeats[targetSeat] = {
        uid: identity.uid,
        displayName: identity.displayName.slice(0, 32),
        isBot: false,
        accountKind: identity.accountKind,
      };
      tx.update(seatRef(roomCode, targetSeat), {
        ownerUid: identity.uid,
        hand: targetSeatData.hand,
        updatedAt: serverTimestamp(),
      });

      const nextMembers = sortMemberUids(nextSeats);
      const updatedRoom: LiveDominoRoomDoc = {
        ...room,
        seats: nextSeats,
        memberUids: nextMembers,
        status: 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      };
      tx.update(roomRef(roomCode), {
        seats: nextSeats,
        memberUids: nextMembers,
        hostUid: room.hostUid,
        status: 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
      return updatedRoom;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${DOMINO_ROOMS}/${roomCode}`);
  }
}

export async function syncSeatIdentityInLiveDominoRoom(
  rawCode: string,
  identity: ParlorUserIdentity
): Promise<boolean> {
  const roomCode = assertRoomCode(rawCode);
  const cleanName = sanitizeDisplayName(identity.displayName);

  try {
    return await runTransaction(db, async (tx) => {
      const rSnap = await tx.get(roomRef(roomCode));
      if (!rSnap.exists()) return false;
      const room = rSnap.data() as LiveDominoRoomDoc;
      if (room.status === 'finished') return false;

      const mySeat = findDominoUserSeat(room.seats, identity.uid);
      if (!mySeat) return false;
      const currentSlot = room.seats[mySeat];
      if (
        currentSlot.displayName === cleanName &&
        currentSlot.accountKind === identity.accountKind
      ) {
        return false;
      }

      const nextSeats = {
        ...room.seats,
        [mySeat]: {
          ...currentSlot,
          displayName: cleanName,
          accountKind: identity.accountKind,
        },
      };

      tx.update(roomRef(roomCode), {
        seats: nextSeats,
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
      return true;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${DOMINO_ROOMS}/${roomCode}`);
    return false;
  }
}

export async function leaveLiveDominoRoom(rawCode: string, uid: string): Promise<void> {
  const roomCode = assertRoomCode(rawCode);
  try {
    await runTransaction(db, async (tx) => {
      const rSnap = await tx.get(roomRef(roomCode));
      if (!rSnap.exists()) return;
      const room = rSnap.data() as LiveDominoRoomDoc;
      if (room.status === 'finished') return;

      const seat = findDominoUserSeat(room.seats, uid);
      if (!seat) return;

      const sSnap = await tx.get(seatRef(roomCode, seat));
      const nextSeats = { ...room.seats };
      nextSeats[seat] = {
        uid: null,
        displayName: MT_SEAT_META[seat].botName,
        isBot: true,
        accountKind: 'bot',
      };
      const nextMembers = sortMemberUids(nextSeats);
      const nextStatus = nextMembers.length === 0 ? 'finished' : room.status;
      const nextHost =
        nextMembers.length === 0
          ? room.hostUid
          : room.hostUid === uid
            ? nextMembers[0]
            : room.hostUid;

      if (sSnap.exists()) {
        const sData = sSnap.data() as LiveDominoSeatDoc;
        tx.update(seatRef(roomCode, seat), {
          ownerUid: null,
          hand: sData.hand,
          updatedAt: serverTimestamp(),
        });
      }

      tx.update(roomRef(roomCode), {
        seats: nextSeats,
        memberUids: nextMembers,
        hostUid: nextHost,
        status: nextStatus,
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${DOMINO_ROOMS}/${roomCode}`);
  }
}

export async function claimDominoHost(rawCode: string, uid: string): Promise<void> {
  const roomCode = assertRoomCode(rawCode);
  try {
    await runTransaction(db, async (tx) => {
      const rSnap = await tx.get(roomRef(roomCode));
      if (!rSnap.exists()) return;
      const room = rSnap.data() as LiveDominoRoomDoc;
      if (room.status === 'finished' || room.hostUid === uid) return;
      if (!room.memberUids.includes(uid)) {
        throw new Error('Only a seated player can assume table host.');
      }
      tx.update(roomRef(roomCode), {
        hostUid: uid,
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${DOMINO_ROOMS}/${roomCode}`);
  }
}

export async function toggleDominoRoomVisibility(
  rawCode: string,
  hostUid: string,
  visibility: LiveRoomVisibility
): Promise<void> {
  const roomCode = assertRoomCode(rawCode);
  try {
    await runTransaction(db, async (tx) => {
      const rSnap = await tx.get(roomRef(roomCode));
      if (!rSnap.exists()) return;
      const room = rSnap.data() as LiveDominoRoomDoc;
      if (room.hostUid !== hostUid) {
        throw new Error('Only the table host can change visibility.');
      }
      tx.update(roomRef(roomCode), {
        visibility,
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${DOMINO_ROOMS}/${roomCode}`);
  }
}

export async function submitMtPlayTile(
  rawCode: string,
  seat: MtSeat,
  tileId: string,
  trainId: MtTrainId
): Promise<boolean> {
  const roomCode = assertRoomCode(rawCode);
  try {
    return await runTransaction(db, async (tx) => {
      const rSnap = await tx.get(roomRef(roomCode));
      if (!rSnap.exists()) return false;
      const room = rSnap.data() as LiveDominoRoomDoc;
      if (room.status === 'finished' || room.publicState.phase !== 'playing') return false;
      if (room.publicState.turnSeat !== seat) return false;

      const sSnap = await tx.get(seatRef(roomCode, seat));
      if (!sSnap.exists()) return false;
      const seatDoc = sSnap.data() as LiveDominoSeatDoc;

      const state = hydrateMtStateFromRoom(room, { [seat]: seatDoc });
      const next = applyMtPlayTile(state, seat, tileId, trainId, { deferRoundEnd: true });
      const pub = extractDominoPublicState(next);

      if (next.hands[seat].length === 0) {
        pub.phase = 'awaiting_scoring';
        pub.scoringWinnerSeat = seat;
        pub.scoringBlocked = false;
        pub.statusNote = `${MT_SEAT_META[seat].label} went out — tallying pips!`;
      }

      tx.update(seatRef(roomCode, seat), {
        hand: next.hands[seat],
        updatedAt: serverTimestamp(),
      });
      tx.update(roomRef(roomCode), {
        publicState: pub,
        status: 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
      return true;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${DOMINO_ROOMS}/${roomCode}`);
  }
}

export async function submitMtPlayRun(
  rawCode: string,
  seat: MtSeat,
  tileIds: readonly string[],
  trainId: MtTrainId
): Promise<boolean> {
  const roomCode = assertRoomCode(rawCode);
  try {
    return await runTransaction(db, async (tx) => {
      const rSnap = await tx.get(roomRef(roomCode));
      if (!rSnap.exists()) return false;
      const room = rSnap.data() as LiveDominoRoomDoc;
      if (room.status === 'finished' || room.publicState.phase !== 'playing') return false;
      if (room.publicState.turnSeat !== seat) return false;

      const sSnap = await tx.get(seatRef(roomCode, seat));
      if (!sSnap.exists()) return false;
      const seatDoc = sSnap.data() as LiveDominoSeatDoc;

      const state = hydrateMtStateFromRoom(room, { [seat]: seatDoc });
      const next = applyMtPlayRun(state, seat, tileIds, trainId, { deferRoundEnd: true });
      const pub = extractDominoPublicState(next);

      if (next.hands[seat].length === 0) {
        pub.phase = 'awaiting_scoring';
        pub.scoringWinnerSeat = seat;
        pub.scoringBlocked = false;
        pub.statusNote = `${MT_SEAT_META[seat].label} went out — tallying pips!`;
      }

      tx.update(seatRef(roomCode, seat), {
        hand: next.hands[seat],
        updatedAt: serverTimestamp(),
      });
      tx.update(roomRef(roomCode), {
        publicState: pub,
        status: 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
      return true;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${DOMINO_ROOMS}/${roomCode}`);
  }
}

export async function requestMtDraw(rawCode: string, seat: MtSeat): Promise<boolean> {
  const roomCode = assertRoomCode(rawCode);
  try {
    return await runTransaction(db, async (tx) => {
      const rSnap = await tx.get(roomRef(roomCode));
      if (!rSnap.exists()) return false;
      const room = rSnap.data() as LiveDominoRoomDoc;
      if (room.status === 'finished' || room.publicState.phase !== 'playing') return false;
      if (room.publicState.turnSeat !== seat) return false;
      if (room.publicState.hasDrawnThisTurn || room.publicState.boneyardCount <= 0) return false;

      const nextPub = {
        ...room.publicState,
        phase: 'awaiting_draw' as const,
        statusNote: `${MT_SEAT_META[seat].label} is drawing from the boneyard…`,
      };
      tx.update(roomRef(roomCode), {
        publicState: nextPub,
        status: 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
      return true;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${DOMINO_ROOMS}/${roomCode}`);
  }
}

export async function fulfillMtDrawByHost(rawCode: string, hostUid: string): Promise<void> {
  const roomCode = assertRoomCode(rawCode);
  try {
    await runTransaction(db, async (tx) => {
      const rSnap = await tx.get(roomRef(roomCode));
      if (!rSnap.exists()) return;
      const room = rSnap.data() as LiveDominoRoomDoc;
      if (room.hostUid !== hostUid || room.status === 'finished') return;
      if (room.publicState.phase !== 'awaiting_draw') return;

      const seat = room.publicState.turnSeat;
      const bSnap = await tx.get(boneyardRef(roomCode));
      const sSnap = await tx.get(seatRef(roomCode, seat));
      if (!bSnap.exists() || !sSnap.exists()) return;

      const bData = bSnap.data() as LiveDominoBoneyardDoc;
      const sData = sSnap.data() as LiveDominoSeatDoc;

      if (bData.tiles.length === 0) {
        const nextPub = {
          ...room.publicState,
          phase: 'playing' as const,
          boneyardCount: 0,
          hasDrawnThisTurn: true,
          statusNote: 'Boneyard is empty — pass to mark train open.',
        };
        tx.update(roomRef(roomCode), {
          publicState: nextPub,
          status: 'active',
          version: room.version + 1,
          updatedAt: serverTimestamp(),
        });
        return;
      }

      const [drawnTile, ...remaining] = bData.tiles;
      const state = hydrateMtStateFromRoom(room, { [seat]: sData }, bData.tiles);
      const next = applyMtDrawTile(state, seat, drawnTile);
      const pub = extractDominoPublicState(next);
      pub.boneyardCount = remaining.length;

      tx.update(boneyardRef(roomCode), {
        tiles: remaining,
        updatedAt: serverTimestamp(),
      });
      tx.update(seatRef(roomCode, seat), {
        hand: next.hands[seat],
        updatedAt: serverTimestamp(),
      });
      tx.update(roomRef(roomCode), {
        publicState: pub,
        status: 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${DOMINO_ROOMS}/${roomCode}`);
  }
}

export async function submitMtPass(rawCode: string, seat: MtSeat): Promise<boolean> {
  const roomCode = assertRoomCode(rawCode);
  try {
    return await runTransaction(db, async (tx) => {
      const rSnap = await tx.get(roomRef(roomCode));
      if (!rSnap.exists()) return false;
      const room = rSnap.data() as LiveDominoRoomDoc;
      if (room.status === 'finished' || room.publicState.phase !== 'playing') return false;
      if (room.publicState.turnSeat !== seat) return false;

      const state = hydrateMtStateFromRoom(room, {});
      const next = applyMtPassTurn(state, seat, { deferRoundEnd: true });
      const pub = extractDominoPublicState(next);

      if (next.consecutivePasses >= 4) {
        pub.phase = 'awaiting_scoring';
        pub.scoringWinnerSeat = null;
        pub.scoringBlocked = true;
        pub.statusNote = 'Round blocked — tallying remaining pips!';
      }

      tx.update(roomRef(roomCode), {
        publicState: pub,
        status: 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
      return true;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${DOMINO_ROOMS}/${roomCode}`);
  }
}

export async function finalizeScoringByHost(rawCode: string, hostUid: string): Promise<void> {
  const roomCode = assertRoomCode(rawCode);
  try {
    await runTransaction(db, async (tx) => {
      const rSnap = await tx.get(roomRef(roomCode));
      if (!rSnap.exists()) return;
      const room = rSnap.data() as LiveDominoRoomDoc;
      if (room.hostUid !== hostUid || room.status === 'finished') return;
      if (room.publicState.phase !== 'awaiting_scoring') return;

      const explicitHands: Partial<Record<MtSeat, DominoTileSpec[]>> = {};
      for (const seat of MT_SEAT_ORDER) {
        const sSnap = await tx.get(seatRef(roomCode, seat));
        explicitHands[seat] = sSnap.exists() ? (sSnap.data() as LiveDominoSeatDoc).hand : [];
      }

      const state = hydrateMtStateFromRoom(room, {});
      const scored = finalizeMtRound(
        state,
        room.publicState.scoringWinnerSeat,
        room.publicState.scoringBlocked,
        explicitHands
      );
      const pub = extractDominoPublicState(scored);

      tx.update(roomRef(roomCode), {
        publicState: pub,
        status: 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${DOMINO_ROOMS}/${roomCode}`);
  }
}

export async function advanceMtRoundOrMatch(rawCode: string, hostUid: string): Promise<void> {
  const roomCode = assertRoomCode(rawCode);
  try {
    await runTransaction(db, async (tx) => {
      const rSnap = await tx.get(roomRef(roomCode));
      if (!rSnap.exists()) return;
      const room = rSnap.data() as LiveDominoRoomDoc;
      if (room.hostUid !== hostUid || room.status === 'finished') return;
      if (
        room.publicState.phase !== 'round_complete' &&
        room.publicState.phase !== 'match_complete'
      ) {
        return;
      }

      const current = hydrateMtStateFromRoom(room, {});
      const nextState: MtState =
        room.publicState.phase === 'match_complete'
          ? createMexicanTrainMatch(room.publicState.options)
          : startNextMexicanTrainRound(current);

      const pub = extractDominoPublicState(nextState);
      for (const seat of MT_SEAT_ORDER) {
        tx.update(seatRef(roomCode, seat), {
          hand: nextState.hands[seat],
          updatedAt: serverTimestamp(),
        });
      }
      tx.update(boneyardRef(roomCode), {
        tiles: nextState.boneyard,
        updatedAt: serverTimestamp(),
      });
      tx.update(roomRef(roomCode), {
        publicState: pub,
        status: 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${DOMINO_ROOMS}/${roomCode}`);
  }
}

export async function runMtHostBotStep(rawCode: string, hostUid: string): Promise<void> {
  const roomCode = assertRoomCode(rawCode);
  try {
    await runTransaction(db, async (tx) => {
      const rSnap = await tx.get(roomRef(roomCode));
      if (!rSnap.exists()) return;
      const room = rSnap.data() as LiveDominoRoomDoc;
      if (room.hostUid !== hostUid || room.status === 'finished') return;
      if (room.publicState.phase !== 'playing') return;

      const seat = room.publicState.turnSeat;
      if (!room.seats[seat].isBot) return;

      const sSnap = await tx.get(seatRef(roomCode, seat));
      const bSnap = await tx.get(boneyardRef(roomCode));
      if (!sSnap.exists() || !bSnap.exists()) return;

      const sData = sSnap.data() as LiveDominoSeatDoc;
      const bData = bSnap.data() as LiveDominoBoneyardDoc;
      const state = hydrateMtStateFromRoom(room, { [seat]: sData }, bData.tiles);
      const action = decideMtBotMove(state, seat);

      if (action.kind === 'play' || action.kind === 'play_run') {
        const next =
          action.kind === 'play_run'
            ? applyMtPlayRun(state, seat, action.tileIds, action.trainId, {
                deferRoundEnd: true,
              })
            : applyMtPlayTile(state, seat, action.tileId, action.trainId, {
                deferRoundEnd: true,
              });
        const pub = extractDominoPublicState(next);
        if (next.hands[seat].length === 0) {
          pub.phase = 'awaiting_scoring';
          pub.scoringWinnerSeat = seat;
          pub.scoringBlocked = false;
          pub.statusNote = `${MT_SEAT_META[seat].label} went out — tallying pips!`;
        }
        tx.update(seatRef(roomCode, seat), {
          hand: next.hands[seat],
          updatedAt: serverTimestamp(),
        });
        tx.update(roomRef(roomCode), {
          publicState: pub,
          status: 'active',
          version: room.version + 1,
          updatedAt: serverTimestamp(),
        });
        return;
      }

      if (action.kind === 'draw' && bData.tiles.length > 0) {
        const [drawnTile, ...remaining] = bData.tiles;
        const next = applyMtDrawTile(state, seat, drawnTile);
        const pub = extractDominoPublicState(next);
        pub.boneyardCount = remaining.length;

        tx.update(boneyardRef(roomCode), {
          tiles: remaining,
          updatedAt: serverTimestamp(),
        });
        tx.update(seatRef(roomCode, seat), {
          hand: next.hands[seat],
          updatedAt: serverTimestamp(),
        });
        tx.update(roomRef(roomCode), {
          publicState: pub,
          status: 'active',
          version: room.version + 1,
          updatedAt: serverTimestamp(),
        });
        return;
      }

      const next = applyMtPassTurn(state, seat, { deferRoundEnd: true });
      const pub = extractDominoPublicState(next);
      if (next.consecutivePasses >= 4) {
        pub.phase = 'awaiting_scoring';
        pub.scoringWinnerSeat = null;
        pub.scoringBlocked = true;
        pub.statusNote = 'Round blocked — tallying remaining pips!';
      }
      tx.update(roomRef(roomCode), {
        publicState: pub,
        status: 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${DOMINO_ROOMS}/${roomCode}`);
  }
}
