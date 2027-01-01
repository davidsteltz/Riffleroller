/// <reference types="vite/client" />
import { getApp, getApps, initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth } from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Pass firestoreDatabaseId explicitly so Enterprise/named databases resolve accurately.
// Use experimentalForceLongPolling so Firestore connects immediately through proxies, VPNs,
// and preview iframes without hitting the 10-second WebChannel stream timeout.
function createOrGetFirestore() {
  try {
    return initializeFirestore(
      app,
      { experimentalForceLongPolling: true },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createOrGetFirestore();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

/**
 * Restricts the diagnostic Firestore boot ping to dev mode or an explicit
 * diagnostics query flag (?firebaseDiag=1 / ?diagnostics=firebase) so normal
 * signed-out production visitors make zero wasted Firestore server requests on launch.
 */
export function shouldRunFirestoreBootPing(env: {
  dev?: boolean;
  search?: string;
}): boolean {
  if (env.dev) return true;
  if (env.search) {
    try {
      const params = new URLSearchParams(env.search);
      return (
        params.get('firebaseDiag') === '1' ||
        params.get('diagnostics') === 'firebase'
      );
    } catch {
      return false;
    }
  }
  return false;
}

// Verify Firestore connectivity on dev boot or explicit diagnostics without blocking offline solo play.
export async function testConnection(): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return;
  }

  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (
  typeof window !== 'undefined' &&
  shouldRunFirestoreBootPing({
    dev: import.meta.env.DEV,
    search: window.location.search,
  })
) {
  void testConnection();
}
