import { FirebaseApp, initializeApp, getApp } from '@firebase/app';
import { Auth, getAuth } from '@firebase/auth';
import { Firestore, getFirestore } from '@firebase/firestore';
import { getFirebaseConfig, isFirebaseConfigured } from './config';

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let firestore: Firestore | null = null;
let initialized = false;

export function initializeFirebase(): boolean {
  if (initialized) return true;
  if (!isFirebaseConfigured()) return false;

  try {
    app = initializeApp(getFirebaseConfig());
    auth = getAuth(app);
    firestore = getFirestore(app);
    initialized = true;
    return true;
  } catch {
    try {
      app = getApp();
      auth = getAuth(app);
      firestore = getFirestore(app);
      initialized = true;
      return true;
    } catch {
      return false;
    }
  }
}

export function getFirebaseApp(): FirebaseApp {
  if (!app) throw new Error('Firebase not initialized');
  return app;
}

export function getFirebaseAuth(): Auth {
  if (!auth) throw new Error('Firebase Auth not initialized');
  return auth;
}

export function getFirebaseFirestore(): Firestore {
  if (!firestore) throw new Error('Firebase Firestore not initialized');
  return firestore;
}

export function isFirebaseReady(): boolean {
  return initialized && app !== null && auth !== null && firestore !== null;
}
