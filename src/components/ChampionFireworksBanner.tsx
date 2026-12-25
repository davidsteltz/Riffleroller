import React, { useEffect, useRef } from 'react';
import { Crown, RotateCcw, Sparkles, Trophy, X } from 'lucide-react';
import { soundEngine } from '../engine/soundEngine';
import { BidiName } from './BidiName';

export interface ChampionStandingRow {
  label: string;
  scoreText: string;
  detail?: string;
  isChampion?: boolean;
  isYou?: boolean;
}

interface ChampionFireworksBannerProps {
  visible: boolean;
  gameTitle: string;
  eyebrow?: string;
  headline: string;
  subtitle?: string;
  isPlayerVictory?: boolean;
  standings: ChampionStandingRow[];
  canStartNewMatch?: boolean;
  newMatchLabel?: string;
  onNewMatch?: () => void;
  onDismiss: () => void;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  palette: readonly [string, string];
  style: 'peony' | 'willow' | 'doubleRing';
  trail: Array<{ x: number; y: number }>;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  drag: number;
  gravity: number;
  twinkle: boolean;
  trail: Array<{ x: number; y: number }>;
}

const PYRO_PALETTES: ReadonlyArray<readonly [string, string]> = [
  ['#FFE8A3', '#C89B54'], // Gilded Brass & Gold Leaf
  ['#FFF4D6', '#E5A94C'], // Champagne & Amber
  ['#FFD1C4', '#D96B5A'], // Venetian Crimson & Ember
  ['#CCF5DE', '#63B88C'], // Copper Verdigris & Emerald
  ['#F9E8C8', '#B884FF'], // Royal Parchment & Violet Spark
];

