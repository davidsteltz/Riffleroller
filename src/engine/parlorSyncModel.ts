import type { DeckType } from './decks';
import { isValidCardBackId, type CardBackId } from './cardBacks';
import { isValidTableThemeId, type TableThemeId } from './tableThemes';
import type { SavedChapbookEntry, WitnessToneId } from './vignettePress';
import type { DiceMaterialPreset } from '../components/DieVisual';
import {
  DEFAULT_TRAVEL_SOUND_ENABLED,
  isValidContrastMode,
  type ContrastMode,
} from './travelErgonomics';

export const MAX_LEDGER_NOTES = 50;
export const MAX_CHAPBOOK_ENTRIES = 36;

export const VALID_DICE_MATERIALS: readonly DiceMaterialPreset[] = [
  'mixed',
  'ivory',
  'brass',
  'obsidian',
] as const;

const VALID_DECK_TYPES: readonly DeckType[] = ['standard', 'adirondack', 'thousand-islands', 'tarija', 'la-tigra', 'mizan', 'edo', 'venetia', 'providence', 'cimarron', 'masorah', 'observatory-52', 'grimm', 'wonderland', 'encore', 'wilder', 'ben-day', 'quiet-hours', 'audubon', 'amenhotep', 'urnes', 'sweetgrass', 'harvey', 'hesse', 'north-country', 'spanish', 'tarot', 'thoth', 'euchre'] as const;
const VALID_TONE_IDS: readonly WitnessToneId[] = [
  'hushed',
  'dry',
  'ominous',
  'tender',
  'wry',
  'chronicle',
] as const;

export interface SyncedParlorPreferences {
  tableTheme: TableThemeId;
  matchDeckTheme: boolean;
  cardBack: CardBackId;
  matchDeckCardBack: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  hapticsEnabled: boolean;
  hapticIntensity: number;
  tarotReversals: boolean;
  diceMaterial: DiceMaterialPreset;
  skipFoyerOnReturn: boolean;
  reducedMotion: boolean;
  confirmToPlay: boolean;
  contrastMode: ContrastMode;
}

export const DEFAULT_SYNCED_PREFERENCES: SyncedParlorPreferences = {
  tableTheme: 'emerald',
  matchDeckTheme: false,
  cardBack: 'standard',
  matchDeckCardBack: true,
  soundEnabled: DEFAULT_TRAVEL_SOUND_ENABLED,
  soundVolume: 0.75,
  hapticsEnabled: true,
  hapticIntensity: 0.85,
  tarotReversals: true,
  diceMaterial: 'mixed',
  skipFoyerOnReturn: false,
  reducedMotion: false,
  confirmToPlay: false,
  contrastMode: 'standard',
};

export interface SyncedLedgerNoteEntry {
  id: string;
  createdAt: string;
  deckLabel: string;
  spreadSummary: string;
  body: string;
}

function clampFinite(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Number(Math.max(min, Math.min(max, value)).toFixed(4));
}

export function isValidDiceMaterial(value: unknown): value is DiceMaterialPreset {
  return typeof value === 'string' && (VALID_DICE_MATERIALS as readonly string[]).includes(value);
}

