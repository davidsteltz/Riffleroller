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
    spatialHeightPx: 660,
    slots: [
      { index: 0, roman: 'I', defaultLabel: 'Spirit', xPct: 50, yPct: 19 },
      { index: 1, roman: 'II', defaultLabel: 'Water', xPct: 18, yPct: 43 },
      { index: 2, roman: 'III', defaultLabel: 'Air', xPct: 82, yPct: 43 },
      { index: 3, roman: 'IV', defaultLabel: 'Earth', xPct: 30, yPct: 80 },
      { index: 4, roman: 'V', defaultLabel: 'Fire', xPct: 70, yPct: 80 },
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
    spatialHeightPx: 540,
    slots: [
      { index: 0, roman: 'I', defaultLabel: 'Past', xPct: 11, yPct: 26 },
      { index: 1, roman: 'II', defaultLabel: 'Present', xPct: 21, yPct: 58 },
      { index: 2, roman: 'III', defaultLabel: 'Hidden', xPct: 35, yPct: 78 },
      { index: 3, roman: 'IV', defaultLabel: 'Obstacle', xPct: 50, yPct: 82 },
      { index: 4, roman: 'V', defaultLabel: 'Environment', xPct: 65, yPct: 78 },
      { index: 5, roman: 'VI', defaultLabel: 'Advice', xPct: 79, yPct: 58 },
      { index: 6, roman: 'VII', defaultLabel: 'Outcome', xPct: 89, yPct: 26 },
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
    spatialHeightPx: 760,
    slots: [
      { index: 0, roman: 'I', defaultLabel: 'Present', xPct: 36, yPct: 50 },
      { index: 1, roman: 'II', defaultLabel: 'Crossing', xPct: 36, yPct: 50, rotated: true },
      { index: 2, roman: 'III', defaultLabel: 'Above / Goal', xPct: 36, yPct: 18 },
      { index: 3, roman: 'IV', defaultLabel: 'Below / Root', xPct: 36, yPct: 82 },
      { index: 4, roman: 'V', defaultLabel: 'Behind', xPct: 14, yPct: 50 },
      { index: 5, roman: 'VI', defaultLabel: 'Before', xPct: 58, yPct: 50 },
      { index: 6, roman: 'VII', defaultLabel: 'Self', xPct: 83, yPct: 84 },
      { index: 7, roman: 'VIII', defaultLabel: 'Environment', xPct: 83, yPct: 62 },
      { index: 8, roman: 'IX', defaultLabel: 'Hopes & Fears', xPct: 83, yPct: 40 },
      { index: 9, roman: 'X', defaultLabel: 'Outcome', xPct: 83, yPct: 18 },
    ],
  },
  'year-wheel': {
    id: 'year-wheel',
    name: 'Year Wheel',
    shortLabel: 'Year Wheel',
    cardCount: 12,
    description: 'Twelve-card clock dial tracing a full cycle of months or houses.',
    layoutMode: 'spatial',
    spatialHeightPx: 780,
    slots: [
      { index: 0, roman: 'I', defaultLabel: 'Month I', xPct: 50, yPct: 14 },
      { index: 1, roman: 'II', defaultLabel: 'Month II', xPct: 69, yPct: 19 },
      { index: 2, roman: 'III', defaultLabel: 'Month III', xPct: 83, yPct: 32 },
      { index: 3, roman: 'IV', defaultLabel: 'Month IV', xPct: 88, yPct: 50 },
      { index: 4, roman: 'V', defaultLabel: 'Month V', xPct: 83, yPct: 68 },
      { index: 5, roman: 'VI', defaultLabel: 'Month VI', xPct: 69, yPct: 81 },
      { index: 6, roman: 'VII', defaultLabel: 'Month VII', xPct: 50, yPct: 86 },
      { index: 7, roman: 'VIII', defaultLabel: 'Month VIII', xPct: 31, yPct: 81 },
      { index: 8, roman: 'IX', defaultLabel: 'Month IX', xPct: 17, yPct: 68 },
      { index: 9, roman: 'X', defaultLabel: 'Month X', xPct: 12, yPct: 50 },
      { index: 10, roman: 'XI', defaultLabel: 'Month XI', xPct: 17, yPct: 32 },
      { index: 11, roman: 'XII', defaultLabel: 'Month XII', xPct: 31, yPct: 19 },
    ],
  },
};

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
  deckType: 'standard' | 'spanish' | 'tarot' | 'euchre' = 'tarot'
): string[] {
  const def = TAROT_SPREADS[spreadId];
  if (spreadId === 'three-card' && deckType !== 'tarot') {
    return ['Card I', 'Card II', 'Card III'];
  }
  return def.slots.map((s) => s.defaultLabel);
}

export function resolveSpreadLabels(
  spreadId: PatternSpreadId,
  customLabels?: readonly string[] | null,
  deckType: 'standard' | 'spanish' | 'tarot' | 'euchre' = 'tarot'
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
