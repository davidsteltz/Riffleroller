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

const PREFS_STORAGE_KEY = 'riffle-and-roll-prefs';
const DICE_MATERIAL_STORAGE_KEY = 'riffleroller-dice-material';
const SKIP_FOYER_STORAGE_KEY = 'riffleroller-skip-foyer';
const LEDGER_NOTES_STORAGE_KEY = 'riffleroller-ledger-notes-v1';
const CHAPBOOK_STORAGE_KEY = 'riffleroller_chapbook_v1';

export const PARLOR_NOTES_SYNC_EVENT = 'riffleroller:notes-synced';
export const PARLOR_CHAPBOOK_SYNC_EVENT = 'riffleroller:chapbook-synced';

const lastSyncedPrefsByUid = new Map<string, SyncedParlorPreferences>();
let pendingPrefsTimer: number | null = null;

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
      })
    );
    window.localStorage.setItem(DICE_MATERIAL_STORAGE_KEY, prefs.diceMaterial);
    window.localStorage.setItem(SKIP_FOYER_STORAGE_KEY, prefs.skipFoyerOnReturn ? '1' : '0');
  } catch {
    // Ignore storage quota errors
  }
}

async function readParlorStateDoc(
  uid: string,
  docId: 'preferences' | 'notes' | 'chapbook'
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
  docId: 'preferences' | 'notes' | 'chapbook',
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
 * using a local-first zero-loss merge so pre-login entries are never overwritten.
 */
export async function hydrateUserParlorState(
  uid: string,
  localPreferencesSnapshot: SyncedParlorPreferences
): Promise<HydratedParlorState> {
  const cleanLocalPrefs = sanitizeSyncedPreferences(localPreferencesSnapshot);

  const [prefDoc, notesDoc, chapbookDoc] = await Promise.all([
    readParlorStateDoc(uid, 'preferences'),
    readParlorStateDoc(uid, 'notes'),
    readParlorStateDoc(uid, 'chapbook'),
  ]);

  let resolvedPrefs = cleanLocalPrefs;
  if (prefDoc && prefDoc.data) {
    resolvedPrefs = sanitizeSyncedPreferences(prefDoc.data, cleanLocalPrefs);
    writeLocalSyncedPreferences(resolvedPrefs);
    lastSyncedPrefsByUid.set(uid, resolvedPrefs);
  } else {
    await writeParlorStateDoc(uid, 'preferences', { ...cleanLocalPrefs });
    lastSyncedPrefsByUid.set(uid, cleanLocalPrefs);
  }

  const localNotes = readLocalLedgerNotes();
  const cloudNotesRaw =
    notesDoc?.data && typeof notesDoc.data === 'object'
      ? (notesDoc.data as { entries?: unknown }).entries
      : [];
  const cloudNotes = sanitizeLedgerNoteEntries(cloudNotesRaw);
  const notesMerge = mergeLedgerNotesById(cloudNotes, localNotes);

  if (notesMerge.changedLocal) {
    writeLocalLedgerNotes(notesMerge.merged);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(PARLOR_NOTES_SYNC_EVENT, { detail: notesMerge.merged }));
    }
  }
  if (notesMerge.changedCloud || (!notesDoc && notesMerge.merged.length > 0)) {
    await writeParlorStateDoc(uid, 'notes', { entries: notesMerge.merged });
  }

  const localChapbook = readLocalChapbook();
  const cloudChapbookRaw =
    chapbookDoc?.data && typeof chapbookDoc.data === 'object'
      ? (chapbookDoc.data as { entries?: unknown }).entries
      : [];
  const cloudChapbook = sanitizeChapbookEntries(cloudChapbookRaw);
  const chapbookMerge = mergeChapbookById(cloudChapbook, localChapbook);

  if (chapbookMerge.changedLocal) {
    writeLocalChapbook(chapbookMerge.merged);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(PARLOR_CHAPBOOK_SYNC_EVENT, { detail: chapbookMerge.merged })
      );
    }
  }
  if (chapbookMerge.changedCloud || (!chapbookDoc && chapbookMerge.merged.length > 0)) {
    await writeParlorStateDoc(uid, 'chapbook', { entries: chapbookMerge.merged });
  }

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
        lastSyncedPrefsByUid.set(uid, clean);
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
