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
  writeBatch,
  type WriteBatch,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  GOLF_BOT_NAMES,
  cancelGolfDiscardTake,
  chooseBotOpeningFlips,
  computeGolfDeckCount,
  createGolfMatch,
  decideGolfBotAction,
  discardDrawnGolfCard,
  drawGolfFromStock,
  flipGolfSlotAfterDiscard,
  flipOpeningGolfCard,
  getGolfOnDiscardMeta,
  passGolfFlipAfterDiscard,
  startNextGolfHole,
  swapDrawnGolfCard,
  takeGolfFromDiscard,
  type GolfOnDiscardRule,
  type GolfOptions,
  type GolfState,
} from './golfEngine';
import {
  OPEN_LIVE_ROOM_STATUSES,
  generateRoomCode,
  isValidRoomCodeFormat,
  normalizeRoomCode,
  type LiveRoomVisibility,
} from './liveEuchreModel';
import {
  MAX_LIVE_GOLF_PLAYERS,
  clampGolfStatusNote,
  computeChangedLiveGolfPrivatePlayers,
  computeGolfMemberUids,
  findGolfUserPlayer,
  reconstructHostGolfState,
  toLiveGolfFullGrids,
  toLiveGolfPublicState,
  type LiveGolfActionDoc,
  type LiveGolfActionKind,
  type LiveGolfPlayerMeta,
  type LiveGolfPrivatePlayerDoc,
  type LiveGolfPrivatePlayerWrite,
  type LiveGolfPrivateShoeDoc,
  type LiveGolfRoomDoc,
} from './liveGolfModel';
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

function makeNextPlayerId(existing: readonly LiveGolfPlayerMeta[]): string {
  const used = new Set(existing.map((p) => p.id));
  for (let i = 0; i < MAX_LIVE_GOLF_PLAYERS + 10; i += 1) {
    const candidate = `p-${i}`;
    if (!used.has(candidate)) return candidate;
  }
  return `p-${Date.now().toString(36)}`;
}

/**
 * Host-side cache of each room's last-known `players/{playerId}.ownerUid` values
 * so mid-match departures (`uid -> null`) still trigger a targeted private-doc sync
 * without rewriting unchanged player docs on ordinary turns.
 */
const syncedGolfPlayerOwners = new Map<string, Map<string, string | null>>();

function getSyncedGolfPlayerOwners(roomCode: string): Map<string, string | null> {
  let map = syncedGolfPlayerOwners.get(roomCode);
  if (!map) {
    map = new Map<string, string | null>();
    syncedGolfPlayerOwners.set(roomCode, map);
  }
  return map;
}

function seedSyncedGolfPlayerOwners(
  roomCode: string,
  players: readonly LiveGolfPlayerMeta[]
): void {
  const map = getSyncedGolfPlayerOwners(roomCode);
  for (const player of players) {
    if (!map.has(player.id)) {
      map.set(player.id, player.uid);
    }
  }
}

function recordSyncedGolfPlayerOwners(
  roomCode: string,
  players: readonly LiveGolfPlayerMeta[]
): void {
  const map = getSyncedGolfPlayerOwners(roomCode);
  for (const player of players) {
    map.set(player.id, player.uid);
  }
}

function clearSyncedGolfPlayerOwners(roomCode: string): void {
  syncedGolfPlayerOwners.delete(roomCode);
}

