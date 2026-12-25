import React from 'react';
import type { PlayingCard } from '../engine/decks';

/**
 * La Tigra · Standard 52 (Honduran Cloud-Forest & Hardwood Lithograph Edition)
 *
 * Hand-carved tropical hardwood engraving meets botanical cloud-forest lithograph:
 * - Mahogany/espresso rosewood (#2A1812), quetzal emerald (#166143 / #228B5D),
 *   scarlet macaw vermilion (#C42C22), wing-tip cobalt (#1F4F8C), mist-jade (#4A8D76),
 *   cloud-forest slate (#3B4D56), orchid plum (#6E345A), mossy Copan limestone (#7C856C),
 *   weathered antique brass (#C49234), and warm parchment/ivory stock (#F5EFE0).
 * - Suit playability:
 *     Spades & Clubs -> deep rosewood-obsidian & quetzal-emerald ink
 *     Hearts & Diamonds -> scarlet macaw vermilion & amber-copper/cobalt ink
 */

export const LaTigraSuitGlyph: React.FC<{ suit: string; className?: string }> = ({
  suit,
  className = 'w-5 h-5',
}) => {
  switch (suit) {
    case 'Spades':
      // Deep espresso-rosewood & iridescent quetzal-emerald plume spade
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M12 2.2C9.5 6.4 4.2 10.1 4.2 14.3c0 2.6 2 4.3 4.3 4.3 1.5 0 2.6-.7 3.5-1.7.9 1 2 1.7 3.5 1.7 2.3 0 4.3-1.7 4.3-4.3 0-4.2-5.3-7.9-7.8-12.1Z"
            fill="#2A1812"
            stroke="#140A07"
            strokeWidth="0.9"
          />
          <path
            d="M12 4.6C10.5 7.7 7.1 10.6 7.1 13.7c0 1.3.9 2.2 2.1 2.2 1.1 0 2-.7 2.8-1.7.8 1 1.7 1.7 2.8 1.7 1.2 0 2.1-.9 2.1-2.2 0-3.1-3.4-6-4.9-9.1Z"
            fill="#176B4B"
            opacity="0.72"
          />
          <path
            d="M12 5.4V15.4 M9.4 10.4L12 8.8L14.6 10.4"
            fill="none"
            stroke="#E2B44F"
            strokeWidth="0.85"
            strokeLinecap="round"
            opacity="0.82"
          />
          <path d="M12 16.5L8.6 21.8h6.8L12 16.5Z" fill="#2A1812" stroke="#C49234" strokeWidth="0.45" />
        </svg>
      );
    case 'Hearts':
      // Scarlet macaw vermilion heart with golden feather & wing-tip cobalt accent
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M12 21.2C10.7 19.7 3.6 14.4 3.6 8.9 3.6 5.8 5.9 3.6 8.7 3.6c1.6 0 2.8.8 3.3 2 .5-1.2 1.7-2 3.3-2 2.8 0 5.1 2.2 5.1 5.3 0 5.5-7.1 10.8-8.4 12.3Z"
            fill="#C42C22"
            stroke="#7A1812"
            strokeWidth="0.9"
          />
          <path
            d="M6.4 8.7c0-1.7 1.1-2.8 2.4-2.8 1.1 0 2.1.7 3.2 2.2 1.1-1.5 2.1-2.2 3.2-2.2 1.3 0 2.4 1.1 2.4 2.8 0 2.9-3.2 6.3-5.6 8.8-2.4-2.5-5.6-5.9-5.6-8.8Z"
            fill="none"
            stroke="#E2B44F"
            strokeWidth="0.85"
            opacity="0.75"
          />
          <path d="M12 10.6L14 13L12 15.6L10 13Z" fill="#1F4F8C" opacity="0.82" />
          <circle cx="12" cy="13" r="0.9" fill="#E2B44F" />
        </svg>
      );
    case 'Clubs':
      // Quetzal-emerald & rosewood woodcut cloud-forest trefoil
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="7.5" r="4.1" fill="#166143" stroke="#2A1812" strokeWidth="0.95" />
          <circle cx="7.4" cy="13.2" r="4.0" fill="#166143" stroke="#2A1812" strokeWidth="0.95" />
          <circle cx="16.6" cy="13.2" r="4.0" fill="#166143" stroke="#2A1812" strokeWidth="0.95" />
          <circle cx="12" cy="11.6" r="2.2" fill="#2A1812" />
          <circle cx="12" cy="7.5" r="1.4" fill="none" stroke="#E2B44F" strokeWidth="0.7" opacity="0.75" />
          <circle cx="7.4" cy="13.2" r="1.35" fill="none" stroke="#E2B44F" strokeWidth="0.7" opacity="0.75" />
          <circle cx="16.6" cy="13.2" r="1.35" fill="none" stroke="#E2B44F" strokeWidth="0.7" opacity="0.75" />
          <path d="M12 14.3L8.8 21.6h6.4L12 14.3Z" fill="#2A1812" stroke="#C49234" strokeWidth="0.45" />
        </svg>
      );
    case 'Diamonds':
      // Copper-vermilion rain-prism & golden resin amber diamond with cobalt core
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            d="M12 2.2L20 12L12 21.8L4 12Z"
            fill="#C03E1F"
            stroke="#7D2310"
            strokeWidth="0.95"
          />
          <path d="M12 4.6L17.6 12L12 19.4L6.4 12Z" fill="none" stroke="#E2B44F" strokeWidth="0.9" opacity="0.88" />
          <path d="M12 7.5L15.1 12L12 16.5L8.9 12Z" fill="#E2B44F" opacity="0.85" />
          <path d="M12 9.8L13.5 12L12 14.2L10.5 12Z" fill="#1F4F8C" />
        </svg>
      );
    default:
      return null;
  }
};

/**
 * Tactile hardwood grain, mossy Copan corner step-frets, and mist-jade cloud-forest
 * canopy watermark behind every La Tigra pip card (2 through 10).
 */
