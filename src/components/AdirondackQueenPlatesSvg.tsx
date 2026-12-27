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
 * Reversible 180° double-ended charcoal linocut & woodcut plates
 * for Adirondack · Euchre 24 Queen of Diamonds (Osprey) and Queen of Hearts (fallback).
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
        <g stroke="#1A1714" strokeLinecap="round" opacity="0.42">
          {Array.from({ length: 26 }, (_, i) => {
            const y = 70 + i * 7.2;
            const span = Math.sin(((i + 2) / 28) * Math.PI) * 145;
            return <line key={`qh-top-h-${i}`} x1={224 - span} y1={y} x2={224 + span} y2={y} strokeWidth="0.95" />;
          })}
          {Array.from({ length: 26 }, (_, i) => {
            const y = 374 + i * 7.2;
            const span = Math.sin(((i + 2) / 28) * Math.PI) * 145;
            return <line key={`qh-bot-h-${i}`} x1={224 - span} y1={y} x2={224 + span} y2={y} strokeWidth="0.95" />;
          })}
        </g>
      </svg>
    );
  }

  /* Queen of Diamonds: Fiercely detailed, richly crosshatched Adirondack Lake Osprey */
  return (
    <svg
      viewBox="0 0 448 632"
      className="h-full w-full select-none pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        {/* Fine charcoal crosshatch patterns for authentic linocut shading */}
        <pattern id="qd-charcoal-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke="#1A1714" strokeWidth="0.85" />
        </pattern>
        <pattern id="qd-cross-dense" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <line x1="0" y1="0" x2="0" y2="5" stroke="#1A1714" strokeWidth="0.8" />
          <line x1="0" y1="0" x2="5" y2="0" stroke="#1A1714" strokeWidth="0.8" />
        </pattern>
      </defs>

      {/* Solid warm birch-cream cotton-rag cardstock base */}
      <rect width="448" height="632" fill="#F5EFE0" />

      {/* Grand double-ring antique-brass compass-rose medallion centered at (224, 316) */}
      <g stroke="#9A7B46" fill="none" opacity="0.85">
        <circle cx="224" cy="316" r="162" strokeWidth="2.4" />
        <circle cx="224" cy="316" r="152" strokeWidth="1.2" />
        <circle cx="224" cy="316" r="134" strokeWidth="0.9" strokeDasharray="3 3" />
        <circle cx="224" cy="316" r="98" strokeWidth="1" strokeDasharray="5 3" />

        {/* 16-point antique-brass compass star rays */}
        {Array.from({ length: 16 }, (_, i) => {
          const deg = i * 22.5;
          const isMajor = i % 4 === 0;
          const isSemi = i % 2 === 0;
          const len = isMajor ? 162 : isSemi ? 144 : 124;
          return (
            <polygon
              key={`star-ray-${i}`}
              points={`224,${316 - len} 227,${316 - 28} 224,316 221,${316 - 28}`}
              fill="#9A7B46"
              opacity={isMajor ? 0.38 : isSemi ? 0.24 : 0.14}
              transform={`rotate(${deg} 224 316)`}
            />
          );
        })}

        {/* Compass degree ticks */}
        {Array.from({ length: 72 }, (_, i) => {
          const deg = i * 5;
          const isMajor = i % 6 === 0;
          return (
            <line
              key={`qd-tick-${i}`}
              x1="224"
              y1="152"
              x2="224"
              y2={isMajor ? '166' : '159'}
              strokeWidth={isMajor ? '1.8' : '0.9'}
              transform={`rotate(${deg} 224 316)`}
            />
          );
        })}
      </g>

      {/* Reusable Top Half: Fierce Osprey + High Peaks + Lake Ripples + Crimson Diamond Banners */}
      <g id="adk-qd-hero-half">
        {/* Heraldic brick-crimson diamond banner accents */}
        <g>
          {/* Centered diamond chevron cluster */}
          <polygon points="224,20 234,32 224,44 214,32" fill="#9E2A22" stroke="#1A1714" strokeWidth="1.8" />
          <polygon points="202,32 208,25 214,32 208,39" fill="#9E2A22" stroke="#1A1714" strokeWidth="1.4" />
          <polygon points="246,32 240,25 234,32 240,39" fill="#9E2A22" stroke="#1A1714" strokeWidth="1.4" />

          {/* Left diamond bar */}
          <rect x="52" y="27" width="134" height="10" fill="#9E2A22" stroke="#1A1714" strokeWidth="1.8" />
          <polygon points="42,32 52,24 52,40" fill="#9E2A22" stroke="#1A1714" strokeWidth="1.8" />
          <line x1="60" y1="32" x2="178" y2="32" stroke="#F5EFE0" strokeWidth="1.4" strokeDasharray="6 4" />

          {/* Right diamond bar */}
          <rect x="262" y="27" width="134" height="10" fill="#9E2A22" stroke="#1A1714" strokeWidth="1.8" />
          <polygon points="406,32 396,24 396,40" fill="#9E2A22" stroke="#1A1714" strokeWidth="1.8" />
          <line x1="270" y1="32" x2="388" y2="32" stroke="#F5EFE0" strokeWidth="1.4" strokeDasharray="6 4" />
        </g>

        {/* Crisp Adirondack High Peaks mountain silhouette ridge with vertical crevasse hatching */}
        <g>
          <path
            d="M 20,96 L 48,74 L 78,86 L 112,64 L 148,82 L 186,68 L 224,76 L 264,66 L 302,84 L 338,72 L 372,86 L 404,74 L 428,86 L 428,104 L 20,104 Z"
            fill="#1A1714"
          />
          {/* Vertical crevasse linocut cuts in mountain faces */}
          <g stroke="#F5EFE0" strokeWidth="1.1" strokeLinecap="round" opacity="0.8">
            <line x1="48" y1="76" x2="54" y2="92" />
            <line x1="112" y1="66" x2="116" y2="94" />
            <line x1="118" y1="74" x2="124" y2="92" />
            <line x1="186" y1="70" x2="190" y2="94" />
            <line x1="264" y1="68" x2="260" y2="92" />
            <line x1="338" y1="74" x2="344" y2="94" />
            <line x1="404" y1="76" x2="408" y2="92" />
          </g>
        </g>

        {/* Dense horizontal lake-ripple pen hatching */}
        <g stroke="#9A7B46" strokeWidth="1.25" strokeLinecap="round" opacity="0.75">
          {Array.from({ length: 8 }, (_, i) => {
            const y = 110 + i * 7.5;
            return (
              <React.Fragment key={`qd-lake-${i}`}>
                <line x1="20" y1={y} x2={142 - i * 5} y2={y} />
                <line x1={306 + i * 5} y1={y} x2="428" y2={y} />
              </React.Fragment>
            );
          })}
        </g>

        {/* Hero Subject: Fiercely Detailed, Richly Crosshatched Adirondack Lake Osprey */}
        <g transform="translate(0, 4)">
          {/* Layered barred tail feathers sweeping sharply down */}
          <g>
            <path
              d="M 136,252 L 58,308 L 78,320 L 158,276 Z"
              fill="#1A1714"
              stroke="#1A1714"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* White/ivory tail bar bands */}
            <g stroke="#F5EFE0" strokeWidth="1.8" strokeLinecap="round">
              <line x1="128" y1="262" x2="72" y2="304" />
              <line x1="136" y1="268" x2="80" y2="310" />
              <line x1="144" y1="274" x2="92" y2="312" />
              <line x1="98" y1="284" x2="114" y2="298" />
              <line x1="116" y1="272" x2="132" y2="286" />
            </g>
            {/* Fine barbule hatching */}
            <g stroke="#F5EFE0" strokeWidth="0.8" opacity="0.65">
              {Array.from({ length: 12 }, (_, i) => (
                <line key={`tb-${i}`} x1={80 + i * 5} y1={304 - i * 2.8} x2={86 + i * 5} y2={310 - i * 2.8} />
              ))}
            </g>
          </g>

          {/* Bright ivory & white underbelly with rich woodcut crosshatching */}
          <path
            d="M 216,126 C 244,126 266,144 270,178 C 274,218 244,260 196,270 L 164,248 C 184,204 200,162 216,126 Z"
            fill="#FFFFFF"
            stroke="#1A1714"
            strokeWidth="2.5"
          />

          {/* Scalloped osprey chest necklace & feather flank contouring */}
          <g stroke="#1A1714" strokeLinecap="round" fill="none">
            {/* Necklace barbs */}
            <g strokeWidth="1.5">
              <path d="M 220,150 L 226,158 M 234,148 L 240,156 M 248,152 L 254,160 M 260,158 L 264,166" />
              <path d="M 214,164 L 222,172 M 230,164 L 238,172 M 246,166 L 254,174 M 258,172 L 264,180" />
            </g>
            {/* Dense belly crosshatch shading */}
            <g strokeWidth="1.05" opacity="0.75">
              <path d="M 252,184 C 260,198 258,216 244,232" />
              <path d="M 242,190 C 250,204 248,222 234,238" />
              <path d="M 232,198 C 238,212 236,228 222,244" />
              <path d="M 220,208 C 226,222 222,238 208,254" />
              {/* Opposing crosshatch strokes */}
              <line x1="236" y1="214" x2="252" y2="204" />
              <line x1="228" y1="224" x2="246" y2="214" />
              <line x1="218" y1="236" x2="238" y2="226" />
              <line x1="206" y1="250" x2="224" y2="240" />
            </g>
          </g>

          {/* Fiercely Layered Dark Charcoal Mantle & Sweeping Raptor Wing */}
          <path
            d="M 226,116 C 184,118 140,148 114,198 L 74,290 C 104,284 146,262 178,232 C 206,202 230,164 234,134 Z"
            fill="#1A1714"
            stroke="#1A1714"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />

          {/* Layered scalloped wing coverts (finely etched ivory quill shafts & barbules) */}
          <g fill="none" stroke="#F5EFE0" strokeLinecap="round">
            {/* Scalloped coverts row 1, 2, 3 */}
            <g strokeWidth="1.5">
              {[
                [174, 144], [190, 138], [208, 134],
                [154, 166], [172, 160], [190, 154], [210, 150],
                [136, 190], [154, 182], [172, 176], [190, 170],
                [118, 218], [138, 208], [156, 200], [176, 192],
                [102, 246], [122, 236], [142, 226], [162, 216],
              ].map(([fx, fy], idx) => (
                <path key={`osp-sc-${idx}`} d={`M ${fx},${fy} C ${fx + 7},${fy + 9} ${fx + 16},${fy + 8} ${fx + 20},${fy - 1}`} />
              ))}
            </g>
            {/* Primary flight feather shafts & quills */}
            <g strokeWidth="1.6">
              <line x1="162" y1="212" x2="90" y2="282" />
              <line x1="172" y1="218" x2="104" y2="278" />
              <line x1="182" y1="224" x2="120" y2="272" />
              <line x1="190" y1="230" x2="140" y2="264" />
            </g>
            {/* Fine barbule hatch along primaries */}
            <g strokeWidth="0.85" opacity="0.6">
              {Array.from({ length: 18 }, (_, i) => {
                const px = 100 + i * 4.5;
                const py = 274 - i * 3.2;
                return <line key={`pb-${i}`} x1={px} y1={py} x2={px + 8} y2={py - 6} />;
              })}
            </g>
          </g>

          {/* Crisp Pure-White (#FFFFFF) Gouache Scratches along wing coverts & crest */}
          <g stroke="#FFFFFF" strokeLinecap="round" fill="none">
            <path d="M 190,136 C 198,142 206,140 212,132" strokeWidth="2.2" />
            <path d="M 172,156 C 180,162 188,160 196,152" strokeWidth="2.2" />
            <path d="M 154,178 C 162,184 172,182 178,174" strokeWidth="2.2" />
            <path d="M 136,202 C 146,208 154,206 162,198" strokeWidth="2.2" />
            <path d="M 118,228 C 126,234 134,232 142,224" strokeWidth="1.8" />
            <line x1="148" y1="226" x2="114" y2="260" strokeWidth="1.4" />
          </g>

          {/* Fierce Osprey Crown: Jagged Nape Hackles + Sharp Dark Eye-Mask */}
          <g>
            {/* Pure white crown with jagged crest profile */}
            <path
              d="M 204,126 C 200,98 210,68 238,64 C 258,62 276,78 278,98 C 278,114 266,128 248,134 C 230,138 214,136 204,126 Z"
              fill="#FFFFFF"
              stroke="#1A1714"
              strokeWidth="2.5"
            />
            {/* Jagged nape feathers */}
            <path
              d="M 212,74 L 198,82 L 208,88 L 196,98 L 206,106 L 200,118 L 210,122"
              fill="#FFFFFF"
              stroke="#1A1714"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />

            {/* Iconic dark charcoal bandit eye-mask running across cheek to nape */}
            <path
              d="M 274,90 C 258,92 244,96 226,114 L 204,136 L 224,138 C 240,122 256,106 274,100 Z"
              fill="#1A1714"
              stroke="#1A1714"
              strokeWidth="1.5"
            />
            {/* White eyebrow streak above mask */}
            <path d="M 238,82 C 250,80 262,82 272,86" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" fill="none" />

            {/* Fine crown feather lines */}
            <g stroke="#1A1714" strokeWidth="1.2" strokeLinecap="round" fill="none">
              <path d="M 224,76 C 236,70 250,70 262,74" />
              <path d="M 218,86 C 230,80 244,80 256,84" />
              <path d="M 212,98 C 220,92 230,90 240,90" />
            </g>

            {/* Hooked Dark Charcoal Raptor Beak with Cere & Sharp Nostril */}
            <path
              d="M 272,84 C 290,82 304,90 300,108 C 292,102 280,102 272,102 Z"
              fill="#221E1B"
              stroke="#1A1714"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            {/* Cere (fleshy base of beak) */}
            <path d="M 270,84 C 274,84 278,88 276,96 L 270,98 Z" fill="#6B6258" stroke="#1A1714" strokeWidth="1.2" />
            <ellipse cx="274" cy="89" rx="1.5" ry="0.8" fill="#1A1714" />
            {/* Beak highlight */}
            <line x1="276" y1="88" x2="292" y2="92" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />

            {/* Fierce, Keen Golden-Rimmed Raptor Eye */}
            <circle cx="256" cy="92" r="5.6" fill="#D5B263" stroke="#1A1714" strokeWidth="1.8" />
            {/* Radiating iris lines */}
            <g stroke="#1A1714" strokeWidth="0.8" opacity="0.6">
              <line x1="256" y1="87" x2="256" y2="89" />
              <line x1="256" y1="95" x2="256" y2="97" />
              <line x1="251" y1="92" x2="253" y2="92" />
              <line x1="259" y1="92" x2="261" y2="92" />
            </g>
            <circle cx="256.5" cy="92" r="2.8" fill="#1A1714" />
            <circle cx="257.6" cy="90.6" r="1.2" fill="#FFFFFF" />
            {/* Heavy supraorbital raptor brow ridge */}
            <path d="M 250,86 C 254,84 260,84 264,87" stroke="#1A1714" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          </g>

          {/* Muscular Feathered Legs & Needle-Pointed Raptor Talons Gripping the Snowshoe Bar */}
          <g>
            {/* Feathered thigh ruffs */}
            <path d="M 186,242 C 182,254 186,268 194,276 L 206,266 Z" fill="#FFFFFF" stroke="#1A1714" strokeWidth="1.8" />
            <path d="M 210,234 C 208,246 212,258 220,264 L 228,256 Z" fill="#FFFFFF" stroke="#1A1714" strokeWidth="1.8" />
            {/* Tarsus scales */}
            <g stroke="#1A1714" strokeWidth="2.6" strokeLinecap="round" fill="none">
              <path d="M 194,272 L 198,292" />
              <path d="M 218,260 L 224,280" />
            </g>
            {/* Sharp curved black talons curling tightly around the wooden rail */}
            <g fill="#1A1714" stroke="#1A1714" strokeWidth="1.4" strokeLinejoin="round">
              {/* Left foot talons */}
              <path d="M 194,288 C 196,296 188,302 182,300 C 186,298 190,294 192,288 Z" />
              <path d="M 198,290 C 202,298 196,304 190,302 C 194,299 198,295 198,290 Z" />
              <path d="M 204,288 C 210,296 206,302 200,300 C 204,297 206,293 204,288 Z" />
              {/* Right foot talons */}
              <path d="M 220,276 C 222,284 214,290 208,288 C 212,286 216,282 218,276 Z" />
              <path d="M 224,278 C 228,286 222,292 216,290 C 220,287 224,283 224,278 Z" />
              <path d="M 230,276 C 236,284 232,290 226,288 C 230,285 232,281 230,276 Z" />
            </g>
            {/* Talon sharp specular highlights */}
            <circle cx="184" cy="298" r="0.9" fill="#FFFFFF" />
            <circle cx="192" cy="300" r="0.9" fill="#FFFFFF" />
            <circle cx="210" cy="286" r="0.9" fill="#FFFFFF" />
            <circle cx="218" cy="288" r="0.9" fill="#FFFFFF" />
          </g>
        </g>
      </g>

      {/* Bottom Half: Exact 180-Degree Symmetric Inversion around Center (224, 316) */}
      <use href="#adk-qd-hero-half" transform="rotate(180 224 316)" />

      {/* Carved Diagonal Snowshoe-Lattice Bar Seamless Midline Divider */}
      <g transform="translate(224 316) rotate(-37)">
        {/* Outer ash wood rails */}
        <rect x="-310" y="-18" width="620" height="36" fill="#F5EFE0" stroke="#1A1714" strokeWidth="2.6" />
        {/* Antique-brass inner pin-rules */}
        <line x1="-310" y1="-13" x2="310" y2="-13" stroke="#9A7B46" strokeWidth="2" />
        <line x1="-310" y1="13" x2="310" y2="13" stroke="#9A7B46" strokeWidth="2" />
        {/* Subtle woodgrain lines in rails */}
        <g stroke="#1A1714" strokeWidth="0.8" strokeLinecap="round" opacity="0.45">
          <line x1="-280" y1="-16" x2="-140" y2="-16" />
          <line x1="-80" y1="-16" x2="110" y2="-16" />
          <line x1="170" y1="-16" x2="290" y2="-16" />
          <line x1="-240" y1="16" x2="-90" y2="16" />
          <line x1="30" y1="16" x2="210" y2="16" />
        </g>
        {/* Intricate octagonal babiche rawhide snowshoe lattice weave */}
        {Array.from({ length: 28 }, (_, i) => {
          const lx = -290 + i * 21;
          return (
            <g key={`qd-lattice-${i}`} stroke="#1A1714" strokeWidth="1.6">
              <line x1={lx} y1="-12" x2={lx + 21} y2="12" />
              <line x1={lx + 21} y1="-12" x2={lx} y2="12" />
              {/* Center tie knot */}
              <circle cx={lx + 10.5} cy={0} r="1.3" fill="#9A7B46" stroke="#1A1714" strokeWidth="0.8" />
            </g>
          );
        })}
      </g>
    </svg>
  );
};