export async function createLiveGolfRoom(
  identity: ParlorUserIdentity,
  options: GolfOptions & { visibility: LiveRoomVisibility; initialBots?: number }
): Promise<string> {
  let chosenCode = '';
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const candidate = generateRoomCode(5);
    try {
      const existing = await getDoc(doc(db, 'golfRooms', candidate));
      if (!existing.exists()) {
        chosenCode = candidate;
        break;
      }
    } catch (err) {
      if (isPermissionDenied(err)) {
        handleFirestoreError(err, OperationType.GET, `golfRooms/${candidate}`);
      }
      throw err;
    }
  }

  if (!chosenCode) {
    throw new Error('Could not reserve an unused 9-Card Golf room code. Please try again.');
  }

  const cleanName = sanitizeDisplayName(identity.displayName);
  const botCount = Math.max(0, Math.min(3, options.initialBots ?? 1));
  const players: LiveGolfPlayerMeta[] = [
    {
      id: 'p-0',
      uid: identity.uid,
      displayName: cleanName,
      isBot: false,
    },
  ];
  for (let b = 0; b < botCount; b += 1) {
    players.push({
      id: `p-${b + 1}`,
      uid: null,
      displayName: GOLF_BOT_NAMES[b] ?? `Parlor Bot ${b + 1}`,
      isBot: true,
    });
  }

  const deckCount = computeGolfDeckCount(Math.max(2, players.length));
  const initialState = createGolfMatch(
    {
      totalHoles: options.totalHoles,
      twosMinusTwo: options.twosMinusTwo,
      includeJokers: options.includeJokers,
      wildJokers: Boolean(options.wildJokers),
      keepTripleTwos: Boolean(options.keepTripleTwos),
      botCount: options.botCount,
      onDiscard: options.onDiscard ?? 'no-flip',
    },
    players.map((p) => ({ id: p.id, name: p.displayName, isBot: p.isBot, uid: p.uid }))
  );

  const pub = toLiveGolfPublicState({
    ...initialState,
    deckCount,
    statusNote: `Lobby open — ${players.length} seated (${deckCount} ${deckCount === 1 ? 'deck' : 'decks'}). Host can deal anytime.`,
  });

  const batch = writeBatch(db);
  const roomRef = doc(db, 'golfRooms', chosenCode);

  batch.set(roomRef, {
    roomCode: chosenCode,
    gameType: 'golf',
    hostUid: identity.uid,
    status: 'lobby',
    visibility: options.visibility,
    memberUids: [identity.uid],
    players,
    version: 1,
    publicState: pub,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'golfRooms', chosenCode, 'private', 'shoe'), {
    roomId: chosenCode,
    stock: initialState.stock,
    discard: initialState.discard,
    fullGrids: toLiveGolfFullGrids(initialState),
    drawnCard: null,
    updatedAt: serverTimestamp(),
  });

  for (const p of players) {
    batch.set(doc(db, 'golfRooms', chosenCode, 'players', p.id), {
      roomId: chosenCode,
      playerId: p.id,
      ownerUid: p.uid,
      drawnCard: null,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.WRITE, `golfRooms/${chosenCode}`);
    }
    throw err;
  }

  recordSyncedGolfPlayerOwners(chosenCode, players);
  return chosenCode;
}

export async function getLiveGolfRoom(rawCode: string): Promise<LiveGolfRoomDoc | null> {
  const code = normalizeRoomCode(rawCode);
  if (!isValidRoomCodeFormat(code)) return null;
  try {
    const snap = await getDoc(doc(db, 'golfRooms', code));
    if (!snap.exists()) return null;
    return snap.data() as LiveGolfRoomDoc;
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.GET, `golfRooms/${code}`);
    }
    throw err;
  }
}

export async function fetchOpenGolfRooms(): Promise<LiveGolfRoomDoc[]> {
  try {
    const q = query(
      collection(db, 'golfRooms'),
      where('visibility', '==', 'open'),
      where('status', 'in', [...OPEN_LIVE_ROOM_STATUSES]),
      orderBy('updatedAt', 'desc'),
      limit(12)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as LiveGolfRoomDoc);
  } catch (err) {
    if (isPermissionDenied(err)) {
      handleFirestoreError(err, OperationType.LIST, 'golfRooms');
    }
    return [];
  }
}

