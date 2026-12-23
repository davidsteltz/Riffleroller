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
import {
  ENVIDO_CALL_LABELS,
  TRUCO_LEVEL_LABELS,
  TRUCO_SEAT_ORDER_2V2,
  advanceTrucoTrick,
  calculateEnvidoScore,
  callTrucoEnvido,
  callTrucoFlor,
  callTrucoStake,
  computeFaltaEnvidoPoints,
  createTrucoMatch,
  dealTrucoHand,
  foldTrucoHand,
  getTrucoSeats,
  getTrucoSeatTeam,
  playTrucoCard,
  respondTrucoEnvido,
  respondTrucoStake,
  type TrucoCallType,
  type TrucoOptions,
  type TrucoSeat,
  type TrucoState,
  type TrucoTeam,
} from './trucoEngine';
import {
  clampStatusNote,
  computeTrucoMemberUids,
  findTrucoUserSeat,
  generateRoomCode,
  hydrateTrucoStateForSeat,
  isValidRoomCodeFormat,
  makeTrucoBotSeatSlot,
  normalizeRoomCode,
  toPublicTrucoState,
  type LiveTrucoRoomDoc,
  type LiveTrucoSeatDoc,
} from './liveTrucoModel';
import type { LiveRoomVisibility, LiveSeatSlot } from './liveEuchreModel';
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

function resolveRevealedEnvido(
  state: TrucoState,
  reveals: Partial<Record<TrucoSeat, number>>
): TrucoState {
  if (!state.envido) return state;
  const seats = getTrucoSeats(state.options.format);
  const manoIdx = seats.indexOf(state.mano);
  let bestScore = -1;
  let bestDist = 999;
  let winnerSeat: TrucoSeat = state.mano;

  for (const seat of seats) {
    const val = reveals[seat] ?? -1;
    const dist = (seats.indexOf(seat) - manoIdx + seats.length) % seats.length;
    if (val > bestScore || (val === bestScore && dist < bestDist)) {
      bestScore = val;
      bestDist = dist;
      winnerSeat = seat;
    }
  }

  const winnerTeam = getTrucoSeatTeam(winnerSeat, state.options.format);
  const pointsAwarded = state.envido.isFalta
    ? computeFaltaEnvidoPoints(state.scores, state.options.targetScore)
    : (state.envido.acceptPoints ?? 2);

  const target = state.options.targetScore;
  const nextScores: Record<TrucoTeam, number> = {
    us: Math.min(target, state.scores.us + (winnerTeam === 'us' ? pointsAwarded : 0)),
    them: Math.min(target, state.scores.them + (winnerTeam === 'them' ? pointsAwarded : 0)),
  };
  const matchWinner: TrucoTeam | null =
    nextScores.us >= target ? 'us' : nextScores.them >= target ? 'them' : null;

  return {
    ...state,
    phase: matchWinner ? 'match_complete' : 'playing',
    responseTeam: null,
    envidoDone: true,
    scores: nextScores,
    matchWinner,
    envido: {
      ...state.envido,
      resolved: true,
      accepted: true,
      winnerTeam,
      winnerSeat,
      pointsAwarded,
      announcedScores: reveals,
    },
    statusNote: `Quiero! ${winnerTeam === 'us' ? 'Your team' : 'Opponents'} win Envido with ${bestScore} (+${pointsAwarded}).`,
    lastHandSummary: matchWinner
      ? {
          handNumber: state.handNumber,
          envidoNote: `Envido (${bestScore}): ${winnerTeam === 'us' ? 'Us' : 'Them'} +${pointsAwarded}`,
          envidoPoints: pointsAwarded,
          envidoWinner: winnerTeam,
          florNote: null,
          florPoints: 0,
          florWinner: null,
          trucoLevel: state.trucoLevel,
          trucoWinner: null,
          trucoPoints: 0,
          trucoFolded: false,
          tricks: [],
          pointsAwarded: {
            us: winnerTeam === 'us' ? pointsAwarded : 0,
            them: winnerTeam === 'them' ? pointsAwarded : 0,
          },
          scoresAfter: nextScores,
          reason: `Match won on Envido (${nextScores.us}–${nextScores.them})!`,
        }
      : state.lastHandSummary,
  };
}