export const ChampionFireworksBanner: React.FC<ChampionFireworksBannerProps> = ({
  visible,
  gameTitle,
  eyebrow,
  headline,
  subtitle,
  isPlayerVictory = true,
  standings,
  canStartNewMatch = true,
  newMatchLabel = 'Play New Match',
  onNewMatch,
  onDismiss,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onDismiss();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, onDismiss]);

  // 60fps Aerial Pyrotechnics Canvas
  useEffect(() => {
    if (!visible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    if (reducedMotion) {
      // Static golden constellation stars for reduced-motion preference
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < 48; i += 1) {
        const sx = ((i * 197.3) % 100) * (width / 100);
        const sy = ((i * 83.7) % 85) * (height / 100);
        const r = 1.4 + (i % 3) * 0.9;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(246, 217, 139, 0.72)' : 'rgba(250, 244, 228, 0.48)';
        ctx.fill();
      }
      return () => window.removeEventListener('resize', resize);
    }

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];

    const spawnRocket = (preferredSide?: 'left' | 'right' | 'center') => {
      const palette = PYRO_PALETTES[Math.floor(Math.random() * PYRO_PALETTES.length)];
      const styles: Array<Rocket['style']> = ['peony', 'willow', 'doubleRing'];
      const style = styles[Math.floor(Math.random() * styles.length)];

      let startX = width * (0.14 + Math.random() * 0.72);
      if (preferredSide === 'left') startX = width * (0.08 + Math.random() * 0.24);
      else if (preferredSide === 'right') startX = width * (0.68 + Math.random() * 0.24);
      else if (preferredSide === 'center') startX = width * (0.35 + Math.random() * 0.3);

      const targetY = height * (0.12 + Math.random() * 0.34);
      const rise = height - targetY;
      const travelFrames = 26 + Math.random() * 14;
      const gravity = 0.22;
      const vy = -(rise / travelFrames + 0.5 * gravity * travelFrames);
      const vx = (Math.random() - 0.5) * 2.4;

      rockets.push({
        x: startX,
        y: height + 10,
        vx,
        vy,
        targetY,
        palette,
        style,
        trail: [],
      });
    };

    const burstRocket = (r: Rocket) => {
      const [primary, secondary] = r.palette;
      if (r.style === 'doubleRing') {
        const outerCount = 34;
        for (let i = 0; i < outerCount; i += 1) {
          const ang = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.08;
          const spd = 4.6 + Math.random() * 0.8;
          sparks.push({
            x: r.x,
            y: r.y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 0,
            maxLife: 58 + Math.random() * 20,
            color: primary,
            size: 2.3,
            drag: 0.962,
            gravity: 0.055,
            twinkle: true,
            trail: [],
          });
        }
        const innerCount = 20;
        for (let i = 0; i < innerCount; i += 1) {
          const ang = (Math.PI * 2 * i) / innerCount;
          const spd = 2.4 + Math.random() * 0.5;
          sparks.push({
            x: r.x,
            y: r.y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 0,
            maxLife: 48 + Math.random() * 16,
            color: secondary,
            size: 2.0,
            drag: 0.955,
            gravity: 0.05,
            twinkle: false,
            trail: [],
          });
        }
      } else if (r.style === 'willow') {
        const count = 38;
        for (let i = 0; i < count; i += 1) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 1.6 + Math.random() * 3.9;
          sparks.push({
            x: r.x,
            y: r.y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 0.6,
            life: 0,
            maxLife: 76 + Math.random() * 26,
            color: i % 3 === 0 ? secondary : '#FFE29A',
            size: 2.1,
            drag: 0.968,
            gravity: 0.075,
            twinkle: true,
            trail: [],
          });
        }
      } else {
        const count = 42;
        for (let i = 0; i < count; i += 1) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 2.0 + Math.random() * 4.5;
          sparks.push({
            x: r.x,
            y: r.y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 0,
            maxLife: 54 + Math.random() * 24,
            color: i % 2 === 0 ? primary : secondary,
            size: 1.8 + Math.random() * 1.1,
            drag: 0.958,
            gravity: 0.058,
            twinkle: i % 3 === 0,
            trail: [],
          });
        }
      }
    };

    // Launch an immediate celebratory salvo across the sky
    spawnRocket('left');
    spawnRocket('right');
    window.setTimeout(() => visible && spawnRocket('center'), 260);

    let rafId = 0;
    let lastSpawn = performance.now();

    const tick = (now: number) => {
      // Soft trail fade over transparent canvas
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      if (now - lastSpawn > 680 + Math.random() * 520 && rockets.length < 5) {
        lastSpawn = now;
        const sidePool: Array<'left' | 'right' | 'center'> = ['left', 'right', 'center'];
        spawnRocket(sidePool[Math.floor(Math.random() * sidePool.length)]);
      }

      // Update rockets
      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.22;

        // Draw comet ascent tail
        for (let t = 0; t < r.trail.length; t += 1) {
          const pt = r.trail[t];
          const alpha = ((t + 1) / r.trail.length) * 0.72;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 232, 163, ${alpha})`;
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFF6DE';
        ctx.fill();

        if (r.vy >= 0 || r.y <= r.targetY) {
          burstRocket(r);
          rockets.splice(i, 1);
        }
      }

      // Update burst sparks
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 6) s.trail.shift();

        s.vx *= s.drag;
        s.vy *= s.drag;
        s.vy += s.gravity;
        s.x += s.vx;
        s.y += s.vy;
        s.life += 1;

        const progress = s.life / s.maxLife;
        if (progress >= 1) {
          sparks.splice(i, 1);
          continue;
        }

        const baseAlpha = Math.max(0, 1 - Math.pow(progress, 1.45));
        const flicker = s.twinkle && progress > 0.45 ? (Math.sin(s.life * 0.9) > 0 ? 1 : 0.32) : 1;
        const alpha = baseAlpha * flicker;

        if (s.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(s.trail[0].x, s.trail[0].y);
          for (let t = 1; t < s.trail.length; t += 1) {
            ctx.lineTo(s.trail[t].x, s.trail[t].y);
          }
          ctx.lineTo(s.x, s.y);
          ctx.strokeStyle = s.color;
          ctx.globalAlpha = alpha * 0.65;
          ctx.lineWidth = s.size * 0.72;
          ctx.stroke();
        }

        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (1 - progress * 0.35), 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${gameTitle} — ${headline}`}
      onClick={onDismiss}
      className="fixed inset-0 z-[75] flex items-center justify-center bg-[#060504]/76 p-4 backdrop-blur-[4px] cursor-pointer overflow-y-auto"
      style={{ animation: 'rr-champ-fade 280ms ease-out both' }}
    >
      <style>{`
        @keyframes rr-champ-fade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes rr-champ-rise {
          0% { opacity: 0; transform: translateY(26px) scale(0.92); }
          70% { opacity: 1; transform: translateY(-3px) scale(1.012); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes rr-sunburst-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes rr-crest-pulse {
          0%, 100% { transform: scale(1); box-shadow: 0 0 28px rgba(244, 216, 152, 0.38); }
          50% { transform: scale(1.045); box-shadow: 0 0 44px rgba(244, 216, 152, 0.62); }
        }
        @keyframes rr-ribbon-unfurl {
          from { opacity: 0; transform: scaleX(0.75); }
          to { opacity: 1; transform: scaleX(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          .rr-champ-sunburst,
          .rr-champ-crest {
            animation: none !important;
          }
        }
      `}</style>

      {/* Aerial Pyrotechnics Canvas Layer */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
      />

      {/* Grand Imperial Winner Banner Plaque */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 my-auto w-full max-w-xl cursor-default overflow-hidden rounded-2xl border-2 border-[#D4AB60] bg-[#120E0A]/94 px-5 py-6 sm:px-8 sm:py-7 text-center text-[#FAF7F0] shadow-[0_32px_96px_rgba(0,0,0,0.88),0_0_60px_rgba(200,155,84,0.22),inset_0_0_0_4px_rgba(18,14,10,0.95),inset_0_0_0_5px_rgba(212,171,96,0.45)]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 12%, rgba(212,171,96,0.22), transparent 56%), radial-gradient(circle at 18% 85%, rgba(168,68,52,0.14), transparent 50%), radial-gradient(circle at 82% 85%, rgba(74,148,112,0.12), transparent 50%)',
          animation: 'rr-champ-rise 440ms cubic-bezier(0.22, 1, 0.36, 1) both',
        }}
      >
        {/* Subtle Corner Ornamental Brackets */}
        <svg
          viewBox="0 0 460 320"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        >
          <path
            d="M 16 40 L 16 16 L 40 16 M 420 16 L 444 16 L 444 40 M 16 280 L 16 304 L 40 304 M 420 304 L 444 304 L 444 280"
            fill="none"
            stroke="#D4AB60"
            strokeWidth="1.5"
          />
          <circle cx="230" cy="72" r="115" fill="none" stroke="#C89B54" strokeWidth="0.6" strokeDasharray="3 5" />
        </svg>

        {/* Close Button */}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close champion banner"
          className="absolute right-3.5 top-3.5 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#FAF7F0]/15 bg-black/45 text-[#C9C0B0] transition hover:border-[#D4AB60]/60 hover:text-[#FAF7F0] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Rotating Da Vinci Sunburst + Laurel Trophy Medallion */}
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
          <svg
            viewBox="0 0 120 120"
            aria-hidden="true"
            className="rr-champ-sunburst pointer-events-none absolute inset-0 h-full w-full opacity-55"
            style={{ animation: 'rr-sunburst-spin 24s linear infinite' }}
          >
            {Array.from({ length: 16 }).map((_, idx) => (
              <polygon
                key={idx}
                points="60,2 63,30 57,30"
                fill="url(#rr-champ-ray)"
                transform={`rotate(${idx * 22.5} 60 60)`}
              />
            ))}
            <defs>
              <linearGradient id="rr-champ-ray" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F6D98B" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#F6D98B" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>

          <div
            className="rr-champ-crest relative z-10 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#F4D898] bg-gradient-to-b from-[#4B3519] via-[#2B1E10] to-[#17110A] text-[#F6D98B]"
            style={{ animation: 'rr-crest-pulse 2.6s ease-in-out infinite' }}
          >
            {isPlayerVictory ? (
              <Crown className="h-8 w-8 drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]" aria-hidden="true" />
            ) : (
              <Trophy className="h-7 w-7 drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]" aria-hidden="true" />
            )}
          </div>
        </div>

        {/* Imperial Ribbon Banner */}
        <div
          className="relative z-10 mx-auto mt-1 inline-flex items-center gap-2 rounded-sm border border-[#F4D898]/75 bg-gradient-to-r from-[#7B3527] via-[#9C4430] to-[#7B3527] px-5 py-1 shadow-[0_6px_18px_rgba(0,0,0,0.5)]"
          style={{ animation: 'rr-ribbon-unfurl 420ms ease-out 120ms both' }}
        >
          <Sparkles className="h-3.5 w-3.5 text-[#F9E3A6]" aria-hidden="true" />
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#FFF1C9]">
            {eyebrow ?? `${gameTitle} · Grand Finale`}
          </span>
          <Sparkles className="h-3.5 w-3.5 text-[#F9E3A6]" aria-hidden="true" />
        </div>

        {/* Champion Headline */}
        <h2
          dir="auto"
          className="parlor-display-name relative z-10 mt-3.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#FAF7F0] drop-shadow-[0_3px_12px_rgba(0,0,0,0.6)]"
        >
          {headline}
        </h2>
        {subtitle && (
          <p className="relative z-10 mx-auto mt-1.5 max-w-md font-display italic text-sm sm:text-base text-[#E4D5B5]">
            {subtitle}
          </p>
        )}

        {/* Final Standings Ledger */}
        {standings.length > 0 && (
          <div
            className={`relative z-10 mt-5 grid gap-2 ${
              standings.length === 2
                ? 'grid-cols-2'
                : standings.length === 3
                  ? 'grid-cols-1 sm:grid-cols-3'
                  : 'grid-cols-2 sm:grid-cols-4'
            }`}
          >
            {standings.map((row, idx) => (
              <div
                key={`${row.label}-${idx}`}
                className={`rounded-lg border px-3 py-2.5 text-center transition-all ${
                  row.isChampion
                    ? 'border-[#F4D898]/80 bg-[#C89B54]/18 shadow-[0_0_22px_rgba(244,216,152,0.18)]'
                    : 'border-[#FAF7F0]/12 bg-black/42'
                }`}
              >
                <div className="flex items-center justify-center gap-1">
                  {row.isChampion && (
                    <Crown className="h-3.5 w-3.5 shrink-0 text-[#F4D898]" aria-hidden="true" />
                  )}
                  <BidiName
                    name={row.label}
                    className={`truncate text-xs font-semibold ${
                      row.isChampion ? 'text-[#F9E5B2]' : 'text-[#EAE3D5]'
                    }`}
                  />
                </div>
                <p className="mt-1 font-display text-xl font-semibold text-[#FAF7F0] tabular-nums">
                  {row.scoreText}
                </p>
                {row.detail && (
                  <p className="mt-0.5 text-[10.5px] text-[#B9C8C0]">{row.detail}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-3">
          {onNewMatch && canStartNewMatch && (
            <button
              type="button"
              onClick={() => {
                onNewMatch();
                onDismiss();
              }}
              className="rr-btn-primary inline-flex min-h-[42px] items-center gap-2 px-5 text-xs font-semibold uppercase tracking-[0.08em] shadow-[0_10px_24px_rgba(200,155,84,0.28)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{newMatchLabel}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => soundEngine.playChampionFireworks()}
            className="rr-btn-secondary inline-flex min-h-[42px] items-center gap-1.5 px-4 text-xs cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#F4D898]" aria-hidden="true" />
            <span>Encore Salvo</span>
          </button>
          <button
            type="button"
            onClick={onDismiss}
            className="rr-btn-ghost inline-flex min-h-[42px] items-center px-4 text-xs text-[#DED6C6] hover:text-[#FAF7F0] cursor-pointer"
          >
            Inspect Final Table
          </button>
        </div>
      </div>
    </div>
  );
};
