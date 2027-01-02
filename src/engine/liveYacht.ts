import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  OPEN_LIVE_ROOM_STATUSES,
  generateRoomCode,
  isValidRoomCodeFormat,
  normalizeRoomCode,
  type LiveRoomVisibility,
} from './liveEuchreModel';
import {
  MAX_LIVE_YACHT_PLAYERS,
  MIN_LIVE_YACHT_PLAYERS,
  applyLiveYachtBotHoldsAndRoll,
  applyLiveYachtCommitCategory,
  applyLiveYachtPlayerDeparture,
  applyLiveYachtReleaseAllHolds,
  applyLiveYachtRoll,
  applyLiveYachtToggleHold,
  clampYachtStatusNote,
  computeYachtMemberUids,
  createInitialLiveYachtPublicState,
  decideLiveYachtBotStep,
  findYachtUserPlayer,
  makeNextYachtPlayerId,
  pickNextYachtBotName,
  type LiveYachtPlayerMeta,
  type LiveYachtRoomDoc,
} from './liveYachtModel';
import { sanitizeDisplayName, type ParlorUserIdentity } from './parlorAuth';
import type { YachtCategoryId, YachtRuleset } from './yachtEngine';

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

export interface CreateLiveYachtRoomOptions {
  ruleset: YachtRuleset;
  visibility: LiveRoomVisibility;
  initialBots: number;
}

export async function createLiveYachtRoom(
  identity: ParlorUserIdentity,
  options: CreateLiveYachtRoomOptions
): Promise<string> {
  const hostName = sanitizeDisplayName(identity.displayName);
  const botCount = Math.max(0, Math.min(MAX_LIVE_YACHT_PLAYERS - 1, Math.trunc(options.initialBots)));

  let roomCode = generateRoomCode();
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const candidateRef = doc(db, 'yachtRooms', roomCode);
    const snap = await getDoc(candidateRef);
    if (!snap.exists()) break;
    roomCode = generateRoomCode();
  }

  const players: LiveYachtPlayerMeta[] = [
    {
      id: 'p-0',
      uid: identity.uid,
      displayName: hostName,
      isBot: false,
      accountKind: identity.accountKind,
    },
  ];

  for (let i = 0; i < botCount; i += 1) {
    players.push({
      id: makeNextYachtPlayerId(players),
      uid: null,
      displayName: pickNextYachtBotName(players),
      isBot: true,
      accountKind: 'bot',
    });
  }

  const roomDoc: LiveYachtRoomDoc = {
    roomCode,
    gameType: 'yacht',
    hostUid: identity.uid,
    status: 'lobby',
    visibility: options.visibility,
    memberUids: computeYachtMemberUids(players),
    players,
    version: 1,
    publicState: createInitialLiveYachtPublicState(
      options.ruleset,
      players,
      `Lobby open · ${hostName} hosts ${options.ruleset === 'modern' ? 'Modern Ledger (13)' : 'Classic Yacht (12)'}.`
    ),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'yachtRooms', roomCode), roomDoc);
    return roomCode;
  } catch (error) {
    if (isPermissionDenied(error)) {
      handleFirestoreError(error, OperationType.CREATE, `yachtRooms/${roomCode}`);
    }
    throw error;
  }
}

export async function getLiveYachtRoom(rawCode: string): Promise<LiveYachtRoomDoc | null> {
  const code = normalizeRoomCode(rawCode);
  if (!isValidRoomCodeFormat(code)) return null;
  try {
    const snap = await getDoc(doc(db, 'yachtRooms', code));
    if (!snap.exists()) return null;
    return snap.data() as LiveYachtRoomDoc;
  } catch (error) {
    if (isPermissionDenied(error)) {
      handleFirestoreError(error, OperationType.GET, `yachtRooms/${code}`);
    }
    throw error;
  }
}

