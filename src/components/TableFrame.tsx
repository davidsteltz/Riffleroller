import React, { useId } from 'react';
import { TABLE_THEMES, type TableThemeId } from '../engine/tableThemes';
import { SurfaceTexture } from './SurfaceTexture';
import tableFeltTexture from '../assets/images/table_baize_felt_1797437003642.webp';

/**
 * Resolution-independent flowing American black walnut cathedral wood-grain tiles.
 * Stretched anisotropic fractalNoise produces authentic organic wood fibers that
 * rasterize sharply at native 4K / Retina pixel density.
 */
const WALNUT_GRAIN_HORIZONTAL = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='128' viewBox='0 0 512 128'%3E%3Cfilter id='wh' x='0' y='0' width='1' height='1'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.012 0.15' numOctaves='4' seed='7' stitchTiles='stitch'/%3E%3CfeColorMatrix type='matrix' values='0.58 0 0 0 0.18  0.34 0 0 0 0.09  0.16 0 0 0 0.04  0 0 0 1 0'/%3E%3C/filter%3E%3Crect width='512' height='128' filter='url(%23wh)'/%3E%3C/svg%3E")`;

const WALNUT_GRAIN_VERTICAL = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='128' height='512' viewBox='0 0 128 512'%3E%3Cfilter id='wv' x='0' y='0' width='1' height='1'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.15 0.012' numOctaves='4' seed='13' stitchTiles='stitch'/%3E%3CfeColorMatrix type='matrix' values='0.58 0 0 0 0.18  0.34 0 0 0 0.09  0.16 0 0 0 0.04  0 0 0 1 0'/%3E%3C/filter%3E%3Crect width='128' height='512' filter='url(%23wv)'/%3E%3C/svg%3E")`;

interface BrassCornerPlateProps {
  uid: string;
  positionClass: string;
  rotateClass?: string;
}

