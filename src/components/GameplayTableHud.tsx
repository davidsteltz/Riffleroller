import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, SlidersHorizontal, Users } from 'lucide-react';
import {
  shouldCollapseHudOnKey,
  type GameplayHudMetric,
} from '../engine/gameplayHudModel';

export interface GameplayTableHudProps {
  /** Controlled expanded state (defaults to false in callers). */
  expanded: boolean;
  onExpandedChange: (next: boolean) => void;
  /** Accessible landmark label for the HUD bar. */
  ariaLabel: string;
  /** Short game title shown unobtrusively on the edge rail (e.g. "Euchre", "Truco"). */
  gameLabel?: string;
  /** Optional leading glyph/mark beside the game label (e.g. miniature locomotive). */
  leadingMark?: React.ReactNode;
  /** Optional live room code indicator when seated in a live multiplayer room. */
  liveRoomCode?: string | null;
  /** Compact edge summary rendered in the collapsed rail (score, trick/round, trump/lead). */
  collapsedSummary: React.ReactNode;
  /** Optional urgent single-tap phase CTA kept accessible on the collapsed rail (e.g. Next Hole). */
  inlineAction?: React.ReactNode;
  /** Structured status metrics shown in the top band of the expanded drawer. */
  metrics?: GameplayHudMetric[];
  /** Optional custom status block rendered inside the expanded drawer (e.g. Fósforos meters, seat scores). */
  expandedStatus?: React.ReactNode;
  /** Primary table controls rendered in the expanded drawer. */
  expandedControls: React.ReactNode;
  /** Optional secondary notice / rules strip inside the expanded drawer. */
  expandedFooter?: React.ReactNode;
  /** Subtle warm gold/amber border emphasis when an urgent table alert is active. */
  alertTone?: boolean;
  /** Prevents Escape key from collapsing HUD while a nested dialog/popover is open. */
  disableEscapeCollapse?: boolean;
  /** Optional quiet Rules Folio trigger rendered on the collapsed utility rail. */
  onOpenRules?: () => void;
  /** Reflects whether the Rules Folio sheet is currently open. */
  rulesOpen?: boolean;
  /** Optional data-testid on the quiet Rules trigger. */
  rulesTestId?: string;
  /** Optional Live Table lobby trigger surfaced directly on the collapsed utility rail. */
  onOpenLive?: () => void;
  /** Optional data-testid on the collapsed rail Live button. */
  liveTestId?: string;
  /** Preserve existing data-testid on the toggle button. */
  toggleTestId?: string;
  /** Optional data-testid on the root HUD container. */
  containerTestId?: string;
  /** Optional data-testid on the collapsed summary region. */
  summaryTestId?: string;
}

export const HudDot: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    aria-hidden="true"
    className={`select-none text-[#C9D1D7]/35 ${className}`.trim()}
  >
    ·
  </span>
);

export const HudMetricStrip: React.FC<{
  metrics: GameplayHudMetric[];
  className?: string;
}> = ({ metrics, className = '' }) => {
  if (metrics.length === 0) return null;

  return (
    <dl
      className={`grid grid-cols-2 gap-x-4 gap-y-2 sm:flex sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-2 ${className}`.trim()}
    >
      {metrics.map((metric) => {
        const valueColor =
          metric.tone === 'gold'
            ? 'text-[#E7C680]'
            : metric.tone === 'alert'
              ? 'text-[#F3B079]'
              : metric.tone === 'silver'
                ? 'text-[#D4DCE2]'
                : 'text-[#F4F1EA]';

        return (
          <div key={metric.id} className="min-w-0">
            <dt className="font-sans text-[10.5px] font-medium tracking-[0.04em] text-[#98A3AA]">
              {metric.label}
            </dt>
            <dd
              className={`mt-0.5 truncate font-sans text-[13px] font-semibold leading-tight tabular-nums ${valueColor}`}
            >
              {metric.value}
            </dd>
          </div>
        );
      })}
    </dl>
  );
};

export type HudButtonVariant = 'default' | 'active' | 'primary' | 'subtle' | 'danger';

export interface HudControlButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: HudButtonVariant;
}

