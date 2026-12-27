import React from 'react';
import { Award, Sparkles } from 'lucide-react';
import type {
  EuchreCompletedTrick,
  EuchreHandSummary,
  EuchreSeat,
  EuchreTeam,
  HandOutcomeKind,
} from '../engine/euchreEngine';
import { EuchreSuitGlyph } from './CardVisual';
import { BidiName } from './BidiName';
import { TABLE_THEMES, type TableThemeId } from '../engine/tableThemes';

interface EuchreSummaryPlaqueProps {
  matchId: string;
  tableTheme?: TableThemeId;
  phase: 'hand_complete' | 'match_complete';
  summary: EuchreHandSummary;
  myTeam: EuchreTeam;
  oppTeam: EuchreTeam;
  myTeamLabel: string;
  oppTeamLabel: string;
  scores: Record<EuchreTeam, number>;
  targetScore: number;
  matchWinner: EuchreTeam | null;
  completedTricks: EuchreCompletedTrick[];
  handHistory: EuchreHandSummary[];
  getSeatLabel: (seat: EuchreSeat, short?: boolean) => string;
  canAdvance: boolean;
  hostName: string;
  onAdvance: () => void;
}

const OUTCOME_LABEL: Record<HandOutcomeKind, string> = {
  point: 'Made Trump',
  march: 'March Sweep',
  lone_march: 'Lone March',
  euchre: 'Euchre',
  misdeal: 'Throw-In',
};

const OUTCOME_RULE_NOTE: Record<HandOutcomeKind, string> = {
  point: 'Makers took 3–4 tricks (+1 pt)',
  march: 'Makers swept all 5 tricks (+2 pts)',
  lone_march: 'Solo sweep of all 5 tricks (+4 pts)',
  euchre: 'Defenders stopped the makers with 3+ tricks (+2 pts)',
  misdeal: 'All four seats passed in Round 2 (0 pts, deal rotates)',
};