export async function fetchOpenYachtRooms(): Promise<LiveYachtRoomDoc[]> {
  try {
    const q = query(
      collection(db, 'yachtRooms'),
      where('visibility', '==', 'open'),
      where('status', 'in', [...OPEN_LIVE_ROOM_STATUSES]),
      orderBy('updatedAt', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as LiveYachtRoomDoc);
  } catch (error) {
    if (isPermissionDenied(error)) {
      handleFirestoreError(error, OperationType.LIST, 'yachtRooms');
    }
    // Fallback while composite index is propagating
    try {
      const fallbackQ = query(
        collection(db, 'yachtRooms'),
        where('visibility', '==', 'open'),
        limit(30)
      );
      const snap = await getDocs(fallbackQ);
      return snap.docs
        .map((d) => d.data() as LiveYachtRoomDoc)
        .filter((room) => room.status !== 'finished')
        .sort((a, b) => getTimeMillis(b.updatedAt) - getTimeMillis(a.updatedAt))
        .slice(0, 20);
    } catch {
      return [];
    }
  }
}

export function subscribeLiveYachtRoom(
  roomCode: string,
  callbacks: {
    onRoom: (room: LiveYachtRoomDoc | null) => void;
    onError: (message: string) => void;
  }
): () => void {
  const code = normalizeRoomCode(roomCode);
  const roomRef = doc(db, 'yachtRooms', code);
  return onSnapshot(
    roomRef,
    (snap) => {
      if (!snap.exists()) {
        callbacks.onRoom(null);
        return;
      }
      callbacks.onRoom(snap.data() as LiveYachtRoomDoc);
    },
    (error) => {
      if (isPermissionDenied(error)) {
        callbacks.onError('Permission denied syncing Live Yacht table.');
      } else {
        callbacks.onError(error.message || 'Live Yacht table sync interrupted.');
      }
    }
  );
}

export async function joinLiveYachtRoom(
  rawCode: string,
  identity: ParlorUserIdentity
): Promise<LiveYachtRoomDoc> {
  const code = normalizeRoomCode(rawCode);
  if (!isValidRoomCodeFormat(code)) {
    throw new Error('Enter a valid room code.');
  }
  const safeName = sanitizeDisplayName(identity.displayName);
  const roomRef = doc(db, 'yachtRooms', code);

  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) {
        throw new Error(`Room ${code} was not found.`);
      }
      const room = snap.data() as LiveYachtRoomDoc;
      if (room.status === 'finished') {
        throw new Error('That Live Yacht match has already finished.');
      }

      const existingSeated = findYachtUserPlayer(room.players, identity.uid);
      if (existingSeated) {
        if (
          existingSeated.displayName === safeName &&
          existingSeated.accountKind === identity.accountKind
        ) {
          return room;
        }
        const nextPlayers = room.players.map((p) =>
          p.id === existingSeated.id
            ? { ...p, displayName: safeName, accountKind: identity.accountKind }
            : p
        );
        const nextDoc: LiveYachtRoomDoc = {
          ...room,
          players: nextPlayers,
          memberUids: computeYachtMemberUids(nextPlayers),
          version: room.version + 1,
          updatedAt: serverTimestamp(),
        };
        tx.update(roomRef, {
          players: nextDoc.players,
          memberUids: nextDoc.memberUids,
          version: nextDoc.version,
          updatedAt: nextDoc.updatedAt,
        });
        return nextDoc;
      }

      if (room.status === 'lobby') {
        let nextPlayers: LiveYachtPlayerMeta[];
        let nextScorecards = { ...room.publicState.scorecards };
        let nextBonuses = { ...room.publicState.modernYachtBonuses };

        if (room.players.length < MAX_LIVE_YACHT_PLAYERS) {
          const newId = makeNextYachtPlayerId(room.players);
          nextPlayers = [
            ...room.players,
            {
              id: newId,
              uid: identity.uid,
              displayName: safeName,
              isBot: false,
              accountKind: identity.accountKind,
            },
          ];
          nextScorecards[newId] = {};
          nextBonuses[newId] = 0;
        } else {
          const botIndex = room.players.findIndex((p) => p.isBot);
          if (botIndex === -1) {
            throw new Error(`Room ${code} is full (${MAX_LIVE_YACHT_PLAYERS} players max).`);
          }
          nextPlayers = room.players.map((p, idx) =>
            idx === botIndex
              ? {
                  ...p,
                  uid: identity.uid,
                  displayName: safeName,
                  isBot: false,
                  accountKind: identity.accountKind,
                }
              : p
          );
        }

        const nextMemberUids = computeYachtMemberUids(nextPlayers);
        const nextPublicState = {
          ...room.publicState,
          scorecards: nextScorecards,
          modernYachtBonuses: nextBonuses,
          statusNote: clampYachtStatusNote(`${safeName} joined the Yacht lobby.`),
        };
        const nextVersion = room.version + 1;
        tx.update(roomRef, {
          players: nextPlayers,
          memberUids: nextMemberUids,
          publicState: nextPublicState,
          version: nextVersion,
          updatedAt: serverTimestamp(),
        });
        return {
          ...room,
          players: nextPlayers,
          memberUids: nextMemberUids,
          publicState: nextPublicState,
          version: nextVersion,
        };
      }

      // Active match: allow joining into an open Parlor Bot seat
      const botIndex = room.players.findIndex((p) => p.isBot);
      if (botIndex === -1) {
        throw new Error('Match is already underway and all human seats are taken.');
      }
      const nextPlayers = room.players.map((p, idx) =>
        idx === botIndex
          ? {
              ...p,
              uid: identity.uid,
              displayName: safeName,
              isBot: false,
              accountKind: identity.accountKind,
            }
          : p
      );
      const nextMemberUids = computeYachtMemberUids(nextPlayers);
      const nextPublicState = {
        ...room.publicState,
        statusNote: clampYachtStatusNote(`${safeName} took over a Parlor Bot seat.`),
      };
      const nextVersion = room.version + 1;
      tx.update(roomRef, {
        players: nextPlayers,
        memberUids: nextMemberUids,
        publicState: nextPublicState,
        version: nextVersion,
        updatedAt: serverTimestamp(),
      });
      return {
        ...room,
        players: nextPlayers,
        memberUids: nextMemberUids,
        publicState: nextPublicState,
        version: nextVersion,
      };
    });
  } catch (error) {
    if (isPermissionDenied(error)) {
      handleFirestoreError(error, OperationType.UPDATE, `yachtRooms/${code}`);
    }
    throw error;
  }
}

