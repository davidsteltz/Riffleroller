import React from 'react';
import { TABLE_THEMES, type TableThemeId } from '../engine/tableThemes';

/**
 * Seamless high-DPI SVG micro-grain & textile weave data URIs.
 * Browsers rasterize SVG background tiles at the display's native devicePixelRatio
 * (2x/3x Retina, 4K, 5K) and GPU-cache the tile, ensuring crisp fiber detail with
 * zero upscaling blur and zero repaint overhead.
 */
const FELT_GRAIN_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.9'/%3E%3C/svg%3E")`;

const LEATHER_GRAIN_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240' viewBox='0 0 240 240'%3E%3Cfilter id='l'%3E%3CfeTurbulence type='turbulence' baseFrequency='0.24' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23l)' opacity='0.85'/%3E%3C/svg%3E")`;

const BAIZE_TWILL_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8' viewBox='0 0 8 8'%3E%3Cpath d='M-1,1 l2,-2 M0,8 l8,-8 M7,9 l2,-2' stroke='%23ffffff' stroke-width='0.55' opacity='0.32'/%3E%3Cpath d='M-1,7 l2,2 M0,0 l8,8 M7,-1 l2,2' stroke='%23000000' stroke-width='0.45' opacity='0.26'/%3E%3C/svg%3E")`;

const VELVET_NAP_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='6' height='6' viewBox='0 0 6 6'%3E%3Cline x1='0' y1='1.5' x2='6' y2='1.5' stroke='%23ffffff' stroke-width='0.45' opacity='0.24'/%3E%3Cline x1='0' y1='4.5' x2='6' y2='4.5' stroke='%23000000' stroke-width='0.45' opacity='0.22'/%3E%3C/svg%3E")`;

interface SurfaceTextureProps {
  theme: TableThemeId;
  variant?: 'backdrop' | 'arena';
}

export const SurfaceTexture: React.FC<SurfaceTextureProps> = ({ theme, variant = 'backdrop' }) => {
  const isArena = variant === 'arena';
  const material = TABLE_THEMES[theme].material;

  const grainImage = material === 'leather' ? LEATHER_GRAIN_SVG : FELT_GRAIN_SVG;
  const grainSize = material === 'leather' ? '240px 240px' : '220px 220px';
  const grainOpacity =
    material === 'leather'
      ? isArena
        ? 0.13
        : 0.15
      : material === 'velvet'
        ? isArena
          ? 0.08
          : 0.1
        : isArena
          ? 0.11
          : 0.13;

  const weaveImage =
    material === 'velvet' ? VELVET_NAP_SVG : material === 'baize' ? BAIZE_TWILL_SVG : null;
  const weaveSize = material === 'velvet' ? '6px 6px' : '8px 8px';
  const weaveOpacity = isArena ? 0.14 : 0.11;

  return (
    <>
      {/* Native-DPI procedural micro-grain (wool tooth / velvet nap / leather pebble) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mix-blend-overlay"
        style={{
          backgroundImage: grainImage,
          backgroundRepeat: 'repeat',
          backgroundSize: grainSize,
          opacity: grainOpacity,
        }}
      />
      {/* Crisp vector micro-weave for baize wool and velvet nap */}
      {weaveImage && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-soft-light"
          style={{
            backgroundImage: weaveImage,
            backgroundRepeat: 'repeat',
            backgroundSize: weaveSize,
            opacity: weaveOpacity,
          }}
        />
      )}
    </>
  );
};
