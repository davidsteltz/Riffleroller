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
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import type { PlayingCard } from './decks';
import {
  EUCHRE_SEAT_ORDER,
  createEuchreMatch,
  dealEuchreHand,
  decideBotBid1,
  decideBotBid2,
  decideBotDiscard,
  decideBotPlay,
  getEffectiveSuit,
  getLegalPlays,
  getOppositeTeam,
  getPartnerSeat,
  getSeatTeam,
  getTrickWinningPlay,
  nextActiveSeat,
  nextSeat,
  sortEuchreHand,
  type EuchreHandSummary,
  type EuchreSeat,
  type EuchreSuit,
  type EuchreTeam,
  type EuchreTrickPlay,
  type HandOutcomeKind,
} from './euchreEngine';
import {
  clampStatusNote,
  computeMemberUids,
  findUserSeat,
  generateRoomCode,
  getLiveTeamLabel,
  hydrateEuchreStateForSeat,
  isValidRoomCodeFormat,
  makeBotSeatSlot,
  normalizeRoomCode,
  sanitizePublicCallouts,
  toPublicEuchreState,
  type LiveEuchrePublicState,
  type LiveEuchreRoomDoc,
  type LiveEuchreSeatDoc,
  type LiveRoomVisibility,
  type LiveSeatSlot,
} from './liveEuchreModel';
import { sanitizeDisplayName, type ParlorUserIdentity } from './parlorAuth';

function isPermissionDenied(error: unknown): boolean {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = String((error as { code?: string }).code ?? '');
    return code === 'permission-denied' || code.includes('permission-denied');
  }
  return false;
}

function getTimeMillis(value: unknown): number {
  if (
    typeof value === 'object' &&
    value !== null &&
    'toMillis' in value &&
    typeof (value as { toMillis?: unknown }).toMillis === 'function'
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }
  return 0;
}

function seatName(seats: Record<EuchreSeat, LiveSeatSlot>, seat: EuchreSeat): string {
  return seats[seat]?.displayName ?? seat;
}

function ensureTrickWinnerSummary(
  pub: LiveEuchrePublicState,
  seats: Record<EuchreSeat, LiveSeatSlot>
): {
  scores: Record<EuchreTeam, number>;
  summary: EuchreHandSummary;
  matchWinner: EuchreTeam | null;
} {
  const makerTeam: EuchreTeam = pub.makerTeam ?? 'us';
  const defenderTeam = getOppositeTeam(makerTeam);
  const makerTricks = pub.tricksWon[makerTeam];
  const isAlone = pub.aloneSeat !== null;

  const makerLabel = getLiveTeamLabel(makerTeam, seats);
  const defenderLabel = getLiveTeamLabel(defenderTeam, seats);

  let awardedTeam: EuchreTeam;
  let pointsAwarded: number;
  let outcome: HandOutcomeKind;
  let headline: string;
  let detail: string;

  if (makerTricks === 5) {
    awardedTeam = makerTeam;
    if (isAlone) {
      pointsAwarded = 4;
      outcome = 'lone_march';
      headline = `${makerLabel} — Lone March (+4)`;
      detail = `${seatName(seats, pub.aloneSeat!)} swept all 5 tricks alone in ${pub.trump}.`;
    } else {
      pointsAwarded = 2;
      outcome = 'march';
      headline = `${makerLabel} — March (+2)`;
      detail = `${makerLabel} swept all 5 tricks in ${pub.trump}.`;
    }
  } else if (makerTricks >= 3) {
    awardedTeam = makerTeam;
    pointsAwarded = 1;
    outcome = 'point';
    headline = `${makerLabel} Made Trump (+1)`;
    detail = `${makerLabel} took ${makerTricks} of 5 tricks in ${pub.trump}.`;
  } else {
    awardedTeam = defenderTeam;
    pointsAwarded = 2;
    outcome = 'euchre';
    headline = `${defenderLabel} Scored a Euchre (+2)`;
    detail = `${makerLabel} called ${pub.trump} but only managed ${makerTricks} trick${
      makerTricks === 1 ? '' : 's'
    }.`;
  }

  const nextScores: Record<EuchreTeam, number> = {
    ...pub.scores,
    [awardedTeam]: pub.scores[awardedTeam] + pointsAwarded,
  };

  const matchWinner: EuchreTeam | null =
    nextScores.us >= pub.options.targetScore
      ? 'us'
      : nextScores.them >= pub.options.targetScore
        ? 'them'
        : null;

  const summary: EuchreHandSummary = {
    handNumber: pub.handNumber,
    dealer: pub.dealer,
    trump: pub.trump,
    makerTeam,
    makerSeat: pub.makerSeat,
    alone: isAlone,
    tricksWon: { ...pub.tricksWon },
    awardedTeam,
    pointsAwarded,
    outcome,
    headline,
    detail,
  };

  return { scores: nextScores, summary, matchWinner };
}

