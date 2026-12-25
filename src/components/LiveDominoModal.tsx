import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  DoorOpen,
  Globe,
  Lock,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import type { DominoSetId } from '../engine/dominoEngine';
import { BidiName } from './BidiName';
import {
  claimDominoHost,
  claimDominoSeat,
  createLiveMexicanTrainRoom,
  fetchOpenDominoRooms,
  getLiveDominoRoom,
  leaveLiveDominoRoom,
  toggleDominoRoomVisibility,
} from '../engine/liveMexicanTrain';
import {
  findDominoUserSeat,
  getDominoSetLabelShort,
  type LiveDominoRoomDoc,
} from '../engine/liveMexicanTrainModel';
import { normalizeRoomCode, type LiveRoomVisibility } from '../engine/liveEuchreModel';
import { MT_SEAT_META, MT_SEAT_ORDER, type MtSeat } from '../engine/mexicanTrainEngine';
import {
  ensureGuestSession,
  formatAuthErrorMessage,
  loadSavedHandle,
  type AccountKind,
  type ParlorUserIdentity,
} from '../engine/parlorAuth';
import { useDialogFocus } from '../hooks/useDialogFocus';

interface LiveDominoModalProps {
  open: boolean;
  authReady?: boolean;
  identity: ParlorUserIdentity | null;
  activeRoom: LiveDominoRoomDoc | null;
  initialInviteCode?: string | null;
  defaultSetId: DominoSetId;
  onEnterRoom: (roomCode: string) => void;
  onLeaveRoom: () => void;
  onOpenAccount: () => void;
  onClearInviteCode?: () => void;
  onClose: () => void;
}

function formatBadge(kind: AccountKind | 'bot'): string {
  switch (kind) {
    case 'google':
      return 'Google';
    case 'riffleroller':
      return 'Riffleroller';
    case 'guest':
      return 'Guest';
    case 'bot':
      return 'Parlor Bot';
  }
}