export async function createLiveTrucoRoom(
  identity: ParlorUserIdentity,
  options: TrucoOptions & { visibility: LiveRoomVisibility }
): Promise<string> {
  let chosenCode = '';
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = generateRoomCode(5);
    try {
      const existing = await getDoc(doc(db, 'trucoRooms', candidate));
      if (!existing.exists()) {
        chosenCode = candidate;
        break;
      }
    } catch (err) {
      if (isPermissionDenied(err)) {
        handleFirestoreError(err, OperationType.GET, `trucoRooms/${candidate}`);
      }
      throw err;
    }
  }

  if (!chosenCode) {
    throw new Error('Could not reserve an unused Truco room code. Please try again.');
  }

  const cleanName = sanitizeDisplayName(identity.displayName);
  const seats: Record<TrucoSeat, LiveSeatSlot> = {
    south: {
      uid: identity.uid,
      displayName: cleanName,
      isBot: false,
      accountKind: identity.accountKind,
    },
    west: makeTrucoBotSeatSlot('west'),
    north: makeTrucoBotSeatSlot('north'),
    east: makeTrucoBotSeatSlot('east'),
  };

  const initialMatch = createTrucoMatch({
    format: options.format,
    targetScore: options.targetScore,
    florEnabled: options.florEnabled,
  });
  const publicState = toPublicTrucoState({
    ...initialMatch,
    statusNote: clampStatusNote(
      `Hand 1 dealt (${options.format}, to ${options.targetScore}). ${
        initialMatch.mano === 'south' ? cleanName : seats[initialMatch.mano].displayName
      } leads.`
    ),
  });

  const batch = writeBatch(db);
  batch.set(doc(db, 'trucoRooms', chosenCode), {
    roomCode: chosenCode,
    gameType: 'truco',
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

  for (const seat of TRUCO_SEAT_ORDER_2V2) {
    batch.set(doc(db, 'trucoRooms', chosenCode, 'seats', seat), {
      roomId: chosenCode,
      seat,
      ownerUid: seat === 'south' ? identity.uid : null,
      hand: initialMatch.hands[seat],
      dealtHand: initialMatch.dealtHands[seat],
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.CREATE, `trucoRooms/${chosenCode}`);
    }
    throw err;
  }

  return chosenCode;
}

export async function getLiveTrucoRoom(rawCode: string): Promise<LiveTrucoRoomDoc | null> {
  const code = normalizeRoomCode(rawCode);
  if (!isValidRoomCodeFormat(code)) return null;
  try {
    const snap = await getDoc(doc(db, 'trucoRooms', code));
    if (!snap.exists()) return null;
    return snap.data() as LiveTrucoRoomDoc;
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.GET, `trucoRooms/${code}`);
    }
    throw err;
  }
}

export async function fetchOpenTrucoRooms(): Promise<LiveTrucoRoomDoc[]> {
  try {
    const q = query(
      collection(db, 'trucoRooms'),
      where('visibility', '==', 'open'),
      limit(12)
    );
    const snap = await getDocs(q);
    const rooms = snap.docs
      .map((d) => d.data() as LiveTrucoRoomDoc)
      .filter((r) => r.status !== 'finished');
    rooms.sort((a, b) => getTimeMillis(b.updatedAt) - getTimeMillis(a.updatedAt));
    return rooms.slice(0, 8);
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.LIST, 'trucoRooms');
    }
    throw err;
  }
}

