import React from 'react';

interface AdirondackQueenPlateProps {
  suit: 'Hearts' | 'Diamonds';
}

const PineCone: React.FC<{ cx: number; cy: number; rot?: number; scale?: number }> = ({
  cx,
  cy,
  rot = 0,
  scale = 1,
}) => (
  <g transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${scale})`}>
    <ellipse cx="0" cy="0" rx="11" ry="16" fill="#1A1714" stroke="#1A1714" strokeWidth="1.5" />
    {[
      [-5, -10],
      [4, -10],
      [-7, -4],
      [0, -5],
      [7, -4],
      [-8, 2],
      [-2, 2],
      [4, 2],
      [-6, 8],
      [0, 9],
      [6, 8],
      [0, 14],
    ].map(([sx, sy], idx) => (
      <path
        key={idx}
        d={`M ${sx - 3.6},${sy - 1.5} C ${sx - 1.5},${sy + 3} ${sx + 1.5},${sy + 3} ${sx + 3.6},${sy - 1.5}`}
        fill="#F5EFE0"
        stroke="#1A1714"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
    ))}
    <circle cx="-1" cy="-8" r="1.2" fill="#FFFFFF" />
    <circle cx="3" cy="-2" r="1.2" fill="#FFFFFF" />
    <circle cx="-2" cy="5" r="1.2" fill="#FFFFFF" />
  </g>
);

/**
 * Reversible 180° double-ended charcoal linocut & brick-crimson woodcut plates
 * for Adirondack · Euchre 24 Queen of Hearts (Northern Cardinal) and Queen of Diamonds (Osprey).
 */
export const AdirondackQueenPlateSvg: React.FC<AdirondackQueenPlateProps> = ({ suit }) => {
  if (suit === 'Hearts') {
    return (
      <svg
        viewBox="0 0 448 632"
        className="h-full w-full select-none pointer-events-none"
        aria-hidden="true"
      >
        <rect width="448" height="632" fill="#F5EFE0" />

        {/* Horizontal dense lake & air engraving lines */}
        <g stroke="#1A1714" strokeLinecap="round" opacity="0.42">
          {Array.from({ length: 26 }, (_, i) => {
            const y = 70 + i * 7.2;
            const span = Math.sin(((i + 2) / 28) * Math.PI) * 145;
            return (
              <line
                key={`qh-top-h-${i}`}
                x1={224 - span}
                y1={y}
                x2={224 + span}
                y2={y}
                strokeWidth="0.95"
              />
            );
          })}
          {Array.from({ length: 26 }, (_, i) => {
            const y = 374 + i * 7.2;
            const span = Math.sin(((i + 2) / 28) * Math.PI) * 145;
            return (
              <line
                key={`qh-bot-h-${i}`}
                x1={224 - span}
                y1={y}
                x2={224 + span}
                y2={y}
                strokeWidth="0.95"
              />
            );
          })}
        </g>

        {/* Top Half: Northern Cardinal + Curled Birch Scrolls + Winterberries + Pinecones */}
        <g id="adk-qh-half">
          {/* Curled brick-crimson & birch-bark top-left ribbon scroll */}
          <g>
            <path
              d="M 24,200 C 14,158 30,118 52,82 C 68,58 34,42 58,24 C 86,6 138,16 146,48 C 152,70 124,84 106,72 C 94,64 96,46 110,44"
              fill="#9E2A22"
              stroke="#1A1714"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <path
              d="M 36,184 C 28,150 42,114 64,82 C 78,60 54,42 74,30 C 98,16 132,28 136,48 C 138,60 122,64 112,56 C 102,48 92,64 80,86 C 64,116 50,148 56,182 Z"
              fill="#F5EFE0"
              stroke="#1A1714"
              strokeWidth="2"
            />
            {/* Engraved birch lenticels + shaded hatch lines inside scroll */}
            <g stroke="#1A1714" strokeWidth="1.25" strokeLinecap="round">
              <line x1="72" y1="42" x2="94" y2="36" />
              <line x1="66" y1="62" x2="84" y2="56" />
              <line x1="56" y1="92" x2="72" y2="87" />
              <line x1="46" y1="122" x2="62" y2="118" />
              <line x1="40" y1="150" x2="54" y2="147" />
            </g>
            {/* Inner crimson shadow hatch */}
            <g stroke="#1A1714" strokeWidth="1.1" strokeLinecap="round" opacity="0.68">
              <line x1="28" y1="168" x2="40" y2="164" />
              <line x1="30" y1="142" x2="42" y2="138" />
              <line x1="38" y1="114" x2="50" y2="110" />
            </g>
          </g>

          {/* Curled brick-crimson & birch-bark top-right ribbon scroll */}
          <g>
            <path
              d="M 424,206 C 430,162 414,120 392,84 C 378,60 408,42 384,22 C 356,4 306,16 300,48 C 296,68 322,82 338,70 C 348,62 346,44 334,42"
              fill="#9E2A22"
              stroke="#1A1714"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <path
              d="M 412,188 C 418,152 402,114 382,82 C 368,62 388,42 368,30 C 346,18 312,28 308,48 C 306,60 322,64 332,56 C 342,48 352,64 364,86 C 380,116 394,148 388,184 Z"
              fill="#F5EFE0"
              stroke="#1A1714"
              strokeWidth="2"
            />
            <g stroke="#1A1714" strokeWidth="1.25" strokeLinecap="round">
              <line x1="350" y1="42" x2="372" y2="36" />
              <line x1="364" y1="74" x2="380" y2="69" />
              <line x1="376" y1="106" x2="392" y2="101" />
              <line x1="386" y1="140" x2="402" y2="136" />
            </g>
          </g>

          {/* Top-left pinecone + dense pine spray + winterberries */}
          <g>
            <path d="M 24,254 C 52,216 86,192 132,188" fill="none" stroke="#1A1714" strokeWidth="2.5" strokeLinecap="round" />
            <g stroke="#1A1714" strokeWidth="1.35" strokeLinecap="round">
              {Array.from({ length: 14 }, (_, i) => {
                const t = i / 13;
                const bx = 36 + t * 88;
                const by = 240 - Math.sin(t * 1.3) * 48;
                return (
                  <React.Fragment key={`qhl-n-${i}`}>
                    <line x1={bx} y1={by} x2={bx - 18 - (i % 3) * 5} y2={by - 32} />
                    <line x1={bx} y1={by} x2={bx + 14} y2={by - 28} />
                    <line x1={bx} y1={by} x2={bx + 26} y2={by + 20} />
                  </React.Fragment>
                );
              })}
            </g>
            <PineCone cx={44} cy={88} rot={16} scale={1.08} />
            <PineCone cx={64} cy={224} rot={-22} scale={0.92} />
            {[
              { cx: 58, cy: 194, r: 7.4 },
              { cx: 74, cy: 186, r: 6.8 },
              { cx: 88, cy: 198, r: 6.8 },
              { cx: 74, cy: 204, r: 6.5 },
            ].map((b, idx) => (
              <g key={`wb-l-${idx}`}>
                <circle cx={b.cx} cy={b.cy} r={b.r} fill="#9E2A22" stroke="#1A1714" strokeWidth="1.6" />
                <ellipse cx={b.cx - 2} cy={b.cy - 2} rx="2.1" ry="1.3" transform={`rotate(-28 ${b.cx - 2} ${b.cy - 2})`} fill="#FFFFFF" />
              </g>
            ))}
          </g>

          {/* Right side pine spray + pinecones + winterberries */}
          <g>
            <path d="M 424,202 C 394,186 356,184 322,196" fill="none" stroke="#1A1714" strokeWidth="2.4" strokeLinecap="round" />
            <g stroke="#1A1714" strokeWidth="1.35" strokeLinecap="round">
              {Array.from({ length: 10 }, (_, i) => {
                const bx = 408 - i * 9;
                const by = 196 - (i % 2) * 3;
                return (
                  <React.Fragment key={`qhr-n-${i}`}>
                    <line x1={bx} y1={by} x2={bx + 18} y2={by - 30} />
                    <line x1={bx} y1={by} x2={bx - 12} y2={by - 28} />
                  </React.Fragment>
                );
              })}
            </g>
            <PineCone cx={386} cy={136} rot={-18} scale={0.96} />
            {[
              { cx: 360, cy: 182, r: 7 },
              { cx: 374, cy: 190, r: 7.4 },
              { cx: 346, cy: 192, r: 6.6 },
            ].map((b, idx) => (
              <g key={`wb-r-${idx}`}>
                <circle cx={b.cx} cy={b.cy} r={b.r} fill="#9E2A22" stroke="#1A1714" strokeWidth="1.6" />
                <ellipse cx={b.cx - 2} cy={b.cy - 2} rx="2" ry="1.3" transform={`rotate(-28 ${b.cx - 2} ${b.cy - 2})`} fill="#FFFFFF" />
              </g>
            ))}
          </g>

          {/* Hero Subject: Wood-engraved Adirondack Northern Cardinal */}
          <g transform="translate(8, 6)">
            {/* Tail feathers with dense woodcut barbules */}
            <path
              d="M 164,218 L 76,294 L 94,306 L 186,236 Z"
              fill="#9E2A22"
              stroke="#1A1714"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <g stroke="#1A1714" strokeWidth="1.15" strokeLinecap="round">
              <line x1="158" y1="228" x2="88" y2="292" />
              <line x1="168" y1="234" x2="100" y2="298" />
              <line x1="176" y1="238" x2="112" y2="292" />
              {Array.from({ length: 8 }, (_, i) => (
                <line key={`tc-${i}`} x1={148 - i * 8} y1={242 + i * 6} x2={156 - i * 8} y2={252 + i * 6} />
              ))}
            </g>

            {/* Cardinal torso & puffed crimson chest */}
            <path
              d="M 224,96 C 248,96 266,112 272,134 C 284,168 276,208 246,236 C 216,260 176,252 154,224 C 146,196 168,148 202,118 C 208,104 216,96 224,96 Z"
              fill="#9E2A22"
              stroke="#1A1714"
              strokeWidth="2.5"
            />

            {/* Sculpted Northern Cardinal head & proud pointed crest */}
            <path
              d="M 194,120 C 192,94 198,66 196,48 C 210,64 226,72 242,76 C 260,80 274,94 274,114 C 274,128 264,138 250,142 C 234,146 210,138 194,120 Z"
              fill="#9E2A22"
              stroke="#1A1714"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            {/* Dense wood-engraved feather hatching across head & breast */}
            <g stroke="#1A1714" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.8">
              <path d="M 206,72 C 218,86 224,104 218,122" />
              <path d="M 218,80 C 230,94 234,112 228,128" />
              <path d="M 234,148 C 246,166 248,188 238,214" />
              <path d="M 248,144 C 260,164 262,192 250,218" />
              <path d="M 260,152 C 270,172 268,194 256,214" />
              <path d="M 220,224 C 234,228 248,220 258,208" />
              <path d="M 204,234 C 220,238 236,232 248,222" />
              <path d="M 190,240 C 206,246 224,242 238,232" />
            </g>

            {/* Folded layered wing with dark primary barbs */}
            <path
              d="M 162,188 C 172,154 202,138 228,144 C 236,168 226,202 196,222 C 176,232 158,228 150,216 C 152,204 156,196 162,188 Z"
              fill="#7A1C16"
              stroke="#1A1714"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <g stroke="#1A1714" strokeWidth="1.4" strokeLinecap="round">
              <line x1="212" y1="154" x2="170" y2="198" />
              <line x1="220" y1="164" x2="168" y2="212" />
              <line x1="222" y1="178" x2="178" y2="218" />
              <line x1="214" y1="192" x2="190" y2="218" />
              <line x1="198" y1="146" x2="162" y2="188" />
            </g>

            {/* Crisp bright-white gouache woodcut scratches along crest, wing coverts, and breast */}
            <g stroke="#FFFFFF" strokeLinecap="round" fill="none">
              <path d="M 201,58 C 208,71 215,79 226,84" strokeWidth="2.1" />
              <path d="M 190,152 C 204,146 216,147 224,152" strokeWidth="2.2" />
              <path d="M 182,166 C 194,160 206,160 216,164" strokeWidth="1.7" />
              <path d="M 256,142 C 268,158 271,180 264,202" strokeWidth="1.8" />
              <path d="M 164,198 L 194,172" strokeWidth="1.3" />
            </g>

            {/* Iconic charcoal-black cardinal face mask & throat bib */}
            <path
              d="M 244,94 C 258,94 272,102 276,114 C 274,126 264,136 250,142 C 242,140 238,128 240,116 C 241,106 242,98 244,94 Z"
              fill="#1A1714"
            />
            {/* Conical amber-ivory woodcut beak */}
            <path
              d="M 268,102 L 300,112 L 268,123 Z"
              fill="#E7C298"
              stroke="#1A1714"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <line x1="268" y1="113" x2="296" y2="112" stroke="#1A1714" strokeWidth="1.6" />
            <line x1="272" y1="108" x2="288" y2="110" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />

            {/* Crisp eye */}
            <circle cx="253" cy="108" r="5" fill="#F5EFE0" stroke="#1A1714" strokeWidth="1.4" />
            <circle cx="253.5" cy="108" r="3" fill="#1A1714" />
            <circle cx="254.6" cy="106.8" r="1.2" fill="#FFFFFF" />

            {/* Talons gripping diagonal divider */}
            <g stroke="#1A1714" strokeWidth="2.2" strokeLinecap="round" fill="none">
              <path d="M 208,244 L 214,268 M 228,240 L 236,260" />
              <path d="M 206,268 C 214,264 222,266 226,272" />
              <path d="M 228,262 C 236,258 244,260 248,266" />
            </g>
          </g>
        </g>

        {/* Bottom Half: Exact 180-degree symmetric inversion around center (224, 316) */}
        <use href="#adk-qh-half" transform="rotate(180 224 316)" />

        {/* Seamless Diagonal Braided Birch-Bark & Pine-Bough Midline Divider */}
        <g transform="translate(224 316) rotate(-37)">
          <g stroke="#1A1714" strokeWidth="1.5" strokeLinecap="round">
            {[-215, -205, -195, -185, 185, 195, 205, 215].map((xPos, idx) => (
              <React.Fragment key={`qh-needle-${idx}`}>
                <line x1={xPos} y1="-8" x2={xPos + (xPos < 0 ? -38 : 38)} y2="-30" />
                <line x1={xPos} y1="8" x2={xPos + (xPos < 0 ? -38 : 38)} y2="30" />
              </React.Fragment>
            ))}
          </g>
          <rect x="-295" y="-17" width="590" height="34" fill="#F5EFE0" stroke="#1A1714" strokeWidth="2.4" />
          <rect x="-295" y="-12" width="590" height="24" fill="none" stroke="#9E2A22" strokeWidth="1.2" opacity="0.7" />
          {Array.from({ length: 18 }, (_, i) => {
            const bx = -270 + i * 32;
            return (
              <g key={`qh-braid-${i}`}>
                <path
                  d={`M ${bx},-14 C ${bx + 12},-14 ${bx + 16},14 ${bx + 28},14`}
                  fill="none"
                  stroke="#1A1714"
                  strokeWidth="2.1"
                />
                <path
                  d={`M ${bx + 16},-14 C ${bx + 4},-14 ${bx},14 ${bx - 12},14`}
                  fill="none"
                  stroke="#1A1714"
                  strokeWidth="1.8"
                />
                <line x1={bx + 2} y1="-5" x2={bx + 10} y2="3" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      </svg>
    );
  }

  /* Queen of Diamonds: Wood-engraved Adirondack Lake Osprey with antique-brass compass ring, High Peaks & diamond bars */
  return (
    <svg
      viewBox="0 0 448 632"
      className="h-full w-full select-none pointer-events-none"
      aria-hidden="true"
    >
      <rect width="448" height="632" fill="#F5EFE0" />

      {/* Grand double-ring antique-brass compass-rose medallion */}
      <g stroke="#9A7B46" fill="none" opacity="0.88">
        <circle cx="224" cy="316" r="154" strokeWidth="2.3" />
        <circle cx="224" cy="316" r="144" strokeWidth="1.2" />
        <circle cx="224" cy="316" r="110" strokeWidth="0.95" strokeDasharray="4 4" />
        {Array.from({ length: 48 }, (_, i) => {
          const deg = i * 7.5;
          const isMajor = i % 4 === 0;
          return (
            <line
              key={`qd-tick-${i}`}
              x1="224"
              y1="162"
              x2="224"
              y2={isMajor ? '176' : '169'}
              strokeWidth={isMajor ? '1.7' : '1'}
              transform={`rotate(${deg} 224 316)`}
            />
          );
        })}
        <polygon points="224,132 231,290 224,316 217,290" fill="#9A7B46" opacity="0.34" />
        <polygon points="224,500 231,342 224,316 217,342" fill="#9A7B46" opacity="0.34" />
        <polygon points="48,316 198,309 224,316 198,323" fill="#9A7B46" opacity="0.24" />
        <polygon points="400,316 250,309 224,316 250,323" fill="#9A7B46" opacity="0.24" />
      </g>

      {/* Top Half: Osprey + High Peaks + Lake Ripples + Brick-Crimson Diamond Bar */}
      <g id="adk-qd-half">
        {/* Crisp brick-crimson diamond bars */}
        <g>
          <polygon points="74,40 83,31 92,40 83,49" fill="#9E2A22" />
          <rect x="102" y="34" width="90" height="12" fill="#9E2A22" />
          <rect x="256" y="34" width="90" height="12" fill="#9E2A22" />
          <polygon points="356,40 365,31 374,40 365,49" fill="#9E2A22" />
        </g>

        {/* Distant Adirondack High Peaks silhouette ridge */}
        <path
          d="M 24,96 L 56,78 L 88,88 L 122,70 L 158,86 L 196,74 L 254,76 L 296,68 L 332,86 L 370,74 L 406,88 L 424,82 L 424,102 L 24,102 Z"
          fill="#1A1714"
        />

        {/* Fine antique-brass lake-ripple engraving lines */}
        <g stroke="#9A7B46" strokeWidth="1.25" strokeLinecap="round" opacity="0.72">
          <line x1="24" y1="110" x2="152" y2="110" />
          <line x1="296" y1="110" x2="424" y2="110" />
          <line x1="24" y1="118" x2="136" y2="118" />
          <line x1="312" y1="118" x2="424" y2="118" />
          <line x1="24" y1="126" x2="122" y2="126" />
          <line x1="326" y1="126" x2="424" y2="126" />
          <line x1="24" y1="134" x2="110" y2="134" />
          <line x1="338" y1="134" x2="424" y2="134" />
          <line x1="24" y1="142" x2="98" y2="142" />
          <line x1="350" y1="142" x2="424" y2="142" />
        </g>

        {/* Hero Subject: Finely Engraved Adirondack Lake Osprey */}
        <g transform="translate(0, 4)">
          {/* Barred osprey tail feathers */}
          <path
            d="M 134,254 L 62,306 L 82,318 L 154,276 Z"
            fill="#1A1714"
            stroke="#1A1714"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <g stroke="#F5EFE0" strokeWidth="1.35" strokeLinecap="round">
            <line x1="134" y1="262" x2="72" y2="306" />
            <line x1="140" y1="268" x2="82" y2="312" />
            <line x1="146" y1="274" x2="96" y2="310" />
            <line x1="94" y1="286" x2="108" y2="302" />
            <line x1="112" y1="272" x2="126" y2="288" />
          </g>

          {/* Osprey bright white underbelly & finely hatched neck */}
          <path
            d="M 218,128 C 244,128 264,144 268,176 C 272,216 242,258 196,268 L 166,246 C 186,204 202,162 218,128 Z"
            fill="#FFFFFF"
            stroke="#1A1714"
            strokeWidth="2.4"
          />
          {/* Fine woodcut hatching on breast & scalloped osprey necklace */}
          <g stroke="#1A1714" strokeWidth="1.2" strokeLinecap="round" fill="none">
            <path d="M 220,150 L 226,158 M 234,148 L 240,156 M 248,152 L 254,160 M 214,164 L 222,172 M 230,164 L 238,172 M 246,166 L 254,174" />
            <path d="M 250,182 C 258,196 256,214 244,230" />
            <path d="M 240,188 C 248,202 246,220 232,236" />
            <path d="M 230,196 C 236,210 234,226 220,242" />
            <path d="M 218,208 C 224,222 220,236 206,252" />
          </g>

          {/* Richly engraved dark charcoal osprey mantle & sweeping wing */}
          <path
            d="M 224,118 C 186,120 144,150 118,198 L 80,286 C 106,282 146,260 176,232 C 204,202 228,164 232,136 Z"
            fill="#1A1714"
            stroke="#1A1714"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Layered scalloped wing coverts (ivory + bright white feather rims) */}
          <g fill="none" stroke="#F5EFE0" strokeWidth="1.4" strokeLinecap="round">
            {[
              [172, 146],
              [188, 140],
              [206, 136],
              [154, 168],
              [172, 162],
              [190, 156],
              [208, 152],
              [136, 192],
              [154, 184],
              [172, 178],
              [190, 172],
              [120, 218],
              [138, 210],
              [156, 202],
              [174, 194],
              [106, 244],
              [124, 236],
              [142, 226],
            ].map(([fx, fy], idx) => (
              <path key={`osp-sc-${idx}`} d={`M ${fx},${fy} C ${fx + 6},${fy + 8} ${fx + 14},${fy + 7} ${fx + 18},${fy - 1}`} />
            ))}
            <line x1="160" y1="212" x2="96" y2="278" />
            <line x1="170" y1="218" x2="110" y2="274" />
            <line x1="180" y1="224" x2="126" y2="268" />
            <line x1="188" y1="230" x2="144" y2="260" />
          </g>
          {/* Bright-white gouache feather crest & wing rim highlights */}
          <g stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" fill="none">
            <path d="M 188,138 C 196,144 204,142 210,134" />
            <path d="M 172,158 C 180,164 188,162 194,154" />
            <path d="M 154,180 C 162,186 170,184 176,176" />
            <path d="M 138,204 C 146,210 154,208 160,200" />
          </g>

          {/* White osprey crown + jagged nape crest + bold dark eye stripe */}
          <path
            d="M 204,126 C 202,100 212,72 236,68 C 256,66 272,80 274,100 C 274,116 264,128 248,134 C 230,138 214,136 204,126 Z"
            fill="#FFFFFF"
            stroke="#1A1714"
            strokeWidth="2.4"
          />
          <path
            d="M 270,92 C 256,94 244,98 226,116 L 208,138 L 226,140 C 240,124 254,108 272,102 Z"
            fill="#1A1714"
          />
          <g stroke="#1A1714" strokeWidth="1.2" strokeLinecap="round" fill="none">
            <path d="M 220,80 C 232,74 246,74 258,78" />
            <path d="M 214,90 C 226,84 240,84 252,87" />
            <path d="M 210,102 C 218,96 228,94 238,94" />
            <path d="M 208,114 C 214,108 222,106 230,106" />
          </g>

          {/* Hooked black raptor beak */}
          <path
            d="M 270,86 C 286,84 298,92 296,107 C 288,102 278,102 270,102 Z"
            fill="#2E2A26"
            stroke="#1A1714"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <line x1="274" y1="90" x2="288" y2="93" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />

          {/* Sharp amber-brass osprey eye */}
          <circle cx="256" cy="93" r="5" fill="#D5B263" stroke="#1A1714" strokeWidth="1.5" />
          <circle cx="256.5" cy="93" r="2.6" fill="#1A1714" />
          <circle cx="257.4" cy="91.8" r="1.1" fill="#FFFFFF" />

          {/* Feathered legs & raptor talons gripping diagonal snowshoe divider */}
          <g stroke="#1A1714" strokeWidth="2.3" strokeLinecap="round" fill="none">
            <path d="M 192,262 L 196,288 M 216,252 L 222,272" />
            <path d="M 188,288 C 196,284 204,286 210,292" />
            <path d="M 216,272 C 224,268 232,270 236,276" />
          </g>
        </g>
      </g>

      {/* Bottom Half: Exact 180-degree symmetric inversion */}
      <use href="#adk-qd-half" transform="rotate(180 224 316)" />

      {/* Seamless Diagonal Woven Snowshoe & Birch Midline Divider */}
      <g transform="translate(224 316) rotate(-37)">
        <rect x="-295" y="-17" width="590" height="34" fill="#F5EFE0" stroke="#1A1714" strokeWidth="2.5" />
        <line x1="-295" y1="-13" x2="295" y2="-13" stroke="#9A7B46" strokeWidth="1.8" />
        <line x1="-295" y1="13" x2="295" y2="13" stroke="#9A7B46" strokeWidth="1.8" />
        {Array.from({ length: 24 }, (_, i) => {
          const lx = -280 + i * 24;
          return (
            <g key={`qd-lat-${i}`} stroke="#1A1714" strokeWidth="1.6">
              <line x1={lx} y1="-12" x2={lx + 24} y2="12" />
              <line x1={lx + 24} y1="-12" x2={lx} y2="12" />
            </g>
          );
        })}
      </g>
    </svg>
  );
};
