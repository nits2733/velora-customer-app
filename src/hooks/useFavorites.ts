import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

/**
 * Saved items, shared by every heart on every screen and kept on the device so they survive closing the app.
 * Each save remembers when it was made, so the Saved screen can list the newest first.
 *
 * BACKEND GAP: no favorites endpoint exists, so saves are per device, not per account. When one ships, send each toggle
 * to it (optimistically) and merge what it returns into `at` on sign-in. Keys are the ids the screens already use:
 * a design or idea id, `aesthetic-<id>`, `solution-<id>` or `service-<id>`.
 */
const STORAGE_KEY = 'grihvasu.saved.v1';

interface Snapshot {
  saved: ReadonlySet<string>;
  /** Newest save first. */
  keys: readonly string[];
}

let at = new Map<string, number>();
let snap: Snapshot = { saved: new Set(), keys: [] };
/** Keys the customer changed before the stored list finished loading: their choice wins over what was stored. */
const touched = new Set<string>();
const listeners = new Set<() => void>();

function build() {
  const keys = [...at.entries()].sort((a, b) => b[1] - a[1]).map(([key]) => key);
  snap = { saved: new Set(keys), keys };
}

function emit(persist: boolean) {
  build();
  if (persist) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(at))).catch(() => {});
  listeners.forEach((l) => l());
}

let loading: Promise<void> | null = null;

/** Loads the saved list once. Anything saved or removed in the meantime is kept as the customer left it. */
function hydrate(): Promise<void> {
  loading ??= AsyncStorage.getItem(STORAGE_KEY)
    .then((raw) => {
      if (!raw) return;
      const stored = JSON.parse(raw) as Record<string, unknown>;
      let changed = false;
      for (const [key, time] of Object.entries(stored)) {
        if (typeof time !== 'number' || touched.has(key) || at.has(key)) continue;
        at.set(key, time);
        changed = true;
      }
      if (changed) emit(false);
    })
    .catch(() => {});
  return loading;
}
void hydrate();

export const favorites = {
  toggle(id: string) {
    touched.add(id);
    if (at.has(id)) at.delete(id);
    else at.set(id, Date.now());
    emit(true);
  },
  /** Takes an item off the list for good, e.g. a design that is no longer published. A no-op when it is not saved. */
  remove(id: string) {
    touched.add(id);
    if (!at.delete(id)) return;
    emit(true);
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
  snapshot: () => snap,
  /** Resolves once the stored list has been read. */
  ready: hydrate,
  /** Forgets what is in memory and reads the device again, as a fresh launch would. For tests. */
  reopen() {
    at = new Map();
    touched.clear();
    loading = null;
    build();
    listeners.forEach((l) => l());
    return hydrate();
  },
  /** Empties the list in memory and on the device. For tests. */
  clear() {
    at = new Map();
    touched.clear();
    emit(true);
  },
};

export function useFavorites() {
  const s = useSyncExternalStore(favorites.subscribe, favorites.snapshot, favorites.snapshot);
  return { isSaved: (id: string) => s.saved.has(id), toggle: favorites.toggle, keys: s.keys, count: s.keys.length };
}
