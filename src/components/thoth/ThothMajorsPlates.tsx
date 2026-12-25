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

      {/* V. THE HIEROPHANT — The Architect of Sacred Law */}
      {index === 5 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            base="#2F1C20"
            facetA="#6E3D45"
            facetB="#1D446B"
            facetC="#B8964A"
            rayColor="#F5EDE0"
            centerY={90}
            rayCount={16}
          />
          {/* Stepped monumental temple pylons */}
          <rect x="14" y="64" width="22" height="200" fill="#182332" stroke={brass} strokeWidth="1.6" />
          <polygon points="14,64 36,64 25,42" fill={brass} stroke="#1A1511" strokeWidth="1.4" />
          <rect x="144" y="64" width="22" height="200" fill="#182332" stroke={brass} strokeWidth="1.6" />
          <polygon points="144,64 166,64 155,42" fill={brass} stroke="#1A1511" strokeWidth="1.4" />

          {/* Concentric acoustic cathedral arch & Sacred Pentagram */}
          <circle cx="90" cy="80" r="54" fill="none" stroke={brass} strokeWidth="1.8" strokeOpacity="0.75" />
          <circle cx="90" cy="80" r="42" fill="none" stroke="#F5EDE0" strokeWidth="1.1" strokeOpacity="0.55" strokeDasharray="4 3" />
          <polygon points="90,32 102,68 138,68 108,90 120,126 90,104 60,126 72,90 42,68 78,68" fill="none" stroke={brass} strokeWidth="1.3" strokeOpacity="0.8" />

          {/* The Winged Taurus Capital / Plinth behind throne */}
          <polygon points="40,240 64,124 116,124 140,240" fill={plum} stroke="#1A1511" strokeWidth="2" />
          <polygon points="90,124 116,124 140,240 90,240" fill={hatch} />

          {/* Hierophant in crimson pontifical mantle with triple-band stole */}
          <polygon points="46,264 68,104 112,104 134,264" fill={vermilion} stroke="#1A1511" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="76,104 104,104 110,264 70,264" fill={verdigris} stroke="#1A1511" strokeWidth="1.5" />
          {/* Liturgical gold breastplate with 9 jewel facets */}
          <polygon points="74,112 106,112 100,148 80,148" fill={brass} stroke="#1A1511" strokeWidth="1.4" />
          <circle cx="90" cy="126" r="4" fill={vermilion} />
          <circle cx="82" cy="138" r="3" fill={lapis} />
          <circle cx="98" cy="138" r="3" fill={lapis} />

          {/* Left hand holding the Triple-Cross Pontifical Wand */}
          <line x1="134" y1="36" x2="134" y2="246" stroke="#1A1511" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="134" y1="36" x2="134" y2="246" stroke={brass} strokeWidth="3" strokeLinecap="round" />
          {/* Triple crossbars */}
          <line x1="120" y1="48" x2="148" y2="48" stroke={brass} strokeWidth="2.8" />
          <line x1="114" y1="64" x2="154" y2="64" stroke={brass} strokeWidth="3.2" />
          <line x1="124" y1="80" x2="144" y2="80" stroke={brass} strokeWidth="2.4" />
          <circle cx="134" cy="34" r="5" fill={ivory} stroke="#1A1511" strokeWidth="1.2" />

          {/* Right hand raised in blessing (esoteric mudra) */}
          <polyline points="68,124 50,110 56,86" fill="none" stroke="#1A1511" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="68,124 50,110 56,86" fill="none" stroke={ivory} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <polygon points="52,86 62,86 60,70 54,70" fill={ivory} stroke="#1A1511" strokeWidth="1.1" />

          {/* Triple-tiered papal tiara with spiral ram horns */}
          <path d="M68,74 Q56,48 70,38 Q78,48 72,62" fill={brass} stroke="#1A1511" strokeWidth="1.4" />
          <path d="M112,74 Q124,48 110,38 Q102,48 108,62" fill={brass} stroke="#1A1511" strokeWidth="1.4" />
          <polygon points="76,74 90,32 104,74" fill={brass} stroke="#1A1511" strokeWidth="1.7" />
          <line x1="74" y1="60" x2="106" y2="60" stroke={brassDeep} strokeWidth="2.2" />
          <line x1="78" y1="46" x2="102" y2="46" stroke={brassDeep} strokeWidth="2" />
          <DecoSculptedHead cx={90} cy={88} scale={1.08} tone="ivory" />

          {/* Twin kneeling initiates in profile in foreground plinths */}
          <polygon points="20,264 42,216 46,264" fill="#182332" stroke="#1A1511" strokeWidth="1.4" />
          <circle cx="36" cy="214" r="6" fill={ivory} stroke="#1A1511" strokeWidth="1.1" />
          <polygon points="160,264 138,216 134,264" fill="#182332" stroke="#1A1511" strokeWidth="1.4" />
          <circle cx="144" cy="214" r="6" fill={ivory} stroke="#1A1511" strokeWidth="1.1" />
        </g>
      )}

      {/* VII. THE CHARIOT — The Sovereign of the Rotating Canopy */}
      {index === 7 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            base="#102538"
            facetA="#DF9E3C"
            facetB="#3B6958"
            facetC="#C44329"
            rayColor="#DCE8EF"
            centerY={84}
            rayCount={16}
          />
          {/* Starry domed canopy of azure night with 8-point stars */}
          <path d="M24 106 A68 62 0 0 1 156 106 Z" fill={lapis} stroke={brass} strokeWidth="2.2" />
          <polygon points="90,48 93,56 102,56 94,62 97,70 90,64 83,70 86,62 78,56 87,56" fill="#F5EDE0" />
          <polygon points="56,66 58,72 65,72 59,76 61,82 56,78 51,82 53,76 47,72 54,72" fill={brass} />
          <polygon points="124,66 126,72 133,72 127,76 129,82 124,78 119,82 121,76 115,72 122,72" fill={brass} />

          {/* Four monumental stone pillars supporting the chariot canopy */}
          <line x1="30" y1="106" x2="30" y2="198" stroke={brass} strokeWidth="3.5" />
          <line x1="42" y1="106" x2="42" y2="198" stroke="#102538" strokeWidth="2.5" />
          <line x1="150" y1="106" x2="150" y2="198" stroke={brass} strokeWidth="3.5" />
          <line x1="138" y1="106" x2="138" y2="198" stroke="#102538" strokeWidth="2.5" />

          {/* Armored Cubic Chariot Body */}
          <polygon points="40,140 140,140 132,204 48,204" fill={brassDeep} stroke="#1A1511" strokeWidth="2.2" />
          <polygon points="90,140 140,140 132,204 90,204" fill={hatch} />
          <polygon points="54,150 126,150 120,194 60,194" fill={verdigris} stroke="#1A1511" strokeWidth="1.5" />

          {/* Twin Spiked Wheel hubs */}
          <circle cx="36" cy="204" r="26" fill={lapis} stroke={brass} strokeWidth="3.4" />
          <circle cx="36" cy="204" r="10" fill={brass} stroke="#1A1511" strokeWidth="1.6" />
          <circle cx="144" cy="204" r="26" fill={lapis} stroke={brass} strokeWidth="3.4" />
          <circle cx="144" cy="204" r="10" fill={brass} stroke="#1A1511" strokeWidth="1.6" />

          {/* Four harnessed Sphinx steeds: Winged Bull, Lion, Eagle, Man */}
          <polygon points="14,236 28,188 56,182 62,236" fill={ivory} stroke="#1A1511" strokeWidth="1.6" />
          <polygon points="58,236 68,188 94,188 90,236" fill="#CFA14D" stroke="#1A1511" strokeWidth="1.4" />
          <polygon points="90,236 86,188 112,188 122,236" fill="#A84C32" stroke="#1A1511" strokeWidth="1.4" />
          <polygon points="118,236 124,182 152,188 166,236" fill="#203042" stroke={brass} strokeWidth="1.5" />

          {/* Enthroned Charioteer in amber/verdigris plate armor holding spinning Grail Disc */}
          <polygon points="68,144 76,98 104,98 112,144" fill={pewter} stroke="#1A1511" strokeWidth="1.8" />
          <polygon points="76,104 90,126 104,104" fill={brass} stroke="#1A1511" strokeWidth="1.4" />
          <DecoSculptedHead cx={90} cy={82} scale={1.04} tone="bronze" />

          {/* Radiant Revolving Holy Grail / Meridian Disc held at center */}
          <circle cx="90" cy="148" r="16" fill={brass} stroke="#1A1511" strokeWidth="1.8" />
          <circle cx="90" cy="148" r="10" fill={vermilion} stroke="#F5EDE0" strokeWidth="1.2" />
          <polygon points="90,136 94,148 90,160 86,148" fill="#FFF7DE" />
        </g>
      )}

      {/* IX. THE HERMIT — The Keeper of the Inward Fire */}
      {index === 9 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            base="#161524"
            facetA="#2B354C"
            facetB="#4A2F45"
            facetC="#CFA14D"
            rayColor="#DF9E3C"
            centerX={124}
            centerY={90}
            rayCount={14}
          />
          {/* Labyrinthine mountain trail with terraced limestone crags */}
          <polygon points="0,172 48,172 48,198 94,198 94,226 142,226 142,250 180,250 180,270 0,270" fill="#10111A" stroke={brass} strokeWidth="1.3" />
          <line x1="0" y1="172" x2="180" y2="250" stroke={brass} strokeWidth="0.8" strokeOpacity="0.45" />

          {/* Sweeping radiant beam of golden light emanating from lantern */}
          <polygon points="128,94 180,56 180,236 44,236" fill="#DF9E3C" fillOpacity="0.22" />
          <polygon points="128,94 172,136 86,188" fill="none" stroke="#FFF7DE" strokeWidth="1.1" strokeOpacity="0.55" />

          {/* Cloaked Sage advancing in meditative stride */}
          <polygon points="28,246 58,74 96,78 108,246" fill={verdigris} stroke="#1A1511" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="58,74 78,246 28,246" fill={hatch} />
          {/* Deep cowl hood & sculpted contemplative profile */}
          <polygon points="54,86 68,44 98,54 90,92" fill={lapis} stroke="#1A1511" strokeWidth="1.8" />
          <DecoSculptedHead cx={76} cy={76} scale={1.02} tone="ivory" facing="right" />

          {/* Tall Pilgrim's Staff with coiled serpent of wisdom */}
          <line x1="52" y1="98" x2="36" y2="242" stroke="#1A1511" strokeWidth="5.6" strokeLinecap="round" />
          <line x1="52" y1="98" x2="36" y2="242" stroke={brass} strokeWidth="3" strokeLinecap="round" />
          <circle cx="53" cy="94" r="5" fill={ivory} stroke="#1A1511" strokeWidth="1.2" />

          {/* Outstretched right arm lifting the Hexagonal Sun-Lantern */}
          <polyline points="86,110 116,102 128,94" fill="none" stroke="#1A1511" strokeWidth="5.5" strokeLinecap="round" />
          <polyline points="86,110 116,102 128,94" fill="none" stroke={ivory} strokeWidth="3.2" strokeLinecap="round" />
          <line x1="128" y1="94" x2="128" y2="108" stroke={brass} strokeWidth="2.2" />

          {/* Faceted Sun-Lantern with radiant Orphic core */}
          <polygon points="114,108 142,108 146,138 128,150 110,138" fill={brass} stroke="#1A1511" strokeWidth="1.8" />
          <polygon points="128,114 138,130 118,130" fill="#FFF7DE" />
          <polygon points="128,142 138,126 118,126" fill="#FFF7DE" fillOpacity="0.85" />
          <circle cx="128" cy="128" r="5" fill={vermilion} />

          {/* Three-headed guardian hound Cerberus at the sage's feet */}
          <polygon points="98,246 112,214 136,218 142,246" fill="#1C1B2A" stroke={brass} strokeWidth="1.4" />
          <circle cx="112" cy="214" r="4" fill={vermilion} />
          <circle cx="124" cy="212" r="4" fill={vermilion} />
          <circle cx="136" cy="216" r="4" fill={vermilion} />

          {/* Orphic Egg wrapped in golden snake in background trail */}
          <ellipse cx="28" cy="242" rx="9" ry="12" fill={ivory} stroke="#1A1511" strokeWidth="1.3" />
          <path d="M20 246 Q28 238 36 242 T24 236" fill="none" stroke={brass} strokeWidth="1.5" />
        </g>
      )}

      {/* X. FORTUNE — The Great Horological Engine of Taro */}
      {index === 10 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            base="#12263F"
            facetA="#DF9E3C"
            facetB="#6B3850"
            facetC="#487A68"
            rayColor="#F5EDE0"
            centerY={134}
            rayCount={16}
          />
          {/* Heavy industrial brass cantilever beams */}
          <line x1="10" y1="264" x2="170" y2="14" stroke={brassDeep} strokeWidth="9" opacity="0.55" />
          <line x1="170" y1="264" x2="10" y2="14" stroke={brassDeep} strokeWidth="9" opacity="0.55" />

          {/* Outer Zodiacal Wheel rim with 10 horological teeth */}
          <circle cx="90" cy="134" r="68" fill={plum} fillOpacity="0.45" stroke={brass} strokeWidth="4.8" />
          <circle cx="90" cy="134" r="54" fill={lapis} fillOpacity="0.9" stroke="#F5EDE0" strokeWidth="1.6" strokeDasharray="6 4" />
          <circle cx="90" cy="134" r="36" fill={verdigris} fillOpacity="0.85" stroke={brass} strokeWidth="3" />

          {/* Ten radial spokes connecting the cosmic dynamo */}
          {Array.from({ length: 10 }, (_, k) => k * 36).map((deg) => (
            <line
              key={deg}
              x1={90 + Math.cos((deg * Math.PI) / 180) * 16}
              y1={134 + Math.sin((deg * Math.PI) / 180) * 16}
              x2={90 + Math.cos((deg * Math.PI) / 180) * 66}
              y2={134 + Math.sin((deg * Math.PI) / 180) * 66}
              stroke={brass}
              strokeWidth={deg % 72 === 0 ? 3.2 : 1.6}
            />
          ))}

          {/* Enthroned Sphinx atop wheel holding the Sword of Equilibrium */}
          <polygon points="72,62 90,28 108,62" fill={brass} stroke="#1A1511" strokeWidth="1.8" />
          <polygon points="50,56 76,50 70,66" fill={ivory} stroke="#1A1511" strokeWidth="1.4" />
          <polygon points="130,56 104,50 110,66" fill={ivory} stroke="#1A1511" strokeWidth="1.4" />
          <polygon points="88,24 92,24 92,62 88,62" fill="#E8E6DC" stroke="#1A1511" strokeWidth="1.2" />
          <circle cx="90" cy="44" r="8" fill={vermilion} stroke="#1A1511" strokeWidth="1.4" />

          {/* Rising Hermanubis on left rim (Anubis with caduceus) */}
          <polygon points="20,152 38,102 48,152" fill={brass} stroke="#1A1511" strokeWidth="1.6" />
          <line x1="26" y1="112" x2="44" y2="102" stroke="#FFF7DE" strokeWidth="2.2" />
          <circle cx="38" cy="98" r="5" fill={ivory} />

          {/* Plunging Typhon-Crocodile on right rim */}
          <polygon points="132,126 148,178 160,126" fill={vermilion} stroke="#1A1511" strokeWidth="1.6" />
          <polygon points="144,178 152,192 140,192" fill={brass} stroke="#1A1511" strokeWidth="1.2" />

          {/* Central jewel dynamo hub */}
          <polygon points="90,116 108,134 90,152 72,134" fill={ivory} stroke="#1A1511" strokeWidth="2" />
          <polygon points="90,122 102,134 90,146 78,134" fill={brass} stroke="#1A1511" strokeWidth="1.3" />
          <circle cx="90" cy="134" r="6" fill={vermilion} stroke="#1A1511" strokeWidth="1.2" />
        </g>
      )}

      {/* XII. THE HANGED MAN — The Initiate of the Waters */}
      {index === 12 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            base="#163836"
            facetA="#174563"
            facetB="#C44329"
            facetC="#DF9E3C"
            rayColor="#E2F1ED"
            centerY={188}
            rayCount={16}
          />
          {/* Submerged crystalline cistern & reflective dark pool */}
          <rect x="0" y="218" width="180" height="52" fill="#0C2424" />
          <ellipse cx="90" cy="236" rx="68" ry="10" fill={lapis} fillOpacity="0.8" stroke={brass} strokeWidth="1.4" />
          <ellipse cx="90" cy="236" rx="46" ry="6" fill="none" stroke="#F5EDE0" strokeWidth="0.8" strokeOpacity="0.65" />

          {/* Heavy carved Living Tree / T-Gallows Beam */}
          <rect x="16" y="16" width="148" height="18" fill={brassDeep} stroke="#1A1511" strokeWidth="2" />
          <polygon points="72,16 108,16 98,42 82,42" fill={brass} stroke="#1A1511" strokeWidth="1.6" />
          <circle cx="90" cy="25" r="5" fill={vermilion} />

          {/* Radiant Crystalline Halo glowing around inverted crown */}
          <polygon points="90,154 104,174 126,174 114,194 124,216 90,206 56,216 66,194 54,174 76,174" fill={brass} fillOpacity="0.32" stroke={brass} strokeWidth="1.6" />
          <circle cx="90" cy="188" r="22" fill="#FFF7DE" fillOpacity="0.22" stroke="#FFF7DE" strokeWidth="1.1" />

          {/* Suspended cord from right ankle */}
          <line x1="90" y1="42" x2="90" y2="82" stroke="#FFF7DE" strokeWidth="3.6" />
          <line x1="90" y1="42" x2="90" y2="82" stroke="#1A1511" strokeWidth="1.2" strokeDasharray="3 3" />

          {/* Inverted figure: upright suspended right leg, bent left leg forming the 4 */}
          <polyline points="90,82 90,118" stroke="#1A1511" strokeWidth="9.5" strokeLinecap="round" />
          <polyline points="90,82 90,118" stroke={ivory} strokeWidth="6.5" strokeLinecap="round" />
          <polyline points="90,118 60,102 88,90" fill="none" stroke="#1A1511" strokeWidth="8.5" strokeLinejoin="round" />
          <polyline points="90,118 60,102 88,90" fill="none" stroke={verdigris} strokeWidth="5.5" strokeLinejoin="round" />

          {/* Faceted vermilion robe torso */}
          <polygon points="68,118 112,118 106,176 74,176" fill={vermilion} stroke="#1A1511" strokeWidth="2" />
          <polygon points="90,118 112,118 106,176 90,176" fill={hatch} />
          <polygon points="80,126 100,126 96,168 84,168" fill={brass} stroke="#1A1511" strokeWidth="1.2" />

          {/* Calm crossed arms behind back forming inverted triangle */}
          <polyline points="74,164 54,194 76,210" fill="none" stroke="#1A1511" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="74,164 54,194 76,210" fill="none" stroke={ivory} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="106,164 126,194 104,210" fill="none" stroke="#1A1511" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="106,164 126,194 104,210" fill="none" stroke={ivory} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />

          {/* Inverted calm head rotated 180° with golden crown illumination */}
          <g transform="translate(90,188) rotate(180)">
            <DecoSculptedHead cx={0} cy={0} scale={1.02} tone="ivory" />
          </g>

          {/* Coiled Serpent of the Abyss emerging from bottom waters */}
          <path d="M48 248 Q70 232 90 248 T132 248" fill="none" stroke={verdigris} strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="134" cy="247" r="3" fill={brass} />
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
