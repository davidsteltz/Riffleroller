import React from 'react';

export interface HessePaletteToken {
  hex: string;
  name: string;
  role: string;
  borderHex: string;
}

export interface HesseSuitGlyphSpec {
  suit: 'Wands' | 'Cups' | 'Swords' | 'Pentacles';
  spec: string;
}

export const HESSE_OVERTURE_SPEC = {
  slug: 'hesse',
  title: 'Hesse — Cotton & Line',
  formatCode: 'T78',
  formatLabel: 'Tarot 78',
  status: 'In Development · Stage I (Overture Locked)',
  shortBadge: 'Stage I · Overture Locked',
  cardBackSpec: '1024 × 1536 px (2:3) · Strict 180° symmetry · Full-bleed square corners',
  conceptLead:
    'A pure-symbol letterpress and blind-deboss tarot with no figurative illustration — oversized cotton-rag margins, tactile relief geometry, and restrained metallic hairlines.',
  conceptBookPrefix: "Echoes Hermann Hesse's ",
  conceptBookTitle: 'The Glass Bead Game',
  conceptBookSuffix: " and Eva Hesse's minimalist line and fiber.",
  paletteTokens: [
    {
      hex: '#F4F0E6',
      name: 'Stock / Ground',
      role: 'Warm bone cotton rag',
      borderHex: '#DCD5C7',
    },
    {
      hex: '#DCD5C7',
      name: 'Blind-Deboss Shadow',
      role: 'Pressed relief furrow',
      borderHex: '#B8AF9F',
    },
    {
      hex: '#24221F',
      name: 'Ink / Numerals & Indices',
      role: 'Matte charcoal-graphite',
      borderHex: '#4B4742',
    },
    {
      hex: '#B6985C',
      name: 'Foil Accent',
      role: 'Satin champagne brass',
      borderHex: '#8C7341',
    },
  ] as readonly HessePaletteToken[],
  suitGlyphs: [
    {
      suit: 'Wands',
      spec: 'Tapered vertical stem + single upward chevron',
    },
    {
      suit: 'Cups',
      spec: 'Open crescent arc over a crisp horizontal water line',
    },
    {
      suit: 'Swords',
      spec: 'Vertical needle + sharp geometric diamond crossguard',
    },
    {
      suit: 'Pentacles',
      spec: 'Concentric double ring + centered compass dot and cross',
    },
  ] as readonly HesseSuitGlyphSpec[],
} as const;

export const HesseSuitGlyph: React.FC<{
  suit: HesseSuitGlyphSpec['suit'];
  className?: string;
}> = ({ suit, className = 'h-7 w-7' }) => {
  const ink = '#24221F';
  const foil = '#B6985C';

  switch (suit) {
    case 'Wands':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
          {/* Tapered vertical stem */}
          <path
            d="M 11.45 20.6 L 12 4.1 L 12.55 20.6 Z"
            stroke={ink}
            strokeWidth="1.25"
            strokeLinejoin="miter"
          />
          {/* Single upward chevron */}
          <path
            d="M 8.1 8.8 L 12 4.1 L 15.9 8.8"
            stroke={foil}
            strokeWidth="1.25"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          {/* Restrained base foot hairline */}
          <line
            x1="10.2"
            y1="20.6"
            x2="13.8"
            y2="20.6"
            stroke={ink}
            strokeWidth="1.25"
            strokeLinecap="square"
          />
        </svg>
      );

    case 'Cups':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
          {/* Open crescent arc */}
          <path
            d="M 5.4 7.6 A 6.6 6.6 0 0 0 18.6 7.6 A 8.4 7.2 0 0 1 5.4 7.6 Z"
            stroke={ink}
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          {/* Crisp horizontal water line */}
          <line
            x1="5.2"
            y1="17.8"
            x2="18.8"
            y2="17.8"
            stroke={foil}
            strokeWidth="1.25"
            strokeLinecap="square"
          />
        </svg>
      );

    case 'Swords':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
          {/* Vertical needle */}
          <line
            x1="12"
            y1="3.4"
            x2="12"
            y2="20.6"
            stroke={ink}
            strokeWidth="1.25"
            strokeLinecap="square"
          />
          {/* Sharp geometric diamond crossguard */}
          <polygon
            points="12,13.4 16.5,15.9 12,18.4 7.5,15.9"
            fill="#F4F0E6"
            stroke={foil}
            strokeWidth="1.25"
            strokeLinejoin="miter"
          />
          <line
            x1="6.4"
            y1="15.9"
            x2="17.6"
            y2="15.9"
            stroke={ink}
            strokeWidth="1.15"
            strokeLinecap="square"
          />
        </svg>
      );

    case 'Pentacles':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none">
          {/* Concentric double ring */}
          <circle cx="12" cy="12" r="8.2" stroke={ink} strokeWidth="1.25" />
          <circle cx="12" cy="12" r="5.3" stroke={ink} strokeWidth="1.25" />
          {/* Compass cross */}
          <line x1="12" y1="2.4" x2="12" y2="21.6" stroke={ink} strokeWidth="1.2" />
          <line x1="2.4" y1="12" x2="21.6" y2="12" stroke={ink} strokeWidth="1.2" />
          {/* Centered compass dot */}
          <circle cx="12" cy="12" r="1.4" fill={foil} />
        </svg>
      );
  }
};