export async function joinLiveGolfRoom(
  rawCode: string,
  identity: ParlorUserIdentity
): Promise<LiveGolfPlayerMeta> {
  const code = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'golfRooms', code);
  const cleanName = sanitizeDisplayName(identity.displayName);

  let joinedMeta: LiveGolfPlayerMeta | null = null;

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists()) throw new Error(`Room ${code} was not found.`);
    const room = snap.data() as LiveGolfRoomDoc;
    if (room.status === 'finished') throw new Error('This 9-Card Golf room has finished.');

    const existing = findGolfUserPlayer(room.players, identity.uid);
    if (existing) {
      joinedMeta = existing;
      return;
    }

    if (room.status !== 'lobby') {
      // Allow taking over a bot seat mid-match if available
      const botIdx = room.players.findIndex((p) => p.isBot && p.uid === null);
      if (botIdx < 0) {
        throw new Error('This match is already underway with no open bot seats to take over.');
      }
      const taken: LiveGolfPlayerMeta = {
        ...room.players[botIdx],
        uid: identity.uid,
        displayName: cleanName,
        isBot: false,
      };
      const nextPlayers = room.players.map((p, idx) => (idx === botIdx ? taken : p));
      const nextMembers = computeGolfMemberUids(nextPlayers);
      tx.update(roomRef, {
        players: nextPlayers,
        memberUids: nextMembers,
        version: room.version + 1,
        updatedAt: serverTimestamp(),
      });
      tx.set(
        doc(db, 'golfRooms', code, 'players', taken.id),
        {
          roomId: code,
          playerId: taken.id,
          ownerUid: identity.uid,
          drawnCard: null,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      joinedMeta = taken;
      return;
    }

    if (room.players.length >= MAX_LIVE_GOLF_PLAYERS) {
      throw new Error(`This Golf room is full (${MAX_LIVE_GOLF_PLAYERS} players max).`);
    }

    const newPlayer: LiveGolfPlayerMeta = {
      id: makeNextPlayerId(room.players),
      uid: identity.uid,
      displayName: cleanName,
      isBot: false,
    };
    const nextPlayers = [...room.players, newPlayer];
    const nextMembers = computeGolfMemberUids(nextPlayers);
    const nextDeckCount = computeGolfDeckCount(nextPlayers.length);

    tx.update(roomRef, {
      players: nextPlayers,
      memberUids: nextMembers,
      version: room.version + 1,
      publicState: {
        ...room.publicState,
        deckCount: nextDeckCount,
        statusNote: clampGolfStatusNote(
          `${cleanName} joined (${nextPlayers.length} seated · ${nextDeckCount} ${nextDeckCount === 1 ? 'deck' : 'decks'}).`
        ),
      },
      updatedAt: serverTimestamp(),
    });

    tx.set(doc(db, 'golfRooms', code, 'players', newPlayer.id), {
      roomId: code,
      playerId: newPlayer.id,
      ownerUid: identity.uid,
      drawnCard: null,
      updatedAt: serverTimestamp(),
    });

    joinedMeta = newPlayer;
  });

  if (!joinedMeta) {
    throw new Error('Could not join Golf room.');
  }
  return joinedMeta;
}

export async function addBotToLiveGolfLobby(rawCode: string, hostUid: string): Promise<void> {
  const code = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'golfRooms', code);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists()) return;
    const room = snap.data() as LiveGolfRoomDoc;
    if (room.hostUid !== hostUid || room.status !== 'lobby') return;
    if (room.players.length >= MAX_LIVE_GOLF_PLAYERS) return;

    const existingBotCount = room.players.filter((p) => p.isBot).length;
    const botId = makeNextPlayerId(room.players);
    const botMeta: LiveGolfPlayerMeta = {
      id: botId,
      uid: null,
      displayName: GOLF_BOT_NAMES[existingBotCount % GOLF_BOT_NAMES.length] ?? `Parlor Bot ${existingBotCount + 1}`,
      isBot: true,
    };
    const nextPlayers = [...room.players, botMeta];
    const nextDeckCount = computeGolfDeckCount(nextPlayers.length);

    tx.update(roomRef, {
      players: nextPlayers,
      version: room.version + 1,
      publicState: {
        ...room.publicState,
        deckCount: nextDeckCount,
        statusNote: clampGolfStatusNote(
          `${botMeta.displayName} (Bot) added (${nextPlayers.length} seated · ${nextDeckCount} ${nextDeckCount === 1 ? 'deck' : 'decks'}).`
        ),
      },
      updatedAt: serverTimestamp(),
    });

    tx.set(doc(db, 'golfRooms', code, 'players', botId), {
      roomId: code,
      playerId: botId,
      ownerUid: null,
      drawnCard: null,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function removeBotFromLiveGolfLobby(
  rawCode: string,
  hostUid: string,
  botPlayerId: string
): Promise<void> {
  const code = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'golfRooms', code);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists()) return;
    const room = snap.data() as LiveGolfRoomDoc;
    if (room.hostUid !== hostUid || room.status !== 'lobby') return;
    const target = room.players.find((p) => p.id === botPlayerId && p.isBot);
    if (!target) return;

    const nextPlayers = room.players.filter((p) => p.id !== botPlayerId);
    const nextDeckCount = computeGolfDeckCount(Math.max(2, nextPlayers.length));

    tx.update(roomRef, {
      players: nextPlayers,
      version: room.version + 1,
      publicState: {
        ...room.publicState,
        deckCount: nextDeckCount,
        statusNote: clampGolfStatusNote(
          `Lobby open — ${nextPlayers.length} seated (${nextDeckCount} ${nextDeckCount === 1 ? 'deck' : 'decks'}).`
        ),
      },
      updatedAt: serverTimestamp(),
    });
  });
}