export function sanitizeSyncedPreferences(
  raw: unknown,
  fallback: SyncedParlorPreferences = DEFAULT_SYNCED_PREFERENCES
): SyncedParlorPreferences {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...fallback };
  }
  const rec = raw as Record<string, unknown>;
  return {
    tableTheme: isValidTableThemeId(rec.tableTheme) ? rec.tableTheme : fallback.tableTheme,
    matchDeckTheme:
      typeof rec.matchDeckTheme === 'boolean' ? rec.matchDeckTheme : fallback.matchDeckTheme,
    cardBack: isValidCardBackId(rec.cardBack) ? rec.cardBack : fallback.cardBack,
    matchDeckCardBack:
      typeof rec.matchDeckCardBack === 'boolean'
        ? rec.matchDeckCardBack
        : fallback.matchDeckCardBack,
    soundEnabled:
      typeof rec.soundEnabled === 'boolean' ? rec.soundEnabled : fallback.soundEnabled,
    soundVolume: clampFinite(rec.soundVolume, fallback.soundVolume, 0, 1),
    hapticsEnabled:
      typeof rec.hapticsEnabled === 'boolean' ? rec.hapticsEnabled : fallback.hapticsEnabled,
    hapticIntensity: clampFinite(rec.hapticIntensity, fallback.hapticIntensity, 0.1, 1),
    tarotReversals:
      typeof rec.tarotReversals === 'boolean' ? rec.tarotReversals : fallback.tarotReversals,
    diceMaterial: isValidDiceMaterial(rec.diceMaterial) ? rec.diceMaterial : fallback.diceMaterial,
    skipFoyerOnReturn:
      typeof rec.skipFoyerOnReturn === 'boolean'
        ? rec.skipFoyerOnReturn
        : fallback.skipFoyerOnReturn,
    reducedMotion:
      typeof rec.reducedMotion === 'boolean' ? rec.reducedMotion : fallback.reducedMotion,
    confirmToPlay:
      typeof rec.confirmToPlay === 'boolean' ? rec.confirmToPlay : fallback.confirmToPlay,
    contrastMode: isValidContrastMode(rec.contrastMode)
      ? rec.contrastMode
      : fallback.contrastMode,
  };
}

export function areSyncedPreferencesEqual(
  a: SyncedParlorPreferences,
  b: SyncedParlorPreferences
): boolean {
  return (
    a.tableTheme === b.tableTheme &&
    a.matchDeckTheme === b.matchDeckTheme &&
    a.cardBack === b.cardBack &&
    a.matchDeckCardBack === b.matchDeckCardBack &&
    a.soundEnabled === b.soundEnabled &&
    Math.abs(a.soundVolume - b.soundVolume) < 0.0001 &&
    a.hapticsEnabled === b.hapticsEnabled &&
    Math.abs(a.hapticIntensity - b.hapticIntensity) < 0.0001 &&
    a.tarotReversals === b.tarotReversals &&
    a.diceMaterial === b.diceMaterial &&
    a.skipFoyerOnReturn === b.skipFoyerOnReturn &&
    a.reducedMotion === b.reducedMotion &&
    a.confirmToPlay === b.confirmToPlay &&
    a.contrastMode === b.contrastMode
  );
}

export function sanitizeLedgerNoteEntries(raw: unknown): SyncedLedgerNoteEntry[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const clean: SyncedLedgerNoteEntry[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const rec = item as Record<string, unknown>;
    if (
      typeof rec.id !== 'string' ||
      typeof rec.createdAt !== 'string' ||
      typeof rec.deckLabel !== 'string' ||
      typeof rec.spreadSummary !== 'string' ||
      typeof rec.body !== 'string'
    ) {
      continue;
    }
    const id = rec.id.trim().slice(0, 128);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    clean.push({
      id,
      createdAt: rec.createdAt.slice(0, 64),
      deckLabel: rec.deckLabel.slice(0, 48),
      spreadSummary: rec.spreadSummary.slice(0, 400),
      body: rec.body.slice(0, 4000),
    });
    if (clean.length >= MAX_LEDGER_NOTES) break;
  }

  return clean;
}

