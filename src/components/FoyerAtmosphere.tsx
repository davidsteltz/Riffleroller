import React, { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export type AtmosphereRoom = 'foyer' | 'gallery' | 'table';

interface FoyerAtmosphereProps {
  room?: AtmosphereRoom;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  swayAmp: number;
  swayFreq: number;
  swayPhase: number;
  shimmerFreq: number;
  shimmerPhase: number;
  life: number;
  maxLife: number;
  waitRemaining: number;
  warm: boolean;
}

const TARGET_FRAME_MS = 1000 / 30; // 30 fps — silky for slow-drifting dust, half the canvas work

function createMoteSprite(r: number, g: number, b: number): HTMLCanvasElement {
  const size = 40;
  const half = size / 2;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const sctx = sprite.getContext('2d');
  if (!sctx) return sprite;

  // Soft lamplit halo baked once so per-frame drawing needs zero gradient allocations
  const halo = sctx.createRadialGradient(half, half, 0, half, half, half);
  halo.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.95)`);
  halo.addColorStop(0.18, `rgba(${r}, ${g}, ${b}, 0.65)`);
  halo.addColorStop(0.42, `rgba(${r}, ${g}, ${b}, 0.18)`);
  halo.addColorStop(0.72, `rgba(${r}, ${g}, ${b}, 0.04)`);
  halo.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
  sctx.fillStyle = halo;
  sctx.fillRect(0, 0, size, size);

  // Crisp pinpoint glint center
  sctx.fillStyle = `rgba(${Math.min(255, r + 10)}, ${Math.min(255, g + 10)}, ${Math.min(255, b + 8)}, 1)`;
  sctx.beginPath();
  sctx.arc(half, half, 2.2, 0, Math.PI * 2);
  sctx.fill();

  return sprite;
}

function spawnMote(width: number, height: number, initial: boolean): DustMote {
  // Bias spawns toward the top edge and upper-left / upper-right corners
  const roll = Math.random();
  let x: number;
  let y: number;

  if (roll < 0.36) {
    // Upper-left corner zone
    x = Math.random() * width * 0.28;
    y = initial ? Math.random() * height * 0.72 : -8 + Math.random() * height * 0.14;
  } else if (roll < 0.72) {
    // Upper-right corner zone
    x = width * (0.72 + Math.random() * 0.28);
    y = initial ? Math.random() * height * 0.72 : -8 + Math.random() * height * 0.14;
  } else {
    // Across the upper parlor canopy
    x = width * (0.14 + Math.random() * 0.72);
    y = initial ? Math.random() * height * 0.55 : -10 - Math.random() * 24;
  }

  const maxLife = 13 + Math.random() * 15;
  const inwardDrift = x < width * 0.5 ? 2.2 + Math.random() * 4.5 : -(2.2 + Math.random() * 4.5);

  return {
    x,
    y,
    vx: inwardDrift + (Math.random() - 0.5) * 3,
    vy: 6.5 + Math.random() * 9.5,
    radius: 0.75 + Math.random() * 1.25,
    swayAmp: 5 + Math.random() * 11,
    swayFreq: 0.22 + Math.random() * 0.38,
    swayPhase: Math.random() * Math.PI * 2,
    shimmerFreq: 0.45 + Math.random() * 0.85,
    shimmerPhase: Math.random() * Math.PI * 2,
    life: initial ? Math.random() * maxLife * 0.8 : 0,
    maxLife,
    // Stagger re-entries so dust falls occasionally rather than like continuous snow
    waitRemaining: initial ? (Math.random() < 0.45 ? Math.random() * 5 : 0) : 1.5 + Math.random() * 6.5,
    warm: Math.random() > 0.42,
  };
}

const ROOM_OPACITY: Record<AtmosphereRoom, number> = {
  foyer: 1,
  gallery: 0.78,
  table: 0.72,
};

/**
 * Persistent ambient atmosphere across the entire parlor (Foyer, Gallery Hall, and Tables):
 * 1. Slow, whisper-faint lamplit parlor smoke/fog ribbons rendered with zero CSS blur filters
 *    (pure multi-stop radial gradients + GPU-composited transforms).
 * 2. Sparse shimmering gilt-ivory dust motes drifting occasionally from the top & corners,
 *    drawn from two pre-rendered offscreen glow sprites at a 30 fps cap.
 * Honors prefers-reduced-motion and pauses automatically when the tab is hidden.
 */
export const FoyerAtmosphere: React.FC<FoyerAtmosphereProps> = ({ room = 'foyer' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (reducedMotion) {
      const clearCtx = canvas.getContext('2d', { alpha: true });
      clearCtx?.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const ivorySprite = createMoteSprite(236, 214, 166);
    const giltSprite = createMoteSprite(248, 218, 142);

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const moteCount = width < 640 ? 15 : 24;
    const motes: DustMote[] = Array.from({ length: moteCount }, () =>
      spawnMote(width, height, true)
    );

    let rafId = 0;
    let lastDraw = performance.now();

    const frame = (now: number) => {
      rafId = window.requestAnimationFrame(frame);
      if (document.hidden) {
        lastDraw = now;
        return;
      }

      const elapsedMs = now - lastDraw;
      if (elapsedMs < TARGET_FRAME_MS) return;

      const dt = Math.min(elapsedMs / 1000, 0.1);
      lastDraw = now;
      const t = now * 0.001;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < motes.length; i += 1) {
        const m = motes[i];
        if (m.waitRemaining > 0) {
          m.waitRemaining -= dt;
          continue;
        }

        m.life += dt;
        const progress = m.life / m.maxLife;
        if (progress >= 1 || m.y > height + 16 || m.x < -24 || m.x > width + 24) {
          motes[i] = spawnMote(width, height, false);
          continue;
        }

        const sway = Math.cos(t * m.swayFreq + m.swayPhase) * m.swayAmp;
        m.x += (m.vx + sway * 0.35) * dt;
        m.y += m.vy * dt;

        // Smooth fade-in and fade-out envelope
        const fadeIn = Math.min(1, progress / 0.16);
        const fadeOut = Math.min(1, (1 - progress) / 0.24);
        const edgeFade = Math.max(0, 1 - Math.max(0, (m.y - height * 0.68) / (height * 0.32)));

        // Occasional warm lamplight shimmer peak (mostly hushed, briefly glinting)
        const wave = 0.5 + 0.5 * Math.sin(t * m.shimmerFreq + m.shimmerPhase);
        const glint = Math.pow(wave, 3.2);
        const alpha = fadeIn * fadeOut * edgeFade * (0.08 + glint * 0.56);
        if (alpha < 0.015) continue;

        const drawSize = m.radius * (6.2 + glint * 5.2);
        const half = drawSize * 0.5;
        ctx.globalAlpha = Math.min(1, alpha);
        ctx.drawImage(m.warm ? giltSprite : ivorySprite, m.x - half, m.y - half, drawSize, drawSize);
      }

      ctx.globalAlpha = 1;
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  const isGallery = room === 'gallery';

  return (
    <div
      aria-hidden="true"
      data-testid="foyer-atmosphere"
      data-room={room}
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden select-none transition-opacity duration-700 ease-out"
      style={{ opacity: ROOM_OPACITY[room] }}
    >
      {/* Slow drifting lamplit parlor smoke / haze ribbons (zero CSS blur — pure multi-stop gradients) */}
      <div
        className="foyer-mist-a absolute -left-[26%] -top-[2%] h-[56vh] w-[98vw]"
        style={{
          background: isGallery
            ? 'radial-gradient(ellipse 52% 46% at 50% 50%, rgba(214, 186, 138, 0.064) 0%, rgba(190, 162, 118, 0.036) 28%, rgba(154, 132, 102, 0.014) 54%, rgba(13, 11, 9, 0) 76%)'
            : 'radial-gradient(ellipse 52% 46% at 50% 50%, rgba(214, 198, 166, 0.068) 0%, rgba(176, 184, 166, 0.038) 28%, rgba(154, 178, 164, 0.015) 54%, rgba(8, 21, 16, 0) 76%)',
        }}
      />
      <div
        className="foyer-mist-b absolute -right-[28%] top-[20%] h-[62vh] w-[102vw]"
        style={{
          background: isGallery
            ? 'radial-gradient(ellipse 50% 44% at 50% 50%, rgba(208, 170, 110, 0.056) 0%, rgba(182, 148, 98, 0.03) 30%, rgba(142, 118, 86, 0.012) 56%, rgba(13, 11, 9, 0) 78%)'
            : 'radial-gradient(ellipse 50% 44% at 50% 50%, rgba(204, 168, 108, 0.058) 0%, rgba(174, 178, 152, 0.032) 30%, rgba(162, 184, 172, 0.013) 56%, rgba(8, 21, 16, 0) 78%)',
        }}
      />
      <div
        className="foyer-mist-c absolute left-[2%] -bottom-[4%] h-[54vh] w-[98vw]"
        style={{
          background: isGallery
            ? 'radial-gradient(ellipse 54% 44% at 50% 50%, rgba(196, 176, 144, 0.046) 0%, rgba(188, 154, 102, 0.024) 30%, rgba(140, 118, 88, 0.01) 54%, rgba(13, 11, 9, 0) 76%)'
            : 'radial-gradient(ellipse 54% 44% at 50% 50%, rgba(188, 196, 184, 0.048) 0%, rgba(194, 176, 134, 0.024) 30%, rgba(200, 155, 84, 0.01) 54%, rgba(8, 21, 16, 0) 76%)',
        }}
      />

      {/* Occasional shimmering gilt dust motes drifting from the top & corners */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
};