export async function createLiveEuchreRoom(
  identity: ParlorUserIdentity,
  options: { stickTheDealer: boolean; visibility: LiveRoomVisibility }
): Promise<string> {
  let chosenCode = '';
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = generateRoomCode(5);
    try {
      const existing = await getDoc(doc(db, 'rooms', candidate));
      if (!existing.exists()) {
        chosenCode = candidate;
        break;
      }
    } catch (err) {
      if (isPermissionDenied(err)) {
        handleFirestoreError(err, OperationType.GET, `rooms/${candidate}`);
      }
      throw err;
    }
  }

  if (!chosenCode) {
    throw new Error('Could not reserve an unused parlor room code. Please try again.');
  }

  const cleanName = sanitizeDisplayName(identity.displayName);
  const seats: Record<EuchreSeat, LiveSeatSlot> = {
    south: {
      uid: identity.uid,
      displayName: cleanName,
      isBot: false,
      accountKind: identity.accountKind,
    },
    west: makeBotSeatSlot('west'),
    north: makeBotSeatSlot('north'),
    east: makeBotSeatSlot('east'),
  };

  const initialMatch = createEuchreMatch({
    options: { stickTheDealer: options.stickTheDealer, targetScore: 10 },
    initialDealer: 'east',
  });
  const firstBidder = nextSeat(initialMatch.dealer);
  const liveInitialState = {
    ...initialMatch,
    statusNote: clampStatusNote(
      `${seatName(seats, initialMatch.dealer)} dealt. ${seatName(seats, firstBidder)} to bid on ${
        initialMatch.upcard?.name ?? 'the turn-up'
      }.`
    ),
  };

  const publicState = toPublicEuchreState(liveInitialState);
  const roomRef = doc(db, 'rooms', chosenCode);
  const batch = writeBatch(db);

  batch.set(roomRef, {
    roomCode: chosenCode,
    gameType: 'euchre',
    hostUid: identity.uid,
    status: 'active',
    visibility: options.visibility,
    memberUids: [identity.uid],
    seats,
    version: 1,
    publicState,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  for (const seat of EUCHRE_SEAT_ORDER) {
    const seatRef = doc(db, 'rooms', chosenCode, 'seats', seat);
    batch.set(seatRef, {
      roomId: chosenCode,
      seat,
      ownerUid: seat === 'south' ? identity.uid : null,
      hand: liveInitialState.hands[seat],
      kitty: seat === liveInitialState.dealer ? liveInitialState.kitty.slice(0, 4) : [],
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.CREATE, `rooms/${chosenCode}`);
    }
    throw err;
  }

  return chosenCode;
}

export async function getLiveEuchreRoom(rawCode: string): Promise<LiveEuchreRoomDoc | null> {
  const code = normalizeRoomCode(rawCode);
  if (!isValidRoomCodeFormat(code)) return null;
  const path = `rooms/${code}`;
  try {
    const snap = await getDoc(doc(db, 'rooms', code));
    if (!snap.exists()) return null;
    return snap.data() as LiveEuchreRoomDoc;
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.GET, path);
    }
    throw err;
  }
}

export async function fetchOpenEuchreRooms(): Promise<LiveEuchreRoomDoc[]> {
  try {
    const q = query(
      collection(db, 'rooms'),
      where('visibility', '==', 'open'),
      limit(12)
    );
    const snap = await getDocs(q);
    const rooms = snap.docs
      .map((d) => d.data() as LiveEuchreRoomDoc)
      .filter((room) => room.status !== 'finished');
    rooms.sort((a, b) => getTimeMillis(b.updatedAt) - getTimeMillis(a.updatedAt));
    return rooms.slice(0, 8);
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.LIST, 'rooms');
    }
    throw err;
  }
}

