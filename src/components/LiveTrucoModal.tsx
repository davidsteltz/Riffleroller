import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  DoorOpen,
  Globe,
  Lock,
  RefreshCw,
  Users,
  X,
} from 'lucide-react';
import { getTrucoSeats, type TrucoFormat, type TrucoSeat } from '../engine/trucoEngine';
import { BidiName } from './BidiName';
import {
  claimSeatInTrucoRoom,
  createLiveTrucoRoom,
  fetchOpenTrucoRooms,
  getLiveTrucoRoom,
  leaveLiveTrucoRoom,
  toggleTrucoRoomVisibility,
} from '../engine/liveTruco';
import {
  findTrucoUserSeat,
  normalizeRoomCode,
  type LiveTrucoRoomDoc,
} from '../engine/liveTrucoModel';
import type { LiveRoomVisibility } from '../engine/liveEuchreModel';
import { ensureGuestSession, type ParlorUserIdentity } from '../engine/parlorAuth';
import { useDialogFocus } from '../hooks/useDialogFocus';

interface LiveTrucoModalProps {
  open: boolean;
  identity: ParlorUserIdentity | null;
  activeRoom: LiveTrucoRoomDoc | null;
  initialInviteCode?: string | null;
  onEnterRoom: (roomCode: string) => void;
  onLeaveRoom: () => void;
  onClearInviteCode?: () => void;
  onClose: () => void;
}

const SEAT_TITLE: Record<TrucoSeat, string> = {
  south: 'South',
  west: 'West',
  north: 'North',
  east: 'East',
};

