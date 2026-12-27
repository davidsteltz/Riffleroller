export type PatternSpreadId =
  | 'three-card'
  | 'pentagram'
  | 'crossroads'
  | 'relationship'
  | 'horseshoe'
  | 'portrait-3x3'
  | 'celtic-cross'
  | 'year-wheel';

export type SpreadLayout = 'fan' | 'grid' | PatternSpreadId;

export interface SpreadSlotSpec {
  index: number;
  roman: string;
  defaultLabel: string;
  /** Percentage coordinates (0–100) for freeform spatial layouts on desktop */
  xPct?: number;
  yPct?: number;
  /** Rotate card 90° across its base (classic Celtic Cross crossing card) */
  rotated?: boolean;
  /** CSS Grid placement for crisp structured spreads */
  gridCol?: number;
  gridRow?: number;
}

export interface TarotSpreadDefinition {
  id: PatternSpreadId;
  name: string;
  shortLabel: string;
  cardCount: number;
  description: string;
  layoutMode: 'grid' | 'spatial';
  gridCols?: number;
  gridRows?: number;
  /** Aspect/min-height hints for spatial layouts */
  spatialHeightPx?: number;
  slots: readonly SpreadSlotSpec[];
}

export interface SavedSpreadTemplate {
  id: string;
  name: string;
  baseSpreadId: PatternSpreadId;
  labels: string[];
  updatedAt: string;
}

export const MAX_SAVED_SPREADS = 24;
export const MAX_SPREAD_NAME_LENGTH = 48;
export const MAX_SPREAD_LABEL_LENGTH = 40;

export const PATTERN_SPREAD_IDS: readonly PatternSpreadId[] = [
  'three-card',
  'pentagram',
  'crossroads',
  'relationship',
  'horseshoe',
  'portrait-3x3',
  'celtic-cross',
  'year-wheel',
] as const;

export const ALL_SPREAD_LAYOUTS: readonly SpreadLayout[] = [
  'fan',
  'grid',
  ...PATTERN_SPREAD_IDS,
] as const;

