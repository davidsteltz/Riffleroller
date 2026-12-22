import React, { useId, useState } from 'react';
import type { PlayingCard } from '../engine/decks';
import tarotCourtArt from '../assets/images/tarot_court_woodcut_1797874138395.jpg';
import tarotMajorSolarArt from '../assets/images/tarot_major_solar_woodcut_1797874141772.jpg';
import tarotMajorLunarArt from '../assets/images/tarot_major_lunar_woodcut_1797874142421.jpg';
import tarotPageWandsArt from '../assets/images/tarot_page_wands_1797877353861.jpg';
import tarotKnightWandsArt from '../assets/images/tarot_knight_wands_1797877354480.jpg';
import tarotQueenWandsArt from '../assets/images/tarot_queen_wands_1797877355553.jpg';
import tarotPageCupsArt from '../assets/images/tarot_page_cups_1797877354854.jpg';
import tarotKnightCupsArt from '../assets/images/tarot_knight_cups_1797877354713.jpg';
import tarotQueenCupsArt from '../assets/images/tarot_queen_cups_1797877356155.jpg';
import tarotKingCupsArt from '../assets/images/tarot_king_cups_1797877357109.jpg';
import tarotPageSwordsArt from '../assets/images/tarot_page_swords_1797877370026.jpg';
import tarotKnightSwordsArt from '../assets/images/tarot_knight_swords_1797877370874.jpg';
import tarotQueenSwordsArt from '../assets/images/tarot_queen_swords_1797877370356.jpg';
import tarotKingSwordsArt from '../assets/images/tarot_king_swords_1797877371696.jpg';
import tarotPagePentaclesArt from '../assets/images/tarot_page_pentacles_1797877372427.jpg';
import tarotKnightPentaclesArt from '../assets/images/tarot_knight_pentacles_1797877372092.jpg';
import tarotQueenPentaclesArt from '../assets/images/tarot_queen_pentacles_1797877373683.jpg';
import tarotKingPentaclesArt from '../assets/images/tarot_king_pentacles_1797877375750.jpg';

const TAROT_COURT_PORTRAITS: Record<string, Record<number, { src: string; fitClass: string }>> = {
  Wands: {
    11: { src: tarotPageWandsArt, fitClass: 'object-cover object-top scale-[1.03] brightness-[1.03] contrast-[1.05]' },
    12: { src: tarotKnightWandsArt, fitClass: 'object-cover object-center scale-[1.02] brightness-[1.03] contrast-[1.05]' },
    13: { src: tarotQueenWandsArt, fitClass: 'object-cover object-top scale-[1.03] brightness-[1.03] contrast-[1.05]' },
    14: { src: tarotCourtArt, fitClass: 'object-cover object-top scale-[1.12] sepia-[0.08] contrast-[1.06]' },
  },
  Cups: {
    11: { src: tarotPageCupsArt, fitClass: 'object-cover object-top scale-[1.03] brightness-[1.03] contrast-[1.05]' },
    12: { src: tarotKnightCupsArt, fitClass: 'object-cover object-center scale-[1.02] brightness-[1.03] contrast-[1.05]' },
    13: { src: tarotQueenCupsArt, fitClass: 'object-cover object-top scale-[1.03] brightness-[1.03] contrast-[1.05]' },
    14: { src: tarotKingCupsArt, fitClass: 'object-cover object-top scale-[1.03] brightness-[1.03] contrast-[1.05]' },
  },
  Swords: {
    11: { src: tarotPageSwordsArt, fitClass: 'object-cover object-top scale-[1.03] brightness-[1.03] contrast-[1.05]' },
    12: { src: tarotKnightSwordsArt, fitClass: 'object-cover object-center scale-[1.02] brightness-[1.03] contrast-[1.05]' },
    13: { src: tarotQueenSwordsArt, fitClass: 'object-cover object-top scale-[1.03] brightness-[1.03] contrast-[1.05]' },
    14: { src: tarotKingSwordsArt, fitClass: 'object-cover object-top scale-[1.03] brightness-[1.03] contrast-[1.05]' },
  },
  Pentacles: {
    11: { src: tarotPagePentaclesArt, fitClass: 'object-cover object-top scale-[1.03] brightness-[1.03] contrast-[1.05]' },
    12: { src: tarotKnightPentaclesArt, fitClass: 'object-cover object-center scale-[1.02] brightness-[1.03] contrast-[1.05]' },
    13: { src: tarotQueenPentaclesArt, fitClass: 'object-cover object-top scale-[1.03] brightness-[1.03] contrast-[1.05]' },
    14: { src: tarotKingPentaclesArt, fitClass: 'object-cover object-top scale-[1.03] brightness-[1.03] contrast-[1.05]' },
  },
};

const LUNAR_MAJOR_INDICES = new Set([2, 5, 9, 12, 13, 14, 15, 16, 17, 18, 20]);

