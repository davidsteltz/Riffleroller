import React, { useEffect, useState } from 'react';
import { BidiName } from './BidiName';

interface SteamTrainCelebrationProps {
  visible: boolean;
  winnerName: string;
  roundNumber: number;
  isMatchComplete?: boolean;
  onDismiss: () => void;
}

const AUTO_DISMISS_STORAGE_KEY = 'riffleroller-mt-celebration-autodismiss-v1';
const AUTO_DISMISS_MS = 7600;

interface BottomSteamPlume {
  leftPct: number;
  sizePx: number;
  driftX: number;
  riseVh: number;
  durSec: number;
  delaySec: number;
  opacity: number;
  frontLayer?: boolean;
}

const BOTTOM_STEAM_PLUMES: readonly BottomSteamPlume[] = [
  { leftPct: 4, sizePx: 148, driftX: -24, riseVh: 54, durSec: 5.4, delaySec: 0.0, opacity: 0.62 },
  { leftPct: 11, sizePx: 184, driftX: 18, riseVh: 64, durSec: 6.2, delaySec: 0.45, opacity: 0.68, frontLayer: true },
  { leftPct: 18, sizePx: 132, driftX: -14, riseVh: 48, durSec: 4.9, delaySec: 1.1, opacity: 0.54 },
  { leftPct: 24, sizePx: 204, driftX: 26, riseVh: 60, durSec: 5.8, delaySec: 0.2, opacity: 0.6 },
  { leftPct: 32, sizePx: 158, driftX: -22, riseVh: 52, durSec: 5.2, delaySec: 1.6, opacity: 0.52 },
  { leftPct: 39, sizePx: 190, driftX: 14, riseVh: 58, durSec: 6.0, delaySec: 0.75, opacity: 0.56 },
  { leftPct: 46, sizePx: 170, driftX: -16, riseVh: 50, durSec: 5.5, delaySec: 1.9, opacity: 0.48 },
  { leftPct: 54, sizePx: 196, driftX: 22, riseVh: 56, durSec: 5.9, delaySec: 0.35, opacity: 0.54 },
  { leftPct: 62, sizePx: 162, driftX: -20, riseVh: 53, durSec: 5.1, delaySec: 1.3, opacity: 0.56 },
  { leftPct: 69, sizePx: 210, driftX: 18, riseVh: 62, durSec: 6.3, delaySec: 0.6, opacity: 0.62 },
  { leftPct: 76, sizePx: 144, driftX: -12, riseVh: 49, durSec: 4.8, delaySec: 2.1, opacity: 0.52 },
  { leftPct: 83, sizePx: 192, driftX: 24, riseVh: 66, durSec: 6.1, delaySec: 0.15, opacity: 0.66, frontLayer: true },
  { leftPct: 90, sizePx: 156, driftX: -18, riseVh: 55, durSec: 5.3, delaySec: 0.95, opacity: 0.6 },
  { leftPct: 96, sizePx: 174, driftX: -28, riseVh: 60, durSec: 5.7, delaySec: 1.5, opacity: 0.62, frontLayer: true },
  // Second staggered wave for continuous rich boil-off
  { leftPct: 8, sizePx: 168, driftX: 16, riseVh: 58, durSec: 5.6, delaySec: 2.6, opacity: 0.58 },
  { leftPct: 28, sizePx: 178, driftX: -18, riseVh: 56, durSec: 5.4, delaySec: 2.9, opacity: 0.5 },
  { leftPct: 72, sizePx: 176, driftX: 20, riseVh: 59, durSec: 5.8, delaySec: 2.75, opacity: 0.54 },
  { leftPct: 88, sizePx: 164, driftX: -14, riseVh: 62, durSec: 5.5, delaySec: 3.1, opacity: 0.62, frontLayer: true },
];

