import { useCallback, useEffect, useRef, useState } from 'react';
import type { DominoTileSpec } from '../engine/dominoEngine';
import type { EuchreSeat } from '../engine/euchreEngine';
import type { MtSeat } from '../engine/mexicanTrainEngine';
import type { TrucoSeat } from '../engine/trucoEngine';
import {
  ensureGuestSession,
  subscribeParlorAuth,
  type ParlorUserIdentity,
} from '../engine/parlorAuth';
import {
  leaveLiveEuchreRoom,
  subscribeLiveEuchreRoom,
  syncSeatIdentityInLiveEuchreRoom,
} from '../engine/liveEuchre';
import type {
  LiveEuchreRoomDoc,
  LiveEuchreSeatDoc,
} from '../engine/liveEuchreModel';
import {
  enqueueLiveGolfAction,
  executeHostGolfAction,
  leaveLiveGolfRoom,
  processLiveGolfActionAsHost,
  startLiveGolfMatch,
  stepLiveGolfBotAsHost,
  subscribeLiveGolfRoom,
  syncIdentityInLiveGolfRoom,
} from '../engine/liveGolf';
import {
  findGolfUserPlayer,
  type LiveGolfActionDoc,
  type LiveGolfActionKind,
  type LiveGolfPrivatePlayerDoc,
  type LiveGolfPrivateShoeDoc,
  type LiveGolfRoomDoc,
} from '../engine/liveGolfModel';
import {
  leaveLiveTrucoRoom,
  subscribeLiveTrucoRoom,
  syncSeatIdentityInLiveTrucoRoom,
} from '../engine/liveTruco';
import type {
  LiveTrucoRoomDoc,
  LiveTrucoSeatDoc,
} from '../engine/liveTrucoModel';
import {
  leaveLiveDominoRoom,
  subscribeLiveDominoRoom,
  syncSeatIdentityInLiveDominoRoom,
} from '../engine/liveMexicanTrain';
import type {
  LiveDominoRoomDoc,
  LiveDominoSeatDoc,
} from '../engine/liveMexicanTrainModel';
import {
  leaveLiveYachtRoom,
  stepLiveYachtBotAsHost,
  subscribeLiveYachtRoom,
  syncIdentityInLiveYachtRoom,
} from '../engine/liveYacht';
import type { LiveYachtRoomDoc } from '../engine/liveYachtModel';