export const HudControlButton: React.FC<HudControlButtonProps> = ({
  variant = 'default',
  className = '',
  type = 'button',
  ...rest
}) => {
  const variantClass =
    variant === 'primary'
      ? 'border-[#D4AE66]/70 bg-[#C89B54]/22 text-[#FAF5E9] hover:border-[#E4C27D] hover:bg-[#C89B54]/30'
      : variant === 'active'
        ? 'border-[#C89B54]/65 bg-[#C89B54]/16 text-[#F4D99A] hover:border-[#DFB870] hover:bg-[#C89B54]/24'
        : variant === 'danger'
          ? 'border-[#D68273]/30 bg-[#1B1717] text-[#F1B6AA] hover:border-[#DF8D7E]/60 hover:bg-[#2A1B19] hover:text-[#FFD6CE]'
          : variant === 'subtle'
            ? 'border-transparent bg-transparent text-[#C7D0D6] hover:border-[#C9D1D7]/18 hover:bg-[#191E20] hover:text-[#F4F1EA]'
            : 'border-[#C9D1D7]/20 bg-[#171B1D] text-[#E9E7E1] hover:border-[#C89B54]/50 hover:bg-[#1E2326] hover:text-[#FAF7F0]';

  return (
    <button
      type={type}
      className={`inline-flex min-h-[40px] sm:min-h-[36px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 font-sans text-xs font-medium leading-none transition-colors duration-150 motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-45 ${variantClass} ${className}`.trim()}
      {...rest}
    />
  );
};

/**
 * Compact, collapsible gameplay HUD docked unobtrusively along the table edge.
 * Collapsed by default so the baize felt and cards command the viewport; expands
 * smoothly via a single toggle to reveal full score, trick/round status, trump/lead
 * indicators, and primary table controls.
 */