export const LaTigraCanopyWatermark: React.FC<{ suit: string }> = ({ suit }) => {
  const isWarmSuit = suit === 'Hearts' || suit === 'Diamonds';
  const accentStroke = isWarmSuit ? '#C42C22' : '#176B4B';
  const railStroke = isWarmSuit ? '#B85A24' : '#3B4D56';

  return (
    <svg
      viewBox="0 0 176 248"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      {/* Subtle vertical mahogany & rosewood paper-block woodgrain tooth */}
      <g stroke="#5A2C1D" strokeWidth="0.45" opacity="0.09">
        <path d="M18 12 C20 82 16 164 18 236" fill="none" />
        <path d="M36 12 C34 86 38 160 36 236" fill="none" />
        <path d="M58 12 C60 92 56 154 58 236" fill="none" />
        <path d="M88 12 C86 84 90 166 88 236" fill="none" />
        <path d="M118 12 C116 90 120 158 118 236" fill="none" />
        <path d="M140 12 C142 82 138 164 140 236" fill="none" />
        <path d="M158 12 C156 86 160 160 158 236" fill="none" />
      </g>

      {/* Copán-inspired carved mossy limestone corner step-frets */}
      <g fill="none" stroke="#646D58" strokeWidth="0.95" opacity="0.34">
        <path d="M14 26 V14 H26 M17 24 V17 H24" />
        <path d="M162 26 V14 H150 M159 24 V17 H152" />
        <path d="M14 222 V234 H26 M17 224 V231 H24" />
        <path d="M162 222 V234 H150 M159 224 V231 H152" />
      </g>

      {/* Top & bottom weathered antique-brass hardwood rules with carved diamonds */}
      <g opacity="0.32">
        <line x1="34" y1="18" x2="142" y2="18" stroke={railStroke} strokeWidth="0.7" />
        <line x1="34" y1="230" x2="142" y2="230" stroke={railStroke} strokeWidth="0.7" />
        <path d="M84 18 L88 14.5 L92 18 L88 21.5 Z" fill="#C49234" />
        <path d="M84 230 L88 226.5 L92 230 L88 233.5 Z" fill="#C49234" />
      </g>

      {/* Faint mist-jade El Hatillo cloud-forest crest & fern frond watermark */}
      <g opacity="0.09" fill="none" stroke={accentStroke} strokeLinecap="round">
        <path d="M36 168 Q62 146 88 156 Q114 146 140 168" strokeWidth="1.2" />
        <path d="M44 176 Q70 162 88 168 Q106 162 132 176" strokeWidth="0.9" />
        <path d="M88 76 C84 102 84 146 88 172" strokeWidth="1" />
        <path d="M88 94 L74 86 M88 94 L102 86 M88 112 L72 104 M88 112 L104 104 M88 130 L74 122 M88 130 L102 122" strokeWidth="0.85" />
        <ellipse cx="88" cy="124" rx="44" ry="64" stroke="#646D58" strokeWidth="0.75" strokeDasharray="3 4" />
      </g>
    </svg>
  );
};

/**
 * Monumental bespoke Ace plates for La Tigra · Standard 52:
 *  - Spades: Resplendent Quetzal with impossibly long emerald-and-brass tail plumes
 *  - Hearts: Commanding Scarlet Macaw spreading vermilion, saffron & cobalt wings through orchids
 *  - Clubs: Stalking highland Jaguar (balam) emerging between mossy Copan limestone & giant ferns
 *  - Diamonds: Sun-pierced El Hatillo cloud-forest waterfall refracting golden amber & mist
 */
