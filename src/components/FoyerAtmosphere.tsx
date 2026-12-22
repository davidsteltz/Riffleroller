import React, { useEffect, useRef } from 'react';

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
  warmth: number; // 0 = cool ivory, 1 = antique gold glint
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
    warmth: Math.random(),
  };
}

/**
 * Subtle ambient atmosphere for the Parlor Foyer:
 * 1. Slow, whisper-faint lamplit parlor smoke/fog drifting horizontally (GPU-composited CSS).
 * 2. Sparse shimmering gilt-ivory dust motes drifting down occasionally from the top & corners.
 * Automatically honors prefers-reduced-motion and pauses when the tab is hidden.
 */
export const FoyerAtmosphere: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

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

    const moteCount = width < 640 ? 16 : 26;
    const motes: DustMote[] = Array.from({ length: moteCount }, () =>
      spawnMote(width, height, true)
    );

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      rafId = window.requestAnimationFrame(frame);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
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
        const alpha = fadeIn * fadeOut * edgeFade * (0.07 + glint * 0.54);
        if (alpha < 0.015) continue;

        const r = Math.round(234 + m.warmth * 16);
        const g = Math.round(212 + m.warmth * 6);
        const b = Math.round(166 - m.warmth * 26);

        // Soft warm halo on glint peaks
        if (glint > 0.32) {
          const haloRadius = m.radius * (2.6 + glint * 2.2);
          const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, haloRadius);
          grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${(alpha * 0.55).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(m.x, m.y, haloRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Crisp luminous mote core
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius * (0.85 + glint * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-testid="foyer-atmosphere"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden select-none"
    >
      {/* Slow drifting lamplit parlor smoke / haze ribbons */}
      <div
        className="foyer-mist-a absolute -left-[22%] top-[6%] h-[42vh] w-[82vw] rounded-full blur-[54px]"
        style={{
          background:
            'radial-gradient(ellipse 68% 52% at 50% 50%, rgba(214, 198, 166, 0.068) 0%, rgba(154, 178, 164, 0.032) 48%, rgba(8, 21, 16, 0) 76%)',
        }}
      />
      <div
        className="foyer-mist-b absolute -right-[24%] top-[28%] h-[48vh] w-[86vw] rounded-full blur-[64px]"
        style={{
          background:
            'radial-gradient(ellipse 64% 50% at 50% 50%, rgba(204, 168, 108, 0.058) 0%, rgba(162, 184, 172, 0.028) 52%, rgba(8, 21, 16, 0) 78%)',
        }}
      />
      <div
        className="foyer-mist-c absolute left-[8%] bottom-[4%] h-[38vh] w-[84vw] rounded-full blur-[58px]"
        style={{
          background:
            'radial-gradient(ellipse 70% 48% at 50% 50%, rgba(188, 196, 184, 0.048) 0%, rgba(200, 155, 84, 0.022) 46%, rgba(8, 21, 16, 0) 75%)',
        }}
      />

      {/* Occasional shimmering gilt dust motes drifting from the top & corners */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
};