export async function toggleGolfRoomVisibility(
  rawCode: string,
  hostUid: string,
  nextVisibility: LiveRoomVisibility
): Promise<void> {
  const code = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'golfRooms', code);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists()) return;
    const room = snap.data() as LiveGolfRoomDoc;
    if (room.hostUid !== hostUid || room.status === 'finished') return;
    tx.update(roomRef, {
      visibility: nextVisibility,
      version: room.version + 1,
      updatedAt: serverTimestamp(),
    });
  });
}

/**
 * Updates the host's "On Discard" rule. Locked mid-hole: if a hole is actively
 * underway, queues the change in publicState.pendingOnDiscard for the next hole.
 */
export async function updateLiveGolfOnDiscardRule(
  rawCode: string,
  hostUid: string,
  nextRule: GolfOnDiscardRule
): Promise<'applied' | 'queued' | 'ignored'> {
  const code = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'golfRooms', code);
  let outcome: 'applied' | 'queued' | 'ignored' = 'ignored';

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists()) return;
    const room = snap.data() as LiveGolfRoomDoc;
    if (room.hostUid !== hostUid || room.status === 'finished') return;

    const betweenHoles =
      room.status === 'lobby' ||
      room.publicState.phase === 'hole_complete' ||
      room.publicState.phase === 'match_complete';
    const ruleLabel = getGolfOnDiscardMeta(nextRule).label;

    if (betweenHoles) {
      tx.update(roomRef, {
        version: room.version + 1,
        publicState: {
          ...room.publicState,
          options: {
            ...room.publicState.options,
            onDiscard: nextRule,
          },
          pendingOnDiscard: null,
          statusNote: clampGolfStatusNote(`House rule updated: On Discard set to ${ruleLabel}.`),
        },
        updatedAt: serverTimestamp(),
      });
      outcome = 'applied';
    } else {
      const sameAsCurrent = (room.publicState.options.onDiscard ?? 'no-flip') === nextRule;
      tx.update(roomRef, {
        version: room.version + 1,
        publicState: {
          ...room.publicState,
          pendingOnDiscard: sameAsCurrent ? null : nextRule,
          statusNote: clampGolfStatusNote(
            sameAsCurrent
              ? room.publicState.statusNote
              : `On Discard locked mid-hole — switching to ${ruleLabel} on the next hole.`
          ),
        },
        updatedAt: serverTimestamp(),
      });
      outcome = 'queued';
    }
  });

  return outcome;
}

export async function leaveLiveGolfRoom(rawCode: string, uid: string): Promise<void> {
  const code = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'golfRooms', code);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists()) return;
    const room = snap.data() as LiveGolfRoomDoc;
    if (room.status === 'finished') return;

    const myIdx = room.players.findIndex((p) => p.uid === uid);
    if (myIdx < 0) return;

    let nextPlayers: LiveGolfPlayerMeta[];
    if (room.status === 'lobby') {
      nextPlayers = room.players.filter((p) => p.uid !== uid);
    } else {
      // Convert departing human into a parlor bot so the match continues uninterrupted
      nextPlayers = room.players.map((p, idx) =>
        idx === myIdx
          ? {
              ...p,
              uid: null,
              isBot: true,
              displayName: `${p.displayName} (Bot)`,
            }
          : p
      );
    }

    const nextMembers = computeGolfMemberUids(nextPlayers);
    const nextStatus = nextMembers.length === 0 ? 'finished' : room.status;
    const nextHostUid =
      nextMembers.length === 0
        ? room.hostUid
        : nextMembers.includes(room.hostUid)
          ? room.hostUid
          : nextMembers[0];

    tx.update(roomRef, {
      players: nextPlayers,
      memberUids: nextMembers,
      hostUid: nextHostUid,
      status: nextStatus,
      version: room.version + 1,
      updatedAt: serverTimestamp(),
    });
  });
}