export function subscribeLiveTrucoRoom(
  rawRoomCode: string,
  myUid: string | null,
  callbacks: {
    onRoom: (room: LiveTrucoRoomDoc | null) => void;
    onSeats: (seatDocs: Partial<Record<TrucoSeat, LiveTrucoSeatDoc | null>>) => void;
    onError?: (error: Error) => void;
  }
): () => void {
  const roomCode = normalizeRoomCode(rawRoomCode);
  if (!isValidRoomCodeFormat(roomCode)) {
    callbacks.onRoom(null);
    return () => {};
  }

  let closed = false;
  let lastRoom: LiveTrucoRoomDoc | null = null;
  const seatUnsubs = new Map<TrucoSeat, () => void>();
  let seatDocsMap: Partial<Record<TrucoSeat, LiveTrucoSeatDoc | null>> = {};

  const syncSeatListeners = (room: LiveTrucoRoomDoc | null) => {
    lastRoom = room;
    const needed = new Set<TrucoSeat>();
    if (room && myUid) {
      const format = room.publicState.options.format;
      const mySeat = findTrucoUserSeat(room.seats, myUid, format);
      if (mySeat) needed.add(mySeat);
      if (room.hostUid === myUid) {
        for (const seat of getTrucoSeats(format)) {
          if (room.seats[seat]?.uid === null) needed.add(seat);
        }
      }
    }

    let changed = false;
    for (const [seat, unsub] of Array.from(seatUnsubs.entries())) {
      if (!needed.has(seat)) {
        unsub();
        seatUnsubs.delete(seat);
        if (seat in seatDocsMap) {
          const next = { ...seatDocsMap };
          delete next[seat];
          seatDocsMap = next;
          changed = true;
        }
      }
    }
    if (changed && !closed) callbacks.onSeats(seatDocsMap);

    for (const seat of needed) {
      if (seatUnsubs.has(seat)) continue;
      const unsub = onSnapshot(
        doc(db, 'trucoRooms', roomCode, 'seats', seat),
        (snap) => {
          if (closed) return;
          seatDocsMap = {
            ...seatDocsMap,
            [seat]: snap.exists() ? (snap.data() as LiveTrucoSeatDoc) : null,
          };
          callbacks.onSeats(seatDocsMap);
        },
        (err) => {
          if (closed) return;
          seatUnsubs.get(seat)?.();
          seatUnsubs.delete(seat);
          if (!isPermissionDenied(err)) callbacks.onError?.(err);
          else if (lastRoom) console.warn('Truco seat listener rejected:', err);
        }
      );
      seatUnsubs.set(seat, unsub);
    }
  };

  const unsubRoom = onSnapshot(
    doc(db, 'trucoRooms', roomCode),
    (snap) => {
      if (closed) return;
      if (!snap.exists() && snap.metadata.fromCache) return;
      const room = snap.exists() ? (snap.data() as LiveTrucoRoomDoc) : null;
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
    for (const unsub of seatUnsubs.values()) unsub();
    seatUnsubs.clear();
  };
}

export async function claimSeatInTrucoRoom(
  rawCode: string,
  targetSeat: TrucoSeat,
  identity: ParlorUserIdentity
): Promise<void> {
  const roomCode = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'trucoRooms', roomCode);
  const cleanName = sanitizeDisplayName(identity.displayName);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists()) throw new Error(`Room ${roomCode} was not found.`);
    const room = snap.data() as LiveTrucoRoomDoc;
    if (room.status === 'finished') throw new Error('This Truco table has closed.');

    const format = room.publicState.options.format;
    if (!getTrucoSeats(format).includes(targetSeat)) {
      throw new Error('That seat is inactive in a 1v1 duel.');
    }

    const oldSeat = findTrucoUserSeat(room.seats, identity.uid, format);
    if (oldSeat === targetSeat) return;

    const targetSlot = room.seats[targetSeat];
    if (targetSlot.uid !== null && targetSlot.uid !== identity.uid) {
      throw new Error(`${targetSlot.displayName} is already seated there.`);
    }

    const nextSeats: Record<TrucoSeat, LiveSeatSlot> = {
      ...room.seats,
      [targetSeat]: {
        uid: identity.uid,
        displayName: cleanName,
        isBot: false,
        accountKind: identity.accountKind,
      },
    };
    if (oldSeat) {
      nextSeats[oldSeat] = makeTrucoBotSeatSlot(oldSeat);
    }

    tx.update(roomRef, {
      seats: nextSeats,
      memberUids: computeTrucoMemberUids(nextSeats, format),
      hostUid: room.hostUid,
      status: 'active',
      version: room.version + 1,
      updatedAt: serverTimestamp(),
    });
    tx.update(doc(db, 'trucoRooms', roomCode, 'seats', targetSeat), {
      ownerUid: identity.uid,
      updatedAt: serverTimestamp(),
    });
    if (oldSeat) {
      tx.update(doc(db, 'trucoRooms', roomCode, 'seats', oldSeat), {
        ownerUid: null,
        updatedAt: serverTimestamp(),
      });
    }
  });
}

export async function syncSeatIdentityInLiveTrucoRoom(
  rawCode: string,
  identity: ParlorUserIdentity
): Promise<boolean> {
  const roomCode = normalizeRoomCode(rawCode);
  if (!isValidRoomCodeFormat(roomCode)) return false;
  const roomRef = doc(db, 'trucoRooms', roomCode);
  const cleanName = sanitizeDisplayName(identity.displayName);

  return runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists()) return false;
    const room = snap.data() as LiveTrucoRoomDoc;
    if (room.status === 'finished') return false;
    const mySeat = findTrucoUserSeat(room.seats, identity.uid, room.publicState.options.format);
    if (!mySeat) return false;
    const slot = room.seats[mySeat];
    if (slot.displayName === cleanName && slot.accountKind === identity.accountKind) return false;

    tx.update(roomRef, {
      seats: {
        ...room.seats,
        [mySeat]: { ...slot, displayName: cleanName, accountKind: identity.accountKind },
      },
      version: room.version + 1,
      updatedAt: serverTimestamp(),
    });
    return true;
  });
}

