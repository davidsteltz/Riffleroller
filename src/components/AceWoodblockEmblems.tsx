import React, { useId } from 'react';

/**
 * Individually engraved heirloom woodblock-style SVG Ace emblems for:
 *  - Euchre 24 (Hearts, Clubs, Diamonds) — Victorian plum/burgundy/slate-teal & brass filigree
 *  - Baraja Española 48 (Oros, Copas, Espadas, Bastos) — Castilian & Mudéjar ceremonial plates
 *
 * Each emblem is tailored to its deck's ink palette and card lore so every Ace
 * stands as a distinct centerpiece on warm rag paper.
 */

export const EuchreAceEmblem: React.FC<{ suit: string }> = ({ suit }) => {
  const uid = useId().replace(/:/g, '');

  if (suit === 'Hearts') {
    const heartGrad = `euc-ah-${uid}`;
    const goldGrad = `euc-ahg-${uid}`;
    return (
      <svg
        viewBox="0 0 130 172"
        className="h-full w-full max-h-[178px] max-w-[134px] select-none pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={heartGrad} cx="42%" cy="35%" r="68%">
            <stop offset="0%" stopColor="#B83358" />
            <stop offset="55%" stopColor="#7A1838" />
            <stop offset="100%" stopColor="#460B20" />
          </radialGradient>
          <linearGradient id={goldGrad} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#DFBA6B" />
            <stop offset="52%" stopColor="#B08434" />
            <stop offset="100%" stopColor="#77551B" />
          </linearGradient>
        </defs>

        {/* Outer Victorian mahogany water-ring halo */}
        <circle cx="65" cy="86" r="54" fill="none" stroke="#B08434" strokeWidth="0.7" strokeDasharray="2 3" opacity="0.65" />
        <circle cx="65" cy="86" r="49" fill="rgba(122,24,56,0.04)" stroke="#7A1838" strokeWidth="1.05" opacity="0.72" />
        <circle cx="65" cy="86" r="44.5" fill="none" stroke="#B08434" strokeWidth="0.85" opacity="0.8" />
        <circle cx="65" cy="86" r="40" fill="none" stroke="#7A1838" strokeWidth="0.55" strokeDasharray="3 2.4" opacity="0.52" />

        {/* Parlor scallop petals around the water ring */}
        {Array.from({ length: 16 }).map((_, i) => {
          const angle = (i * 22.5 * Math.PI) / 180;
          const x = 65 + Math.cos(angle) * 51.5;
          const y = 86 + Math.sin(angle) * 51.5;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={i % 2 === 0 ? 1.8 : 1.0}
              fill={i % 2 === 0 ? '#B08434' : '#7A1838'}
              opacity={i % 2 === 0 ? 0.85 : 0.55}
            />
          );
        })}

        {/* Top parlor rose-bud finial & scroll */}
        <g stroke="#3B1845" strokeWidth="1.05" fill="none" strokeLinecap="round">
          <path d="M46 28 C53 20 60 20 65 26 C70 20 77 20 84 28" stroke={`url(#${goldGrad})`} strokeWidth="1.3" />
          <path d="M54 32 C59 26 65 25 65 17 C65 25 71 26 76 32" fill="rgba(176,132,52,0.18)" stroke="#7A1838" />
          <circle cx="65" cy="14" r="2.6" fill="#7A1838" stroke="#B08434" strokeWidth="0.8" />
          <path d="M36 37 C43 32 49 34 52 38" stroke="#7A1838" opacity="0.72" />
          <path d="M94 37 C87 32 81 34 78 38" stroke="#7A1838" opacity="0.72" />
        </g>

        {/* Bottom parlor ribbon bow */}
        <g fill="none" stroke="#7A1838" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
          <path d="M65 142 C57 137 46 139 45 146 C44 152 55 153 65 146" fill="rgba(176,132,52,0.14)" />
          <path d="M65 142 C73 137 84 139 85 146 C86 152 75 153 65 146" fill="rgba(176,132,52,0.14)" />
          <path d="M62 146 C58 153 53 158 48 161" />
          <path d="M68 146 C72 153 77 158 82 161" />
          <circle cx="65" cy="144" r="2.6" fill={`url(#${goldGrad})`} stroke="#460B20" strokeWidth="0.8" />
        </g>

        {/* Sculpted Victorian Heart with filigree inlay & inner teacup rim ring */}
        <path
          d="M65 124 C65 124 27 98 27 72 C27 56 39 48 51 48 C58.5 48 63 53 65 58 C67 53 71.5 48 79 48 C91 48 103 56 103 72 C103 98 65 124 65 124 Z"
          fill={`url(#${heartGrad})`}
          stroke="#360918"
          strokeWidth="2.1"
        />
        {/* Inner brass bevel */}
        <path
          d="M65 118 C65 118 33 95 33 72.5 C33 60 42 53.5 51.5 53.5 C58 53.5 62.5 57.5 65 62.5 C67.5 57.5 72 53.5 78.5 53.5 C88 53.5 97 60 97 72.5 C97 95 65 118 65 118 Z"
          fill="none"
          stroke={`url(#${goldGrad})`}
          strokeWidth="1.25"
        />

        {/* Delicate parlor rose-scroll lattice inside the Heart */}
        <g fill="none" stroke="#F0D79E" strokeWidth="0.95" opacity="0.86" strokeLinecap="round">
          <path d="M65 111 C53 102 41 88 41 74 C41 64 48 59 55 62 C59 64 61 68 58 72 C55 75 50 74 49 70" />
          <path d="M65 111 C77 102 89 88 89 74 C89 64 82 59 75 62 C71 64 69 68 72 72 C75 75 80 74 81 70" />
          <path d="M65 111 L65 94" />
          <path d="M55 96 C59 94 62 96 65 100 C68 96 71 94 75 96" />
        </g>

        {/* Central pale teacup water-ring seal inside the Heart */}
        <circle cx="65" cy="82" r="12.5" fill="#4E0D24" stroke={`url(#${goldGrad})`} strokeWidth="1.4" />
        <circle cx="65" cy="82" r="9.2" fill="none" stroke="#F6EFE0" strokeWidth="0.9" strokeDasharray="2 1.2" opacity="0.85" />
        <circle cx="65" cy="82" r="5.2" fill="rgba(246,239,224,0.16)" stroke="#DFBA6B" strokeWidth="0.9" />
        <path
          d="M65 78.5 C66.8 76.8 69 78.5 68.2 81 C67.4 83.2 65 85 65 85 C65 85 62.6 83.2 61.8 81 C61 78.5 63.2 76.8 65 78.5 Z"
          fill="#F6EFE0"
          opacity="0.9"
        />
      </svg>
    );
  }

  if (suit === 'Clubs') {
    const clubGrad = `euc-ac-${uid}`;
    const goldGrad = `euc-acg-${uid}`;
    return (
      <svg
        viewBox="0 0 130 172"
        className="h-full w-full max-h-[178px] max-w-[134px] select-none pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={clubGrad} cx="40%" cy="32%" r="72%">
            <stop offset="0%" stopColor="#356860" />
            <stop offset="56%" stopColor="#1E3C37" />
            <stop offset="100%" stopColor="#0E201D" />
          </radialGradient>
          <linearGradient id={goldGrad} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#DFBA6B" />
            <stop offset="50%" stopColor="#B08434" />
            <stop offset="100%" stopColor="#6D4D18" />
          </linearGradient>
        </defs>

        {/* Victorian plumwood mortise-seam lozenge & botanical wreath */}
        <path
          d="M65 18 L112 86 L65 154 L18 86 Z"
          fill="rgba(30,60,55,0.05)"
          stroke="#1E3C37"
          strokeWidth="1.25"
        />
        <path
          d="M65 26 L104 86 L65 146 L26 86 Z"
          fill="none"
          stroke={`url(#${goldGrad})`}
          strokeWidth="1"
          strokeDasharray="3 2"
        />
        {/* Mortise corner joints */}
        <rect x="61.5" y="14.5" width="7" height="7" transform="rotate(45 65 18)" fill="#F6EFE0" stroke="#B08434" strokeWidth="1" />
        <rect x="61.5" y="150.5" width="7" height="7" transform="rotate(45 65 154)" fill="#F6EFE0" stroke="#B08434" strokeWidth="1" />
        <rect x="14.5" y="82.5" width="7" height="7" transform="rotate(45 18 86)" fill="#F6EFE0" stroke="#B08434" strokeWidth="1" />
        <rect x="108.5" y="82.5" width="7" height="7" transform="rotate(45 112 86)" fill="#F6EFE0" stroke="#B08434" strokeWidth="1" />

        {/* Sprouting plumwood boughs flanking the lozenge */}
        <g fill="none" stroke="#1E3C37" strokeWidth="1.1" strokeLinecap="round">
          <path d="M27 64 C21 53 24 41 34 36" />
          <path d="M103 64 C109 53 106 41 96 36" />
          <path d="M27 108 C21 119 24 131 34 136" />
          <path d="M103 108 C109 119 106 131 96 136" />
          {/* Pale botanical buds pushing through seams */}
          <ellipse cx="34" cy="36" rx="4.2" ry="2.2" transform="rotate(-35 34 36)" fill="#E6D29E" stroke="#1E3C37" strokeWidth="0.9" />
          <ellipse cx="96" cy="36" rx="4.2" ry="2.2" transform="rotate(35 96 36)" fill="#E6D29E" stroke="#1E3C37" strokeWidth="0.9" />
          <ellipse cx="34" cy="136" rx="4.2" ry="2.2" transform="rotate(35 34 136)" fill="#E6D29E" stroke="#1E3C37" strokeWidth="0.9" />
          <ellipse cx="96" cy="136" rx="4.2" ry="2.2" transform="rotate(-35 96 136)" fill="#E6D29E" stroke="#1E3C37" strokeWidth="0.9" />
        </g>

        {/* Sculpted Victorian Trefoil Club + Flared Pedestal */}
        <g fill={`url(#${clubGrad})`} stroke="#0D1F1C" strokeWidth="1.9">
          <circle cx="65" cy="59" r="19" />
          <circle cx="44" cy="86" r="18.5" />
          <circle cx="86" cy="86" r="18.5" />
          <circle cx="65" cy="82" r="12" stroke="none" />
          <path d="M61 88 C61 104 54 117 44 126 L86 126 C76 117 69 104 69 88 Z" />
        </g>
        {/* Inner brass contour highlights on each lobe */}
        <g fill="none" stroke={`url(#${goldGrad})`} strokeWidth="1.1">
          <circle cx="65" cy="59" r="14.5" strokeDasharray="24 6" />
          <circle cx="44" cy="86" r="14" strokeDasharray="22 6" />
          <circle cx="86" cy="86" r="14" strokeDasharray="22 6" />
          <path d="M49 122 L81 122" strokeWidth="1.2" />
        </g>

        {/* Rising pale botanical bud & foliate veins inside the Club */}
        <g fill="none" stroke="#F0D9A0" strokeWidth="1.05" strokeLinecap="round">
          <path d="M65 121 L65 52" />
          <path d="M65 86 C56 84 49 82 40 86" />
          <path d="M65 86 C74 84 81 82 90 86" />
          <path d="M65 66 C59 61 58 55 62 50" />
          <path d="M65 66 C71 61 72 55 68 50" />
          <path d="M51 86 C47 80 42 79 38 82" />
          <path d="M79 86 C83 80 88 79 92 82" />
          {/* Central pale bud */}
          <path d="M65 48 C68 53 68 58 65 61 C62 58 62 53 65 48 Z" fill="#F6EFE0" stroke="#1E3C37" strokeWidth="0.7" />
          <circle cx="65" cy="85" r="3.4" fill="#DFBA6B" stroke="#0E201D" strokeWidth="0.9" />
        </g>
      </svg>
    );
  }

  // Euchre Ace of Diamonds — cooling dark-red ember inside an empty Victorian ring prong
  const gemGrad = `euc-ad-${uid}`;
  const goldGrad = `euc-adg-${uid}`;
  return (
    <svg
      viewBox="0 0 130 172"
      className="h-full w-full max-h-[178px] max-w-[134px] select-none pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={gemGrad} cx="48%" cy="44%" r="62%">
          <stop offset="0%" stopColor="#D64A5C" />
          <stop offset="45%" stopColor="#8A2034" />
          <stop offset="100%" stopColor="#4A0D1C" />
        </radialGradient>
        <linearGradient id={goldGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E6C57A" />
          <stop offset="50%" stopColor="#B48736" />
          <stop offset="100%" stopColor="#6E4E18" />
        </linearGradient>
      </defs>

      {/* Midnight telescope starburst & ring band */}
      <g stroke="#B48736" strokeLinecap="round" opacity="0.72">
        {Array.from({ length: 24 }).map((_, i) => {
          const a = (i * 15 * Math.PI) / 180;
          const r1 = i % 2 === 0 ? 44 : 47;
          const r2 = i % 6 === 0 ? 60 : i % 2 === 0 ? 55 : 51;
          return (
            <line
              key={i}
              x1={65 + Math.cos(a) * r1}
              y1={86 + Math.sin(a) * r1}
              x2={65 + Math.cos(a) * r2}
              y2={86 + Math.sin(a) * r2}
              strokeWidth={i % 6 === 0 ? 1.3 : 0.75}
            />
          );
        })}
      </g>
      <circle cx="65" cy="86" r="44" fill="rgba(124,34,50,0.04)" stroke="#7C2232" strokeWidth="1.15" />
      <circle cx="65" cy="86" r="39.5" fill="none" stroke={`url(#${goldGrad})`} strokeWidth="0.95" strokeDasharray="2.5 2" />

      {/* Outer Victorian jewel bezel */}
      <path
        d="M65 26 L104 86 L65 146 L26 86 Z"
        fill="rgba(180,135,54,0.12)"
        stroke="#4A0D1C"
        strokeWidth="1.8"
      />

      {/* Sculpted Faceted Ember Diamond */}
      <path
        d="M65 34 L97 86 L65 138 L33 86 Z"
        fill={`url(#${gemGrad})`}
        stroke="#360914"
        strokeWidth="1.9"
      />
      {/* Table facet & burin rays */}
      <path d="M65 51 L84 86 L65 121 L46 86 Z" fill="rgba(246,216,170,0.14)" stroke={`url(#${goldGrad})`} strokeWidth="1.15" />
      <g stroke="#F0CFA0" strokeWidth="0.85" opacity="0.78">
        <line x1="65" y1="34" x2="65" y2="138" />
        <line x1="33" y1="86" x2="97" y2="86" />
        <line x1="65" y1="51" x2="97" y2="86" opacity="0.55" />
        <line x1="65" y1="51" x2="33" y2="86" opacity="0.55" />
        <line x1="65" y1="121" x2="97" y2="86" opacity="0.55" />
        <line x1="65" y1="121" x2="33" y2="86" opacity="0.55" />
      </g>

      {/* Four Victorian gold ring prongs clasping the stone */}
      <g fill={`url(#${goldGrad})`} stroke="#3B1218" strokeWidth="0.9">
        <path d="M61 28 L65 40 L69 28 Q65 24 61 28 Z" />
        <path d="M61 144 L65 132 L69 144 Q65 148 61 144 Z" />
        <path d="M27 82 L39 86 L27 90 Q23 86 27 82 Z" />
        <path d="M103 82 L91 86 L103 90 Q107 86 103 82 Z" />
      </g>

      {/* Glowing central cooling ember */}
      <path d="M65 73 L74 86 L65 99 L56 86 Z" fill="#F2B986" opacity="0.32" />
      <path d="M65 78 L70 86 L65 94 L60 86 Z" fill="#FFF2DC" opacity="0.78" />
    </svg>
  );
};