export function sanitizeChapbookEntries(raw: unknown): SavedChapbookEntry[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const clean: SavedChapbookEntry[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const rec = item as Record<string, unknown>;
    if (
      typeof rec.id !== 'string' ||
      typeof rec.serial !== 'string' ||
      typeof rec.title !== 'string' ||
      typeof rec.subtitle !== 'string' ||
      typeof rec.deckType !== 'string' ||
      typeof rec.toneId !== 'string' ||
      !Array.isArray(rec.cardIds) ||
      !Array.isArray(rec.reversedIds) ||
      typeof rec.savedAt !== 'string' ||
      typeof rec.excerpt !== 'string'
    ) {
      continue;
    }
    if (!(VALID_DECK_TYPES as readonly string[]).includes(rec.deckType)) continue;
    if (!(VALID_TONE_IDS as readonly string[]).includes(rec.toneId)) continue;

    const id = rec.id.trim().slice(0, 160);
    if (!id || seen.has(id)) continue;
    seen.add(id);

    const cardIds = rec.cardIds
      .filter((cid): cid is string => typeof cid === 'string' && cid.length > 0)
      .slice(0, 16)
      .map((cid) => cid.slice(0, 64));
    const reversedIds = rec.reversedIds
      .filter((cid): cid is string => typeof cid === 'string' && cid.length > 0)
      .slice(0, 16)
      .map((cid) => cid.slice(0, 64));

    clean.push({
      id,
      serial: rec.serial.slice(0, 32),
      title: rec.title.slice(0, 120),
      subtitle: rec.subtitle.slice(0, 160),
      deckType: rec.deckType as DeckType,
      toneId: rec.toneId as WitnessToneId,
      cardIds,
      reversedIds,
      savedAt: rec.savedAt.slice(0, 64),
      excerpt: rec.excerpt.slice(0, 600),
    });
    if (clean.length >= MAX_CHAPBOOK_ENTRIES) break;
  }

  return clean;
}

export function mergeLedgerNotesById(
  cloudEntries: readonly SyncedLedgerNoteEntry[],
  localEntries: readonly SyncedLedgerNoteEntry[]
): {
  merged: SyncedLedgerNoteEntry[];
  changedCloud: boolean;
  changedLocal: boolean;
} {
  const cloudSanitized = sanitizeLedgerNoteEntries(cloudEntries);
  const localSanitized = sanitizeLedgerNoteEntries(localEntries);

  const cloudIds = new Set(cloudSanitized.map((entry) => entry.id));
  const localOnly = localSanitized.filter((entry) => !cloudIds.has(entry.id));
  const merged = [...localOnly, ...cloudSanitized].slice(0, MAX_LEDGER_NOTES);

  const changedCloud =
    merged.length !== cloudSanitized.length ||
    merged.some((entry, idx) => entry.id !== cloudSanitized[idx]?.id);
  const changedLocal =
    merged.length !== localSanitized.length ||
    merged.some((entry, idx) => entry.id !== localSanitized[idx]?.id);

  return { merged, changedCloud, changedLocal };
}

export function mergeChapbookById(
  cloudEntries: readonly SavedChapbookEntry[],
  localEntries: readonly SavedChapbookEntry[]
): {
  merged: SavedChapbookEntry[];
  changedCloud: boolean;
  changedLocal: boolean;
} {
  const cloudSanitized = sanitizeChapbookEntries(cloudEntries);
  const localSanitized = sanitizeChapbookEntries(localEntries);

  const byId = new Map<string, SavedChapbookEntry>();
  for (const entry of localSanitized) {
    byId.set(entry.id, entry);
  }
  for (const entry of cloudSanitized) {
    byId.set(entry.id, entry);
  }

  const merged = Array.from(byId.values())
    .sort((a, b) => {
      const ta = Date.parse(a.savedAt);
      const tb = Date.parse(b.savedAt);
      const va = Number.isFinite(ta) ? ta : 0;
      const vb = Number.isFinite(tb) ? tb : 0;
      return vb - va;
    })
    .slice(0, MAX_CHAPBOOK_ENTRIES);

  const changedCloud =
    merged.length !== cloudSanitized.length ||
    merged.some((entry, idx) => entry.id !== cloudSanitized[idx]?.id);
  const changedLocal =
    merged.length !== localSanitized.length ||
    merged.some((entry, idx) => entry.id !== localSanitized[idx]?.id);

  return { merged, changedCloud, changedLocal };
}
