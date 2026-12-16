import React from 'react';
import { TABLE_THEMES, type TableThemeId } from '../engine/tableThemes';
import { SurfaceTexture } from './SurfaceTexture';

interface TableFrameProps {
  theme: TableThemeId;
  ariaLabel: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Handcrafted beveled walnut wood rail with antique brass corner inlays
 * framing the recessed felt tabletop arena.
 */
export const TableFrame: React.FC<TableFrameProps> = ({
  theme,
  ariaLabel,
  children,
  className = '',
}) => {
  const themeConfig = TABLE_THEMES[theme];

  return (
    <section
      aria-label={ariaLabel}
      className={`walnut-rail relative rounded-[24px] p-[9px] sm:p-[12px] ${className}`}
    >
      {/* Antique Brass Corner Inlays */}
      <svg
        viewBox="0 0 28 28"
        className="pointer-events-none absolute left-2 top-2 z-20 h-6 w-6 opacity-80"
        aria-hidden="true"
      >
        <path d="M2 18 V5 Q2 2 5 2 H18" fill="none" stroke="#D9B16C" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="6.5" cy="6.5" r="1.5" fill="#E6C687" />
      </svg>
      <svg
        viewBox="0 0 28 28"
        className="pointer-events-none absolute right-2 top-2 z-20 h-6 w-6 rotate-90 opacity-80"
        aria-hidden="true"
      >
        <path d="M2 18 V5 Q2 2 5 2 H18" fill="none" stroke="#D9B16C" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="6.5" cy="6.5" r="1.5" fill="#E6C687" />
      </svg>
      <svg
        viewBox="0 0 28 28"
        className="pointer-events-none absolute bottom-2 right-2 z-20 h-6 w-6 rotate-180 opacity-80"
        aria-hidden="true"
      >
        <path d="M2 18 V5 Q2 2 5 2 H18" fill="none" stroke="#D9B16C" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="6.5" cy="6.5" r="1.5" fill="#E6C687" />
      </svg>
      <svg
        viewBox="0 0 28 28"
        className="pointer-events-none absolute bottom-2 left-2 z-20 h-6 w-6 -rotate-90 opacity-80"
        aria-hidden="true"
      >
        <path d="M2 18 V5 Q2 2 5 2 H18" fill="none" stroke="#D9B16C" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="6.5" cy="6.5" r="1.5" fill="#E6C687" />
      </svg>

      {/* Recessed Felt Playing Surface with Brass Hairline Trim */}
      <div
        className="relative overflow-hidden rounded-[16px] border border-[#C89B54]/35 px-5 py-6 sm:px-8 sm:py-7 shadow-[inset_0_6px_26px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,244,218,0.08)]"
        style={{ background: themeConfig.arenaBg }}
      >
        <SurfaceTexture theme={theme} variant="arena" />
        {/* Soft Overhead Parlor Lamp Sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,242,208,0.08),transparent_58%)]"
        />
        <div className="relative z-10">{children}</div>
      </div>
    </section>
  );
};
