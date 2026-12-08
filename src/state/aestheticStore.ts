import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { DEFAULT_SCOPE, scopes, type ProjectScope } from '@/utils/aestheticBrief';
import type { Boards } from '@/utils/moodboard';

/**
 * What a customer has chosen on one aesthetic page. It is kept on the device so a guest does not lose it, and
 * the saved materials (the moodboard) are also kept on the account once signed in: see moodboardSync.
 */
export interface AestheticDraft {
  rooms: string[];
  intensity: string;
  /** Saved materials as `group:item`. */
  materials: string[];
  /** What the customer is planning: the whole home, some rooms, or one piece of work. */
  scope: ProjectScope;
  /** A different aesthetic for a room, by aesthetic id. Rooms not listed follow this page's aesthetic. */
  roomStyles: Record<string, string>;
}

const STORAGE_KEY = 'velora.aesthetics.v1';

const initial = (): AestheticDraft => ({ rooms: [], intensity: 'balanced', materials: [], scope: DEFAULT_SCOPE, roomStyles: {} });
const fallback = initial();

let drafts: Readonly<Record<string, AestheticDraft>> = {};
let hydrated: Promise<void> | null = null;
const listeners = new Set<() => void>();
const changeListeners = new Set<() => void>();

function persist() {
  AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(drafts)).catch(() => {});
}

/** A change the customer made (as opposed to one loaded from the device or the account). */
function edit(next: Record<string, AestheticDraft>) {
  drafts = next;
  persist();
  listeners.forEach((l) => l());
  changeListeners.forEach((l) => l());
}

const current = (id: string) => drafts[id] ?? initial();
const toggled = (items: string[], item: string) => (items.includes(item) ? items.filter((i) => i !== item) : [...items, item]);
const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []);

const stringMap = (value: unknown): Record<string, string> =>
  value && typeof value === 'object' && !Array.isArray(value) ? Object.fromEntries(Object.entries(value).filter((e): e is [string, string] => typeof e[1] === 'string')) : {};

export const aestheticStore = {
  get: (id: string): AestheticDraft => drafts[id] ?? fallback,
  toggleRoom(id: string, room: string) {
    edit({ ...drafts, [id]: { ...current(id), rooms: toggled(current(id).rooms, room) } });
  },
  setIntensity(id: string, intensity: string) {
    edit({ ...drafts, [id]: { ...current(id), intensity } });
  },
  setScope(id: string, scope: ProjectScope) {
    edit({ ...drafts, [id]: { ...current(id), scope } });
  },
  /** Sets the aesthetic a room follows. Choosing the page's own aesthetic clears the override. */
  setRoomStyle(id: string, room: string, styleId: string) {
    const roomStyles = { ...current(id).roomStyles };
    if (styleId === id) delete roomStyles[room];
    else roomStyles[room] = styleId;
    edit({ ...drafts, [id]: { ...current(id), roomStyles } });
  },
  toggleMaterial(id: string, material: string) {
    edit({ ...drafts, [id]: { ...current(id), materials: toggled(current(id).materials, material) } });
  },

  /** The saved materials of every aesthetic, as moodboards named by aesthetic. */
  boards(): Boards {
    const boards: Boards = {};
    for (const [id, draft] of Object.entries(drafts)) if (draft.materials.length) boards[id] = draft.materials;
    return boards;
  },

  /** Takes the moodboards from the account. Does not count as a customer edit, so it is not sent back. */
  adoptBoards(boards: Boards) {
    const next: Record<string, AestheticDraft> = {};
    for (const [id, draft] of Object.entries(drafts)) next[id] = { ...draft, materials: boards[id] ?? [] };
    for (const [id, materials] of Object.entries(boards)) if (!next[id]) next[id] = { ...initial(), materials };
    drafts = next;
    persist();
    listeners.forEach((l) => l());
  },

  /** Loads what was saved on the device. Choices made while it loaded win. */
  hydrate(): Promise<void> {
    hydrated ??= AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        const saved: unknown = raw ? JSON.parse(raw) : {};
        if (!saved || typeof saved !== 'object') return;
        const loaded: Record<string, AestheticDraft> = {};
        for (const [id, value] of Object.entries(saved as Record<string, Partial<AestheticDraft>>)) {
          loaded[id] = { rooms: strings(value?.rooms), intensity: typeof value?.intensity === 'string' ? value.intensity : 'balanced', materials: strings(value?.materials), scope: scopes.some((x) => x.id === value?.scope) ? (value?.scope as ProjectScope) : DEFAULT_SCOPE, roomStyles: stringMap(value?.roomStyles) };
        }
        drafts = { ...loaded, ...drafts };
        listeners.forEach((l) => l());
      })
      .catch(() => {});
    return hydrated;
  },

  /** Forgets everything on this device, for when the customer signs out. */
  clear() {
    drafts = {};
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
    listeners.forEach((l) => l());
  },

  /** Fires when the customer changes something. */
  onEdit(listener: () => void) {
    changeListeners.add(listener);
    return () => {
      changeListeners.delete(listener);
    };
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  /** Test seam: forget the in-memory state, as a fresh launch would. */
  reset() {
    drafts = {};
    hydrated = null;
  },
};

export function useAestheticDraft(id: string): AestheticDraft {
  return useSyncExternalStore(aestheticStore.subscribe, () => aestheticStore.get(id), () => aestheticStore.get(id));
}