export function subscribeLiveEuchreRoom(
  rawRoomCode: string,
  myUid: string | null,
  callbacks: {
    onRoom: (room: LiveEuchreRoomDoc | null) => void;
    onSeats: (seatDocs: Partial<Record<EuchreSeat, LiveEuchreSeatDoc | null>>) => void;
    onError?: (error: Error) => void;
  }
): () => void {
  const roomCode = normalizeRoomCode(rawRoomCode);
  if (!isValidRoomCodeFormat(roomCode)) {
    callbacks.onRoom(null);
    return () => {};
  }

  let closed = false;
  let lastRoom: LiveEuchreRoomDoc | null = null;
  const seatUnsubs = new Map<EuchreSeat, () => void>();
  const seatRetryTimers = new Map<EuchreSeat, ReturnType<typeof setTimeout>>();
  const seatRetryCounts = new Map<EuchreSeat, number>();
  let seatDocsMap: Partial<Record<EuchreSeat, LiveEuchreSeatDoc | null>> = {};

  const clearSeatRetry = (seat: EuchreSeat) => {
    const timer = seatRetryTimers.get(seat);
    if (timer !== undefined) {
      clearTimeout(timer);
      seatRetryTimers.delete(seat);
    }
  };

  const syncSeatListeners = (room: LiveEuchreRoomDoc | null) => {
    lastRoom = room;
    const needed = new Set<EuchreSeat>();
    if (room && myUid) {
      const mySeat = findUserSeat(room.seats, myUid);
      if (mySeat) needed.add(mySeat);
      if (room.hostUid === myUid) {
        for (const seat of EUCHRE_SEAT_ORDER) {
          if (room.seats[seat]?.uid === null) {
            needed.add(seat);
          }
        }
      }
    }

    let mapChanged = false;
    for (const [seat, unsub] of Array.from(seatUnsubs.entries())) {
      if (!needed.has(seat)) {
        clearSeatRetry(seat);
        seatRetryCounts.delete(seat);
        unsub();
        seatUnsubs.delete(seat);
        if (seat in seatDocsMap) {
          const next = { ...seatDocsMap };
          delete next[seat];
          seatDocsMap = next;
          mapChanged = true;
        }
      }
    }

    for (const seat of Array.from(seatRetryTimers.keys())) {
      if (!needed.has(seat)) {
        clearSeatRetry(seat);
        seatRetryCounts.delete(seat);
      }
    }

    if (mapChanged && !closed) {
      callbacks.onSeats(seatDocsMap);
    }

    for (const seat of needed) {
      if (seatUnsubs.has(seat)) continue;
      clearSeatRetry(seat);
      const seatPath = `rooms/${roomCode}/seats/${seat}`;
      const unsub = onSnapshot(
        doc(db, 'rooms', roomCode, 'seats', seat),
        (snap) => {
          if (closed) return;
          seatRetryCounts.delete(seat);
          seatDocsMap = {
            ...seatDocsMap,
            [seat]: snap.exists() ? (snap.data() as LiveEuchreSeatDoc) : null,
          };
          callbacks.onSeats(seatDocsMap);
        },
        (err) => {
          if (closed) return;
          // Firestore permanently cancels errored listeners; remove so we can re-attach cleanly
          seatUnsubs.get(seat)?.();
          seatUnsubs.delete(seat);

          const attempts = (seatRetryCounts.get(seat) ?? 0) + 1;
          seatRetryCounts.set(seat, attempts);
          if (isPermissionDenied(err)) {
            console.warn(`Seat listener rejected for ${seatPath} (attempt ${attempts}):`, err);
          }

          if (attempts <= 3) {
            clearSeatRetry(seat);
            const timer = setTimeout(() => {
              seatRetryTimers.delete(seat);
              if (!closed && lastRoom) {
                syncSeatListeners(lastRoom);
              }
            }, 900 * attempts);
            seatRetryTimers.set(seat, timer);
          } else {
            callbacks.onError?.(err);
          }
        }
      );
      seatUnsubs.set(seat, unsub);
    }
  };

  const unsubRoom = onSnapshot(
    doc(db, 'rooms', roomCode),
    (snap) => {
      if (closed) return;
      // Do not kick players out on a transient empty cache snapshot before server responds
      if (!snap.exists() && snap.metadata.fromCache) return;
      const room = snap.exists() ? (snap.data() as LiveEuchreRoomDoc) : null;
      syncSeatListeners(room);
      callbacks.onRoom(room);
    },
    (err) => {
      if (closed) return;
      callbacks.onError?.(err);
    }
  );

  return () => {
    closed = true;
    unsubRoom();
    for (const timer of seatRetryTimers.values()) {
      clearTimeout(timer);
    }
    seatRetryTimers.clear();
    seatRetryCounts.clear();
    for (const unsub of seatUnsubs.values()) {
      unsub();
    }
    seatUnsubs.clear();
  };
}

export async function claimSeatInRoom(
  rawCode: string,
  targetSeat: EuchreSeat,
  identity: ParlorUserIdentity
): Promise<void> {
  const roomCode = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'rooms', roomCode);
  const cleanName = sanitizeDisplayName(identity.displayName);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) {
        throw new Error(`Room ${roomCode} was not found.`);
      }
      const room = snap.data() as LiveEuchreRoomDoc;
      if (room.status === 'finished') {
        throw new Error('This parlor table has already closed.');
      }

      const oldSeat = findUserSeat(room.seats, identity.uid);
      if (oldSeat === targetSeat) {
        return;
      }

      const targetSlot = room.seats[targetSeat];
      if (targetSlot.uid !== null && targetSlot.uid !== identity.uid) {
        throw new Error(`${targetSlot.displayName} is already seated there.`);
      }

      const nextSeats: Record<EuchreSeat, LiveSeatSlot> = {
        ...room.seats,
        [targetSeat]: {
          uid: identity.uid,
          displayName: cleanName,
          isBot: false,
          accountKind: identity.accountKind,
        },
      };
      if (oldSeat) {
        nextSeats[oldSeat] = makeBotSeatSlot(oldSeat);
      }

      const nextMemberUids = computeMemberUids(nextSeats);

      tx.update(roomRef, {
        seats: nextSeats,
        memberUids: nextMemberUids,
        hostUid: room.hostUid,
        status: 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });

      tx.update(doc(db, 'rooms', roomCode, 'seats', targetSeat), {
        ownerUid: identity.uid,
        updatedAt: serverTimestamp(),
      });

      if (oldSeat) {
        tx.update(doc(db, 'rooms', roomCode, 'seats', oldSeat), {
          ownerUid: null,
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.UPDATE, `rooms/${roomCode}`);
    }
    throw err;
  }
}