export async function leaveLiveTrucoRoom(rawCode: string, myUid: string): Promise<void> {
  const roomCode = normalizeRoomCode(rawCode);
  if (!isValidRoomCodeFormat(roomCode)) return;
  const roomRef = doc(db, 'trucoRooms', roomCode);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists()) return;
    const room = snap.data() as LiveTrucoRoomDoc;
    const format = room.publicState.options.format;
    const mySeat = findTrucoUserSeat(room.seats, myUid, format);
    if (!mySeat) return;

    const nextSeats: Record<TrucoSeat, LiveSeatSlot> = {
      ...room.seats,
      [mySeat]: makeTrucoBotSeatSlot(mySeat),
    };
    const nextMembers = computeTrucoMemberUids(nextSeats, format);
    const nextHostUid = room.hostUid === myUid ? (nextMembers[0] ?? room.hostUid) : room.hostUid;

    tx.update(roomRef, {
      seats: nextSeats,
      memberUids: nextMembers,
      hostUid: nextHostUid,
      status: nextMembers.length === 0 ? 'finished' : room.status,
      version: room.version + 1,
      updatedAt: serverTimestamp(),
    });
    tx.update(doc(db, 'trucoRooms', roomCode, 'seats', mySeat), {
      ownerUid: null,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function submitTrucoAction(
  rawCode: string,
  seat: TrucoSeat,
  action:
    | { kind: 'flor'; florValue?: number }
    | { kind: 'envido'; callType: TrucoCallType }
    | { kind: 'envido_respond'; accepted: boolean }
    | { kind: 'truco_call' }
    | { kind: 'truco_respond'; accepted: boolean }
    | { kind: 'fold' }
    | { kind: 'play'; cardId: string }
    | { kind: 'advance_trick' }
    | { kind: 'next_hand' }
    | { kind: 'rematch' }
): Promise<void> {
  const roomCode = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'trucoRooms', roomCode);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists()) return;
    const room = snap.data() as LiveTrucoRoomDoc;
    const pub = room.publicState;
    const format = pub.options.format;

    if (action.kind === 'advance_trick') {
      if (pub.phase !== 'trick_complete') return;
      const base = hydrateTrucoStateForSeat(pub, {});
      const next = advanceTrucoTrick(base);
      tx.update(roomRef, {
        publicState: toPublicTrucoState(next),
        status: next.phase === 'match_complete' ? 'finished' : 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
      return;
    }

    if (action.kind === 'next_hand' || action.kind === 'rematch') {
      const base = hydrateTrucoStateForSeat(pub, {});
      const next =
        action.kind === 'rematch'
          ? createTrucoMatch(pub.options)
          : dealTrucoHand(base, Math.random, true);
      tx.update(roomRef, {
        publicState: toPublicTrucoState(next),
        status: 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
      for (const s of getTrucoSeats(format)) {
        tx.update(doc(db, 'trucoRooms', roomCode, 'seats', s), {
          hand: next.hands[s],
          dealtHand: next.dealtHands[s],
          updatedAt: serverTimestamp(),
        });
      }
      return;
    }

    const seatRef = doc(db, 'trucoRooms', roomCode, 'seats', seat);
    const seatSnap = await tx.get(seatRef);
    if (!seatSnap.exists()) return;
    const seatDoc = seatSnap.data() as LiveTrucoSeatDoc;
    const base = hydrateTrucoStateForSeat(pub, { [seat]: seatDoc });

    let next: TrucoState = base;
    let callout = '';
    let phaseOverride: LiveTrucoRoomDoc['publicState']['phase'] | undefined;
    let nextEnvidoReveals = { ...(pub.envidoReveals ?? {}) };

    if (action.kind === 'flor') {
      next = callTrucoFlor(base, seat);
      if (next === base) return;
      callout = '¡Flor!';
    } else if (action.kind === 'envido') {
      next = callTrucoEnvido(base, seat, action.callType);
      if (next === base) return;
      callout = `¡${ENVIDO_CALL_LABELS[action.callType]}!`;
    } else if (action.kind === 'envido_respond') {
      if (!action.accepted) {
        next = respondTrucoEnvido(base, seat, false);
        if (next === base) return;
        callout = 'No quiero';
      } else {
        // Enter privacy-preserving envido_reveal phase so each player posts only their integer score
        const responderVal = calculateEnvidoScore(seatDoc.dealtHand);
        nextEnvidoReveals = { [seat]: responderVal };
        callout = `¡Quiero! (${responderVal})`;
        const allSeats = getTrucoSeats(format);
        // Host also has immediate read access? Wait: inside a single tx, only post responder's value.
        if (allSeats.every((s) => typeof nextEnvidoReveals[s] === 'number')) {
          next = resolveRevealedEnvido(base, nextEnvidoReveals);
          nextEnvidoReveals = {};
        } else {
          phaseOverride = 'envido_reveal';
          next = {
            ...base,
            statusNote: '¡Quiero! Revealing Envido counts…',
          };
        }
      }
    } else if (action.kind === 'truco_call') {
      next = callTrucoStake(base, seat);
      if (next === base) return;
      callout = next.pendingTrucoLevel ? `¡${TRUCO_LEVEL_LABELS[next.pendingTrucoLevel]}!` : '¡Truco!';
    } else if (action.kind === 'truco_respond') {
      next = respondTrucoStake(base, seat, action.accepted);
      if (next === base) return;
      callout = action.accepted ? '¡Quiero!' : 'No quiero';
    } else if (action.kind === 'fold') {
      next = foldTrucoHand(base, seat);
      if (next === base) return;
      callout = 'Al mazo';
    } else if (action.kind === 'play') {
      next = playTrucoCard(base, seat, action.cardId);
      if (next === base) return;
      tx.update(seatRef, {
        hand: next.hands[seat],
        updatedAt: serverTimestamp(),
      });
    }

    const nextCallouts = { ...(pub.callouts ?? {}) };
    if (callout) nextCallouts[seat] = callout;

    tx.update(roomRef, {
      publicState: toPublicTrucoState(next, {
        phaseOverride,
        envidoReveals: nextEnvidoReveals,
        callouts: nextCallouts,
      }),
      status: next.phase === 'match_complete' ? 'finished' : 'active',
      version: room.version + 1,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function postEnvidoRevealScore(rawCode: string, seat: TrucoSeat): Promise<void> {
  const roomCode = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'trucoRooms', roomCode);
  const seatRef = doc(db, 'trucoRooms', roomCode, 'seats', seat);

  await runTransaction(db, async (tx) => {
    const [roomSnap, seatSnap] = await Promise.all([tx.get(roomRef), tx.get(seatRef)]);
    if (!roomSnap.exists() || !seatSnap.exists()) return;
    const room = roomSnap.data() as LiveTrucoRoomDoc;
    const pub = room.publicState;
    if (pub.phase !== 'envido_reveal') return;
    if (typeof pub.envidoReveals?.[seat] === 'number') return;

    const seatDoc = seatSnap.data() as LiveTrucoSeatDoc;
    const score = calculateEnvidoScore(seatDoc.dealtHand);
    const nextReveals: Partial<Record<TrucoSeat, number>> = {
      ...(pub.envidoReveals ?? {}),
      [seat]: score,
    };
    const nextCallouts = { ...(pub.callouts ?? {}), [seat]: `${score}` };
    const allSeats = getTrucoSeats(pub.options.format);
    const base = hydrateTrucoStateForSeat(pub, {});

    if (allSeats.every((s) => typeof nextReveals[s] === 'number')) {
      const resolved = resolveRevealedEnvido(base, nextReveals);
      tx.update(roomRef, {
        publicState: toPublicTrucoState(resolved, {
          envidoReveals: nextReveals,
          callouts: nextCallouts,
        }),
        status: resolved.phase === 'match_complete' ? 'finished' : 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    } else {
      tx.update(roomRef, {
        publicState: toPublicTrucoState(base, {
          phaseOverride: 'envido_reveal',
          envidoReveals: nextReveals,
          callouts: nextCallouts,
        }),
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    }
  });
}

export async function toggleTrucoRoomVisibility(
  rawCode: string,
  visibility: LiveRoomVisibility
): Promise<void> {
  const roomCode = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'trucoRooms', roomCode);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists()) return;
    const room = snap.data() as LiveTrucoRoomDoc;
    tx.update(roomRef, {
      visibility,
      version: room.version + 1,
      updatedAt: serverTimestamp(),
    });
  });
}
