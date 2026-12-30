import React from 'react';
import { ArrowRight, RotateCcw, Trophy, X } from 'lucide-react';
import { BidiName } from './BidiName';
import {
  evaluateGolfGrid,
  type GolfOptions,
  type GolfPhase,
  type GolfPlayerState,
} from '../engine/golfEngine';

interface GolfLedgerProps {
  players: readonly GolfPlayerState[];
  viewerPlayerId: string;
  holeNumber: number;
  options: GolfOptions;
  phase: GolfPhase;
  winnerIds: readonly string[];
  canAdvanceHole: boolean;
  canStartNewMatch: boolean;
  onNextHole?: () => void;
  onNewMatch?: () => void;
  onClose?: () => void;
  className?: string;
}

export const GolfLedger: React.FC<GolfLedgerProps> = ({
  players,
  viewerPlayerId,
  holeNumber,
  options,
  phase,
  winnerIds,
  canAdvanceHole,
  canStartNewMatch,
  onNextHole,
  onNewMatch,
  onClose,
  className = '',
}) => {
  const totalHoles = options.totalHoles;
  const completedHoles = players[0]?.holeScores.length ?? 0;
  const holeIndices = Array.from({ length: totalHoles }, (_, i) => i);

  // Determine current leader (lowest cumulative total once at least 1 hole is completed, or lowest live visible score)
  const totals = players.map((p) => {
    const liveEval = evaluateGolfGrid(p.grid, options);
    return {
      id: p.id,
      total: p.totalScore,
      liveVisible: liveEval.visibleScore,
      projected: phase === 'hole_complete' || phase === 'match_complete'
        ? p.totalScore
        : p.totalScore + liveEval.visibleScore,
    };
  });
  const minCumulative = completedHoles > 0 ? Math.min(...totals.map((t) => t.total)) : null;

  return (
    <aside
      aria-label="9-Card Golf scorecard ledger"
      data-testid="golf-ledger"
      className={`relative flex flex-col overflow-hidden rounded-xl border border-[#C89B54]/65 bg-gradient-to-b from-[#FAF3E4] via-[#F4E9D2] to-[#EBDCBE] text-[#241A10] shadow-[0_16px_38px_rgba(0,0,0,0.56),inset_0_1px_0_rgba(255,252,244,0.85)] ${className}`}
    >
      {/* Subtle antique brass inner double-rule */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[5px] rounded-[8px] border border-[#B0863E]/40"
      />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between gap-3 border-b border-[#8B6B38]/30 px-4 pt-3 pb-2.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-2">
            <h2 className="font-display text-lg font-semibold tracking-tight text-[#1E150C]">
              Course Ledger
            </h2>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#7A5E35] tabular-nums">
              Hole {holeNumber} of {totalHoles}
            </span>
          </div>
          <p className="mt-0.5 font-mono text-[10px] tracking-[0.06em] text-[#6B5434]">
            Lowest total wins · 2s = {options.twosMinusTwo ? '−2' : '2'}
            {options.twosMinusTwo && options.keepTripleTwos ? ' (3×2 = −6)' : ''}
            {options.includeJokers
              ? options.wildJokers
                ? ' · Jokers = −2 (Wild)'
                : ' · Jokers = −2'
              : ''}
            {' · '}Matching column = 0
          </p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close scorecard"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#6B5434] hover:bg-[#8B6B38]/14 hover:text-[#1E150C] transition-colors focus-visible:outline-2 focus-visible:outline-[#A67422]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Hole-by-Hole Scorecard Table */}
      <div className="relative z-10 overflow-x-auto scrollbar-quiet px-3 py-2.5">
        <table className="w-full min-w-[320px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#8B6B38]/35 font-mono text-[10px] uppercase tracking-[0.1em] text-[#735A36]">
              <th scope="col" className="sticky left-0 z-10 bg-[#F6EDD9] py-1.5 pr-3 pl-1 font-semibold">
                Player
              </th>
              {holeIndices.map((idx) => {
                const isCurrent = idx + 1 === holeNumber && phase !== 'match_complete';
                return (
                  <th
                    key={idx}
                    scope="col"
                    className={`px-1.5 py-1.5 text-center font-medium tabular-nums ${
                      isCurrent ? 'text-[#8C5A0B] font-semibold' : ''
                    }`}
                  >
                    {idx + 1}
                  </th>
                );
              })}
              <th
                scope="col"
                className="sticky right-0 z-10 bg-[#F6EDD9] py-1.5 pl-3 pr-1.5 text-right font-semibold text-[#1E150C]"
              >
                Total
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#8B6B38]/20 text-[12px]">
            {players.map((player, pIdx) => {
              const live = totals[pIdx];
              const isViewer = player.id === viewerPlayerId;
              const isWinner = winnerIds.includes(player.id);
              const isLeader =
                phase === 'match_complete'
                  ? isWinner
                  : minCumulative !== null && player.totalScore === minCumulative;

              return (
                <tr
                  key={player.id}
                  data-golf-score-row={player.id}
                  className={
                    isWinner
                      ? 'bg-[#C89B54]/22 font-semibold'
                      : isViewer
                        ? 'bg-[#C89B54]/10'
                        : ''
                  }
                >
                  <th
                    scope="row"
                    className={`sticky left-0 z-10 max-w-[120px] truncate py-1.5 pr-3 pl-1 font-medium ${
                      isWinner
                        ? 'bg-[#EED9AE] text-[#1A1107]'
                        : isViewer
                          ? 'bg-[#F3E7CC] text-[#1E150C]'
                          : 'bg-[#F4E9D2] text-[#2E2113]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      {isWinner && <Trophy className="h-3 w-3 shrink-0 text-[#8F6012]" aria-hidden="true" />}
                      <BidiName name={player.name} className="truncate" />
                      {isViewer && !isWinner && (
                        <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-[#7D5C2B]">
                          You
                        </span>
                      )}
                    </span>
                  </th>

                  {holeIndices.map((hIdx) => {
                    const recorded = player.holeScores[hIdx];
                    const isActiveHole =
                      hIdx + 1 === holeNumber &&
                      phase !== 'hole_complete' &&
                      phase !== 'match_complete';
                    return (
                      <td
                        key={hIdx}
                        className={`px-1.5 py-1.5 text-center font-mono text-[11.5px] tabular-nums ${
                          recorded !== undefined
                            ? recorded <= 0
                              ? 'font-semibold text-[#1E5B3F]'
                              : 'text-[#241A10]'
                            : isActiveHole
                              ? 'italic text-[#8A6934]'
                              : 'text-[#A69378]'
                        }`}
                      >
                        {recorded !== undefined
                          ? recorded
                          : isActiveHole
                            ? live.liveVisible
                            : '·'}
                      </td>
                    );
                  })}

                  <td
                    className={`sticky right-0 z-10 py-1.5 pl-3 pr-1.5 text-right font-mono text-[12.5px] font-semibold tabular-nums ${
                      isWinner
                        ? 'bg-[#EED9AE] text-[#7A4B06]'
                        : isLeader
                          ? 'bg-[#F3E7CC] text-[#7A4B06]'
                          : isViewer
                            ? 'bg-[#F3E7CC] text-[#1E150C]'
                            : 'bg-[#F4E9D2] text-[#241A10]'
                    }`}
                  >
                    {completedHoles > 0 ? player.totalScore : live.liveVisible}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Scoring Reference & Hole/Match Actions */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#8B6B38]/28 bg-[#EAD9B8]/55 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[10px] text-[#5C4527]">
          <span>K = 0</span>
          <span aria-hidden="true">·</span>
          <span>A = 1</span>
          <span aria-hidden="true">·</span>
          <span>
            2 = {options.twosMinusTwo ? '−2' : '2'}
            {options.twosMinusTwo && options.keepTripleTwos ? ' (3×2 = −6)' : ''}
          </span>
          <span aria-hidden="true">·</span>
          <span>3–10 = Face</span>
          <span aria-hidden="true">·</span>
          <span>J/Q = 10</span>
          {options.includeJokers && (
            <>
              <span aria-hidden="true">·</span>
              <span>JKR = −2{options.wildJokers ? ' (Wild)' : ''}</span>
            </>
          )}
        </div>

        {(phase === 'hole_complete' || phase === 'match_complete') && (
          <div className="flex items-center gap-2">
            {phase === 'hole_complete' && canAdvanceHole && onNextHole && (
              <button
                type="button"
                data-testid="golf-ledger-next-hole"
                onClick={onNextHole}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#8B5E16] bg-[#241A10] px-3 py-1.5 text-xs font-semibold text-[#FAF3E4] shadow-sm hover:bg-[#382716] transition-colors focus-visible:outline-2 focus-visible:outline-[#A67422]"
              >
                <span>Next Hole ({holeNumber + 1}/{totalHoles})</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
            {canStartNewMatch && onNewMatch && (
              <button
                type="button"
                data-testid="golf-ledger-new-match"
                onClick={onNewMatch}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#8B6B38]/55 bg-[#FAF3E4] px-3 py-1.5 text-xs font-semibold text-[#241A10] hover:bg-[#F0E2C4] transition-colors focus-visible:outline-2 focus-visible:outline-[#A67422]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>New Match</span>
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
