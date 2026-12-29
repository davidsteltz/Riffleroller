import React from 'react';
import { TABLE_THEMES, type TableThemeId } from '../engine/tableThemes';

/**
 * Seamless high-DPI procedural SVG micro-grain, textile weave, timber grain,
 * and honed limestone veining data URIs. Zero external image downloads; browsers
 * rasterize and GPU-cache each tile at native Retina / 4K devicePixelRatio.
 */
const FELT_GRAIN_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.88' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.9'/%3E%3C/svg%3E")`;

const LEATHER_PEBBLE_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240' viewBox='0 0 240 240'%3E%3Cfilter id='l'%3E%3CfeTurbulence type='turbulence' baseFrequency='0.34' numOctaves='3' seed='5' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23l)' opacity='0.88'/%3E%3C/svg%3E")`;

const LEATHER_PORE_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 14 14'%3E%3Ccircle cx='3' cy='3' r='1.35' fill='%23000000' opacity='0.14'/%3E%3Ccircle cx='10' cy='4' r='1.1' fill='%23ffffff' opacity='0.09'/%3E%3Ccircle cx='7' cy='9.5' r='1.45' fill='%23000000' opacity='0.13'/%3E%3Ccircle cx='2' cy='11' r='1.0' fill='%23ffffff' opacity='0.08'/%3E%3Ccircle cx='12' cy='11.5' r='1.2' fill='%23000000' opacity='0.12'/%3E%3C/svg%3E")`;

const BAIZE_TWILL_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8' viewBox='0 0 8 8'%3E%3Cpath d='M-1,1 l2,-2 M0,8 l8,-8 M7,9 l2,-2' stroke='%23ffffff' stroke-width='0.55' opacity='0.30'/%3E%3Cpath d='M-1,7 l2,2 M0,0 l8,8 M7,-1 l2,2' stroke='%23000000' stroke-width='0.45' opacity='0.24'/%3E%3C/svg%3E")`;

const VELVET_BRUSH_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cline x1='0' y1='1.2' x2='12' y2='1.2' stroke='%23ffffff' stroke-width='0.45' opacity='0.24'/%3E%3Cline x1='0' y1='3.6' x2='12' y2='3.6' stroke='%23000000' stroke-width='0.5' opacity='0.30'/%3E%3Cline x1='0' y1='6.2' x2='12' y2='6.2' stroke='%23ffffff' stroke-width='0.35' opacity='0.16'/%3E%3C/svg%3E")`;

/** Quiet, straight matte Scandi Pale Ash timber grain with minimal knots */
const PALE_ASH_GRAIN_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='560' height='180' viewBox='0 0 560 180'%3E%3Cfilter id='ash'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.007 0.21' numOctaves='4' seed='19' stitchTiles='stitch'/%3E%3CfeColorMatrix type='matrix' values='0.32 0 0 0 0.56  0.28 0 0 0 0.52  0.22 0 0 0 0.45  0 0 0 1 0'/%3E%3C/filter%3E%3Crect width='560' height='180' filter='url(%23ash)'/%3E%3C/svg%3E")`;

const PALE_ASH_STRIATION_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='360' height='64' viewBox='0 0 360 64'%3E%3Cpath d='M0 7 Q90 6.2 180 7.2 T360 7 M0 19 Q110 20 220 18.6 T360 19 M0 33 Q80 32.3 180 33.4 T360 33 M0 47 Q130 47.8 240 46.5 T360 47 M0 59 Q95 58.4 200 59.3 T360 59' fill='none' stroke='%236B5A42' stroke-width='0.75' opacity='0.22'/%3E%3Cpath d='M0 13 Q120 13.5 240 12.6 T360 13 M0 26 Q90 25.4 190 26.5 T360 26 M0 41 Q105 41.6 220 40.5 T360 41 M0 53 Q125 52.4 250 53.3 T360 53' fill='none' stroke='%23EFE7D6' stroke-width='0.6' opacity='0.24'/%3E%3C/svg%3E")`;

/** Honed Greek Pentelic marble / limestone mineral tooth & whisper-soft warm-grey veining */
const STONE_TOOTH_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240' viewBox='0 0 240 240'%3E%3Cfilter id='st'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.52' numOctaves='4' seed='31' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23st)' opacity='0.72'/%3E%3C/svg%3E")`;

