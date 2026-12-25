import React, { useId } from 'react';
import {
  DecoSculptedHead,
  ThothDecoBackdrop,
  ThothLithoDefs,
  ThothLithoFinishOverlay,
} from './ThothLithoDefs';

/**
 * Sixteen unique, sculpted art-deco lithograph character plates across all four
 * elemental workshops of Deco · Tarot 78:
 *   Wands — The Kiln of Mirrors (Cinder, Helios, Saffra, Vaelor)
 *   Cups — The Cistern of Indigo (Lirien, Tidewright, Nerine, Calder)
 *   Swords — The Draftsman's Gale (Vespera, Zephyr, Clarity, Aurex)
 *   Disks — The Mint of Angles (Ochre, Bramwell, Terracina, Garrick)
 */
export const ThothCourtLithoPlate: React.FC<{ suit: string; rankValue: number }> = ({
  suit,
  rankValue,
}) => {
  const uid = `ct-${suit}-${rankValue}-${useId().replace(/:/g, '')}`;
  const brass = `url(#thoth-brass-${uid})`;
  const ivory = `url(#thoth-ivory-${uid})`;
  const verdigris = `url(#thoth-verdigris-${uid})`;
  const vermilion = `url(#thoth-vermilion-${uid})`;
  const lapis = `url(#thoth-lapis-${uid})`;
  const plum = `url(#thoth-plum-${uid})`;
  const pewter = `url(#thoth-pewter-${uid})`;
  const hatch = `url(#thoth-hatch-d-${uid})`;

  return (
    <svg
      viewBox="0 0 180 258"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <ThothLithoDefs uid={uid} />

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* SUIT 1 · WANDS — THE KILN OF MIRRORS                               */}
      {/* ══════════════════════════════════════════════════════════════════ */}

      {/* Princess of Wands — Cinder (Poised / Emerging with charcoal lantern) */}
      {suit === 'Wands' && rankValue === 11 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#592217"
            facetA="#C44329"
            facetB="#DF9E3C"
            facetC="#963922"
            rayColor="#FFF1D6"
            centerX={124}
            centerY={96}
          />
          {/* Mirrored kiln arch bevels */}
          <path d="M22 252 V102 A68 64 0 0 1 158 102 V252" fill="none" stroke={brass} strokeWidth="2" strokeOpacity="0.65" />
          {/* Tilted swirling terracotta & brass dancer skirt */}
          <polygon points="40,248 76,120 102,120 132,238" fill={vermilion} stroke="#1A1511" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="40,248 76,120 88,120 74,244" fill={`url(#thoth-fh-b-${uid})`} />
          <polygon points="88,120 102,120 132,238 78,248" fill={brass} fillOpacity="0.82" stroke="#1A1511" strokeWidth="1.4" />
          <polygon points="88,120 102,120 132,238 104,242" fill={`url(#thoth-fh-a-${uid})`} opacity="0.72" />
          <polygon points="74,120 88,148 102,120" fill="#2A120D" stroke={brass} strokeWidth="1.2" />
          {/* Flowing diagonal flame sash */}
          <path d="M44,186 Q16,136 42,84 Q56,126 68,162" fill="#DF9E3C" fillOpacity="0.72" stroke="#1A1511" strokeWidth="1.4" />
          {/* Extended arm swinging brass charcoal lantern */}
          <polyline points="98,124 128,116 138,108" fill="none" stroke="#1A1511" strokeWidth="5.4" strokeLinecap="round" />
          <polyline points="98,124 128,116 138,108" fill="none" stroke={ivory} strokeWidth="3.2" strokeLinecap="round" />
          <line x1="138" y1="108" x2="138" y2="124" stroke={brass} strokeWidth="2" />
          <polygon points="126,124 150,124 146,154 130,154" fill={brass} stroke="#1A1511" strokeWidth="1.6" />
          <polygon points="138,128 145,146 131,146" fill="#FFF3C4" />
          <polygon points="138,132 142,146 134,146" fill="#D94E28" />
          {/* Flame plume tiara & expressive 3/4 face */}
          <polygon points="72,72 84,40 94,68" fill="#DF9E3C" stroke="#1A1511" strokeWidth="1.4" />
          <DecoSculptedHead cx={84} cy={86} scale={1.0} tone="ivory" facing="right" />
        </g>
      )}

      {/* Prince of Wands — Helios (Kinetic / Elevated aboard mirrored solar wheel-prow) */}
      {suit === 'Wands' && rankValue === 12 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#702714"
            facetA="#DF9E3C"
            facetB="#C44329"
            facetC="#4F1B12"
            rayColor="#FFF7DE"
            centerX={90}
            centerY={72}
            rayCount={16}
          />
          {/* Winged solar brass chariot prow & glowing wheel */}
          <circle cx="90" cy="218" r="32" fill="#3B150E" stroke={brass} strokeWidth="3" />
          <circle cx="90" cy="218" r="12" fill={vermilion} stroke={brass} strokeWidth="1.8" />
          <polygon points="28,196 152,196 132,232 48,232" fill={brass} stroke="#1A1511" strokeWidth="1.8" />
          {/* Sweeping saffron flame cloak */}
          <polygon points="88,92 24,130 34,186 92,162" fill="#DF9E3C" fillOpacity="0.88" stroke="#1A1511" strokeWidth="1.6" />
          <polygon points="88,92 24,130 34,186 70,170" fill={`url(#thoth-fh-b-${uid})`} opacity="0.65" />
          <polygon points="92,92 156,126 146,184 90,162" fill={vermilion} stroke="#1A1511" strokeWidth="1.6" />
          <polygon points="118,106 156,126 146,184 108,168" fill={`url(#thoth-fh-a-${uid})`} />
          {/* Kinetic standing torso & brass armor */}
          <polygon points="68,196 72,96 108,96 112,196" fill={vermilion} stroke="#1A1511" strokeWidth="1.9" />
          <polygon points="90,96 108,96 112,196 90,196" fill={`url(#thoth-fh-a-${uid})`} opacity="0.72" />
          <polygon points="74,98 90,136 106,98" fill={brass} stroke="#1A1511" strokeWidth="1.4" />
          {/* Mirrored solar stave held diagonally */}
          <line x1="36" y1="158" x2="148" y2="54" stroke="#1A1511" strokeWidth="6" strokeLinecap="round" />
          <line x1="36" y1="158" x2="148" y2="54" stroke={brass} strokeWidth="3.4" strokeLinecap="round" />
          <polygon points="148,54 162,36 142,42" fill="#FFF1C2" stroke="#1A1511" strokeWidth="1.3" />
          {/* Rayed Helios crown & profile */}
          <polygon points="72,64 78,34 86,58 90,28 94,58 102,34 108,64" fill={brass} stroke="#1A1511" strokeWidth="1.4" />
          <DecoSculptedHead cx={90} cy={72} scale={1.0} tone="bronze" facing="right" />
        </g>
      )}

      {/* Queen of Wands — Saffra (Enthroned / Contained before mirrored spark ring) */}
      {suit === 'Wands' && rankValue === 13 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#4A1D16"
            facetA="#9E3822"
            facetB="#DF9E3C"
            facetC="#724658"
            rayColor="#F5EDE0"
            centerY={94}
          />
          {/* Grand circular copper & brass kiln mirror behind throne */}
          <circle cx="90" cy="92" r="56" fill={brass} fillOpacity="0.24" stroke={brass} strokeWidth="2.8" />
          <circle cx="90" cy="92" r="46" fill="none" stroke="#FFF1C2" strokeWidth="1" strokeDasharray="3 3" />
          {/* Stepped terracotta throne back */}
          <rect x="38" y="96" width="104" height="154" fill="#2E1310" stroke={brass} strokeWidth="1.8" />
          <rect x="38" y="96" width="104" height="154" fill={`url(#thoth-fh-c-${uid})`} opacity="0.72" />
          {/* Regal pleated crimson-and-saffron robes */}
          <polygon points="44,248 64,114 116,114 136,248" fill={vermilion} stroke="#1A1511" strokeWidth="1.9" />
          <polygon points="90,114 116,114 136,248 90,248" fill={hatch} />
          <polygon points="74,114 90,152 106,114 112,248 68,248" fill={brass} stroke="#1A1511" strokeWidth="1.4" />
          {/* Raised copper comb marshaling golden spark rings */}
          <polyline points="64,126 42,102 52,78" fill="none" stroke="#1A1511" strokeWidth="5.6" strokeLinecap="round" />
          <polyline points="64,126 42,102 52,78" fill="none" stroke={ivory} strokeWidth="3.2" strokeLinecap="round" />
          <polygon points="42,78 62,78 60,64 56,74 52,62 48,74 44,64" fill={brass} stroke="#1A1511" strokeWidth="1.3" />
          {/* Leopard crest at left knee */}
          <polygon points="118,246 132,196 148,206 144,246" fill="#DF9E3C" stroke="#1A1511" strokeWidth="1.5" />
          {/* Crowned serene face */}
          <polygon points="74,64 90,42 106,64" fill={brass} stroke="#1A1511" strokeWidth="1.5" />
          <DecoSculptedHead cx={90} cy={82} scale={1.08} tone="ivory" />
        </g>
      )}

      {/* Knight of Wands — Vaelor (Striding / Mounted forward through kiln doors) */}
      {suit === 'Wands' && rankValue === 14 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#611E13"
            facetA="#DF9E3C"
            facetB="#1A1511"
            facetC="#C44329"
            rayColor="#FFF2CE"
            centerX={126}
            centerY={88}
          />
          {/* Tall parted kiln arch doors */}
          <polygon points="8,14 54,14 40,252 8,252" fill="#2A120D" stroke={brass} strokeWidth="1.5" />
          <polygon points="8,14 54,14 40,252 8,252" fill={`url(#thoth-fh-a-${uid})`} opacity="0.82" />
          {/* Faceted crimson & amber leaping steed */}
          <polygon points="22,214 58,156 124,148 158,176 132,204 146,246 118,246 106,204 58,208 42,248" fill={vermilion} stroke="#1A1511" strokeWidth="1.9" strokeLinejoin="round" />
          <polygon points="22,214 58,156 96,174 58,208 42,248" fill={`url(#thoth-fh-b-${uid})`} opacity="0.75" />
          <polygon points="124,148 158,128 168,144 144,174" fill="#DF9E3C" stroke="#1A1511" strokeWidth="1.7" />
          {/* Forward-leaning armored knight */}
          <polygon points="62,158 76,88 112,96 102,162" fill={brass} stroke="#1A1511" strokeWidth="1.8" />
          <polygon points="84,90 112,96 102,162 80,160" fill={`url(#thoth-fh-a-${uid})`} opacity="0.6" />
          <polygon points="78,94 34,116 44,132 76,114" fill="#C44329" stroke="#1A1511" strokeWidth="1.5" />
          {/* Roaring blazing torch angled forward */}
          <line x1="94" y1="118" x2="154" y2="62" stroke="#1A1511" strokeWidth="6.2" strokeLinecap="round" />
          <line x1="94" y1="118" x2="154" y2="62" stroke={brass} strokeWidth="3.4" strokeLinecap="round" />
          <polygon points="146,66 168,36 166,70" fill="#FFF2CE" stroke="#1A1511" strokeWidth="1.4" />
          {/* Plumed knight helm */}
          <polygon points="78,66 96,36 114,52 98,74" fill={vermilion} stroke="#1A1511" strokeWidth="1.5" />
          <DecoSculptedHead cx={94} cy={74} scale={0.96} tone="bronze" facing="right" />
        </g>
      )}

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* SUIT 2 · CUPS — THE CISTERN OF INDIGO                              */}
      {/* ══════════════════════════════════════════════════════════════════ */}

      {/* Princess of Cups — Lirien (Poised across breakwater steps tilting chalice) */}
      {suit === 'Cups' && rankValue === 11 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#112A44"
            facetA="#518772"
            facetB="#1D446B"
            facetC="#E2E9EC"
            rayColor="#E2E9EC"
            centerY={96}
          />
          {/* Breakwater stepped limestone blocks */}
          <polygon points="0,206 108,184 180,224 180,258 0,258" fill="#183854" stroke="#B8964A" strokeWidth="1.3" />
          <polygon points="0,206 108,184 180,224 180,258 0,258" fill={`url(#thoth-fh-b-${uid})`} opacity="0.78" />
          <ellipse cx="134" cy="228" rx="34" ry="8" fill="none" stroke="#9AC8B8" strokeWidth="1.4" />
          {/* Pearl & indigo graceful draped figure */}
          <polygon points="48,242 66,112 96,112 108,242" fill={lapis} stroke="#151821" strokeWidth="1.8" />
          <polygon points="82,112 96,112 108,242 84,242" fill={`url(#thoth-fh-a-${uid})`} opacity="0.82" />
          <polygon points="68,112 84,242 54,242" fill={ivory} fillOpacity="0.88" stroke="#151821" strokeWidth="1.3" />
          {/* Arms tilting pearlescent bowl with bright water arc */}
          <polyline points="92,118 122,126 132,142" fill="none" stroke="#151821" strokeWidth="5.4" strokeLinecap="round" />
          <polyline points="92,118 122,126 132,142" fill="none" stroke={ivory} strokeWidth="3.2" strokeLinecap="round" />
          <polygon points="118,136 146,144 130,160" fill="#E2E9EC" stroke="#151821" strokeWidth="1.5" />
          <path d="M136,158 Q144,192 134,226" fill="none" stroke="#A7D4C5" strokeWidth="3" strokeDasharray="5 3" />
          {/* Nautilus/swan wave-crest headdress */}
          <path d="M68,68 Q78,40 94,54 Q88,68 74,70" fill={verdigris} stroke="#151821" strokeWidth="1.4" />
          <DecoSculptedHead cx={80} cy={82} scale={1.0} tone="ivory" facing="right" />
        </g>
      )}

      {/* Prince of Cups — Tidewright (Kinetic / Elevated atop sluice locks by moonlight) */}
      {suit === 'Cups' && rankValue === 12 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#0F2238"
            facetA="#1D446B"
            facetB="#518772"
            facetC="#724658"
            rayColor="#D7E6EE"
            centerX={90}
            centerY={66}
          />
          {/* Cantilevered stone aqueduct & uphill rising streams */}
          <polygon points="14,196 166,156 166,258 14,258" fill="#13314D" stroke={brass} strokeWidth="1.4" />
          <polygon points="14,196 166,156 166,258 14,258" fill={`url(#thoth-fh-c-${uid})`} opacity="0.72" />
          <path d="M16 232 Q90 182 164 148" fill="none" stroke="#85B8A5" strokeWidth="4.2" />
          <path d="M24 246 Q96 196 168 164" fill="none" stroke="#E2E9EC" strokeWidth="1.6" strokeOpacity="0.65" />
          {/* Crescent moon behind surveyor */}
          <path d="M90 22a32 32 0 1 0 0 64 24 24 0 1 1 0-64z" fill={brass} stroke="#151821" strokeWidth="1.6" />
          {/* Kinetic striding slate-indigo cloak & pearl doublet */}
          <polygon points="56,192 72,96 108,96 124,180" fill={lapis} stroke="#151821" strokeWidth="1.8" />
          <polygon points="90,96 108,96 124,180 90,188" fill={`url(#thoth-fh-a-${uid})`} opacity="0.8" />
          <polygon points="74,98 90,148 106,98" fill={verdigris} stroke="#151821" strokeWidth="1.4" />
          {/* Brass sluice compass & pearl cup */}
          <line x1="50" y1="116" x2="136" y2="90" stroke={brass} strokeWidth="2.8" />
          <polygon points="128,84 148,84 138,104" fill="#E2E9EC" stroke="#151821" strokeWidth="1.5" />
          <DecoSculptedHead cx={90} cy={76} scale={1.0} tone="ivory" facing="left" />
        </g>
      )}

      {/* Queen of Cups — Nerine (Enthroned oracle behind curved optical prism) */}
      {suit === 'Cups' && rankValue === 13 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#10253B"
            facetA="#518772"
            facetB="#1D446B"
            facetC="#E2E9EC"
            rayColor="#E2E9EC"
            centerY={94}
          />
          {/* Vaulted recessed cistern alcove */}
          <path d="M26 254 V104 A64 62 0 0 1 154 104 V254" fill="#183A5A" fillOpacity="0.72" stroke={brass} strokeWidth="2" />
          <path d="M26 254 V104 A64 62 0 0 1 154 104 V254" fill={`url(#thoth-fh-c-${uid})`} opacity="0.68" />
          {/* Flowing muted-teal & lapis queen robes */}
          <polygon points="44,248 64,114 116,114 136,248" fill={lapis} stroke="#151821" strokeWidth="1.9" />
          <polygon points="90,114 116,114 136,248 90,248" fill={hatch} opacity="0.72" />
          <polygon points="72,114 108,114 120,248 60,248" fill={verdigris} fillOpacity="0.88" stroke="#151821" strokeWidth="1.4" />
          {/* Held curved prism chalice refracting pale blueprint rays */}
          <polygon points="90,118 118,162 62,162" fill={lapis} stroke={brass} strokeWidth="1.8" />
          <polygon points="90,118 90,162 62,162" fill="#E2E9EC" fillOpacity="0.65" />
          <polygon points="90,126 108,156 72,156" fill="none" stroke={brass} strokeWidth="1.1" />
          <line x1="90" y1="162" x2="90" y2="196" stroke={brass} strokeWidth="3.2" />
          <polygon points="74,196 106,196 90,184" fill={brass} stroke="#151821" strokeWidth="1.3" />
          {/* Shell halo & pearl circlet */}
          <circle cx="90" cy="74" r="32" fill="none" stroke="#9AC8B8" strokeWidth="1.5" strokeDasharray="2 3" />
          <polygon points="74,64 90,44 106,64" fill="#E2E9EC" stroke="#151821" strokeWidth="1.5" />
          <DecoSculptedHead cx={90} cy={80} scale={1.06} tone="ivory" />
        </g>
      )}

      {/* Knight of Cups — Calder (Striding mariner-knight over indigo waves with sealed flask) */}
      {suit === 'Cups' && rankValue === 14 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#10273F"
            facetA="#1D446B"
            facetB="#518772"
            facetC="#B8964A"
            rayColor="#E2E9EC"
            centerX={68}
            centerY={88}
          />
          {/* Angular breaking storm crests */}
          <polygon points="0,214 48,188 94,218 142,186 180,212 180,258 0,258" fill="#184363" stroke="#9AC8B8" strokeWidth="1.6" />
          <polygon points="0,214 48,188 94,218 142,186 180,212 180,258 0,258" fill={`url(#thoth-fh-b-${uid})`} opacity="0.75" />
          <polygon points="0,234 62,212 126,238 180,222 180,258 0,258" fill="#0B1B2B" />
          {/* Sharp maritime prow & surging cloak */}
          <polygon points="18,196 106,144 136,158 118,214 42,214" fill={lapis} stroke={brass} strokeWidth="1.8" />
          <polygon points="56,162 72,88 112,92 104,166" fill={verdigris} stroke="#151821" strokeWidth="1.8" />
          <polygon points="88,90 112,92 104,166 84,164" fill={`url(#thoth-fh-a-${uid})`} opacity="0.78" />
          {/* Sealed lapis flask lifted forward */}
          <polyline points="96,108 134,112 142,126" fill="none" stroke="#151821" strokeWidth="5.4" strokeLinecap="round" />
          <polyline points="96,108 134,112 142,126" fill="none" stroke={ivory} strokeWidth="3.2" strokeLinecap="round" />
          <polygon points="134,122 150,122 156,148 142,160 128,148" fill="#1D446B" stroke={brass} strokeWidth="1.7" />
          <rect x="138" y="114" width="8" height="8" fill={brass} stroke="#151821" strokeWidth="1.2" />
          {/* Winged sea-helm */}
          <polygon points="62,72 80,46 88,68" fill="#E2E9EC" stroke="#151821" strokeWidth="1.4" />
          <DecoSculptedHead cx={88} cy={72} scale={0.98} tone="ivory" facing="right" />
        </g>
      )}

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* SUIT 3 · SWORDS — THE DRAFTSMAN'S GALE                             */}
      {/* ══════════════════════════════════════════════════════════════════ */}

      {/* Princess of Swords — Vespera (Poised before transom louvers slicing drafts) */}
      {suit === 'Swords' && rankValue === 11 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#213333"
            facetA="#3F5D59"
            facetB="#7B898B"
            facetC="#B8964A"
            rayColor="#E8E6DC"
            centerY={92}
          />
          {/* Angled architectural transom louvers */}
          {[42, 64, 86].map((y) => (
            <line key={y} x1="16" y1={y} x2="164" y2={y - 16} stroke="#E8E6DC" strokeWidth="1.2" strokeOpacity="0.34" />
          ))}
          {/* Diagonal wind streaks & sliced paper ribbons */}
          <polygon points="16,136 92,102 88,118 24,150" fill="#E8E6DC" fillOpacity="0.72" stroke="#161714" strokeWidth="1.2" />
          {/* Poised slender sentinel cloak */}
          <polygon points="54,246 74,108 106,108 124,246" fill={pewter} stroke="#161714" strokeWidth="1.8" />
          <polygon points="90,108 106,108 124,246 90,246" fill={`url(#thoth-fh-a-${uid})`} opacity="0.78" />
          <polygon points="82,108 98,108 104,246 76,246" fill="#233736" stroke={brass} strokeWidth="1.2" />
          {/* Crisp bone-hilted dagger slicing outward */}
          <polyline points="104,116 132,104 140,86" fill="none" stroke="#161714" strokeWidth="5.2" strokeLinecap="round" />
          <polyline points="104,116 132,104 140,86" fill="none" stroke={ivory} strokeWidth="3" strokeLinecap="round" />
          <polygon points="140,86 154,32 146,88" fill="#E8E6DC" stroke="#161714" strokeWidth="1.5" />
          <line x1="132" y1="86" x2="148" y2="88" stroke={brass} strokeWidth="2.4" />
          <DecoSculptedHead cx={90} cy={80} scale={1.0} tone="ivory" facing="left" />
        </g>
      )}

      {/* Prince of Swords — Zephyr (Elevated cupola draftsman with compass dividers) */}
      {suit === 'Swords' && rankValue === 12 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#1B2E38"
            facetA="#3F5D59"
            facetB="#1E4B63"
            facetC="#B8964A"
            rayColor="#E8E6DC"
            centerY={86}
          />
          {/* Steel cupola arch ribs */}
          <path d="M12 246 Q90 36 168 246" fill="none" stroke={brass} strokeWidth="2.2" />
          <path d="M28 246 Q90 68 152 246" fill="none" stroke="#99ABA8" strokeWidth="1.2" strokeDasharray="4 3" />
          {/* Kinetic storm cape & crossed dividers */}
          <polygon points="48,148 76,92 104,92 148,128 110,186 68,186" fill="#2A4645" stroke="#161714" strokeWidth="1.8" />
          <polygon points="104,92 148,128 110,186 90,186" fill={`url(#thoth-fh-b-${uid})`} opacity="0.8" />
          <polygon points="74,94 106,94 102,196 78,196" fill={pewter} stroke="#161714" strokeWidth="1.6" />
          {/* Twin giant drafting blades / dividers */}
          <line x1="36" y1="78" x2="146" y2="152" stroke="#E8E6DC" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="144" y1="78" x2="34" y2="152" stroke={brass} strokeWidth="2.6" strokeLinecap="round" />
          <DecoSculptedHead cx={90} cy={74} scale={1.0} tone="ivory" facing="right" />
        </g>
      )}

      {/* Queen of Swords — Clarity (Enthroned magistrate holding optical lens & vertical blade) */}
      {suit === 'Swords' && rankValue === 13 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#1D2B2A"
            facetA="#3F5D59"
            facetB="#7B898B"
            facetC="#E8E6DC"
            rayColor="#E8E6DC"
            centerY={94}
          />
          {/* High clean load-bearing truss frame */}
          <rect x="42" y="42" width="96" height="206" fill="none" stroke="#99ABA8" strokeWidth="1.4" />
          <line x1="42" y1="42" x2="138" y2="248" stroke="#99ABA8" strokeWidth="0.8" strokeOpacity="0.4" />
          <line x1="138" y1="42" x2="42" y2="248" stroke="#99ABA8" strokeWidth="0.8" strokeOpacity="0.4" />
          {/* Sharp architectural pewter & storm-blue robes */}
          <polygon points="44,248 64,108 116,108 136,248" fill="#223536" stroke="#161714" strokeWidth="1.9" />
          <polygon points="90,108 116,108 136,248 90,248" fill={`url(#thoth-fh-a-${uid})`} opacity="0.85" />
          <polygon points="56,108 90,74 124,108 106,130 74,130" fill={pewter} stroke="#161714" strokeWidth="1.6" />
          {/* Upright pewter sword at right side */}
          <polygon points="134,54 139,66 139,184 129,184 129,66" fill="#E8E6DC" stroke="#161714" strokeWidth="1.5" />
          <line x1="122" y1="184" x2="146" y2="184" stroke={brass} strokeWidth="3" />
          {/* Cold faceted monocle prism held aloft in left hand */}
          <polyline points="64,120 44,102 54,84" fill="none" stroke="#161714" strokeWidth="5" strokeLinecap="round" />
          <polyline points="64,120 44,102 54,84" fill="none" stroke={ivory} strokeWidth="3" strokeLinecap="round" />
          <circle cx="54" cy="74" r="14" fill="#E8E6DC" fillOpacity="0.32" stroke={brass} strokeWidth="2.4" />
          <polygon points="74,60 90,38 106,60" fill={pewter} stroke={brass} strokeWidth="1.4" />
          <DecoSculptedHead cx={90} cy={80} scale={1.06} tone="ivory" />
        </g>
      )}

      {/* Knight of Swords — Aurex (Diagonal airborne gale-rider leveling saber) */}
      {suit === 'Swords' && rankValue === 14 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#182B33"
            facetA="#518772"
            facetB="#7B898B"
            facetC="#E8E6DC"
            rayColor="#FFFFFF"
            centerX={116}
            centerY={92}
          />
          {/* Twin belltower silhouettes framing storm alley */}
          <rect x="8" y="34" width="24" height="224" fill="#111C21" stroke={brass} strokeWidth="1.2" />
          <rect x="8" y="34" width="24" height="224" fill={`url(#thoth-fh-c-${uid})`} opacity="0.72" />
          <rect x="148" y="34" width="24" height="224" fill="#111C21" stroke={brass} strokeWidth="1.2" />
          <rect x="148" y="34" width="24" height="224" fill={`url(#thoth-fh-c-${uid})`} opacity="0.72" />
          {/* Winged storm mount lunging diagonally with chiseled lithograph facets */}
          <polygon points="24,186 78,136 138,144 156,174 114,196 48,214" fill={pewter} stroke="#161714" strokeWidth="1.8" />
          <polygon points="24,186 78,136 102,166 48,214" fill="#D5D2C6" fillOpacity="0.82" />
          <polygon points="102,166 138,144 156,174 114,196" fill={hatch} />
          <polygon points="76,142 36,96 86,118" fill="#3F5D59" stroke="#161714" strokeWidth="1.5" />
          {/* Forward-banked armored rider & leveled saber */}
          <polygon points="68,148 80,84 112,92 104,154" fill="#2A4645" stroke="#161714" strokeWidth="1.8" />
          <polygon points="88,104 172,72 168,84 92,118" fill={ivory} stroke="#161714" strokeWidth="1.6" />
          <polygon points="78,66 94,42 110,60" fill={brass} stroke="#161714" strokeWidth="1.4" />
          <DecoSculptedHead cx={92} cy={74} scale={0.96} tone="ivory" facing="right" />
        </g>
      )}

      {/* ══════════════════════════════════════════════════════════════════ */}
      {/* SUIT 4 · DISKS — THE MINT OF ANGLES                                */}
      {/* ══════════════════════════════════════════════════════════════════ */}

      {/* Princess of Disks — Ochre (Kneeling/emerging pressing brass seed into stone mortar) */}
      {suit === 'Disks' && rankValue === 11 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#3A2B1D"
            facetA="#C9963B"
            facetB="#5A6638"
            facetC="#724658"
            rayColor="#F5EDE0"
            centerY={118}
          />
          {/* Ashlar dressed stone course in lower terrace */}
          <rect x="0" y="196" width="180" height="62" fill="#4A3828" stroke={brass} strokeWidth="1.4" />
          <rect x="0" y="196" width="180" height="62" fill={`url(#thoth-fh-b-${uid})`} opacity="0.74" />
          <line x1="90" y1="196" x2="90" y2="258" stroke="#1A1511" strokeWidth="1.6" />
          {/* Sprouting olive geometric shoots */}
          <polygon points="90,196 70,152 84,164" fill="#6D7D44" stroke="#1A1511" strokeWidth="1.3" />
          <polygon points="90,196 112,150 96,164" fill="#6D7D44" stroke="#1A1511" strokeWidth="1.3" />
          {/* Poised ochre & olive kneeling silhouette */}
          <polygon points="36,214 58,108 98,112 114,214" fill="#5A6638" stroke="#1A1511" strokeWidth="1.8" />
          <polygon points="74,110 98,112 114,214 78,214" fill={`url(#thoth-fh-a-${uid})`} opacity="0.78" />
          <polygon points="62,110 84,154 100,114" fill={brass} stroke="#1A1511" strokeWidth="1.4" />
          {/* Arms pressing glowing faceted brass seed-disk into seam */}
          <polyline points="92,120 112,156 96,192" fill="none" stroke="#1A1511" strokeWidth="5.4" strokeLinecap="round" />
          <polyline points="92,120 112,156 96,192" fill="none" stroke={ivory} strokeWidth="3.2" strokeLinecap="round" />
          <polygon points="90,178 106,196 90,214 74,196" fill={brass} stroke="#1A1511" strokeWidth="1.7" />
          <DecoSculptedHead cx={78} cy={86} scale={1.0} tone="bronze" facing="right" />
        </g>
      )}

      {/* Prince of Disks — Bramwell (Elevated joiner standing on brass girders with mallet) */}
      {suit === 'Disks' && rankValue === 12 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#36271C"
            facetA="#C9963B"
            facetB="#5A6638"
            facetC="#4A3423"
            rayColor="#F5EDE0"
            centerY={94}
          />
          {/* Coining flywheel & riveted girder beam */}
          <circle cx="90" cy="86" r="54" fill="none" stroke={brass} strokeWidth="2.4" strokeDasharray="8 4" />
          <rect x="8" y="196" width="164" height="18" fill={brass} stroke="#1A1511" strokeWidth="1.8" />
          <polygon points="32,214 60,214 48,258 20,258" fill="#2A1D13" stroke={brass} strokeWidth="1.2" />
          <polygon points="120,214 148,214 160,258 132,258" fill="#2A1D13" stroke={brass} strokeWidth="1.2" />
          {/* Sturdy standing artisan tunic */}
          <polygon points="62,196 68,98 112,98 118,196" fill={plum} stroke="#1A1511" strokeWidth="1.9" />
          <polygon points="90,98 112,98 118,196 90,196" fill={`url(#thoth-fh-a-${uid})`} opacity="0.82" />
          <polygon points="74,98 90,142 106,98" fill={brass} stroke="#1A1511" strokeWidth="1.4" />
          {/* Elevated calm wooden mallet & stamped girder weight */}
          <line x1="126" y1="68" x2="126" y2="196" stroke="#1A1511" strokeWidth="5.4" strokeLinecap="round" />
          <line x1="126" y1="68" x2="126" y2="196" stroke={brass} strokeWidth="3" strokeLinecap="round" />
          <polygon points="108,58 144,58 140,78 112,78" fill="#7D522B" stroke="#1A1511" strokeWidth="1.7" />
          <DecoSculptedHead cx={90} cy={76} scale={1.04} tone="bronze" />
        </g>
      )}

      {/* Queen of Disks — Terracina (Enthroned guildmistress over cedar ledger & coin weights) */}
      {suit === 'Disks' && rankValue === 13 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#42282B"
            facetA="#C9963B"
            facetB="#5A6638"
            facetC="#724658"
            rayColor="#F5EDE0"
            centerY={94}
          />
          {/* Cedar cabinet shelving & rain-glazed stone arch */}
          <path d="M24 252 V102 A66 64 0 0 1 156 102 V252" fill="#2A1A1D" fillOpacity="0.65" stroke={brass} strokeWidth="2.2" />
          <path d="M24 252 V102 A66 64 0 0 1 156 102 V252" fill={`url(#thoth-fh-c-${uid})`} opacity="0.7" />
          {/* Rich plum & antique-gold enthroned mantle */}
          <polygon points="42,248 64,114 116,114 138,248" fill={plum} stroke="#1A1511" strokeWidth="1.9" />
          <polygon points="90,114 116,114 138,248 90,248" fill={hatch} />
          <polygon points="74,114 90,152 106,114 112,248 68,248" fill="#5A6638" stroke="#1A1511" strokeWidth="1.4" />
          {/* Ledger book & stamped brass seal disk */}
          <polygon points="46,174 90,164 134,174 126,204 54,204" fill="#F4E5D2" stroke="#1A1511" strokeWidth="1.7" />
          <line x1="90" y1="164" x2="90" y2="204" stroke="#724658" strokeWidth="1.6" />
          <circle cx="90" cy="184" r="14" fill={brass} stroke="#1A1511" strokeWidth="1.6" />
          <polygon points="76,64 90,42 104,64" fill={brass} stroke="#1A1511" strokeWidth="1.5" />
          <DecoSculptedHead cx={90} cy={82} scale={1.06} tone="ivory" />
        </g>
      )}

      {/* Knight of Disks — Garrick (Heavy courier striding through winter lanes with corner seal) */}
      {suit === 'Disks' && rankValue === 14 && (
        <g>
          <ThothDecoBackdrop
            uid={uid}
            width={180}
            height={258}
            base="#2D241C"
            facetA="#5A6638"
            facetB="#C9963B"
            facetC="#724658"
            rayColor="#F5EDE0"
            centerX={76}
            centerY={94}
          />
          {/* Winter stone lane perspective */}
          <polygon points="0,204 180,204 180,258 0,258" fill="#DED5C5" fillOpacity="0.22" stroke={brass} strokeWidth="1.2" />
          <polygon points="0,204 180,204 180,258 0,258" fill={`url(#thoth-fh-b-${uid})`} opacity="0.6" />
          {/* Striding heavy-plated courier & broad cloak */}
          <polygon points="34,218 60,96 112,96 128,208 98,216 86,174 68,224" fill="#5A6638" stroke="#1A1511" strokeWidth="1.9" strokeLinejoin="round" />
          <polygon points="34,218 60,96 86,96 76,220" fill={`url(#thoth-fh-a-${uid})`} opacity="0.72" />
          <polygon points="70,96 106,96 102,158 72,158" fill={plum} stroke="#1A1511" strokeWidth="1.6" />
          {/* Great embossed antique-brass corner seal borne forward */}
          <polygon points="104,106 154,106 154,156 104,156" fill={brass} stroke="#1A1511" strokeWidth="1.9" />
          <circle cx="129" cy="131" r="17" fill="#4A3423" stroke="#F5EDE0" strokeWidth="1.3" />
          <polygon points="129,117 143,131 129,145 115,131" fill={brass} stroke="#1A1511" strokeWidth="1.2" />
          <polygon points="72,66 90,46 108,66" fill={brass} stroke="#1A1511" strokeWidth="1.5" />
          <DecoSculptedHead cx={88} cy={78} scale={1.0} tone="bronze" facing="right" />
        </g>
      )}

      <ThothLithoFinishOverlay uid={uid} height={258} />
    </svg>
  );
};