export const TAROT_SPREADS: Record<PatternSpreadId, TarotSpreadDefinition> = {
  'three-card': {
    id: 'three-card',
    name: 'Three-Card Line',
    shortLabel: '3-Card',
    cardCount: 3,
    description: 'Classic linear triptych for quick timing or cause-and-effect readings.',
    layoutMode: 'grid',
    gridCols: 3,
    gridRows: 1,
    slots: [
      { index: 0, roman: 'I', defaultLabel: 'Past', gridCol: 1, gridRow: 1 },
      { index: 1, roman: 'II', defaultLabel: 'Present', gridCol: 2, gridRow: 1 },
      { index: 2, roman: 'III', defaultLabel: 'Future', gridCol: 3, gridRow: 1 },
    ],
  },
  pentagram: {
    id: 'pentagram',
    name: 'Pentagram Star',
    shortLabel: 'Pentagram',
    cardCount: 5,
    description: 'Five-point star balancing Spirit above with the four classical elements.',
    layoutMode: 'spatial',
    spatialHeightPx: 920,
    slots: [
      { index: 0, roman: 'I', defaultLabel: 'Spirit', xPct: 50, yPct: 20 },
      { index: 1, roman: 'II', defaultLabel: 'Water', xPct: 16, yPct: 45 },
      { index: 2, roman: 'III', defaultLabel: 'Air', xPct: 84, yPct: 45 },
      { index: 3, roman: 'IV', defaultLabel: 'Earth', xPct: 31, yPct: 80 },
      { index: 4, roman: 'V', defaultLabel: 'Fire', xPct: 69, yPct: 80 },
    ],
  },
  crossroads: {
    id: 'crossroads',
    name: 'Two-Path Crossroads',
    shortLabel: 'Crossroads',
    cardCount: 5,
    description: 'Weigh two courses of action side by side from a shared decision.',
    layoutMode: 'grid',
    gridCols: 3,
    gridRows: 2,
    slots: [
      { index: 0, roman: 'I', defaultLabel: 'The Choice', gridCol: 2, gridRow: 1 },
      { index: 1, roman: 'II', defaultLabel: 'Path A', gridCol: 1, gridRow: 1 },
      { index: 2, roman: 'III', defaultLabel: 'Path A Outcome', gridCol: 1, gridRow: 2 },
      { index: 3, roman: 'IV', defaultLabel: 'Path B', gridCol: 3, gridRow: 1 },
      { index: 4, roman: 'V', defaultLabel: 'Path B Outcome', gridCol: 3, gridRow: 2 },
    ],
  },
  relationship: {
    id: 'relationship',
    name: 'Relationship Mirror',
    shortLabel: 'Mirror',
    cardCount: 6,
    description: 'Two facing columns comparing perspectives with the shared bond between.',
    layoutMode: 'grid',
    gridCols: 3,
    gridRows: 2,
    slots: [
      { index: 0, roman: 'I', defaultLabel: 'You', gridCol: 1, gridRow: 1 },
      { index: 1, roman: 'II', defaultLabel: 'Them', gridCol: 3, gridRow: 1 },
      { index: 2, roman: 'III', defaultLabel: 'The Bond', gridCol: 2, gridRow: 1 },
      { index: 3, roman: 'IV', defaultLabel: 'Your Challenge', gridCol: 1, gridRow: 2 },
      { index: 4, roman: 'V', defaultLabel: 'Their Challenge', gridCol: 3, gridRow: 2 },
      { index: 5, roman: 'VI', defaultLabel: 'Shared Path', gridCol: 2, gridRow: 2 },
    ],
  },
  horseshoe: {
    id: 'horseshoe',
    name: 'Horseshoe Arc',
    shortLabel: 'Horseshoe',
    cardCount: 7,
    description: 'Seven-card arch sweeping from past roots through advice to outcome.',
    layoutMode: 'spatial',
    spatialHeightPx: 820,
    slots: [
      { index: 0, roman: 'I', defaultLabel: 'Past', xPct: 11, yPct: 22 },
      { index: 1, roman: 'II', defaultLabel: 'Present', xPct: 22, yPct: 56 },
      { index: 2, roman: 'III', defaultLabel: 'Hidden', xPct: 36, yPct: 76 },
      { index: 3, roman: 'IV', defaultLabel: 'Obstacle', xPct: 50, yPct: 81 },
      { index: 4, roman: 'V', defaultLabel: 'Environment', xPct: 64, yPct: 76 },
      { index: 5, roman: 'VI', defaultLabel: 'Advice', xPct: 78, yPct: 56 },
      { index: 6, roman: 'VII', defaultLabel: 'Outcome', xPct: 89, yPct: 22 },
    ],
  },
  'portrait-3x3': {
    id: 'portrait-3x3',
    name: '3×3 Portrait',
    shortLabel: '3×3',
    cardCount: 9,
    description: 'Nine-card tableau (classic Lenormand-style box) around a central focus.',
    layoutMode: 'grid',
    gridCols: 3,
    gridRows: 3,
    slots: [
      { index: 0, roman: 'I', defaultLabel: 'Past Thought', gridCol: 1, gridRow: 1 },
      { index: 1, roman: 'II', defaultLabel: 'Crown', gridCol: 2, gridRow: 1 },
      { index: 2, roman: 'III', defaultLabel: 'Near Thought', gridCol: 3, gridRow: 1 },
      { index: 3, roman: 'IV', defaultLabel: 'Behind You', gridCol: 1, gridRow: 2 },
      { index: 4, roman: 'V', defaultLabel: 'Heart / Significator', gridCol: 2, gridRow: 2 },
      { index: 5, roman: 'VI', defaultLabel: 'Before You', gridCol: 3, gridRow: 2 },
      { index: 6, roman: 'VII', defaultLabel: 'Deep Root', gridCol: 1, gridRow: 3 },
      { index: 7, roman: 'VIII', defaultLabel: 'Foundation', gridCol: 2, gridRow: 3 },
      { index: 8, roman: 'IX', defaultLabel: 'Resolution', gridCol: 3, gridRow: 3 },
    ],
  },
  'celtic-cross': {
    id: 'celtic-cross',
    name: 'Celtic Cross',
    shortLabel: 'Celtic Cross',
    cardCount: 10,
    description: 'Ten-card classic: crossed situation center framed by a four-card staff.',
    layoutMode: 'spatial',
    spatialHeightPx: 1020,
    slots: [
      { index: 0, roman: 'I', defaultLabel: 'Present', xPct: 36, yPct: 50 },
      { index: 1, roman: 'II', defaultLabel: 'Crossing', xPct: 36, yPct: 50, rotated: true },
      { index: 2, roman: 'III', defaultLabel: 'Above / Goal', xPct: 36, yPct: 17 },
      { index: 3, roman: 'IV', defaultLabel: 'Below / Root', xPct: 36, yPct: 83 },
      { index: 4, roman: 'V', defaultLabel: 'Behind', xPct: 13, yPct: 50 },
      { index: 5, roman: 'VI', defaultLabel: 'Before', xPct: 59, yPct: 50 },
      { index: 6, roman: 'VII', defaultLabel: 'Self', xPct: 84, yPct: 86 },
      { index: 7, roman: 'VIII', defaultLabel: 'Environment', xPct: 84, yPct: 62 },
      { index: 8, roman: 'IX', defaultLabel: 'Hopes & Fears', xPct: 84, yPct: 38 },
      { index: 9, roman: 'X', defaultLabel: 'Outcome', xPct: 84, yPct: 14 },
    ],
  },
  'year-wheel': {
    id: 'year-wheel',
    name: 'Year Wheel',
    shortLabel: 'Year Wheel',
    cardCount: 12,
    description: 'Twelve-card clock dial tracing a full cycle of months or houses.',
    layoutMode: 'spatial',
    spatialHeightPx: 1120,
    slots: [
      { index: 0, roman: 'I', defaultLabel: 'Month I', xPct: 50, yPct: 13 },
      { index: 1, roman: 'II', defaultLabel: 'Month II', xPct: 70, yPct: 18 },
      { index: 2, roman: 'III', defaultLabel: 'Month III', xPct: 84, yPct: 32 },
      { index: 3, roman: 'IV', defaultLabel: 'Month IV', xPct: 89, yPct: 50 },
      { index: 4, roman: 'V', defaultLabel: 'Month V', xPct: 84, yPct: 68 },
      { index: 5, roman: 'VI', defaultLabel: 'Month VI', xPct: 70, yPct: 82 },
      { index: 6, roman: 'VII', defaultLabel: 'Month VII', xPct: 50, yPct: 87 },
      { index: 7, roman: 'VIII', defaultLabel: 'Month VIII', xPct: 30, yPct: 82 },
      { index: 8, roman: 'IX', defaultLabel: 'Month IX', xPct: 16, yPct: 68 },
      { index: 9, roman: 'X', defaultLabel: 'Month X', xPct: 11, yPct: 50 },
      { index: 10, roman: 'XI', defaultLabel: 'Month XI', xPct: 16, yPct: 32 },
      { index: 11, roman: 'XII', defaultLabel: 'Month XII', xPct: 30, yPct: 18 },
    ],
  },
};

