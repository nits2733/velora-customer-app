import { useSyncExternalStore } from 'react';
import type { SolutionSelection } from '@/utils/solutionBrief';

/** What a customer has chosen on one solution page. It lives for the app session, like the request draft. */
const initial = (): SolutionSelection => ({ rooms: [], problems: [], ideas: [], details: '', note: '', designs: [] });
const fallback = initial();

let selections: Readonly<Record<string, SolutionSelection>> = {};
const listeners = new Set<() => void>();

function emit(next: Record<string, SolutionSelection>) {
  selections = next;
  listeners.forEach((l) => l());
}

const current = (id: string) => selections[id] ?? initial();
const toggled = (items: string[], item: string) => (items.includes(item) ? items.filter((i) => i !== item) : [...items, item]);

export const solutionStore = {
  get: (id: string): SolutionSelection => selections[id] ?? fallback,
  toggleRoom(id: string, room: string) {
    emit({ ...selections, [id]: { ...current(id), rooms: toggled(current(id).rooms, room) } });
  },
  toggleProblem(id: string, problem: string) {
    emit({ ...selections, [id]: { ...current(id), problems: toggled(current(id).problems, problem) } });
  },
  toggleIdea(id: string, idea: string) {
    emit({ ...selections, [id]: { ...current(id), ideas: toggled(current(id).ideas, idea) } });
  },
  setDetails(id: string, details: string) {
    emit({ ...selections, [id]: { ...current(id), details } });
  },
  setNote(id: string, note: string) {
    emit({ ...selections, [id]: { ...current(id), note } });
  },
  toggleDesign(id: string, design: string) {
    emit({ ...selections, [id]: { ...current(id), designs: toggled(current(id).designs, design) } });
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  /** Test seam: forget everything, as a fresh launch would. */
  reset() {
    selections = {};
  },
};

export function useSolutionSelection(id: string): SolutionSelection {
  return useSyncExternalStore(solutionStore.subscribe, () => solutionStore.get(id), () => solutionStore.get(id));
}
