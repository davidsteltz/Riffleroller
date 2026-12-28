import React, { useEffect, useRef } from 'react';
import type { AtmosphereRoom } from './FoyerAtmosphere';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface ParlorAmbientLightProps {
  room?: AtmosphereRoom;
}

// Broad, feathered cool-neutral gallery daylight (no yellow cast, no hard edges)
const DIFFUSE_STOPS: Record<AtmosphereRoom, string> = {
  gallery:
    'linear-gradient(122deg, rgba(14,18,22,0.06) 0%, rgba(14,18,22,0.015) 18%, rgba(255,253,250,0.04) 34%, rgba(255,254,252,0.14) 50%, rgba(244,246,248,0.05) 66%, rgba(14,18,22,0.015) 82%, rgba(12,16,20,0.055) 100%)',
  foyer:
    'linear-gradient(122deg, rgba(10,16,16,0.05) 0%, rgba(10,16,16,0.012) 18%, rgba(255,253,250,0.03) 34%, rgba(255,254,252,0.11) 50%, rgba(242,246,246,0.04) 66%, rgba(10,16,16,0.012) 82%, rgba(8,14,14,0.045) 100%)',
  table:
    'linear-gradient(122deg, rgba(10,16,16,0.045) 0%, rgba(10,16,16,0.01) 18%, rgba(255,253,250,0.025) 34%, rgba(255,254,252,0.09) 50%, rgba(242,246,246,0.03) 66%, rgba(10,16,16,0.01) 82%, rgba(8,14,14,0.04) 100%)',
};

// Wide, whisper-soft neutral pearl sheen using screen blend (never clips parchment yellow)
const SPECULAR_STOPS: Record<AtmosphereRoom, string> = {
  gallery:
    'linear-gradient(116deg, transparent 0%, rgba(250,252,255,0.0) 14%, rgba(252,252,250,0.028) 32%, rgba(255,254,252,0.068) 50%, rgba(246,248,252,0.026) 68%, rgba(250,252,255,0.0) 86%, transparent 100%)',
  foyer:
    'linear-gradient(116deg, transparent 0%, rgba(250,252,255,0.0) 16%, rgba(252,252,250,0.02) 34%, rgba(255,254,252,0.048) 50%, rgba(246,248,252,0.018) 66%, rgba(250,252,255,0.0) 84%, transparent 100%)',
  table:
    'linear-gradient(116deg, transparent 0%, rgba(250,252,255,0.0) 18%, rgba(252,252,250,0.015) 34%, rgba(255,254,252,0.038) 50%, rgba(246,248,252,0.015) 66%, rgba(250,252,255,0.0) 82%, transparent 100%)',
};

/**
 * Ultra-low-cost global parlor raking-light rig.
 * Renders two fixed GPU-composited planes directly in the root stacking context
 * (zero React state updates, zero gradient repaints, zero idle rAF loop) using
 * wide, cool-neutral alabaster gradients so surfaces catch shifting daylight subtly
 * without warming parchment or clipping highlights.
 */
export const ParlorAmbientLight: React.FC<ParlorAmbientLightProps> = ({ room = 'table' }) => {
  const diffuseRef = useRef<HTMLDivElement | null>(null);
  const specularRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const diffuse = diffuseRef.current;
    const specular = specularRef.current;
    if (!diffuse || !specular) return;

    const applyTransform = (scrollPx: number, px: number, py: number) => {
      // Slow continuous sinusoidal sweep so long scrolls drift gently through shifting light angles
      const phase = scrollPx * 0.00105;

      const dX = Math.sin(phase) * 14 + px * 5;
      const dY = Math.cos(phase * 0.72) * 7 + py * 3;
      const dRot = -8 + Math.sin(phase * 0.85) * 12 + px * 3.5;

      // Specular sheen shifts slightly ahead of the diffuse wash for gentle parallax depth
      const sPhase = phase * 1.32 + 0.55;
      const sX = Math.sin(sPhase) * 18 + px * 7;
      const sY = Math.cos(sPhase * 0.68) * 8 + py * 4;
      const sRot = -4 + Math.sin(sPhase * 0.9) * 13 + px * 4.5;

      diffuse.style.transform = `translate3d(${dX.toFixed(2)}vw, ${dY.toFixed(2)}vh, 0) rotate(${dRot.toFixed(2)}deg)`;
      specular.style.transform = `translate3d(${sX.toFixed(2)}vw, ${sY.toFixed(2)}vh, 0) rotate(${sRot.toFixed(2)}deg)`;
    };

    // Static serene daylight angle when reduced motion (OS or battery-saver toggle) is active
    if (reducedMotion) {
      applyTransform(0, 0, 0);
      return;
    }

    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let targetScroll = window.scrollY;
    let curScroll = targetScroll;
    let targetPx = 0;
    let targetPy = 0;
    let curPx = 0;
    let curPy = 0;
    let rafId = 0;

    applyTransform(curScroll, curPx, curPy);

    const tick = () => {
      rafId = 0;
      const dScroll = targetScroll - curScroll;
      const dPx = targetPx - curPx;
      const dPy = targetPy - curPy;

      curScroll += dScroll * 0.14;
      curPx += dPx * 0.07;
      curPy += dPy * 0.07;

      const settled =
        Math.abs(dScroll) < 0.4 && Math.abs(dPx) < 0.002 && Math.abs(dPy) < 0.002;

      if (settled) {
        curScroll = targetScroll;
        curPx = targetPx;
        curPy = targetPy;
      }

      applyTransform(curScroll, curPx, curPy);

      if (!settled) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const kick = () => {
      if (!rafId && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      targetScroll = window.scrollY;
      kick();
    };

    const onPointerMove = (e: PointerEvent) => {
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      targetPx = (e.clientX / vw - 0.5) * 2;
      targetPy = (e.clientY / vh - 0.5) * 2;
      kick();
    };

    const onResize = () => {
      targetScroll = window.scrollY;
      kick();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    if (canHover) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (canHover) {
        window.removeEventListener('pointermove', onPointerMove);
      }
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [reducedMotion]);

  // Fragment avoids creating an isolated stacking context so mix-blend-mode blends straight onto cards & surfaces
  return (
    <>
      <div
        ref={diffuseRef}
        aria-hidden="true"
        data-testid="parlor-ambient-light"
        data-room={room}
        className="pointer-events-none fixed -inset-[26%] z-[30] select-none mix-blend-soft-light will-change-transform"
        style={{ backgroundImage: DIFFUSE_STOPS[room] }}
      />
      <div
        ref={specularRef}
        aria-hidden="true"
        className="pointer-events-none fixed -inset-[26%] z-[30] select-none mix-blend-screen will-change-transform"
        style={{ backgroundImage: SPECULAR_STOPS[room] }}
      />
    </>
  );
};
