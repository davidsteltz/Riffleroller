import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  linkWithCredential,
  linkWithPopup,
  onAuthStateChanged,
  signInAnonymously,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { OperationType, auth, db, googleProvider, handleFirestoreError } from '../firebase';
import { clearUserParlorLocalData } from './parlorSync';

export type AccountKind = 'guest' | 'google' | 'riffleroller';

export interface ParlorUserIdentity {
  uid: string;
  displayName: string;
  accountKind: AccountKind;
  isAnonymous: boolean;
  email: string | null;
}

const LOCAL_HANDLE_KEY = 'riffleroller-parlor-handle-v1';

const PARLOR_ADJECTIVES = [
  'Velvet',
  'Brass',
  'Copper',
  'Ivory',
  'Gilded',
  'Walnut',
  'Amber',
  'Crimson',
  'Saffron',
  'Pewter',
  'Cedar',
  'Claret',
  'Cobalt',
  'Oakwood',
  'Marble',
  'Thistle',
  'Linen',
  'Mahogany',
  'Sable',
  'Bramblestone',
];

const PARLOR_NOUNS = [
  'Knave',
  'Lantern',
  'Pip',
  'Rook',
  'Bower',
  'Baize',
  'Dealer',
  'Spade',
  'Folio',
  'Inkwell',
  'Scribe',
  'Cup',
  'Ledger',
  'Cut',
  'Shuffle',
  'Almanac',
  'Broadside',
  'Tally',
  'Quill',
  'Finch',
];

export function generateParlorHandle(): string {
  const adj = PARLOR_ADJECTIVES[Math.floor(Math.random() * PARLOR_ADJECTIVES.length)] ?? 'Velvet';
  const noun = PARLOR_NOUNS[Math.floor(Math.random() * PARLOR_NOUNS.length)] ?? 'Knave';
  return `${adj} ${noun}`.slice(0, 32);
}

const identityListeners = new Set<(identity: ParlorUserIdentity) => void>();

function emitParlorIdentity(identity: ParlorUserIdentity): void {
  identityListeners.forEach((listener) => {
    try {
      listener(identity);
    } catch {
      // Ignore individual listener errors
    }
  });
}

export function loadSavedHandle(): string {
  try {
    const raw = window.localStorage.getItem(LOCAL_HANDLE_KEY);
    if (raw && raw.trim().length > 0 && raw.trim() !== 'Parlor Guest') {
      return raw.trim().slice(0, 32);
    }
  } catch {
    // Ignore storage issues
  }
  const generated = generateParlorHandle();
  try {
    window.localStorage.setItem(LOCAL_HANDLE_KEY, generated);
  } catch {
    // Ignore storage issues
  }
  return generated;
}

export function savePreferredHandle(handle: string): string {
  const cleaned = sanitizeDisplayName(handle);
  try {
    window.localStorage.setItem(LOCAL_HANDLE_KEY, cleaned);
  } catch {
    // Ignore storage issues
  }
  return cleaned;
}

export function sanitizeDisplayName(raw: string): string {
  const trimmed = raw.replace(/\s+/g, ' ').trim().slice(0, 32);
  return trimmed.length > 0 ? trimmed : loadSavedHandle();
}

export function inferAccountKind(user: User): AccountKind {
  if (user.isAnonymous) return 'guest';
  const hasGoogle = user.providerData.some((p) => p.providerId === 'google.com');
  if (hasGoogle) return 'google';
  return 'riffleroller';
}

function userToIdentity(user: User, overrideName?: string): ParlorUserIdentity {
  const fallbackName = loadSavedHandle();
  return {
    uid: user.uid,
    displayName: sanitizeDisplayName(overrideName ?? user.displayName ?? fallbackName),
    accountKind: inferAccountKind(user),
    isAnonymous: user.isAnonymous,
    email: user.email ?? null,
  };
}

async function syncParlorProfileDoc(identity: ParlorUserIdentity): Promise<void> {
  const profilePath = `users/${identity.uid}`;
  const ref = doc(db, 'users', identity.uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: identity.uid,
        displayName: identity.displayName,
        accountKind: identity.accountKind,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existing = snap.data() as { displayName?: string; accountKind?: string };
      if (
        existing.displayName !== identity.displayName ||
        existing.accountKind !== identity.accountKind
      ) {
        await updateDoc(ref, {
          displayName: identity.displayName,
          accountKind: identity.accountKind,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, profilePath);
  }
}

export function formatAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: string }).code ?? '')
      : '';
  switch (code) {
    case 'auth/operation-not-allowed':
    case 'auth/admin-restricted-operation':
      return 'That sign-in method is not enabled yet in Firebase Console → Authentication → Sign-in method.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in window closed before completing.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser—allow popups for this site and try again.';
    case 'auth/unauthorized-domain':
      return 'Add this site hostname under Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/email-already-in-use':
      return 'A Riffleroller account with that email already exists—switch to Sign In.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email or password did not match an existing Riffleroller account.';
    case 'auth/weak-password':
      return 'Use at least 6 characters for your Riffleroller account password.';
    case 'auth/invalid-email':
      return 'Enter a valid email address.';
    case 'permission-denied':
      return 'Your account does not have permission to perform that parlor action.';
    case 'unavailable':
      return 'The parlor service is temporarily unavailable. Check your connection and try again.';
    default: {
      if (error instanceof Error) {
        const msg = error.message.trim();
        // Never surface structured Firestore diagnostic payloads (which include auth metadata/email) in the UI.
        if (msg.startsWith('{') && msg.includes('"authInfo"')) {
          return 'Unable to sync your parlor profile right now. Please try again.';
        }
        return msg || 'Unable to complete sign-in.';
      }
      return 'Unable to complete sign-in.';
    }
  }
}