const TAROT_SUIT_META: Record<
  string,
  { ink: string; accent: string; wash: string; pipEdge: string; label: string }
> = {
  Cups: {
    ink: '#1C3563',
    accent: '#9E7324',
    wash: 'rgba(30, 58, 108, 0.14)',
    pipEdge: 'rgba(30, 58, 108, 0.055)',
    label: 'CUPS',
  },
  Wands: {
    ink: '#784812',
    accent: '#A12729',
    wash: 'rgba(154, 96, 26, 0.15)',
    pipEdge: 'rgba(154, 96, 26, 0.06)',
    label: 'WANDS',
  },
  Swords: {
    ink: '#1E252D',
    accent: '#8E6A28',
    wash: 'rgba(42, 54, 70, 0.14)',
    pipEdge: 'rgba(42, 54, 70, 0.055)',
    label: 'SWORDS',
  },
  Pentacles: {
    ink: '#144D36',
    accent: '#A87C24',
    wash: 'rgba(20, 88, 60, 0.14)',
    pipEdge: 'rgba(20, 88, 60, 0.055)',
    label: 'PENTACLES',
  },
};

const TAROT_PIP_LAYOUTS: Record<number, Array<[number, number, boolean]>> = {
  1: [[50, 50, false]],
  2: [
    [50, 26, false],
    [50, 74, false],
  ],
  3: [
    [50, 22, false],
    [50, 50, false],
    [50, 78, false],
  ],
  4: [
    [30, 26, false],
    [70, 26, false],
    [30, 74, false],
    [70, 74, false],
  ],
  5: [
    [30, 24, false],
    [70, 24, false],
    [50, 50, false],
    [30, 76, false],
    [70, 76, false],
  ],
  6: [
    [30, 22, false],
    [70, 22, false],
    [30, 50, false],
    [70, 50, false],
    [30, 78, false],
    [70, 78, false],
  ],
  7: [
    [30, 21, false],
    [70, 21, false],
    [50, 36, false],
    [30, 54, false],
    [70, 54, false],
    [30, 79, false],
    [70, 79, false],
  ],
  8: [
    [30, 20, false],
    [70, 20, false],
    [50, 34, false],
    [30, 50, false],
    [70, 50, false],
    [50, 66, false],
    [30, 80, false],
    [70, 80, false],
  ],
  9: [
    [29, 19, false],
    [71, 19, false],
    [29, 39, false],
    [71, 39, false],
    [50, 50, false],
    [29, 61, false],
    [71, 61, false],
    [29, 81, false],
    [71, 81, false],
  ],
  10: [
    [29, 18, false],
    [71, 18, false],
    [50, 30, false],
    [29, 41, false],
    [71, 41, false],
    [29, 59, false],
    [71, 59, false],
    [50, 70, false],
    [29, 82, false],
    [71, 82, false],
  ],
};