export async function syncSeatIdentityInLiveEuchreRoom(
  rawCode: string,
  identity: ParlorUserIdentity
): Promise<boolean> {
  const roomCode = normalizeRoomCode(rawCode);
  if (!isValidRoomCodeFormat(roomCode)) return false;
  const roomRef = doc(db, 'rooms', roomCode);
  const cleanName = sanitizeDisplayName(identity.displayName);

  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return false;
      const room = snap.data() as LiveEuchreRoomDoc;
      if (room.status === 'finished') return false;

      const mySeat = findUserSeat(room.seats, identity.uid);
      if (!mySeat) return false;
      const currentSlot = room.seats[mySeat];
      if (
        currentSlot.displayName === cleanName &&
        currentSlot.accountKind === identity.accountKind
      ) {
        return false;
      }

      const nextSeats: Record<EuchreSeat, LiveSeatSlot> = {
        ...room.seats,
        [mySeat]: {
          ...currentSlot,
          displayName: cleanName,
          accountKind: identity.accountKind,
        },
      };

      tx.update(roomRef, {
        seats: nextSeats,
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
      return true;
    });
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.UPDATE, `rooms/${roomCode}`);
    }
    throw err;
  }
}

export async function leaveLiveEuchreRoom(rawCode: string, myUid: string): Promise<void> {
  const roomCode = normalizeRoomCode(rawCode);
  if (!isValidRoomCodeFormat(roomCode)) return;
  const roomRef = doc(db, 'rooms', roomCode);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as LiveEuchreRoomDoc;
      const mySeat = findUserSeat(room.seats, myUid);
      if (!mySeat) return;

      const nextSeats: Record<EuchreSeat, LiveSeatSlot> = {
        ...room.seats,
        [mySeat]: makeBotSeatSlot(mySeat),
      };
      const nextMemberUids = computeMemberUids(nextSeats);
      const nextHostUid =
        room.hostUid === myUid ? (nextMemberUids[0] ?? room.hostUid) : room.hostUid;
      const nextStatus = nextMemberUids.length === 0 ? 'finished' : room.status;

      tx.update(roomRef, {
        seats: nextSeats,
        memberUids: nextMemberUids,
        hostUid: nextHostUid,
        status: nextStatus,
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });

      tx.update(doc(db, 'rooms', roomCode, 'seats', mySeat), {
        ownerUid: null,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.UPDATE, `rooms/${roomCode}`);
    }
    throw err;
  }
}

export async function claimHostInRoom(rawCode: string, myUid: string): Promise<void> {
  const roomCode = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'rooms', roomCode);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as LiveEuchreRoomDoc;
      if (room.status === 'finished') return;
      if (!room.memberUids.includes(myUid) || room.hostUid === myUid) return;
      tx.update(roomRef, {
        hostUid: myUid,
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.UPDATE, `rooms/${roomCode}`);
    }
    throw err;
  }
}

export async function toggleLiveRoomVisibility(
  rawCode: string,
  visibility: LiveRoomVisibility
): Promise<void> {
  const roomCode = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'rooms', roomCode);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as LiveEuchreRoomDoc;
      if (room.status === 'finished' || room.visibility === visibility) return;
      tx.update(roomRef, {
        visibility,
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.UPDATE, `rooms/${roomCode}`);
    }
    throw err;
  }
}

export async function updateLiveStickTheDealer(
  rawCode: string,
  _expectedVersion: number,
  stickTheDealer: boolean
): Promise<boolean> {
  const roomCode = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'rooms', roomCode);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return false;
      const room = snap.data() as LiveEuchreRoomDoc;
      if (room.status === 'finished') return false;
      if (room.publicState.options.stickTheDealer === stickTheDealer) return false;
      const nextPub: LiveEuchrePublicState = {
        ...room.publicState,
        options: {
          ...room.publicState.options,
          stickTheDealer,
        },
      };
      tx.update(roomRef, {
        publicState: nextPub,
        status: room.status,
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
      return true;
    });
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.UPDATE, `rooms/${roomCode}`);
    }
    throw err;
  }
}