export const SpanishAceEmblem: React.FC<{ suit: string }> = ({ suit }) => {
  const uid = useId().replace(/:/g, '');

  if (suit === 'Oros') {
    const coinGrad = `esp-ao-${uid}`;
    const starGrad = `esp-aos-${uid}`;
    return (
      <svg
        viewBox="0 0 130 168"
        className="h-full w-full max-h-[172px] max-w-[134px] select-none pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={coinGrad} cx="38%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#F5DC89" />
            <stop offset="48%" stopColor="#D39D35" />
            <stop offset="86%" stopColor="#946519" />
            <stop offset="100%" stopColor="#5C3B0B" />
          </radialGradient>
          <linearGradient id={starGrad} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF0B8" />
            <stop offset="55%" stopColor="#D39A2E" />
            <stop offset="100%" stopColor="#7C4E0E" />
          </linearGradient>
        </defs>

        {/* Castilian ceremonial sunburst rays (16 alternating straight & flame) */}
        <g stroke="#7A5216" strokeWidth="0.9" strokeLinecap="round">
          {Array.from({ length: 16 }).map((_, i) => {
            const angle = (i * 22.5 * Math.PI) / 180;
            const isMajor = i % 2 === 0;
            const rInner = 40;
            const rOuter = isMajor ? 58 : 50;
            const x1 = 65 + Math.cos(angle) * rInner;
            const y1 = 84 + Math.sin(angle) * rInner;
            const x2 = 65 + Math.cos(angle) * rOuter;
            const y2 = 84 + Math.sin(angle) * rOuter;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isMajor ? '#8E611B' : '#B88934'}
                strokeWidth={isMajor ? 1.5 : 0.9}
              />
            );
          })}
        </g>

        {/* Top & bottom City-of-Six-Gates crown crests */}
        <g fill="rgba(211,157,53,0.22)" stroke="#5C3B0B" strokeWidth="1.15" strokeLinejoin="round">
          <path d="M51 22 L54 13 L60 19 L65 10 L70 19 L76 13 L79 22 Z" />
          <path d="M53 146 L57 154 L65 149 L73 154 L77 146" fill="none" stroke="#8E611B" />
        </g>

        {/* Heavy embossed gold doubloon */}
        <circle cx="65" cy="84" r="39" fill={`url(#${coinGrad})`} stroke="#3E2507" strokeWidth="2.2" />
        <circle cx="65" cy="84" r="34" fill="none" stroke="#FFF2C2" strokeWidth="1" opacity="0.72" />
        <circle cx="65" cy="84" r="31" fill="none" stroke="#533208" strokeWidth="1.1" strokeDasharray="3 2" />

        {/* Six-pointed Castilian star (hexagram) — City of Six Gates */}
        <polygon
          points="65,55 89,97 41,97"
          fill={`url(#${starGrad})`}
          stroke="#3E2507"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <polygon
          points="65,113 41,71 89,71"
          fill={`url(#${starGrad})`}
          stroke="#3E2507"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Inner iron meteorite bruise / mint mark */}
        <circle cx="65" cy="84" r="9.5" fill="#7D5214" stroke="#FFF0B8" strokeWidth="1" />
        <circle cx="65" cy="84" r="4.8" fill="#3B2714" stroke="#E4B85B" strokeWidth="0.9" />
        {/* Six gate rivets at hexagram vertices */}
        {[
          [65, 55],
          [89, 71],
          [89, 97],
          [65, 113],
          [41, 97],
          [41, 71],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r="2.1" fill="#3E2507" stroke="#F9E5A2" strokeWidth="0.6" />
        ))}
      </svg>
    );
  }

  if (suit === 'Copas') {
    const cupGrad = `esp-ac-${uid}`;
    const bowlGrad = `esp-acb-${uid}`;
    return (
      <svg
        viewBox="0 0 130 168"
        className="h-full w-full max-h-[172px] max-w-[134px] select-none pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={cupGrad} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#D74848" />
            <stop offset="48%" stopColor="#991B1B" />
            <stop offset="100%" stopColor="#580C0C" />
          </linearGradient>
          <linearGradient id={bowlGrad} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F0CF7E" />
            <stop offset="55%" stopColor="#C18D2F" />
            <stop offset="100%" stopColor="#7A5212" />
          </linearGradient>
        </defs>

        {/* Mudéjar limestone archway ("One gap left in the limestone") */}
        <path
          d="M22 146 L22 66 C22 36 41 18 65 18 C89 18 108 36 108 66 L108 146 Z"
          fill="rgba(153,27,27,0.045)"
          stroke="#7A1D1D"
          strokeWidth="1.4"
        />
        <path
          d="M28 142 L28 67 C28 41 44 25 65 25 C86 25 102 41 102 67 L102 142"
          fill="none"
          stroke="#B5832D"
          strokeWidth="1"
          strokeDasharray="3 2.2"
        />
        {/* Arch keystone */}
        <path d="M60 15 L70 15 L68 25 L62 25 Z" fill={`url(#${bowlGrad})`} stroke="#4B1111" strokeWidth="0.9" />

        {/* Engraved mint sprigs rising from the chalice rim */}
        <g fill="none" stroke="#2D5A3E" strokeWidth="1.15" strokeLinecap="round">
          <path d="M56 54 C50 44 45 39 40 37" />
          <path d="M74 54 C80 44 85 39 90 37" />
          <path d="M65 52 L65 34" />
          <ellipse cx="44" cy="40" rx="4.5" ry="2.3" transform="rotate(-35 44 40)" fill="#4A7A58" stroke="#1E3B28" strokeWidth="0.8" />
          <ellipse cx="86" cy="40" rx="4.5" ry="2.3" transform="rotate(35 86 40)" fill="#4A7A58" stroke="#1E3B28" strokeWidth="0.8" />
          <ellipse cx="65" cy="34" rx="2.6" ry="5" fill="#4A7A58" stroke="#1E3B28" strokeWidth="0.8" />
        </g>

        {/* Ceremonial Baraja Chalice */}
        {/* Rim & lip */}
        <ellipse cx="65" cy="56" rx="31" ry="6.5" fill={`url(#${bowlGrad})`} stroke="#4A0D0D" strokeWidth="1.7" />
        <ellipse cx="65" cy="56" rx="25" ry="3.5" fill="#6E1212" opacity="0.85" />
        {/* Cup bowl */}
        <path
          d="M35 57 C36 86 47 101 65 103 C83 101 94 86 95 57 C84 62 46 62 35 57 Z"
          fill={`url(#${cupGrad})`}
          stroke="#4A0D0D"
          strokeWidth="1.9"
        />
        {/* Decorative gold gadrooning on the bowl */}
        <g fill="none" stroke="#F0CF7E" strokeWidth="1" opacity="0.82">
          <path d="M44 64 C46 81 53 93 65 96" />
          <path d="M86 64 C84 81 77 93 65 96" />
          <path d="M54 64 C55 80 59 91 65 96" />
          <path d="M76 64 C75 80 71 91 65 96" />
          <line x1="65" y1="63" x2="65" y2="97" />
        </g>
        {/* Knop & stem */}
        <rect x="59.5" y="102" width="11" height="22" fill={`url(#${bowlGrad})`} stroke="#4A0D0D" strokeWidth="1.5" />
        <ellipse cx="65" cy="112" rx="10.5" ry="5" fill={`url(#${cupGrad})`} stroke="#4A0D0D" strokeWidth="1.5" />
        {/* Flared foot & carved limestone plinth */}
        <path d="M41 136 C46 124 55 122 65 122 C75 122 84 124 89 136 Z" fill={`url(#${bowlGrad})`} stroke="#4A0D0D" strokeWidth="1.8" />
        <rect x="35" y="136" width="60" height="6" rx="1.5" fill={`url(#${cupGrad})`} stroke="#4A0D0D" strokeWidth="1.5" />
      </svg>
    );
  }

  if (suit === 'Espadas') {
    const bladeGrad = `esp-ae-${uid}`;
    const hiltGrad = `esp-aeh-${uid}`;
    return (
      <svg
        viewBox="0 0 130 168"
        className="h-full w-full max-h-[172px] max-w-[134px] select-none pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bladeGrad} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#DCE7F3" />
            <stop offset="48%" stopColor="#7C98B8" />
            <stop offset="52%" stopColor="#26456C" />
            <stop offset="100%" stopColor="#122640" />
          </linearGradient>
          <linearGradient id={hiltGrad} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F2D483" />
            <stop offset="52%" stopColor="#BC892D" />
            <stop offset="100%" stopColor="#6D4A10" />
          </linearGradient>
        </defs>

        {/* Ceremonial laurel & bitter-orange blossom wreath */}
        <g fill="none" stroke="#1E3F66" strokeWidth="1.25" strokeLinecap="round">
          <path d="M55 138 C28 124 20 92 28 60 C33 42 46 31 60 27" />
          <path d="M75 138 C102 124 110 92 102 60 C97 42 84 31 70 27" />
        </g>
        {/* Engraved laurel leaves along the wreath */}
        {[
          [26, 98, -45],
          [24, 78, -25],
          [30, 58, -5],
          [42, 40, 20],
          [104, 98, 45],
          [106, 78, 25],
          [100, 58, 5],
          [88, 40, -20],
        ].map(([x, y, rot], idx) => (
          <ellipse
            key={idx}
            cx={x}
            cy={y}
            rx="6.2"
            ry="2.6"
            transform={`rotate(${rot} ${x} ${y})`}
            fill={idx % 2 === 0 ? 'rgba(30,63,102,0.22)' : 'rgba(188,137,45,0.28)'}
            stroke="#1E3F66"
            strokeWidth="0.95"
          />
        ))}
        {/* Two small bitter-orange blossoms */}
        <circle cx="32" cy="112" r="3.2" fill="#D98B38" stroke="#4D2608" strokeWidth="0.8" />
        <circle cx="98" cy="112" r="3.2" fill="#D98B38" stroke="#4D2608" strokeWidth="0.8" />

        {/* Radiant Toledo crown encircling upper blade */}
        <path
          d="M49 41 L53 31 L60 37 L65 29 L70 37 L77 31 L81 41 Z"
          fill={`url(#${hiltGrad})`}
          stroke="#132944"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Upright Ceremonial Toledo Blade */}
        <polygon
          points="65,12 72,26 70,112 60,112 58,26"
          fill={`url(#${bladeGrad})`}
          stroke="#102238"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        {/* Fuller groove */}
        <line x1="65" y1="22" x2="65" y2="108" stroke="#EBF2FA" strokeWidth="1" opacity="0.8" />

        {/* Swept Spanish shell-guard & quillons */}
        <path
          d="M36 108 C44 116 54 114 65 114 C76 114 86 116 94 108 C90 119 78 122 65 122 C52 122 40 119 36 108 Z"
          fill={`url(#${hiltGrad})`}
          stroke="#102238"
          strokeWidth="1.5"
        />
        <circle cx="36" cy="108" r="2.6" fill={`url(#${hiltGrad})`} stroke="#102238" strokeWidth="1" />
        <circle cx="94" cy="108" r="2.6" fill={`url(#${hiltGrad})`} stroke="#102238" strokeWidth="1" />
        {/* Wire-wrapped grip & pommel */}
        <rect x="61" y="121" width="8" height="24" rx="2" fill="#1E3F66" stroke="#102238" strokeWidth="1.4" />
        <line x1="61" y1="127" x2="69" y2="127" stroke="#E5C06B" strokeWidth="1" />
        <line x1="61" y1="133" x2="69" y2="133" stroke="#E5C06B" strokeWidth="1" />
        <line x1="61" y1="139" x2="69" y2="139" stroke="#E5C06B" strokeWidth="1" />
        <circle cx="65" cy="150" r="6" fill={`url(#${hiltGrad})`} stroke="#102238" strokeWidth="1.5" />
      </svg>
    );
  }

  // As de Bastos — live oak splitting the grip of an iron-shod club
  const woodGrad = `esp-ab-${uid}`;
  const leafGrad = `esp-abl-${uid}`;
  return (
    <svg
      viewBox="0 0 130 168"
      className="h-full w-full max-h-[172px] max-w-[134px] select-none pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={woodGrad} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3B7A54" />
          <stop offset="48%" stopColor="#1B4D32" />
          <stop offset="100%" stopColor="#0E2C1B" />
        </linearGradient>
        <linearGradient id={leafGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E6C36E" />
          <stop offset="55%" stopColor="#B4842E" />
          <stop offset="100%" stopColor="#6D4C14" />
        </linearGradient>
      </defs>

      {/* Baroque wrought-iron Spanish cartouche */}
      <ellipse cx="65" cy="84" rx="46" ry="62" fill="rgba(27,77,50,0.045)" stroke="#1B4D32" strokeWidth="1.3" />
      <ellipse cx="65" cy="84" rx="41" ry="56" fill="none" stroke="#B4842E" strokeWidth="0.95" strokeDasharray="3 2.4" />

      {/* Sprouting live oak boughs breaking out of the club */}
      <g fill="none" stroke="#1B4D32" strokeWidth="1.35" strokeLinecap="round">
        <path d="M58 68 C43 60 34 49 32 37" />
        <path d="M72 68 C87 60 96 49 98 37" />
        <path d="M56 96 C41 94 31 102 28 114" />
        <path d="M74 96 C89 94 99 102 102 114" />
      </g>
      {/* Oak leaves & brass acorns */}
      {[
        [36, 48, -40],
        [45, 58, -25],
        [94, 48, 40],
        [85, 58, 25],
        [34, 106, 35],
        [96, 106, -35],
      ].map(([x, y, rot], idx) => (
        <ellipse
          key={idx}
          cx={x}
          cy={y}
          rx="8"
          ry="3.6"
          transform={`rotate(${rot} ${x} ${y})`}
          fill="#2D6A46"
          stroke="#0E2C1B"
          strokeWidth="1"
        />
      ))}
      <circle cx="32" cy="37" r="3.4" fill={`url(#${leafGrad})`} stroke="#0E2C1B" strokeWidth="0.9" />
      <circle cx="98" cy="37" r="3.4" fill={`url(#${leafGrad})`} stroke="#0E2C1B" strokeWidth="0.9" />

      {/* Upright Iron-Shod Oak Cudgel */}
      <path
        d="M55 24 C55 18 75 18 75 24 L78 138 C78 148 52 148 52 138 Z"
        fill={`url(#${woodGrad})`}
        stroke="#0B2215"
        strokeWidth="2"
      />
      {/* Carved timber knots & grain lines */}
      <g fill="none" stroke="#8CC29F" strokeWidth="0.85" opacity="0.65">
        <path d="M60 32 L58 134" />
        <path d="M70 32 L72 134" />
      </g>
      <ellipse cx="65" cy="56" rx="5.2" ry="4.2" fill={`url(#${leafGrad})`} stroke="#0B2215" strokeWidth="1.1" />
      <ellipse cx="65" cy="98" rx="5.8" ry="4.6" fill={`url(#${leafGrad})`} stroke="#0B2215" strokeWidth="1.1" />

      {/* Wrought-brass & iron grip bands */}
      <rect x="52" y="34" width="26" height="6" rx="1.8" fill={`url(#${leafGrad})`} stroke="#0B2215" strokeWidth="1.2" />
      <rect x="50" y="122" width="30" height="6.5" rx="1.8" fill={`url(#${leafGrad})`} stroke="#0B2215" strokeWidth="1.2" />
      <path d="M65 13 L71 22 L59 22 Z" fill={`url(#${leafGrad})`} stroke="#0B2215" strokeWidth="1" />
    </svg>
  );
};