/** Hand-engraved woodcut Minor Arcana suit emblem with beveled gradients, crosshatch fills and gilt highlights */
export const TarotSuitEmblem: React.FC<{ suit: string; className?: string }> = ({
  suit,
  className = 'h-7 w-7',
}) => {
  const uid = useId().replace(/:/g, '');

  if (suit === 'Cups') {
    const bowlGrad = `tc-b-${uid}`;
    const goldGrad = `tc-g-${uid}`;
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={bowlGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#14274A" />
            <stop offset="34%" stopColor="#3B68B0" />
            <stop offset="70%" stopColor="#24457A" />
            <stop offset="100%" stopColor="#0E1B33" />
          </linearGradient>
          <linearGradient id={goldGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#946A20" />
            <stop offset="40%" stopColor="#F0CE7E" />
            <stop offset="100%" stopColor="#7A5214" />
          </linearGradient>
        </defs>
        <path
          d="M15 13 H49 C49 30 40 38 32 39 C24 38 15 30 15 13 Z"
          fill={`url(#${bowlGrad})`}
          stroke="#111F38"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        {/* Direct burin shading lines on right curve of chalice */}
        <path
          d="M34 18.5 H46.5 M34.5 23 H45.2 M34 27.5 H43.4 M33.2 32 H40"
          stroke="#0C172B"
          strokeWidth="0.72"
          strokeLinecap="round"
          opacity="0.4"
        />
        <rect x="14.2" y="11.5" width="35.6" height="4" rx="1.6" fill={`url(#${goldGrad})`} stroke="#111F38" strokeWidth="1.4" />
        <path d="M21 20.5 C21 27.5 24 32.5 28 34.5" fill="none" stroke="#DDE8F7" strokeWidth="1.45" strokeLinecap="round" opacity="0.68" />
        <path d="M22 22 H42 M24 27.5 H40" stroke="#E7C983" strokeWidth="0.85" opacity="0.45" />
        <path d="M29 38.5 H35 V48 H29 Z" fill={`url(#${goldGrad})`} stroke="#111F38" strokeWidth="1.8" />
        <ellipse cx="32" cy="42.5" rx="5.2" ry="2.1" fill={`url(#${goldGrad})`} stroke="#111F38" strokeWidth="1.3" />
        <path d="M18 52 H46 L41 47 H23 Z" fill={`url(#${goldGrad})`} stroke="#111F38" strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M25 10 Q32 3.5 39 10" fill="none" stroke="#9E7324" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    );
  }

  if (suit === 'Wands') {
    const woodGrad = `tw-w-${uid}`;
    const leafGrad = `tw-l-${uid}`;
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={woodGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5C350B" />
            <stop offset="38%" stopColor="#B87A2A" />
            <stop offset="72%" stopColor="#7C4D14" />
            <stop offset="100%" stopColor="#422507" />
          </linearGradient>
          <linearGradient id={leafGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B9368" />
            <stop offset="100%" stopColor="#144930" />
          </linearGradient>
        </defs>
        <path d="M35 20 Q43 16 46 11 M29 31 Q20 27 17 22 M35 42 Q43 39 47 34" stroke="#2C1D0D" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M46 11 C49.5 11.5 50.5 17 44 17.5 C42 15 43 11.8 46 11 Z" fill={`url(#${leafGrad})`} stroke="#0F3020" strokeWidth="1.2" />
        <path d="M17 22 C13.5 22.5 12.5 28 19 28.5 C21 26 20 22.8 17 22 Z" fill={`url(#${leafGrad})`} stroke="#0F3020" strokeWidth="1.2" />
        <path d="M47 34 C50.5 34.5 51.5 40 45 40.5 C43 38 44 34.8 47 34 Z" fill={`url(#${leafGrad})`} stroke="#0F3020" strokeWidth="1.2" />
        <path
          d="M29 10 C29 7 35 7 35 10 L36 53 C36 56 28 56 28 53 Z"
          fill={`url(#${woodGrad})`}
          stroke="#2C1D0D"
          strokeWidth="2.1"
        />
        <path d="M30.5 13 L30.2 50 M33.8 15 L34.2 49" stroke="#2C1D0D" strokeWidth="0.7" opacity="0.45" />
        <line x1="31.4" y1="12" x2="31.2" y2="51" stroke="#F0D89E" strokeWidth="1.1" opacity="0.62" />
        <path d="M29 10 L32 3.2 L35 10 Z" fill="#C42E30" stroke="#2C1D0D" strokeWidth="1.2" strokeLinejoin="round" />
        <circle cx="32" cy="7.5" r="1.1" fill="#F6D88C" opacity="0.88" />
      </svg>
    );
  }

  if (suit === 'Swords') {
    const bladeL = `ts-l-${uid}`;
    const bladeR = `ts-r-${uid}`;
    const goldGrad = `ts-g-${uid}`;
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <defs>
          <linearGradient id={bladeL} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#94A8BF" />
            <stop offset="100%" stopColor="#43566E" />
          </linearGradient>
          <linearGradient id={bladeR} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2A394C" />
            <stop offset="100%" stopColor="#141C26" />
          </linearGradient>
          <linearGradient id={goldGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#946A20" />
            <stop offset="45%" stopColor="#F0CE7E" />
            <stop offset="100%" stopColor="#7A5214" />
          </linearGradient>
        </defs>
        <path d="M32 6 L32 40 H26 Z" fill={`url(#${bladeL})`} />
        <path d="M32 6 L38 40 H32 Z" fill={`url(#${bladeR})`} />
        <path d="M32 6 L38 40 H26 Z" fill="none" stroke="#121922" strokeWidth="2.1" strokeLinejoin="round" />
        <line x1="32" y1="10" x2="32" y2="39" stroke="#EDF4FC" strokeWidth="1.5" />
        <path d="M29.2 22 L31.2 21.2 M28.5 29.5 L31.2 28.5 M32.8 25 L35.2 26" stroke="#121922" strokeWidth="0.7" opacity="0.4" />
        <path d="M16.5 41 Q32 35.5 47.5 41 L46.2 44.5 Q32 39.8 17.8 44.5 Z" fill={`url(#${goldGrad})`} stroke="#121922" strokeWidth="1.6" strokeLinejoin="round" />
        <rect x="28.8" y="43" width="6.4" height="9.8" rx="1" fill="#4A3222" stroke="#121922" strokeWidth="1.5" />
        <path d="M29 45.5 L35 47.5 M29 49 L35 51" stroke="#C89B54" strokeWidth="0.85" opacity="0.72" />
        <circle cx="32" cy="55.8" r="3.8" fill={`url(#${goldGrad})`} stroke="#121922" strokeWidth="1.6" />
      </svg>
    );
  }

  const coinGrad = `tp-c-${uid}`;
  const innerGrad = `tp-i-${uid}`;
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={coinGrad} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#F5D783" />
          <stop offset="52%" stopColor="#D3A239" />
          <stop offset="100%" stopColor="#855C14" />
        </radialGradient>
        <radialGradient id={innerGrad} cx="35%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#267A56" />
          <stop offset="65%" stopColor="#165038" />
          <stop offset="100%" stopColor="#0C2E20" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="22.5" fill={`url(#${coinGrad})`} stroke="#123124" strokeWidth="2.3" />
      <circle cx="32" cy="32" r="20" fill="none" stroke="#68470F" strokeWidth="1" strokeDasharray="1.8 2" opacity="0.55" />
      <circle cx="32" cy="32" r="18" fill={`url(#${innerGrad})`} stroke="#F5E3B3" strokeWidth="1.2" strokeDasharray="2.5 2" />
      <polygon
        points="32,14 36.8,26.8 49.5,27.7 39.7,35.9 42.8,48.3 32,41.6 21.2,48.3 24.3,35.9 14.5,27.7 27.2,26.8"
        fill={`url(#${coinGrad})`}
        stroke="#0F2A1E"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="3.4" fill={`url(#${innerGrad})`} stroke="#F5E3B3" strokeWidth="1" />
      <circle cx="31.2" cy="31.1" r="0.95" fill="#EAF7F0" opacity="0.68" />
    </svg>
  );
};

/** Subtle engraved celestial astrolabe & woven rag-paper watermark behind Tarot Minor Arcana pip cards */
const TarotMinorWatermark: React.FC<{ suit: string; isAce?: boolean }> = ({ suit, isAce = false }) => {
  const meta = TAROT_SUIT_META[suit] ?? TAROT_SUIT_META.Pentacles;

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `repeating-linear-gradient(0deg, transparent 0px, transparent 8px, rgba(90,70,38,0.045) 8px, rgba(90,70,38,0.045) 9px), repeating-linear-gradient(45deg, transparent 0px, transparent 11px, ${meta.pipEdge} 11px, ${meta.pipEdge} 12px), repeating-linear-gradient(-45deg, transparent 0px, transparent 11px, ${meta.pipEdge} 11px, ${meta.pipEdge} 12px)`,
          opacity: isAce ? 0.95 : 0.78,
        }}
      />
      <svg
        viewBox="0 0 120 176"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        {/* Celestial astrolabe rays & orbital rings uniting Minor Arcana with Major Arcana */}
        <g transform="translate(60, 88)" fill="none" stroke={meta.ink} opacity={isAce ? 0.19 : 0.13}>
          <circle r="44" strokeWidth="0.75" strokeDasharray="2 3" />
          <circle r="36" strokeWidth="0.7" />
          <ellipse rx="24" ry="48" strokeWidth="0.6" opacity="0.78" />
          <ellipse rx="46" ry="20" strokeWidth="0.6" opacity="0.68" />
          {Array.from({ length: 12 }).map((_, idx) => {
            const a = (idx * 30 * Math.PI) / 180;
            const r1 = idx % 3 === 0 ? 12 : 24;
            const r2 = idx % 3 === 0 ? 58 : 44;
            return (
              <line
                key={idx}
                x1={Math.cos(a) * r1}
                y1={Math.sin(a) * r1}
                x2={Math.cos(a) * r2}
                y2={Math.sin(a) * r2}
                strokeWidth={idx % 3 === 0 ? '0.9' : '0.48'}
              />
            );
          })}
        </g>
        {/* Delicate corner crescent/diamond ticks */}
        <g fill="none" stroke={meta.ink} strokeWidth="0.7" opacity="0.26">
          <path d="M5 13 Q5 5 13 5 M107 5 Q115 5 115 13 M5 163 Q5 171 13 171 M107 171 Q115 171 115 163" />
        </g>
      </svg>
    </>
  );
};

