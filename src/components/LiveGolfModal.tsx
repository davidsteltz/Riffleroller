import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  DoorOpen,
  Globe,
  Lock,
  Plus,
  RefreshCw,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { BidiName } from './BidiName';
import {
  GOLF_ON_DISCARD_OPTIONS,
  computeGolfDeckCount,
  getGolfOnDiscardMeta,
  type GolfOnDiscardRule,
  type GolfTotalHoles,
} from '../engine/golfEngine';
import {
  addBotToLiveGolfLobby,
  createLiveGolfRoom,
  fetchOpenGolfRooms,
  getLiveGolfRoom,
  joinLiveGolfRoom,
  leaveLiveGolfRoom,
  removeBotFromLiveGolfLobby,
  startLiveGolfMatch,
  toggleGolfRoomVisibility,
  updateLiveGolfOnDiscardRule,
} from '../engine/liveGolf';
import {
  MAX_LIVE_GOLF_PLAYERS,
  type LiveGolfRoomDoc,
} from '../engine/liveGolfModel';
import { normalizeRoomCode, type LiveRoomVisibility } from '../engine/liveEuchreModel';
import { ensureGuestSession, type ParlorUserIdentity } from '../engine/parlorAuth';
import { loadGolfOnDiscardPref, saveGolfOnDiscardPref } from '../engine/sessionStorage';
import { useDialogFocus } from '../hooks/useDialogFocus';

interface LiveGolfModalProps {
  open: boolean;
  identity: ParlorUserIdentity | null;
  activeRoom: LiveGolfRoomDoc | null;
  initialInviteCode?: string | null;
  onEnterRoom: (roomCode: string) => void;
  onLeaveRoom: () => void;
  onClearInviteCode?: () => void;
  onClose: () => void;
}

