import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, DoorOpen, Info, RotateCcw, Trophy, Users } from 'lucide-react';
import {
  computeYachtTotals,
  getYachtCategories,
  isFiveOfAKind,
  scoreYachtCategory,
  type YachtCategoryId,
  type YachtCategoryMeta,
  type YachtHighScores,
  type YachtRuleset,
  type YachtState,
} from '../engine/yachtEngine';
import type { LiveYachtStanding } from '../engine/liveYachtModel';
import { formatYachtRowAriaLabel } from '../engine/brailleAccessibility';
import { BidiName } from './BidiName';

export interface YachtLedgerLiveContext {
  roomCode: string;
  status: 'lobby' | 'active' | 'finished';
  standings: LiveYachtStanding[];
  myPlayerId: string | null;
  activePlayerId: string | null;
  viewedPlayerId: string | null;
  onSelectViewedPlayer?: (playerId: string) => void;
  isMyTurn: boolean;
  statusNote: string;
  winnerNames: string[];
  onOpenLiveLobby?: () => void;
  onLeaveLiveRoom?: () => void;
}

interface YachtLedgerProps {
  state: YachtState;
  diceValues: readonly number[];
  isRollingOrShaking: boolean;
  highScores: YachtHighScores;
  isNewBest: boolean;
  lastUndo?: { label: string; points: number } | null;
  onUndoLastScore?: () => void;
  onCommitCategory: (category: YachtCategoryId) => void;
  onSwitchRuleset: (ruleset: YachtRuleset) => void;
  onNewLedger: () => void;
  liveContext?: YachtLedgerLiveContext;
}

