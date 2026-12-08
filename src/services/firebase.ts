import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase, Database } from 'firebase/database';
import { getFirestore, initializeFirestore, Firestore, setLogLevel } from 'firebase/firestore';
import { Platform } from 'react-native';

// Silence Firestore internal network/offline timeout warnings from triggering dev error overlays
try {
  setLogLevel('silent');
} catch (_) {}

type FirebaseAppInstance = ReturnType<typeof initializeApp>;

export const firebaseConfig = {
  apiKey: (process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '').trim(),
  authDomain: (process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '').trim(),
  databaseURL: (process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL || '').trim(),
  projectId: (process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '').trim(),
  storageBucket: (process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '').trim(),
  messagingSenderId: (process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '').trim(),
  appId: (process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '').trim(),
};

export const isFirebaseConfigured = Boolean(
  (firebaseConfig.projectId || firebaseConfig.databaseURL) && firebaseConfig.apiKey
);

export const FIREBASE_REST_BASE_URL = (firebaseConfig.databaseURL || '').replace(/\/+$/, '');

let appInstance: FirebaseAppInstance | null = null;
let dbInstance: Database | null = null;
let firestoreInstance: Firestore | null = null;

export function getFirebaseApp(): FirebaseAppInstance | null {
  if (!isFirebaseConfigured) return null;
  if (!appInstance) {
    try {
      appInstance = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    } catch (err) {
      console.warn('[Firebase] App initialization error:', err);
      return null;
    }
  }
  return appInstance;
}

export function getFirebaseDb(): Database | null {
  if (!isFirebaseConfigured) return null;
  if (!dbInstance) {
    try {
      const app = getFirebaseApp();
      if (!app) return null;
      dbInstance = getDatabase(app);
    } catch (err) {
      console.warn('[Firebase] Realtime DB initialization error:', err);
      return null;
    }
  }
  return dbInstance;
}

export function getFirestoreDb(): Firestore | null {
  if (!isFirebaseConfigured) return null;
  if (!firestoreInstance) {
    try {
      const app = getFirebaseApp();
      if (!app) return null;
      try {
        firestoreInstance = initializeFirestore(app, {
          ignoreUndefinedProperties: true,
          ...(Platform.OS !== 'web' ? { experimentalForceLongPolling: true } : {}),
        });
      } catch {
        firestoreInstance = getFirestore(app);
      }
    } catch (err) {
      console.warn('[Firebase] Firestore initialization error:', err);
      return null;
    }
  }
  return firestoreInstance;
}