export async function leaveLiveYachtRoom(rawCode: string, uid: string): Promise<void> {
  const code = normalizeRoomCode(rawCode);
  if (!isValidRoomCodeFormat(code)) return;
  const roomRef = doc(db, 'yachtRooms', code);

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as LiveYachtRoomDoc;
      if (room.status === 'finished') return;
      if (!room.memberUids.includes(uid)) return;

      const {
        nextPlayers,
        nextMemberUids,
        nextHostUid,
        nextStatus,
        nextPublicState,
      } = applyLiveYachtPlayerDeparture(room, uid);

      tx.update(roomRef, {
        players: nextPlayers,
        memberUids: nextMemberUids,
        hostUid: nextHostUid,
        status: nextStatus,
        publicState: nextPublicState,
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (isPermissionDenied(error)) {
      handleFirestoreError(error, OperationType.UPDATE, `yachtRooms/${code}`);
    }
    throw error;
  }
}

export async function addBotToLiveYachtLobby(
  rawCode: string,
  hostUid: string
): Promise<void> {
  const code = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'yachtRooms', code);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as LiveYachtRoomDoc;
      if (room.status !== 'lobby' || room.hostUid !== hostUid) return;
      if (room.players.length >= MAX_LIVE_YACHT_PLAYERS) {
        throw new Error(`Maximum of ${MAX_LIVE_YACHT_PLAYERS} players per Yacht table.`);
      }

      const botId = makeNextYachtPlayerId(room.players);
      const botName = pickNextYachtBotName(room.players);
      const nextPlayers: LiveYachtPlayerMeta[] = [
        ...room.players,
        {
          id: botId,
          uid: null,
          displayName: botName,
          isBot: true,
          accountKind: 'bot',
        },
      ];
      const nextPublicState = {
        ...room.publicState,
        scorecards: { ...room.publicState.scorecards, [botId]: {} },
        modernYachtBonuses: { ...room.publicState.modernYachtBonuses, [botId]: 0 },
        statusNote: clampYachtStatusNote(`Added ${botName} to the Yacht lobby.`),
      };
      tx.update(roomRef, {
        players: nextPlayers,
        publicState: nextPublicState,
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (isPermissionDenied(error)) {
      handleFirestoreError(error, OperationType.UPDATE, `yachtRooms/${code}`);
    }
    throw error;
  }
}

export async function removeBotFromLiveYachtLobby(
  rawCode: string,
  hostUid: string,
  botPlayerId: string
): Promise<void> {
  const code = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'yachtRooms', code);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as LiveYachtRoomDoc;
      if (room.status !== 'lobby' || room.hostUid !== hostUid) return;
      const target = room.players.find((p) => p.id === botPlayerId && p.isBot);
      if (!target) return;

      const nextPlayers = room.players.filter((p) => p.id !== botPlayerId);
      const nextScorecards = { ...room.publicState.scorecards };
      const nextBonuses = { ...room.publicState.modernYachtBonuses };
      delete nextScorecards[botPlayerId];
      delete nextBonuses[botPlayerId];

      tx.update(roomRef, {
        players: nextPlayers,
        publicState: {
          ...room.publicState,
          turnIndex: 0,
          scorecards: nextScorecards,
          modernYachtBonuses: nextBonuses,
          statusNote: clampYachtStatusNote(`Removed ${target.displayName} from the lobby.`),
        },
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (isPermissionDenied(error)) {
      handleFirestoreError(error, OperationType.UPDATE, `yachtRooms/${code}`);
    }
    throw error;
  }
}

export async function updateLiveYachtLobbyRuleset(
  rawCode: string,
  hostUid: string,
  ruleset: YachtRuleset
): Promise<void> {
  const code = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'yachtRooms', code);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as LiveYachtRoomDoc;
      if (room.status !== 'lobby' || room.hostUid !== hostUid) return;
      if (room.publicState.ruleset === ruleset) return;

      tx.update(roomRef, {
        publicState: createInitialLiveYachtPublicState(
          ruleset,
          room.players,
          `Ruleset set to ${ruleset === 'modern' ? 'Modern Ledger (13)' : 'Classic Yacht (12)'}.`
        ),
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (isPermissionDenied(error)) {
      handleFirestoreError(error, OperationType.UPDATE, `yachtRooms/${code}`);
    }
    throw error;
  }
}

export async function toggleYachtRoomVisibility(
  rawCode: string,
  hostUid: string,
  visibility: LiveRoomVisibility
): Promise<void> {
  const code = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'yachtRooms', code);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as LiveYachtRoomDoc;
      if (room.status === 'finished' || room.hostUid !== hostUid) return;
      if (room.visibility === visibility) return;

      tx.update(roomRef, {
        visibility,
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (isPermissionDenied(error)) {
      handleFirestoreError(error, OperationType.UPDATE, `yachtRooms/${code}`);
    }
    throw error;
  }
}

export async function startLiveYachtMatch(
  rawCode: string,
  hostUid: string
): Promise<void> {
  const code = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'yachtRooms', code);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) throw new Error('Room not found.');
      const room = snap.data() as LiveYachtRoomDoc;
      if (room.hostUid !== hostUid) {
        throw new Error('Only the room host can start the match.');
      }
      if (room.status !== 'lobby') return;
      if (room.players.length < MIN_LIVE_YACHT_PLAYERS) {
        throw new Error('Seat at least 2 players (or add a Parlor Bot) to start.');
      }

      const leadName = room.players[0]?.displayName ?? 'Host';
      const freshState = createInitialLiveYachtPublicState(
        room.publicState.ruleset,
        room.players,
        `${leadName} leads off — cast Roll 1 of 3.`
      );

      tx.update(roomRef, {
        status: 'active',
        publicState: freshState,
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (isPermissionDenied(error)) {
      handleFirestoreError(error, OperationType.UPDATE, `yachtRooms/${code}`);
    }
    throw error;
  }
}