/** Engraved woodcut esoteric emblem seated inside the open cathedral window of each Major Arcana plate */
const renderMajorEmblem = (idx: number) => {
  switch (idx) {
    case 0: // The Fool
      return (
        <>
          <circle cx="52" cy="20" r="8" fill="#D4A33A" opacity="0.35" stroke="currentColor" strokeWidth="1.8" />
          <path d="M12 64 L34 40 L42 64 Z" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="2" />
          <path d="M36 28 Q45 21 50 30 Q43 37 36 28 Z" fill="#FAF4E6" stroke="#9A2426" strokeWidth="1.8" />
          <line x1="36" y1="28" x2="26" y2="44" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 1: // The Magician
      return (
        <>
          <path d="M22 22 C22 14 34 14 40 22 C46 30 58 30 58 22 C58 14 46 14 40 22 C34 30 22 30 22 22 Z" fill="none" stroke="currentColor" strokeWidth="2.1" />
          <line x1="40" y1="30" x2="40" y2="62" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="23" cy="50" r="5" fill="#D4A33A" opacity="0.3" stroke="currentColor" strokeWidth="1.7" />
          <polygon points="57,45 62,55 52,55" fill="none" stroke="currentColor" strokeWidth="1.7" />
        </>
      );
    case 2: // The High Priestess
      return (
        <>
          <rect x="16" y="16" width="9" height="46" fill="currentColor" opacity="0.26" stroke="currentColor" strokeWidth="1.8" />
          <rect x="55" y="16" width="9" height="46" fill="#FAF4E6" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="40" cy="30" r="8" fill="#D4A33A" opacity="0.28" stroke="currentColor" strokeWidth="1.8" />
          <path d="M31 54 A11 11 0 0 0 49 54 A8.5 8.5 0 0 1 31 54 Z" fill="currentColor" opacity="0.82" />
        </>
      );
    case 3: // The Empress
      return (
        <>
          <circle cx="40" cy="33" r="13" fill="#D4A33A" opacity="0.28" stroke="currentColor" strokeWidth="2.2" />
          <line x1="40" y1="46" x2="40" y2="64" stroke="currentColor" strokeWidth="2.2" />
          <line x1="31" y1="55" x2="49" y2="55" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="27" cy="16" r="2.3" fill="#9A2426" />
          <circle cx="40" cy="12" r="2.7" fill="#9A2426" />
          <circle cx="53" cy="16" r="2.3" fill="#9A2426" />
        </>
      );
    case 4: // The Emperor
      return (
        <>
          <path d="M22 61 V26 L40 14 L58 26 V61 Z" fill="currentColor" opacity="0.16" stroke="currentColor" strokeWidth="2" />
          <circle cx="40" cy="34" r="7" fill="#D4A33A" opacity="0.32" stroke="currentColor" strokeWidth="2" />
          <line x1="40" y1="41" x2="40" y2="57" stroke="currentColor" strokeWidth="2.2" />
          <line x1="32" y1="48" x2="48" y2="48" stroke="currentColor" strokeWidth="2.2" />
        </>
      );
    case 5: // The Hierophant
      return (
        <>
          <line x1="40" y1="12" x2="40" y2="60" stroke="currentColor" strokeWidth="2.5" />
          <line x1="32" y1="20" x2="48" y2="20" stroke="currentColor" strokeWidth="2" />
          <line x1="28" y1="28" x2="52" y2="28" stroke="currentColor" strokeWidth="2" />
          <line x1="24" y1="36" x2="56" y2="36" stroke="currentColor" strokeWidth="2" />
          <circle cx="26" cy="54" r="4.8" fill="#D4A33A" opacity="0.3" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="54" cy="54" r="4.8" fill="#D4A33A" opacity="0.3" stroke="currentColor" strokeWidth="1.7" />
        </>
      );
    case 6: // The Lovers
      return (
        <>
          <circle cx="40" cy="23" r="10" fill="#D4A33A" opacity="0.38" stroke="currentColor" strokeWidth="1.9" />
          <path d="M40 9 V12 M26 15 L28 17 M54 15 L52 17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M23 56 Q40 36 57 56" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="26" cy="54" r="5.5" fill="#9A2426" opacity="0.22" stroke="#9A2426" strokeWidth="1.9" />
          <circle cx="54" cy="54" r="5.5" fill="#1C3563" opacity="0.22" stroke="#1C3563" strokeWidth="1.9" />
        </>
      );
    case 7: // The Chariot
      return (
        <>
          <path d="M18 22 H62 M24 15 L24 22 M56 15 L56 22" stroke="currentColor" strokeWidth="2" />
          <circle cx="40" cy="46" r="15" fill="#D4A33A" opacity="0.18" stroke="currentColor" strokeWidth="2.2" />
          <line x1="40" y1="31" x2="40" y2="61" stroke="currentColor" strokeWidth="1.6" />
          <line x1="25" y1="46" x2="55" y2="46" stroke="currentColor" strokeWidth="1.6" />
          <line x1="29" y1="35" x2="51" y2="57" stroke="currentColor" strokeWidth="1.4" />
          <line x1="51" y1="35" x2="29" y2="57" stroke="currentColor" strokeWidth="1.4" />
        </>
      );
    case 8: // Strength
      return (
        <>
          <path d="M25 20 C25 13 35 13 40 20 C45 27 55 27 55 20 C55 13 45 13 40 20 C35 27 25 27 25 20 Z" fill="none" stroke="currentColor" strokeWidth="1.9" />
          <circle cx="40" cy="45" r="13" fill="#D4A33A" opacity="0.28" stroke="currentColor" strokeWidth="2.2" />
          <path d="M32 45 L40 35 L48 45 L40 55 Z" fill="none" stroke="#9A2426" strokeWidth="1.8" />
        </>
      );
    case 9: // The Hermit
      return (
        <>
          <polygon points="40,14 48,29 32,29" fill="#D4A33A" opacity="0.3" stroke="currentColor" strokeWidth="1.7" />
          <polygon points="40,33 48,18 32,18" fill="#D4A33A" opacity="0.3" stroke="currentColor" strokeWidth="1.7" />
          <path d="M12 62 L40 38 L68 62 Z" fill="currentColor" opacity="0.2" stroke="currentColor" strokeWidth="2" />
        </>
      );
    case 10: // Wheel of Fortune
      return (
        <>
          <circle cx="40" cy="40" r="22" fill="#D4A33A" opacity="0.18" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="40" cy="40" r="12" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <line x1="40" y1="18" x2="40" y2="62" stroke="currentColor" strokeWidth="1.6" />
          <line x1="18" y1="40" x2="62" y2="40" stroke="currentColor" strokeWidth="1.6" />
          <line x1="24" y1="24" x2="56" y2="56" stroke="currentColor" strokeWidth="1.3" />
          <line x1="56" y1="24" x2="24" y2="56" stroke="currentColor" strokeWidth="1.3" />
        </>
      );
    case 11: // Justice
      return (
        <>
          <line x1="40" y1="12" x2="40" y2="62" stroke="currentColor" strokeWidth="2.5" />
          <line x1="18" y1="28" x2="62" y2="28" stroke="currentColor" strokeWidth="2.2" />
          <path d="M18 28 L12 46 H24 Z" fill="#D4A33A" opacity="0.28" stroke="currentColor" strokeWidth="1.7" />
          <path d="M62 28 L56 46 H68 Z" fill="#D4A33A" opacity="0.28" stroke="currentColor" strokeWidth="1.7" />
        </>
      );
    case 12: // The Hanged Man
      return (
        <>
          <line x1="16" y1="18" x2="64" y2="18" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="40" y1="18" x2="40" y2="44" stroke="currentColor" strokeWidth="2" />
          <circle cx="40" cy="53" r="9.5" fill="#D4A33A" opacity="0.34" stroke="currentColor" strokeWidth="1.8" strokeDasharray="2.5 2" />
          <circle cx="40" cy="53" r="3.4" fill="currentColor" />
        </>
      );
    case 13: // Death
      return (
        <>
          <circle cx="40" cy="30" r="12" fill="#FAF4E6" stroke="currentColor" strokeWidth="2" />
          <circle cx="40" cy="30" r="5" fill="#9A2426" opacity="0.26" stroke="currentColor" strokeWidth="1.6" />
          <line x1="12" y1="54" x2="68" y2="54" stroke="currentColor" strokeWidth="1.9" />
          <path d="M27 54 A13 13 0 0 1 53 54" fill="#D4A33A" opacity="0.36" stroke="currentColor" strokeWidth="1.7" />
        </>
      );
    case 14: // Temperance
      return (
        <>
          <polygon points="16,21 31,21 23.5,35" fill="#D4A33A" opacity="0.28" stroke="currentColor" strokeWidth="1.8" />
          <polygon points="49,47 64,47 56.5,61" fill="#D4A33A" opacity="0.28" stroke="currentColor" strokeWidth="1.8" />
          <path d="M23.5 35 C25 46 55 36 56.5 47" fill="none" stroke="#1C3563" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="40,12 46,23 34,23" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </>
      );
    case 15: // The Devil
      return (
        <>
          <polygon
            points="40,58 24,20 58,42 22,42 56,20"
            fill="none"
            stroke="#9A2426"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <circle cx="40" cy="38" r="21" fill="none" stroke="currentColor" strokeWidth="1.6" opacity="0.72" />
        </>
      );
    case 16: // The Tower
      return (
        <>
          <rect x="29" y="28" width="22" height="34" fill="currentColor" opacity="0.22" stroke="currentColor" strokeWidth="2" />
          <path d="M27 24 L33 17 L40 23 L47 17 L53 24" fill="none" stroke="currentColor" strokeWidth="2" />
          <polyline points="60,11 45,26 52,27 36,44" fill="none" stroke="#A62024" strokeWidth="2.5" strokeLinejoin="round" />
        </>
      );
    case 17: // The Star
      return (
        <>
          <path
            d="M40 14 L44 34 L64 38 L44 42 L40 62 L36 42 L16 38 L36 34 Z"
            fill="#D4A33A"
            opacity="0.38"
            stroke="currentColor"
            strokeWidth="1.9"
          />
          <circle cx="21" cy="21" r="2.3" fill="currentColor" />
          <circle cx="59" cy="21" r="2.3" fill="currentColor" />
          <circle cx="21" cy="55" r="2.3" fill="currentColor" />
          <circle cx="59" cy="55" r="2.3" fill="currentColor" />
        </>
      );
    case 18: // The Moon
      return (
        <>
          <path d="M47 16 A15 15 0 1 0 47 44 A11.5 11.5 0 1 1 47 16 Z" fill="#D4A33A" opacity="0.36" stroke="currentColor" strokeWidth="2" />
          <rect x="17" y="46" width="11" height="17" fill="currentColor" opacity="0.16" stroke="currentColor" strokeWidth="1.8" />
          <rect x="52" y="46" width="11" height="17" fill="currentColor" opacity="0.16" stroke="currentColor" strokeWidth="1.8" />
          <path d="M33 63 Q40 49 47 63" fill="none" stroke="currentColor" strokeWidth="1.7" />
        </>
      );
    case 19: // The Sun
      return (
        <>
          <circle cx="40" cy="40" r="13" fill="#D4A33A" opacity="0.46" stroke="currentColor" strokeWidth="2.1" />
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const x1 = 40 + Math.cos(angle) * 16;
            const y1 = 40 + Math.sin(angle) * 16;
            const x2 = 40 + Math.cos(angle) * (i % 2 === 0 ? 27 : 22);
            const y2 = 40 + Math.sin(angle) * (i % 2 === 0 ? 27 : 22);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />;
          })}
        </>
      );
    case 20: // Judgement
      return (
        <>
          <polygon points="40,12 49,35 31,35" fill="#D4A33A" opacity="0.32" stroke="currentColor" strokeWidth="1.9" />
          <path d="M14 47 Q27 34 40 47 Q53 34 66 47" fill="none" stroke="currentColor" strokeWidth="2.1" />
          <path d="M21 56 Q31 45 40 56 Q49 45 59 56" fill="none" stroke="currentColor" strokeWidth="1.6" opacity="0.75" />
        </>
      );
    case 21: // The World
    default:
      return (
        <>
          <ellipse cx="40" cy="40" rx="16" ry="23" fill="none" stroke="currentColor" strokeWidth="2.3" strokeDasharray="4 2" />
          <ellipse cx="40" cy="40" rx="11" ry="18" fill="#D4A33A" opacity="0.2" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="17" cy="17" r="2.4" fill="currentColor" />
          <circle cx="63" cy="17" r="2.4" fill="currentColor" />
          <circle cx="17" cy="63" r="2.4" fill="currentColor" />
          <circle cx="63" cy="63" r="2.4" fill="currentColor" />
        </>
      );
  }
};