export async function syncIdentityInLiveGolfRoom(
  rawCode: string,
  identity: ParlorUserIdentity
): Promise<void> {
  const code = normalizeRoomCode(rawCode);
  const roomRef = doc(db, 'golfRooms', code);
  const cleanName = sanitizeDisplayName(identity.displayName);

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef);
    if (!snap.exists()) return;
    const room = snap.data() as LiveGolfRoomDoc;
    const target = room.players.find((p) => p.uid === identity.uid);
    if (!target || target.displayName === cleanName || room.status === 'finished') return;

    const nextPlayers = room.players.map((p) =>
      p.uid === identity.uid ? { ...p, displayName: cleanName } : p
    );
    tx.update(roomRef, {
      players: nextPlayers,
      version: room.version + 1,
      updatedAt: serverTimestamp(),
    });
  });
}

function appendHostGolfTransitionToBatch(
  batch: WriteBatch,
  room: LiveGolfRoomDoc,
  prevState: GolfState | null,
  nextState: GolfState,
  nextStatus: 'lobby' | 'active' | 'finished' = 'active'
): LiveGolfPrivatePlayerWrite[] {
  const code = room.roomCode;
  const pub = toLiveGolfPublicState(nextState);

  batch.update(doc(db, 'golfRooms', code), {
    status: nextStatus,
    version: room.version + 1,
    publicState: pub,
    updatedAt: serverTimestamp(),
  });

  batch.set(doc(db, 'golfRooms', code, 'private', 'shoe'), {
    roomId: code,
    stock: nextState.stock,
    discard: nextState.discard,
    fullGrids: toLiveGolfFullGrids(nextState),
    drawnCard: nextState.drawnCard,
    updatedAt: serverTimestamp(),
  });

  // Write only the private player docs whose drawn stock card (or ownerUid) changed.
  const changedPrivatePlayers = computeChangedLiveGolfPrivatePlayers(
    room.players,
    prevState,
    nextState,
    syncedGolfPlayerOwners.get(code)
  );
  for (const { player, drawnCard } of changedPrivatePlayers) {
    batch.set(doc(db, 'golfRooms', code, 'players', player.id), {
      roomId: code,
      playerId: player.id,
      ownerUid: player.uid,
      drawnCard,
      updatedAt: serverTimestamp(),
    });
  }

  return changedPrivatePlayers;
}

async function commitHostGolfTransition(
  room: LiveGolfRoomDoc,
  prevState: GolfState | null,
  nextState: GolfState,
  nextStatus: 'lobby' | 'active' | 'finished' = 'active'
): Promise<void> {
  const batch = writeBatch(db);
  const changedPrivatePlayers = appendHostGolfTransitionToBatch(
    batch,
    room,
    prevState,
    nextState,
    nextStatus
  );

  await batch.commit();
  if (changedPrivatePlayers.length > 0) {
    recordSyncedGolfPlayerOwners(
      room.roomCode,
      changedPrivatePlayers.map((entry) => entry.player)
    );
  }
}

export async function startLiveGolfMatch(room: LiveGolfRoomDoc): Promise<void> {
  if (room.players.length < 2) {
    throw new Error('Add at least 1 opponent (human or bot) before dealing.');
  }
  const initialState = createGolfMatch(
    room.publicState.options,
    room.players.map((p) => ({
      id: p.id,
      name: p.displayName,
      isBot: p.isBot,
      uid: p.uid,
    }))
  );
  await commitHostGolfTransition(room, null, initialState, 'active');
}

