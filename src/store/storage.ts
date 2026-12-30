import AsyncStorage from '@react-native-async-storage/async-storage';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';
import { Platform } from 'react-native';

// During web static rendering (Node, no `window`) storage is unavailable — use a no-op.
const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

// Pending debounced writes for heavy stores so localStorage never blocks UI navigation or login
const pendingWrites = new Map<string, ReturnType<typeof setTimeout>>();
const pendingValues = new Map<string, string>();

// Flush all pending localStorage writes synchronously on page refresh / tab close so zero edits are ever lost!
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  const flushPendingLocalStorageWrites = () => {
    try {
      if (!window.localStorage) return;
      pendingWrites.forEach((timer, key) => {
        clearTimeout(timer);
        const val = pendingValues.get(key);
        if (val !== undefined) {
          try {
            window.localStorage.setItem(key, val);
          } catch {}
        }
      });
      pendingWrites.clear();
      pendingValues.clear();
    } catch {}
  };
  window.addEventListener('pagehide', flushPendingLocalStorageWrites);
  window.addEventListener('beforeunload', flushPendingLocalStorageWrites);
}

const KANAF_STORAGE_PREFIX = 'kanaf_v2:';
const toKanafKey = (name: string) => (name.startsWith(KANAF_STORAGE_PREFIX) ? name : `${KANAF_STORAGE_PREFIX}${name}`);

/** Direct high-performance web storage adapter (non-blocking for large stores, instant for auth) */
const webLocalStorage: StateStorage = {
  getItem: (name: string) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage.getItem(toKanafKey(name));
      }
      return null;
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const key = toKanafKey(name);
        // Auth session is tiny (<250B) and must persist synchronously before route transitions
        if (name === 'auth-storage' || name === 'kanaf-auth-storage') {
          window.localStorage.setItem(key, value);
          return;
        }
        // Coalesce & defer heavy store writes off the synchronous UI click/login frame
        const existing = pendingWrites.get(key);
        if (existing) clearTimeout(existing);
        pendingValues.set(key, value);
        pendingWrites.set(
          key,
          setTimeout(() => {
            pendingWrites.delete(key);
            pendingValues.delete(key);
            try {
              window.localStorage.setItem(key, value);
            } catch {}
          }, 60)
        );
      }
    } catch {}
  },
  removeItem: (name: string) => {
    try {
      const key = toKanafKey(name);
      const existing = pendingWrites.get(key);
      if (existing) {
        clearTimeout(existing);
        pendingWrites.delete(key);
      }
      pendingValues.delete(key);
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch {}
  },
};

/**
 * Per-tab isolated web auth storage:
 * - Each browser tab stores its own login exclusively in `window.sessionStorage`.
 * - Refreshing a tab keeps that tab logged in, while opening Tab 2 starts cleanly at Login.
 */
const webPerTabAuthStorage: StateStorage = {
  getItem: (name: string) => {
    try {
      if (typeof window === 'undefined') return null;
      const key = toKanafKey(name);
      if (window.sessionStorage) {
        return window.sessionStorage.getItem(key);
      }
      if (window.localStorage) {
        return window.localStorage.getItem(key);
      }
      return null;
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string) => {
    try {
      if (typeof window === 'undefined') return;
      const key = toKanafKey(name);
      if (window.sessionStorage) {
        window.sessionStorage.setItem(key, value);
        return;
      }
      if (window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch {}
  },
  removeItem: (name: string) => {
    try {
      if (typeof window === 'undefined') return;
      const key = toKanafKey(name);
      if (window.sessionStorage) {
        window.sessionStorage.removeItem(key);
        return;
      }
      if (window.localStorage) {
        window.localStorage.removeItem(key);
      }
    } catch {}
  },
};

/** Debounced native AsyncStorage wrapper so heavy restaurant/ops/kitchen sync updates never block Android tablet UI threads */
const nativePendingWrites = new Map<string, ReturnType<typeof setTimeout>>();
const nativeDebouncedStorage: StateStorage = {
  getItem: (name: string) => AsyncStorage.getItem(toKanafKey(name)),
  setItem: (name: string, value: string) => {
    const key = toKanafKey(name);
    if (name === 'auth-storage' || name === 'kanaf-auth-storage') {
      return AsyncStorage.setItem(key, value);
    }
    const existing = nativePendingWrites.get(key);
    if (existing) clearTimeout(existing);
    nativePendingWrites.set(
      key,
      setTimeout(() => {
        nativePendingWrites.delete(key);
        AsyncStorage.setItem(key, value).catch(() => {});
      }, 800)
    );
  },
  removeItem: (name: string) => {
    const key = toKanafKey(name);
    const existing = nativePendingWrites.get(key);
    if (existing) {
      clearTimeout(existing);
      nativePendingWrites.delete(key);
    }
    return AsyncStorage.removeItem(key);
  },
};

/** SSR-safe ultra-fast persistent storage shared by all Zustand data stores. */
export const appStorage = createJSONStorage(() => {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.localStorage) {
      return webLocalStorage;
    }
    return noopStorage;
  }
  return nativeDebouncedStorage;
});

/** Per-tab isolated storage for `useAuthStore` so multi-tab / multi-account logins never overwrite each other. */
export const authStorage = createJSONStorage(() => {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && (window.sessionStorage || window.localStorage)) {
      return webPerTabAuthStorage;
    }
    return noopStorage;
  }
  return AsyncStorage;
});


