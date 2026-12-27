import { PUBLIC_DECK_DEFINITIONS, type DeckType } from './decks';

export type OfflineResolutionTier = 'table-ready' | 'full-folio';

export type OfflineParlorStatus =
  | 'not-saved'
  | 'downloading'
  | 'ready'
  | 'update-available';

export interface OfflineAssetEntry {
  url: string;
  bytes: number;
  /** Basename / asset key for resolving across dev and hashed prod builds */
  key?: string;
}

export interface OfflineDeckBundle {
  deckType: DeckType;
  label: string;
  subtitle: string;
  /** Assets required in both tiers (SVGs, tiny card backs, un-aliased plates) */
  sharedAssets: OfflineAssetEntry[];
  /** Compact table-scale WebP derivatives used only in `table-ready` tier */
  tableLodAssets: OfflineAssetEntry[];
  /** Full-resolution hero scans used in `full-folio` tier */
  heroAssets: OfflineAssetEntry[];
  /** Maps full-resolution asset URL (or key) -> compact `table-lod` URL */
  lodAliases: Record<string, string>;
}

export interface OfflineManifest {
  version: string;
  generatedAt: string;
  coreAssets: OfflineAssetEntry[];
  decks: Partial<Record<DeckType, OfflineDeckBundle>>;
}

export interface OfflinePreferences {
  optedIn: boolean;
  selectedDecks: DeckType[];
  tier: OfflineResolutionTier;
  savedVersion: string | null;
  savedDecks: DeckType[];
  savedTier: OfflineResolutionTier | null;
  lastSavedAt: string | null;
  persistGranted: boolean | null;
}

export interface OfflineDownloadProgress {
  completedFiles: number;
  totalFiles: number;
  loadedBytes: number;
  totalBytes: number;
  currentLabel: string;
}

export const OFFLINE_RELEASED_DECKS: readonly DeckType[] = PUBLIC_DECK_DEFINITIONS.map(
  (def) => def.id
);

const RELEASED_DECK_SET = new Set<string>(OFFLINE_RELEASED_DECKS);

export function createDefaultOfflinePreferences(): OfflinePreferences {
  return {
    optedIn: false,
    selectedDecks: ['standard', 'euchre', 'spanish', 'tarot'],
    tier: 'table-ready',
    savedVersion: null,
    savedDecks: [],
    savedTier: null,
    lastSavedAt: null,
    persistGranted: null,
  };
}

export function normalizeOfflinePreferences(raw: unknown): OfflinePreferences {
  const defaults = createDefaultOfflinePreferences();
  if (!raw || typeof raw !== 'object') return defaults;
  const obj = raw as Record<string, unknown>;

  const sanitizeDecks = (list: unknown, fallback: DeckType[]): DeckType[] => {
    if (!Array.isArray(list)) return fallback;
    const unique: DeckType[] = [];
    for (const item of list) {
      if (
        typeof item === 'string' &&
        RELEASED_DECK_SET.has(item) &&
        !unique.includes(item as DeckType)
      ) {
        unique.push(item as DeckType);
      }
    }
    return unique;
  };

  const tier: OfflineResolutionTier =
    obj.tier === 'full-folio' ? 'full-folio' : 'table-ready';
  const savedTier: OfflineResolutionTier | null =
    obj.savedTier === 'full-folio'
      ? 'full-folio'
      : obj.savedTier === 'table-ready'
        ? 'table-ready'
        : null;

  return {
    optedIn: Boolean(obj.optedIn),
    selectedDecks: sanitizeDecks(obj.selectedDecks, defaults.selectedDecks),
    tier,
    savedVersion: typeof obj.savedVersion === 'string' ? obj.savedVersion : null,
    savedDecks: sanitizeDecks(obj.savedDecks, []),
    savedTier,
    lastSavedAt: typeof obj.lastSavedAt === 'string' ? obj.lastSavedAt : null,
    persistGranted:
      typeof obj.persistGranted === 'boolean' ? obj.persistGranted : null,
  };
}

export interface OfflineDownloadPlan {
  files: OfflineAssetEntry[];
  coreBytes: number;
  deckBytes: number;
  totalBytes: number;
  lodAliases: Record<string, string>;
}