export const LaTigraAcePlateSvg: React.FC<{ suit: string; className?: string }> = ({
  suit,
  className = 'w-full h-full',
}) => {
  switch (suit) {
    case 'Spades':
      return (
        <svg viewBox="0 0 140 184" className={className} aria-hidden="true">
          {/* Cloud-forest mist & mahogany backdrop */}
          <rect x="4" y="4" width="132" height="176" rx="5" fill="#F2EBD9" stroke="#2A1812" strokeWidth="1.2" />
          <rect x="8" y="8" width="124" height="168" rx="3" fill="none" stroke="#C49234" strokeWidth="0.7" opacity="0.85" />

          {/* Drifting El Hatillo ridge mist layers */}
          <path d="M10 132 Q42 118 70 128 Q100 116 130 130 L130 172 L10 172 Z" fill="#3B4D56" opacity="0.16" />
          <path d="M10 146 Q46 136 78 144 Q108 136 130 146 L130 172 L10 172 Z" fill="#4A8D76" opacity="0.2" />

          {/* Towering mahogany & mossy oak branches */}
          <path d="M10 88 C32 82 54 76 74 78 C96 80 114 70 130 62" fill="none" stroke="#3E1E14" strokeWidth="6.5" strokeLinecap="round" />
          <path d="M10 88 C32 82 54 76 74 78 C96 80 114 70 130 62" fill="none" stroke="#6B3723" strokeWidth="2.4" strokeLinecap="round" />
          {/* Moss pads & hanging tree-fern fronds */}
          <path d="M22 83 Q34 75 46 79 M86 76 Q102 68 116 66" fill="none" stroke="#4A8D76" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M24 88 C20 108 26 126 36 142 M116 68 C122 92 116 116 104 134" fill="none" stroke="#166143" strokeWidth="1.6" />
          <path d="M23 102 L16 106 M23 114 L16 119 M27 126 L20 132 M118 84 L125 89 M116 98 L124 103 M112 114 L120 118" stroke="#228B5D" strokeWidth="1.2" />

          {/* Monumental carved hardwood & emerald spade framing */}
          <path
            d="M70 18 C54 44 26 65 26 91 C26 108 38 119 52 119 C60 119 66 115 70 109 C74 115 80 119 88 119 C102 119 114 108 114 91 C114 65 86 44 70 18 Z"
            fill="#2A1812"
            opacity="0.14"
            stroke="#2A1812"
            strokeWidth="1.2"
          />

          {/* Regal Resplendent Quetzal perched on the mahogany bough */}
          <g>
            {/* Impossibly long symmetrical emerald-and-brass twin tail plumes */}
            <path d="M67 84 C54 112 40 136 52 168" fill="none" stroke="#166143" strokeWidth="5.4" strokeLinecap="round" />
            <path d="M67 84 C54 112 40 136 52 168" fill="none" stroke="#28A06C" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M67 84 C54 112 40 136 52 168" fill="none" stroke="#E2B44F" strokeWidth="0.85" strokeLinecap="round" />

            <path d="M73 84 C86 112 100 136 88 168" fill="none" stroke="#166143" strokeWidth="5.4" strokeLinecap="round" />
            <path d="M73 84 C86 112 100 136 88 168" fill="none" stroke="#28A06C" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M73 84 C86 112 100 136 88 168" fill="none" stroke="#E2B44F" strokeWidth="0.85" strokeLinecap="round" />

            {/* White undertail coverts */}
            <path d="M66 83 L70 106 L74 83 Z" fill="#F5EFE0" stroke="#3B4D56" strokeWidth="0.6" />

            {/* Crimson breast & iridescent emerald mantle */}
            <ellipse cx="70" cy="68" rx="13" ry="16" fill="#C42C22" stroke="#2A1812" strokeWidth="0.85" />
            <path d="M57 62 C57 48 64 42 70 42 C76 42 83 48 83 62 C78 58 74 56 70 56 C66 56 62 58 57 62 Z" fill="#176B4B" stroke="#123C2B" strokeWidth="0.85" />
            {/* Folded emerald wings with gold sheen */}
            <path d="M56 62 C52 74 56 85 64 89 L64 66 Z" fill="#228B5D" stroke="#2A1812" strokeWidth="0.8" />
            <path d="M84 62 C88 74 84 85 76 89 L76 66 Z" fill="#228B5D" stroke="#2A1812" strokeWidth="0.8" />

            {/* Crested Quetzal head & golden beak */}
            <circle cx="70" cy="41" r="8.5" fill="#176B4B" stroke="#123C2B" strokeWidth="0.85" />
            <path d="M64 34 L67 27 L70 33 L73 26 L76 34" fill="#28A06C" stroke="#E2B44F" strokeWidth="0.7" />
            <path d="M77 40 L84 42 L77 44 Z" fill="#E2B44F" stroke="#2A1812" strokeWidth="0.55" />
            <circle cx="73" cy="39.5" r="1.4" fill="#1A0E0A" />
            <circle cx="73.4" cy="39.1" r="0.45" fill="#F5EFE0" />
          </g>

          {/* Carved Copán limestone footer band */}
          <path d="M22 170 H118" stroke="#646D58" strokeWidth="1" />
          <text x="70" y="166" textAnchor="middle" fontSize="6.4" fontFamily="serif" letterSpacing="1.8" fill="#2A1812" fontWeight="600">
            EL HATILLO · QUETZAL
          </text>
        </svg>
      );

    case 'Hearts':
      return (
        <svg viewBox="0 0 140 184" className={className} aria-hidden="true">
          <rect x="4" y="4" width="132" height="176" rx="5" fill="#F2EBD9" stroke="#7A1812" strokeWidth="1.2" />
          <rect x="8" y="8" width="124" height="168" rx="3" fill="none" stroke="#C49234" strokeWidth="0.75" opacity="0.85" />

          {/* Mist-laced orchid & heart cartouche */}
          <path
            d="M70 156 C58 142 18 106 18 67 C18 44 35 28 53 28 C62 28 67 33 70 40 C73 33 78 28 87 28 C105 28 122 44 122 67 C122 106 82 142 70 156 Z"
            fill="#C42C22"
            opacity="0.12"
            stroke="#C42C22"
            strokeWidth="1.15"
          />

          {/* Hanging wild orchid-plum blossoms in corners */}
          <g transform="translate(28, 36)">
            <ellipse cx="0" cy="-7" rx="3.4" ry="6" fill="#6E345A" stroke="#E2B44F" strokeWidth="0.55" />
            <ellipse cx="-6.5" cy="0" rx="5.5" ry="3" fill="#8B4673" stroke="#E2B44F" strokeWidth="0.55" />
            <ellipse cx="6.5" cy="0" rx="5.5" ry="3" fill="#8B4673" stroke="#E2B44F" strokeWidth="0.55" />
            <circle cx="0" cy="0" r="2.2" fill="#E2B44F" />
          </g>
          <g transform="translate(112, 36)">
            <ellipse cx="0" cy="-7" rx="3.4" ry="6" fill="#6E345A" stroke="#E2B44F" strokeWidth="0.55" />
            <ellipse cx="-6.5" cy="0" rx="5.5" ry="3" fill="#8B4673" stroke="#E2B44F" strokeWidth="0.55" />
            <ellipse cx="6.5" cy="0" rx="5.5" ry="3" fill="#8B4673" stroke="#E2B44F" strokeWidth="0.55" />
            <circle cx="0" cy="0" r="2.2" fill="#E2B44F" />
          </g>

          {/* Commanding Scarlet Macaw (Guacamaya Roja) spreading full tricolor wings */}
          <g>
            {/* Left wing: scarlet shoulder, saffron covert band, wing-tip cobalt primaries */}
            <path d="M64 78 C46 52 24 46 14 58 C24 72 34 86 58 92 Z" fill="#C42C22" stroke="#5A1510" strokeWidth="0.85" />
            <path d="M52 72 C36 62 24 62 18 68 C28 78 38 86 54 88 Z" fill="#E2B44F" stroke="#7D4C12" strokeWidth="0.6" />
            <path d="M44 82 C30 82 20 84 16 92 C28 96 42 96 56 93 Z" fill="#1F4F8C" stroke="#132F56" strokeWidth="0.7" />

            {/* Right wing: mirrored tricolor sweep */}
            <path d="M76 78 C94 52 116 46 126 58 C116 72 106 86 82 92 Z" fill="#C42C22" stroke="#5A1510" strokeWidth="0.85" />
            <path d="M88 72 C104 62 116 62 122 68 C112 78 102 86 86 88 Z" fill="#E2B44F" stroke="#7D4C12" strokeWidth="0.6" />
            <path d="M96 82 C110 82 120 84 124 92 C112 96 98 96 84 93 Z" fill="#1F4F8C" stroke="#132F56" strokeWidth="0.7" />

            {/* Sweeping scarlet & cobalt tail feathers */}
            <path d="M66 96 L58 152 L66 146 L70 158 L74 146 L82 152 L74 96 Z" fill="#C42C22" stroke="#5A1510" strokeWidth="0.8" />
            <path d="M68 106 L64 148 L70 154 L76 148 L72 106 Z" fill="#1F4F8C" opacity="0.82" />

            {/* Scarlet body & white facial patch with hooked ivory-charcoal beak */}
            <ellipse cx="70" cy="84" rx="11" ry="17" fill="#C82E24" stroke="#5A1510" strokeWidth="0.85" />
            <circle cx="70" cy="60" r="9.5" fill="#C82E24" stroke="#5A1510" strokeWidth="0.85" />
            <ellipse cx="73" cy="60" rx="5.2" ry="4" fill="#F5EFE0" stroke="#7A1812" strokeWidth="0.5" />
            <circle cx="72.5" cy="59.5" r="1.4" fill="#1A0E0A" />
            <path d="M78 58 C86 58 88 65 83 70 C81 66 79 64 76 64 Z" fill="#F2E6CE" stroke="#2A1812" strokeWidth="0.8" />
            <path d="M77 64 C81 64 82 67 80 69 C78 68 77 67 76 65 Z" fill="#2A1812" />
          </g>

          {/* Lower bromeliad & mist ribbon */}
          <path d="M22 142 Q46 130 58 144 M118 142 Q94 130 82 144" fill="none" stroke="#176B4B" strokeWidth="1.8" strokeLinecap="round" />
          <text x="70" y="168" textAnchor="middle" fontSize="6.4" fontFamily="serif" letterSpacing="1.6" fill="#7A1812" fontWeight="600">
            GUACAMAYA ROJA
          </text>
        </svg>
      );

    case 'Clubs':
      return (
        <svg viewBox="0 0 140 184" className={className} aria-hidden="true">
          <rect x="4" y="4" width="132" height="176" rx="5" fill="#F2EBD9" stroke="#166143" strokeWidth="1.2" />
          <rect x="8" y="8" width="124" height="168" rx="3" fill="none" stroke="#C49234" strokeWidth="0.7" opacity="0.85" />

          {/* Carved mossy Copán limestone arch framing */}
          <path
            d="M16 154 V34 L28 22 H112 L124 34 V154"
            fill="none"
            stroke="#646D58"
            strokeWidth="5"
          />
          <path
            d="M16 154 V34 L28 22 H112 L124 34 V154"
            fill="none"
            stroke="#A4AE92"
            strokeWidth="1.4"
            strokeDasharray="6 4"
          />
          {/* Carved Copán glyph blocks along top lintel */}
          <g fill="#7C856C" stroke="#2A1812" strokeWidth="0.65">
            <rect x="34" y="17" width="14" height="11" rx="1.5" />
            <rect x="53" y="17" width="14" height="11" rx="1.5" />
            <rect x="73" y="17" width="14" height="11" rx="1.5" />
            <rect x="92" y="17" width="14" height="11" rx="1.5" />
          </g>

          {/* Giant cloud-forest tree ferns flanking the ravine */}
          <g stroke="#166143" strokeLinecap="round" fill="none">
            <path d="M18 148 C22 114 34 86 52 68" strokeWidth="2.4" />
            <path d="M122 148 C118 114 106 86 88 68" strokeWidth="2.4" />
            <path d="M24 128 L40 120 M28 112 L46 105 M35 96 L52 90 M116 128 L100 120 M112 112 L94 105 M105 96 L88 90" stroke="#228B5D" strokeWidth="1.5" />
          </g>

          {/* Subtle club halo behind the Jaguar */}
          <g fill="#166143" opacity="0.16">
            <circle cx="70" cy="64" r="22" />
            <circle cx="48" cy="94" r="20" />
            <circle cx="92" cy="94" r="20" />
          </g>

          {/* Stalking Highland Jaguar (Balam) portrait emerging through mist & ferns */}
          <g>
            {/* Broad amber-ochre shoulders & paws stepping forward */}
            <path d="M36 146 C38 118 52 104 70 104 C88 104 102 118 104 146 Z" fill="#C48A2C" stroke="#2A1812" strokeWidth="1.1" />
            {/* Jaguar coat rosettes */}
            <g fill="none" stroke="#2A1812" strokeWidth="1.15">
              <circle cx="49" cy="126" r="4" />
              <circle cx="91" cy="126" r="4" />
              <circle cx="58" cy="138" r="3.5" />
              <circle cx="82" cy="138" r="3.5" />
              <circle cx="70" cy="122" r="3.2" />
            </g>
            <g fill="#2A1812">
              <circle cx="49" cy="126" r="1.1" />
              <circle cx="91" cy="126" r="1.1" />
              <circle cx="58" cy="138" r="1" />
              <circle cx="82" cy="138" r="1" />
            </g>

            {/* Jaguar head, rounded ears, piercing emerald-gold eyes & muzzle */}
            <path d="M46 72 L42 54 L56 60 Q70 54 84 60 L98 54 L94 72 C98 86 90 104 70 106 C50 104 42 86 46 72 Z" fill="#D59A38" stroke="#2A1812" strokeWidth="1.15" />
            <path d="M46 58 L52 61 L48 66 Z M94 58 L88 61 L92 66 Z" fill="#2A1812" />
            {/* Forehead rosettes & brow markings */}
            <path d="M62 64 L65 71 M78 64 L75 71 M70 62 V70" stroke="#2A1812" strokeWidth="1.2" strokeLinecap="round" />
            {/* Piercing quetzal-gold eyes */}
            <ellipse cx="59" cy="79" rx="4.5" ry="2.8" fill="#176B4B" stroke="#2A1812" strokeWidth="0.9" />
            <ellipse cx="81" cy="79" rx="4.5" ry="2.8" fill="#176B4B" stroke="#2A1812" strokeWidth="0.9" />
            <circle cx="59.2" cy="79" r="1.5" fill="#1A0E0A" />
            <circle cx="80.8" cy="79" r="1.5" fill="#1A0E0A" />
            <circle cx="58.4" cy="78.3" r="0.6" fill="#F5EFE0" />
            <circle cx="80" cy="78.3" r="0.6" fill="#F5EFE0" />
            {/* Cream muzzle & dark nose */}
            <ellipse cx="70" cy="94" rx="12" ry="8.5" fill="#F1E5CB" stroke="#2A1812" strokeWidth="0.8" />
            <path d="M65 89 H75 L70 94.5 Z" fill="#2A1812" />
            <path d="M70 94.5 V98 M64 98 Q67 101 70 98 Q73 101 76 98" fill="none" stroke="#2A1812" strokeWidth="0.9" strokeLinecap="round" />
            {/* Whisker dots */}
            <circle cx="62" cy="94" r="0.8" fill="#2A1812" />
            <circle cx="65" cy="96" r="0.8" fill="#2A1812" />
            <circle cx="78" cy="94" r="0.8" fill="#2A1812" />
            <circle cx="75" cy="96" r="0.8" fill="#2A1812" />
          </g>

          <text x="70" y="168" textAnchor="middle" fontSize="6.4" fontFamily="serif" letterSpacing="1.8" fill="#166143" fontWeight="600">
            BALAM · LA TIGRA
          </text>
        </svg>
      );

    case 'Diamonds':
      return (
        <svg viewBox="0 0 140 184" className={className} aria-hidden="true">
          <rect x="4" y="4" width="132" height="176" rx="5" fill="#F2EBD9" stroke="#7D2310" strokeWidth="1.2" />
          <rect x="8" y="8" width="124" height="168" rx="3" fill="none" stroke="#C49234" strokeWidth="0.75" opacity="0.85" />

          {/* Carved hardwood diamond geometry framing El Hatillo waterfall */}
          <path d="M70 16 L124 92 L70 164 L16 92 Z" fill="#3B4D56" opacity="0.14" stroke="#5A2C1D" strokeWidth="1.4" />
          <path d="M70 24 L116 92 L70 156 L24 92 Z" fill="none" stroke="#C49234" strokeWidth="0.95" />

          {/* Volcanic highland ridges & mossy cliff faces */}
          <path d="M24 92 L48 54 L64 70 L64 136 L24 92 Z" fill="#3B4D56" opacity="0.72" />
          <path d="M116 92 L92 54 L76 70 L76 136 L116 92 Z" fill="#2F463D" opacity="0.76" />

          {/* Sun shafts breaking through cloud-forest fog */}
          <g opacity="0.48">
            <path d="M70 24 L42 108 L54 114 L70 24 Z" fill="#E2B44F" />
            <path d="M70 24 L86 114 L98 108 L70 24 Z" fill="#E2B44F" />
            <path d="M70 24 L62 128 L78 128 L70 24 Z" fill="#F5D57A" />
          </g>

          {/* El Hatillo cloud-forest waterfall cascade */}
          <path d="M62 66 C60 88 58 112 56 138 H84 C82 112 80 88 78 66 Z" fill="#7AAFA0" opacity="0.85" />
          <path d="M66 66 V138 M70 64 V142 M74 66 V138" stroke="#F5EFE0" strokeWidth="1.35" strokeDasharray="7 3" />
          {/* Mist clouds at plunge pool */}
          <ellipse cx="70" cy="138" rx="22" ry="7.5" fill="#F5EFE0" opacity="0.88" stroke="#4A8D76" strokeWidth="0.75" />

          {/* Central refracted golden resin/amber rain prism */}
          <g transform="translate(70, 90)">
            <path d="M0 -24 L17 0 L0 24 L-17 0 Z" fill="#C03E1F" stroke="#5A1510" strokeWidth="1" />
            <path d="M0 -18 L12.5 0 L0 18 L-12.5 0 Z" fill="#E2B44F" stroke="#F5EFE0" strokeWidth="0.75" />
            <path d="M0 -9 L6 0 L0 9 L-6 0 Z" fill="#1F4F8C" />
            <circle cx="0" cy="0" r="2.2" fill="#F5EFE0" />
          </g>

          {/* Falling golden liquidambar resin droplets */}
          <path d="M36 62 Q39 68 36 71 Q33 68 36 62 Z M104 62 Q107 68 104 71 Q101 68 104 62 Z" fill="#E2B44F" stroke="#7D4C12" strokeWidth="0.6" />

          <text x="70" y="168" textAnchor="middle" fontSize="6.4" fontFamily="serif" letterSpacing="1.6" fill="#7D2310" fontWeight="600">
            CASCADA · EL HATILLO
          </text>
        </svg>
      );

    default:
      return null;
  }
};