export function subscribeParlorAuth(
  onUpdate: (identity: ParlorUserIdentity | null, ready: boolean) => void
): () => void {
  let disposed = false;
  let callSeq = 0;

  const unsubscribe = onAuthStateChanged(auth, async (user) => {
    const seq = ++callSeq;
    if (!user) {
      if (!disposed) {
        onUpdate(null, true);
      }
      return;
    }
    let resolvedName = user.displayName ?? undefined;
    try {
      const snap = await getDoc(doc(db, 'users', user.uid));
      if (snap.exists()) {
        const data = snap.data() as { displayName?: string };
        if (data.displayName) {
          resolvedName = data.displayName;
        }
      }
    } catch {
      // Fallback to Firebase Auth displayName or saved local handle
    }
    if (disposed || seq !== callSeq || auth.currentUser?.uid !== user.uid) {
      return;
    }
    const identity = userToIdentity(user, resolvedName);
    onUpdate(identity, true);
  });

  const localIdentityListener = (identity: ParlorUserIdentity) => {
    if (!disposed) {
      onUpdate(identity, true);
    }
  };
  identityListeners.add(localIdentityListener);

  return () => {
    disposed = true;
    callSeq += 1;
    identityListeners.delete(localIdentityListener);
    unsubscribe();
  };
}

export async function ensureGuestSession(preferredHandle?: string): Promise<ParlorUserIdentity> {
  const handle = savePreferredHandle(preferredHandle ?? loadSavedHandle());
  const current = auth.currentUser;
  if (current) {
    if (current.displayName !== handle) {
      await updateProfile(current, { displayName: handle }).catch(() => {});
    }
    const identity = userToIdentity(current, handle);
    await syncParlorProfileDoc(identity);
    emitParlorIdentity(identity);
    return identity;
  }

  const cred = await signInAnonymously(auth);
  await updateProfile(cred.user, { displayName: handle }).catch(() => {});
  const identity = userToIdentity(cred.user, handle);
  await syncParlorProfileDoc(identity);
  emitParlorIdentity(identity);
  return identity;
}

export async function signInWithGoogleParlor(): Promise<ParlorUserIdentity> {
  const current = auth.currentUser;
  let user: User;
  if (current && current.isAnonymous) {
    try {
      const linked = await linkWithPopup(current, googleProvider);
      user = linked.user;
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code ?? '')
          : '';
      if (code === 'auth/credential-already-in-use' || code === 'auth/email-already-in-use') {
        const signed = await signInWithPopup(auth, googleProvider);
        user = signed.user;
      } else {
        throw err;
      }
    }
  } else {
    const signed = await signInWithPopup(auth, googleProvider);
    user = signed.user;
  }

  const identity = userToIdentity(user, user.displayName ?? loadSavedHandle());
  savePreferredHandle(identity.displayName);
  await syncParlorProfileDoc(identity);
  emitParlorIdentity(identity);
  return identity;
}

export async function registerRifflerollerAccount(
  email: string,
  password: string,
  handle: string
): Promise<ParlorUserIdentity> {
  const cleanHandle = savePreferredHandle(handle);
  const current = auth.currentUser;
  let user: User;

  if (current && current.isAnonymous) {
    const cred = EmailAuthProvider.credential(email.trim(), password);
    const linked = await linkWithCredential(current, cred);
    user = linked.user;
  } else {
    const created = await createUserWithEmailAndPassword(auth, email.trim(), password);
    user = created.user;
  }

  await updateProfile(user, { displayName: cleanHandle }).catch(() => {});
  const identity = {
    uid: user.uid,
    displayName: cleanHandle,
    accountKind: 'riffleroller' as const,
    isAnonymous: false,
    email: user.email ?? email.trim(),
  };
  await syncParlorProfileDoc(identity);
  emitParlorIdentity(identity);
  return identity;
}

export async function signInRifflerollerAccount(
  email: string,
  password: string
): Promise<ParlorUserIdentity> {
  const signed = await signInWithEmailAndPassword(auth, email.trim(), password);
  const identity = userToIdentity(signed.user);
  savePreferredHandle(identity.displayName);
  await syncParlorProfileDoc(identity);
  emitParlorIdentity(identity);
  return identity;
}

export async function updateParlorHandle(nextHandle: string): Promise<ParlorUserIdentity | null> {
  const cleaned = savePreferredHandle(nextHandle);
  const user = auth.currentUser;
  if (!user) return null;
  await updateProfile(user, { displayName: cleaned }).catch(() => {});
  const identity = userToIdentity(user, cleaned);
  await syncParlorProfileDoc(identity);
  emitParlorIdentity(identity);
  return identity;
}

export async function signOutParlor(): Promise<void> {
  await signOut(auth);
  clearUserParlorLocalData();
}