export interface SpatialSpreadMetrics {
  cardWidth: number;
  cardHeight: number;
  canvasHeight: number;
  compact: boolean;
  labelGapPx: number;
}

const SPATIAL_CARD_ASPECT = 1.41;

const SPATIAL_WIDTH_CAPS: Partial<Record<PatternSpreadId, { max: number; min: number }>> = {
  pentagram: { max: 214, min: 118 },
  horseshoe: { max: 166, min: 90 },
  'celtic-cross': { max: 148, min: 92 },
  'year-wheel': { max: 130, min: 84 },
};

/**
 * Computes mathematically guaranteed non-clipping card dimensions and canvas height
 * for spatial Tarot spreads at any measured container width.
 */
export function computeSpatialSpreadMetrics(
  spreadId: PatternSpreadId,
  containerWidthPx: number
): SpatialSpreadMetrics {
  const def = TAROT_SPREADS[spreadId];
  const width = Math.max(600, containerWidthPx);
  const caps = SPATIAL_WIDTH_CAPS[spreadId] ?? { max: 180, min: 96 };

  const edgeMarginX = 20;
  const edgeMarginY = 30;
  let maxCardW = caps.max;

  const isIntentionallyCrossed = (a: SpreadSlotSpec, b: SpreadSlotSpec) =>
    spreadId === 'celtic-cross' &&
    ((a.index === 0 && b.index === 1) || (a.index === 1 && b.index === 0));

  // 1. Clamp cardWidth against left & right canvas edges for every slot
  for (const slot of def.slots) {
    const xFrac = (slot.xPct ?? 50) / 100;
    const minEdgeDist = Math.min(xFrac, 1 - xFrac) * width - edgeMarginX;
    if (minEdgeDist <= 0) continue;
    const widthFactor = slot.rotated ? SPATIAL_CARD_ASPECT : 1;
    maxCardW = Math.min(maxCardW, (minEdgeDist * 2) / widthFactor);
  }

  // 2. Clamp cardWidth against horizontally adjacent slots sharing similar vertical bands
  for (let i = 0; i < def.slots.length; i++) {
    const a = def.slots[i];
    for (let j = i + 1; j < def.slots.length; j++) {
      const b = def.slots[j];
      if (isIntentionallyCrossed(a, b)) continue;
      const dxPct = Math.abs((a.xPct ?? 50) - (b.xPct ?? 50));
      const dyPct = Math.abs((a.yPct ?? 50) - (b.yPct ?? 50));
      if (dxPct < 1) continue;
      // Only constrain horizontally when slots sit on a similar row (or diagonal horseshoe/wheel shoulders)
      if (dyPct <= 14) {
        const dxPx = (dxPct / 100) * width - 14;
        const factorSum = ((a.rotated ? SPATIAL_CARD_ASPECT : 1) + (b.rotated ? SPATIAL_CARD_ASPECT : 1)) / 2;
        if (dxPx > 0) {
          maxCardW = Math.min(maxCardW, dxPx / factorSum);
        }
      }
    }
  }

  const cardWidth = Math.max(74, Math.min(caps.max, Math.floor(maxCardW)));
  const cardHeight = Math.round(cardWidth * SPATIAL_CARD_ASPECT);
  const compact = cardWidth < 156;
  const labelGapPx = compact ? 8 : 10;
  // Reserve enough label height for both display text and active "Edit Labels" input
  const labelBlockPx = 28;
  const slotTotalH = cardHeight + labelGapPx + labelBlockPx;

  const getSlotHalfW = (s: SpreadSlotSpec) => ((s.rotated ? cardHeight : cardWidth) / 2);
  // Note: Card II in Celtic Cross is rotated 90° and renders its label below with translate-y-4 (16px)
  const getSlotHalfH = (s: SpreadSlotSpec) =>
    s.rotated ? cardWidth / 2 + 24 + labelBlockPx : slotTotalH / 2;

  // 3. Solve minimum canvas height guaranteeing top/bottom edge clearance & non-overlap
  let requiredHeight = 520;
  for (const slot of def.slots) {
    const yFrac = (slot.yPct ?? 50) / 100;
    const halfH = getSlotHalfH(slot);
    if (yFrac > 0) {
      requiredHeight = Math.max(requiredHeight, (halfH + edgeMarginY) / yFrac);
    }
    if (yFrac < 1) {
      requiredHeight = Math.max(requiredHeight, (halfH + edgeMarginY) / (1 - yFrac));
    }
  }

  for (let i = 0; i < def.slots.length; i++) {
    const a = def.slots[i];
    for (let j = i + 1; j < def.slots.length; j++) {
      const b = def.slots[j];
      if (isIntentionallyCrossed(a, b)) continue;
      const dxPx = (Math.abs((a.xPct ?? 50) - (b.xPct ?? 50)) / 100) * width;
      const dyFrac = Math.abs((a.yPct ?? 50) - (b.yPct ?? 50)) / 100;
      const minHorizontalSep = getSlotHalfW(a) + getSlotHalfW(b) + 10;
      if (dxPx < minHorizontalSep && dyFrac >= 0.12) {
        const minVerticalSep = getSlotHalfH(a) + getSlotHalfH(b) + 14;
        requiredHeight = Math.max(requiredHeight, minVerticalSep / dyFrac);
      }
    }
  }

  return {
    cardWidth,
    cardHeight,
    canvasHeight: Math.ceil(requiredHeight),
    compact,
    labelGapPx,
  };
}