export function useParlorLiveRooms() {
  const [parlorIdentity, setParlorIdentity] = useState<ParlorUserIdentity | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Modal visibility & incoming invite codes
  const [euchreModalOpen, setEuchreModalOpen] = useState(false);
  const [euchreModalTab, setEuchreModalTab] = useState<'table' | 'account'>('table');
  const [euchreInviteCode, setEuchreInviteCode] = useState<string | null>(null);

  const [golfModalOpen, setGolfModalOpen] = useState(false);
  const [golfInviteCode, setGolfInviteCode] = useState<string | null>(null);

  const [trucoModalOpen, setTrucoModalOpen] = useState(false);
  const [trucoInviteCode, setTrucoInviteCode] = useState<string | null>(null);

  const [dominoModalOpen, setDominoModalOpen] = useState(false);
  const [dominoInviteCode, setDominoInviteCode] = useState<string | null>(null);

  const [yachtModalOpen, setYachtModalOpen] = useState(false);
  const [yachtInviteCode, setYachtInviteCode] = useState<string | null>(null);

  // Active Euchre Room state
  const [euchreRoomCode, setEuchreRoomCode] = useState<string | null>(null);
  const [euchreRoom, setEuchreRoom] = useState<LiveEuchreRoomDoc | null>(null);
  const [euchreSeatDocs, setEuchreSeatDocs] = useState<
    Partial<Record<EuchreSeat, LiveEuchreSeatDoc | null>>
  >({});
  const [euchreSyncError, setEuchreSyncError] = useState<string | null>(null);
  const [euchreRetryNonce, setEuchreRetryNonce] = useState(0);

  // Active 9-Card Golf Room state
  const [golfRoomCode, setGolfRoomCode] = useState<string | null>(null);
  const [golfRoom, setGolfRoom] = useState<LiveGolfRoomDoc | null>(null);
  const [golfPrivatePlayer, setGolfPrivatePlayer] =
    useState<LiveGolfPrivatePlayerDoc | null>(null);
  const [golfPrivateShoe, setGolfPrivateShoe] =
    useState<LiveGolfPrivateShoeDoc | null>(null);
  const [golfPendingActions, setGolfPendingActions] = useState<LiveGolfActionDoc[]>([]);
  const [golfSyncError, setGolfSyncError] = useState<string | null>(null);
  const golfActionBusyRef = useRef(false);
  const golfBotBusyRef = useRef(false);

  // Active Truco Room state
  const [trucoRoomCode, setTrucoRoomCode] = useState<string | null>(null);
  const [trucoRoom, setTrucoRoom] = useState<LiveTrucoRoomDoc | null>(null);
  const [trucoSeatDocs, setTrucoSeatDocs] = useState<
    Partial<Record<TrucoSeat, LiveTrucoSeatDoc | null>>
  >({});
  const [trucoSyncError, setTrucoSyncError] = useState<string | null>(null);

  // Active Mexican Train Domino Room state
  const [dominoRoomCode, setDominoRoomCode] = useState<string | null>(null);
  const [dominoRoom, setDominoRoom] = useState<LiveDominoRoomDoc | null>(null);
  const [dominoSeatDocs, setDominoSeatDocs] = useState<
    Partial<Record<MtSeat, LiveDominoSeatDoc | null>>
  >({});
  const [dominoBoneyard, setDominoBoneyard] = useState<DominoTileSpec[]>([]);
  const [dominoSyncError, setDominoSyncError] = useState<string | null>(null);
  const [dominoRetryNonce, setDominoRetryNonce] = useState(0);

  // Active Yacht Room state
  const [yachtRoomCode, setYachtRoomCode] = useState<string | null>(null);
  const [yachtRoom, setYachtRoom] = useState<LiveYachtRoomDoc | null>(null);
  const [yachtSyncError, setYachtSyncError] = useState<string | null>(null);
  const yachtBotBusyRef = useRef(false);

  // 1. Subscribe to Firebase Parlor Auth
  useEffect(() => {
    return subscribeParlorAuth((identity, ready) => {
      setParlorIdentity(identity);
      setAuthReady(ready);
    });
  }, []);

  // Ensure an authenticated session exists whenever a live room is active
  const anyActiveRoomCode =
    euchreRoomCode ?? golfRoomCode ?? trucoRoomCode ?? dominoRoomCode ?? yachtRoomCode;
  useEffect(() => {
    if (!authReady || parlorIdentity || !anyActiveRoomCode) return;
    void ensureGuestSession().catch(() => {
      // Errors surface via the room listener error callback
    });
  }, [anyActiveRoomCode, authReady, parlorIdentity]);

  // Propagate handle / accountKind updates to any active seated room
  useEffect(() => {
    if (!parlorIdentity) return;
    if (euchreRoomCode) {
      void syncSeatIdentityInLiveEuchreRoom(euchreRoomCode, parlorIdentity).catch(() => {});
    }
    if (golfRoomCode) {
      void syncIdentityInLiveGolfRoom(golfRoomCode, parlorIdentity).catch(() => {});
    }
    if (trucoRoomCode) {
      void syncSeatIdentityInLiveTrucoRoom(trucoRoomCode, parlorIdentity).catch(() => {});
    }
    if (dominoRoomCode) {
      void syncSeatIdentityInLiveDominoRoom(dominoRoomCode, parlorIdentity).catch(() => {});
    }
    if (yachtRoomCode) {
      void syncIdentityInLiveYachtRoom(yachtRoomCode, parlorIdentity).catch(() => {});
    }
  }, [
    dominoRoomCode,
    euchreRoomCode,
    golfRoomCode,
    parlorIdentity,
    trucoRoomCode,
    yachtRoomCode,
  ]);

  // 2. Euchre Room Firestore Listener
  useEffect(() => {
    if (!euchreRoomCode || !authReady || !parlorIdentity) {
      setEuchreRoom(null);
      setEuchreSeatDocs({});
      return;
    }
    setEuchreSyncError(null);
    return subscribeLiveEuchreRoom(euchreRoomCode, parlorIdentity.uid, {
      onRoom: (room) => {
        setEuchreRoom(room);
        if (!room) {
          setEuchreSyncError(`Room ${euchreRoomCode} is no longer available.`);
        } else {
          setEuchreSyncError(null);
        }
      },
      onSeats: (seats) => setEuchreSeatDocs(seats),
      onError: (err) =>
        setEuchreSyncError(err.message || 'Live Euchre table sync interrupted.'),
    });
  }, [authReady, euchreRetryNonce, euchreRoomCode, parlorIdentity]);

  // 3. 9-Card Golf Room Firestore Listener
  useEffect(() => {
    if (!golfRoomCode || !authReady || !parlorIdentity) {
      setGolfRoom(null);
      setGolfPrivatePlayer(null);
      setGolfPrivateShoe(null);
      setGolfPendingActions([]);
      return;
    }
    setGolfSyncError(null);
    return subscribeLiveGolfRoom(golfRoomCode, parlorIdentity.uid, {
      onRoom: (room) => {
        setGolfRoom(room);
        if (!room) {
          setGolfSyncError(`Room ${golfRoomCode} is no longer available.`);
        } else {
          setGolfSyncError(null);
        }
      },
      onPrivatePlayer: setGolfPrivatePlayer,
      onPrivateShoe: setGolfPrivateShoe,
      onPendingActions: setGolfPendingActions,
      onError: (msg) => setGolfSyncError(msg),
    });
  }, [authReady, golfRoomCode, parlorIdentity]);

  // Golf Host: Process queued guest actions atomically
  useEffect(() => {
    if (
      !golfRoom ||
      !golfPrivateShoe ||
      !parlorIdentity ||
      golfRoom.hostUid !== parlorIdentity.uid ||
      golfPendingActions.length === 0 ||
      golfActionBusyRef.current
    ) {
      return;
    }
    const nextAction = golfPendingActions[0];
    if (!nextAction) return;

    golfActionBusyRef.current = true;
    void processLiveGolfActionAsHost(golfRoom, golfPrivateShoe, nextAction)
      .catch((err) => {
        console.warn('Unable to process live Golf action:', err);
      })
      .finally(() => {
        golfActionBusyRef.current = false;
      });
  }, [golfPendingActions, golfPrivateShoe, golfRoom, parlorIdentity]);

  // Golf Host: Step bot turns when room is active and no guest action is queued
  useEffect(() => {
    if (
      !golfRoom ||
      !golfPrivateShoe ||
      !parlorIdentity ||
      golfRoom.hostUid !== parlorIdentity.uid ||
      golfRoom.status !== 'active' ||
      golfPendingActions.length > 0
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (golfBotBusyRef.current || golfActionBusyRef.current) return;
      golfBotBusyRef.current = true;
      void stepLiveGolfBotAsHost(golfRoom, golfPrivateShoe)
        .catch((err) => {
          console.warn('Unable to advance live Golf bot:', err);
        })
        .finally(() => {
          golfBotBusyRef.current = false;
        });
    }, 900);

    return () => window.clearTimeout(timer);
  }, [golfPendingActions.length, golfPrivateShoe, golfRoom, parlorIdentity]);

  // 4. Truco Room Firestore Listener
  useEffect(() => {
    if (!trucoRoomCode || !authReady || !parlorIdentity) {
      setTrucoRoom(null);
      setTrucoSeatDocs({});
      return;
    }
    setTrucoSyncError(null);
    return subscribeLiveTrucoRoom(trucoRoomCode, parlorIdentity.uid, {
      onRoom: (room) => {
        setTrucoRoom(room);
        if (!room) {
          setTrucoSyncError(`Room ${trucoRoomCode} is no longer available.`);
        } else {
          setTrucoSyncError(null);
        }
      },
      onSeats: (seats) => setTrucoSeatDocs(seats),
      onError: (err) =>
        setTrucoSyncError(err.message || 'Live Truco table sync interrupted.'),
    });
  }, [authReady, parlorIdentity, trucoRoomCode]);

  // 5. Domino (Mexican Train) Room Firestore Listener
  useEffect(() => {
    if (!dominoRoomCode || !authReady || !parlorIdentity) {
      setDominoRoom(null);
      setDominoSeatDocs({});
      setDominoBoneyard([]);
      return;
    }
    setDominoSyncError(null);
    return subscribeLiveDominoRoom(dominoRoomCode, parlorIdentity.uid, {
      onRoom: (room) => {
        setDominoRoom(room);
        if (!room) {
          setDominoSyncError(`Room ${dominoRoomCode} is no longer available.`);
        } else {
          setDominoSyncError(null);
        }
      },
      onSeats: (seats) => setDominoSeatDocs(seats),
      onBoneyard: (tiles) => setDominoBoneyard(tiles),
      onError: (err) =>
        setDominoSyncError(
          err instanceof Error ? err.message : 'Live Domino table sync interrupted.'
        ),
    });
  }, [authReady, dominoRetryNonce, dominoRoomCode, parlorIdentity]);

  // 6. Live Yacht Room Firestore Listener
  useEffect(() => {
    if (!yachtRoomCode || !authReady || !parlorIdentity) {
      setYachtRoom(null);
      return;
    }
    setYachtSyncError(null);
    return subscribeLiveYachtRoom(yachtRoomCode, {
      onRoom: (room) => {
        setYachtRoom(room);
        if (!room) {
          setYachtSyncError(`Room ${yachtRoomCode} is no longer available.`);
        } else {
          setYachtSyncError(null);
        }
      },
      onError: (msg) => setYachtSyncError(msg),
    });
  }, [authReady, parlorIdentity, yachtRoomCode]);

  // Yacht Host: Step Parlor Bot turns automatically
  useEffect(() => {
    if (
      !yachtRoom ||
      !parlorIdentity ||
      yachtRoom.hostUid !== parlorIdentity.uid ||
      yachtRoom.status !== 'active'
    ) {
      return;
    }
    const activePlayer = yachtRoom.players[yachtRoom.publicState.turnIndex];
    if (!activePlayer || !activePlayer.isBot) return;

    const timer = window.setTimeout(() => {
      if (yachtBotBusyRef.current) return;
      yachtBotBusyRef.current = true;
      void stepLiveYachtBotAsHost(yachtRoom.roomCode, parlorIdentity.uid)
        .catch((err) => {
          console.warn('Unable to advance live Yacht bot:', err);
        })
        .finally(() => {
          yachtBotBusyRef.current = false;
        });
    }, 950);

    return () => window.clearTimeout(timer);
  }, [parlorIdentity, yachtRoom]);

  // Openers & actions
  const openEuchreLobby = useCallback((tab: 'table' | 'account' = 'table') => {
    setEuchreModalTab(tab);
    setEuchreModalOpen(true);
  }, []);

  const openAccountModal = useCallback(() => {
    setEuchreModalTab('account');
    setEuchreModalOpen(true);
  }, []);

  const openGolfLobby = useCallback(() => {
    setGolfModalOpen(true);
  }, []);

  const openTrucoLobby = useCallback(() => {
    setTrucoModalOpen(true);
  }, []);

  const openDominoLobby = useCallback(() => {
    setDominoModalOpen(true);
  }, []);

  const openYachtLobby = useCallback(() => {
    setYachtModalOpen(true);
  }, []);

  const clearRoomHashIfMatching = useCallback((slug: string) => {
    if (typeof window === 'undefined') return;
    if (window.location.hash.toLowerCase().startsWith(`#/${slug}/`)) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search
      );
    }
  }, []);

  const leaveEuchreRoom = useCallback(() => {
    const code = euchreRoomCode;
    const uid = parlorIdentity?.uid;
    setEuchreRoomCode(null);
    setEuchreRoom(null);
    setEuchreSeatDocs({});
    setEuchreSyncError(null);
    clearRoomHashIfMatching('euchre');
    if (code && uid) {
      void leaveLiveEuchreRoom(code, uid).catch(() => {});
    }
  }, [clearRoomHashIfMatching, euchreRoomCode, parlorIdentity?.uid]);

  const leaveGolfRoom = useCallback(() => {
    const code = golfRoomCode;
    const uid = parlorIdentity?.uid;
    setGolfRoomCode(null);
    setGolfRoom(null);
    setGolfPrivatePlayer(null);
    setGolfPrivateShoe(null);
    setGolfPendingActions([]);
    setGolfSyncError(null);
    clearRoomHashIfMatching('golf');
    if (code && uid) {
      void leaveLiveGolfRoom(code, uid).catch(() => {});
    }
  }, [clearRoomHashIfMatching, golfRoomCode, parlorIdentity?.uid]);

  const leaveTrucoRoom = useCallback(() => {
    const code = trucoRoomCode;
    const uid = parlorIdentity?.uid;
    setTrucoRoomCode(null);
    setTrucoRoom(null);
    setTrucoSeatDocs({});
    setTrucoSyncError(null);
    clearRoomHashIfMatching('truco');
    if (code && uid) {
      void leaveLiveTrucoRoom(code, uid).catch(() => {});
    }
  }, [clearRoomHashIfMatching, parlorIdentity?.uid, trucoRoomCode]);

  const leaveDominoRoom = useCallback(() => {
    const code = dominoRoomCode;
    const uid = parlorIdentity?.uid;
    setDominoRoomCode(null);
    setDominoRoom(null);
    setDominoSeatDocs({});
    setDominoBoneyard([]);
    setDominoSyncError(null);
    clearRoomHashIfMatching('dominoes');
    clearRoomHashIfMatching('mexican-train');
    if (code && uid) {
      void leaveLiveDominoRoom(code, uid).catch(() => {});
    }
  }, [clearRoomHashIfMatching, dominoRoomCode, parlorIdentity?.uid]);

  const leaveYachtRoom = useCallback(() => {
    const code = yachtRoomCode;
    const uid = parlorIdentity?.uid;
    setYachtRoomCode(null);
    setYachtRoom(null);
    setYachtSyncError(null);
    clearRoomHashIfMatching('yacht');
    if (code && uid) {
      void leaveLiveYachtRoom(code, uid).catch(() => {});
    }
  }, [clearRoomHashIfMatching, parlorIdentity?.uid, yachtRoomCode]);

  const submitLiveGolfAction = useCallback(
    async (kind: LiveGolfActionKind, slotIndex?: number) => {
      if (!golfRoom || !parlorIdentity) return;
      const myPlayer = findGolfUserPlayer(golfRoom.players, parlorIdentity.uid);
      if (!myPlayer) return;

      if (golfRoom.hostUid === parlorIdentity.uid && golfPrivateShoe) {
        await executeHostGolfAction(
          golfRoom,
          golfPrivateShoe,
          myPlayer.id,
          kind,
          slotIndex
        );
        return;
      }

      await enqueueLiveGolfAction(
        golfRoom.roomCode,
        myPlayer.id,
        parlorIdentity.uid,
        kind,
        slotIndex
      );
    },
    [golfPrivateShoe, golfRoom, parlorIdentity]
  );

  const startLiveGolfRoom = useCallback(async () => {
    if (!golfRoom) return;
    await startLiveGolfMatch(golfRoom);
  }, [golfRoom]);

  return {
    parlorIdentity,
    authReady,
    openAccountModal,

    // Euchre
    euchreModalOpen,
    euchreModalTab,
    euchreInviteCode,
    setEuchreInviteCode,
    setEuchreModalOpen,
    openEuchreLobby,
    euchreRoomCode,
    setEuchreRoomCode,
    euchreRoom,
    euchreSeatDocs,
    euchreSyncError,
    retryEuchreSync: () => setEuchreRetryNonce((n) => n + 1),
    leaveEuchreRoom,

    // Golf
    golfModalOpen,
    setGolfModalOpen,
    golfInviteCode,
    setGolfInviteCode,
    openGolfLobby,
    golfRoomCode,
    setGolfRoomCode,
    golfRoom,
    golfPrivatePlayer,
    golfPrivateShoe,
    golfSyncError,
    leaveGolfRoom,
    submitLiveGolfAction,
    startLiveGolfRoom,

    // Truco
    trucoModalOpen,
    setTrucoModalOpen,
    trucoInviteCode,
    setTrucoInviteCode,
    openTrucoLobby,
    trucoRoomCode,
    setTrucoRoomCode,
    trucoRoom,
    trucoSeatDocs,
    trucoSyncError,
    leaveTrucoRoom,

    // Dominoes (Mexican Train)
    dominoModalOpen,
    setDominoModalOpen,
    dominoInviteCode,
    setDominoInviteCode,
    openDominoLobby,
    dominoRoomCode,
    setDominoRoomCode,
    dominoRoom,
    dominoSeatDocs,
    dominoBoneyard,
    dominoSyncError,
    retryDominoSync: () => setDominoRetryNonce((n) => n + 1),
    leaveDominoRoom,

    // Yacht
    yachtModalOpen,
    setYachtModalOpen,
    yachtInviteCode,
    setYachtInviteCode,
    openYachtLobby,
    yachtRoomCode,
    setYachtRoomCode,
    yachtRoom,
    yachtSyncError,
    leaveYachtRoom,
  };
}