export async function submitLiveBid1(
  rawCode: string,
  myUid: string,
  _expectedVersion: number,
  seat: EuchreSeat,
  action: { type: 'pass' } | { type: 'order_up'; alone?: boolean }
): Promise<boolean> {
  const roomCode = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'rooms', roomCode);

  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return false;
      const room = snap.data() as LiveEuchreRoomDoc;
      if (room.status === 'finished') return false;
      const pub = room.publicState;
      if (pub.phase !== 'bidding_r1' || pub.turnSeat !== seat || !pub.upcard) return false;

      const slot = room.seats[seat];
      const canAct = slot.uid === myUid || (slot.uid === null && room.hostUid === myUid);
      if (!canAct) return false;

      if (action.type === 'order_up') {
        const upcard = pub.upcard;
        const trump = upcard.suit as EuchreSuit;
        const alone = Boolean(action.alone);
        const makerTeam = getSeatTeam(seat);
        const sittingOutSeat = alone ? getPartnerSeat(seat) : null;
        const actorName = seatName(room.seats, seat);
        const dealerName = seatName(room.seats, pub.dealer);
        const isSelf = seat === pub.dealer;

        const nextCallouts = sanitizePublicCallouts({
          ...pub.callouts,
          [seat]: `${isSelf ? 'Pick up' : 'Order up'} ${upcard.suit}${alone ? ' · Alone' : ''}`,
        });

        const nextPub: LiveEuchrePublicState = {
          ...pub,
          phase: 'dealer_discard',
          turnSeat: pub.dealer,
          trump,
          makerTeam,
          makerSeat: seat,
          aloneSeat: alone ? seat : null,
          sittingOutSeat,
          upcard: null,
          orderedUpcard: upcard,
          handCounts: {
            ...pub.handCounts,
            [pub.dealer]: (pub.handCounts[pub.dealer] ?? 5) + 1,
          },
          statusNote: clampStatusNote(
            isSelf
              ? `${actorName} picked up ${upcard.name}${alone ? ' (going alone)' : ''} and must discard 1 card.`
              : `${actorName} ordered ${upcard.name} up to ${dealerName}${
                  alone ? ' (going alone)' : ''
                }. ${dealerName} to discard.`
          ),
          callouts: nextCallouts,
        };

        tx.update(roomRef, {
          publicState: nextPub,
          status: 'active',
          version: room.version + 1,
          updatedAt: serverTimestamp(),
        });
        return true;
      }

      const nextCallouts = sanitizePublicCallouts({
        ...pub.callouts,
        [seat]: 'Pass',
      });
      const nextPassCount = pub.biddingPassCount + 1;

      if (nextPassCount >= 4) {
        const turnedDownSuit = pub.upcard.suit as EuchreSuit;
        const firstR2 = nextSeat(pub.dealer);
        const nextPub: LiveEuchrePublicState = {
          ...pub,
          phase: 'bidding_r2',
          turnSeat: firstR2,
          turnedDownSuit,
          upcard: null,
          orderedUpcard: null,
          kittyCount: Math.min(4, (pub.kittyCount ?? 3) + 1),
          biddingPassCount: 0,
          statusNote: clampStatusNote(
            `Everyone passed on ${turnedDownSuit}. ${seatName(
              room.seats,
              firstR2
            )} may name another trump suit.`
          ),
          callouts: nextCallouts,
        };
        tx.update(roomRef, {
          publicState: nextPub,
          status: 'active',
          version: room.version + 1,
          updatedAt: serverTimestamp(),
        });
        return true;
      }

      const upcoming = nextSeat(seat);
      const nextPub: LiveEuchrePublicState = {
        ...pub,
        turnSeat: upcoming,
        biddingPassCount: nextPassCount,
        statusNote: clampStatusNote(
          `${seatName(room.seats, seat)} passed. ${seatName(room.seats, upcoming)} to bid.`
        ),
        callouts: nextCallouts,
      };
      tx.update(roomRef, {
        publicState: nextPub,
        status: 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
      return true;
    });
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.UPDATE, `rooms/${roomCode}`);
    }
    throw err;
  }
}

export async function submitLiveDealerDiscard(
  rawCode: string,
  myUid: string,
  _expectedVersion: number,
  seat: EuchreSeat,
  cardId: string
): Promise<boolean> {
  const roomCode = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'rooms', roomCode);
  const seatRef = doc(db, 'rooms', roomCode, 'seats', seat);

  try {
    return await runTransaction(db, async (tx) => {
      const [roomSnap, seatSnap] = await Promise.all([tx.get(roomRef), tx.get(seatRef)]);
      if (!roomSnap.exists() || !seatSnap.exists()) return false;
      const room = roomSnap.data() as LiveEuchreRoomDoc;
      const seatDoc = seatSnap.data() as LiveEuchreSeatDoc;
      if (room.status === 'finished') return false;

      const pub = room.publicState;
      if (pub.phase !== 'dealer_discard' || pub.turnSeat !== seat || pub.dealer !== seat) return false;

      const slot = room.seats[seat];
      const canAct = slot.uid === myUid || (slot.uid === null && room.hostUid === myUid);
      if (!canAct) return false;

      const fullHand = [...seatDoc.hand];
      if (pub.orderedUpcard && !fullHand.some((c) => c.id === pub.orderedUpcard!.id)) {
        fullHand.push(pub.orderedUpcard);
      }

      const discarded = fullHand.find((c) => c.id === cardId);
      if (!discarded) return false;

      const trimmed = sortEuchreHand(
        fullHand.filter((c) => c.id !== cardId),
        pub.trump
      );
      const nextKitty = [...seatDoc.kitty, discarded].slice(-4);
      const firstLead = nextActiveSeat(pub.dealer, pub.sittingOutSeat);

      const nextPub: LiveEuchrePublicState = {
        ...pub,
        phase: 'playing',
        turnSeat: firstLead,
        orderedUpcard: null,
        handCounts: {
          ...pub.handCounts,
          [seat]: trimmed.length,
        },
        kittyCount: nextKitty.length,
        statusNote: clampStatusNote(
          `${pub.trump} is trump${
            pub.aloneSeat ? ` (${seatName(room.seats, pub.aloneSeat)} going alone)` : ''
          }. ${seatName(room.seats, firstLead)} leads Trick 1.`
        ),
      };

      tx.update(roomRef, {
        publicState: nextPub,
        status: 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
      tx.update(seatRef, {
        hand: trimmed,
        kitty: nextKitty,
        updatedAt: serverTimestamp(),
      });
      return true;
    });
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.UPDATE, `rooms/${roomCode}/seats/${seat}`);
    }
    throw err;
  }
}