/**
 * Cohesive antique woodcut Tarot illustration panel matching the deck's engraved court style.
 * Major Arcana sit inside bespoke solar/lunar gothic woodcut plates; Minor Courts use the
 * engraved medieval royal plate tinted by suit; Minor Pips arrange hand-engraved suit emblems.
 */
export const TarotIllustration: React.FC<{ card: PlayingCard }> = ({ card }) => {
  const [imgError, setImgError] = useState(false);
  const inverted = card.reversed ? 'rotate-180' : '';

  if (!card.isMajorArcana) {
    const suitMeta = TAROT_SUIT_META[card.suit] ?? TAROT_SUIT_META.Pentacles;
    const isCourt = card.numericValue >= 11;

    if (isCourt) {
      const courtArt =
        TAROT_COURT_PORTRAITS[card.suit]?.[card.numericValue] ??
        TAROT_COURT_PORTRAITS.Wands[card.numericValue] ??
        TAROT_COURT_PORTRAITS.Wands[14];

      return (
        <div
          className={`relative h-full w-full overflow-hidden rounded-[5px] border border-[#9E7835]/58 bg-[#F6EFE0] transition-transform ${inverted}`}
          style={{
            backgroundImage: `linear-gradient(180deg, ${suitMeta.wash} 0%, rgba(246,239,224,0.28) 52%, ${suitMeta.wash} 100%)`,
          }}
        >
          {!imgError ? (
            <img
              src={courtArt.src}
              alt={card.name}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`h-full w-full ${courtArt.fitClass} mix-blend-multiply select-none pointer-events-none`}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <TarotSuitEmblem suit={card.suit} className="h-14 w-14" />
            </div>
          )}
          {/* Subtle suit-tinted vignette tying each court engraving to its suit */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ boxShadow: `inset 0 0 22px ${suitMeta.wash}` }}
          />
          <div className="pointer-events-none absolute inset-[2px] rounded-[3px] border border-[#B0873D]/44" />
          {/* Tucked small suit seal cleanly inside upper-right inner corner */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full border border-[#B0873D]/72 bg-[#F6EFE0]/94 shadow-xs"
          >
            <TarotSuitEmblem suit={card.suit} className="h-4 w-4" />
          </div>
        </div>
      );
    }

    // Minor Arcana Pip cards (Ace–10): balanced multi-pip woodcut layouts on continuous warm rag paper
    const layout = TAROT_PIP_LAYOUTS[card.numericValue] ?? TAROT_PIP_LAYOUTS[1];
    const pipClass =
      card.numericValue === 1
        ? 'h-[72px] w-[72px] sm:h-[82px] sm:w-[82px]'
        : card.numericValue <= 3
        ? 'h-11 w-11 sm:h-12 sm:w-12'
        : card.numericValue <= 6
        ? 'h-8 w-8 sm:h-9 sm:w-9'
        : 'h-[26px] w-[26px] sm:h-[30px] sm:w-[30px]';

    return (
      <div
        className={`relative h-full w-full overflow-hidden rounded-[5px] border border-[#9E7835]/48 transition-transform ${inverted}`}
        style={{
          backgroundImage: `radial-gradient(ellipse at 50% 50%, rgba(255,252,244,0) 45%, ${suitMeta.pipEdge} 100%)`,
        }}
      >
        <TarotMinorWatermark suit={card.suit} isAce={card.numericValue === 1} />
        <div className="pointer-events-none absolute inset-[3px] rounded-[3px] border border-[#B88D42]/38" />
        {card.numericValue === 1 && (
          <svg
            viewBox="0 0 104 124"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <circle cx="52" cy="62" r="44" fill="none" stroke="#9F7832" strokeWidth="0.7" strokeDasharray="1.8 2.6" opacity="0.68" />
            <circle cx="52" cy="62" r="39" fill="none" stroke="#9F7832" strokeWidth="1.1" strokeDasharray="3 2.5" opacity="0.78" />
            <circle cx="52" cy="62" r="32" fill="none" stroke="#9F7832" strokeWidth="0.9" opacity="0.68" />
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i * 30 * Math.PI) / 180;
              const inner = i % 3 === 0 ? 40 : 42;
              const outer = i % 3 === 0 ? 49 : 46;
              return (
                <line
                  key={i}
                  x1={52 + Math.cos(a) * inner}
                  y1={62 + Math.sin(a) * inner}
                  x2={52 + Math.cos(a) * outer}
                  y2={62 + Math.sin(a) * outer}
                  stroke="#9F7832"
                  strokeWidth={i % 3 === 0 ? '1.25' : '0.8'}
                  strokeLinecap="round"
                  opacity="0.75"
                />
              );
            })}
          </svg>
        )}
        <div className="relative h-full w-full">
          {layout.map(([x, y, inv], idx) => (
            <div
              key={idx}
              className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                card.numericValue === 1 ? 'drop-shadow-[0_2px_2.5px_rgba(0,0,0,0.2)]' : ''
              } ${inv ? 'rotate-180' : ''}`}
              style={{ left: `${x}%`, top: `${y}%` }}
            >
              <TarotSuitEmblem suit={card.suit} className={pipClass} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Major Arcana: solar or lunar gothic woodcut plate with richly framed esoteric medallion centered in open window
  const isLunar = LUNAR_MAJOR_INDICES.has(card.numericValue);
  const plateSrc = isLunar ? tarotMajorLunarArt : tarotMajorSolarArt;
  const emblemInk = isLunar ? '#14223E' : '#3B250B';
  const sealStroke = isLunar ? '#2A3F68' : '#8A6321';

  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-[5px] border border-[#9E7835]/62 bg-[#F6EFE0] transition-transform ${inverted}`}
    >
      {!imgError && (
        <img
          src={plateSrc}
          alt={card.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="h-full w-full object-cover scale-[1.07] sepia-[0.06] contrast-[1.05] mix-blend-multiply select-none pointer-events-none"
        />
      )}
      {/* Double-inked woodcut medallion seal & bold esoteric emblem seated inside the open cathedral window */}
      <div
        className={`pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center ${
          isLunar ? 'top-[62%]' : 'top-[60%]'
        }`}
      >
        <svg
          viewBox="0 0 92 92"
          className={isLunar ? 'h-[64px] w-[64px] sm:h-[72px] sm:w-[72px]' : 'h-[58px] w-[58px] sm:h-[66px] sm:w-[66px]'}
          style={{ color: emblemInk }}
          aria-hidden="true"
        >
          {/* Engraved woodcut compass seal uniting the central emblem with the dense border crosshatching */}
          <circle cx="46" cy="46" r="42" fill="#F8F0DF" opacity="0.62" stroke={sealStroke} strokeWidth="1.25" />
          <circle cx="46" cy="46" r="37.5" fill="none" stroke={sealStroke} strokeWidth="0.9" strokeDasharray="2.5 2.5" opacity="0.88" />
          <path
            d="M46 2 V7 M46 85 V90 M2 46 H7 M85 46 H90"
            stroke={sealStroke}
            strokeWidth="1.35"
            strokeLinecap="round"
            opacity="0.85"
          />
          <g transform="translate(6, 6) scale(1)">
            {renderMajorEmblem(card.numericValue)}
          </g>
        </svg>
      </div>
    </div>
  );
};