const BrassCornerPlate: React.FC<BrassCornerPlateProps> = ({ uid, positionClass, rotateClass = '' }) => {
  const plateGradId = `brass-plate-${uid}`;
  const rivetGradId = `brass-rivet-${uid}`;

  return (
    <svg
      viewBox="0 0 36 36"
      className={`pointer-events-none absolute z-20 h-6 w-6 sm:h-9 sm:w-9 drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.75)] ${positionClass} ${rotateClass}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={plateGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5E1A6" />
          <stop offset="35%" stopColor="#CFA04E" />
          <stop offset="72%" stopColor="#8F6321" />
          <stop offset="100%" stopColor="#E4BE74" />
        </linearGradient>
        <radialGradient id={rivetGradId} cx="35%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#FFF7DB" />
          <stop offset="55%" stopColor="#CC9945" />
          <stop offset="100%" stopColor="#634011" />
        </radialGradient>
      </defs>

      {/* Recessed miter joint shadow line beneath plate */}
      <line x1="2.2" y1="2.2" x2="16.5" y2="16.5" stroke="rgba(0,0,0,0.5)" strokeWidth="1.1" strokeLinecap="round" />
      <line x1="3" y1="1.8" x2="17" y2="15.8" stroke="rgba(255,224,174,0.16)" strokeWidth="0.65" strokeLinecap="round" />

      {/* Beveled brushed-brass L-bracket inlay */}
      <path
        d="M4.5 27.5 V9.5 Q4.5 4.5 9.5 4.5 H27.5 L25.5 9.2 H11.5 Q9.2 9.2 9.2 11.5 V25.5 Z"
        fill={`url(#${plateGradId})`}
        stroke="#4B310C"
        strokeWidth="0.75"
        strokeLinejoin="round"
      />
      {/* Top chamfer highlight along brass bracket */}
      <path
        d="M5.5 25 V9.5 Q5.5 5.5 9.5 5.5 H25"
        fill="none"
        stroke="#FFF3CE"
        strokeWidth="0.7"
        strokeLinecap="round"
        opacity="0.75"
      />

      {/* Shaded domed brass rivets */}
      <circle cx="8.2" cy="8.2" r="2.0" fill={`url(#${rivetGradId})`} stroke="#4C320D" strokeWidth="0.5" />
      <circle cx="21.5" cy="6.9" r="1.35" fill={`url(#${rivetGradId})`} stroke="#4C320D" strokeWidth="0.45" />
      <circle cx="6.9" cy="21.5" r="1.35" fill={`url(#${rivetGradId})`} stroke="#4C320D" strokeWidth="0.45" />
    </svg>
  );
};

interface TableFrameProps {
  theme: TableThemeId;
  ariaLabel: string;
  children: React.ReactNode;
  className?: string;
  onFeltContextMenu?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

/**
 * Handcrafted beveled American black walnut cabinet rail with mitered horizontal/vertical
 * wood grain, satin Danish-oil parlor sheen, inlaid brass stringing groove, and beveled
 * brushed-brass corner plates framing the recessed felt tabletop arena.
 */
export const TableFrame: React.FC<TableFrameProps> = ({
  theme,
  ariaLabel,
  children,
  className = '',
  onFeltContextMenu,
}) => {
  const uid = useId().replace(/:/g, '');
  const themeConfig = TABLE_THEMES[theme];

  return (
    <section
      aria-label={ariaLabel}
      className={`walnut-rail relative overflow-hidden rounded-[26px] p-[10px] sm:p-[14px] ${className}`}
    >
      {/* 1. Flowing Horizontal Walnut Grain (Top & Bottom Rails) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[26px] mix-blend-soft-light opacity-85"
        style={{
          backgroundImage: WALNUT_GRAIN_HORIZONTAL,
          backgroundRepeat: 'repeat',
          backgroundSize: '512px 128px',
        }}
      />

      {/* 2. Mitered 45° Vertical Walnut Grain (Left & Right Side Rails) */}
      <div
        aria-hidden="true"
        className="walnut-miter-left pointer-events-none absolute inset-y-0 left-0 w-[14px] sm:w-[19px]"
        style={{
          background:
            'linear-gradient(90deg, rgba(255,222,175,0.14) 0%, rgba(72,41,22,0.55) 45%, rgba(22,10,5,0.72) 100%)',
        }}
      >
        <div
          className="h-full w-full mix-blend-soft-light opacity-90"
          style={{
            backgroundImage: WALNUT_GRAIN_VERTICAL,
            backgroundRepeat: 'repeat',
            backgroundSize: '128px 512px',
          }}
        />
      </div>
      <div
        aria-hidden="true"
        className="walnut-miter-right pointer-events-none absolute inset-y-0 right-0 w-[14px] sm:w-[19px]"
        style={{
          background:
            'linear-gradient(270deg, rgba(16,8,4,0.42) 0%, rgba(58,32,16,0.5) 55%, rgba(255,214,160,0.12) 100%)',
        }}
      >
        <div
          className="h-full w-full mix-blend-soft-light opacity-90"
          style={{
            backgroundImage: WALNUT_GRAIN_VERTICAL,
            backgroundRepeat: 'repeat',
            backgroundSize: '128px 512px',
          }}
        />
      </div>

      {/* 3. Sculpted Rounded Crown Highlight & Overhead Parlor-Lamp Satin Oil Sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[3px] sm:inset-[4px] rounded-[23px] border border-[#F5D4A0]/18 shadow-[inset_0_1px_2px_rgba(255,232,190,0.22),inset_0_-2px_3px_rgba(0,0,0,0.55)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[18px] bg-[radial-gradient(ellipse_55%_100%_at_50%_0%,rgba(255,232,190,0.28),transparent_75%)]"
      />

      {/* 4. Beveled Brushed-Brass Corner Plates with Shaded Domed Rivets */}
      <BrassCornerPlate uid={`${uid}-tl`} positionClass="left-1 top-1 sm:left-1.5 sm:top-1.5" />
      <BrassCornerPlate uid={`${uid}-tr`} positionClass="right-1 top-1 sm:right-1.5 sm:top-1.5" rotateClass="rotate-90" />
      <BrassCornerPlate uid={`${uid}-br`} positionClass="bottom-1 right-1 sm:bottom-1.5 sm:right-1.5" rotateClass="rotate-180" />
      <BrassCornerPlate uid={`${uid}-bl`} positionClass="bottom-1 left-1 sm:bottom-1.5 sm:left-1.5" rotateClass="-rotate-90" />

      {/* 5. Dark Routered Shadow Groove + Inlaid Metallic Brass Stringing Ring */}
      <div className="relative z-10 rounded-[18px] bg-[#120804] p-[2px] shadow-[0_1px_0_rgba(255,222,170,0.18),inset_0_2px_4px_rgba(0,0,0,0.85)]">
        <div
          className="rounded-[16.5px] p-[1.25px]"
          style={{
            background:
              'linear-gradient(145deg, #E8C77F 0%, #9E7330 28%, #D8B165 52%, #7E5920 78%, #DFBA6E 100%)',
          }}
        >
          {/* 6. Recessed Playing Surface (Baize / Velvet / Leather / Timber / Honed Stone) */}
          <div
            data-table-felt-surface="true"
            data-surface-tone={themeConfig.isLightSurface ? 'light' : 'dark'}
            data-surface-id={theme}
            onContextMenu={onFeltContextMenu}
            className={`relative overflow-hidden rounded-[15.25px] px-3 py-2.5 sm:px-5 sm:py-3.5 ${
              themeConfig.isLightSurface
                ? 'shadow-[inset_0_6px_22px_rgba(32,24,14,0.28),inset_0_0_0_1px_rgba(44,34,20,0.14)]'
                : 'shadow-[inset_0_8px_28px_rgba(0,0,0,0.62),inset_0_1px_0_rgba(255,244,218,0.08)]'
            }`}
            style={{ backgroundColor: themeConfig.surfaceBaseBg }}
          >
            {/* Macro baize wool photograph tuned to dark cloth/leather surfaces only */}
            {!themeConfig.isLightSurface && (
              <img
                src={tableFeltTexture}
                alt=""
                aria-hidden="true"
                decoding="async"
                referrerPolicy="no-referrer"
                className={`pointer-events-none absolute inset-0 h-full w-full object-cover scale-[1.03] transition-opacity duration-300 ${themeConfig.feltOpacityClass}`}
              />
            )}
            {/* Theme color & radial parlor lighting falloff */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 ${themeConfig.isLightSurface ? 'opacity-95' : 'opacity-82'}`}
              style={{ background: themeConfig.arenaBg }}
            />
            <SurfaceTexture theme={theme} variant="arena" />
            {/* Soft Overhead Parlor Lamp Sheen & Subtle Rim Falloff */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: themeConfig.isLightSurface
                  ? 'radial-gradient(ellipse at 50% 0%, rgba(255,252,244,0.34), transparent 56%), radial-gradient(ellipse at 50% 100%, rgba(46,36,24,0.16), transparent 64%)'
                  : 'radial-gradient(ellipse at 50% 0%, rgba(255,242,208,0.11), transparent 60%)',
              }}
            />
            <div className="relative z-10">{children}</div>
          </div>
        </div>
      </div>
    </section>
  );
};