export const PATTERN_SPREAD_LIST: readonly TarotSpreadDefinition[] = PATTERN_SPREAD_IDS.map(
  (id) => TAROT_SPREADS[id]
);

export function isPatternSpreadId(value: unknown): value is PatternSpreadId {
  return typeof value === 'string' && (PATTERN_SPREAD_IDS as readonly string[]).includes(value);
}

export function isValidSpreadLayout(value: unknown): value is SpreadLayout {
  return typeof value === 'string' && (ALL_SPREAD_LAYOUTS as readonly string[]).includes(value);
}

export function getDefaultLabelsForSpread(
  spreadId: PatternSpreadId,
  deckType: 'standard' | 'adirondack' | 'thousand-islands' | 'tarija' | 'la-tigra' | 'edo' | 'venetia' | 'providence' | 'cimarron' | 'masorah' | 'observatory-52' | 'grimm' | 'wonderland' | 'encore' | 'spanish' | 'tarot' | 'thoth' | 'euchre' = 'tarot'
): string[] {
  const def = TAROT_SPREADS[spreadId];
  if (spreadId === 'three-card' && deckType !== 'tarot' && deckType !== 'thoth') {
    return ['Card I', 'Card II', 'Card III'];
  }
  return def.slots.map((s) => s.defaultLabel);
}