export const EuchreSummaryPlaque: React.FC<EuchreSummaryPlaqueProps> = ({
  matchId,
  tableTheme = 'emerald',
  phase,
  summary,
  myTeam,
  oppTeam,
  myTeamLabel,
  oppTeamLabel,
  scores,
  targetScore,
  matchWinner,
  completedTricks,
  handHistory,
  getSeatLabel,
  canAdvance,
  hostName,
  onAdvance,
}) => {
  const themeConfig = TABLE_THEMES[tableTheme];
  const isMatchEnd = phase === 'match_complete';
  const awardedTeam = summary.awardedTeam;
  const deltaMy = awardedTeam === myTeam ? summary.pointsAwarded : 0;
  const deltaOpp = awardedTeam === oppTeam ? summary.pointsAwarded : 0;
  const prevMy = Math.max(0, scores[myTeam] - deltaMy);
  const prevOpp = Math.max(0, scores[oppTeam] - deltaOpp);

  const myTricks = summary.tricksWon[myTeam];
  const oppTricks = summary.tricksWon[oppTeam];
  const hasDetailedTricks =
    completedTricks.length === 5 && completedTricks.every((t) => t.plays.length > 0);

  const makerTeamLabel =
    summary.makerTeam === myTeam
      ? myTeamLabel
      : summary.makerTeam === oppTeam
        ? oppTeamLabel
        : null;
  const makerSeatName = summary.makerSeat ? getSeatLabel(summary.makerSeat, true) : null;
  const isWinnerUs = isMatchEnd ? matchWinner === myTeam : awardedTeam === myTeam;
  const headlineText = isMatchEnd
    ? matchWinner === myTeam
      ? `${myTeamLabel} Win the Match!`
      : `${oppTeamLabel} Win the Match`
    : summary.headline;

  const myBarPct = Math.min(100, Math.round((scores[myTeam] / Math.max(1, targetScore)) * 100));
  const oppBarPct = Math.min(100, Math.round((scores[oppTeam] / Math.max(1, targetScore)) * 100));

  const replayKey = `${matchId}-h${summary.handNumber}-${phase}`;

  return (
    <div
      key={replayKey}
      className="euchre-plaque-in flex w-full max-w-[490px] flex-col items-center gap-3.5 rounded-2xl border px-4 py-4 sm:px-6 sm:py-5 text-center shadow-[0_18px_44px_rgba(0,0,0,0.58),inset_0_1px_0_rgba(255,244,218,0.06)] backdrop-blur-md"
      style={{
        backgroundColor: themeConfig.controlTrayBg,
        borderColor: themeConfig.accentBorder,
      }}
      data-testid="euchre-hand-summary"
    >
      {/* Emblem & Heading */}
      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-2">
          {isMatchEnd ? (
            <Award
              className={`h-5 w-5 ${isWinnerUs ? 'text-[#F2C974]' : 'text-[#CFC9BC]'}`}
              aria-hidden="true"
            />
          ) : summary.trump ? (
            <EuchreSuitGlyph suit={summary.trump} onDarkFelt className="h-4.5 w-4.5" />
          ) : (
            <Sparkles className="h-4 w-4 text-[#C89B54]" aria-hidden="true" />
          )}
          <span className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#E6C580]">
            {isMatchEnd
              ? `Match Complete · ${handHistory.length || summary.handNumber} Hands`
              : `Hand ${summary.handNumber} · ${OUTCOME_LABEL[summary.outcome]}`}
          </span>
        </div>

        <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#FAF7F0] leading-tight">
          {headlineText}
        </h2>
      </div>

      <div
        aria-hidden="true"
        className="euchre-rule-sweep h-px w-28 bg-gradient-to-r from-transparent via-[#C89B54]/70 to-transparent"
      />

      {/* Plain-English Explanation */}
      <div
        className="euchre-stagger max-w-md space-y-1 text-xs sm:text-[13px] leading-relaxed text-[#E4DFD4]"
        style={{ '--stagger-delay': '90ms' } as React.CSSProperties}
      >
        <p>{summary.detail}</p>
        <p className="font-mono text-[10.5px] tracking-[0.04em] text-[#C4BEB0]">
          {OUTCOME_RULE_NOTE[summary.outcome]}
          {summary.trump && makerSeatName && makerTeamLabel
            ? ` · Called by ${makerSeatName}${summary.alone ? ' (alone)' : ''}`
            : ''}
        </p>
      </div>

      {/* Animated Scoreboard Ledger */}
      <div
        className="euchre-stagger grid w-full grid-cols-2 gap-3 border-y border-[#FAF7F0]/10 py-3"
        style={{ '--stagger-delay': '170ms' } as React.CSSProperties}
      >
        <div
          className={`flex flex-col items-center gap-1 rounded-xl px-2 py-2 ${
            (isMatchEnd ? matchWinner === myTeam : awardedTeam === myTeam)
              ? 'bg-[#C89B54]/12 ring-1 ring-[#C89B54]/35'
              : 'bg-black/20 ring-1 ring-[#FAF7F0]/8'
          }`}
        >
          <span className="max-w-full truncate text-[11px] font-medium text-[#E8DFCB]">
            {myTeamLabel}
          </span>
          <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
            {deltaMy > 0 && (
              <span className="text-[11px] text-[#C4BEB0]/80">{prevMy} →</span>
            )}
            <span className="text-xl sm:text-2xl font-semibold text-[#F4D898]">
              {scores[myTeam]}
            </span>
            <span className="text-[11px] text-[#C4BEB0]">/{targetScore}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[#D4AB60] transition-all duration-700 ease-out"
              style={{ width: `${myBarPct}%` }}
            />
          </div>
          {deltaMy > 0 && (
            <span
              className="euchre-score-pop font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#F4D898]"
              style={{ '--stagger-delay': '300ms' } as React.CSSProperties}
            >
              +{deltaMy} {deltaMy === 1 ? 'pt' : 'pts'}
            </span>
          )}
        </div>

        <div
          className={`flex flex-col items-center gap-1 rounded-xl px-2 py-2 ${
            (isMatchEnd ? matchWinner === oppTeam : awardedTeam === oppTeam)
              ? 'bg-[#FAF7F0]/[0.08] ring-1 ring-[#FAF7F0]/28'
              : 'bg-black/20 ring-1 ring-[#FAF7F0]/8'
          }`}
        >
          <span className="max-w-full truncate text-[11px] font-medium text-[#DFD9CC]">
            {oppTeamLabel}
          </span>
          <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
            {deltaOpp > 0 && (
              <span className="text-[11px] text-[#C4BEB0]/80">{prevOpp} →</span>
            )}
            <span className="text-xl sm:text-2xl font-semibold text-[#FAF7F0]">
              {scores[oppTeam]}
            </span>
            <span className="text-[11px] text-[#C4BEB0]">/{targetScore}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[#C8C2B6] transition-all duration-700 ease-out"
              style={{ width: `${oppBarPct}%` }}
            />
          </div>
          {deltaOpp > 0 && (
            <span
              className="euchre-score-pop font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#E4DFD4]"
              style={{ '--stagger-delay': '300ms' } as React.CSSProperties}
            >
              +{deltaOpp} {deltaOpp === 1 ? 'pt' : 'pts'}
            </span>
          )}
        </div>
      </div>

      {/* 5-Trick Visual Breakdown */}
      {summary.outcome !== 'misdeal' && (
        <div
          className="euchre-stagger w-full space-y-1.5"
          style={{ '--stagger-delay': '240ms' } as React.CSSProperties}
        >
          <div className="flex items-center justify-between text-[10.5px] font-mono uppercase tracking-[0.12em] text-[#C4BEB0]">
            <span>{isMatchEnd ? 'Final Hand Tricks' : 'Tricks This Hand'}</span>
            <span className="tabular-nums text-[#E8DFCB]">
              {myTricks} – {oppTricks}
            </span>
          </div>

          <div
            className="grid grid-cols-5 gap-1.5"
            aria-label={`Trick breakdown: ${myTeamLabel} ${myTricks}, ${oppTeamLabel} ${oppTricks}`}
          >
            {hasDetailedTricks
              ? completedTricks.map((trick, idx) => {
                  const wonByUs = trick.winningTeam === myTeam;
                  const winPlay = trick.plays.find((p) => p.seat === trick.winner);
                  const cardShort = winPlay
                    ? `${winPlay.card.shortRank}${winPlay.card.suit[0]}`
                    : '';
                  const winnerName = getSeatLabel(trick.winner, true);

                  return (
                    <div
                      key={idx}
                      title={`Trick ${idx + 1}: ${winnerName}${winPlay ? ` (${winPlay.card.name})` : ''}`}
                      className={`euchre-trick-pip-in flex flex-col items-center justify-center rounded-lg border px-1 py-1.5 ${
                        wonByUs
                          ? 'border-[#C89B54]/55 bg-[#C89B54]/18 text-[#F4D898]'
                          : 'border-[#FAF7F0]/18 bg-black/22 text-[#E4DFD4]'
                      }`}
                      style={{ '--stagger-delay': `${240 + idx * 55}ms` } as React.CSSProperties}
                    >
                      <span className="font-mono text-[9px] uppercase tracking-[0.08em] opacity-75">
                        T{idx + 1}
                      </span>
                      {winPlay ? (
                        <span className="mt-0.5 inline-flex items-center gap-0.5 font-mono text-[11px] font-semibold leading-none">
                          <span>{winPlay.card.shortRank}</span>
                          <EuchreSuitGlyph
                            suit={winPlay.card.suit as 'Spades' | 'Hearts' | 'Clubs' | 'Diamonds'}
                            onDarkFelt
                            className="h-3 w-3"
                          />
                        </span>
                      ) : (
                        <span className="mt-0.5 font-mono text-[10px] font-semibold">
                          {cardShort || (wonByUs ? 'Us' : 'Opp')}
                        </span>
                      )}
                      <BidiName
                        name={winnerName}
                        className="mt-0.5 max-w-full truncate text-[9px] opacity-80"
                      />
                    </div>
                  );
                })
              : Array.from({ length: 5 }, (_, idx) => {
                  const wonByUs = idx < myTricks;
                  return (
                    <div
                      key={idx}
                      className={`euchre-trick-pip-in flex flex-col items-center justify-center rounded-lg border px-1 py-2 ${
                        wonByUs
                          ? 'border-[#C89B54]/55 bg-[#C89B54]/18 text-[#F4D898]'
                          : 'border-[#FAF7F0]/18 bg-black/22 text-[#E4DFD4]'
                      }`}
                      style={{ '--stagger-delay': `${240 + idx * 55}ms` } as React.CSSProperties}
                    >
                      <span className="font-mono text-[10px] font-semibold">
                        {wonByUs ? 'You' : 'Opp'}
                      </span>
                      <span className="mt-0.5 font-mono text-[8.5px] uppercase tracking-[0.08em] opacity-75">
                        Trick
                      </span>
                    </div>
                  );
                })}
          </div>
        </div>
      )}

      {/* Match Complete Hand-by-Hand Scoring Ledger */}
      {isMatchEnd && handHistory.length > 0 && (
        <div
          className="euchre-stagger w-full space-y-1.5 border-t border-[#FAF7F0]/10 pt-3 text-left"
          style={{ '--stagger-delay': '340ms' } as React.CSSProperties}
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#C89B54]">
            Match Scoring Ledger
          </p>
          <div className="max-h-[126px] space-y-1 overflow-y-auto scrollbar-quiet pr-1">
            {handHistory.map((h) => {
              const wonByUs = h.awardedTeam === myTeam;
              const isMisdeal = h.outcome === 'misdeal';
              return (
                <div
                  key={h.handNumber}
                  className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-[#E4DFD4]"
                >
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="text-[#C4BEB0]">H{h.handNumber}</span>
                    {h.trump && (
                      <EuchreSuitGlyph suit={h.trump} onDarkFelt className="h-3 w-3 shrink-0" />
                    )}
                    <span className="truncate font-sans text-[#E8DFCB]">
                      {OUTCOME_LABEL[h.outcome]}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {!isMisdeal && (
                      <span className="text-[#C4BEB0]">
                        {h.tricksWon[myTeam]}–{h.tricksWon[oppTeam]}
                      </span>
                    )}
                    <span
                      className={
                        isMisdeal
                          ? 'text-[#C4BEB0]'
                          : wonByUs
                            ? 'font-semibold text-[#F4D898]'
                            : 'text-[#E4DFD4]'
                      }
                    >
                      {isMisdeal
                        ? '0'
                        : wonByUs
                          ? `+${h.pointsAwarded} You`
                          : `+${h.pointsAwarded} Opp`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Action CTA */}
      <div
        className="euchre-stagger pt-1"
        style={{ '--stagger-delay': isMatchEnd ? '400ms' : '310ms' } as React.CSSProperties}
      >
        {canAdvance ? (
          <button
            type="button"
            onClick={onAdvance}
            data-testid="euchre-next-hand-btn"
            className="rr-btn-primary min-h-[42px] px-5 py-2.5 text-sm"
          >
            {isMatchEnd ? 'Play New Match' : 'Deal Next Hand'}
          </button>
        ) : (
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#E6C580]">
            Waiting for <BidiName name={hostName} /> to deal…
          </p>
        )}
      </div>
    </div>
  );
};