interface LaTigraCourtSpec {
  title: string;
  accent: string;
  secondary: string;
  cloak: string;
  skin: string;
  crown: 'hat' | 'plumage' | 'carved' | 'hood' | 'moss' | 'diadem';
  prop: 'gouge' | 'fern' | 'tablet' | 'morpho' | 'orchid' | 'macaw' | 'whistle' | 'danto' | 'balam' | 'amber' | 'prism' | 'staff';
  bearded?: boolean;
}

const LA_TIGRA_COURTS: Record<string, LaTigraCourtSpec> = {
  'ltg-spades-j': {
    title: 'TIMBERMAN',
    accent: '#176B4B',
    secondary: '#C49234',
    cloak: '#4E2618',
    skin: '#C89268',
    crown: 'hat',
    prop: 'gouge',
  },
  'ltg-spades-q': {
    title: 'BOTANIST',
    accent: '#228B5D',
    secondary: '#7AAFA0',
    cloak: '#2B3E3A',
    skin: '#D19F76',
    crown: 'diadem',
    prop: 'fern',
  },
  'ltg-spades-k': {
    title: 'MASTER CARVER',
    accent: '#166143',
    secondary: '#C49234',
    cloak: '#2A1812',
    skin: '#BD865E',
    crown: 'carved',
    prop: 'tablet',
    bearded: true,
  },
  'ltg-hearts-j': {
    title: 'MORPHO SCOUT',
    accent: '#1F4F8C',
    secondary: '#C42C22',
    cloak: '#8F261E',
    skin: '#C9936B',
    crown: 'plumage',
    prop: 'morpho',
  },
  'ltg-hearts-q': {
    title: 'ORCHID KEEPER',
    accent: '#6E345A',
    secondary: '#E2B44F',
    cloak: '#A82921',
    skin: '#D2A078',
    crown: 'diadem',
    prop: 'orchid',
  },
  'ltg-hearts-k': {
    title: 'MACAW WARDEN',
    accent: '#C42C22',
    secondary: '#1F4F8C',
    cloak: '#5A1B16',
    skin: '#BE8760',
    crown: 'plumage',
    prop: 'macaw',
    bearded: true,
  },
  'ltg-clubs-j': {
    title: 'EL DUENDE',
    accent: '#228B5D',
    secondary: '#E2B44F',
    cloak: '#1E4C37',
    skin: '#C59A72',
    crown: 'hat',
    prop: 'whistle',
  },
  'ltg-clubs-q': {
    title: 'RAVINE GUARDIAN',
    accent: '#4A8D76',
    secondary: '#8F957D',
    cloak: '#184434',
    skin: '#CC9870',
    crown: 'moss',
    prop: 'danto',
  },
  'ltg-clubs-k': {
    title: 'EL SISIMITE',
    accent: '#166143',
    secondary: '#C48A2C',
    cloak: '#2D211A',
    skin: '#9C6B49',
    crown: 'moss',
    prop: 'balam',
    bearded: true,
  },
  'ltg-diamonds-j': {
    title: 'AMBER GATHERER',
    accent: '#E2B44F',
    secondary: '#C03E1F',
    cloak: '#7D351A',
    skin: '#C9926A',
    crown: 'hood',
    prop: 'amber',
  },
  'ltg-diamonds-q': {
    title: 'CANOPY SEER',
    accent: '#1F4F8C',
    secondary: '#E2B44F',
    cloak: '#6E345A',
    skin: '#D19F77',
    crown: 'diadem',
    prop: 'prism',
  },
  'ltg-diamonds-k': {
    title: 'RIDGE STEWARD',
    accent: '#C49234',
    secondary: '#3B4D56',
    cloak: '#4E2417',
    skin: '#BD865D',
    crown: 'carved',
    prop: 'staff',
    bearded: true,
  },
};