function loadAutoDismissPref(): boolean {
  try {
    return window.localStorage.getItem(AUTO_DISMISS_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

const GEAR_TEETH = Array.from({ length: 12 }).map((_, i) => i * 30);

const BrassGear: React.FC<{
  size: number;
  className?: string;
  reverse?: boolean;
  speedSec?: number;
}> = ({ size, className = '', reverse = false, speedSec = 14 }) => (
  <svg
    viewBox="0 0 100 100"
    width={size}
    height={size}
    aria-hidden="true"
    className={`select-none ${className}`}
    style={{
      animation: `rr-gear-spin ${speedSec}s linear infinite ${reverse ? 'reverse' : 'normal'}`,
    }}
  >
    <g fill="none" stroke="#8C672B" strokeWidth="2">
      {GEAR_TEETH.map((deg) => (
        <rect
          key={deg}
          x="45.5"
          y="4"
          width="9"
          height="11"
          rx="1.5"
          fill="#C89B54"
          fillOpacity="0.24"
          transform={`rotate(${deg} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="35" fill="#F2E7D0" fillOpacity="0.48" />
      <circle cx="50" cy="50" r="27" strokeDasharray="3 3" opacity="0.72" />
      {[0, 60, 120].map((deg) => (
        <line
          key={deg}
          x1="50"
          y1="23"
          x2="50"
          y2="77"
          strokeWidth="2.2"
          transform={`rotate(${deg} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="8" fill="#C89B54" fillOpacity="0.45" />
      <circle cx="50" cy="50" r="3" fill="#2A2016" stroke="none" />
    </g>
  </svg>
);

const SpokedWheel: React.FC<{
  cx: number;
  cy: number;
  r: number;
  fill?: string;
  durationSec?: number;
}> = ({ cx, cy, r, fill = '#C89B54', durationSec = 1.15 }) => (
  <g transform={`translate(${cx}, ${cy})`}>
    <g
      className="rr-wheel-anim"
      style={{
        transformOrigin: '0px 0px',
        animation: `rr-gear-spin ${durationSec}s linear infinite`,
      }}
    >
      <circle cx={0} cy={0} r={r} fill={fill} stroke="#241B12" strokeWidth="1.9" />
      <circle cx={0} cy={0} r={r * 0.78} fill="#EFE3CA" fillOpacity="0.32" stroke="#241B12" strokeWidth="0.9" />
      {[0, 45, 90, 135].map((deg) => (
        <line
          key={deg}
          x1={0}
          y1={-(r * 0.8)}
          x2={0}
          y2={r * 0.8}
          stroke="#241B12"
          strokeWidth={r > 9 ? 1.5 : 1.1}
          transform={`rotate(${deg})`}
        />
      ))}
      {/* Counterweight crescent on driving wheels */}
      {r >= 10 && (
        <path
          d={`M ${-r * 0.48} ${r * 0.48} A ${r * 0.72} ${r * 0.72} 0 0 0 ${r * 0.48} ${r * 0.48} L 0 0 Z`}
          fill="#241B12"
          fillOpacity="0.28"
        />
      )}
      <circle cx={0} cy={0} r={Math.max(2.1, r * 0.28)} fill="#241B12" />
      <circle cx={0} cy={0} r={Math.max(0.9, r * 0.11)} fill="#F4D898" />
    </g>
  </g>
);

export const SteamTrainCelebration: React.FC<SteamTrainCelebrationProps> = ({
  visible,
  winnerName,
  roundNumber,
  isMatchComplete = false,
  onDismiss,
}) => {
  const [autoDismiss, setAutoDismiss] = useState<boolean>(loadAutoDismissPref);
  const [timerSeed, setTimerSeed] = useState(0);

  // Reset countdown seed whenever modal opens or user toggles auto-dismiss on
  useEffect(() => {
    if (visible && autoDismiss) {
      setTimerSeed((s) => s + 1);
    }
  }, [visible, autoDismiss]);

  useEffect(() => {
    if (!visible) return;
    let timer: number | undefined;
    if (autoDismiss) {
      timer = window.setTimeout(onDismiss, AUTO_DISMISS_MS);
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onDismiss();
      } else if (e.key === 'Enter' && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault();
        onDismiss();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [visible, autoDismiss, timerSeed, onDismiss]);

  const handleToggleAutoDismiss = (next: boolean) => {
    setAutoDismiss(next);
    try {
      window.localStorage.setItem(AUTO_DISMISS_STORAGE_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${winnerName} went out`}
      onClick={onDismiss}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/58 p-4 backdrop-blur-[3px] cursor-pointer"
      style={{ animation: 'rr-plate-fade 260ms ease-out both' }}
    >
      <style>{`
        @keyframes rr-plate-fade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes rr-plate-rise {
          from { opacity: 0; transform: translateY(20px) scale(0.955); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes rr-gear-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes rr-train-arrive {
          0% { transform: translateX(-118%); }
          68% { transform: translateX(3%); }
          84% { transform: translateX(-1%); }
          100% { transform: translateX(0%); }
        }
        @keyframes rr-chug-bob {
          0%, 100% { transform: translateY(0px); }
          25% { transform: translateY(-1.4px); }
          50% { transform: translateY(0.2px); }
          75% { transform: translateY(-1.1px); }
        }
        @keyframes rr-rod-orbit {
          0% { transform: translate(0px, -3.6px); }
          25% { transform: translate(3.6px, 0px); }
          50% { transform: translate(0px, 3.6px); }
          75% { transform: translate(-3.6px, 0px); }
          100% { transform: translate(0px, -3.6px); }
        }
        @keyframes rr-piston-slide {
          0%, 100% { transform: translateX(-3.6px); }
          50% { transform: translateX(3.6px); }
        }
        @keyframes rr-track-scroll {
          from { transform: translateX(0px); }
          to { transform: translateX(-40px); }
        }
        @keyframes rr-viaduct-scroll {
          from { transform: translateX(0px); }
          to { transform: translateX(-180px); }
        }
        @keyframes rr-steam-puff {
          0% { opacity: 0; transform: translate(0px, 4px) scale(0.42); }
          20% { opacity: 0.85; transform: translate(-10px, -10px) scale(0.88); }
          62% { opacity: 0.65; transform: translate(-34px, -24px) scale(1.38); }
          100% { opacity: 0; transform: translate(-66px, -38px) scale(1.92); }
        }
        @keyframes rr-whistle-puff {
          0%, 72%, 100% { opacity: 0; transform: translate(0px, 0px) scale(0.4); }
          12% { opacity: 0.85; transform: translate(-3px, -12px) scale(0.95); }
          32% { opacity: 0; transform: translate(-12px, -26px) scale(1.35); }
        }
        @keyframes rr-lamp-glow {
          0%, 100% { opacity: 0.42; }
          50% { opacity: 0.64; }
        }
        @keyframes rr-pennant-wave {
          0%, 100% { transform: skewY(-2deg) scaleX(1); }
          50% { transform: skewY(4deg) scaleX(0.92); }
        }
        @keyframes rr-sparkle {
          0%, 100% { opacity: 0.2; transform: scale(0.7); }
          50% { opacity: 0.95; transform: scale(1.18); }
        }
        @keyframes rr-bottom-steam {
          0% {
            opacity: 0;
            transform: translate3d(0px, 36px, 0) scale(0.55) rotate(-8deg);
          }
          16% {
            opacity: var(--steam-opacity, 0.58);
            transform: translate3d(calc(var(--steam-drift, 16px) * 0.25), -8vh, 0) scale(1.0) rotate(2deg);
          }
          58% {
            opacity: calc(var(--steam-opacity, 0.58) * 0.78);
            transform: translate3d(calc(var(--steam-drift, 16px) * 0.72), calc(var(--steam-rise, 56vh) * -0.58), 0) scale(1.62) rotate(10deg);
          }
          100% {
            opacity: 0;
            transform: translate3d(var(--steam-drift, 16px), calc(var(--steam-rise, 56vh) * -1), 0) scale(2.25) rotate(18deg);
          }
        }
        @keyframes rr-steam-bank-breathe {
          0%, 100% { opacity: 0.72; transform: translateY(4px) scaleX(1.01); }
          50% { opacity: 0.95; transform: translateY(-6px) scaleX(1.04); }
        }
        @keyframes rr-timer-bar {
          from { transform: scaleX(1); }
          to { transform: scaleX(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .rr-train-arrive-anim,
          .rr-chug-anim,
          .rr-wheel-anim,
          .rr-rod-anim,
          .rr-piston-anim,
          .rr-track-anim,
          .rr-viaduct-anim,
          .rr-steam-anim,
          .rr-whistle-anim,
          .rr-lamp-anim,
          .rr-pennant-anim,
          .rr-sparkle-anim,
          .rr-bottom-steam-anim,
          .rr-steam-bank-anim {
            animation: none !important;
          }
        }
      `}</style>

      {/* Atmospheric Steam Bank & Billowing Plumes Rising from Bottom of Screen */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-0 h-[72vh] overflow-hidden"
      >
        {/* Warm ground mist rolling along the very bottom */}
        <div
          className="rr-steam-bank-anim absolute inset-x-0 -bottom-6 h-[210px] sm:h-[245px]"
          style={{
            background:
              'radial-gradient(ellipse 85% 95% at 22% 100%, rgba(246,238,220,0.48), transparent 72%), radial-gradient(ellipse 90% 90% at 52% 105%, rgba(235,222,196,0.42), transparent 70%), radial-gradient(ellipse 85% 95% at 82% 100%, rgba(246,238,220,0.5), transparent 72%), linear-gradient(to top, rgba(244,235,216,0.42) 0%, rgba(244,235,216,0.14) 44%, transparent 100%)',
            animation: 'rr-steam-bank-breathe 4.4s ease-in-out infinite',
          }}
        />

        {/* Back-layer billowing plumes (behind plaque) */}
        {BOTTOM_STEAM_PLUMES.filter((p) => !p.frontLayer).map((plume, idx) => (
          <div
            key={`back-${idx}`}
            className="rr-bottom-steam-anim absolute -bottom-10 -translate-x-1/2"
            style={
              {
                left: `${plume.leftPct}%`,
                width: plume.sizePx,
                height: plume.sizePx,
                '--steam-drift': `${plume.driftX}px`,
                '--steam-rise': `${plume.riseVh}vh`,
                '--steam-opacity': String(plume.opacity),
                animation: `rr-bottom-steam ${plume.durSec}s cubic-bezier(0.22, 0.45, 0.36, 1) ${plume.delaySec}s infinite both`,
              } as React.CSSProperties
            }
          >
            <div
              className="h-full w-full rounded-full blur-[12px]"
              style={{
                background:
                  'radial-gradient(circle at 42% 38%, rgba(252,247,236,0.88) 0%, rgba(236,222,194,0.52) 48%, rgba(196,166,118,0.14) 76%, transparent 100%)',
              }}
            />
          </div>
        ))}
      </div>

      {/* Front-edge atmospheric plumes curving up past the sides */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-[70vh] overflow-hidden"
      >
        {BOTTOM_STEAM_PLUMES.filter((p) => p.frontLayer).map((plume, idx) => (
          <div
            key={`front-${idx}`}
            className="rr-bottom-steam-anim absolute -bottom-12 -translate-x-1/2"
            style={
              {
                left: `${plume.leftPct}%`,
                width: plume.sizePx,
                height: plume.sizePx,
                '--steam-drift': `${plume.driftX}px`,
                '--steam-rise': `${plume.riseVh}vh`,
                '--steam-opacity': String(plume.opacity * 0.72),
                animation: `rr-bottom-steam ${plume.durSec}s cubic-bezier(0.22, 0.45, 0.36, 1) ${plume.delaySec}s infinite both`,
              } as React.CSSProperties
            }
          >
            <div
              className="h-full w-full rounded-full blur-[14px]"
              style={{
                background:
                  'radial-gradient(circle at 50% 45%, rgba(254,250,240,0.82) 0%, rgba(240,227,202,0.44) 52%, transparent 82%)',
              }}
            />
          </div>
        ))}
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative z-10 w-full max-w-xl cursor-default overflow-hidden rounded-2xl border-2 border-[#A8803B] bg-[#F6EFE0] px-6 py-7 text-[#231B13] shadow-[0_32px_90px_rgba(0,0,0,0.75),inset_0_0_0_4px_rgba(246,239,224,1),inset_0_0_0_5px_rgba(168,128,59,0.52)]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 16%, rgba(200,155,84,0.16), transparent 52%), radial-gradient(circle at 84% 82%, rgba(120,86,38,0.12), transparent 54%)',
          animation: 'rr-plate-rise 340ms cubic-bezier(0.22, 1, 0.36, 1) both',
        }}
      >
        {/* Da Vinci compass rose & drafting frame lines */}
        <svg
          viewBox="0 0 460 260"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-28"
        >
          <circle cx="230" cy="130" r="165" fill="none" stroke="#8C672B" strokeWidth="0.6" strokeDasharray="3 4" />
          <circle cx="230" cy="130" r="118" fill="none" stroke="#8C672B" strokeWidth="0.5" />
          <line x1="20" y1="22" x2="440" y2="22" stroke="#8C672B" strokeWidth="0.55" strokeDasharray="2 3" />
          <line x1="20" y1="238" x2="440" y2="238" stroke="#8C672B" strokeWidth="0.55" strokeDasharray="2 3" />
          {/* Corner registration ticks */}
          <path d="M 16 32 L 16 16 L 32 16 M 428 16 L 444 16 L 444 32 M 16 228 L 16 244 L 32 244 M 428 244 L 444 244 L 444 228" fill="none" stroke="#8C672B" strokeWidth="1.2" />
        </svg>

        {/* Meshed brass escapement gears */}
        <div className="pointer-events-none absolute -right-5 -top-5 opacity-45">
          <BrassGear size={92} speedSec={15} />
        </div>
        <div className="pointer-events-none absolute right-[58px] -top-3 opacity-30">
          <BrassGear size={44} reverse speedSec={7.5} />
        </div>
        <div className="pointer-events-none absolute -left-6 -bottom-6 opacity-38">
          <BrassGear size={98} reverse speedSec={16} />
        </div>

        {/* Heading plaque */}
        <div className="relative z-10 text-center">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.24em] text-[#7A5721]">
            {isMatchComplete ? 'Grand Finale · Terminus Reached' : `Round ${roundNumber} · Station Reached`}
          </p>
          <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1E160F]">
            <BidiName name={winnerName} /> Went Out!
          </h2>
          <p className="mt-1 font-display italic text-sm text-[#5D482E]">
            Last bone laid upon the line — all aboard for the tally
          </p>
        </div>

        {/* Etched Scenic Viaduct & Articulated Steam Locomotive Plate */}
        <div className="relative z-10 mt-5 h-[142px] overflow-hidden rounded-xl border border-[#A8803B]/55 bg-[#EFE4CC]/82 shadow-[inset_0_2px_10px_rgba(62,42,18,0.12)]">
          {/* Sky/parchment drafting grid + twinkling brass sparks */}
          <svg
            viewBox="0 0 520 142"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full"
          >
            {/* Subtle sepia sky vignette */}
            <defs>
              <linearGradient id="rr-plate-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E6D7B7" stopOpacity="0.6" />
                <stop offset="68%" stopColor="#F5ECD9" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#DCC9A4" stopOpacity="0.5" />
              </linearGradient>
              <linearGradient id="rr-lamp-beam" x1="0" y1="0.5" x2="1" y2="0.5">
                <stop offset="0%" stopColor="#F4C95D" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#F4C95D" stopOpacity="0" />
              </linearGradient>
            </defs>
            <rect width="520" height="142" fill="url(#rr-plate-sky)" />

            {/* Subtle compass drafting lines in sky */}
            <circle cx="260" cy="112" r="140" fill="none" stroke="#8C672B" strokeWidth="0.5" opacity="0.28" strokeDasharray="3 5" />
            <line x1="0" y1="24" x2="520" y2="24" stroke="#8C672B" strokeWidth="0.4" opacity="0.22" />

            {/* Celebratory etched stars */}
            {[
              { x: 64, y: 26, s: 5, d: 0 },
              { x: 162, y: 18, s: 4, d: 0.6 },
              { x: 432, y: 24, s: 5.5, d: 0.3 },
              { x: 478, y: 42, s: 3.5, d: 1.1 },
            ].map((st, idx) => (
              <path
                key={idx}
                d={`M ${st.x} ${st.y - st.s} L ${st.x + st.s * 0.28} ${st.y - st.s * 0.28} L ${st.x + st.s} ${st.y} L ${st.x + st.s * 0.28} ${st.y + st.s * 0.28} L ${st.x} ${st.y + st.s} L ${st.x - st.s * 0.28} ${st.y + st.s * 0.28} L ${st.x - st.s} ${st.y} L ${st.x - st.s * 0.28} ${st.y - st.s * 0.28} Z`}
                fill="#C89B54"
                className="rr-sparkle-anim"
                style={{
                  transformOrigin: `${st.x}px ${st.y}px`,
                  animation: `rr-sparkle 2.4s ease-in-out ${st.d}s infinite`,
                }}
              />
            ))}
          </svg>

          {/* Scrolling distant Tuscan hills & Roman viaduct silhouette */}
          <div className="pointer-events-none absolute inset-x-0 bottom-[26px] h-[56px] overflow-hidden opacity-34">
            <svg
              viewBox="0 0 720 56"
              aria-hidden="true"
              className="rr-viaduct-anim h-full w-[720px]"
              style={{ animation: 'rr-viaduct-scroll 10s linear infinite' }}
            >
              {[0, 180, 360, 540].map((offset) => (
                <g key={offset} transform={`translate(${offset}, 0)`}>
                  <path
                    d="M0 44 Q45 14 95 34 Q145 12 180 44 L180 56 L0 56 Z"
                    fill="#B99F76"
                    opacity="0.45"
                  />
                  {/* Arched stone viaduct */}
                  <rect x="0" y="34" width="180" height="4" fill="#7A5A2F" />
                  {[10, 55, 100, 145].map((ax) => (
                    <path
                      key={ax}
                      d={`M ${ax} 56 L ${ax} 38 L ${ax + 34} 38 L ${ax + 34} 56 L ${ax + 27} 56 L ${ax + 27} 48 A 10 10 0 0 0 ${ax + 7} 48 L ${ax + 7} 56 Z`}
                      fill="#7A5A2F"
                    />
                  ))}
                </g>
              ))}
            </svg>
          </div>

          {/* Scrolling railway sleepers & iron rails */}
          <svg
            viewBox="0 0 520 34"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-[34px] w-full"
          >
            <rect x="0" y="14" width="520" height="20" fill="#DFD0B2" />
            <line x1="0" y1="11" x2="520" y2="11" stroke="#2A2016" strokeWidth="2.4" />
            <line x1="0" y1="15.5" x2="520" y2="15.5" stroke="#8C672B" strokeWidth="1.2" />
          </svg>
          <div className="pointer-events-none absolute inset-x-0 bottom-[6px] h-[14px] overflow-hidden">
            <svg
              viewBox="0 0 600 14"
              aria-hidden="true"
              className="rr-track-anim h-full w-[600px]"
              style={{ animation: 'rr-track-scroll 0.68s linear infinite' }}
            >
              {Array.from({ length: 30 }).map((_, i) => (
                <g key={i}>
                  <rect
                    x={i * 20 + 2}
                    y={2}
                    width="11"
                    height="6"
                    rx="1"
                    fill="#4E3921"
                    opacity="0.78"
                  />
                  <line
                    x1={i * 20 + 15}
                    y1={10}
                    x2={i * 20 + 19}
                    y2={10}
                    stroke="#7A5A2F"
                    strokeWidth="1"
                    opacity="0.45"
                  />
                </g>
              ))}
            </svg>
          </div>

          {/* Train Wrapper: rolls in unhurriedly from standstill, then cruises */}
          <div
            className="rr-train-arrive-anim absolute bottom-[22px] left-1/2 -ml-[156px] w-[312px]"
            style={{ animation: 'rr-train-arrive 3.1s cubic-bezier(0.22, 1, 0.36, 1) both' }}
          >
            <div
              className="rr-chug-anim relative"
              style={{ animation: 'rr-chug-bob 0.58s ease-in-out infinite' }}
            >
              {/* Warm golden headlamp light cone */}
              <svg
                viewBox="0 0 110 50"
                aria-hidden="true"
                className="rr-lamp-anim pointer-events-none absolute bottom-[18px] left-[262px] h-[48px] w-[110px]"
                style={{ animation: 'rr-lamp-glow 2.2s ease-in-out infinite' }}
              >
                <polygon points="0,18 110,0 110,44 0,27" fill="url(#rr-lamp-beam)" />
              </svg>

              {/* Curling hand-etched smoke plume from flared stack */}
              <svg
                viewBox="0 0 140 68"
                aria-hidden="true"
                className="pointer-events-none absolute -top-[48px] left-[131px] h-[64px] w-[132px] overflow-visible"
              >
                {[0, 0.42, 0.84, 1.26, 1.68, 2.1].map((delay, i) => (
                  <g
                    key={i}
                    className="rr-steam-anim"
                    style={{
                      transformOrigin: '108px 54px',
                      animation: `rr-steam-puff 2.2s ease-out ${delay}s infinite both`,
                    }}
                  >
                    <circle
                      cx="108"
                      cy="54"
                      r={7.5 + (i % 3) * 2.2}
                      fill="#FBF7EE"
                      stroke="#6E5535"
                      strokeWidth="1.2"
                    />
                    <circle
                      cx="100"
                      cy="49"
                      r={5.5 + (i % 2) * 1.5}
                      fill="#FBF7EE"
                      stroke="#6E5535"
                      strokeWidth="0.95"
                    />
                    <path
                      d="M 99 52 Q 104 47 110 50"
                      fill="none"
                      stroke="#9D8156"
                      strokeWidth="0.8"
                      opacity="0.6"
                    />
                  </g>
                ))}
              </svg>

              {/* Rhythmic whistle steam jet */}
              <svg
                viewBox="0 0 40 40"
                aria-hidden="true"
                className="pointer-events-none absolute -top-[20px] left-[192px] h-[34px] w-[34px] overflow-visible"
              >
                <g
                  className="rr-whistle-anim"
                  style={{
                    transformOrigin: '20px 30px',
                    animation: 'rr-whistle-puff 2.8s ease-out 0.3s infinite both',
                  }}
                >
                  <circle cx="20" cy="24" r="4.2" fill="#FFFDF8" stroke="#8C672B" strokeWidth="0.9" />
                  <circle cx="15" cy="18" r="3" fill="#FFFDF8" stroke="#8C672B" strokeWidth="0.8" />
                </g>
              </svg>

              {/* Articulated Domino Flatcar + Da Vinci Steam Locomotive */}
              <svg viewBox="0 0 312 80" aria-hidden="true" className="h-[80px] w-[312px] overflow-visible">
                {/* Celebratory Domino Flatcar / Caboose (left) */}
                <g transform="translate(8, 24)">
                  {/* Brass chassis & coupler */}
                  <rect x="0" y="34" width="76" height="6" rx="1.5" fill="#4B3420" stroke="#1E160F" strokeWidth="1.4" />
                  <line x1="76" y1="36" x2="92" y2="36" stroke="#241B12" strokeWidth="3.2" />
                  <rect x="82" y="33" width="5" height="6" rx="1" fill="#C89B54" stroke="#241B12" strokeWidth="1" />
                  {/* Carved Double-Six bone resting on flatcar */}
                  <rect x="6" y="3" width="64" height="31" rx="4" fill="#FBF5E8" stroke="#241B12" strokeWidth="2" />
                  <rect x="8.5" y="5.5" width="59" height="26" rx="2.5" fill="none" stroke="#C89B54" strokeWidth="0.9" opacity="0.7" />
                  <line x1="38" y1="7" x2="38" y2="30" stroke="#8C672B" strokeWidth="1.5" />
                  <circle cx="38" cy="18.5" r="2" fill="#C89B54" stroke="#241B12" strokeWidth="0.8" />
                  {[16, 26, 50, 60].map((px) =>
                    [11.5, 18.5, 25.5].map((py) => (
                      <circle key={`${px}-${py}`} cx={px} cy={py} r="2.1" fill="#241B12" />
                    ))
                  )}
                  <SpokedWheel cx={20} cy={47} r={8.2} durationSec={0.85} />
                  <SpokedWheel cx={56} cy={47} r={8.2} durationSec={0.85} />
                </g>

                {/* Da Vinci Brass & Iron Steam Locomotive */}
                <g transform="translate(94, 4)">
                  {/* Crimson-and-gold victory pennant streaming from cab */}
                  <g transform="translate(10, 12)">
                    <line x1="0" y1="-12" x2="0" y2="2" stroke="#241B12" strokeWidth="1.8" />
                    <path
                      d="M 0 -12 L -26 -7 L -18 -5 L -28 -1 L 0 -1 Z"
                      fill="#8E3227"
                      stroke="#241B12"
                      strokeWidth="1.1"
                      className="rr-pennant-anim"
                      style={{
                        transformOrigin: '0px -6px',
                        animation: 'rr-pennant-wave 0.9s ease-in-out infinite',
                      }}
                    />
                  </g>

                  {/* Running board */}
                  <rect x="6" y="54" width="166" height="4.5" rx="1" fill="#4A331E" stroke="#1A140F" strokeWidth="1.4" />

                  {/* Engineer Cab with arched brass windows */}
                  <rect x="6" y="18" width="52" height="36" rx="2" fill="#7D3526" stroke="#241B12" strokeWidth="2" />
                  <rect x="2" y="13" width="60" height="6" rx="2" fill="#C89B54" stroke="#241B12" strokeWidth="1.8" />
                  <path d="M 15 27 Q 23 22 31 27 L 31 40 L 15 40 Z" fill="#F8F0DD" stroke="#241B12" strokeWidth="1.5" />
                  <path d="M 36 27 Q 43 22 50 27 L 50 40 L 36 40 Z" fill="#F8F0DD" stroke="#241B12" strokeWidth="1.5" />
                  {/* Warm interior cab lamp glow */}
                  <circle cx="23" cy="36" r="2.2" fill="#F4C95D" opacity="0.85" />

                  {/* Boiler barrel with etched highlight */}
                  <rect x="58" y="25" width="96" height="29" rx="3" fill="#2A241E" stroke="#18120D" strokeWidth="2" />
                  <line x1="60" y1="30" x2="152" y2="30" stroke="#FAF2DE" strokeWidth="1" opacity="0.22" />
                  {/* Brass boiler bands */}
                  {[76, 102, 128].map((bx) => (
                    <rect key={bx} x={bx} y="24" width="4.8" height="31" fill="#D4AB60" stroke="#241B12" strokeWidth="0.9" />
                  ))}
                  {/* Number plate / compass medallion on boiler side */}
                  <circle cx="91" cy="40" r="6" fill="#C89B54" stroke="#18120D" strokeWidth="1.1" />
                  <text
                    x="91"
                    y="42.5"
                    textAnchor="middle"
                    fill="#1E160F"
                    fontSize="7"
                    fontWeight="700"
                    fontFamily="monospace"
                  >
                    {roundNumber}
                  </text>

                  {/* Steam dome & brass whistle bell */}
                  <path d="M 80 25 Q 89 8 98 25 Z" fill="#C89B54" stroke="#241B12" strokeWidth="1.8" />
                  <path d="M 110 25 Q 114 14 118 25 Z" fill="#E8C680" stroke="#241B12" strokeWidth="1.4" />
                  <circle cx="114" cy="14" r="1.8" fill="#8C672B" />

                  {/* Flared woodcut smokestack */}
                  <path d="M 132 25 L 127 5 L 151 5 L 146 25 Z" fill="#2A241E" stroke="#18120D" strokeWidth="1.8" />
                  <rect x="124" y="2" width="30" height="4.5" rx="1.2" fill="#C89B54" stroke="#241B12" strokeWidth="1.4" />

                  {/* Front brass headlamp & smokebox door */}
                  <rect x="154" y="28" width="6" height="22" rx="1" fill="#3D342B" stroke="#18120D" strokeWidth="1.4" />
                  <rect x="160" y="28" width="9" height="10" rx="1.5" fill="#FCE294" stroke="#241B12" strokeWidth="1.4" />

                  {/* Steam cylinder box (reciprocating piston housing) */}
                  <rect x="124" y="54" width="22" height="13" rx="2" fill="#7D3526" stroke="#241B12" strokeWidth="1.6" />
                  <rect x="127" y="57" width="16" height="3" fill="#D4AB60" opacity="0.65" />

                  {/* Brass cowcatcher with vertical slats */}
                  <path d="M 154 58 L 180 71 L 154 71 Z" fill="#8C672B" stroke="#241B12" strokeWidth="1.7" strokeLinejoin="round" />
                  <line x1="162" y1="62" x2="162" y2="71" stroke="#241B12" strokeWidth="1.1" />
                  <line x1="170" y1="66" x2="170" y2="71" stroke="#241B12" strokeWidth="1.1" />

                  {/* Articulated spoked driving wheels + pilot wheel */}
                  <SpokedWheel cx={34} cy={63} r={12} durationSec={1.08} />
                  <SpokedWheel cx={74} cy={63} r={12} durationSec={1.08} />
                  <SpokedWheel cx={108} cy={63} r={12} durationSec={1.08} />
                  <SpokedWheel cx={152} cy={67} r={7.5} durationSec={0.68} />

                  {/* Reciprocating brass coupling rod orbiting in phase with the wheels */}
                  <g
                    className="rr-rod-anim"
                    style={{ animation: 'rr-rod-orbit 1.08s linear infinite' }}
                  >
                    <line x1="34" y1="63" x2="108" y2="63" stroke="#F6EFE0" strokeWidth="4.4" strokeLinecap="round" />
                    <line x1="34" y1="63" x2="108" y2="63" stroke="#241B12" strokeWidth="2.1" strokeLinecap="round" />
                    <line x1="34" y1="63" x2="108" y2="63" stroke="#D4AB60" strokeWidth="0.9" strokeLinecap="round" />
                    {[34, 74, 108].map((px) => (
                      <circle key={px} cx={px} cy="63" r="2.2" fill="#241B12" stroke="#F4D898" strokeWidth="0.8" />
                    ))}
                  </g>

                  {/* Piston push-rod sliding out of the cylinder */}
                  <line
                    x1="108"
                    y1="61"
                    x2="132"
                    y2="61"
                    stroke="#E8C680"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    className="rr-piston-anim"
                    style={{ animation: 'rr-piston-slide 1.08s ease-in-out infinite' }}
                  />
                </g>
              </svg>
            </div>
          </div>
        </div>

        {/* Footer controls: Auto-dismiss preference + Continue button */}
        <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex cursor-pointer select-none items-center gap-2 text-xs text-[#574229] hover:text-[#231B13]">
            <input
              type="checkbox"
              checked={autoDismiss}
              onChange={(e) => handleToggleAutoDismiss(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-[#8C672B] accent-[#8C672B] cursor-pointer"
            />
            <span>Automatically dismiss next time</span>
          </label>

          <button
            type="button"
            onClick={onDismiss}
            className="inline-flex min-h-[38px] items-center justify-center rounded-md border border-[#8C672B] bg-[#241B12] px-5 py-1.5 text-xs font-medium tracking-[0.08em] uppercase text-[#F6E3B4] shadow-[0_6px_16px_rgba(36,27,18,0.28)] transition hover:bg-[#3A2B1D] hover:text-[#FFF5DA] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A8803B]"
          >
            {isMatchComplete ? 'View Final Ledger' : 'Continue'}
          </button>
        </div>

        {/* Brass countdown hairline (only visible when auto-dismiss is enabled) */}
        {autoDismiss && (
          <div
            key={timerSeed}
            aria-hidden="true"
            className="absolute bottom-0 left-0 right-0 h-[3px] origin-left bg-[#A8803B]"
            style={{ animation: `rr-timer-bar ${AUTO_DISMISS_MS}ms linear both` }}
          />
        )}
      </div>
    </div>
  );
};
