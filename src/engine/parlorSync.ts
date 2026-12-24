import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { OperationType, auth, db, handleFirestoreError } from '../firebase';
import {
  areSyncedPreferencesEqual,
  mergeChapbookById,
  mergeLedgerNotesById,
  sanitizeChapbookEntries,
  sanitizeLedgerNoteEntries,
  sanitizeSyncedPreferences,
  type SyncedLedgerNoteEntry,
  type SyncedParlorPreferences,
} from './parlorSyncModel';
import type { SavedChapbookEntry } from './vignettePress';
import {
  mergeSpreadTemplatesById,
  sanitizeSpreadTemplates,
  type SavedSpreadTemplate,
} from './tarotSpreads';

const PREFS_STORAGE_KEY = 'riffle-and-roll-prefs';
const DICE_MATERIAL_STORAGE_KEY = 'riffleroller-dice-material';
const SKIP_FOYER_STORAGE_KEY = 'riffleroller-skip-foyer';
const LEDGER_NOTES_STORAGE_KEY = 'riffleroller-ledger-notes-v1';
const CHAPBOOK_STORAGE_KEY = 'riffleroller_chapbook_v1';
const SPREAD_TEMPLATES_STORAGE_KEY = 'riffleroller-spread-templates-v1';
const SYNC_OWNER_UID_STORAGE_KEY = 'riffleroller-sync-owner-uid-v1';

export const PARLOR_NOTES_SYNC_EVENT = 'riffleroller:notes-synced';
export const PARLOR_CHAPBOOK_SYNC_EVENT = 'riffleroller:chapbook-synced';
export const PARLOR_SPREADS_SYNC_EVENT = 'riffleroller:spreads-synced';

const lastSyncedPrefsByUid = new Map<string, SyncedParlorPreferences>();
let pendingPrefsTimer: number | null = null;

function readSyncOwnerUid(): string | null {
  try {
    const raw = window.localStorage.getItem(SYNC_OWNER_UID_STORAGE_KEY);
    return raw && raw.trim().length > 0 ? raw.trim() : null;
  } catch {
    return null;
  }
}