export async function submitLiveBid2(
  rawCode: string,
  myUid: string,
  _expectedVersion: number,
  seat: EuchreSeat,
  action: { type: 'pass' } | { type: 'call'; suit: EuchreSuit; alone?: boolean }
): Promise<boolean> {
  const roomCode = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'rooms', roomCode);

  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return false;
      const room = snap.data() as LiveEuchreRoomDoc;
      if (room.status === 'finished') return false;
      const pub = room.publicState;
      if (pub.phase !== 'bidding_r2' || pub.turnSeat !== seat) return false;

      const slot = room.seats[seat];
      const canAct = slot.uid === myUid || (slot.uid === null && room.hostUid === myUid);
      if (!canAct) return false;

      if (action.type === 'call') {
        if (action.suit === pub.turnedDownSuit) return false;
        const trump = action.suit;
        const alone = Boolean(action.alone);
        const makerTeam = getSeatTeam(seat);
        const sittingOutSeat = alone ? getPartnerSeat(seat) : null;
        const firstLead = nextActiveSeat(pub.dealer, sittingOutSeat);

        const nextCallouts = sanitizePublicCallouts({
          ...pub.callouts,
          [seat]: `${trump}${alone ? ' · Alone' : ''}`,
        });

        const nextPub: LiveEuchrePublicState = {
          ...pub,
          phase: 'playing',
          turnSeat: firstLead,
          trump,
          makerTeam,
          makerSeat: seat,
          aloneSeat: alone ? seat : null,
          sittingOutSeat,
          statusNote: clampStatusNote(
            `${seatName(room.seats, seat)} called ${trump}${alone ? ' alone' : ''}. ${seatName(
              room.seats,
              firstLead
            )} leads Trick 1.`
          ),
          callouts: nextCallouts,
        };
        tx.update(roomRef, {
          publicState: nextPub,
          status: 'active',
          version: room.version + 1,
          updatedAt: serverTimestamp(),
        });
        return true;
      }

      if (seat === pub.dealer && pub.options.stickTheDealer) {
        return false;
      }

      const nextCallouts = sanitizePublicCallouts({
        ...pub.callouts,
        [seat]: 'Pass',
      });
      const nextPassCount = pub.biddingPassCount + 1;

      if (nextPassCount >= 4) {
        const nextDealer = nextSeat(pub.dealer);
        const summary: EuchreHandSummary = {
          handNumber: pub.handNumber,
          dealer: pub.dealer,
          trump: null,
          makerTeam: null,
          makerSeat: null,
          alone: false,
          tricksWon: { us: 0, them: 0 },
          awardedTeam: null,
          pointsAwarded: 0,
          outcome: 'misdeal',
          headline: 'Passed Around — Throw-In',
          detail: `All four seats passed in Round 2. Deal passes to ${seatName(
            room.seats,
            nextDealer
          )}.`,
        };
        const nextPub: LiveEuchrePublicState = {
          ...pub,
          phase: 'hand_complete',
          lastHandSummary: summary,
          statusNote: clampStatusNote(summary.headline),
          callouts: nextCallouts,
        };
        tx.update(roomRef, {
          publicState: nextPub,
          status: 'active',
          version: room.version + 1,
          updatedAt: serverTimestamp(),
        });
        return true;
      }

      const upcoming = nextSeat(seat);
      const nextPub: LiveEuchrePublicState = {
        ...pub,
        turnSeat: upcoming,
        biddingPassCount: nextPassCount,
        statusNote: clampStatusNote(
          `${seatName(room.seats, seat)} passed. ${seatName(room.seats, upcoming)} to call${
            upcoming === pub.dealer && pub.options.stickTheDealer ? ' (Stick the Dealer)' : ''
          }.`
        ),
        callouts: nextCallouts,
      };
      tx.update(roomRef, {
        publicState: nextPub,
        status: 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
      return true;
    });
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.UPDATE, `rooms/${roomCode}`);
    }
    throw err;
  }
}