/**
 * Twelve distinct cloud-forest court portraits for La Tigra · Standard 52,
 * framed in mossy Copan limestone, carved mahogany grain, and botanical foliage.
 */
export const LaTigraCourtPlateSvg: React.FC<{ card: PlayingCard; className?: string }> = ({
  card,
  className = 'w-full h-full',
}) => {
  const spec = LA_TIGRA_COURTS[card.id] ?? LA_TIGRA_COURTS['ltg-spades-k'];
  const isWarm = card.suit === 'Hearts' || card.suit === 'Diamonds';
  const frameStroke = isWarm ? '#7D2310' : '#2A1812';

  return (
    <svg viewBox="0 0 132 174" className={className} aria-hidden="true">
      {/* Warm lithograph ground & carved mahogany frame */}
      <rect x="3" y="3" width="126" height="168" rx="4.5" fill="#F2EBD9" stroke={frameStroke} strokeWidth="1.2" />
      <rect x="7" y="7" width="118" height="160" rx="2.5" fill="none" stroke="#C49234" strokeWidth="0.7" opacity="0.85" />

      {/* Mossy Copán-inspired limestone arch */}
      <path d="M13 152 V36 Q13 15 34 15 H98 Q119 15 119 36 V152" fill="#3B4D56" opacity="0.12" stroke="#646D58" strokeWidth="2.4" />
      <path d="M18 148 V39 Q18 21 36 21 H96 Q114 21 114 39 V148" fill="none" stroke="#C49234" strokeWidth="0.65" strokeDasharray="4 3" />

      {/* Swirling cloud-forest mist & rainforest canopy silhouette */}
      <path d="M16 110 Q42 98 66 106 Q92 96 116 108 V148 H16 Z" fill="#4A8D76" opacity="0.18" />
      <path d="M16 56 Q34 44 50 54 M116 56 Q98 44 82 54" fill="none" stroke="#176B4B" strokeWidth="1.6" opacity="0.45" />

      {/* Mantle / shoulders with hardwood engraving hatch */}
      <path
        d="M22 150 C24 114 40 98 66 98 C92 98 108 114 110 150 Z"
        fill={spec.cloak}
        stroke="#1C0E0A"
        strokeWidth="1.05"
      />
      {/* Woven/embroidered collar & brass lapel */}
      <path d="M46 101 L66 122 L86 101" fill="none" stroke="#E2B44F" strokeWidth="1.8" />
      <path d="M52 104 L66 116 L80 104" fill="none" stroke={spec.accent} strokeWidth="2.6" />
      <path d="M32 132 L46 120 M100 132 L86 120" stroke="#E2B44F" strokeWidth="0.75" opacity="0.45" />

      {/* Neck & expressive woodcut portrait head */}
      <rect x="59" y="84" width="14" height="17" rx="4" fill={spec.skin} stroke="#2A1812" strokeWidth="0.75" />
      <ellipse cx="66" cy="69" rx="16.5" ry="19.5" fill={spec.skin} stroke="#2A1812" strokeWidth="1" />

      {/* Hair framing */}
      <path d="M49 67 C48 48 56 44 66 44 C76 44 84 48 83 67 C80 56 74 53 66 53 C58 53 52 56 49 67 Z" fill="#23140E" />

      {/* Facial features */}
      <path d="M56 64 Q60 62 63 64 M69 64 Q72 62 76 64" fill="none" stroke="#2A1812" strokeWidth="1" strokeLinecap="round" />
      <circle cx="60" cy="67.5" r="1.4" fill="#1C0E0A" />
      <circle cx="72" cy="67.5" r="1.4" fill="#1C0E0A" />
      <path d="M66 67 V73.5 Q68 74.5 69 73.5" fill="none" stroke="#5A331F" strokeWidth="0.85" strokeLinecap="round" />
      {spec.bearded ? (
        <path d="M53 76 C55 88 61 92 66 92 C71 92 77 88 79 76 C74 80 70 81 66 81 C62 81 58 80 53 76 Z" fill="#2A1A13" stroke="#180D09" strokeWidth="0.65" />
      ) : (
        <path d="M61.5 78.5 Q66 81.2 70.5 78.5" fill="none" stroke="#6E2E22" strokeWidth="1" strokeLinecap="round" />
      )}

      {/* Character-specific headgear / crown */}
      {spec.crown === 'hat' && (
        <g>
          <ellipse cx="66" cy="51" rx="28" ry="6.5" fill="#4E2A1A" stroke="#23140E" strokeWidth="0.9" />
          <path d="M50 51 C52 37 58 33 66 33 C74 33 80 37 82 51 Z" fill="#6B3A24" stroke="#23140E" strokeWidth="0.9" />
          <path d="M51 47 H81" stroke={spec.accent} strokeWidth="2.4" />
        </g>
      )}
      {spec.crown === 'plumage' && (
        <g>
          <path d="M46 53 C44 34 56 26 66 24 C76 26 88 34 86 53" fill="none" stroke={spec.accent} strokeWidth="4.2" strokeLinecap="round" />
          <path d="M50 50 C52 36 60 30 66 29 C72 30 80 36 82 50" fill="none" stroke="#E2B44F" strokeWidth="1.5" strokeLinecap="round" />
          <rect x="49" y="47" width="34" height="6" rx="2" fill="#2A1812" stroke="#E2B44F" strokeWidth="0.8" />
        </g>
      )}
      {spec.crown === 'carved' && (
        <g>
          <path d="M48 51 L51 34 L59 41 L66 30 L73 41 L81 34 L84 51 Z" fill="#7C856C" stroke="#2A1812" strokeWidth="0.9" />
          <circle cx="66" cy="43" r="3" fill="#E2B44F" stroke="#2A1812" strokeWidth="0.6" />
        </g>
      )}
      {spec.crown === 'diadem' && (
        <g>
          <path d="M48 53 Q66 39 84 53" fill="none" stroke="#E2B44F" strokeWidth="2.2" />
          <path d="M66 39 L70 46 L66 51 L62 46 Z" fill={spec.accent} stroke="#E2B44F" strokeWidth="0.7" />
          <circle cx="55" cy="48" r="2.2" fill={spec.secondary} />
          <circle cx="77" cy="48" r="2.2" fill={spec.secondary} />
        </g>
      )}
      {spec.crown === 'moss' && (
        <g>
          <path d="M45 55 C44 38 55 31 66 31 C77 31 88 38 87 55" fill="none" stroke="#228B5D" strokeWidth="5" strokeLinecap="round" />
          <path d="M48 52 C52 38 60 35 66 35 C72 35 80 38 84 52" fill="none" stroke="#7C856C" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="66" cy="36" r="3.2" fill="#C42C22" stroke="#E2B44F" strokeWidth="0.7" />
        </g>
      )}
      {spec.crown === 'hood' && (
        <path d="M43 76 C41 44 52 33 66 33 C80 33 91 44 89 76 C84 54 78 46 66 46 C54 46 48 54 43 76 Z" fill={spec.cloak} stroke="#E2B44F" strokeWidth="0.85" />
      )}

      {/* Bespoke regional prop in lower-right foreground */}
      {spec.prop === 'gouge' && (
        <g transform="translate(96, 122) rotate(18)">
          <rect x="-3" y="-22" width="6" height="24" rx="1.5" fill="#7A3E26" stroke="#2A1812" strokeWidth="0.75" />
          <path d="M-2.5 -22 L0 -34 L2.5 -22 Z" fill="#B5BDC0" stroke="#2A1812" strokeWidth="0.7" />
        </g>
      )}
      {spec.prop === 'fern' && (
        <g transform="translate(98, 124)" stroke="#228B5D" fill="none" strokeLinecap="round">
          <path d="M0 18 C-4 4 2 -10 10 -22" strokeWidth="1.8" />
          <path d="M-2 8 L-9 4 M-1 -2 L-8 -6 M2 -11 L-5 -15 M1 2 L9 -2 M4 -8 L11 -12" strokeWidth="1.25" />
        </g>
      )}
      {spec.prop === 'tablet' && (
        <g transform="translate(98, 124)">
          <rect x="-12" y="-15" width="24" height="30" rx="2" fill="#7C856C" stroke="#2A1812" strokeWidth="0.9" />
          <path d="M-7 -8 H7 M-7 0 H7 M-7 8 H7 M0 -8 V8" stroke="#E2B44F" strokeWidth="0.9" />
        </g>
      )}
      {spec.prop === 'morpho' && (
        <g transform="translate(98, 118)">
          <path d="M0 0 C-10 -12 -18 -6 -14 4 C-10 10 -4 8 0 2 Z" fill="#1F4F8C" stroke="#132F56" strokeWidth="0.8" />
          <path d="M0 0 C10 -12 18 -6 14 4 C10 10 4 8 0 2 Z" fill="#2A6EC2" stroke="#132F56" strokeWidth="0.8" />
          <line x1="0" y1="-6" x2="0" y2="8" stroke="#1A0E0A" strokeWidth="1.4" />
        </g>
      )}
      {spec.prop === 'orchid' && (
        <g transform="translate(98, 120)">
          <ellipse cx="0" cy="-9" rx="4" ry="7" fill="#6E345A" stroke="#E2B44F" strokeWidth="0.65" />
          <ellipse cx="-8" cy="0" rx="7" ry="3.8" fill="#8B4673" stroke="#E2B44F" strokeWidth="0.65" />
          <ellipse cx="8" cy="0" rx="7" ry="3.8" fill="#8B4673" stroke="#E2B44F" strokeWidth="0.65" />
          <circle cx="0" cy="0" r="2.8" fill="#E2B44F" />
        </g>
      )}
      {spec.prop === 'macaw' && (
        <g transform="translate(98, 122)">
          <ellipse cx="0" cy="0" rx="7" ry="12" fill="#C42C22" stroke="#5A1510" strokeWidth="0.8" />
          <path d="M-4 4 L4 4 L2 14 L-2 14 Z" fill="#1F4F8C" />
          <path d="M-5 -2 L5 -2 L4 3 L-4 3 Z" fill="#E2B44F" />
          <circle cx="0" cy="-12" r="5" fill="#C42C22" stroke="#5A1510" strokeWidth="0.7" />
          <path d="M4 -13 L9 -11 L5 -8 Z" fill="#F5EFE0" stroke="#2A1812" strokeWidth="0.6" />
        </g>
      )}
      {spec.prop === 'whistle' && (
        <g transform="translate(98, 124) rotate(-28)">
          <rect x="-3" y="-16" width="6" height="28" rx="2.5" fill="#7A3E26" stroke="#E2B44F" strokeWidth="0.8" />
          <circle cx="0" cy="-6" r="1.4" fill="#E2B44F" />
          <circle cx="0" cy="2" r="1.4" fill="#E2B44F" />
        </g>
      )}
      {spec.prop === 'danto' && (
        <g transform="translate(97, 126)">
          <ellipse cx="0" cy="2" rx="12" ry="8.5" fill="#463D37" stroke="#1E1814" strokeWidth="0.85" />
          <path d="M-11 2 C-16 4 -17 9 -13 10 C-10 10 -8 7 -8 4 Z" fill="#5A5049" stroke="#1E1814" strokeWidth="0.7" />
          <circle cx="-6" cy="-1" r="1.2" fill="#F5EFE0" />
        </g>
      )}
      {spec.prop === 'balam' && (
        <g transform="translate(97, 124)">
          <circle cx="0" cy="0" r="11" fill="#C48A2C" stroke="#2A1812" strokeWidth="0.9" />
          <circle cx="-4" cy="-2" r="1.6" fill="#176B4B" />
          <circle cx="4" cy="-2" r="1.6" fill="#176B4B" />
          <path d="M-3 4 H3 L0 7 Z" fill="#2A1812" />
        </g>
      )}
      {spec.prop === 'amber' && (
        <g transform="translate(98, 122)">
          <path d="M0 -14 Q10 -2 10 6 A10 10 0 1 1 -10 6 Q-10 -2 0 -14 Z" fill="#E2B44F" stroke="#7D4C12" strokeWidth="0.9" />
          <path d="M-3 2 Q0 -4 3 2" fill="none" stroke="#F5EFE0" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      )}
      {spec.prop === 'prism' && (
        <g transform="translate(98, 122)">
          <path d="M0 -14 L11 0 L0 14 L-11 0 Z" fill="#1F4F8C" stroke="#E2B44F" strokeWidth="1" />
          <path d="M0 -7 L5.5 0 L0 7 L-5.5 0 Z" fill="#E2B44F" />
        </g>
      )}
      {spec.prop === 'staff' && (
        <g transform="translate(98, 120)">
          <line x1="0" y1="-26" x2="0" y2="22" stroke="#5A2C1D" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M0 -30 L6 -23 L0 -16 L-6 -23 Z" fill="#E2B44F" stroke="#2A1812" strokeWidth="0.7" />
        </g>
      )}

      {/* Lower banner plate */}
      <rect x="16" y="146" width="100" height="16" rx="2" fill="#2A1812" stroke="#C49234" strokeWidth="0.75" />
      <text
        x="66"
        y="156.8"
        textAnchor="middle"
        fontSize="6.5"
        fontFamily="serif"
        letterSpacing="1.4"
        fill="#F5EFE0"
        fontWeight="600"
      >
        {spec.title}
      </text>
    </svg>
  );
};