export function buildOfflineDownloadPlan(
  manifest: OfflineManifest | null,
  selectedDecks: readonly DeckType[],
  tier: OfflineResolutionTier
): OfflineDownloadPlan {
  if (!manifest) {
    return {
      files: [],
      coreBytes: 0,
      deckBytes: 0,
      totalBytes: 0,
      lodAliases: {},
    };
  }

  const seenUrls = new Set<string>();
  const files: OfflineAssetEntry[] = [];
  let coreBytes = 0;
  let deckBytes = 0;
  const lodAliases: Record<string, string> = {};

  const pushUnique = (entry: OfflineAssetEntry, isCore: boolean) => {
    if (!entry.url || seenUrls.has(entry.url)) return;
    seenUrls.add(entry.url);
    files.push(entry);
    if (isCore) {
      coreBytes += entry.bytes;
    } else {
      deckBytes += entry.bytes;
    }
  };

  for (const entry of manifest.coreAssets) {
    pushUnique(entry, true);
  }

  for (const deckType of selectedDecks) {
    const bundle = manifest.decks[deckType];
    if (!bundle) continue;

    for (const entry of bundle.sharedAssets) {
      pushUnique(entry, false);
    }

    if (tier === 'full-folio') {
      for (const entry of bundle.heroAssets) {
        pushUnique(entry, false);
      }
    } else {
      for (const entry of bundle.tableLodAssets) {
        pushUnique(entry, false);
      }
      for (const [heroUrl, lodUrl] of Object.entries(bundle.lodAliases)) {
        lodAliases[heroUrl] = lodUrl;
      }
    }
  }

  return {
    files,
    coreBytes,
    deckBytes,
    totalBytes: coreBytes + deckBytes,
    lodAliases,
  };
}

export function estimateDeckBundleBytes(
  bundle: OfflineDeckBundle | undefined,
  tier: OfflineResolutionTier
): number {
  if (!bundle) return 0;
  let total = 0;
  for (const asset of bundle.sharedAssets) {
    total += asset.bytes;
  }
  const tierAssets =
    tier === 'full-folio' ? bundle.heroAssets : bundle.tableLodAssets;
  for (const asset of tierAssets) {
    total += asset.bytes;
  }
  return total;
}

export function areSameDeckSelections(
  a: readonly DeckType[],
  b: readonly DeckType[]
): boolean {
  if (a.length !== b.length) return false;
  const setA = new Set(a);
  if (setA.size !== b.length) return false;
  return b.every((item) => setA.has(item));
}

export function hasManifestUpdate(params: {
  prefs: OfflinePreferences;
  latestVersion: string | null;
}): boolean {
  const { prefs, latestVersion } = params;
  if (!prefs.optedIn || !prefs.savedVersion || !latestVersion) return false;
  return prefs.savedVersion !== latestVersion;
}

export function computeOfflineStatus(params: {
  prefs: OfflinePreferences;
  latestVersion: string | null;
  isDownloading: boolean;
}): OfflineParlorStatus {
  const { prefs, latestVersion, isDownloading } = params;
  if (isDownloading) return 'downloading';
  if (!prefs.optedIn || !prefs.savedVersion) return 'not-saved';
  if (hasManifestUpdate({ prefs, latestVersion })) {
    return 'update-available';
  }
  return 'ready';
}

export function hasPendingScopeChanges(prefs: OfflinePreferences): boolean {
  if (!prefs.optedIn || !prefs.savedVersion) return false;
  if (prefs.savedTier !== prefs.tier) return true;
  return !areSameDeckSelections(prefs.selectedDecks, prefs.savedDecks);
}

export function isDeckReadyOffline(
  prefs: OfflinePreferences,
  deckType: DeckType
): boolean {
  if (!prefs.optedIn || !prefs.savedVersion) return false;
  return prefs.savedDecks.includes(deckType);
}

export function areAllReleasedDecksSelected(
  selectedDecks: readonly DeckType[]
): boolean {
  const selected = new Set(selectedDecks);
  return OFFLINE_RELEASED_DECKS.every((deck) => selected.has(deck));
}

export function formatStorageBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  const mb = bytes / (1024 * 1024);
  if (mb < 10) return `${mb.toFixed(1)} MB`;
  return `${Math.round(mb * 10) / 10} MB`;
}