export async function submitLiveCardPlay(
  rawCode: string,
  myUid: string,
  _expectedVersion: number,
  seat: EuchreSeat,
  cardId: string
): Promise<boolean> {
  const roomCode = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'rooms', roomCode);
  const seatRef = doc(db, 'rooms', roomCode, 'seats', seat);

  try {
    return await runTransaction(db, async (tx) => {
      const [roomSnap, seatSnap] = await Promise.all([tx.get(roomRef), tx.get(seatRef)]);
      if (!roomSnap.exists() || !seatSnap.exists()) return false;
      const room = roomSnap.data() as LiveEuchreRoomDoc;
      const seatDoc = seatSnap.data() as LiveEuchreSeatDoc;
      if (room.status === 'finished') return false;

      const pub = room.publicState;
      if (pub.phase !== 'playing' || pub.turnSeat !== seat || pub.sittingOutSeat === seat) return false;

      const slot = room.seats[seat];
      const canAct = slot.uid === myUid || (slot.uid === null && room.hostUid === myUid);
      if (!canAct) return false;

      const ledSuit =
        pub.currentTrick.length === 0
          ? null
          : getEffectiveSuit(pub.currentTrick[0].card, pub.trump);
      const legal = getLegalPlays(seatDoc.hand, ledSuit, pub.trump);
      const chosen = legal.find((c) => c.id === cardId);
      if (!chosen) return false;

      const remainingHand = sortEuchreHand(
        seatDoc.hand.filter((c) => c.id !== cardId),
        pub.trump
      );
      const nextTrick: EuchreTrickPlay[] = [...pub.currentTrick, { seat, card: chosen }];
      const requiredPlays = pub.sittingOutSeat ? 3 : 4;
      const nextHandCounts = {
        ...pub.handCounts,
        [seat]: remainingHand.length,
      };
      const nextCallouts =
        pub.completedTricksCount === 0 && pub.currentTrick.length === 0 ? {} : pub.callouts;

      if (nextTrick.length < requiredPlays) {
        const nextTurn = nextActiveSeat(seat, pub.sittingOutSeat);
        const nextPub: LiveEuchrePublicState = {
          ...pub,
          turnSeat: nextTurn,
          handCounts: nextHandCounts,
          currentTrick: nextTrick,
          callouts: nextCallouts,
          statusNote: clampStatusNote(
            `${seatName(room.seats, seat)} played ${chosen.name}. ${seatName(
              room.seats,
              nextTurn
            )} to follow.`
          ),
        };
        tx.update(roomRef, {
          publicState: nextPub,
          status: 'active',
          version: room.version + 1,
          updatedAt: serverTimestamp(),
        });
        tx.update(seatRef, {
          hand: remainingHand,
          updatedAt: serverTimestamp(),
        });
        return true;
      }

      const winningPlay = getTrickWinningPlay(nextTrick, pub.trump)!;
      const winningTeam = getSeatTeam(winningPlay.seat);
      const nextTricksWon: Record<EuchreTeam, number> = {
        ...pub.tricksWon,
        [winningTeam]: pub.tricksWon[winningTeam] + 1,
      };

      const nextPub: LiveEuchrePublicState = {
        ...pub,
        phase: 'trick_complete',
        turnSeat: winningPlay.seat,
        handCounts: nextHandCounts,
        currentTrick: nextTrick,
        lastTrickWinner: winningPlay.seat,
        tricksWon: nextTricksWon,
        callouts: nextCallouts,
        statusNote: clampStatusNote(
          `${seatName(room.seats, winningPlay.seat)} took Trick ${
            pub.completedTricksCount + 1
          } with ${winningPlay.card.name}.`
        ),
      };

      tx.update(roomRef, {
        publicState: nextPub,
        status: 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
      tx.update(seatRef, {
        hand: remainingHand,
        updatedAt: serverTimestamp(),
      });
      return true;
    });
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.UPDATE, `rooms/${roomCode}/seats/${seat}`);
    }
    throw err;
  }
}

