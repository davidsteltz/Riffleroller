import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Dices,
  DoorOpen,
  Globe,
  Lock,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { EUCHRE_SEAT_ORDER, getPartnerSeat, type EuchreSeat } from '../engine/euchreEngine';
import { BidiName } from './BidiName';
import {
  claimHostInRoom,
  claimSeatInRoom,
  createLiveEuchreRoom,
  fetchOpenEuchreRooms,
  getLiveEuchreRoom,
  leaveLiveEuchreRoom,
  toggleLiveRoomVisibility,
} from '../engine/liveEuchre';
import {
  findUserSeat,
  normalizeRoomCode,
  type LiveEuchreRoomDoc,
  type LiveRoomVisibility,
} from '../engine/liveEuchreModel';
import {
  ensureGuestSession,
  formatAuthErrorMessage,
  generateParlorHandle,
  loadSavedHandle,
  registerRifflerollerAccount,
  signInRifflerollerAccount,
  signInWithGoogleParlor,
  signOutParlor,
  updateParlorHandle,
  type AccountKind,
  type ParlorUserIdentity,
} from '../engine/parlorAuth';
import { useDialogFocus } from '../hooks/useDialogFocus';

interface LiveEuchreModalProps {
  open: boolean;
  initialTab?: 'table' | 'account';
  identity: ParlorUserIdentity | null;
  activeRoom: LiveEuchreRoomDoc | null;
  initialInviteCode?: string | null;
  defaultStickTheDealer: boolean;
  onEnterRoom: (roomCode: string) => void;
  onLeaveRoom: () => void;
  onClearInviteCode?: () => void;
  onClose: () => void;
  skipFoyerOnReturn?: boolean;
  onToggleSkipFoyer?: () => void;
}

const SEAT_TITLE: Record<EuchreSeat, string> = {
  south: 'South',
  west: 'West',
  north: 'North',
  east: 'East',
};

