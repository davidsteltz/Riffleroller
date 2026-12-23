import React, { useMemo } from 'react';
import { formatAlmanacDates } from '../engine/vignettePress';

interface FooterAlmanacDatelineProps {
  onOpenTodayBroadside: () => void;
  variant?: 'compact' | 'full';
  className?: string;
}

function abbreviateMonth(text: string): string {
  return text
    .replace(/^January\b/, 'Jan')
    .replace(/^February\b/, 'Feb')
    .replace(/^March\b/, 'Mar')
    .replace(/^April\b/, 'Apr')
    .replace(/^June\b/, 'Jun')
    .replace(/^July\b/, 'Jul')
    .replace(/^August\b/, 'Aug')
    .replace(/^September\b/, 'Sep')
    .replace(/^October\b/, 'Oct')
    .replace(/^November\b/, 'Nov')
    .replace(/^December\b/, 'Dec');
}

function compactHebrew(hebrew: string): string {
  // e.g. "12 Tevet 5787" -> "12 Tevet"
  return hebrew.replace(/\s+\d{4,}$/, '');
}

function compactChinese(chinese: string): string {
  // e.g. "11th Month 14, Bing-Wu" -> "11·14 Bing-Wu", "Leap 6th Month 6, Yi-Si" -> "Leap 6·6 Yi-Si"
  return chinese
    .replace(/^(Leap\s+)?(\d+)(?:st|nd|rd|th)\s+Month\s+(\d+)(?:,\s*(.+))?$/i, (_, leap, m, d, sb) => {
      const prefix = leap ? 'Leap ' : '';
      return sb ? `${prefix}${m}·${d} ${sb}` : `${prefix}${m}·${d}`;
    });
}

export function getCompactAlmanacParts(dateInput: Date = new Date()) {
  const dates = formatAlmanacDates(dateInput);
  const fullLine = [dates.gregorian, dates.hebrew, dates.chinese]
    .filter(Boolean)
    .join(' · ');
  return {
    gregorian: abbreviateMonth(dates.gregorian),
    hebrew: compactHebrew(dates.hebrew),
    chinese: compactChinese(dates.chinese),
    fullLine,
  };
}

/**
 * Quiet editorial tri-calendar dateline (Gregorian · Hebrew · Chinese lunisolar)
 * displayed as a discreet link directly to Today's Broadside.
 */
export const FooterAlmanacDateline: React.FC<FooterAlmanacDatelineProps> = ({
  onOpenTodayBroadside,
  variant = 'compact',
  className = '',
}) => {
  const dates = useMemo(() => formatAlmanacDates(new Date()), []);
  const compact = useMemo(() => getCompactAlmanacParts(new Date()), []);

  const gregorianText = variant === 'compact' ? compact.gregorian : dates.gregorian;
  const hebrewText = variant === 'compact' ? compact.hebrew : dates.hebrew;
  const chineseText = variant === 'compact' ? compact.chinese : dates.chinese;
  const fullLine = compact.fullLine;
  const accessibleLabel = `Today's broadside — ${fullLine}`;

  return (
    <a
      href="#/broadside"
      data-testid="footer-almanac-dateline"
      onClick={(e) => {
        e.preventDefault();
        onOpenTodayBroadside();
      }}
      title={`Open Today’s Broadside (${fullLine})`}
      aria-label={accessibleLabel}
      className={`group/almanac inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 rounded-sm font-mono text-[10.5px] tracking-[0.07em] text-[#A8A090] transition-colors duration-200 hover:text-[#E6C580] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent ${className}`}
    >
      <span className="decoration-[#C89B54]/50 underline-offset-4 group-hover/almanac:underline whitespace-nowrap">
        {gregorianText}
      </span>
      {hebrewText && (
        <>
          <span aria-hidden="true" className="text-[#C89B54]/45">·</span>
          <span className="decoration-[#C89B54]/50 underline-offset-4 group-hover/almanac:underline whitespace-nowrap">
            {hebrewText}
          </span>
        </>
      )}
      {chineseText && (
        <>
          <span aria-hidden="true" className="text-[#C89B54]/45">·</span>
          <span className="decoration-[#C89B54]/50 underline-offset-4 group-hover/almanac:underline whitespace-nowrap">
            {chineseText}
          </span>
        </>
      )}
    </a>
  );
};

/**
 * Quiet pressmark imprint linking to Steltz Design and the Privacy Policy.
 */
export const FooterImprint: React.FC<{
  className?: string;
  onOpenPrivacy?: () => void;
  privacyActive?: boolean;
}> = ({ className = '', onOpenPrivacy, privacyActive = false }) => (
  <span
    className={`inline-flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10.5px] tracking-[0.06em] text-[#9E9789] ${className}`}
  >
    <span className="whitespace-nowrap">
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
    <span aria-hidden="true" className="text-[#C89B54]/40">·</span>
    <a
      href="#/privacy"
      data-testid="footer-privacy-link"
      aria-current={privacyActive ? 'page' : undefined}
      onClick={(e) => {
        if (privacyActive) {
          e.preventDefault();
          return;
        }
        if (onOpenPrivacy) {
          e.preventDefault();
          onOpenPrivacy();
        }
      }}
      className={`rounded-sm whitespace-nowrap decoration-[#C89B54]/50 underline-offset-4 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B54]/70 ${
        privacyActive
          ? 'text-[#E6C580] underline'
          : 'text-[#B8B0A0] hover:text-[#E6C580] hover:underline'
      }`}
    >
      Privacy
    </a>
  </span>
);