export const LiveDominoModal: React.FC<LiveDominoModalProps> = ({
  open,
  authReady = true,
  identity,
  activeRoom,
  initialInviteCode = null,
  defaultSetId,
  onEnterRoom,
  onLeaveRoom,
  onOpenAccount,
  onClearInviteCode,
  onClose,
}) => {
  const modalRef = useRef<HTMLDivElement | null>(null);
  useDialogFocus(open, modalRef, onClose, true);

  const [visibility, setVisibility] = useState<LiveRoomVisibility>('private');
  const [setId, setSetId] = useState<DominoSetId>(defaultSetId);
  const [openMexicanImmediately, setOpenMexicanImmediately] = useState(true);
  const [doubleBlankFifty, setDoubleBlankFifty] = useState(false);
  const [allowChainRuns, setAllowChainRuns] = useState(false);

  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [inspectedRoom, setInspectedRoom] = useState<LiveDominoRoomDoc | null>(null);
  const [openRooms, setOpenRooms] = useState<LiveDominoRoomDoc[]>([]);
  const [loadingOpenRooms, setLoadingOpenRooms] = useState(false);

  const [busyMessage, setBusyMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setSetId(defaultSetId);
  }, [defaultSetId]);

  useEffect(() => {
    if (!open) {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = null;
      }
      return;
    }
    setErrorMsg(null);
    setStatusMsg(null);
  }, [open]);

  useEffect(() => {
    if (!open || !authReady || !initialInviteCode) return;
    setJoinCodeInput(initialInviteCode);
    void (async () => {
      try {
        if (!identity) {
          await ensureGuestSession(loadSavedHandle());
        }
        const found = await getLiveDominoRoom(initialInviteCode);
        if (found && found.status !== 'finished') {
          setInspectedRoom(found);
          setStatusMsg(`Found Mexican Train table ${found.roomCode}. Pick a seat to join.`);
        } else {
          setErrorMsg(`No active Mexican Train table found for code ${initialInviteCode}.`);
        }
      } catch (err) {
        setErrorMsg(formatAuthErrorMessage(err));
      } finally {
        onClearInviteCode?.();
      }
    })();
  }, [open, authReady, initialInviteCode, identity, onClearInviteCode]);

  const ensureSession = useCallback(async (): Promise<ParlorUserIdentity> => {
    if (identity) return identity;
    return ensureGuestSession(loadSavedHandle());
  }, [identity]);

  const refreshOpenRooms = useCallback(async () => {
    setLoadingOpenRooms(true);
    setErrorMsg(null);
    try {
      await ensureSession();
      const rooms = await fetchOpenDominoRooms();
      setOpenRooms(rooms);
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
    } finally {
      setLoadingOpenRooms(false);
    }
  }, [ensureSession]);

  const handleInspectCode = async (rawCode: string) => {
    const code = normalizeRoomCode(rawCode);
    if (!code) {
      setErrorMsg('Enter a 4–8 character room code.');
      return;
    }
    setErrorMsg(null);
    setStatusMsg(null);
    setBusyMessage('Finding table…');
    try {
      await ensureSession();
      const found = await getLiveDominoRoom(code);
      if (!found || found.status === 'finished') {
        setInspectedRoom(null);
        setErrorMsg(`No active Mexican Train table found for code ${code}.`);
      } else {
        setInspectedRoom(found);
      }
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
    } finally {
      setBusyMessage(null);
    }
  };

  const handleCreateRoom = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    setBusyMessage('Opening Mexican Train table…');
    try {
      const me = await ensureSession();
      const created = await createLiveMexicanTrainRoom(me, {
        visibility,
        mtOptions: {
          setId,
          openMexicanImmediately,
          doubleBlankFifty,
          allowChainRuns,
        },
      });
      setInspectedRoom(null);
      onEnterRoom(created.roomCode);
      onClose();
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
    } finally {
      setBusyMessage(null);
    }
  };

  const handleJoinSeat = async (room: LiveDominoRoomDoc, seat: MtSeat) => {
    setErrorMsg(null);
    setStatusMsg(null);
    setBusyMessage(`Taking ${MT_SEAT_META[seat].label} seat…`);
    try {
      const me = await ensureSession();
      await claimDominoSeat(room.roomCode, seat, me);
      setInspectedRoom(null);
      onEnterRoom(room.roomCode);
      onClose();
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
    } finally {
      setBusyMessage(null);
    }
  };

  const handleCopyInvite = async (roomCode: string) => {
    const url = `${window.location.origin}${window.location.pathname}#/dominoes/${roomCode}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedInvite(true);
      setStatusMsg('Invite link copied to clipboard.');
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedInvite(false), 2000);
    } catch {
      setStatusMsg(`Share this code: ${roomCode}`);
    }
  };

  const handleToggleVisibility = async () => {
    if (!activeRoom || !identity) return;
    const nextVis: LiveRoomVisibility = activeRoom.visibility === 'open' ? 'private' : 'open';
    setBusyMessage('Updating visibility…');
    try {
      await toggleDominoRoomVisibility(activeRoom.roomCode, identity.uid, nextVis);
      setStatusMsg(
        nextVis === 'open' ? 'Table is now listed in the open lobby.' : 'Table is now invite-only.'
      );
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
    } finally {
      setBusyMessage(null);
    }
  };

  const handleAssumeHost = async () => {
    if (!activeRoom || !identity) return;
    setBusyMessage('Assuming table host…');
    try {
      await claimDominoHost(activeRoom.roomCode, identity.uid);
      setStatusMsg('You are now hosting bots, draws, and round scoring.');
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
    } finally {
      setBusyMessage(null);
    }
  };

  const handleLeave = async () => {
    if (!activeRoom || !identity) {
      onLeaveRoom();
      return;
    }
    setBusyMessage('Leaving table…');
    try {
      await leaveLiveDominoRoom(activeRoom.roomCode, identity.uid);
      onLeaveRoom();
      setStatusMsg('Left the live domino table.');
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
    } finally {
      setBusyMessage(null);
    }
  };

  if (!open) return null;

  const isHost = Boolean(activeRoom && identity && activeRoom.hostUid === identity.uid);
  const mySeat = activeRoom && identity ? findDominoUserSeat(activeRoom.seats, identity.uid) : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-[5px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="live-domino-modal-title"
    >
      <div
        ref={modalRef}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#C89B54]/30 bg-[#0B0B0D]/88 p-5 text-[#F4EFE4] shadow-[0_28px_72px_rgba(0,0,0,0.78)] backdrop-blur-md sm:p-6"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#FAF7F0]/12 pb-4">
          <div>
            <h2
              id="live-domino-modal-title"
              className="font-display text-2xl font-semibold tracking-[0.01em] text-[#FAF7F0]"
            >
              Live Mexican Train
            </h2>
            <p className="mt-1 text-xs text-[#C9C1B2]">
              Host a private invite table or join an open room. Solo play works anytime without signing in.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close live domino lobby"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#FAF7F0]/15 text-[#DED6C6] transition-colors hover:border-[#C89B54]/60 hover:text-[#FAF7F0]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Account shortcut */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#FAF7F0]/10 pb-3 text-xs">
          <div className="inline-flex items-center gap-2 text-[#DCE6E0]">
            <UserCheck className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
            {identity ? (
              <span>
                Seated as <strong className="text-[#FAF7F0]"><BidiName name={identity.displayName} /></strong>{' '}
                <span className="text-[#A8B6AE]">({formatBadge(identity.accountKind)})</span>
              </span>
            ) : (
              <span>Playing locally · create/join auto-starts a Guest seat</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAccount();
            }}
            className="rr-link text-xs font-medium whitespace-nowrap"
          >
            {identity ? 'Account & Handle' : 'Sign In / Switch Account'}
          </button>
        </div>

        {/* Live Status / Error banners */}
        {busyMessage && (
          <div
            role="status"
            aria-live="polite"
            className="mt-4 rounded-md border border-[#C89B54]/40 bg-[#C89B54]/12 px-3 py-2 text-xs text-[#F4D898]"
          >
            {busyMessage}
          </div>
        )}
        {errorMsg && (
          <div
            role="alert"
            className="mt-4 rounded-md border border-[#D96B5A]/55 bg-[#461E19]/75 px-3 py-2 text-xs text-[#F8D0C8]"
          >
            {errorMsg}
          </div>
        )}
        {statusMsg && !errorMsg && (
          <div
            role="status"
            aria-live="polite"
            className="mt-4 rounded-md border border-[#C89B54]/45 bg-[#241A12]/85 px-3 py-2 text-xs text-[#F4D898]"
          >
            {statusMsg}
          </div>
        )}

        {/* Active Room Panel */}
        {activeRoom && (
          <section className="mt-5 rounded-lg border border-[#C89B54]/35 bg-black/38 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#C89B54]">
                  Active Table · {getDominoSetLabelShort(activeRoom.publicState.options.setId)}
                </p>
                <p className="mt-0.5 font-display text-2xl tracking-[0.06em] text-[#FAF7F0]">
                  {activeRoom.roomCode}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyInvite(activeRoom.roomCode)}
                  className="rr-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap px-3 text-xs"
                >
                  {copiedInvite ? (
                    <Check className="h-3.5 w-3.5 text-[#8BE0B0]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                  )}
                  <span>{copiedInvite ? 'Copied' : 'Copy Invite'}</span>
                </button>
                {isHost && (
                  <button
                    type="button"
                    onClick={() => void handleToggleVisibility()}
                    disabled={Boolean(busyMessage)}
                    className="rr-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap px-3 text-xs"
                  >
                    {activeRoom.visibility === 'open' ? (
                      <Globe className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                    )}
                    <span>{activeRoom.visibility === 'open' ? 'Open Lobby' : 'Invite-Only'}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {MT_SEAT_ORDER.map((seat) => {
                const slot = activeRoom.seats[seat];
                const isMine = mySeat === seat;
                const canClaim = slot.isBot && !isMine;
                return (
                  <div
                    key={seat}
                    className={`flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-xs ${
                      isMine
                        ? 'border-[#D4AB60]/65 bg-[#C89B54]/14'
                        : 'border-[#FAF7F0]/12 bg-black/35'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#B9B0A0]">
                        {MT_SEAT_META[seat].label}
                      </p>
                      <p className="truncate font-medium text-[#FAF7F0]">
                        <BidiName name={slot.displayName} />
                      </p>
                      <p className="text-[11px] text-[#A8B6AE]">{formatBadge(slot.accountKind)}</p>
                    </div>
                    {canClaim && (
                      <button
                        type="button"
                        disabled={Boolean(busyMessage)}
                        onClick={() => void handleJoinSeat(activeRoom, seat)}
                        className="rr-btn-secondary min-h-[34px] shrink-0 whitespace-nowrap px-2.5 text-xs"
                      >
                        Take Seat
                      </button>
                    )}
                    {isMine && (
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#F4D898]">
                        You
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#FAF7F0]/10 pt-3">
              {!isHost && mySeat ? (
                <button
                  type="button"
                  disabled={Boolean(busyMessage)}
                  onClick={() => void handleAssumeHost()}
                  className="rr-btn-secondary inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap px-3 text-xs"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                  <span>Assume Host</span>
                </button>
              ) : (
                <span className="text-[11px] text-[#A8B6AE]">
                  {isHost
                    ? 'You are hosting bot moves, concealed boneyard draws & scoring.'
                    : 'Waiting on table host for bot moves & draws.'}
                </span>
              )}
              <button
                type="button"
                disabled={Boolean(busyMessage)}
                onClick={() => void handleLeave()}
                className="rr-btn-ghost inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap px-3 text-xs text-[#F2B7AE] hover:text-[#FFD6CE]"
              >
                <DoorOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Leave Table</span>
              </button>
            </div>
          </section>
        )}

        {/* Join by Invite Code */}
        <section className="mt-5">
          <label
            htmlFor="domino-invite-code-input"
            className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#B9B0A0]"
          >
            Join by Invite Code
          </label>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              id="domino-invite-code-input"
              type="text"
              value={joinCodeInput}
              onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase().slice(0, 8))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  void handleInspectCode(joinCodeInput);
                }
              }}
              placeholder="E.G. MT77K"
              className="min-h-[40px] w-44 rounded-md border border-[#FAF7F0]/20 bg-black/40 px-3 font-mono text-sm uppercase tracking-[0.16em] text-[#FAF7F0] placeholder:text-[#8E9691] focus:border-[#D4AB60] focus:outline-none"
            />
            <button
              type="button"
              disabled={Boolean(busyMessage)}
              onClick={() => void handleInspectCode(joinCodeInput)}
              className="rr-btn-secondary min-h-[40px] whitespace-nowrap px-4 text-xs"
            >
              Find Table Seats
            </button>
          </div>

          {inspectedRoom && (
            <div className="mt-3 rounded-lg border border-[#C89B54]/35 bg-black/38 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono uppercase tracking-[0.14em] text-[#F4D898]">
                  Table {inspectedRoom.roomCode} · {getDominoSetLabelShort(inspectedRoom.publicState.options.setId)}
                </span>
                <span className="text-[#B9C8C0]">
                  Round {inspectedRoom.publicState.roundNumber} · Engine {inspectedRoom.publicState.enginePip}·{inspectedRoom.publicState.enginePip}
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {MT_SEAT_ORDER.map((seat) => {
                  const slot = inspectedRoom.seats[seat];
                  const isMine = identity?.uid && slot.uid === identity.uid;
                  const openSeat = slot.isBot || isMine;
                  return (
                    <div
                      key={seat}
                      className="flex items-center justify-between gap-2 rounded border border-[#FAF7F0]/12 bg-black/35 px-2.5 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#B9B0A0]">
                          {MT_SEAT_META[seat].label}
                        </span>
                        <p className="truncate text-[#FAF7F0]">
                          <BidiName name={slot.displayName} />
                        </p>
                      </div>
                      {openSeat ? (
                        <button
                          type="button"
                          disabled={Boolean(busyMessage)}
                          onClick={() => void handleJoinSeat(inspectedRoom, seat)}
                          className="rr-btn-primary min-h-[32px] shrink-0 whitespace-nowrap px-3 text-xs"
                        >
                          {isMine ? 'Return' : 'Sit Here'}
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#9EADA5]">Occupied</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Open a New Live Table */}
        <section className="mt-6 border-t border-[#FAF7F0]/12 pt-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#B9B0A0]">
            Open a New Mexican Train Table
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <div
              className="inline-flex rounded-md border border-[#FAF7F0]/18 bg-[#161310]/90 p-0.5"
              role="group"
              aria-label="Table visibility"
            >
              <button
                type="button"
                aria-pressed={visibility === 'private'}
                onClick={() => setVisibility('private')}
                className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded px-3.5 text-xs font-medium transition-colors ${
                  visibility === 'private'
                    ? 'bg-[#C89B54]/24 text-[#FAF7F0]'
                    : 'text-[#B9C8C0] hover:text-[#FAF7F0]'
                }`}
              >
                <Lock className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                <span>Invite-Only</span>
              </button>
              <button
                type="button"
                aria-pressed={visibility === 'open'}
                onClick={() => setVisibility('open')}
                className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded px-3.5 text-xs font-medium transition-colors ${
                  visibility === 'open'
                    ? 'bg-[#C89B54]/24 text-[#FAF7F0]'
                    : 'text-[#B9C8C0] hover:text-[#FAF7F0]'
                }`}
              >
                <Globe className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                <span>Open Lobby</span>
              </button>
            </div>

            <div
              className="inline-flex rounded-md border border-[#FAF7F0]/18 bg-[#161310]/90 p-0.5"
              role="group"
              aria-label="Domino set size"
            >
              {(['double-12', 'double-9', 'double-6'] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={setId === id}
                  onClick={() => setSetId(id)}
                  className={`inline-flex min-h-[36px] items-center justify-center whitespace-nowrap rounded px-3 text-xs font-medium transition-colors ${
                    setId === id
                      ? 'bg-[#C89B54]/24 text-[#FAF7F0]'
                      : 'text-[#B9C8C0] hover:text-[#FAF7F0]'
                  }`}
                >
                  {getDominoSetLabelShort(id)}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#DED6C6]">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={openMexicanImmediately}
                onChange={(e) => setOpenMexicanImmediately(e.target.checked)}
                className="h-4 w-4 rounded border-[#FAF7F0]/30 accent-[#D4AB60]"
              />
              <span>Mexican Train open from turn 1</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={doubleBlankFifty}
                onChange={(e) => setDoubleBlankFifty(e.target.checked)}
                className="h-4 w-4 rounded border-[#FAF7F0]/30 accent-[#D4AB60]"
              />
              <span>Double-blank (0·0) scores 50 pts</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={allowChainRuns}
                onChange={(e) => setAllowChainRuns(e.target.checked)}
                className="h-4 w-4 rounded border-[#FAF7F0]/30 accent-[#D4AB60]"
              />
              <span>Chain Runs (play any length matching run per turn)</span>
            </label>
          </div>

          <div className="mt-4">
            <button
              type="button"
              disabled={Boolean(busyMessage)}
              onClick={() => void handleCreateRoom()}
              className="rr-btn-primary inline-flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap px-5 text-sm font-medium"
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              <span>Open Live Table</span>
            </button>
          </div>
        </section>

        {/* Open Parlor Tables */}
        <section className="mt-6 border-t border-[#FAF7F0]/12 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#B9B0A0]">
              Open Domino Tables
            </p>
            <button
              type="button"
              disabled={loadingOpenRooms}
              onClick={() => void refreshOpenRooms()}
              className="rr-btn-secondary inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap px-3 text-xs"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 text-[#E6C580] ${loadingOpenRooms ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Browse Open Tables</span>
            </button>
          </div>

          {openRooms.length === 0 ? (
            <p className="mt-2.5 text-xs text-[#A8B6AE]">
              No open Mexican Train tables loaded yet. Click Browse Open Tables to refresh.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {openRooms.map((room) => {
                const openSlots = MT_SEAT_ORDER.filter((s) => room.seats[s].isBot);
                return (
                  <div
                    key={room.roomCode}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#FAF7F0]/12 bg-black/35 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-mono text-sm tracking-[0.12em] text-[#FAF7F0]">
                        {room.roomCode}{' '}
                        <span className="font-sans text-[11px] tracking-normal text-[#C89B54]">
                          {getDominoSetLabelShort(room.publicState.options.setId)}
                        </span>
                      </p>
                      <p className="text-[11px] text-[#A8B6AE]">
                        Round {room.publicState.roundNumber} · Engine {room.publicState.enginePip}·{room.publicState.enginePip} · {room.memberUids.length}/4 humans
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={Boolean(busyMessage) || openSlots.length === 0}
                      onClick={() => setInspectedRoom(room)}
                      className="rr-btn-secondary min-h-[34px] whitespace-nowrap px-3 text-xs"
                    >
                      {openSlots.length > 0 ? 'View Seats' : 'Full'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
