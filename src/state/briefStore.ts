import { useSyncExternalStore } from 'react';
import type { Answers } from '@/content/serviceDetails/types';
import type { PreferredTimeline } from '@/services/requests';
import type { SlotId } from '@/utils/bookingForm';

/** One customer's draft project brief for one service. It lives for the app session so nothing is retyped. */
export interface Brief {
  answers: Answers;
  /** Ids of gallery designs attached as inspiration. */
  designs: string[];
  propertyType: string | null;
  area: string;
  /** Null until the customer edits it, so the detected city can prefill. */
  location: string | null;
  condition: string | null;
  budgetId: string | null;
  timeline: PreferredTimeline | null;
  dayOffset: number | null;
  slot: SlotId | null;
  /** Per room: the work needed there and anything specific. Keyed by the room option id. */
  roomWork: Record<string, { work: string[]; note: string }>;
  /** Per item (wardrobe, TV unit...): the full configuration. Keyed by the item option id. */
  itemWork: Record<string, ItemEntry>;
  /** Local image URIs, uploaded when the request is sent. */
  floorPlans: string[];
  photos: string[];
  extra: string;
}

export type LengthUnit = 'ft' | 'in' | 'cm';

/** What the customer chose for one item, for example the wardrobe. */
export interface ItemEntry {
  type: string | null;
  extras: string[];
  material: string | null;
  finish: string | null;
  room: string | null;
  width: string;
  height: string;
  depth: string;
  unit: LengthUnit;
  quantity: string;
  /** Answers to the item's extra pick-one questions, by question id. */
  choices: Record<string, string>;
  /** The customer does not know the size yet. */
  sizeUnsure: boolean;
  note: string;
}

export const emptyItem = (): ItemEntry => ({
  type: null,
  extras: [],
  material: null,
  finish: null,
  room: null,
  width: '',
  height: '',
  depth: '',
  unit: 'ft',
  quantity: '1',
  choices: {},
  sizeUnsure: false,
  note: '',
});

export const emptyBrief = (): Brief => ({
  answers: {},
  designs: [],
  propertyType: null,
  area: '',
  location: null,
  condition: null,
  budgetId: null,
  timeline: null,
  dayOffset: null,
  slot: null,
  roomWork: {},
  itemWork: {},
  floorPlans: [],
  photos: [],
  extra: '',
});

let briefs: Readonly<Record<string, Brief>> = {};
const listeners = new Set<() => void>();
const fallback = emptyBrief();

function emit(next: Record<string, Brief>) {
  briefs = next;
  listeners.forEach((l) => l());
}

export const briefStore = {
  get(key: string): Brief {
    return briefs[key] ?? fallback;
  },
  patch(key: string, patch: Partial<Brief>) {
    emit({ ...briefs, [key]: { ...(briefs[key] ?? emptyBrief()), ...patch } });
  },
  answer(key: string, questionId: string, value: string | string[] | undefined) {
    const current = briefs[key] ?? emptyBrief();
    const answers = { ...current.answers };
    if (value === undefined || (Array.isArray(value) && value.length === 0) || value === '') delete answers[questionId];
    else answers[questionId] = value;
    emit({ ...briefs, [key]: { ...current, answers } });
  },
  setRoomWork(key: string, roomId: string, value: { work?: string[]; note?: string }) {
    const current = briefs[key] ?? emptyBrief();
    const existing = current.roomWork[roomId] ?? { work: [], note: '' };
    emit({ ...briefs, [key]: { ...current, roomWork: { ...current.roomWork, [roomId]: { ...existing, ...value } } } });
  },
  setItemWork(key: string, itemId: string, value: Partial<ItemEntry>) {
    const current = briefs[key] ?? emptyBrief();
    const existing = current.itemWork[itemId] ?? emptyItem();
    emit({ ...briefs, [key]: { ...current, itemWork: { ...current.itemWork, [itemId]: { ...existing, ...value } } } });
  },
  /** Gives every listed room the same work list, keeping each room's own note. */
  applyWorkToRooms(key: string, roomIds: string[], work: string[]) {
    const current = briefs[key] ?? emptyBrief();
    const roomWork = { ...current.roomWork };
    for (const id of roomIds) roomWork[id] = { note: roomWork[id]?.note ?? '', work };
    emit({ ...briefs, [key]: { ...current, roomWork } });
  },
  toggleDesign(key: string, id: string) {
    const current = briefs[key] ?? emptyBrief();
    const designs = current.designs.includes(id) ? current.designs.filter((d) => d !== id) : [...current.designs, id];
    emit({ ...briefs, [key]: { ...current, designs } });
  },
  clear(key: string) {
    const { [key]: _removed, ...rest } = briefs;
    emit(rest);
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export function useBrief(key: string): Brief {
  return useSyncExternalStore(
    briefStore.subscribe,
    () => briefStore.get(key),
    () => briefStore.get(key),
  );
}

/** True once the customer has made any choice, so the page can say "Continue your request". */
export function hasProgress(brief: Brief): boolean {
  return (
    Object.keys(brief.answers).length > 0 ||
    Object.keys(brief.roomWork).length > 0 ||
    Object.keys(brief.itemWork).length > 0 ||
    brief.designs.length > 0 ||
    brief.photos.length > 0 ||
    brief.floorPlans.length > 0
  );
}
