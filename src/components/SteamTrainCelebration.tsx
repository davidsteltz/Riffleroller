import React, { useEffect } from 'react';

interface SteamTrainCelebrationProps {
  visible: boolean;
  winnerName: string;
  roundNumber: number;
  isMatchComplete?: boolean;
  onDismiss: () => void;
}

const GEAR_TEETH = Array.from({ length: 12 }).map((_, i) => i * 30);

const BrassGear: React.FC<{
  size: number;
  className?: string;
  reverse?: boolean;
}> = ({ size, className = '', reverse = false }) => (
  <svg
    viewBox="0 0 100 100"
    width={size}
    height={size}
    aria-hidden="true"
    className={`select-none ${className}`}
    style={{
      animation: `rr-gear-spin ${reverse ? '14s' : '11s'} linear infinite ${reverse ? 'reverse' : 'normal'}`,
    }}
  >
    <g fill="none" stroke="#8C672B" strokeWidth="2.2">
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
      <circle cx="50" cy="50" r="35" fill="#F2E7D0" fillOpacity="0.45" />
      <circle cx="50" cy="50" r="27" strokeDasharray="3 3" opacity="0.7" />
      {[0, 60, 120].map((deg) => (
        <line
          key={deg}
          x1="50"
          y1="23"
          x2="50"
          y2="77"
          strokeWidth="2.4"
          transform={`rotate(${deg} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="8" fill="#C89B54" fillOpacity="0.4" />
      <circle cx="50" cy="50" r="3" fill="#2A2016" stroke="none" />
    </g>
  </svg>
);

export const SteamTrainCelebration: React.FC<SteamTrainCelebrationProps> = ({
  visible,
  winnerName,
  roundNumber,
  isMatchComplete = false,
  onDismiss,
}) => {
  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(onDismiss, 3600);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onDismiss();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [visible, onDismiss]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="assertive"
      onClick={onDismiss}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/52 p-4 backdrop-blur-[3px] cursor-pointer"
      style={{ animation: 'rr-plate-fade 240ms ease-out both' }}
    >
      <style>{`
        @keyframes rr-plate-fade {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes rr-plate-rise {
          from { opacity: 0; transform: translateY(18px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes rr-gear-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes rr-train-glide {
          0% { transform: translateX(-56%) translateY(0px); }
          25% { transform: translateX(-22%) translateY(-1.5px); }
          50% { transform: translateX(8%) translateY(0px); }
          75% { transform: translateX(36%) translateY(-1.5px); }
          100% { transform: translateX(64%) translateY(0px); }
        }
        @keyframes rr-steam-puff {
          0% { opacity: 0; transform: translate(0px, 2px) scale(0.5); }
          28% { opacity: 0.78; transform: translate(-12px, -16px) scale(1.0); }
          100% { opacity: 0; transform: translate(-38px, -38px) scale(1.65); }
        }
        @keyframes rr-timer-bar {
          from { transform: scaleX(1); }
          to { transform: scaleX(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .rr-train-anim,
          .rr-steam-anim {
            animation: none !important;
          }
          .rr-train-anim {
            transform: translateX(4%) !important;
          }
        }
      `}</style>

      <div
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border-2 border-[#A8803B] bg-[#F6EFE0] px-6 py-7 text-[#231B13] shadow-[0_28px_80px_rgba(0,0,0,0.72),inset_0_0_0_4px_rgba(246,239,224,1),inset_0_0_0_5px_rgba(168,128,59,0.5)]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 18%, rgba(200,155,84,0.12), transparent 55%), radial-gradient(circle at 82% 80%, rgba(120,86,38,0.1), transparent 52%)',
          animation: 'rr-plate-rise 320ms cubic-bezier(0.22, 1, 0.36, 1) both',
        }}
      >
        {/* Corner drafting ticks */}
        <svg
          viewBox="0 0 400 220"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        >
          <circle cx="200" cy="110" r="140" fill="none" stroke="#8C672B" strokeWidth="0.6" strokeDasharray="3 4" />
          <circle cx="200" cy="110" r="95" fill="none" stroke="#8C672B" strokeWidth="0.5" />
          <line x1="20" y1="24" x2="380" y2="24" stroke="#8C672B" strokeWidth="0.5" strokeDasharray="2 3" />
          <line x1="20" y1="196" x2="380" y2="196" stroke="#8C672B" strokeWidth="0.5" strokeDasharray="2 3" />
        </svg>

        {/* Rotating Da Vinci escapement gears */}
        <div className="pointer-events-none absolute -right-5 -top-5 opacity-45">
          <BrassGear size={88} />
        </div>
        <div className="pointer-events-none absolute -left-6 -bottom-6 opacity-35">
          <BrassGear size={96} reverse />
        </div>

        {/* Heading plaque */}
        <div className="relative z-10 text-center">
          <p className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-[#7A5721]">
            {isMatchComplete ? 'Grand Finale · Terminus Reached' : `Round ${roundNumber} · Station Reached`}
          </p>
          <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1E160F]">
            {winnerName} Went Out!
          </h2>
          <p className="mt-1 font-display italic text-sm text-[#5D482E]">
            Last bone laid upon the line — all aboard for the tally
          </p>
        </div>

        {/* Da Vinci Etched Steam Locomotive Track Plate */}
        <div className="relative z-10 mt-5 h-[116px] overflow-hidden rounded-xl border border-[#A8803B]/45 bg-[#EFE5CF]/75">
          {/* Drafting rails */}
          <svg
            viewBox="0 0 460 116"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full"
          >
            {/* Subtle parchment horizon line */}
            <line x1="0" y1="90" x2="460" y2="90" stroke="#7A5721" strokeWidth="0.8" opacity="0.35" />
            {/* Steel/ink rail */}
            <line x1="0" y1="94" x2="460" y2="94" stroke="#2A2016" strokeWidth="2.2" />
            <line x1="0" y1="98" x2="460" y2="98" stroke="#8C672B" strokeWidth="1.2" />
            {/* Wooden sleepers */}
            {Array.from({ length: 24 }).map((_, i) => (
              <rect
                key={i}
                x={i * 20 + 2}
                y={96}
                width="10"
                height="5"
                rx="0.5"
                fill="#4E3921"
                opacity="0.7"
              />
            ))}
          </svg>

          {/* Animated Steam Locomotive & Domino Caboose */}
          <div
            className="rr-train-anim absolute bottom-[21px] left-1/2 w-[260px]"
            style={{ animation: 'rr-train-glide 3.6s cubic-bezier(0.25, 0.1, 0.35, 1) both' }}
          >
            {/* Billowing hand-drawn steam puffs */}
            <svg
              viewBox="0 0 120 60"
              aria-hidden="true"
              className="pointer-events-none absolute -top-[42px] right-[18px] h-[52px] w-[112px] overflow-visible"
            >
              {[0, 0.45, 0.9, 1.35, 1.8].map((delay, i) => (
                <g
                  key={i}
                  className="rr-steam-anim"
                  style={{
                    transformOrigin: '92px 48px',
                    animation: `rr-steam-puff 1.5s ease-out ${delay}s infinite both`,
                  }}
                >
                  <circle cx="92" cy="48" r={7 + (i % 2) * 3} fill="#FAF5EA" stroke="#6F5635" strokeWidth="1.2" />
                  <circle cx="84" cy="44" r={5.5} fill="#FAF5EA" stroke="#6F5635" strokeWidth="1" />
                </g>
              ))}
            </svg>

            {/* Etched Locomotive + Domino Tender SVG */}
            <svg viewBox="0 0 260 76" aria-hidden="true" className="h-[74px] w-[260px]">
              {/* Domino Caboose (left) */}
              <g transform="translate(8, 22)">
                <rect x="0" y="6" width="58" height="36" rx="4" fill="#FBF5E8" stroke="#241B12" strokeWidth="2" />
                <line x1="29" y1="9" x2="29" y2="39" stroke="#8C672B" strokeWidth="1.5" />
                {/* 6-6 celebratory domino pips */}
                {[12, 20, 38, 46].map((px) =>
                  [16, 24, 32].map((py) => (
                    <circle key={`${px}-${py}`} cx={px} cy={py} r="2.2" fill="#241B12" />
                  ))
                )}
                <line x1="58" y1="30" x2="72" y2="30" stroke="#241B12" strokeWidth="3" />
                <circle cx="15" cy="47" r="7.5" fill="#C89B54" stroke="#241B12" strokeWidth="2" />
                <circle cx="15" cy="47" r="2.2" fill="#241B12" />
                <circle cx="43" cy="47" r="7.5" fill="#C89B54" stroke="#241B12" strokeWidth="2" />
                <circle cx="43" cy="47" r="2.2" fill="#241B12" />
              </g>

              {/* Da Vinci Brass & Iron Steam Locomotive */}
              <g transform="translate(76, 4)">
                {/* Cab */}
                <rect x="4" y="18" width="46" height="36" rx="2" fill="#7B3527" stroke="#241B12" strokeWidth="2" />
                <rect x="0" y="13" width="54" height="6" rx="2" fill="#C89B54" stroke="#241B12" strokeWidth="1.8" />
                <rect x="13" y="25" width="28" height="14" rx="2" fill="#F6EFE0" stroke="#241B12" strokeWidth="1.6" />
                {/* Boiler barrel */}
                <rect x="50" y="26" width="84" height="28" rx="3" fill="#2C251F" stroke="#1A140F" strokeWidth="2" />
                {/* Brass boiler bands */}
                {[66, 88, 110].map((bx) => (
                  <rect key={bx} x={bx} y="25" width="4.5" height="30" fill="#D4AB60" stroke="#241B12" strokeWidth="0.9" />
                ))}
                {/* Steam dome & brass bell */}
                <path d="M72 26 Q79 10 86 26 Z" fill="#C89B54" stroke="#241B12" strokeWidth="1.8" />
                <path d="M98 26 Q102 18 106 26 Z" fill="#E8C680" stroke="#241B12" strokeWidth="1.4" />
                {/* Flared woodcut smokestack */}
                <path d="M116 26 L112 6 L132 6 L128 26 Z" fill="#2C251F" stroke="#1A140F" strokeWidth="1.8" />
                <rect x="110" y="3" width="24" height="4.5" rx="1" fill="#C89B54" stroke="#241B12" strokeWidth="1.3" />
                {/* Front brass lamp */}
                <rect x="134" y="29" width="8" height="9" rx="1.5" fill="#F6D98B" stroke="#241B12" strokeWidth="1.4" />
                {/* Cowcatcher */}
                <path d="M134 54 L154 66 L134 66 Z" fill="#8C672B" stroke="#241B12" strokeWidth="1.8" strokeLinejoin="round" />
                {/* Driving wheels & coupling rod */}
                {[28, 66, 98, 122].map((cx, idx) => {
                  const r = idx === 3 ? 8 : 11.5;
                  const cy = idx === 3 ? 62 : 59;
                  return (
                    <g key={cx}>
                      <circle cx={cx} cy={cy} r={r} fill="#C89B54" stroke="#241B12" strokeWidth="2" />
                      <circle cx={cx} cy={cy} r={r * 0.42} fill="#241B12" />
                    </g>
                  );
                })}
                <line x1="28" y1="62" x2="98" y2="62" stroke="#F6EFE0" strokeWidth="3.2" strokeLinecap="round" />
                <line x1="28" y1="62" x2="98" y2="62" stroke="#241B12" strokeWidth="1.4" strokeLinecap="round" />
              </g>
            </svg>
          </div>
        </div>

        <p className="relative z-10 mt-3 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-[#7A5721]/85">
          Tap anywhere to continue
        </p>

        {/* Delicate brass countdown hairline */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[3px] origin-left bg-[#C89B54]"
          style={{ animation: 'rr-timer-bar 3.6s linear both' }}
        />
      </div>
    </div>
  );
};