export async function syncIdentityInLiveYachtRoom(
  rawCode: string,
  identity: ParlorUserIdentity
): Promise<void> {
  const code = normalizeRoomCode(rawCode);
  if (!isValidRoomCodeFormat(code)) return;
  const safeName = sanitizeDisplayName(identity.displayName);
  const roomRef = doc(db, 'yachtRooms', code);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as LiveYachtRoomDoc;
      if (room.status === 'finished') return;
      const me = findYachtUserPlayer(room.players, identity.uid);
      if (!me) return;
      if (me.displayName === safeName && me.accountKind === identity.accountKind) return;

      const nextPlayers = room.players.map((p) =>
        p.id === me.id ? { ...p, displayName: safeName, accountKind: identity.accountKind } : p
      );
      tx.update(roomRef, {
        players: nextPlayers,
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch {
    // Non-fatal handle sync
  }
}

export async function submitLiveYachtRoll(
  rawCode: string,
  uid: string
): Promise<void> {
  const code = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'yachtRooms', code);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) throw new Error('Room not found.');
      const room = snap.data() as LiveYachtRoomDoc;
      if (room.status !== 'active') return;
      const activePlayer = room.players[room.publicState.turnIndex];
      if (!activePlayer || activePlayer.uid !== uid) {
        throw new Error('Wait for your turn to roll.');
      }

      const nextPublicState = applyLiveYachtRoll(room.publicState, room.players);
      tx.update(roomRef, {
        publicState: nextPublicState,
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (isPermissionDenied(error)) {
      handleFirestoreError(error, OperationType.UPDATE, `yachtRooms/${code}`);
    }
    throw error;
  }
}

export async function submitLiveYachtToggleHold(
  rawCode: string,
  uid: string,
  dieIndex: number
): Promise<void> {
  const code = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'yachtRooms', code);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as LiveYachtRoomDoc;
      if (room.status !== 'active') return;
      const activePlayer = room.players[room.publicState.turnIndex];
      if (!activePlayer || activePlayer.uid !== uid) return;

      const nextPublicState = applyLiveYachtToggleHold(room.publicState, dieIndex);
      if (nextPublicState === room.publicState) return;

      tx.update(roomRef, {
        publicState: nextPublicState,
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (isPermissionDenied(error)) {
      handleFirestoreError(error, OperationType.UPDATE, `yachtRooms/${code}`);
    }
    throw error;
  }
}

export async function submitLiveYachtReleaseAllHolds(
  rawCode: string,
  uid: string
): Promise<void> {
  const code = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'yachtRooms', code);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as LiveYachtRoomDoc;
      if (room.status !== 'active') return;
      const activePlayer = room.players[room.publicState.turnIndex];
      if (!activePlayer || activePlayer.uid !== uid) return;

      const nextPublicState = applyLiveYachtReleaseAllHolds(room.publicState);
      if (nextPublicState === room.publicState) return;

      tx.update(roomRef, {
        publicState: nextPublicState,
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (isPermissionDenied(error)) {
      handleFirestoreError(error, OperationType.UPDATE, `yachtRooms/${code}`);
    }
    throw error;
  }
}

export async function submitLiveYachtCommitCategory(
  rawCode: string,
  uid: string,
  category: YachtCategoryId
): Promise<{ points: number; earnedYachtBonus: boolean; matchFinished: boolean }> {
  const code = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'yachtRooms', code);
  try {
    return await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) throw new Error('Room not found.');
      const room = snap.data() as LiveYachtRoomDoc;
      if (room.status !== 'active') {
        throw new Error('This match is not active.');
      }
      const activePlayer = room.players[room.publicState.turnIndex];
      if (!activePlayer || activePlayer.uid !== uid) {
        throw new Error('It is not your turn to score.');
      }

      const { nextPublicState, matchFinished, points, earnedYachtBonus } =
        applyLiveYachtCommitCategory(room.publicState, room.players, activePlayer.id, category);

      tx.update(roomRef, {
        publicState: nextPublicState,
        status: matchFinished ? 'finished' : 'active',
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
      return { points, earnedYachtBonus, matchFinished };
    });
  } catch (error) {
    if (isPermissionDenied(error)) {
      handleFirestoreError(error, OperationType.UPDATE, `yachtRooms/${code}`);
    }
    throw error;
  }
}

