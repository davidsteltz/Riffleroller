import React, { useId } from 'react';
import {
  DecoSculptedHead,
  ThothDecoBackdrop,
  ThothLithoDefs,
  ThothLithoFinishOverlay,
} from './ThothLithoDefs';

/**
 * Rich, sculpted art-deco lithograph plates for the 11 Major Arcana not backed
 * by standalone raster plates (III, IV, V, VII, IX, X, XII, XV, XVI, XVIII, XIX).
 * Each composition integrates figure, symbolism, chiaroscuro planes, radial arcs,
 * and matte printmaking grain into the exact Riffleroller workshop aesthetic.
 */
export const ThothMajorLithoPlate: React.FC<{ index: number }> = ({ index }) => {
  const uid = `mj-${index}-${useId().replace(/:/g, '')}`;
  const brass = `url(#thoth-brass-${uid})`;
  const brassDeep = `url(#thoth-brass-deep-${uid})`;
  const ivory = `url(#thoth-ivory-${uid})`;
  const verdigris = `url(#thoth-verdigris-${uid})`;
  const vermilion = `url(#thoth-vermilion-${uid})`;
  const lapis = `url(#thoth-lapis-${uid})`;
  const plum = `url(#thoth-plum-${uid})`;
  const pewter = `url(#thoth-pewter-${uid})`;
  const hatch = `url(#thoth-hatch-d-${uid})`;

  return (
    <svg
      viewBox="0 0 180 270"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <ThothLithoDefs uid={uid} />

      {/* III. THE EMPRESS — The Orchard Architect */}
      {index === 3 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            base="#583343"
            facetA="#894F62"
            facetB="#3B6958"
            facetC="#DF9E3C"
            rayColor="#F5EDE0"
            centerY={92}
          />
          {/* Terraced limestone sundial arch behind figure */}
          <path
            d="M20 264 V116 A70 68 0 0 1 160 116 V264"
            fill="#F4E5D2"
            fillOpacity="0.16"
            stroke={brass}
            strokeWidth="2.4"
          />
          <path
            d="M32 264 V118 A58 56 0 0 1 148 118 V264"
            fill="none"
            stroke="#1A1511"
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          {/* Brass sundial degree ticks & Venus crown halo */}
          <circle cx="90" cy="64" r="30" fill={brass} fillOpacity="0.22" stroke={brass} strokeWidth="2" />
          <line x1="90" y1="94" x2="90" y2="112" stroke={brass} strokeWidth="2.4" />
          {/* Seated verdigris & saffron pleated gown */}
          <polygon points="48,256 72,118 108,118 134,256" fill={verdigris} stroke="#1A1511" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="90,118 108,118 134,256 90,256" fill={hatch} />
          <polygon points="74,118 90,148 106,118 114,256 66,256" fill={brass} fillOpacity="0.88" stroke="#1A1511" strokeWidth="1.4" />
          {/* Sculpted arms holding compass & branch of figs */}
          <polyline points="72,126 42,148 54,166" fill="none" stroke="#1A1511" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="72,126 42,148 54,166" fill="none" stroke={ivory} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="108,126 136,144 126,164" fill="none" stroke="#1A1511" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="108,126 136,144 126,164" fill="none" stroke={ivory} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Compass divider in left hand & ripening pomegranate/fig in right */}
          <polygon points="52,164 42,196 47,196 54,170 61,196 66,196" fill={brass} stroke="#1A1511" strokeWidth="1.2" />
          <circle cx="128" cy="158" r="10" fill={vermilion} stroke="#1A1511" strokeWidth="1.5" />
          <polygon points="124,148 128,142 132,148" fill={brass} stroke="#1A1511" strokeWidth="1.1" />
          {/* Crowned head */}
          <polygon points="73,66 79,52 90,60 101,52 107,66" fill={brass} stroke="#1A1511" strokeWidth="1.4" strokeLinejoin="round" />
          <DecoSculptedHead cx={90} cy={80} scale={1.12} tone="ivory" />
          {/* Checkered orchard plinth */}
          <polygon points="16,256 164,256 174,270 6,270" fill={plum} stroke="#1A1511" strokeWidth="1.6" />
          <polygon points="50,256 130,256 136,270 44,270" fill={brassDeep} opacity="0.55" />
        </g>
      )}

      {/* IV. THE EMPEROR — Surveyor of Vermilion */}
      {index === 4 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            base="#8F2A18"
            facetA="#DF9E3C"
            facetB="#1D446B"
            facetC="#5E1D14"
            rayColor="#F5EDE0"
            centerY={104}
          />
          {/* Monumental limestone throne monolith */}
          <polygon points="30,264 38,84 142,84 150,264" fill={lapis} stroke="#1A1511" strokeWidth="2" />
          <polygon points="90,84 142,84 150,264 90,264" fill={hatch} />
          <rect x="44" y="96" width="92" height="156" fill="none" stroke={brass} strokeWidth="1.2" strokeOpacity="0.65" />
          {/* Sovereign red-and-brass architectural mantle */}
          <polygon points="40,250 56,118 124,118 140,250" fill={vermilion} stroke="#1A1511" strokeWidth="1.9" strokeLinejoin="round" />
          <polygon points="90,118 124,118 140,250 90,250" fill={hatch} />
          <polygon points="62,118 90,154 118,118 118,142 90,178 62,142" fill={brass} stroke="#1A1511" strokeWidth="1.5" />
          {/* Right hand holding giant surveyor's plumb-staff */}
          <line x1="134" y1="54" x2="134" y2="248" stroke="#1A1511" strokeWidth="6.5" strokeLinecap="round" />
          <line x1="134" y1="54" x2="134" y2="248" stroke={brass} strokeWidth="3.8" strokeLinecap="round" />
          <polygon points="116,58 152,58 134,36" fill={brass} stroke="#1A1511" strokeWidth="1.5" />
          <polygon points="128,196 140,196 134,214" fill={ivory} stroke="#1A1511" strokeWidth="1.2" />
          {/* Left arm resting on stepped brass orb */}
          <polyline points="56,126 38,162 56,184" fill="none" stroke="#1A1511" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="56,126 38,162 56,184" fill="none" stroke={ivory} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="58" cy="186" r="13" fill={brass} stroke="#1A1511" strokeWidth="1.6" />
          <line x1="45" y1="186" x2="71" y2="186" stroke="#1A1511" strokeWidth="1.2" />
          <line x1="58" y1="173" x2="58" y2="199" stroke="#1A1511" strokeWidth="1.2" />
          {/* Sculpted stern profile & horned Aries helm */}
          <path d="M68,76 Q64,52 78,48 Q84,56 76,66" fill={brass} stroke="#1A1511" strokeWidth="1.5" />
          <path d="M112,76 Q116,52 102,48 Q96,56 104,66" fill={brass} stroke="#1A1511" strokeWidth="1.5" />
          <polygon points="75,68 90,46 105,68" fill={brassDeep} stroke="#1A1511" strokeWidth="1.5" />
          <DecoSculptedHead cx={90} cy={82} scale={1.12} tone="bronze" facing="right" />
          {/* Quartered red floor */}
          <polygon points="0,250 180,250 180,270 0,270" fill="#2A120D" />
          <line x1="90" y1="250" x2="90" y2="270" stroke={brass} strokeWidth="2" />
        </g>
      )}

      {/* V. THE HIEROPHANT — The Brass Cantor */}
      {index === 5 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            base="#3B2326"
            facetA="#6E454A"
            facetB="#1D446B"
            facetC="#B8964A"
            rayColor="#F5EDE0"
            centerY={96}
          />
          {/* Vaulted stained-glass apse with concentric acoustic brass rings */}
          <circle cx="90" cy="86" r="56" fill="none" stroke={brass} strokeWidth="1.4" strokeOpacity="0.65" />
          <circle cx="90" cy="86" r="40" fill="none" stroke="#F5EDE0" strokeWidth="1.1" strokeOpacity="0.55" />
          {/* Suspended Fifth Acoustic Plate */}
          <polygon points="90,26 124,60 90,94 56,60" fill={brass} fillOpacity="0.92" stroke="#1A1511" strokeWidth="1.9" />
          <polygon points="90,38 112,60 90,82 68,60" fill={vermilion} stroke="#1A1511" strokeWidth="1.4" />
          <circle cx="90" cy="60" r="6" fill={ivory} stroke="#1A1511" strokeWidth="1.3" />
          {/* Flanking brass acolytes / twin temple pillars */}
          <rect x="20" y="138" width="16" height="126" fill={lapis} stroke="#1A1511" strokeWidth="1.6" />
          <rect x="144" y="138" width="16" height="126" fill={lapis} stroke="#1A1511" strokeWidth="1.6" />
          {/* Hierophant in crimson-and-verdigris triple stole */}
          <polygon points="48,264 66,120 114,120 132,264" fill={vermilion} stroke="#1A1511" strokeWidth="1.9" />
          <polygon points="78,120 102,120 108,264 72,264" fill={verdigris} stroke="#1A1511" strokeWidth="1.4" />
          {/* Triple transverse liturgical crossbars */}
          <line x1="66" y1="154" x2="114" y2="154" stroke={brass} strokeWidth="2.8" />
          <line x1="60" y1="184" x2="120" y2="184" stroke={brass} strokeWidth="2.4" />
          <line x1="56" y1="216" x2="124" y2="216" stroke={brass} strokeWidth="2" />
          {/* Raised hands with triple-crowned bell mallet & brass key */}
          <polyline points="66,128 46,112 56,88" fill="none" stroke="#1A1511" strokeWidth="5.6" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="66,128 46,112 56,88" fill="none" stroke={ivory} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="56" y1="88" x2="72" y2="66" stroke={brass} strokeWidth="2.6" strokeLinecap="round" />
          <polyline points="114,128 134,116 128,150" fill="none" stroke="#1A1511" strokeWidth="5.6" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="114,128 134,116 128,150" fill="none" stroke={ivory} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Triple miter & sculpted face */}
          <polygon points="77,80 90,46 103,80" fill={brass} stroke="#1A1511" strokeWidth="1.5" />
          <DecoSculptedHead cx={90} cy={96} scale={1.06} tone="ivory" />
        </g>
      )}

      {/* VII. THE CHARIOT — The Rail-Captain */}
      {index === 7 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            base="#182C3C"
            facetA="#DF9E3C"
            facetB="#518772"
            facetC="#C44329"
            rayColor="#F5EDE0"
            centerY={88}
          />
          {/* Bridged stone viaduct spanning diagonal waves */}
          <path d="M0 198 H180 V270 H0 Z" fill="#101E2B" />
          <path d="M12 270 V218 A20 20 0 0 1 52 218 V270 M68 270 V218 A20 20 0 0 1 108 218 V270 M124 270 V218 A20 20 0 0 1 164 218 V270" fill="#1D3D59" stroke={brass} strokeWidth="1.2" />
          {/* Twin opposing geometric steeds/sphinxes */}
          <polygon points="16,222 24,174 52,166 56,222" fill={ivory} stroke="#1A1511" strokeWidth="1.7" />
          <polygon points="164,222 156,174 128,166 124,222" fill="#232B38" stroke={brass} strokeWidth="1.5" />
          {/* Armored Chariot rail-cabin & canopy */}
          <polygon points="48,100 132,100 124,186 56,186" fill={brass} stroke="#1A1511" strokeWidth="2" />
          <polygon points="90,100 132,100 124,186 90,186" fill={hatch} />
          <polygon points="42,100 90,46 138,100" fill={lapis} stroke="#1A1511" strokeWidth="1.9" />
          <polygon points="56,100 90,62 124,100" fill={vermilion} stroke="#1A1511" strokeWidth="1.4" />
          {/* Twin spiked rail wheels */}
          <circle cx="48" cy="196" r="22" fill={lapis} stroke={brass} strokeWidth="3" />
          <circle cx="48" cy="196" r="7" fill={brass} stroke="#1A1511" strokeWidth="1.4" />
          <circle cx="132" cy="196" r="22" fill={lapis} stroke={brass} strokeWidth="3" />
          <circle cx="132" cy="196" r="7" fill={brass} stroke="#1A1511" strokeWidth="1.4" />
          {/* Armored Rail-Captain gripping plumbline */}
          <polygon points="68,144 74,104 106,104 112,144" fill={verdigris} stroke="#1A1511" strokeWidth="1.6" />
          <polygon points="78,108 90,126 102,108" fill={brass} stroke="#1A1511" strokeWidth="1.2" />
          <DecoSculptedHead cx={90} cy={84} scale={0.96} tone="bronze" />
          <line x1="90" y1="126" x2="90" y2="180" stroke="#F5EDE0" strokeWidth="1.6" />
          <polygon points="84,178 96,178 90,192" fill={brass} stroke="#1A1511" strokeWidth="1.2" />
        </g>
      )}

      {/* IX. THE HERMIT — The Lantern-Scribe */}
      {index === 9 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            base="#1A1926"
            facetA="#2E374D"
            facetB="#473344"
            facetC="#B8964A"
            rayColor="#DF9E3C"
            centerX={116}
            centerY={94}
          />
          {/* Isometric descending slate staircase */}
          <polygon points="0,180 42,180 42,202 84,202 84,224 126,224 126,246 180,246 180,270 0,270" fill="#12141E" stroke={brass} strokeWidth="1.2" />
          {/* Cone of projected lantern geometry */}
          <polygon points="124,96 180,68 180,224 52,224" fill="#DF9E3C" fillOpacity="0.18" />
          <polygon points="124,96 168,144 96,184" fill="none" stroke="#F5EDE0" strokeWidth="0.9" strokeOpacity="0.45" />
          {/* Cloaked sage descending left-to-right */}
          <polygon points="34,244 62,82 96,86 106,244" fill={verdigris} stroke="#1A1511" strokeWidth="1.9" strokeLinejoin="round" />
          <polygon points="62,82 78,244 34,244" fill={hatch} />
          {/* Hooded cowl & sculpted profile facing right */}
          <polygon points="56,92 70,50 96,60 90,94" fill={lapis} stroke="#1A1511" strokeWidth="1.7" />
          <DecoSculptedHead cx={78} cy={78} scale={0.96} tone="ivory" facing="right" />
          {/* Scribe staff in left hand */}
          <line x1="56" y1="110" x2="42" y2="238" stroke="#1A1511" strokeWidth="5" strokeLinecap="round" />
          <line x1="56" y1="110" x2="42" y2="238" stroke={brass} strokeWidth="2.6" strokeLinecap="round" />
          {/* Outstretched hand & 6-pointed geometric brass lantern */}
          <polyline points="84,112 114,104 124,96" fill="none" stroke="#1A1511" strokeWidth="5.4" strokeLinecap="round" />
          <polyline points="84,112 114,104 124,96" fill="none" stroke={ivory} strokeWidth="3" strokeLinecap="round" />
          <line x1="124" y1="96" x2="124" y2="110" stroke={brass} strokeWidth="2" />
          <polygon points="112,110 136,110 140,136 124,146 108,136" fill={brass} fillOpacity="0.92" stroke="#1A1511" strokeWidth="1.6" />
          <polygon points="124,116 132,130 116,130" fill="#FFF7DE" />
          <polygon points="124,138 132,124 116,124" fill="#FFF7DE" fillOpacity="0.72" />
        </g>
      )}

      {/* X. FORTUNE — The Flywheel */}
      {index === 10 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            base="#142C47"
            facetA="#DF9E3C"
            facetB="#724658"
            facetC="#518772"
            rayColor="#F5EDE0"
            centerY={132}
          />
          {/* Diagonal industrial brass beams */}
          <line x1="12" y1="262" x2="168" y2="18" stroke={brassDeep} strokeWidth="8" opacity="0.5" />
          <line x1="168" y1="262" x2="12" y2="18" stroke={brassDeep} strokeWidth="8" opacity="0.5" />
          {/* Three counter-rotating horological gear rings */}
          <circle cx="90" cy="132" r="66" fill={plum} fillOpacity="0.45" stroke={brass} strokeWidth="4.5" />
          <circle cx="90" cy="132" r="52" fill={lapis} fillOpacity="0.88" stroke="#F5EDE0" strokeWidth="1.5" strokeDasharray="6 4" />
          <circle cx="90" cy="132" r="34" fill={verdigris} fillOpacity="0.82" stroke={brass} strokeWidth="2.8" />
          {/* Eight compass spokes */}
          {Array.from({ length: 8 }, (_, k) => k * 45).map((deg) => (
            <line
              key={deg}
              x1={90 + Math.cos((deg * Math.PI) / 180) * 14}
              y1={132 + Math.sin((deg * Math.PI) / 180) * 14}
              x2={90 + Math.cos((deg * Math.PI) / 180) * 64}
              y2={132 + Math.sin((deg * Math.PI) / 180) * 64}
              stroke={brass}
              strokeWidth={deg % 90 === 0 ? 3 : 1.5}
            />
          ))}
          {/* Winged Sphinx sentinel perched atop the meridian rim */}
          <polygon points="74,64 90,34 106,64" fill={brass} stroke="#1A1511" strokeWidth="1.7" />
          <polygon points="52,58 78,52 72,66" fill={ivory} stroke="#1A1511" strokeWidth="1.3" />
          <polygon points="128,58 102,52 108,66" fill={ivory} stroke="#1A1511" strokeWidth="1.3" />
          <circle cx="90" cy="48" r="7" fill={vermilion} stroke="#1A1511" strokeWidth="1.4" />
          {/* Rising golden jackal-weight (left) & descending slate serpent-weight (right) */}
          <polygon points="24,140 38,94 46,140" fill={brass} stroke="#1A1511" strokeWidth="1.5" />
          <polygon points="134,132 146,184 156,132" fill={vermilion} stroke="#1A1511" strokeWidth="1.5" />
          {/* Central jewel hub */}
          <polygon points="90,114 108,132 90,150 72,132" fill={ivory} stroke="#1A1511" strokeWidth="1.8" />
          <circle cx="90" cy="132" r="7" fill={vermilion} stroke="#1A1511" strokeWidth="1.3" />
        </g>
      )}

      {/* XII. THE HANGED MAN — The Inverted Plumb */}
      {index === 12 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            base="#1B3C3A"
            facetA="#1D446B"
            facetB="#C44329"
            facetC="#DF9E3C"
            rayColor="#F5EDE0"
            centerY={186}
          />
          {/* Submerged arched cistern wall & still water mirror below */}
          <rect x="0" y="220" width="180" height="50" fill={lapis} opacity="0.82" />
          <ellipse cx="90" cy="236" rx="64" ry="8" fill="none" stroke={brass} strokeWidth="1.3" strokeOpacity="0.65" />
          {/* Heavy top keystone beam & T-gallows */}
          <rect x="18" y="18" width="144" height="16" fill={brass} stroke="#1A1511" strokeWidth="1.8" />
          <polygon points="74,18 106,18 98,42 82,42" fill={vermilion} stroke="#1A1511" strokeWidth="1.5" />
          {/* Suspended plumb rope */}
          <line x1="90" y1="42" x2="90" y2="86" stroke="#F5EDE0" strokeWidth="3.2" />
          {/* Radiant golden halo glowing around inverted head */}
          <circle cx="90" cy="186" r="28" fill={brass} fillOpacity="0.28" stroke={brass} strokeWidth="1.6" />
          <circle cx="90" cy="186" r="19" fill="#F5EDE0" fillOpacity="0.2" stroke="#F5EDE0" strokeWidth="1" />
          {/* Inverted suspended figure: left leg bent in triangle of 4, right leg upright */}
          <polyline points="90,82 90,118" stroke="#1A1511" strokeWidth="9" strokeLinecap="round" />
          <polyline points="90,82 90,118" stroke={ivory} strokeWidth="6" strokeLinecap="round" />
          <polyline points="90,118 62,102 88,92" fill="none" stroke="#1A1511" strokeWidth="8" strokeLinejoin="round" />
          <polyline points="90,118 62,102 88,92" fill="none" stroke={verdigris} strokeWidth="5" strokeLinejoin="round" />
          {/* Vermilion faceted tunic torso */}
          <polygon points="70,118 110,118 104,174 76,174" fill={vermilion} stroke="#1A1511" strokeWidth="1.8" />
          <polygon points="90,118 110,118 104,174 90,174" fill={hatch} />
          {/* Arms calmly holding unfurled geometric scroll */}
          <polyline points="76,162 56,192 78,208" fill="none" stroke="#1A1511" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="76,162 56,192 78,208" fill="none" stroke={ivory} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="104,162 124,192 102,208" fill="none" stroke="#1A1511" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="104,162 124,192 102,208" fill="none" stroke={ivory} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          {/* Blueprint scroll */}
          <rect x="66" y="204" width="48" height="16" rx="2" fill="#F5EDE0" stroke="#1A1511" strokeWidth="1.4" />
          <line x1="74" y1="212" x2="106" y2="212" stroke={lapis} strokeWidth="1.2" />
          {/* Inverted calm head rotated 180° */}
          <g transform="translate(90,186) rotate(180)">
            <DecoSculptedHead cx={0} cy={0} scale={0.95} tone="ivory" />
          </g>
        </g>
      )}

      {/* XV. THE DEVIL — The Foundry Warden */}
      {index === 15 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            base="#2D161C"
            facetA="#C44329"
            facetB="#1D446B"
            facetC="#DF9E3C"
            rayColor="#DF9E3C"
            centerY={96}
          />
          {/* Angular bat-like brass-and-plum wings framing the figure */}
          <polygon points="90,104 12,38 22,126 56,118" fill={plum} stroke="#1A1511" strokeWidth="1.8" />
          <polygon points="90,104 168,38 158,126 124,118" fill={plum} stroke="#1A1511" strokeWidth="1.8" />
          <line x1="16" y1="42" x2="86" y2="104" stroke={brass} strokeWidth="1.6" />
          <line x1="164" y1="42" x2="94" y2="104" stroke={brass} strokeWidth="1.6" />
          {/* Obsidian & brass anvil plinth */}
          <polygon points="36,214 144,214 126,238 148,266 32,266 54,238" fill="#181920" stroke={brass} strokeWidth="1.6" />
          {/* Bronze sculpted titan torso perched above anvil */}
          <polygon points="56,96 124,96 108,188 72,188" fill={vermilion} stroke="#1A1511" strokeWidth="1.9" />
          <polygon points="90,96 124,96 108,188 90,188" fill={hatch} />
          <polygon points="70,188 110,188 122,216 58,216" fill="#232B38" stroke="#1A1511" strokeWidth="1.6" />
          {/* Raised forge torch & lowered sign of irony */}
          <polyline points="56,104 34,80 42,56" fill="none" stroke="#1A1511" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="56,104 34,80 42,56" fill="none" stroke={brass} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="32,56 52,56 42,26" fill="#DF9E3C" stroke="#1A1511" strokeWidth="1.4" />
          <polyline points="124,104 144,132 134,160" fill="none" stroke="#1A1511" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="124,104 144,132 134,160" fill="none" stroke={brass} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Sweeping goat horns & third-eye meridian crown */}
          <path d="M74,64 Q44,24 28,36 Q48,46 66,70" fill={brass} stroke="#1A1511" strokeWidth="1.6" />
          <path d="M106,64 Q136,24 152,36 Q132,46 114,70" fill={brass} stroke="#1A1511" strokeWidth="1.6" />
          <DecoSculptedHead cx={90} cy={78} scale={1.06} tone="bronze" />
          <polygon points="90,54 96,62 90,70 84,62" fill="#FFF7DE" stroke="#1A1511" strokeWidth="1.2" />
          {/* Unlocked brass chain links below */}
          <ellipse cx="70" cy="242" rx="14" ry="8" fill="none" stroke={brass} strokeWidth="2.8" />
          <path d="M98 242 a14 8 0 1 1 24 4" fill="none" stroke={brass} strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}

      {/* XVI. THE TOWER — The Split Spire */}
      {index === 16 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            base="#24161A"
            facetA="#C44329"
            facetB="#1D446B"
            facetC="#DF9E3C"
            rayColor="#DF9E3C"
            centerX={120}
            centerY={56}
          />
          {/* Calm blue bay waters across lower horizon */}
          <polygon points="0,224 180,214 180,270 0,270" fill={lapis} stroke="#1A1511" strokeWidth="1.4" />
          <line x1="0" y1="238" x2="180" y2="232" stroke="#518772" strokeWidth="1.6" opacity="0.7" />
          {/* Tilted fractured lower & upper spire halves */}
          <polygon points="56,238 62,118 110,148 118,238" fill={plum} stroke="#1A1511" strokeWidth="2" />
          <polygon points="64,96 74,48 116,66 108,128" fill={vermilion} stroke="#1A1511" strokeWidth="1.9" />
          {/* Tilted brass crown dislodged cleanly */}
          <polygon points="82,42 102,16 112,34 128,20 132,48" fill={brass} stroke="#1A1511" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Jagged sunlit lightning arc cleaving through the mortar line */}
          <polygon
            points="166,10 104,76 122,82 64,144 92,152 28,224 54,202 88,158 68,150 112,92 94,84 150,24"
            fill="#F6E2A2"
            stroke="#1A1511"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Flying green shutters & falling masonry shards */}
          <rect x="28" y="88" width="16" height="10" transform="rotate(-28 36 93)" fill={verdigris} stroke="#1A1511" strokeWidth="1.3" />
          <rect x="132" y="124" width="18" height="11" transform="rotate(24 141 129)" fill={verdigris} stroke="#1A1511" strokeWidth="1.3" />
          <polygon points="136,166 146,160 150,174" fill={brass} stroke="#1A1511" strokeWidth="1.2" />
        </g>
      )}

      {/* XVIII. THE MOON — The Gate of Refraction */}
      {index === 18 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            base="#211830"
            facetA="#472E56"
            facetB="#1D446B"
            facetC="#518772"
            rayColor="#DF9E3C"
            centerY={72}
          />
          {/* Double eclipsed brass & indigo lunar disk */}
          <circle cx="90" cy="68" r="36" fill={brass} stroke="#1A1511" strokeWidth="2" />
          <circle cx="98" cy="62" r="28" fill="#181226" />
          <circle cx="90" cy="68" r="46" fill="none" stroke={brass} strokeWidth="1" strokeDasharray="3 3" />
          {/* Twin flanking dark basalt pylons */}
          <polygon points="16,246 28,96 58,96 64,246" fill="#141824" stroke={brass} strokeWidth="1.6" />
          <polygon points="116,246 122,96 152,96 164,246" fill="#141824" stroke={brass} strokeWidth="1.6" />
          <line x1="28" y1="120" x2="58" y2="120" stroke={brass} strokeWidth="1.3" />
          <line x1="122" y1="120" x2="152" y2="120" stroke={brass} strokeWidth="1.3" />
          {/* Mirrored winding corridor path of indigo water & stone */}
          <polygon points="74,116 106,116 142,270 38,270" fill={lapis} stroke={brass} strokeWidth="1.4" />
          <polygon points="90,116 102,116 120,270 68,270" fill={verdigris} fillOpacity="0.45" />
          {/* Sculpted twin hounds / jackals howling at the crescent */}
          <polygon points="34,236 52,184 72,202 64,242" fill={vermilion} stroke="#1A1511" strokeWidth="1.6" />
          <polygon points="48,186 58,166 64,188" fill={ivory} stroke="#1A1511" strokeWidth="1.4" />
          <polygon points="146,236 128,184 108,202 116,242" fill={ivory} stroke="#1A1511" strokeWidth="1.6" />
          <polygon points="132,186 122,166 116,188" fill={brass} stroke="#1A1511" strokeWidth="1.4" />
          {/* Geometric scarab-crest rising in lower foreground */}
          <polygon points="90,224 104,242 90,258 76,242" fill={brass} stroke="#1A1511" strokeWidth="1.5" />
        </g>
      )}

      {/* XIX. THE SUN — The Heliostat */}
      {index === 19 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            base="#9E3721"
            facetA="#DF9E3C"
            facetB="#F5EDE0"
            facetC="#518772"
            rayColor="#FFF7DE"
            centerY={86}
            rayCount={16}
          />
          {/* Twelve sculpted brass heliostat petals at zenith */}
          {Array.from({ length: 12 }, (_, k) => k * 30).map((deg) => (
            <g key={deg} transform={`translate(90,84) rotate(${deg})`}>
              <polygon
                points="0,-52 8,-24 -8,-24"
                fill={deg % 60 === 0 ? '#F3D891' : '#C9832B'}
                stroke="#1A1511"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </g>
          ))}
          <circle cx="90" cy="84" r="24" fill="#FFF7DE" stroke="#1A1511" strokeWidth="2" />
          <circle cx="90" cy="84" r="14" fill={brass} stroke="#1A1511" strokeWidth="1.4" />
          <circle cx="90" cy="84" r="5" fill={vermilion} />
          {/* Low limestone wall & verdant terraced base */}
          <rect x="0" y="168" width="180" height="28" fill="#EBDAC0" stroke="#1A1511" strokeWidth="1.6" />
          <polygon points="0,196 180,196 180,270 0,270" fill={verdigris} stroke="#1A1511" strokeWidth="1.6" />
          {/* Twin radiant dancers stepping forward hand-in-hand */}
          <polygon points="48,246 60,180 78,180 74,246" fill={vermilion} stroke="#1A1511" strokeWidth="1.6" />
          <DecoSculptedHead cx={68} cy={166} scale={0.82} tone="bronze" facing="right" />
          <polygon points="106,246 102,180 120,180 132,246" fill={lapis} stroke="#1A1511" strokeWidth="1.6" />
          <DecoSculptedHead cx={112} cy={166} scale={0.82} tone="ivory" facing="left" />
          <polyline points="74,192 90,196 106,192" fill="none" stroke={ivory} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      <ThothLithoFinishOverlay uid={uid} />
    </svg>
  );
};