export const LiveGolfModal: React.FC<LiveGolfModalProps> = ({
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

  const [totalHoles, setTotalHoles] = useState<GolfTotalHoles>(9);
  const [twosMinusTwo, setTwosMinusTwo] = useState(true);
  const [keepTripleTwos, setKeepTripleTwos] = useState(false);
  const [includeJokers, setIncludeJokers] = useState(false);
  const [wildJokers, setWildJokers] = useState(false);
  const [onDiscard, setOnDiscard] = useState<GolfOnDiscardRule>(() => loadGolfOnDiscardPref());
  const [initialBots, setInitialBots] = useState<number>(1);
  const [visibility, setVisibility] = useState<LiveRoomVisibility>('private');
  const [joinCode, setJoinCode] = useState(initialInviteCode ?? '');
  const [openRooms, setOpenRooms] = useState<LiveGolfRoomDoc[]>([]);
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
      const list = await fetchOpenGolfRooms();
      setOpenRooms(list);
    } catch {
      // Ignore list errors when unauthenticated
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
      const code = await createLiveGolfRoom(activeId, {
        totalHoles,
        twosMinusTwo,
        keepTripleTwos: twosMinusTwo && keepTripleTwos,
        includeJokers,
        wildJokers: includeJokers && wildJokers,
        botCount: 3,
        onDiscard,
        visibility,
        initialBots,
      });
      onEnterRoom(code);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create 9-Card Golf room.');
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
      const room = await getLiveGolfRoom(code);
      if (!room) {
        setError(`Room ${code} was not found.`);
        return;
      }
      await joinLiveGolfRoom(code, activeId);
      onClearInviteCode?.();
      onEnterRoom(code);
      if (room.status === 'active') {
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to join room.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyLink = async () => {
    if (!activeRoom) return;
    const url = `${window.location.origin}${window.location.pathname}#/golf/${activeRoom.roomCode}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleLeave = async () => {
    if (!activeRoom || !identity) {
      onLeaveRoom();
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await leaveLiveGolfRoom(activeRoom.roomCode, identity.uid);
      onLeaveRoom();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not leave room.');
    } finally {
      setBusy(false);
    }
  };

  const handleStartMatch = async () => {
    if (!activeRoom) return;
    setBusy(true);
    setError(null);
    try {
      await startLiveGolfMatch(activeRoom);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not deal Hole 1.');
    } finally {
      setBusy(false);
    }
  };

  const isHost = Boolean(activeRoom && identity && activeRoom.hostUid === identity.uid);
  const activeDeckCount = activeRoom
    ? computeGolfDeckCount(Math.max(2, activeRoom.players.length))
    : 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[5px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="live-golf-modal-heading"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        data-testid="live-golf-modal"
        className="w-full max-w-lg rounded-2xl border border-[#C89B54]/35 bg-[#0C1411]/95 p-5 sm:p-6 text-[#F5F1E6] shadow-[0_24px_64px_rgba(0,0,0,0.78)] focus:outline-none max-h-[90vh] overflow-y-auto scrollbar-quiet"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#FAF7F0]/10 pb-3.5">
          <div>
            <h2
              id="live-golf-modal-heading"
              className="font-display text-xl font-semibold text-[#FAF7F0]"
            >
              Live 9-Card Golf Table
            </h2>
            <p className="mt-0.5 text-xs text-[#C2CCC6]">
              2–4 players share 1 deck; 5+ players automatically shuffle in extra 52-card decks.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Live 9-Card Golf modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#C9C3B4] hover:bg-[#FAF7F0]/10 hover:text-[#FAF7F0] transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-3 rounded-lg border border-[#D47A6A]/45 bg-[#3A1612]/80 px-3 py-2 text-xs text-[#F7D7D0]"
          >
            {error}
          </div>
        )}

        {activeRoom ? (
          <div className="mt-4 space-y-4">
            {/* Room Code & Invite Header */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#C89B54]/30 bg-black/35 px-3.5 py-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C89B54]">
                  Room Code
                </p>
                <p className="font-mono text-lg font-semibold tracking-[0.16em] text-[#FAF7F0]">
                  {activeRoom.roomCode}
                </p>
                <p className="mt-0.5 font-mono text-[10.5px] text-[#C4BFB2] tabular-nums">
                  {activeRoom.players.length} seated · {activeDeckCount}{' '}
                  {activeDeckCount === 1 ? 'deck' : 'decks'} · {activeRoom.publicState.options.totalHoles} holes ·{' '}
                  {getGolfOnDiscardMeta(activeRoom.publicState.options.onDiscard).shortLabel}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {isHost && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void toggleGolfRoomVisibility(
                        activeRoom.roomCode,
                        identity!.uid,
                        activeRoom.visibility === 'open' ? 'private' : 'open'
                      )
                    }
                    className="rr-btn-secondary px-2.5 py-1.5 text-xs"
                  >
                    {activeRoom.visibility === 'open' ? (
                      <>
                        <Globe className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                        <span>Open</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                        <span>Private</span>
                      </>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void handleCopyLink()}
                  className="rr-btn-secondary px-3 py-1.5 text-xs"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#88D4A2]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                      <span>Copy Invite</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Host On Discard Rule Control (locked mid-hole, applies next hole) */}
            {isHost && (() => {
              const currentRule = activeRoom.publicState.options.onDiscard ?? 'no-flip';
              const pendingRule = activeRoom.publicState.pendingOnDiscard ?? null;
              const selectedRule = pendingRule ?? currentRule;
              const midHole =
                activeRoom.status === 'active' &&
                activeRoom.publicState.phase !== 'hole_complete' &&
                activeRoom.publicState.phase !== 'match_complete';
              return (
                <div className="space-y-1.5 rounded-xl border border-[#C89B54]/22 bg-black/24 px-3.5 py-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#C4BFB2]">
                      On Discard
                    </span>
                    <span className="text-[10.5px] text-[#D8BE87]">
                      {midHole
                        ? pendingRule
                          ? `Next hole: ${getGolfOnDiscardMeta(pendingRule).label}`
                          : 'Locked until next hole'
                        : getGolfOnDiscardMeta(currentRule).shortLabel}
                    </span>
                  </div>
                  <div
                    role="group"
                    aria-label="Live table On Discard rule"
                    className="rr-seg w-full grid grid-cols-3 bg-black/45"
                  >
                    {GOLF_ON_DISCARD_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={busy}
                        data-active={selectedRule === opt.id ? 'true' : 'false'}
                        onClick={() => {
                          saveGolfOnDiscardPref(opt.id);
                          void updateLiveGolfOnDiscardRule(activeRoom.roomCode, identity!.uid, opt.id);
                        }}
                        className="rr-seg-item py-1 text-[11px] font-medium"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-[#B8C4BC]">
                    {getGolfOnDiscardMeta(selectedRule).description}
                  </p>
                </div>
              );
            })()}

            {/* Seated Players Roster */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#C4BFB2]">
                  Seated Players ({activeRoom.players.length}/{MAX_LIVE_GOLF_PLAYERS})
                </span>
                {isHost && activeRoom.status === 'lobby' && (
                  <button
                    type="button"
                    disabled={busy || activeRoom.players.length >= MAX_LIVE_GOLF_PLAYERS}
                    onClick={() => void addBotToLiveGolfLobby(activeRoom.roomCode, identity!.uid)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#C89B54]/40 px-2 py-1 text-[11px] font-medium text-[#E6C580] hover:bg-[#C89B54]/14 disabled:opacity-40"
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" />
                    <span>Add Bot</span>
                  </button>
                )}
              </div>

              <div className="max-h-[210px] space-y-1.5 overflow-y-auto scrollbar-quiet pr-1">
                {activeRoom.players.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-lg border border-[#FAF7F0]/10 bg-black/28 px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Users className="h-3.5 w-3.5 text-[#C89B54] shrink-0" aria-hidden="true" />
                      <BidiName name={p.displayName} className="truncate font-medium text-[#FAF7F0]" />
                      {p.uid === activeRoom.hostUid && (
                        <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#E6C580]">
                          Host
                        </span>
                      )}
                      {p.isBot && (
                        <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#A8B8AF]">
                          Bot
                        </span>
                      )}
                    </div>
                    {isHost && activeRoom.status === 'lobby' && p.isBot && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          void removeBotFromLiveGolfLobby(activeRoom.roomCode, identity!.uid, p.id)
                        }
                        aria-label={`Remove ${p.displayName}`}
                        className="text-[#D4A096] hover:text-[#F4BEB4] p-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Lobby / Active Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#FAF7F0]/10 pt-3.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleLeave()}
                className="rr-btn-secondary px-3 py-2 text-xs text-[#E8C8B8]"
              >
                <DoorOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Leave Room</span>
              </button>

              {activeRoom.status === 'lobby' ? (
                isHost ? (
                  <button
                    type="button"
                    disabled={busy || activeRoom.players.length < 2}
                    onClick={() => void handleStartMatch()}
                    className="rr-btn-primary px-4 py-2 text-xs disabled:opacity-45"
                  >
                    Deal Hole 1 ({activeDeckCount} {activeDeckCount === 1 ? 'Deck' : 'Decks'})
                  </button>
                ) : (
                  <span className="font-mono text-[11px] text-[#C8BFA8]">
                    Waiting for host to deal…
                  </span>
                )
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="rr-btn-primary px-4 py-2 text-xs"
                >
                  Return to Table
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-5">
            {/* Create a Live Golf Room */}
            <div className="space-y-3 rounded-xl border border-[#C89B54]/24 bg-black/28 p-4">
              <h3 className="font-display text-base font-semibold text-[#FAF7F0]">
                Host a New Table
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                <div>
                  <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C4BFB2]">
                    Course Length
                  </p>
                  <div className="rr-seg w-full grid grid-cols-3 bg-black/45">
                    {([3, 9, 18] as GolfTotalHoles[]).map((h) => (
                      <button
                        key={h}
                        type="button"
                        data-active={totalHoles === h ? 'true' : 'false'}
                        onClick={() => setTotalHoles(h)}
                        className="rr-seg-item py-1.5 text-xs font-medium"
                      >
                        {h}H
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C4BFB2]">
                    Starting Bots
                  </p>
                  <div className="rr-seg w-full grid grid-cols-4 bg-black/45">
                    {[0, 1, 2, 3].map((b) => (
                      <button
                        key={b}
                        type="button"
                        data-active={initialBots === b ? 'true' : 'false'}
                        onClick={() => setInitialBots(b)}
                        className="rr-seg-item py-1.5 text-xs font-medium"
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#E6DFCE]">Twos (2s)</span>
                  <div className="rr-seg bg-black/45">
                    <button
                      type="button"
                      data-active={twosMinusTwo ? 'true' : 'false'}
                      onClick={() => setTwosMinusTwo(true)}
                      className="rr-seg-item px-2.5 py-1 text-[11px]"
                    >
                      −2
                    </button>
                    <button
                      type="button"
                      data-active={!twosMinusTwo ? 'true' : 'false'}
                      onClick={() => {
                        setTwosMinusTwo(false);
                        setKeepTripleTwos(false);
                      }}
                      className="rr-seg-item px-2.5 py-1 text-[11px]"
                    >
                      +2
                    </button>
                  </div>
                </div>

                <div className={`flex items-center justify-between gap-2 ${twosMinusTwo ? '' : 'opacity-60'}`}>
                  <span className="text-[#E6DFCE]">Triple 2s</span>
                  <div className="rr-seg bg-black/45">
                    <button
                      type="button"
                      data-active={!(twosMinusTwo && keepTripleTwos) ? 'true' : 'false'}
                      onClick={() => setKeepTripleTwos(false)}
                      className="rr-seg-item px-2.5 py-1 text-[11px]"
                    >
                      0
                    </button>
                    <button
                      type="button"
                      data-active={Boolean(twosMinusTwo && keepTripleTwos) ? 'true' : 'false'}
                      onClick={() => {
                        setTwosMinusTwo(true);
                        setKeepTripleTwos(true);
                      }}
                      className="rr-seg-item px-2.5 py-1 text-[11px]"
                    >
                      −6
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#E6DFCE]">Jokers (−2)</span>
                  <div className="rr-seg bg-black/45">
                    <button
                      type="button"
                      data-active={!includeJokers ? 'true' : 'false'}
                      onClick={() => {
                        setIncludeJokers(false);
                        setWildJokers(false);
                      }}
                      className="rr-seg-item px-2.5 py-1 text-[11px]"
                    >
                      Off
                    </button>
                    <button
                      type="button"
                      data-active={includeJokers ? 'true' : 'false'}
                      onClick={() => setIncludeJokers(true)}
                      className="rr-seg-item px-2.5 py-1 text-[11px]"
                    >
                      On
                    </button>
                  </div>
                </div>

                <div className={`flex items-center justify-between gap-2 ${includeJokers ? '' : 'opacity-60'}`}>
                  <span className="text-[#E6DFCE]">Wild Jokers</span>
                  <div className="rr-seg bg-black/45">
                    <button
                      type="button"
                      data-active={!(includeJokers && wildJokers) ? 'true' : 'false'}
                      onClick={() => setWildJokers(false)}
                      className="rr-seg-item px-2.5 py-1 text-[11px]"
                    >
                      Off
                    </button>
                    <button
                      type="button"
                      data-active={Boolean(includeJokers && wildJokers) ? 'true' : 'false'}
                      onClick={() => {
                        setIncludeJokers(true);
                        setWildJokers(true);
                      }}
                      className="rr-seg-item px-2.5 py-1 text-[11px]"
                    >
                      On
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#C4BFB2]">
                    On Discard
                  </p>
                  <div
                    role="group"
                    aria-label="On Discard rule"
                    className="rr-seg w-full grid grid-cols-3 bg-black/45"
                  >
                    {GOLF_ON_DISCARD_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        data-testid={`live-golf-rule-ondiscard-${opt.id}`}
                        data-active={onDiscard === opt.id ? 'true' : 'false'}
                        onClick={() => {
                          setOnDiscard(opt.id);
                          saveGolfOnDiscardPref(opt.id);
                        }}
                        className="rr-seg-item py-1.5 text-[11px] font-medium"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <p className="mt-1 text-[11px] text-[#B8C4BC]">
                    {getGolfOnDiscardMeta(onDiscard).description}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="rr-seg bg-black/45 text-xs">
                  <button
                    type="button"
                    data-active={visibility === 'private' ? 'true' : 'false'}
                    onClick={() => setVisibility('private')}
                    className="rr-seg-item px-3 py-1 text-[11px]"
                  >
                    Private Link
                  </button>
                  <button
                    type="button"
                    data-active={visibility === 'open' ? 'true' : 'false'}
                    onClick={() => setVisibility('open')}
                    className="rr-seg-item px-3 py-1 text-[11px]"
                  >
                    Open Parlor
                  </button>
                </div>

                <button
                  type="button"
                  data-testid="live-golf-create-btn"
                  disabled={busy}
                  onClick={() => void handleCreateRoom()}
                  className="rr-btn-primary px-4 py-2 text-xs"
                >
                  {busy ? 'Opening…' : 'Create Live Table'}
                </button>
              </div>
            </div>

            {/* Join by Room Code */}
            <div className="space-y-2.5 rounded-xl border border-[#FAF7F0]/12 bg-black/24 p-4">
              <h3 className="font-display text-base font-semibold text-[#FAF7F0]">
                Join by Room Code
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleJoinCode();
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="e.g. G7K2M"
                  maxLength={8}
                  aria-label="9-Card Golf room code"
                  className="flex-1 rounded-lg border border-[#C89B54]/30 bg-black/45 px-3 py-2 font-mono text-sm uppercase tracking-[0.14em] text-[#FAF7F0] placeholder:text-[#8E9B94] focus:border-[#E6C580] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={busy || joinCode.trim().length < 4}
                  className="rr-btn-secondary px-4 py-2 text-xs disabled:opacity-45"
                >
                  Join
                </button>
              </form>
            </div>

            {/* Open Parlor Tables */}
            {identity && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#C4BFB2]">
                    Open Parlor Tables
                  </span>
                  <button
                    type="button"
                    onClick={() => void refreshOpenRooms()}
                    className="inline-flex items-center gap-1 text-[11px] text-[#E6C580] hover:text-[#FAF0D7]"
                  >
                    <RefreshCw className={`h-3 w-3 ${loadingRooms ? 'animate-spin' : ''}`} aria-hidden="true" />
                    <span>Refresh</span>
                  </button>
                </div>

                {openRooms.length === 0 ? (
                  <p className="text-xs text-[#9EABA4]">
                    No open 9-Card Golf tables right now — create one above to invite friends.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {openRooms.map((room) => (
                      <div
                        key={room.roomCode}
                        className="flex items-center justify-between rounded-lg border border-[#FAF7F0]/10 bg-black/28 px-3 py-2 text-xs"
                      >
                        <div>
                          <span className="font-mono font-semibold text-[#FAF7F0]">
                            {room.roomCode}
                          </span>
                          <span className="ml-2 text-[#C2CCC6]">
                            {room.players.length} players · {room.publicState.options.totalHoles}H
                          </span>
                        </div>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleJoinCode(room.roomCode)}
                          className="rr-btn-secondary px-3 py-1 text-[11px]"
                        >
                          Join
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