export function applyGolfActionToState(
  state: GolfState,
  playerId: string,
  kind: LiveGolfActionKind,
  slotIndex?: number | null,
  pendingOnDiscard?: GolfOnDiscardRule | null
): GolfState {
  switch (kind) {
    case 'opening_flip':
      return typeof slotIndex === 'number' ? flipOpeningGolfCard(state, playerId, slotIndex) : state;
    case 'draw_stock':
      return drawGolfFromStock(state, playerId);
    case 'take_discard':
      return takeGolfFromDiscard(state, playerId);
    case 'cancel_discard':
      return cancelGolfDiscardTake(state, playerId);
    case 'swap':
      return typeof slotIndex === 'number' ? swapDrawnGolfCard(state, playerId, slotIndex) : state;
    case 'discard_drawn':
      return discardDrawnGolfCard(state, playerId);
    case 'pass_flip':
      return passGolfFlipAfterDiscard(state, playerId);
    case 'flip':
      return typeof slotIndex === 'number'
        ? flipGolfSlotAfterDiscard(state, playerId, slotIndex)
        : state;
    case 'next_hole': {
      const nextOpts = pendingOnDiscard
        ? { ...state.options, onDiscard: pendingOnDiscard }
        : state.options;
      return startNextGolfHole({ ...state, options: nextOpts });
    }
    case 'new_match': {
      const nextOpts = pendingOnDiscard
        ? { ...state.options, onDiscard: pendingOnDiscard }
        : state.options;
      return createGolfMatch(
        nextOpts,
        state.players.map((p) => ({ id: p.id, name: p.name, isBot: p.isBot, uid: p.uid }))
      );
    }
  }
}

export async function executeHostGolfAction(
  room: LiveGolfRoomDoc,
  shoe: LiveGolfPrivateShoeDoc,
  playerId: string,
  kind: LiveGolfActionKind,
  slotIndex?: number | null
): Promise<void> {
  const fullState = reconstructHostGolfState(room, shoe);
  const nextState = applyGolfActionToState(
    fullState,
    playerId,
    kind,
    slotIndex,
    room.publicState.pendingOnDiscard
  );
  if (nextState === fullState) return;
  await commitHostGolfTransition(room, fullState, nextState, 'active');
}

export async function enqueueLiveGolfAction(
  roomCode: string,
  playerId: string,
  actorUid: string,
  kind: LiveGolfActionKind,
  slotIndex?: number | null
): Promise<void> {
  const code = normalizeRoomCode(roomCode);
  const actionId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  await setDoc(doc(db, 'golfRooms', code, 'actions', actionId), {
    id: actionId,
    roomId: code,
    playerId,
    actorUid,
    kind,
    slotIndex: typeof slotIndex === 'number' ? slotIndex : null,
    processed: false,
    createdAt: serverTimestamp(),
  });
}

export async function processLiveGolfActionAsHost(
  room: LiveGolfRoomDoc,
  shoe: LiveGolfPrivateShoeDoc,
  action: LiveGolfActionDoc
): Promise<void> {
  const fullState = reconstructHostGolfState(room, shoe);
  const nextState = applyGolfActionToState(
    fullState,
    action.playerId,
    action.kind,
    action.slotIndex,
    room.publicState.pendingOnDiscard
  );

  const code = room.roomCode;
  const batch = writeBatch(db);
  batch.update(doc(db, 'golfRooms', code, 'actions', action.id), {
    processed: true,
    processedAt: serverTimestamp(),
  });

  let changedPrivatePlayers: LiveGolfPrivatePlayerWrite[] = [];
  if (nextState !== fullState) {
    changedPrivatePlayers = appendHostGolfTransitionToBatch(
      batch,
      room,
      fullState,
      nextState,
      'active'
    );
  }

  await batch.commit();
  if (changedPrivatePlayers.length > 0) {
    recordSyncedGolfPlayerOwners(
      code,
      changedPrivatePlayers.map((entry) => entry.player)
    );
  }
}

export async function stepLiveGolfBotAsHost(
  room: LiveGolfRoomDoc,
  shoe: LiveGolfPrivateShoeDoc
): Promise<boolean> {
  if (room.status !== 'active') return false;
  const fullState = reconstructHostGolfState(room, shoe);

  if (fullState.phase === 'opening_flip') {
    const bot = fullState.players.find(
      (p) => p.isBot && p.grid.filter((s) => s.faceUp).length < 2
    );
    if (!bot) return false;
    const [slot] = chooseBotOpeningFlips(bot.grid);
    const nextState = flipOpeningGolfCard(fullState, bot.id, slot);
    if (nextState !== fullState) {
      await commitHostGolfTransition(room, fullState, nextState, 'active');
      return true;
    }
    return false;
  }

  const active = fullState.players[fullState.turnIndex];
  if (!active || !active.isBot) return false;
  const decision = decideGolfBotAction(fullState, active.id);
  if (!decision) return false;

  let nextState = fullState;
  switch (decision.type) {
    case 'draw_stock':
      nextState = drawGolfFromStock(fullState, active.id);
      break;
    case 'take_discard':
      nextState = takeGolfFromDiscard(fullState, active.id);
      break;
    case 'swap':
      nextState = swapDrawnGolfCard(fullState, active.id, decision.slotIndex);
      break;
    case 'discard_drawn':
      nextState = discardDrawnGolfCard(fullState, active.id);
      break;
    case 'pass_flip':
      nextState = passGolfFlipAfterDiscard(fullState, active.id);
      break;
    case 'flip':
      nextState = flipGolfSlotAfterDiscard(fullState, active.id, decision.slotIndex);
      break;
  }

  if (nextState !== fullState) {
    await commitHostGolfTransition(room, fullState, nextState, 'active');
    return true;
  }
  return false;
}