export const LiveTrucoModal: React.FC<LiveTrucoModalProps> = ({
  open,
  identity,
  activeRoom,
  initialInviteCode = null,
  onEnterRoom,
  onLeaveRoom,
  onClearInviteCode,
  onClose,
}) => {
  const modalRef = useRef<HTMLDivElement | null>(null);
  useDialogFocus(open, modalRef, onClose, true);

  const [format, setFormat] = useState<TrucoFormat>('1v1');
  const [targetScore, setTargetScore] = useState<15 | 30>(30);
  const [florEnabled, setFlorEnabled] = useState(false);
  const [visibility, setVisibility] = useState<LiveRoomVisibility>('private');
  const [joinCode, setJoinCode] = useState(initialInviteCode ?? '');
  const [openRooms, setOpenRooms] = useState<LiveTrucoRoomDoc[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (initialInviteCode) setJoinCode(initialInviteCode);
  }, [initialInviteCode]);

  const refreshOpenRooms = useCallback(async () => {
    if (!identity) return;
    setLoadingRooms(true);
    try {
      const list = await fetchOpenTrucoRooms();
      setOpenRooms(list);
    } catch {
      // ignore list errors when unauthenticated
    } finally {
      setLoadingRooms(false);
    }
  }, [identity]);

  useEffect(() => {
    if (open && !activeRoom && identity) {
      void refreshOpenRooms();
    }
  }, [activeRoom, identity, open, refreshOpenRooms]);

  if (!open) return null;

  const ensureIdentity = async (): Promise<ParlorUserIdentity> => {
    if (identity) return identity;
    return ensureGuestSession();
  };

  const handleCreateRoom = async () => {
    setBusy(true);
    setError(null);
    try {
      const activeId = await ensureIdentity();
      const code = await createLiveTrucoRoom(activeId, {
        format,
        targetScore,
        florEnabled,
        visibility,
      });
      onEnterRoom(code);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create Truco room.');
    } finally {
      setBusy(false);
    }
  };

  const handleJoinCode = async (raw?: string) => {
    const code = normalizeRoomCode(raw ?? joinCode);
    if (code.length < 4) {
      setError('Enter a valid room code.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const activeId = await ensureIdentity();
      const room = await getLiveTrucoRoom(code);
      if (!room) {
        setError(`Room ${code} was not found.`);
        return;
      }
      const existingSeat = findTrucoUserSeat(room.seats, activeId.uid, room.publicState.options.format);
      if (!existingSeat) {
        const seats = getTrucoSeats(room.publicState.options.format);
        const openSeat = seats.find((s) => room.seats[s]?.uid === null);
        if (!openSeat) {
          setError('All seats in that Truco room are taken.');
          return;
        }
        await claimSeatInTrucoRoom(code, openSeat, activeId);
      }
      onClearInviteCode?.();
      onEnterRoom(code);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to join room.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyLink = async () => {
    if (!activeRoom) return;
    const url = `${window.location.origin}${window.location.pathname}#/truco/${activeRoom.roomCode}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const isHost = Boolean(activeRoom && identity && activeRoom.hostUid === identity.uid);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Live Truco Lobby"
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#090705]/82 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className="w-full max-w-[540px] overflow-hidden rounded-2xl border border-[#C89B54]/45 bg-[#0E0E11]/[0.96] shadow-[0_32px_90px_rgba(0,0,0,0.86)] focus:outline-none"
      >
        <div className="flex items-center justify-between border-b border-[#C89B54]/22 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#E6C580]" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-[#FAF7F0]">
              Live Truco Table
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Live Truco Lobby"
            className="rounded-lg p-1.5 text-[#C8BEAD] hover:bg-white/[0.06] hover:text-[#FAF7F0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[80vh] overflow-y-auto scrollbar-quiet p-5 space-y-5">
          {error && (
            <div className="rounded-lg border border-[#C64B3D]/55 bg-[#C64B3D]/12 px-3 py-2 text-xs text-[#F5C1BA]">
              {error}
            </div>
          )}

          {activeRoom ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C89B54]/30 bg-black/35 p-3.5">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D8BE87]">
                    Room Code · {activeRoom.publicState.options.format} · to {activeRoom.publicState.options.targetScore}
                  </p>
                  <p className="font-display text-2xl font-semibold tracking-wider text-[#F6E2AE]">
                    {activeRoom.roomCode}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyLink()}
                    className="rr-btn-secondary min-h-[34px] px-3 text-xs"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-[#8CD9A8]" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy Invite'}</span>
                  </button>
                  {isHost && (
                    <button
                      type="button"
                      onClick={() =>
                        void toggleTrucoRoomVisibility(
                          activeRoom.roomCode,
                          activeRoom.visibility === 'open' ? 'private' : 'open'
                        )
                      }
                      className="rr-btn-ghost min-h-[34px] px-2.5 text-xs"
                    >
                      {activeRoom.visibility === 'open' ? (
                        <Globe className="h-3.5 w-3.5 text-[#E6C580]" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                      <span>{activeRoom.visibility === 'open' ? 'Open' : 'Private'}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {getTrucoSeats(activeRoom.publicState.options.format).map((seat) => {
                  const slot = activeRoom.seats[seat];
                  const isMine = identity && slot.uid === identity.uid;
                  return (
                    <div
                      key={seat}
                      className={`rounded-xl border p-3 ${
                        isMine ? 'border-[#D4AB60]/65 bg-[#C89B54]/12' : 'border-[#FAF7F0]/12 bg-black/25'
                      }`}
                    >
                      <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#D8BE87]">
                        {SEAT_TITLE[seat]}
                      </p>
                      <p className="mt-0.5 truncate text-sm font-medium text-[#FAF7F0]">
                        <BidiName name={slot.displayName} />
                      </p>
                      {!isMine && slot.uid === null && identity && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void claimSeatInTrucoRoom(activeRoom.roomCode, seat, identity)}
                          className="rr-link mt-1.5 text-[11px]"
                        >
                          Take seat
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (identity) {
                      void leaveLiveTrucoRoom(activeRoom.roomCode, identity.uid);
                    }
                    onLeaveRoom();
                    onClose();
                  }}
                  className="rr-btn-ghost inline-flex items-center gap-1.5 px-3 py-2 text-xs text-[#EAB3A8]"
                >
                  <DoorOpen className="h-3.5 w-3.5" />
                  <span>Leave Table</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rr-btn-primary px-4 py-2 text-xs font-semibold"
                >
                  Return to Felt
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-3 rounded-xl border border-[#C89B54]/24 bg-black/30 p-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D8BE87]">
                  Host a New Table
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="rr-seg gap-0.5 bg-black/40">
                    {(['1v1', '2v2'] as TrucoFormat[]).map((f) => (
                      <button
                        key={f}
                        type="button"
                        data-active={format === f ? 'true' : 'false'}
                        onClick={() => setFormat(f)}
                        className="rr-seg-item px-3 py-1 text-xs"
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                  <div className="rr-seg gap-0.5 bg-black/40">
                    {([15, 30] as const).map((pts) => (
                      <button
                        key={pts}
                        type="button"
                        data-active={targetScore === pts ? 'true' : 'false'}
                        onClick={() => setTargetScore(pts)}
                        className="rr-seg-item px-3 py-1 text-xs"
                      >
                        To {pts}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    aria-pressed={florEnabled}
                    onClick={() => setFlorEnabled((v) => !v)}
                    className={`rr-btn-secondary min-h-[32px] px-2.5 text-xs ${
                      florEnabled ? '!border-[#D4AB60] !bg-[#C89B54]/20 !text-[#F6E2AE]' : ''
                    }`}
                  >
                    Flor {florEnabled ? 'On' : 'Off'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibility((v) => (v === 'open' ? 'private' : 'open'))}
                    className="rr-btn-ghost min-h-[32px] px-2.5 text-xs"
                  >
                    {visibility === 'open' ? <Globe className="h-3.5 w-3.5 text-[#E6C580]" /> : <Lock className="h-3.5 w-3.5" />}
                    <span>{visibility === 'open' ? 'Open' : 'Private'}</span>
                  </button>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleCreateRoom()}
                  className="rr-btn-primary w-full min-h-[38px] text-xs font-semibold"
                >
                  Create Live Truco Room
                </button>
              </div>

              <div className="space-y-2.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D8BE87]">
                  Join by Room Code
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={joinCode}
                    onChange={(e) => setJoinCode(normalizeRoomCode(e.target.value))}
                    placeholder="ABCDE"
                    maxLength={8}
                    className="min-h-[38px] flex-1 rounded-lg border border-[#FAF7F0]/18 bg-black/45 px-3 font-mono text-sm uppercase tracking-widest text-[#FAF7F0] focus:border-[#D4AB60] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={busy || joinCode.length < 4}
                    onClick={() => void handleJoinCode()}
                    className="rr-btn-secondary min-h-[38px] px-4 text-xs font-semibold"
                  >
                    Join
                  </button>
                </div>
              </div>

              {identity && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#D8BE87]">
                      Open Tables
                    </p>
                    <button
                      type="button"
                      onClick={() => void refreshOpenRooms()}
                      className="rr-link-subtle inline-flex items-center gap-1 text-[11px]"
                    >
                      <RefreshCw className={`h-3 w-3 ${loadingRooms ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>
                  </div>
                  {openRooms.length === 0 ? (
                    <p className="rounded-lg border border-[#FAF7F0]/10 bg-black/20 px-3 py-3 text-center text-xs text-[#A8B0AC]">
                      No open Truco tables right now.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {openRooms.map((room) => (
                        <button
                          key={room.roomCode}
                          type="button"
                          onClick={() => void handleJoinCode(room.roomCode)}
                          className="flex w-full items-center justify-between rounded-xl border border-[#FAF7F0]/12 bg-black/25 px-3.5 py-2.5 text-left hover:border-[#D4AB60]/55"
                        >
                          <div>
                            <span className="font-mono text-xs font-semibold text-[#F6E2AE]">
                              {room.roomCode}
                            </span>
                            <span className="ml-2 text-xs text-[#DCE6E0]">
                              {room.publicState.options.format} · to {room.publicState.options.targetScore}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] text-[#C6C0B4]">
                            {room.memberUids.length}/{getTrucoSeats(room.publicState.options.format).length} seated
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
