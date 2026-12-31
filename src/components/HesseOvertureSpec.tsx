import React from 'react';

export interface HessePaletteToken {
  name: string;
  role: string;
  hex: string;
  textDark: boolean;
}

export interface HesseSuitGlyphSpec {
  suit: 'Wands' | 'Cups' | 'Swords' | 'Pentacles';
  summary: string;
}

export const HESSE_OVERTURE_SPEC = {
  title: 'Hesse — Cotton & Line',
  slug: 'hesse',
  format: 'Tarot 78 (T78)',
  statusLabel: 'In Development · Stage I (Overture Locked)',
  shortBadge: 'Stage I · Overture Locked',
  backAssetPath: '/assets/aistudio/Card_Back_Final_8022a550.png',
  backDimensions: '1024 × 1536 px (2:3 · strict 180° symmetry · full-bleed square corners)',
  palette: [
    { name: 'Stock / Ground', role: 'Warm bone cotton rag', hex: '#F4F0E6', textDark: true },
    { name: 'Blind-Deboss', role: 'Tactile relief shadow', hex: '#DCD5C7', textDark: true },
    { name: 'Charcoal Ink', role: 'Numerals & indices', hex: '#24221F', textDark: false },
    { name: 'Foil Accent', role: 'Satin champagne brass', hex: '#B6985C', textDark: true },
  ] as ReadonlyArray<HessePaletteToken>,
  suits: [
    { suit: 'Wands', summary: 'Tapered vertical stem + single upward chevron' },
    { suit: 'Cups', summary: 'Open crescent arc over crisp horizontal water line' },
    { suit: 'Swords', summary: 'Vertical needle + sharp geometric diamond crossguard' },
    { suit: 'Pentacles', summary: 'Concentric double ring + centered compass dot and cross' },
  ] as ReadonlyArray<HesseSuitGlyphSpec>,
} as const;

export const HesseSuitGlyph: React.FC<{
  suit: HesseSuitGlyphSpec['suit'];
  className?: string;
}> = ({ suit, className = 'h-7 w-7' }) => {
  const stroke = '#24221F';
  const accent = '#B6985C';

  if (suit === 'Wands') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path
          d="M16 4.5 L16.85 26.5 L15.15 26.5 Z"
          stroke={stroke}
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M10.5 11.5 L16 5.5 L21.5 11.5"
          stroke={accent}
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (suit === 'Cups') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <path
          d="M8 10.5 C8 18.2 12.2 21.5 16 21.5 C19.8 21.5 24 18.2 24 10.5"
          stroke={stroke}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <line
          x1="7.5"
          y1="25"
          x2="24.5"
          y2="25"
          stroke={accent}
          strokeWidth="1.25"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (suit === 'Swords') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <line
          x1="16"
          y1="4"
          x2="16"
          y2="27.5"
          stroke={stroke}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <polygon
          points="16,17 22,20.5 16,24 10,20.5"
          stroke={accent}
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="10.2" stroke={stroke} strokeWidth="1.15" />
      <circle cx="16" cy="16" r="6.8" stroke={accent} strokeWidth="1.1" />
      <line x1="16" y1="12" x2="16" y2="20" stroke={stroke} strokeWidth="1.05" strokeLinecap="round" />
      <line x1="12" y1="16" x2="20" y2="16" stroke={stroke} strokeWidth="1.05" strokeLinecap="round" />
      <circle cx="16" cy="16" r="1.25" fill={accent} />
    </svg>
  );
};

export const HesseOverturePanel: React.FC = () => (
  <div
    data-testid="hesse-overture-spec"
    className="mt-5 space-y-4 rounded-xl border border-[#B6985C]/30 bg-[#14110D] p-4"
  >
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#FAF5E8]/10 pb-2.5">
      <span
        data-testid="hesse-stage-status"
        className="inline-flex items-center rounded border border-[#B6985C]/45 bg-[#B6985C]/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#E6CE9A]"
      >
        {HESSE_OVERTURE_SPEC.statusLabel}
      </span>
      <span className="font-mono text-[10px] tracking-[0.06em] text-[#A89E8E]">
        {HESSE_OVERTURE_SPEC.backDimensions}
      </span>
    </div>

    <p className="text-xs leading-relaxed text-[#D8CEBC]">
      A pure-symbol letterpress and blind-deboss tarot with no figurative illustration — oversized
      cotton-rag margins, tactile relief geometry, and restrained metallic hairlines. Echoes Hermann
      Hesse’s <em>The Glass Bead Game</em> and Eva Hesse’s minimalist line and fiber.
    </p>

    <div>
      <h3 className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#CFA962]">
        Stock &amp; Foil Palette
      </h3>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {HESSE_OVERTURE_SPEC.palette.map((token) => (
          <div
            key={token.hex}
            className="flex items-center gap-2.5 rounded-lg border border-[#FAF5E8]/10 bg-[#0D0B08] px-2.5 py-2"
          >
            <span
              aria-hidden="true"
              className="h-6 w-6 shrink-0 rounded border border-black/25 shadow-inner"
              style={{ backgroundColor: token.hex }}
            />
            <div className="min-w-0">
              <p className="truncate text-[11px] font-medium text-[#EFE6D2]">{token.name}</p>
              <p className="truncate font-mono text-[10px] text-[#9E9484]">
                {token.hex} · {token.role}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>

    <div>
      <h3 className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#CFA962]">
        Uniform-Hairline Suit Glyphs
      </h3>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {HESSE_OVERTURE_SPEC.suits.map((item) => (
          <div
            key={item.suit}
            className="flex items-center gap-2.5 rounded-lg border border-[#DCD5C7]/40 bg-[#F4F0E6] px-2.5 py-2 text-[#24221F]"
          >
            <HesseSuitGlyph suit={item.suit} className="h-7 w-7 shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-tight text-[#24221F]">{item.suit}</p>
              <p className="text-[10px] leading-snug text-[#4B463F]">{item.summary}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);