export function subscribeLiveGolfRoom(
  rawCode: string,
  uid: string | null,
  callbacks: {
    onRoom: (room: LiveGolfRoomDoc | null) => void;
    onPrivatePlayer: (docData: LiveGolfPrivatePlayerDoc | null) => void;
    onPrivateShoe: (shoe: LiveGolfPrivateShoeDoc | null) => void;
    onPendingActions: (actions: LiveGolfActionDoc[]) => void;
    onError: (message: string) => void;
  }
): () => void {
  const code = normalizeRoomCode(rawCode);
  let unsubPlayer: (() => void) | null = null;
  let unsubShoe: (() => void) | null = null;
  let unsubActions: (() => void) | null = null;
  let subscribedPlayerId: string | null = null;
  let subscribedAsHost = false;

  const unsubRoom = onSnapshot(
    doc(db, 'golfRooms', code),
    (snap) => {
      if (!snap.exists()) {
        callbacks.onRoom(null);
        return;
      }
      const room = snap.data() as LiveGolfRoomDoc;
      callbacks.onRoom(room);

      const myPlayer = findGolfUserPlayer(room.players, uid);
      const nextPlayerId = myPlayer?.id ?? null;
      if (nextPlayerId !== subscribedPlayerId) {
        unsubPlayer?.();
        unsubPlayer = null;
        subscribedPlayerId = nextPlayerId;
        if (nextPlayerId) {
          unsubPlayer = onSnapshot(
            doc(db, 'golfRooms', code, 'players', nextPlayerId),
            (pSnap) => {
              callbacks.onPrivatePlayer(
                pSnap.exists() ? (pSnap.data() as LiveGolfPrivatePlayerDoc) : null
              );
            },
            () => callbacks.onPrivatePlayer(null)
          );
        } else {
          callbacks.onPrivatePlayer(null);
        }
      }

      const isHost = Boolean(uid && room.hostUid === uid);
      if (isHost) {
        seedSyncedGolfPlayerOwners(code, room.players);
      }
      if (isHost !== subscribedAsHost) {
        unsubShoe?.();
        unsubShoe = null;
        unsubActions?.();
        unsubActions = null;
        subscribedAsHost = isHost;

        if (isHost) {
          unsubShoe = onSnapshot(
            doc(db, 'golfRooms', code, 'private', 'shoe'),
            (sSnap) => {
              callbacks.onPrivateShoe(
                sSnap.exists() ? (sSnap.data() as LiveGolfPrivateShoeDoc) : null
              );
            },
            () => callbacks.onPrivateShoe(null)
          );

          const actionsQuery = query(
            collection(db, 'golfRooms', code, 'actions'),
            where('processed', '==', false),
            limit(20)
          );
          unsubActions = onSnapshot(
            actionsQuery,
            (aSnap) => {
              const list = aSnap.docs
                .map((d) => d.data() as LiveGolfActionDoc)
                .sort((a, b) => getTimeMillis(a.createdAt) - getTimeMillis(b.createdAt));
              callbacks.onPendingActions(list);
            },
            () => callbacks.onPendingActions([])
          );
        } else {
          clearSyncedGolfPlayerOwners(code);
          callbacks.onPrivateShoe(null);
          callbacks.onPendingActions([]);
        }
      }
    },
    (err) => {
      callbacks.onError(err.message || 'Live 9-Card Golf room sync paused.');
    }
  );

  return () => {
    unsubRoom();
    unsubPlayer?.();
    unsubShoe?.();
    unsubActions?.();
    clearSyncedGolfPlayerOwners(code);
  };
}