function writeSyncOwnerUid(uid: string | null): void {
  try {
    if (uid) {
      window.localStorage.setItem(SYNC_OWNER_UID_STORAGE_KEY, uid);
    } else {
      window.localStorage.removeItem(SYNC_OWNER_UID_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

function readLocalLedgerNotes(): SyncedLedgerNoteEntry[] {
  try {
    const raw = window.localStorage.getItem(LEDGER_NOTES_STORAGE_KEY);
    if (!raw || raw.length > 96_000) return [];
    return sanitizeLedgerNoteEntries(JSON.parse(raw));
  } catch {
    return [];
  }
}

function writeLocalLedgerNotes(entries: SyncedLedgerNoteEntry[]): void {
  try {
    window.localStorage.setItem(LEDGER_NOTES_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors
  }
}

function readLocalChapbook(): SavedChapbookEntry[] {
  try {
    const raw = window.localStorage.getItem(CHAPBOOK_STORAGE_KEY);
    if (!raw || raw.length > 96_000) return [];
    return sanitizeChapbookEntries(JSON.parse(raw));
  } catch {
    return [];
  }
}

function writeLocalChapbook(entries: SavedChapbookEntry[]): void {
  try {
    window.localStorage.setItem(CHAPBOOK_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors
  }
}

export function readLocalSpreadTemplates(): SavedSpreadTemplate[] {
  try {
    const raw = window.localStorage.getItem(SPREAD_TEMPLATES_STORAGE_KEY);
    if (!raw || raw.length > 64_000) return [];
    return sanitizeSpreadTemplates(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function writeLocalSpreadTemplates(entries: SavedSpreadTemplate[]): void {
  try {
    window.localStorage.setItem(SPREAD_TEMPLATES_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota errors
  }
}

export function writeLocalSyncedPreferences(prefs: SyncedParlorPreferences): void {
  try {
    window.localStorage.setItem(
      PREFS_STORAGE_KEY,
      JSON.stringify({
        soundEnabled: prefs.soundEnabled,
        soundVolume: prefs.soundVolume,
        hapticsEnabled: prefs.hapticsEnabled,
        hapticIntensity: prefs.hapticIntensity,
        tarotReversals: prefs.tarotReversals,
        tableTheme: prefs.tableTheme,
        matchDeckTheme: prefs.matchDeckTheme,
        cardBack: prefs.cardBack,
        matchDeckCardBack: prefs.matchDeckCardBack,
      })
    );
    window.localStorage.setItem(DICE_MATERIAL_STORAGE_KEY, prefs.diceMaterial);
    window.localStorage.setItem(SKIP_FOYER_STORAGE_KEY, prefs.skipFoyerOnReturn ? '1' : '0');
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Pure helper deciding whether pre-existing local notes/chapbook may be merged into `uid`.
 * Only unowned local drafts (created before signing in) or data already owned by `uid`
 * may merge—preventing cross-account leakage if another user signs in on the same browser.
 */
export function shouldMergeLocalDataIntoUid(previousOwnerUid: string | null, uid: string): boolean {
  return previousOwnerUid === null || previousOwnerUid === uid;
}

async function readParlorStateDoc(
  uid: string,
  docId: 'preferences' | 'notes' | 'chapbook' | 'spreads'
): Promise<Record<string, unknown> | null> {
  const path = `users/${uid}/parlorState/${docId}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'parlorState', docId));
    return snap.exists() ? (snap.data() as Record<string, unknown>) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

async function writeParlorStateDoc(
  uid: string,
  docId: 'preferences' | 'notes' | 'chapbook' | 'spreads',
  data: Record<string, unknown>
): Promise<void> {
  const path = `users/${uid}/parlorState/${docId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'parlorState', docId), {
      kind: docId,
      data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface HydratedParlorState {
  preferences: SyncedParlorPreferences;
  notesCount: number;
  chapbookCount: number;
}

/**
 * Hydrates signed-in user preferences, Ledger Notes, and Chapbook from Firestore
 * using a zero-loss merge for unowned local drafts or the same user's cache,
 * while strictly isolating accounts so one user's data never merges into another's.
 * Returns null if the active auth session changed mid-hydration.
 */
export async function hydrateUserParlorState(
  uid: string,
  localPreferencesSnapshot: SyncedParlorPreferences
): Promise<HydratedParlorState | null> {
  const cleanLocalPrefs = sanitizeSyncedPreferences(localPreferencesSnapshot);
  const previousOwnerUid = readSyncOwnerUid();
  const canMergeLocal = shouldMergeLocalDataIntoUid(previousOwnerUid, uid);

  const [prefDoc, notesDoc, chapbookDoc, spreadsDoc] = await Promise.all([
    readParlorStateDoc(uid, 'preferences'),
    readParlorStateDoc(uid, 'notes'),
    readParlorStateDoc(uid, 'chapbook'),
    readParlorStateDoc(uid, 'spreads'),
  ]);

  if (auth.currentUser?.uid !== uid) {
    return null;
  }

  let resolvedPrefs = cleanLocalPrefs;
  if (prefDoc && prefDoc.data) {
    resolvedPrefs = sanitizeSyncedPreferences(prefDoc.data, cleanLocalPrefs);
    writeLocalSyncedPreferences(resolvedPrefs);
    lastSyncedPrefsByUid.set(uid, resolvedPrefs);
  } else {
    await writeParlorStateDoc(uid, 'preferences', { ...cleanLocalPrefs });
    if (auth.currentUser?.uid !== uid) {
      return null;
    }
    lastSyncedPrefsByUid.set(uid, cleanLocalPrefs);
  }

  const localNotes = canMergeLocal ? readLocalLedgerNotes() : [];
  const cloudNotesRaw =
    notesDoc?.data && typeof notesDoc.data === 'object'
      ? (notesDoc.data as { entries?: unknown }).entries
      : [];
  const cloudNotes = sanitizeLedgerNoteEntries(cloudNotesRaw);
  const notesMerge = mergeLedgerNotesById(cloudNotes, localNotes);

  if (notesMerge.changedLocal || !canMergeLocal) {
    writeLocalLedgerNotes(notesMerge.merged);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(PARLOR_NOTES_SYNC_EVENT, { detail: notesMerge.merged }));
    }
  }
  if (notesMerge.changedCloud || (!notesDoc && notesMerge.merged.length > 0)) {
    if (auth.currentUser?.uid !== uid) {
      return null;
    }
    await writeParlorStateDoc(uid, 'notes', { entries: notesMerge.merged });
  }

  if (auth.currentUser?.uid !== uid) {
    return null;
  }

  const localChapbook = canMergeLocal ? readLocalChapbook() : [];
  const cloudChapbookRaw =
    chapbookDoc?.data && typeof chapbookDoc.data === 'object'
      ? (chapbookDoc.data as { entries?: unknown }).entries
      : [];
  const cloudChapbook = sanitizeChapbookEntries(cloudChapbookRaw);
  const chapbookMerge = mergeChapbookById(cloudChapbook, localChapbook);

  if (chapbookMerge.changedLocal || !canMergeLocal) {
    writeLocalChapbook(chapbookMerge.merged);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(PARLOR_CHAPBOOK_SYNC_EVENT, { detail: chapbookMerge.merged })
      );
    }
  }
  if (chapbookMerge.changedCloud || (!chapbookDoc && chapbookMerge.merged.length > 0)) {
    if (auth.currentUser?.uid !== uid) {
      return null;
    }
    await writeParlorStateDoc(uid, 'chapbook', { entries: chapbookMerge.merged });
  }

  const localSpreads = canMergeLocal ? readLocalSpreadTemplates() : [];
  const cloudSpreadsRaw =
    spreadsDoc?.data && typeof spreadsDoc.data === 'object'
      ? (spreadsDoc.data as { entries?: unknown }).entries
      : [];
  const cloudSpreads = sanitizeSpreadTemplates(cloudSpreadsRaw);
  const spreadsMerge = mergeSpreadTemplatesById(cloudSpreads, localSpreads);

  if (spreadsMerge.changedLocal || !canMergeLocal) {
    writeLocalSpreadTemplates(spreadsMerge.merged);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(PARLOR_SPREADS_SYNC_EVENT, { detail: spreadsMerge.merged })
      );
    }
  }
  if (spreadsMerge.changedCloud || (!spreadsDoc && spreadsMerge.merged.length > 0)) {
    if (auth.currentUser?.uid !== uid) {
      return null;
    }
    await writeParlorStateDoc(uid, 'spreads', { entries: spreadsMerge.merged });
  }

  if (auth.currentUser?.uid !== uid) {
    return null;
  }

  writeSyncOwnerUid(uid);

  return {
    preferences: resolvedPrefs,
    notesCount: notesMerge.merged.length,
    chapbookCount: chapbookMerge.merged.length,
  };
}

export function cancelPendingPreferencesSync(): void {
  if (pendingPrefsTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(pendingPrefsTimer);
    pendingPrefsTimer = null;
  }
}

/**
 * Clears cached signed-in notes, chapbook, owner marker, and in-memory sync cache on sign-out
 * so private records from one account never persist into another user's browser session.
 */
export function clearUserParlorLocalData(): void {
  cancelPendingPreferencesSync();
  lastSyncedPrefsByUid.clear();
  writeSyncOwnerUid(null);
  try {
    window.localStorage.removeItem(LEDGER_NOTES_STORAGE_KEY);
    window.localStorage.removeItem(CHAPBOOK_STORAGE_KEY);
    window.localStorage.removeItem(SPREAD_TEMPLATES_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PARLOR_NOTES_SYNC_EVENT, { detail: [] }));
    window.dispatchEvent(new CustomEvent(PARLOR_CHAPBOOK_SYNC_EVENT, { detail: [] }));
    window.dispatchEvent(new CustomEvent(PARLOR_SPREADS_SYNC_EVENT, { detail: [] }));
  }
}

export function scheduleSyncPreferencesToCloud(
  uid: string,
  preferences: SyncedParlorPreferences
): void {
  if (!uid || typeof window === 'undefined') return;
  const clean = sanitizeSyncedPreferences(preferences);
  const lastSynced = lastSyncedPrefsByUid.get(uid);
  if (lastSynced && areSyncedPreferencesEqual(lastSynced, clean)) {
    cancelPendingPreferencesSync();
    return;
  }

  cancelPendingPreferencesSync();
  pendingPrefsTimer = window.setTimeout(() => {
    pendingPrefsTimer = null;
    if (auth.currentUser?.uid !== uid) return;
    void writeParlorStateDoc(uid, 'preferences', { ...clean })
      .then(() => {
        if (auth.currentUser?.uid === uid) {
          lastSyncedPrefsByUid.set(uid, clean);
        }
      })
      .catch((err) => {
        console.warn('Unable to sync parlor preferences:', err);
      });
  }, 800);
}

export async function syncNotesToCloud(
  uid: string,
  notes: readonly SyncedLedgerNoteEntry[]
): Promise<void> {
  if (!uid || auth.currentUser?.uid !== uid) return;
  const clean = sanitizeLedgerNoteEntries(notes);
  await writeParlorStateDoc(uid, 'notes', { entries: clean });
}

export async function syncChapbookToCloud(
  uid: string,
  entries: readonly SavedChapbookEntry[]
): Promise<void> {
  if (!uid || auth.currentUser?.uid !== uid) return;
  const clean = sanitizeChapbookEntries(entries);
  await writeParlorStateDoc(uid, 'chapbook', { entries: clean });
}

export async function syncSpreadsToCloud(
  uid: string,
  entries: readonly SavedSpreadTemplate[]
): Promise<void> {
  if (!uid || auth.currentUser?.uid !== uid) return;
  const clean = sanitizeSpreadTemplates(entries);
  await writeParlorStateDoc(uid, 'spreads', { entries: clean });
}