export async function stepLiveYachtBotAsHost(
  rawCode: string,
  hostUid: string
): Promise<void> {
  const code = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'yachtRooms', code);
  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(roomRef);
      if (!snap.exists()) return;
      const room = snap.data() as LiveYachtRoomDoc;
      if (room.status !== 'active' || room.hostUid !== hostUid) return;

      const activePlayer = room.players[room.publicState.turnIndex];
      if (!activePlayer || !activePlayer.isBot) return;

      const decision = decideLiveYachtBotStep(room.publicState, activePlayer.id);
      if (decision.kind === 'roll') {
        const nextPublicState = applyLiveYachtRoll(room.publicState, room.players);
        tx.update(roomRef, {
          publicState: nextPublicState,
          version: room.version + 1,
          updatedAt: serverTimestamp(),
        });
      } else if (decision.kind === 'hold_and_roll') {
        const nextPublicState = applyLiveYachtBotHoldsAndRoll(
          room.publicState,
          room.players,
          decision.holds
        );
        tx.update(roomRef, {
          publicState: nextPublicState,
          version: room.version + 1,
          updatedAt: serverTimestamp(),
        });
      } else {
        const { nextPublicState, matchFinished } = applyLiveYachtCommitCategory(
          room.publicState,
          room.players,
          activePlayer.id,
          decision.category
        );
        tx.update(roomRef, {
          publicState: nextPublicState,
          status: matchFinished ? 'finished' : 'active',
          version: room.version + 1,
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (error) {
    if (isPermissionDenied(error)) {
      handleFirestoreError(error, OperationType.UPDATE, `yachtRooms/${code}`);
    }
    throw error;
  }
}
