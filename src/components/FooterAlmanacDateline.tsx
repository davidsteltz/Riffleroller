import React, { useMemo } from 'react';
import { formatAlmanacDates } from '../engine/vignettePress';

interface FooterAlmanacDatelineProps {
  onOpenTodayBroadside: () => void;
  className?: string;
}

/**
 * Quiet editorial tri-calendar dateline (Gregorian · Hebrew · Chinese lunisolar)
 * displayed in page footers as a discreet link directly to Today's Broadside.
 */
export const FooterAlmanacDateline: React.FC<FooterAlmanacDatelineProps> = ({
  onOpenTodayBroadside,
  className = '',
}) => {
  const dates = useMemo(() => formatAlmanacDates(new Date()), []);

  const formattedLine = [dates.gregorian, dates.hebrew, dates.chinese]
    .filter(Boolean)
    .join(' · ');
  const accessibleLabel = `Today's broadside — ${formattedLine}`;

  return (
    <a
      href="#/broadside"
      data-testid="footer-almanac-dateline"
      onClick={(e) => {
        e.preventDefault();
        onOpenTodayBroadside();
      }}
      title="View Today’s Broadside"
      aria-label={accessibleLabel}
      className={`group/almanac inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 rounded-sm font-mono text-[10.5px] tracking-[0.08em] text-[#A8A090] transition-colors duration-200 hover:text-[#E6C580] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent ${className}`}
    >
      <span className="decoration-[#C89B54]/50 underline-offset-4 group-hover/almanac:underline">
        {dates.gregorian}
      </span>
      {dates.hebrew && (
        <>
          <span aria-hidden="true" className="text-[#C89B54]/45">·</span>
          <span className="decoration-[#C89B54]/50 underline-offset-4 group-hover/almanac:underline">
            {dates.hebrew}
          </span>
        </>
      )}
      {dates.chinese && (
        <>
          <span aria-hidden="true" className="text-[#C89B54]/45">·</span>
          <span className="decoration-[#C89B54]/50 underline-offset-4 group-hover/almanac:underline">
            {dates.chinese}
          </span>
        </>
      )}
    </a>
  );
};

/**
 * Quiet pressmark imprint linking to Steltz Design.
 */
export const FooterImprint: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    className={`font-mono text-[10.5px] tracking-[0.06em] text-[#9E9789] whitespace-nowrap ${className}`}
  >
    riffleroller.art by{' '}
    <a
      href="https://steltzdesign.com"
      target="_blank"
      rel="noopener noreferrer"
      className="rounded-sm text-[#B8B0A0] decoration-[#C89B54]/50 underline-offset-4 transition-colors duration-200 hover:text-[#E6C580] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]/70"
    >
      Steltz Design
    </a>
  </span>
);