export async function advanceLiveTrickOrHand(
  rawCode: string,
  myUid: string,
  _expectedVersion: number,
  forceNewMatch = false
): Promise<boolean> {
  const roomCode = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'rooms', roomCode);

  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return false;
      const room = snap.data() as LiveEuchreRoomDoc;
      if (room.status === 'finished') return false;
      const pub = room.publicState;

      // 1. Collect trick (allowed by host OR trick winner since turnSeat === lastTrickWinner)
      if (!forceNewMatch && pub.phase === 'trick_complete' && pub.lastTrickWinner) {
        const canCollect =
          room.hostUid === myUid ||
          (room.memberUids.includes(myUid) && room.seats[pub.turnSeat]?.uid === myUid);
        if (!canCollect) return false;

        const nextCompletedCount = pub.completedTricksCount + 1;
        if (nextCompletedCount < 5) {
          const nextPub: LiveEuchrePublicState = {
            ...pub,
            phase: 'playing',
            currentTrick: [],
            completedTricksCount: nextCompletedCount,
            turnSeat: pub.lastTrickWinner,
            statusNote: clampStatusNote(
              `${seatName(room.seats, pub.lastTrickWinner)} leads Trick ${nextCompletedCount + 1}.`
            ),
          };
          tx.update(roomRef, {
            publicState: nextPub,
            status: 'active',
            version: room.version + 1,
            updatedAt: serverTimestamp(),
          });
          return true;
        }

        const { scores, summary, matchWinner } = ensureTrickWinnerSummary(pub, room.seats);
        const nextPub: LiveEuchrePublicState = {
          ...pub,
          phase: matchWinner ? 'match_complete' : 'hand_complete',
          currentTrick: [],
          completedTricksCount: 5,
          scores,
          lastHandSummary: summary,
          matchWinner,
          statusNote: clampStatusNote(summary.headline),
        };
        tx.update(roomRef, {
          publicState: nextPub,
          status: 'active',
          version: room.version + 1,
          updatedAt: serverTimestamp(),
        });
        return true;
      }

      // 2. Deal next hand or fresh match (Host only because all 4 seat docs receive fresh cards)
      if (room.hostUid !== myUid) return false;
      if (!forceNewMatch && pub.phase !== 'hand_complete' && pub.phase !== 'match_complete') return false;

      const isMatchReset = forceNewMatch || pub.phase === 'match_complete';
      const dealt = isMatchReset
        ? createEuchreMatch({
            options: pub.options,
            initialDealer: 'east',
          })
        : dealEuchreHand(hydrateEuchreStateForSeat(pub, {}), {
            dealer: nextSeat(pub.dealer),
            handNumber: pub.handNumber + 1,
          });

      const firstBidder = nextSeat(dealt.dealer);
      const nextPub = toPublicEuchreState({
        ...dealt,
        scores: isMatchReset ? { us: 0, them: 0 } : pub.scores,
        lastHandSummary: isMatchReset ? null : pub.lastHandSummary,
        matchWinner: null,
        statusNote: `${seatName(room.seats, dealt.dealer)} dealt. ${seatName(
          room.seats,
          firstBidder
        )} to bid on ${dealt.upcard?.name ?? 'the turn-up'}.`,
      });

      tx.update(roomRef, {
        publicState: nextPub,
        status: 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });

      for (const seat of EUCHRE_SEAT_ORDER) {
        tx.update(doc(db, 'rooms', roomCode, 'seats', seat), {
          hand: dealt.hands[seat],
          kitty: seat === dealt.dealer ? dealt.kitty.slice(0, 4) : [],
          updatedAt: serverTimestamp(),
        });
      }
      return true;
    });
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.UPDATE, `rooms/${roomCode}`);
    }
    throw err;
  }
}

export async function runHostBotStep(
  room: LiveEuchreRoomDoc,
  seatDocs: Partial<Record<EuchreSeat, LiveEuchreSeatDoc | null>>,
  myUid: string
): Promise<'acted' | 'skipped'> {
  if (room.hostUid !== myUid || room.status === 'finished') return 'skipped';
  const pub = room.publicState;

  if (pub.phase === 'trick_complete') {
    const acted = await advanceLiveTrickOrHand(room.roomCode, myUid, room.version, false);
    return acted ? 'acted' : 'skipped';
  }

  const turnSeat = pub.turnSeat;
  const slot = room.seats[turnSeat];
  if (!slot || slot.uid !== null) return 'skipped';

  const seatDoc = seatDocs[turnSeat];
  if (!seatDoc) return 'skipped';

  const localState = hydrateEuchreStateForSeat(pub, seatDocs);

  if (pub.phase === 'bidding_r1') {
    const decision = decideBotBid1(localState, turnSeat);
    const acted = await submitLiveBid1(room.roomCode, myUid, room.version, turnSeat, decision);
    return acted ? 'acted' : 'skipped';
  }

  if (pub.phase === 'dealer_discard') {
    const drop = decideBotDiscard(localState.hands[turnSeat], pub.trump);
    const acted = await submitLiveDealerDiscard(room.roomCode, myUid, room.version, turnSeat, drop.id);
    return acted ? 'acted' : 'skipped';
  }

  if (pub.phase === 'bidding_r2') {
    const decision = decideBotBid2(localState, turnSeat);
    const acted = await submitLiveBid2(room.roomCode, myUid, room.version, turnSeat, decision);
    return acted ? 'acted' : 'skipped';
  }

  if (pub.phase === 'playing') {
    const card = decideBotPlay(localState, turnSeat);
    const acted = await submitLiveCardPlay(room.roomCode, myUid, room.version, turnSeat, card.id);
    return acted ? 'acted' : 'skipped';
  }

  return 'skipped';
}