/**
 * Two bespoke deck Jokers for La Tigra · Standard 52:
 *  - Grand (1): El Mono Araña (Canopy Acrobat swinging through orchids & mahogany bells)
 *  - Harlequin (2): El Colibrí Esmeralda (Honduran Emerald Hummingbird in golden rain-prism halo)
 */
export const LaTigraJokerPlateSvg: React.FC<{ variant: 'grand' | 'harlequin'; className?: string }> = ({
  variant,
  className = 'w-full h-full',
}) => {
  if (variant === 'grand') {
    return (
      <svg viewBox="0 0 140 184" className={className} aria-hidden="true">
        <rect x="4" y="4" width="132" height="176" rx="5" fill="#F2EBD9" stroke="#2A1812" strokeWidth="1.25" />
        <rect x="8" y="8" width="124" height="168" rx="3" fill="none" stroke="#C49234" strokeWidth="0.75" />

        {/* Canopy vines & swinging loop */}
        <path d="M12 36 Q70 58 128 32" fill="none" stroke="#166143" strokeWidth="3" strokeLinecap="round" />
        <path d="M18 46 Q42 86 24 134 M122 44 Q100 84 116 134" fill="none" stroke="#4A8D76" strokeWidth="1.4" opacity="0.65" />

        {/* Hanging scarlet & brass canopy bells */}
        <path d="M36 45 V62 M104 43 V60" stroke="#C49234" strokeWidth="1" />
        <circle cx="36" cy="64" r="4.2" fill="#E2B44F" stroke="#5A2C1D" strokeWidth="0.8" />
        <circle cx="104" cy="62" r="4.2" fill="#C42C22" stroke="#5A2C1D" strokeWidth="0.8" />

        {/* Playful Spider Monkey (El Mono Araña) swinging by prehensile tail */}
        <g>
          {/* Prehensile tail coiled onto vine */}
          <path d="M70 46 C76 44 82 54 78 68 C75 78 72 86 70 92" fill="none" stroke="#3B2016" strokeWidth="4.2" strokeLinecap="round" />
          {/* Limbs & acrobatic torso */}
          <path d="M68 90 C54 80 42 86 36 102 M72 90 C86 80 98 86 104 102" fill="none" stroke="#3B2016" strokeWidth="4.6" strokeLinecap="round" />
          <path d="M66 108 C56 122 48 134 52 146 M74 108 C84 122 92 134 88 146" fill="none" stroke="#3B2016" strokeWidth="4.6" strokeLinecap="round" />
          <ellipse cx="70" cy="100" rx="11" ry="15" fill="#4A271B" stroke="#1D0E09" strokeWidth="0.9" />
          {/* Expressive masked face */}
          <circle cx="70" cy="86" r="9.5" fill="#3B2016" stroke="#1D0E09" strokeWidth="0.9" />
          <ellipse cx="70" cy="87" rx="6.2" ry="5.2" fill="#C8936A" />
          <circle cx="67.5" cy="86" r="1.3" fill="#1A0E0A" />
          <circle cx="72.5" cy="86" r="1.3" fill="#1A0E0A" />
          <path d="M67 90 Q70 92.2 73 90" fill="none" stroke="#4A271B" strokeWidth="0.85" strokeLinecap="round" />
        </g>

        {/* Blue morpho butterfly dancing below */}
        <g transform="translate(70, 134)">
          <path d="M0 0 C-10 -10 -16 -4 -12 4 C-8 9 -3 6 0 2 Z" fill="#1F4F8C" stroke="#132F56" strokeWidth="0.7" />
          <path d="M0 0 C10 -10 16 -4 12 4 C8 9 3 6 0 2 Z" fill="#2B72C7" stroke="#132F56" strokeWidth="0.7" />
        </g>

        <text x="70" y="166" textAnchor="middle" fontSize="6.4" fontFamily="serif" letterSpacing="1.6" fill="#2A1812" fontWeight="600">
          EL MONO ARAÑA
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 140 184" className={className} aria-hidden="true">
      <rect x="4" y="4" width="132" height="176" rx="5" fill="#F2EBD9" stroke="#166143" strokeWidth="1.25" />
      <rect x="8" y="8" width="124" height="168" rx="3" fill="none" stroke="#C49234" strokeWidth="0.75" />

      {/* Golden cloud-forest rain-prism halo */}
      <circle cx="70" cy="86" r="44" fill="#E2B44F" opacity="0.16" stroke="#C49234" strokeWidth="1.1" strokeDasharray="5 3" />
      <path d="M70 34 L112 86 L70 138 L28 86 Z" fill="none" stroke="#1F4F8C" strokeWidth="0.95" opacity="0.55" />

      {/* Hanging orchid-plum flower below right */}
      <g transform="translate(104, 114)">
        <ellipse cx="0" cy="-9" rx="4.2" ry="7.2" fill="#6E345A" stroke="#E2B44F" strokeWidth="0.6" />
        <ellipse cx="-8" cy="0" rx="7" ry="3.8" fill="#8B4673" stroke="#E2B44F" strokeWidth="0.6" />
        <ellipse cx="8" cy="0" rx="7" ry="3.8" fill="#8B4673" stroke="#E2B44F" strokeWidth="0.6" />
        <circle cx="0" cy="0" r="2.6" fill="#E2B44F" />
      </g>

      {/* Iridescent Honduran Emerald Hummingbird hovering mid-flash */}
      <g transform="translate(64, 84)">
        {/* Sweeping blurred emerald & cobalt wings */}
        <path d="M-4 -4 C-28 -34 -44 -20 -32 -2 C-22 8 -10 6 -2 2 Z" fill="#176B4B" stroke="#103E2C" strokeWidth="0.85" />
        <path d="M2 -6 C-10 -38 14 -44 18 -20 C18 -8 10 -2 4 0 Z" fill="#228B5D" stroke="#103E2C" strokeWidth="0.85" />
        <path d="M-12 -14 C-24 -22 -30 -16 -24 -6" fill="none" stroke="#E2B44F" strokeWidth="1.1" opacity="0.78" />
        {/* Tail feathers */}
        <path d="M-8 8 L-28 24 L-18 28 L-4 14 Z" fill="#1F4F8C" stroke="#10294C" strokeWidth="0.8" />
        {/* Iridescent body & long needle bill reaching toward orchid */}
        <ellipse cx="2" cy="4" rx="13" ry="8" transform="rotate(-22 2 4)" fill="#228B5D" stroke="#103E2C" strokeWidth="0.9" />
        <ellipse cx="6" cy="5" rx="6" ry="4" transform="rotate(-22 6 5)" fill="#7AAFA0" opacity="0.7" />
        <circle cx="14" cy="-4" r="6.2" fill="#176B4B" stroke="#103E2C" strokeWidth="0.85" />
        <circle cx="15.8" cy="-5.2" r="1.2" fill="#1A0E0A" />
        <circle cx="16.2" cy="-5.6" r="0.4" fill="#F5EFE0" />
        <path d="M19 -3 L38 10 L18 0 Z" fill="#2A1812" />
      </g>

      <text x="70" y="166" textAnchor="middle" fontSize="6.4" fontFamily="serif" letterSpacing="1.4" fill="#166143" fontWeight="600">
        COLIBRÍ ESMERALDA
      </text>
    </svg>
  );
};