function formatAccountBadge(kind: AccountKind | 'bot'): string {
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

export const LiveEuchreModal: React.FC<LiveEuchreModalProps> = ({
  open,
  initialTab = 'table',
  identity,
  activeRoom,
  initialInviteCode = null,
  defaultStickTheDealer,
  onEnterRoom,
  onLeaveRoom,
  onClearInviteCode,
  onClose,
  skipFoyerOnReturn = false,
  onToggleSkipFoyer,
}) => {
  const modalRef = useRef<HTMLDivElement | null>(null);
  useDialogFocus(open, modalRef, onClose, true);

  const [tab, setTab] = useState<'table' | 'account'>(initialTab);
  const [handleInput, setHandleInput] = useState(() => identity?.displayName ?? loadSavedHandle());
  const [authSubMode, setAuthSubMode] = useState<'signin' | 'register'>('signin');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

  const [visibility, setVisibility] = useState<LiveRoomVisibility>('private');
  const [stickTheDealer, setStickTheDealer] = useState(defaultStickTheDealer);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [inspectedRoom, setInspectedRoom] = useState<LiveEuchreRoomDoc | null>(null);
  const [openRooms, setOpenRooms] = useState<LiveEuchreRoomDoc[]>([]);
  const [loadingOpenRooms, setLoadingOpenRooms] = useState(false);

  const [busyMessage, setBusyMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const inviteCopyTimerRef = useRef<number | null>(null);
  const tableTabRef = useRef<HTMLButtonElement | null>(null);
  const accountTabRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) {
      if (inviteCopyTimerRef.current !== null) {
        window.clearTimeout(inviteCopyTimerRef.current);
        inviteCopyTimerRef.current = null;
      }
      return;
    }
    setTab(initialTab);
    setErrorMsg(null);
    setStatusMsg(null);
    setCopiedInvite(false);
    setHandleInput(identity?.displayName ?? loadSavedHandle());
    setStickTheDealer(defaultStickTheDealer);
    return () => {
      if (inviteCopyTimerRef.current !== null) {
        window.clearTimeout(inviteCopyTimerRef.current);
        inviteCopyTimerRef.current = null;
      }
    };
  }, [defaultStickTheDealer, identity?.displayName, initialTab, open]);

  const loadOpenTables = useCallback(async () => {
    if (!identity) return;
    setLoadingOpenRooms(true);
    try {
      const list = await fetchOpenEuchreRooms();
      setOpenRooms(list);
    } catch {
      // Non-fatal in lobby preview
    } finally {
      setLoadingOpenRooms(false);
    }
  }, [identity]);

  const inspectRoomCode = useCallback(
    async (rawCode: string, activeIdentity?: ParlorUserIdentity | null) => {
      const code = normalizeRoomCode(rawCode);
      if (code.length < 4) {
        setErrorMsg('Enter a 4–8 character room code.');
        return;
      }
      setErrorMsg(null);
      setStatusMsg(null);
      setBusyMessage(`Checking table ${code}…`);
      try {
        if (!activeIdentity && !identity) {
          await ensureGuestSession(handleInput);
        }
        const room = await getLiveEuchreRoom(code);
        if (!room || room.status === 'finished') {
          setInspectedRoom(null);
          setErrorMsg(`No active Euchre table found for code ${code}.`);
        } else {
          setInspectedRoom(room);
          setJoinCodeInput(code);
        }
      } catch (err) {
        setErrorMsg(formatAuthErrorMessage(err));
      } finally {
        setBusyMessage(null);
      }
    },
    [handleInput, identity]
  );

  // Auto-inspect incoming invite link when modal opens
  useEffect(() => {
    if (!open || activeRoom) return;
    if (initialInviteCode) {
      const code = normalizeRoomCode(initialInviteCode);
      setJoinCodeInput(code);
      if (code.length >= 4 && identity) {
        void inspectRoomCode(code, identity);
      }
    } else if (identity) {
      void loadOpenTables();
    }
  }, [activeRoom, identity, initialInviteCode, inspectRoomCode, loadOpenTables, open]);

  if (!open) return null;

  const ensureSignedInIdentity = async (): Promise<ParlorUserIdentity> => {
    if (identity) return identity;
    return ensureGuestSession(handleInput);
  };

  const handleSaveHandle = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    setBusyMessage('Updating parlor handle…');
    try {
      const updated = identity
        ? await updateParlorHandle(handleInput)
        : await ensureGuestSession(handleInput);
      if (updated) {
        setHandleInput(updated.displayName);
        setStatusMsg(`Handle saved as “${updated.displayName}”.`);
      }
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
    } finally {
      setBusyMessage(null);
    }
  };

  const handleGuestStart = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    setBusyMessage('Signing in to the parlor…');
    try {
      const next = await ensureGuestSession(handleInput);
      setHandleInput(next.displayName);
      setStatusMsg(`Signed in as ${next.displayName} (Guest).`);
      if (initialInviteCode) {
        await inspectRoomCode(initialInviteCode, next);
      }
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
    } finally {
      setBusyMessage(null);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    setBusyMessage('Connecting Google account…');
    try {
      const next = await signInWithGoogleParlor();
      setHandleInput(next.displayName);
      setEmailInput('');
      setPasswordInput('');
      setStatusMsg(`Signed in with Google as ${next.displayName}. Preferences, notes, and chapbook synced.`);
      if (initialTab === 'table') {
        setTab('table');
      }
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
    } finally {
      setBusyMessage(null);
    }
  };

  const handleRifflerollerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    if (!emailInput.trim() || !passwordInput) {
      setErrorMsg('Enter both your email and password.');
      return;
    }
    setBusyMessage(
      authSubMode === 'register' ? 'Creating Riffleroller account…' : 'Signing in…'
    );
    try {
      const next =
        authSubMode === 'register'
          ? await registerRifflerollerAccount(emailInput, passwordInput, handleInput)
          : await signInRifflerollerAccount(emailInput, passwordInput);
      setHandleInput(next.displayName);
      setEmailInput('');
      setPasswordInput('');
      setStatusMsg(`Signed in as ${next.displayName}. Preferences, notes, and chapbook synced.`);
      if (initialTab === 'table') {
        setTab('table');
      }
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
    } finally {
      setBusyMessage(null);
    }
  };

  const handleSignOut = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    setBusyMessage('Signing out…');
    try {
      if (activeRoom && identity) {
        await leaveLiveEuchreRoom(activeRoom.roomCode, identity.uid);
        onLeaveRoom();
      }
      await signOutParlor();
      setEmailInput('');
      setPasswordInput('');
      setInspectedRoom(null);
      setOpenRooms([]);
      setStatusMsg('Signed out. Solo parlor play remains available anytime.');
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
    } finally {
      setBusyMessage(null);
    }
  };

  const handleCreateRoom = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    setBusyMessage('Opening live Euchre table…');
    try {
      const user = await ensureSignedInIdentity();
      const code = await createLiveEuchreRoom(user, { stickTheDealer, visibility });
      onClearInviteCode?.();
      onEnterRoom(code);
      onClose();
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
    } finally {
      setBusyMessage(null);
    }
  };

  const handleClaimSeat = async (roomCode: string, seat: EuchreSeat) => {
    setErrorMsg(null);
    setStatusMsg(null);
    setBusyMessage(`Taking ${SEAT_TITLE[seat]} seat…`);
    try {
      const user = await ensureSignedInIdentity();
      await claimSeatInRoom(roomCode, seat, user);
      onClearInviteCode?.();
      onEnterRoom(roomCode);
      if (!activeRoom || activeRoom.roomCode !== roomCode) {
        onClose();
      } else {
        setStatusMsg(`Moved to ${SEAT_TITLE[seat]} seat.`);
      }
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
    } finally {
      setBusyMessage(null);
    }
  };

  const handleLeaveCurrentRoom = async () => {
    if (!activeRoom || !identity) return;
    setErrorMsg(null);
    setBusyMessage('Leaving live table…');
    try {
      await leaveLiveEuchreRoom(activeRoom.roomCode, identity.uid);
      onLeaveRoom();
      onClose();
    } catch (err) {
      setErrorMsg(formatAuthErrorMessage(err));
    } finally {
      setBusyMessage(null);
    }
  };

  const handleCopyInvite = async (code: string) => {
    const url = `${window.location.origin}${window.location.pathname}#/euchre/${code}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedInvite(true);
      if (inviteCopyTimerRef.current !== null) {
        window.clearTimeout(inviteCopyTimerRef.current);
      }
      inviteCopyTimerRef.current = window.setTimeout(() => {
        inviteCopyTimerRef.current = null;
        setCopiedInvite(false);
      }, 2000);
    } catch {
      setStatusMsg(`Share invite code: ${code}`);
    }
  };

  const myActiveSeat = activeRoom && identity ? findUserSeat(activeRoom.seats, identity.uid) : null;
  const isHost = Boolean(activeRoom && identity && activeRoom.hostUid === identity.uid);

  const renderSeatPickerGrid = (room: LiveEuchreRoomDoc) => (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {EUCHRE_SEAT_ORDER.map((seat) => {
        const slot = room.seats[seat];
        const partner = getPartnerSeat(seat);
        const isMine = Boolean(identity && slot.uid === identity.uid);
        const occupiedByOther = Boolean(slot.uid && (!identity || slot.uid !== identity.uid));
        const partnerName = room.seats[partner].displayName;

        return (
          <div
            key={seat}
            className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 ${
              isMine
                ? 'border-[#E6C580]/65 bg-[#C89B54]/14'
                : 'border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.04]'
            }`}
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#FAF7F0]">
                <span>{SEAT_TITLE[seat]}</span>
                <span aria-hidden="true" className="text-[#C89B54]/60">·</span>
                <BidiName name={slot.displayName} className="truncate text-[#F4D898]" />
              </div>
              <p className="mt-0.5 font-mono text-[10.5px] text-[#B9C8C0]">
                {formatAccountBadge(slot.accountKind)} · Partner: <BidiName name={partnerName} />
                {room.hostUid === slot.uid && slot.uid ? ' · Host' : ''}
              </p>
            </div>

            {isMine ? (
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#E6C580]">
                Seated
              </span>
            ) : (
              <button
                type="button"
                disabled={occupiedByOther || Boolean(busyMessage)}
                onClick={() => void handleClaimSeat(room.roomCode, seat)}
                className="rr-btn-secondary min-h-[38px] shrink-0 px-3 py-1.5 text-xs disabled:opacity-45"
              >
                {occupiedByOther ? 'Taken' : myActiveSeat ? 'Switch' : 'Take Seat'}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4 backdrop-blur-[5px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="live-euchre-heading"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#C89B54]/30 bg-[#0B0B0D]/88 text-[#F5F1E6] shadow-[0_24px_64px_rgba(0,0,0,0.78)] backdrop-blur-md focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#FAF7F0]/10 px-5 py-4 sm:px-6">
          <div>
            <h2
              id="live-euchre-heading"
              className="font-display optical-align text-xl font-semibold text-[#FAF7F0]"
            >
              {activeRoom
                ? `Live Table · ${activeRoom.roomCode}`
                : tab === 'account'
                  ? 'Parlor Account & Sync'
                  : 'Live Euchre Parlor'}
            </h2>
            <p className="mt-0.5 text-xs text-[#B9C8C0]">
              {identity && !identity.isAnonymous ? (
                <>
                  Signed in as <BidiName name={identity.displayName} /> ·{' '}
                  {formatAccountBadge(identity.accountKind)} Account
                </>
              ) : identity?.isAnonymous ? (
                <>
                  Playing as <BidiName name={identity.displayName} /> · Guest Session
                </>
              ) : (
                'Sign-in is optional—sync your table finishes, notes, and chapbook across devices, or play live Euchre.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close live parlor modal"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#C9C3B4] hover:bg-[#FAF7F0]/10 hover:text-[#FAF7F0] transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Segmented Navigation */}
        <div className="flex items-center justify-between gap-3 border-b border-[#FAF7F0]/10 px-5 py-2.5 sm:px-6">
          <div
            className="inline-flex items-center rounded-lg border border-[#FAF7F0]/15 bg-[#161310]/90 p-1 gap-1"
            role="tablist"
            aria-label="Live Parlor sections"
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                e.preventDefault();
                const next = tab === 'table' ? 'account' : 'table';
                setTab(next);
                (next === 'table' ? tableTabRef : accountTabRef).current?.focus();
              } else if (e.key === 'Home') {
                e.preventDefault();
                setTab('table');
                tableTabRef.current?.focus();
              } else if (e.key === 'End') {
                e.preventDefault();
                setTab('account');
                accountTabRef.current?.focus();
              }
            }}
          >
            <button
              ref={tableTabRef}
              id="live-parlor-tab-table"
              type="button"
              role="tab"
              aria-selected={tab === 'table'}
              aria-controls="live-parlor-panel-table"
              tabIndex={tab === 'table' ? 0 : -1}
              onClick={() => setTab('table')}
              className={`inline-flex items-center justify-center gap-2 rounded-md min-h-[38px] px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all ${
                tab === 'table'
                  ? 'bg-[#C89B54]/25 text-[#F4D898] border border-[#C89B54]/50 shadow-[inset_0_1px_0_rgba(255,235,190,0.14)]'
                  : 'text-[#FAF7F0]/70 border border-transparent hover:text-[#FAF7F0] hover:bg-[#FAF7F0]/5'
              }`}
            >
              <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{activeRoom ? 'Room & Seats' : 'Live Tables'}</span>
            </button>
            <button
              ref={accountTabRef}
              id="live-parlor-tab-account"
              type="button"
              role="tab"
              aria-selected={tab === 'account'}
              aria-controls="live-parlor-panel-account"
              tabIndex={tab === 'account' ? 0 : -1}
              onClick={() => setTab('account')}
              className={`inline-flex items-center justify-center gap-2 rounded-md min-h-[38px] px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all ${
                tab === 'account'
                  ? 'bg-[#C89B54]/25 text-[#F4D898] border border-[#C89B54]/50 shadow-[inset_0_1px_0_rgba(255,235,190,0.14)]'
                  : 'text-[#FAF7F0]/70 border border-transparent hover:text-[#FAF7F0] hover:bg-[#FAF7F0]/5'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Account &amp; Handle</span>
            </button>
          </div>

          {identity && tab !== 'account' && (
            <button
              type="button"
              onClick={() => setTab('account')}
              className="hidden sm:inline text-xs text-[#E6C580] hover:underline underline-offset-4"
            >
              {identity.isAnonymous ? 'Upgrade Guest Account' : <BidiName name={identity.displayName} />}
            </button>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="scrollbar-quiet flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-5">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-[#E07A5F]/50 bg-[#E07A5F]/12 px-4 py-2.5 text-xs sm:text-sm text-[#F7C6B9]"
            >
              {errorMsg}
            </div>
          )}

          {statusMsg && !errorMsg && (
            <div
              role="status"
              className="rounded-xl border border-[#C89B54]/45 bg-[#C89B54]/12 px-4 py-2.5 text-xs sm:text-sm text-[#F4D898]"
            >
              {statusMsg}
            </div>
          )}

          {tab === 'table' && activeRoom && (
            <div
              id="live-parlor-panel-table"
              role="tabpanel"
              aria-labelledby="live-parlor-tab-table"
              className="space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C89B54]/30 bg-[#C89B54]/8 px-4 py-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C89B54]">
                    Room Code · {activeRoom.visibility === 'open' ? 'Open Lobby' : 'Invite-Only'}
                  </p>
                  <p className="mt-0.5 font-mono text-xl font-semibold tracking-[0.18em] text-[#FAF7F0]">
                    {activeRoom.roomCode}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyInvite(activeRoom.roomCode)}
                    className="rr-btn-secondary min-h-[40px] px-3.5 py-2 text-xs"
                  >
                    {copiedInvite ? (
                      <Check className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                    )}
                    <span>{copiedInvite ? 'Invite Copied' : 'Copy Invite Link'}</span>
                  </button>

                  {isHost && (
                    <button
                      type="button"
                      disabled={Boolean(busyMessage)}
                      onClick={async () => {
                        const nextVis: LiveRoomVisibility =
                          activeRoom.visibility === 'open' ? 'private' : 'open';
                        setBusyMessage('Updating visibility…');
                        try {
                          await toggleLiveRoomVisibility(activeRoom.roomCode, nextVis);
                        } catch (err) {
                          setErrorMsg(formatAuthErrorMessage(err));
                        } finally {
                          setBusyMessage(null);
                        }
                      }}
                      className="rr-btn-secondary min-h-[40px] px-3 py-2 text-xs"
                    >
                      {activeRoom.visibility === 'open' ? (
                        <Globe className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                      )}
                      <span>{activeRoom.visibility === 'open' ? 'Open Table' : 'Invite-Only'}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#A89E8B]">
                    Four-Seat Roster (Unfilled seats auto-played by Parlor Bots)
                  </p>
                  {!isHost && myActiveSeat && identity && (
                    <button
                      type="button"
                      disabled={Boolean(busyMessage)}
                      onClick={async () => {
                        setBusyMessage('Claiming host duties…');
                        try {
                          await claimHostInRoom(activeRoom.roomCode, identity.uid);
                          setStatusMsg('You are now managing bot seats and deals for this table.');
                        } catch (err) {
                          setErrorMsg(formatAuthErrorMessage(err));
                        } finally {
                          setBusyMessage(null);
                        }
                      }}
                      className="rr-link text-xs"
                    >
                      <ShieldCheck className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                      Assume Host
                    </button>
                  )}
                </div>
                {renderSeatPickerGrid(activeRoom)}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#FAF7F0]/10 pt-4">
                <button
                  type="button"
                  disabled={Boolean(busyMessage)}
                  onClick={() => void handleLeaveCurrentRoom()}
                  className="rr-btn-ghost min-h-[40px] px-3.5 py-2 text-xs text-[#F4A894] hover:text-[#F8C6B9]"
                >
                  <DoorOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Leave Live Table</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="rr-btn-primary min-h-[40px] px-5 py-2 text-xs sm:text-sm"
                >
                  Return to Felt
                </button>
              </div>
            </div>
          )}

          {tab === 'table' && !activeRoom && (
            <div
              id="live-parlor-panel-table"
              role="tabpanel"
              aria-labelledby="live-parlor-tab-table"
              className="space-y-6"
            >
              {/* Seat Picker for an Inspected / Invited Room */}
              {inspectedRoom && (
                <div className="space-y-3 rounded-xl border border-[#E6C580]/45 bg-[#C89B54]/10 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#E6C580]">
                        Table Found · {inspectedRoom.roomCode}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-[#FAF7F0]">
                        Hand {inspectedRoom.publicState.handNumber} · Score{' '}
                        {inspectedRoom.publicState.scores.us}–{inspectedRoom.publicState.scores.them}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setInspectedRoom(null);
                        onClearInviteCode?.();
                      }}
                      className="rr-btn-ghost min-h-[36px] px-2.5 py-1 text-xs"
                    >
                      Dismiss
                    </button>
                  </div>
                  {renderSeatPickerGrid(inspectedRoom)}
                </div>
              )}

              {/* Quick Join by Room Code */}
              <div className="space-y-2.5">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#A89E8B]">
                  Join by Invite Code
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    type="text"
                    value={joinCodeInput}
                    onChange={(e) => setJoinCodeInput(normalizeRoomCode(e.target.value))}
                    placeholder="e.g. K7P3M"
                    maxLength={8}
                    aria-label="Room invite code"
                    className="min-h-[42px] w-44 rounded-lg border border-[#FAF7F0]/18 bg-black/40 px-3.5 py-2 font-mono text-sm uppercase tracking-[0.16em] text-[#FAF7F0] placeholder:text-[#8E9691] focus:border-[#C89B54] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={Boolean(busyMessage) || joinCodeInput.length < 4}
                    onClick={() => void inspectRoomCode(joinCodeInput)}
                    className="rr-btn-secondary min-h-[42px] px-4 py-2 text-xs sm:text-sm disabled:opacity-45"
                  >
                    Find Table Seats
                  </button>
                </div>
              </div>

              {/* Host a New Live Table */}
              <div className="space-y-3 border-t border-[#FAF7F0]/10 pt-5">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#A89E8B]">
                  Open a New Live Euchre Table
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <div
                    className="inline-flex items-center rounded-lg border border-[#FAF7F0]/15 bg-[#161310]/90 p-1 gap-1"
                    role="radiogroup"
                    aria-label="Table visibility"
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={visibility === 'private'}
                      onClick={() => setVisibility('private')}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-md min-h-[36px] px-3 py-1.5 text-xs font-medium transition-all ${
                        visibility === 'private'
                          ? 'bg-[#C89B54]/25 text-[#F4D898] border border-[#C89B54]/50 shadow-[inset_0_1px_0_rgba(255,235,190,0.14)]'
                          : 'text-[#FAF7F0]/70 border border-transparent hover:text-[#FAF7F0] hover:bg-[#FAF7F0]/5'
                      }`}
                    >
                      <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Invite-Only</span>
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={visibility === 'open'}
                      onClick={() => setVisibility('open')}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-md min-h-[36px] px-3 py-1.5 text-xs font-medium transition-all ${
                        visibility === 'open'
                          ? 'bg-[#C89B54]/25 text-[#F4D898] border border-[#C89B54]/50 shadow-[inset_0_1px_0_rgba(255,235,190,0.14)]'
                          : 'text-[#FAF7F0]/70 border border-transparent hover:text-[#FAF7F0] hover:bg-[#FAF7F0]/5'
                      }`}
                    >
                      <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Open Lobby</span>
                    </button>
                  </div>

                  <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-xs text-[#DCE6E0] select-none">
                    <input
                      type="checkbox"
                      checked={stickTheDealer}
                      onChange={(e) => setStickTheDealer(e.target.checked)}
                      className="h-4 w-4 rounded border-[#C89B54]/60 bg-black/30 accent-[#C89B54]"
                    />
                    <span>Stick the Dealer</span>
                  </label>
                </div>

                {!identity && (
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <label htmlFor="quick-guest-handle" className="text-xs text-[#C6D2CC]">
                      Table Name:
                    </label>
                    <input
                      id="quick-guest-handle"
                      type="text"
                      dir="auto"
                      style={{ unicodeBidi: 'isolate' }}
                      value={handleInput}
                      maxLength={32}
                      onChange={(e) => setHandleInput(e.target.value)}
                      className="parlor-display-name min-h-[40px] w-52 rounded-lg border border-[#FAF7F0]/18 bg-black/40 px-3 py-1.5 text-xs sm:text-sm text-[#FAF7F0] focus:border-[#C89B54] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <button
                    type="button"
                    disabled={Boolean(busyMessage)}
                    onClick={() => void handleCreateRoom()}
                    data-testid="create-live-euchre-btn"
                    className="rr-btn-primary min-h-[42px] px-5 py-2 text-xs sm:text-sm"
                  >
                    Open Live Table
                  </button>
                </div>
              </div>

              {/* Open Lobby Browser */}
              <div className="space-y-2.5 border-t border-[#FAF7F0]/10 pt-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#A89E8B]">
                    Open Parlor Tables
                  </p>
                  <button
                    type="button"
                    disabled={loadingOpenRooms}
                    onClick={async () => {
                      if (!identity) {
                        setBusyMessage('Connecting as Guest to browse open tables…');
                        try {
                          const user = await ensureGuestSession(handleInput);
                          setHandleInput(user.displayName);
                        } catch (err) {
                          setErrorMsg(formatAuthErrorMessage(err));
                          setBusyMessage(null);
                          return;
                        } finally {
                          setBusyMessage(null);
                        }
                      }
                      await loadOpenTables();
                    }}
                    className="rr-btn-ghost min-h-[36px] px-2.5 py-1 text-xs"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${loadingOpenRooms ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{identity ? 'Refresh' : 'Browse Open Tables'}</span>
                  </button>
                </div>

                {!identity ? (
                  <p className="text-xs text-[#B9C8C0]">
                    Click Browse Open Tables (or open Account &amp; Handle) to see public tables currently welcoming players.
                  </p>
                ) : openRooms.length === 0 ? (
                  <p className="text-xs text-[#B9C8C0]">
                    No public open tables right now. Open a table above or enter an invite code.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {openRooms.map((room) => (
                      <div
                        key={room.roomCode}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FAF7F0]/12 bg-[#FAF7F0]/[0.04] px-3.5 py-2.5"
                      >
                        <div>
                          <p className="font-mono text-xs font-semibold text-[#F4D898]">
                            Table {room.roomCode} · {room.memberUids.length}/4 Seated Humans
                          </p>
                          <p className="mt-0.5 text-xs text-[#C6D2CC]">
                            Hand {room.publicState.handNumber} · Score {room.publicState.scores.us}–
                            {room.publicState.scores.them}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setInspectedRoom(room)}
                          className="rr-btn-secondary min-h-[38px] px-3 py-1.5 text-xs"
                        >
                          Choose Seat
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'account' && (
            <div
              id="live-parlor-panel-account"
              role="tabpanel"
              aria-labelledby="live-parlor-tab-account"
              className="space-y-5"
            >
              {identity && !identity.isAnonymous ? (
                /* Signed-In View: Sign-in fields are completely hidden */
                <div className="space-y-5">
                  {/* Active Account Summary Card */}
                  <div className="rounded-xl border border-[#C89B54]/30 bg-[#0E1F18]/85 p-4 sm:p-5 shadow-[inset_0_1px_0_rgba(255,235,190,0.1)]">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span
                            className="flex h-2 w-2 rounded-full bg-[#52D186] shadow-[0_0_8px_#52D186]"
                            aria-hidden="true"
                          />
                          <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#CFA962]">
                            Signed In · {formatAccountBadge(identity.accountKind)} Account
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-semibold text-[#FAF7F0]">
                          <BidiName name={identity.displayName} />
                        </h3>
                        {identity.email && (
                          <p className="font-mono text-xs text-[#C6D2CC]">
                            {identity.email}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        data-testid="account-signout-btn"
                        disabled={Boolean(busyMessage)}
                        onClick={() => void handleSignOut()}
                        className="rr-btn-ghost min-h-[38px] px-3.5 py-1.5 text-xs text-[#F4A894] hover:text-[#FFB4A2] hover:border-[#F4A894]/40"
                      >
                        Sign Out
                      </button>
                    </div>

                    <div className="mt-4 flex items-center gap-2.5 rounded-lg border border-[#C89B54]/20 bg-[#07130F]/65 px-3.5 py-2.5 text-xs text-[#D8E6DD]">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7DC79E]" aria-hidden="true" />
                      <span>
                        Preferences, table finishes, Ledger Notes, and bound Chapbooks are actively preserved in your cloud parlor.
                      </span>
                    </div>
                  </div>

                  {/* Public Parlor Display Handle Editor */}
                  <div className="space-y-2">
                    <label
                      htmlFor="parlor-handle-input"
                      className="block font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#A89E8B]"
                    >
                      Parlor Display Handle
                    </label>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <input
                        id="parlor-handle-input"
                        type="text"
                        dir="auto"
                        style={{ unicodeBidi: 'isolate' }}
                        value={handleInput}
                        maxLength={32}
                        onChange={(e) => setHandleInput(e.target.value)}
                        placeholder="Enter parlor handle"
                        className="parlor-display-name min-h-[42px] flex-1 min-w-[180px] rounded-lg border border-[#FAF7F0]/18 bg-black/40 px-3.5 py-2 text-sm text-[#FAF7F0] focus:border-[#C89B54] focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={Boolean(busyMessage)}
                        onClick={() => setHandleInput(generateParlorHandle())}
                        title="Roll a random parlor name"
                        aria-label="Roll a random parlor name"
                        className="rr-btn-ghost flex min-h-[42px] min-w-[42px] items-center justify-center px-2.5 text-[#E6C580] hover:text-[#F4D898]"
                      >
                        <Dices className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(busyMessage)}
                        onClick={() => void handleSaveHandle()}
                        className="rr-btn-secondary min-h-[42px] px-4 py-2 text-xs sm:text-sm"
                      >
                        Update Handle
                      </button>
                    </div>
                    <p className="text-[11px] text-[#B9C8C0]">
                      Only your public parlor handle is displayed at live tables and imprinted on bound broadsides.
                    </p>
                  </div>
                </div>
              ) : (
                /* Signed-Out or Guest View: Sign-in fields visible */
                <div className="space-y-5">
                  {identity?.isAnonymous && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C89B54]/25 bg-[#14120E]/85 p-3.5">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span
                            className="flex h-2 w-2 rounded-full bg-[#E6C580]"
                            aria-hidden="true"
                          />
                          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#E6C580]">
                            Guest Session · <BidiName name={identity.displayName} />
                          </p>
                        </div>
                        <p className="text-xs text-[#B9C8C0]">
                          Temporary session. Sign in below to sync your notes and finishes across devices.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={Boolean(busyMessage)}
                        onClick={() => void handleSignOut()}
                        className="rr-btn-ghost min-h-[34px] px-3 py-1 text-xs text-[#F4A894] hover:text-[#FFB4A2]"
                      >
                        Leave Guest
                      </button>
                    </div>
                  )}

                  {/* Public Parlor Handle */}
                  <div className="space-y-2">
                    <label
                      htmlFor="parlor-handle-input"
                      className="block font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#A89E8B]"
                    >
                      Parlor Display Handle
                    </label>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <input
                        id="parlor-handle-input"
                        type="text"
                        dir="auto"
                        style={{ unicodeBidi: 'isolate' }}
                        value={handleInput}
                        maxLength={32}
                        onChange={(e) => setHandleInput(e.target.value)}
                        placeholder="Enter parlor handle"
                        className="parlor-display-name min-h-[42px] flex-1 min-w-[180px] rounded-lg border border-[#FAF7F0]/18 bg-black/40 px-3.5 py-2 text-sm text-[#FAF7F0] focus:border-[#C89B54] focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={Boolean(busyMessage)}
                        onClick={() => setHandleInput(generateParlorHandle())}
                        title="Roll a random parlor name"
                        aria-label="Roll a random parlor name"
                        className="rr-btn-ghost flex min-h-[42px] min-w-[42px] items-center justify-center px-2.5 text-[#E6C580] hover:text-[#F4D898]"
                      >
                        <Dices className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(busyMessage)}
                        onClick={() => void handleSaveHandle()}
                        className="rr-btn-secondary min-h-[42px] px-4 py-2 text-xs sm:text-sm"
                      >
                        {identity ? 'Update Handle' : 'Continue as Guest'}
                      </button>
                    </div>
                    <p className="text-[11px] text-[#B9C8C0]">
                      Only your public parlor handle is shared at tables—no email addresses are written to public rooms.
                    </p>
                  </div>

                  {/* Google Sign-In */}
                  <div className="space-y-2.5 border-t border-[#FAF7F0]/10 pt-4">
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#A89E8B]">
                      Google Account
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-[#C6D2CC]">
                        {identity?.isAnonymous
                          ? 'Upgrade your current Guest session to Google without losing your seat or saved notes.'
                          : 'Sign in quickly with Google to sync your preferences, notes, chapbook, and parlor handle across devices.'}
                      </p>
                      <button
                        type="button"
                        disabled={Boolean(busyMessage)}
                        onClick={() => void handleGoogleSignIn()}
                        className="rr-btn-secondary min-h-[40px] px-4 py-2 text-xs sm:text-sm"
                      >
                        Continue with Google
                      </button>
                    </div>
                  </div>

                  {/* Riffleroller Email/Password Account */}
                  <div className="space-y-3 border-t border-[#FAF7F0]/10 pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#A89E8B]">
                        Riffleroller Account
                      </p>
                      <div
                        role="group"
                        aria-label="Riffleroller account action"
                        className="inline-flex items-center rounded-lg border border-[#FAF7F0]/15 bg-[#161310]/90 p-1 gap-1"
                      >
                        <button
                          type="button"
                          aria-pressed={authSubMode === 'signin'}
                          onClick={() => {
                            setAuthSubMode('signin');
                            setErrorMsg(null);
                          }}
                          className={`inline-flex items-center justify-center rounded-md min-h-[34px] px-3 py-1 text-xs font-medium transition-all ${
                            authSubMode === 'signin'
                              ? 'bg-[#C89B54]/25 text-[#F4D898] border border-[#C89B54]/50 shadow-[inset_0_1px_0_rgba(255,235,190,0.14)]'
                              : 'text-[#FAF7F0]/70 border border-transparent hover:text-[#FAF7F0] hover:bg-[#FAF7F0]/5'
                          }`}
                        >
                          Sign In
                        </button>
                        <button
                          type="button"
                          aria-pressed={authSubMode === 'register'}
                          onClick={() => {
                            setAuthSubMode('register');
                            setErrorMsg(null);
                          }}
                          className={`inline-flex items-center justify-center rounded-md min-h-[34px] px-3 py-1 text-xs font-medium transition-all ${
                            authSubMode === 'register'
                              ? 'bg-[#C89B54]/25 text-[#F4D898] border border-[#C89B54]/50 shadow-[inset_0_1px_0_rgba(255,235,190,0.14)]'
                              : 'text-[#FAF7F0]/70 border border-transparent hover:text-[#FAF7F0] hover:bg-[#FAF7F0]/5'
                          }`}
                        >
                          Create Account
                        </button>
                      </div>
                    </div>

                    <form onSubmit={(e) => void handleRifflerollerSubmit(e)} className="space-y-2.5">
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="parlor-email-input" className="sr-only">
                            Email address
                          </label>
                          <input
                            id="parlor-email-input"
                            type="email"
                            value={emailInput}
                            onChange={(e) => setEmailInput(e.target.value)}
                            placeholder="Email address"
                            autoComplete="email"
                            className="w-full min-h-[42px] rounded-lg border border-[#FAF7F0]/18 bg-black/40 px-3.5 py-2 text-xs sm:text-sm text-[#FAF7F0] placeholder:text-[#8E9691] focus:border-[#C89B54] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label htmlFor="parlor-password-input" className="sr-only">
                            {authSubMode === 'register' ? 'Password (6 or more characters)' : 'Password'}
                          </label>
                          <input
                            id="parlor-password-input"
                            type="password"
                            value={passwordInput}
                            onChange={(e) => setPasswordInput(e.target.value)}
                            placeholder={
                              authSubMode === 'register' ? 'Password (6+ chars)' : 'Password'
                            }
                            autoComplete={
                              authSubMode === 'register' ? 'new-password' : 'current-password'
                            }
                            className="w-full min-h-[42px] rounded-lg border border-[#FAF7F0]/18 bg-black/40 px-3.5 py-2 text-xs sm:text-sm text-[#FAF7F0] placeholder:text-[#8E9691] focus:border-[#C89B54] focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="submit"
                          disabled={Boolean(busyMessage)}
                          className="rr-btn-primary min-h-[40px] px-4 py-2 text-xs sm:text-sm"
                        >
                          {authSubMode === 'register'
                            ? identity?.isAnonymous
                              ? 'Upgrade Guest to Riffleroller Account'
                              : 'Create Riffleroller Account'
                            : 'Sign In to Riffleroller'}
                        </button>

                        {!identity && (
                          <button
                            type="button"
                            disabled={Boolean(busyMessage)}
                            onClick={() => void handleGuestStart()}
                            className="rr-btn-ghost min-h-[40px] px-3.5 py-2 text-xs"
                          >
                            Quick Guest Session
                          </button>
                        )}
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {/* Parlor Launch Preferences */}
              {onToggleSkipFoyer && (
                <div className="rounded-xl border border-[#C89B54]/25 bg-[#0A1813]/70 p-3.5 sm:p-4 space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <label className="flex items-center gap-3 text-xs sm:text-[13px] text-[#FAF5E8] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={skipFoyerOnReturn}
                        onChange={onToggleSkipFoyer}
                        className="h-4 w-4 rounded border border-[#C89B54]/50 bg-[#07140F] accent-[#C89B54]"
                      />
                      <span className="font-medium">Open directly to my last room next time</span>
                    </label>
                  </div>
                  <p className="text-[11px] text-[#A6B4AD] pl-7">
                    When enabled, Riffleroller skips the entrance foyer and launches straight into your most recent parlor table.
                  </p>
                </div>
              )}

              {/* Quiet Privacy Assurance with Link */}
              <div className="border-t border-[#FAF7F0]/10 pt-3 text-[11.5px] leading-relaxed text-[#A89E8B]">
                <span>
                  Solo parlor tables never require an account. Read our{' '}
                  <a
                    href="#/privacy"
                    onClick={() => onClose()}
                    className="rr-link text-[#E6C580] underline decoration-[#C89B54]/50 underline-offset-2 hover:text-[#FAF7F0]"
                  >
                    Privacy Policy
                  </a>{' '}
                  to learn how your table preferences, ledger notes, and chapbook are safeguarded.
                </span>
              </div>
            </div>
          )}

          {busyMessage && (
            <p
              role="status"
              aria-live="polite"
              className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#E6C580]"
            >
              {busyMessage}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
