import React from 'react';
import {
  IN_DEV_MONOGRAPH_SPECS,
  InDevMonographPanel,
  InDevSuitGlyph,
  type MonographPaletteToken,
} from './InDevMonographSpec';

export type HessePaletteToken = MonographPaletteToken;

export interface HesseSuitGlyphSpec {
  suit: 'Wands' | 'Cups' | 'Swords' | 'Pentacles';
  summary: string;
}

const hesseSpec = IN_DEV_MONOGRAPH_SPECS.hesse;

export const HESSE_OVERTURE_SPEC = {
  title: hesseSpec.title,
  slug: 'hesse' as const,
  format: hesseSpec.format,
  statusLabel: hesseSpec.statusLabel,
  shortBadge: hesseSpec.shortBadge,
  backAssetPath: hesseSpec.backAssetPath,
  backDimensions: hesseSpec.backDimensions,
  palette: hesseSpec.palette,
  suits: hesseSpec.suits as ReadonlyArray<HesseSuitGlyphSpec>,
} as const;

export const HesseSuitGlyph: React.FC<{
  suit: HesseSuitGlyphSpec['suit'];
  className?: string;
}> = ({ suit, className = 'h-7 w-7' }) => (
  <InDevSuitGlyph deckType="hesse" suit={suit} className={className} />
);

export const HesseOverturePanel: React.FC = () => <InDevMonographPanel deckType="hesse" />;