export function resolveSpreadLabels(
  spreadId: PatternSpreadId,
  customLabels?: readonly string[] | null,
  deckType: 'standard' | 'adirondack' | 'thousand-islands' | 'tarija' | 'la-tigra' | 'edo' | 'venetia' | 'providence' | 'cimarron' | 'masorah' | 'observatory-52' | 'grimm' | 'wonderland' | 'encore' | 'spanish' | 'tarot' | 'thoth' | 'euchre' = 'tarot'
): string[] {
  const defaults = getDefaultLabelsForSpread(spreadId, deckType);
  if (!customLabels || customLabels.length === 0) return defaults;
  return defaults.map((fallback, idx) => {
    const candidate = customLabels[idx];
    if (typeof candidate !== 'string') return fallback;
    const cleaned = candidate.replace(/\s+/g, ' ').trim().slice(0, MAX_SPREAD_LABEL_LENGTH);
    return cleaned.length > 0 ? cleaned : fallback;
  });
}

export function sanitizeSpreadTemplates(raw: unknown): SavedSpreadTemplate[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const clean: SavedSpreadTemplate[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const rec = item as Record<string, unknown>;
    if (
      typeof rec.id !== 'string' ||
      typeof rec.name !== 'string' ||
      !isPatternSpreadId(rec.baseSpreadId) ||
      !Array.isArray(rec.labels) ||
      typeof rec.updatedAt !== 'string'
    ) {
      continue;
    }

    const id = rec.id.trim().slice(0, 128);
    if (!id || seen.has(id)) continue;
    seen.add(id);

    const def = TAROT_SPREADS[rec.baseSpreadId];
    const name = rec.name.replace(/\s+/g, ' ').trim().slice(0, MAX_SPREAD_NAME_LENGTH);
    if (!name) continue;

    const rawLabels = rec.labels as unknown[];
    const labels = def.slots.map((slot, idx) => {
      const candidate = rawLabels[idx];
      if (typeof candidate !== 'string') return slot.defaultLabel;
      const trimmed = candidate.replace(/\s+/g, ' ').trim().slice(0, MAX_SPREAD_LABEL_LENGTH);
      return trimmed.length > 0 ? trimmed : slot.defaultLabel;
    });

    clean.push({
      id,
      name,
      baseSpreadId: rec.baseSpreadId,
      labels,
      updatedAt: rec.updatedAt.slice(0, 64),
    });

    if (clean.length >= MAX_SAVED_SPREADS) break;
  }

  return clean;
}

export function mergeSpreadTemplatesById(
  cloudEntries: readonly SavedSpreadTemplate[],
  localEntries: readonly SavedSpreadTemplate[]
): {
  merged: SavedSpreadTemplate[];
  changedCloud: boolean;
  changedLocal: boolean;
} {
  const cloudSanitized = sanitizeSpreadTemplates(cloudEntries);
  const localSanitized = sanitizeSpreadTemplates(localEntries);

  const byId = new Map<string, SavedSpreadTemplate>();
  for (const entry of localSanitized) {
    byId.set(entry.id, entry);
  }
  for (const entry of cloudSanitized) {
    const existing = byId.get(entry.id);
    if (!existing) {
      byId.set(entry.id, entry);
      continue;
    }
    const cloudTime = Date.parse(entry.updatedAt);
    const localTime = Date.parse(existing.updatedAt);
    if ((Number.isFinite(cloudTime) ? cloudTime : 0) >= (Number.isFinite(localTime) ? localTime : 0)) {
      byId.set(entry.id, entry);
    }
  }

  const merged = Array.from(byId.values())
    .sort((a, b) => {
      const ta = Date.parse(a.updatedAt);
      const tb = Date.parse(b.updatedAt);
      return (Number.isFinite(tb) ? tb : 0) - (Number.isFinite(ta) ? ta : 0);
    })
    .slice(0, MAX_SAVED_SPREADS);

  const sig = (list: readonly SavedSpreadTemplate[]) =>
    list.map((e) => `${e.id}:${e.name}:${e.baseSpreadId}:${e.updatedAt}:${e.labels.join('|')}`).join('\n');

  return {
    merged,
    changedCloud: sig(merged) !== sig(cloudSanitized),
    changedLocal: sig(merged) !== sig(localSanitized),
  };
}