export const HesseOverturePanel: React.FC = () => {
  return (
    <div
      data-testid="hesse-overture-spec"
      className="mt-5 space-y-5 border-t border-[#C89B54]/24 pt-5"
    >
      {/* Status & Format Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          data-testid="hesse-stage-status"
          className="inline-flex items-center gap-1.5 rounded border border-[#B6985C]/55 bg-[#B6985C]/12 px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#E6CE9A]"
        >
          <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-[#B6985C]" />
          <span>{HESSE_OVERTURE_SPEC.status}</span>
        </span>
        <span className="font-mono text-[10.5px] tracking-[0.1em] text-[#B9B0A0]">
          {HESSE_OVERTURE_SPEC.cardBackSpec}
        </span>
      </div>

      {/* Stage I Concept Blurb */}
      <div className="rounded-xl border border-[#FAF5E8]/12 bg-[#161310] p-4">
        <h3 className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#CFA962]">
          Stage I Overture · Concept &amp; Press Discipline
        </h3>
        <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-[#E7DEC8]">
          {HESSE_OVERTURE_SPEC.conceptLead}{' '}
          <span>
            {HESSE_OVERTURE_SPEC.conceptBookPrefix}
            <em className="font-display italic text-[#FAF5E8]">
              {HESSE_OVERTURE_SPEC.conceptBookTitle}
            </em>
            {HESSE_OVERTURE_SPEC.conceptBookSuffix}
          </span>
        </p>
        <p className="mt-2 font-mono text-[10.5px] text-[#9F9584]">
          Reverse proof locked only — no face illustrations or Ledger ties are generated until Stage II press plates arrive.
        </p>
      </div>

      {/* Palette Tokens */}
      <div>
        <h3 className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#CFA962]">
          Palette Tokens
        </h3>
        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {HESSE_OVERTURE_SPEC.paletteTokens.map((token) => (
            <div
              key={token.hex}
              className="flex items-center gap-3 rounded-lg border border-[#FAF5E8]/10 bg-[#14110E] px-3 py-2"
            >
              <span
                aria-hidden="true"
                className="h-7 w-7 shrink-0 rounded border"
                style={{
                  backgroundColor: token.hex,
                  borderColor: token.borderHex,
                }}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-xs font-medium text-[#F5EFE2]">
                    {token.name}
                  </span>
                  <code className="shrink-0 font-mono text-[10.5px] text-[#CFA962]">
                    {token.hex}
                  </code>
                </div>
                <p className="truncate text-[11px] text-[#9F9584]">{token.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Uniform-Hairline Suit Glyph Specs */}
      <div>
        <h3 className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#CFA962]">
          Suit Glyph Specs · Uniform Hairline Stroke Weight
        </h3>
        <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {HESSE_OVERTURE_SPEC.suitGlyphs.map((glyph) => (
            <div
              key={glyph.suit}
              className="flex items-center gap-3 rounded-lg border border-[#FAF5E8]/10 bg-[#14110E] p-2.5"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-[#DCD5C7] bg-[#F4F0E6] shadow-inner">
                <HesseSuitGlyph suit={glyph.suit} className="h-7 w-7" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-medium text-[#FAF5E8]">
                  {glyph.suit}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#B9B0A0]">
                  {glyph.spec}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