export const YachtLedger: React.FC<YachtLedgerProps> = ({
  state,
  diceValues,
  isRollingOrShaking,
  highScores,
  isNewBest,
  lastUndo = null,
  onUndoLastScore,
  onCommitCategory,
  onSwitchRuleset,
  onNewLedger,
  liveContext,
}) => {
  const [confirmCommitId, setConfirmCommitId] = useState<YachtCategoryId | null>(null);
  const [confirmRuleset, setConfirmRuleset] = useState<YachtRuleset | null>(null);
  const [historyNoteOpen, setHistoryNoteOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(true);
  const rowRefs = useRef<Map<YachtCategoryId, HTMLButtonElement>>(new Map());
  const rowPointerRef = useRef<{
    active: boolean;
    catId: YachtCategoryId | null;
    id: number;
    startX: number;
    startY: number;
    pointerType: string;
    moved: boolean;
  }>({
    active: false,
    catId: null,
    id: -1,
    startX: 0,
    startY: 0,
    pointerType: 'mouse',
    moved: false,
  });
  const suppressClickUntilRef = useRef(0);
  const lastPointerTypeRef = useRef<string>('mouse');

  const categories = useMemo(() => getYachtCategories(state.ruleset), [state.ruleset]);
  const upperCats = useMemo(() => categories.filter((c) => c.section === 'upper'), [categories]);
  const lowerCats = useMemo(() => categories.filter((c) => c.section === 'lower'), [categories]);
  const totals = useMemo(() => computeYachtTotals(state), [state]);
  const activeBest = highScores[state.ruleset];
  const isViewingOwnSheet =
    !liveContext ||
    !liveContext.myPlayerId ||
    liveContext.viewedPlayerId === liveContext.myPlayerId;
  const activeStanding = useMemo(
    () => liveContext?.standings.find((s) => s.player.id === liveContext.activePlayerId) ?? null,
    [liveContext]
  );
  const viewedStanding = useMemo(
    () => liveContext?.standings.find((s) => s.player.id === liveContext.viewedPlayerId) ?? null,
    [liveContext]
  );
  const canPreview =
    state.rollsUsed > 0 &&
    !isRollingOrShaking &&
    !state.completed &&
    (!liveContext ||
      (liveContext.status === 'active' && liveContext.isMyTurn && isViewingOwnSheet));

  const previews = useMemo(() => {
    const map: Partial<Record<YachtCategoryId, number>> = {};
    if (!canPreview) return map;
    for (const cat of categories) {
      if (state.scores[cat.id] === undefined) {
        map[cat.id] = scoreYachtCategory(cat.id, diceValues, state.ruleset, state.scores);
      }
    }
    return map;
  }, [canPreview, categories, diceValues, state.ruleset, state.scores]);

  const bestPreviewScore = useMemo(() => {
    let best = 0;
    for (const val of Object.values(previews)) {
      if (typeof val === 'number' && val > best) best = val;
    }
    return best;
  }, [previews]);

  const yachtBonusReady =
    canPreview &&
    state.ruleset === 'modern' &&
    state.scores.yacht === 50 &&
    isFiveOfAKind(diceValues);

  // Clear pending confirmation whenever roll state or turn changes
  useEffect(() => {
    setConfirmCommitId(null);
  }, [state.rollsUsed, state.turnNumber, state.ruleset]);

  const isTouchOrMobileViewport = () => {
    if (lastPointerTypeRef.current === 'touch') return true;
    if (typeof window === 'undefined') return false;
    if (window.innerWidth < 1024) return true;
    if (typeof window.matchMedia === 'function') {
      return window.matchMedia('(pointer: coarse)').matches;
    }
    return false;
  };

  const handleRowPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    catId: YachtCategoryId
  ) => {
    lastPointerTypeRef.current = e.pointerType;
    rowPointerRef.current = {
      active: true,
      catId,
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      pointerType: e.pointerType,
      moved: false,
    };
  };

  const handleRowPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const p = rowPointerRef.current;
    if (!p.active || p.id !== e.pointerId || p.moved) return;
    if (Math.hypot(e.clientX - p.startX, e.clientY - p.startY) >= 9) {
      p.moved = true;
    }
  };

  const handleRowPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const p = rowPointerRef.current;
    if (!p.active || p.id !== e.pointerId) return;
    const dist = Math.hypot(e.clientX - p.startX, e.clientY - p.startY);
    if (p.moved || dist >= 9) {
      suppressClickUntilRef.current = performance.now() + 450;
    }
    lastPointerTypeRef.current = p.pointerType;
    p.active = false;
  };

  const handleRowPointerCancel = () => {
    rowPointerRef.current.active = false;
    rowPointerRef.current.moved = true;
    suppressClickUntilRef.current = performance.now() + 450;
  };

  const handleRowActivate = (
    cat: YachtCategoryMeta,
    options?: { forceCommit?: boolean; fromKeyboard?: boolean }
  ) => {
    if (!canPreview || state.scores[cat.id] !== undefined) return;
    const pts = previews[cat.id] ?? 0;

    if (options?.forceCommit) {
      setConfirmCommitId(null);
      onCommitCategory(cat.id);
      return;
    }

    const requiresTwoTap = !options?.fromKeyboard && isTouchOrMobileViewport();
    if ((requiresTwoTap || pts === 0) && confirmCommitId !== cat.id) {
      setConfirmCommitId(cat.id);
      return;
    }
    setConfirmCommitId(null);
    onCommitCategory(cat.id);
  };

  const handleRowKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, catId: YachtCategoryId) => {
    if (e.key === 'Escape' && confirmCommitId) {
      e.preventDefault();
      setConfirmCommitId(null);
      return;
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const openIds = categories
      .filter((c) => state.scores[c.id] === undefined)
      .map((c) => c.id);
    if (openIds.length === 0) return;
    const idx = openIds.indexOf(catId);
    const nextIdx =
      e.key === 'ArrowDown'
        ? (idx + 1) % openIds.length
        : (idx - 1 + openIds.length) % openIds.length;
    rowRefs.current.get(openIds[nextIdx])?.focus();
  };

  const handleRequestRuleset = (target: YachtRuleset) => {
    if (target === state.ruleset) return;
    if (totals.scoredCount > 0 && !state.completed) {
      setConfirmRuleset(target);
      return;
    }
    setConfirmRuleset(null);
    onSwitchRuleset(target);
  };

  const renderLedgerRow = (cat: YachtCategoryMeta) => {
    const committed = state.scores[cat.id];
    const isScored = typeof committed === 'number';
    const preview = previews[cat.id];
    const isConfirming = confirmCommitId === cat.id;
    const isZeroPreview = preview === 0;
    const isStrongOption =
      canPreview && !isScored && typeof preview === 'number' && preview > 0 && preview === bestPreviewScore;
    const isRecentlyScored = isScored && state.lastScoredCategory === cat.id;

    if (isScored) {
      return (
        <div
          key={cat.id}
          data-yacht-row={cat.id}
          data-scored="true"
          role="group"
          aria-label={formatYachtRowAriaLabel({ label: cat.label, scored: true, committed })}
          className={`flex min-h-[44px] lg:min-h-[34px] touch-pan-y items-center justify-between gap-2 border-b border-[#8B6B38]/22 px-3 py-1.5 text-[12px] transition-colors ${
            isRecentlyScored ? 'bg-[#C89B54]/18' : ''
          }`}
        >
          <span aria-hidden="true" className="truncate font-medium text-[#5A4834]">{cat.label}</span>
          <span
            aria-hidden="true"
            className={`font-mono text-[13px] font-semibold tabular-nums ${
              committed === 0 ? 'text-[#927F66] line-through' : 'text-[#21170E]'
            }`}
          >
            {committed}
          </span>
        </div>
      );
    }

    return (
      <div
        key={cat.id}
        data-yacht-row-wrapper={cat.id}
        className={`relative flex min-h-[44px] lg:min-h-[34px] touch-pan-y items-center border-b border-[#8B6B38]/22 transition-colors ${
          !canPreview
            ? 'opacity-75'
            : isConfirming
              ? isZeroPreview
                ? 'bg-[#8F2A22]/12 ring-2 ring-inset ring-[#8F2A22]/65'
                : 'bg-[#C89B54]/24 ring-2 ring-inset ring-[#A67422]'
              : isStrongOption
                ? 'bg-[#C89B54]/16 hover:bg-[#C89B54]/26'
                : 'hover:bg-[#C89B54]/14'
        }`}
      >
        <button
          ref={(el) => {
            if (el) {
              rowRefs.current.set(cat.id, el);
            } else {
              rowRefs.current.delete(cat.id);
            }
          }}
          type="button"
          data-yacht-row={cat.id}
          data-scored="false"
          data-confirming={isConfirming ? 'true' : 'false'}
          disabled={!canPreview}
          aria-pressed={isConfirming}
          aria-label={formatYachtRowAriaLabel({
            label: cat.label,
            scored: false,
            canPreview,
            preview,
            confirming: isConfirming,
          })}
          title={cat.hint}
          onPointerDown={(e) => handleRowPointerDown(e, cat.id)}
          onPointerMove={handleRowPointerMove}
          onPointerUp={handleRowPointerUp}
          onPointerCancel={handleRowPointerCancel}
          onClick={(e) => {
            if (e.detail > 0 && performance.now() < suppressClickUntilRef.current) {
              e.preventDefault();
              return;
            }
            handleRowActivate(cat, { fromKeyboard: e.detail === 0 });
          }}
          onKeyDown={(e) => handleRowKeyDown(e, cat.id)}
          className={`group flex min-h-[44px] lg:min-h-[34px] flex-1 min-w-0 touch-pan-y items-center justify-between gap-2 px-3 py-1.5 text-left text-[12px] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#A67422] ${
            !canPreview ? 'cursor-default' : 'cursor-pointer'
          } ${isConfirming ? 'text-[#21170E]' : ''}`}
        >
          <span className="truncate font-medium text-[#2A1E12] group-hover:text-[#140D07]">
            {cat.label}
          </span>

          {!isConfirming && (
            <span className="shrink-0 font-mono text-[12px] tabular-nums">
              {!canPreview ? (
                <span className="text-[#9E8B71]">—</span>
              ) : isZeroPreview ? (
                <span className="italic text-[#9B876C] group-hover:text-[#7A2B22]">0</span>
              ) : (
                <span
                  className={
                    isStrongOption
                      ? 'font-semibold text-[#7A4E0B]'
                      : 'italic text-[#7B5D2E] group-hover:text-[#3E2809]'
                  }
                >
                  +{preview}
                </span>
              )}
            </span>
          )}
        </button>

        {isConfirming && canPreview && (
          <button
            type="button"
            data-testid={`yacht-confirm-${cat.id}`}
            onPointerDown={(e) => handleRowPointerDown(e, cat.id)}
            onPointerMove={handleRowPointerMove}
            onPointerUp={handleRowPointerUp}
            onPointerCancel={handleRowPointerCancel}
            onClick={(e) => {
              e.stopPropagation();
              if (e.detail > 0 && performance.now() < suppressClickUntilRef.current) {
                e.preventDefault();
                return;
              }
              handleRowActivate(cat, { forceCommit: true });
            }}
            className={`mr-2 inline-flex h-[32px] lg:h-[26px] shrink-0 touch-pan-y items-center gap-1 rounded border px-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.06em] shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#A67422] whitespace-nowrap ${
              isZeroPreview
                ? 'border-[#8F2A22]/65 bg-[#8F2A22] text-[#FAF3E6] hover:bg-[#7A221B]'
                : 'border-[#7E5718]/70 bg-[#2B2014] text-[#F9EED8] hover:bg-[#3E2E1D]'
            }`}
          >
            {isZeroPreview ? 'Scratch 0' : `Record ${preview}`}
          </button>
        )}
      </div>
    );
  };

  return (
    <aside
      aria-label="Yacht scorecard ledger"
      data-testid="yacht-ledger"
      className="relative flex touch-pan-y flex-col overflow-hidden rounded-xl border border-[#C89B54]/65 bg-gradient-to-b from-[#FAF3E4] via-[#F4E9D2] to-[#EBDCBE] text-[#241A10] shadow-[0_14px_34px_rgba(0,0,0,0.52),inset_0_1px_0_rgba(255,252,244,0.85)]"
    >
      {/* Subtle brass double-rule hairline framing the cream parchment sheet */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[5px] rounded-[8px] border border-[#B0863E]/40"
      />

      {/* Ledger Header */}
      <div className="relative z-10 border-b border-[#8B6B38]/30 px-3.5 pt-3 pb-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 min-w-0">
            <h2 className="font-display text-lg font-semibold tracking-tight text-[#1E150C]">
              Yacht Ledger
            </h2>
            {liveContext ? (
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#7A500D] tabular-nums">
                Live · {liveContext.roomCode}
              </span>
            ) : (
              activeBest !== null && (
                <span className="font-mono text-[10.5px] text-[#7A5E35] tabular-nums">
                  Best {activeBest}
                </span>
              )
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setHistoryNoteOpen((o) => !o)}
              aria-expanded={historyNoteOpen}
              aria-label="About Yacht history"
              title="About Yacht"
              className="inline-flex h-6 w-6 items-center justify-center rounded text-[#6F5736] hover:bg-[#8B6B38]/14 hover:text-[#241A10] focus-visible:outline-2 focus-visible:outline-[#A67422] transition-colors"
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setMobileExpanded((v) => !v)}
              aria-expanded={mobileExpanded}
              className="inline-flex min-h-[36px] items-center gap-1 rounded border border-[#8B6B38]/35 px-2.5 py-1 text-[11px] font-medium text-[#4A3823] hover:bg-[#8B6B38]/12 focus-visible:outline-2 focus-visible:outline-[#A67422] lg:hidden"
            >
              <span>{mobileExpanded ? 'Hide' : 'Ledger'}</span>
              {mobileExpanded ? (
                <ChevronUp className="h-3 w-3" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3 w-3" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* House Rules Toggle (Solo) or Read-Only Ruleset Badge (Live) */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          {liveContext ? (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[#8B6B38]/35 bg-[#E6D6B7]/75 px-2 py-0.5 text-[10.5px] font-semibold text-[#3C2B18]">
              {state.ruleset === 'modern' ? 'Modern Ledger (13)' : 'Classic Yacht (12)'}
            </span>
          ) : (
            <div
              role="group"
              aria-label="Yacht house rules"
              className="inline-flex rounded-md border border-[#8B6B38]/35 bg-[#E6D6B7]/75 p-0.5"
            >
              <button
                type="button"
                aria-pressed={state.ruleset === 'classic'}
                onClick={() => handleRequestRuleset('classic')}
                className={`rounded px-2 py-0.5 text-[10.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#A67422] ${
                  state.ruleset === 'classic'
                    ? 'bg-[#2B2014] text-[#F9EED8] shadow-xs'
                    : 'text-[#5A452C] hover:text-[#1F160D]'
                }`}
              >
                Classic Yacht (12)
              </button>
              <button
                type="button"
                aria-pressed={state.ruleset === 'modern'}
                onClick={() => handleRequestRuleset('modern')}
                className={`rounded px-2 py-0.5 text-[10.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#A67422] ${
                  state.ruleset === 'modern'
                    ? 'bg-[#2B2014] text-[#F9EED8] shadow-xs'
                    : 'text-[#5A452C] hover:text-[#1F160D]'
                }`}
              >
                Modern Ledger (13)
              </button>
            </div>
          )}

          <span className="font-mono text-[10.5px] text-[#6B5436] tabular-nums">
            {state.completed
              ? 'Complete'
              : `Box ${totals.scoredCount + 1}/${totals.totalCategories}`}
          </span>
        </div>

        {/* Live Standings & Opponent Turn/Total Columns */}
        {liveContext && liveContext.standings.length > 0 && (
          <div
            data-testid="live-yacht-standings"
            className="mt-2.5 overflow-hidden rounded-lg border border-[#8B6B38]/35 bg-[#EFE2C6]/80"
          >
            <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 border-b border-[#8B6B38]/25 bg-[#E3D1AE]/80 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.12em] text-[#5F492C]">
              <span>Player</span>
              <span className="text-right">Boxes</span>
              <span className="w-11 text-right">Total</span>
            </div>
            <div className="divide-y divide-[#8B6B38]/18">
              {liveContext.standings.map((s) => {
                const isTurn =
                  liveContext.status === 'active' && s.player.id === liveContext.activePlayerId;
                const isViewed = s.player.id === liveContext.viewedPlayerId;
                const isMe = s.player.id === liveContext.myPlayerId;
                return (
                  <button
                    key={s.player.id}
                    type="button"
                    onClick={() => liveContext.onSelectViewedPlayer?.(s.player.id)}
                    className={`grid w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 px-2.5 py-1.5 text-left text-[11px] transition-colors ${
                      isViewed
                        ? 'bg-[#2B2014]/12 font-semibold text-[#1E140B]'
                        : 'text-[#3F2E1B] hover:bg-[#C89B54]/14'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          s.isWinner
                            ? 'bg-[#B67A17]'
                            : isTurn
                              ? 'bg-[#2D7A4F] ring-2 ring-[#2D7A4F]/30'
                              : 'bg-[#8B6B38]/30'
                        }`}
                      />
                      <BidiName name={s.player.displayName} className="truncate" />
                      {isMe && (
                        <span className="font-mono text-[9px] uppercase text-[#6D4D14]">You</span>
                      )}
                      {s.player.isBot && (
                        <span className="font-mono text-[9px] uppercase text-[#7B6952]">Bot</span>
                      )}
                      {isTurn && (
                        <span className="font-mono text-[9px] uppercase text-[#205D3B]">Turn</span>
                      )}
                    </span>
                    <span className="font-mono text-[10px] text-[#6E593D] tabular-nums">
                      {s.totals.scoredCount}/{s.totals.totalCategories}
                    </span>
                    <span className="w-11 text-right font-mono text-[12px] font-bold text-[#1F150C] tabular-nums">
                      {s.totals.grandTotal}
                    </span>
                  </button>
                );
              })}
            </div>
            {!isViewingOwnSheet && liveContext.myPlayerId && viewedStanding && (
              <div className="flex items-center justify-between gap-2 border-t border-[#8B6B38]/25 bg-[#E6D4B2]/85 px-2.5 py-1 text-[10.5px] text-[#4C3922]">
                <span className="truncate">
                  Viewing <BidiName name={viewedStanding.player.displayName} className="font-semibold" />
                </span>
                <button
                  type="button"
                  onClick={() => liveContext.onSelectViewedPlayer?.(liveContext.myPlayerId!)}
                  className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#6B440B] underline underline-offset-2 hover:text-[#241605]"
                >
                  My Sheet
                </button>
              </div>
            )}
          </div>
        )}

        {/* Inline confirmation when switching rulesets mid-game (Solo only) */}
        {!liveContext && confirmRuleset && (
          <div className="mt-2 flex items-center justify-between gap-2 rounded border border-[#8B6B38]/45 bg-[#EFE1C4] px-2.5 py-1.5 text-[11px] text-[#352616]">
            <span>
              Start fresh {confirmRuleset === 'modern' ? 'Modern (13)' : 'Classic (12)'} sheet?
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const next = confirmRuleset;
                  setConfirmRuleset(null);
                  onSwitchRuleset(next);
                }}
                className="rounded bg-[#2B2014] px-2 py-0.5 text-[10.5px] font-semibold text-[#F9EED8] hover:bg-[#3F2F1D]"
              >
                Switch
              </button>
              <button
                type="button"
                onClick={() => setConfirmRuleset(null)}
                className="rounded px-1.5 py-0.5 text-[10.5px] text-[#6A5437] hover:text-[#241A10]"
              >
                Keep
              </button>
            </div>
          </div>
        )}

        {/* Brief Collapsible Historical Note */}
        {historyNoteOpen && (
          <p className="mt-2 border-t border-[#8B6B38]/22 pt-1.5 text-[11px] leading-snug text-[#5A4732]">
            Yacht is the classic 1930s public-domain five-dice parlor game—roll up to three times per turn, hold favored dice, and ink one box per round.
          </p>
        )}
      </div>

      {/* Collapsible Ledger Body on Mobile, Always Open on Desktop */}
      <div className={`${mobileExpanded ? 'block' : 'hidden'} lg:block relative z-10`}>
        {/* Yacht Bonus indicator when rolling a second 5-of-a-kind in Modern mode */}
        {yachtBonusReady && (
          <div className="border-b border-[#8B6B38]/30 bg-[#C89B54]/24 px-3 py-1.5 text-center font-mono text-[11px] font-semibold text-[#5C3A06]">
            Second Yacht rolled! +100 Bonus awards when you score any box.
          </div>
        )}

        {/* Ledger Rows: Mobile Thumb-Scroll Gutters (px-3) + pan-y scrolling */}
        <div className="grid touch-pan-y grid-cols-1 px-3 sm:grid-cols-2 sm:px-0 lg:grid-cols-1">
          {/* Upper Section */}
          <div className="border-x border-[#8B6B38]/18 sm:border-x-0 sm:border-r sm:border-[#8B6B38]/25 lg:border-r-0">
            <div className="flex items-center justify-between border-b border-[#8B6B38]/28 bg-[#E9DAC0]/60 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#6B5436]">
              <span>Upper Section</span>
              {state.ruleset === 'modern' && (
                <span className="tabular-nums">
                  {totals.upperSubtotal}/63 {totals.upperBonus > 0 ? '(+35)' : ''}
                </span>
              )}
            </div>
            {upperCats.map(renderLedgerRow)}
          </div>

          {/* Lower Section */}
          <div className="border-x border-[#8B6B38]/18 sm:border-x-0">
            <div className="flex items-center justify-between border-b border-[#8B6B38]/28 bg-[#E9DAC0]/60 px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#6B5436]">
              <span>Lower Section</span>
              <span>
                {canPreview
                  ? 'Tap to Record'
                  : liveContext
                    ? liveContext.status === 'finished'
                      ? 'Final'
                      : liveContext.status === 'lobby'
                        ? 'Lobby'
                        : !isViewingOwnSheet
                          ? 'Inspecting'
                          : liveContext.isMyTurn
                            ? 'Cast to Preview'
                            : 'Waiting'
                    : state.completed
                      ? 'Final'
                      : 'Cast to Preview'}
              </span>
            </div>
            {lowerCats.map(renderLedgerRow)}
          </div>
        </div>

        {/* Running Total & End-of-Game Summary */}
        <div className="border-t border-[#8B6B38]/40 bg-[#E8D8B9]/70 px-3.5 py-2.5">
          {state.ruleset === 'modern' && (totals.upperBonus > 0 || totals.yachtBonusPoints > 0) && (
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] text-[#6A4C18] tabular-nums">
              <span>Bonuses</span>
              <span>
                {totals.upperBonus > 0 ? `Upper +${totals.upperBonus}` : ''}
                {totals.upperBonus > 0 && totals.yachtBonusPoints > 0 ? ' · ' : ''}
                {totals.yachtBonusPoints > 0 ? `Yacht +${totals.yachtBonusPoints}` : ''}
              </span>
            </div>
          )}

          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#5C472D]">
              {liveContext && viewedStanding && !isViewingOwnSheet
                ? `${viewedStanding.player.displayName} Total`
                : 'Total Score'}
            </span>
            <span
              data-testid="yacht-grand-total"
              className="font-mono text-2xl font-bold text-[#1D140B] tabular-nums"
            >
              {totals.grandTotal}
            </span>
          </div>

          {/* Brief Undo option immediately after recording a score (Solo only) */}
          {!liveContext && lastUndo && state.rollsUsed === 0 && onUndoLastScore && (
            <div
              role="status"
              aria-live="polite"
              data-testid="yacht-undo-banner"
              className="mt-2 flex items-center justify-between gap-2 rounded-md border border-[#8B6B38]/40 bg-[#FAF4E7] px-2.5 py-1.5 text-[11px] text-[#3B2B1A]"
            >
              <span className="truncate">
                Recorded <strong>{lastUndo.label}</strong> ({lastUndo.points})
              </span>
              <button
                type="button"
                data-testid="yacht-undo-btn"
                onClick={onUndoLastScore}
                className="inline-flex min-h-[32px] shrink-0 items-center gap-1 rounded border border-[#8B6B38]/45 bg-[#2B2014] px-2.5 py-1 text-[11px] font-semibold text-[#F9EED8] hover:bg-[#3F2F1D] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#A67422]"
              >
                <RotateCcw className="h-3 w-3 text-[#E6C580]" aria-hidden="true" />
                <span>Undo</span>
              </button>
            </div>
          )}

          {liveContext ? (
            liveContext.status === 'finished' ? (
              <div className="mt-2.5 rounded-lg border border-[#8B6B38]/45 bg-[#FAF4E7] p-2.5 text-center shadow-xs">
                <div className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#7A500D]">
                  <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Live Match Complete</span>
                </div>
                <p className="mt-0.5 text-xs text-[#4C3A26]">
                  {liveContext.winnerNames.length > 0 ? (
                    <>
                      Winner:{' '}
                      <strong className="text-[#1D140B]">
                        {liveContext.winnerNames.join(' & ')}
                      </strong>
                    </>
                  ) : (
                    liveContext.statusNote
                  )}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  {liveContext.onOpenLiveLobby && (
                    <button
                      type="button"
                      onClick={liveContext.onOpenLiveLobby}
                      className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-md bg-[#2A1F13] px-3 py-1.5 text-xs font-semibold text-[#FAF2E1] hover:bg-[#3D2E1D]"
                    >
                      <Users className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                      Live Lobby
                    </button>
                  )}
                  {liveContext.onLeaveLiveRoom && (
                    <button
                      type="button"
                      onClick={liveContext.onLeaveLiveRoom}
                      className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-md border border-[#8B6B38]/45 px-2.5 py-1.5 text-xs font-medium text-[#4A3823] hover:bg-[#8B6B38]/14"
                    >
                      <DoorOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      Leave
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#6A5437]">
                <span className="truncate">
                  {liveContext.status === 'lobby'
                    ? 'Waiting in Live Lobby to start'
                    : liveContext.isMyTurn
                      ? state.rollsUsed === 0
                        ? 'Your turn — cast Roll 1'
                        : state.rollsUsed < 3
                          ? 'Your turn — hold or score'
                          : 'Your turn — pick a box'
                      : activeStanding
                        ? `Waiting for ${activeStanding.player.displayName}…`
                        : 'Waiting for turn…'}
                </span>
                {liveContext.onOpenLiveLobby && (
                  <button
                    type="button"
                    onClick={liveContext.onOpenLiveLobby}
                    className="inline-flex min-h-[30px] shrink-0 items-center gap-1 font-medium text-[#5D4322] underline decoration-[#8B6B38]/45 underline-offset-2 hover:text-[#1D140B]"
                  >
                    <Users className="h-3 w-3" aria-hidden="true" />
                    Lobby
                  </button>
                )}
              </div>
            )
          ) : state.completed ? (
            <div className="mt-2.5 rounded-lg border border-[#8B6B38]/45 bg-[#FAF4E7] p-2.5 text-center shadow-xs">
              <div className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#7A500D]">
                <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isNewBest ? 'New Personal Best' : 'Ledger Complete'}</span>
              </div>
              <p className="mt-0.5 text-xs text-[#4C3A26] tabular-nums">
                Finished with <strong className="text-[#1D140B]">{totals.grandTotal} pts</strong>
                {activeBest !== null && !isNewBest ? ` · Best ${activeBest}` : ''}
              </p>
              <button
                type="button"
                onClick={onNewLedger}
                className="mt-2 inline-flex min-h-[44px] lg:min-h-[34px] w-full items-center justify-center gap-1.5 rounded-md bg-[#2A1F13] px-3 py-1.5 text-xs font-semibold text-[#FAF2E1] hover:bg-[#3D2E1D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A67422] transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5 text-[#E6C580]" aria-hidden="true" />
                Play Again
              </button>
            </div>
          ) : (
            <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-[#6A5437]">
              <span>
                {state.rollsUsed === 0
                  ? 'Cast Roll 1 to open boxes'
                  : state.rollsUsed < 3
                    ? 'Hold dice or select an open box'
                    : 'Choose an open box to score'}
              </span>
              {totals.scoredCount > 0 && (
                <button
                  type="button"
                  onClick={onNewLedger}
                  className="inline-flex min-h-[32px] items-center gap-1 font-medium text-[#5D4322] underline decoration-[#8B6B38]/45 underline-offset-2 hover:text-[#1D140B] focus-visible:outline-2 focus-visible:outline-[#A67422]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  New Ledger
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