const PENTELIC_VEIN_SVG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='360' viewBox='0 0 480 360'%3E%3Cdefs%3E%3Cfilter id='vb'%3E%3CfeGaussianBlur stdDeviation='1.35'/%3E%3C/filter%3E%3C/defs%3E%3Cg filter='url(%23vb)' fill='none' stroke-linecap='round'%3E%3Cpath d='M-20 62 C 64 48, 128 86, 212 72 C 296 58, 362 94, 496 76' stroke='%237D796F' stroke-width='2.1' opacity='0.22'/%3E%3Cpath d='M-10 176 C 88 158, 168 206, 266 184 C 344 166, 408 198, 496 178' stroke='%23888479' stroke-width='1.5' opacity='0.18'/%3E%3Cpath d='M-18 292 C 74 274, 152 318, 256 296 C 346 276, 412 312, 498 288' stroke='%23747066' stroke-width='1.8' opacity='0.20'/%3E%3Cpath d='M40 -12 C 110 82, 168 152, 244 238 C 304 304, 344 334, 396 372' stroke='%238E8A7F' stroke-width='1.1' opacity='0.14'/%3E%3Cpath d='M188 -16 C 254 62, 312 128, 392 222 C 430 268, 456 312, 496 352' stroke='%23ECE9E0' stroke-width='1.3' opacity='0.24'/%3E%3C/g%3E%3C/svg%3E")`;

interface SurfaceTextureProps {
  theme: TableThemeId;
  variant?: 'backdrop' | 'arena';
}

export const SurfaceTexture: React.FC<SurfaceTextureProps> = ({ theme, variant = 'backdrop' }) => {
  const isArena = variant === 'arena';
  const themeConfig = TABLE_THEMES[theme];
  const material = themeConfig.material;

  if (material === 'wood') {
    return (
      <>
        {/* Quiet straight-grain Scandi Pale Ash timber fibers */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-multiply"
          style={{
            backgroundImage: PALE_ASH_GRAIN_SVG,
            backgroundRepeat: 'repeat',
            backgroundSize: isArena ? '560px 180px' : '640px 210px',
            opacity: isArena ? 0.24 : 0.1,
          }}
        />
        {/* Subtle horizontal matte timber striations */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-multiply"
          style={{
            backgroundImage: PALE_ASH_STRIATION_SVG,
            backgroundRepeat: 'repeat',
            backgroundSize: isArena ? '360px 64px' : '420px 76px',
            opacity: isArena ? 0.42 : 0.16,
          }}
        />
        {/* Ultra-fine matte sanded tooth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-overlay"
          style={{
            backgroundImage: FELT_GRAIN_SVG,
            backgroundRepeat: 'repeat',
            backgroundSize: '200px 200px',
            opacity: isArena ? 0.08 : 0.05,
          }}
        />
      </>
    );
  }

  if (material === 'stone') {
    return (
      <>
        {/* Whisper-soft warm-grey Pentelic marble veining */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-multiply"
          style={{
            backgroundImage: PENTELIC_VEIN_SVG,
            backgroundRepeat: 'repeat',
            backgroundSize: isArena ? '480px 360px' : '560px 420px',
            opacity: isArena ? 0.62 : 0.22,
          }}
        />
        {/* Fine honed limestone mineral micro-tooth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-multiply"
          style={{
            backgroundImage: STONE_TOOTH_SVG,
            backgroundRepeat: 'repeat',
            backgroundSize: '240px 240px',
            opacity: isArena ? 0.09 : 0.05,
          }}
        />
      </>
    );
  }

  if (material === 'leather') {
    return (
      <>
        {/* Matte pebbled hide turbulence */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-overlay"
          style={{
            backgroundImage: LEATHER_PEBBLE_SVG,
            backgroundRepeat: 'repeat',
            backgroundSize: '240px 240px',
            opacity: isArena ? 0.18 : 0.14,
          }}
        />
        {/* Micro-pebbled leather grain pores */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-soft-light"
          style={{
            backgroundImage: LEATHER_PORE_SVG,
            backgroundRepeat: 'repeat',
            backgroundSize: '14px 14px',
            opacity: isArena ? 0.34 : 0.16,
          }}
        />
      </>
    );
  }

  const grainOpacity =
    material === 'velvet' ? (isArena ? 0.13 : 0.1) : isArena ? 0.15 : 0.13;
  const weaveImage = material === 'velvet' ? VELVET_BRUSH_SVG : BAIZE_TWILL_SVG;
  const weaveSize = material === 'velvet' ? '12px 8px' : '8px 8px';
  const weaveOpacity = material === 'velvet' ? (isArena ? 0.24 : 0.12) : isArena ? 0.2 : 0.11;

  return (
    <>
      {/* Native-DPI procedural micro-grain (wool tooth / brushed velvet nap) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mix-blend-overlay"
        style={{
          backgroundImage: FELT_GRAIN_SVG,
          backgroundRepeat: 'repeat',
          backgroundSize: '220px 220px',
          opacity: grainOpacity,
        }}
      />
      {/* Crisp vector micro-weave for baize wool twill and brushed velvet tooth */}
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
    </>
  );
};