export const GameplayTableHud: React.FC<GameplayTableHudProps> = ({
  expanded,
  onExpandedChange,
  ariaLabel,
  gameLabel,
  leadingMark,
  liveRoomCode,
  collapsedSummary,
  inlineAction,
  metrics,
  expandedStatus,
  expandedControls,
  expandedFooter,
  alertTone = false,
  disableEscapeCollapse = false,
  onOpenRules,
  rulesOpen = false,
  rulesTestId,
  onOpenLive,
  liveTestId,
  toggleTestId,
  containerTestId,
  summaryTestId,
}) => {
  const drawerId = useId();
  const drawerContentRef = useRef<HTMLDivElement | null>(null);
  const [allowOverflow, setAllowOverflow] = useState(expanded);

  // Sync inert attribute cleanly for collapsed drawer so hidden controls cannot trap Tab focus
  useEffect(() => {
    const el = drawerContentRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (!el) return;
    el.inert = !expanded;
  }, [expanded]);

  // Keep overflow clipped during expand/collapse motion, then allow popovers to escape once settled
  useEffect(() => {
    if (!expanded) {
      setAllowOverflow(false);
      return;
    }
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setAllowOverflow(true);
      return;
    }
    const timer = window.setTimeout(() => setAllowOverflow(true), 220);
    return () => window.clearTimeout(timer);
  }, [expanded]);

  // Collapse on Escape unless focus is inside a form field or a nested dialog owns Escape
  useEffect(() => {
    if (!expanded || disableEscapeCollapse) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement | null)?.tagName ?? null;
      if (shouldCollapseHudOnKey(e.key, expanded, targetTag)) {
        onExpandedChange(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disableEscapeCollapse, expanded, onExpandedChange]);

  const borderClass = alertTone
    ? 'border-[#D99157]/48'
    : expanded
      ? 'border-[#C89B54]/38'
      : 'border-[#C9D1D7]/18';

  return (
    <section
      aria-label={ariaLabel}
      data-testid={containerTestId}
      data-hud-expanded={expanded ? 'true' : 'false'}
      className={`relative z-20 rounded-xl border bg-[#101315]/[0.94] font-sans text-[#F3F0E9] shadow-[0_8px_24px_rgba(0,0,0,0.34)] transition-colors duration-200 motion-reduce:transition-none ${borderClass}`}
    >
      {/* Subtle brushed gold & silver top specular hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-[#D2AE6A]/45 to-transparent"
      />

      {/* Compact Default Edge Rail */}
      <div className="flex min-h-[46px] items-center justify-between gap-2.5 px-3 py-1.5 sm:min-h-[44px] sm:px-3.5">
        <div
          data-testid={summaryTestId}
          className="flex min-w-0 flex-1 items-center gap-x-2.5 gap-y-1 overflow-hidden text-xs sm:text-[13px]"
        >
          {(leadingMark || gameLabel || liveRoomCode) && (
            <div className={`${leadingMark || liveRoomCode ? 'flex' : 'hidden sm:flex'} shrink-0 items-center gap-1.5`}>
              {leadingMark}
              {gameLabel && (
                <span className="hidden sm:inline font-sans text-[13px] font-semibold tracking-[-0.01em] text-[#D7DFE4]">
                  {gameLabel}
                </span>
              )}
              {liveRoomCode && (
                <>
                  <HudDot className="hidden sm:inline" />
                  <span className="font-sans text-[11px] font-semibold tracking-[0.04em] text-[#E7C680] tabular-nums">
                    Live {liveRoomCode}
                  </span>
                </>
              )}
              <HudDot className={`ml-0.5 ${liveRoomCode || leadingMark ? '' : 'hidden sm:inline'}`} />
            </div>
          )}

          <div className="flex min-w-0 flex-1 items-center gap-x-2.5 gap-y-0.5 overflow-hidden">
            {collapsedSummary}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {inlineAction}

          {onOpenLive && (
            <button
              type="button"
              data-testid={liveTestId}
              aria-haspopup="dialog"
              aria-label={
                liveRoomCode
                  ? `Open Live room ${liveRoomCode} lobby`
                  : gameLabel
                    ? `Open ${gameLabel} Live multiplayer lobby`
                    : 'Open Live multiplayer lobby'
              }
              onClick={onOpenLive}
              className={`inline-flex min-h-[38px] sm:min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 font-sans text-xs font-medium leading-none transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B54] motion-reduce:transition-none ${
                liveRoomCode
                  ? 'border-[#C89B54]/65 bg-[#C89B54]/18 text-[#F4D99A] hover:border-[#DFB870] hover:bg-[#C89B54]/26'
                  : 'border-[#D4AE66]/55 bg-[#C89B54]/14 text-[#FAF5E9] hover:border-[#E4C27D] hover:bg-[#C89B54]/24'
              }`}
            >
              <Users className="h-3.5 w-3.5 shrink-0 text-[#E6C580]" aria-hidden="true" />
              <span className="tabular-nums">
                {liveRoomCode ? `Live ${liveRoomCode}` : 'Live'}
              </span>
            </button>
          )}

          {onOpenRules && (
            <button
              type="button"
              data-testid={rulesTestId}
              aria-haspopup="dialog"
              aria-expanded={rulesOpen}
              aria-label={gameLabel ? `Open ${gameLabel} rules guide` : 'Open rules guide'}
              onClick={onOpenRules}
              className={`inline-flex min-h-[36px] shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 font-sans text-xs font-medium tracking-[0.01em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89B54] motion-reduce:transition-none ${
                rulesOpen
                  ? 'text-[#F3D793] underline decoration-[#C89B54]/75 underline-offset-4'
                  : 'text-[#C8BCA4] hover:text-[#FAF5E9] hover:underline hover:decoration-[#C89B54]/60 hover:underline-offset-4'
              }`}
            >
              <span
                aria-hidden="true"
                className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-current/35 font-serif text-[10px] font-semibold leading-none"
              >
                ?
              </span>
              <span className="hidden xs:inline sm:inline">Rules</span>
            </button>
          )}

          <button
            type="button"
            data-testid={toggleTestId}
            aria-expanded={expanded}
            aria-controls={drawerId}
            aria-label={expanded ? `Collapse ${ariaLabel}` : `Expand ${ariaLabel}`}
            onClick={() => onExpandedChange(!expanded)}
            className={`inline-flex min-h-[40px] sm:min-h-[36px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 font-sans text-xs font-medium leading-none transition-colors duration-150 motion-reduce:transition-none ${
              expanded
                ? 'border-[#C89B54]/62 bg-[#C89B54]/16 text-[#F8F2E4] hover:bg-[#C89B54]/22'
                : 'border-[#C9D1D7]/22 bg-[#171B1E] text-[#E6E9EC] hover:border-[#C89B54]/50 hover:bg-[#1E2327] hover:text-[#FAF7F0]'
            }`}
          >
            <SlidersHorizontal
              className={`h-3.5 w-3.5 shrink-0 ${expanded ? 'text-[#E8C882]' : 'text-[#C9B382]'}`}
              aria-hidden="true"
            />
            <span>{expanded ? 'Hide' : 'Table'}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 text-[#BFC8CE] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                expanded ? 'rotate-180 text-[#E8C882]' : ''
              }`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Smooth Collapsible Drawer */}
      <div
        id={drawerId}
        aria-hidden={!expanded}
        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
          expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div
          ref={drawerContentRef}
          className={allowOverflow && expanded ? 'overflow-visible' : 'overflow-hidden'}
        >
          <div className="border-t border-[#C9D1D7]/14 px-3.5 py-3 sm:px-4 sm:py-3.5 flex flex-col gap-3">
            {/* Match Status, Scores & Trump/Lead Indicators */}
            {(metrics && metrics.length > 0) || expandedStatus ? (
              <div className="flex flex-col gap-3">
                {metrics && metrics.length > 0 && <HudMetricStrip metrics={metrics} />}
                {expandedStatus}
              </div>
            ) : null}

            {/* Primary Table Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#C9D1D7]/12 pt-3">
              {expandedControls}
            </div>

            {/* Optional Secondary Footer Strip */}
            {expandedFooter && (
              <div className="border-t border-[#C9D1D7]/10 pt-2 text-[11.5px] text-[#AEB8BF]">
                {expandedFooter}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
