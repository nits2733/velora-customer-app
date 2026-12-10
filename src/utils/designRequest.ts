import { FULL_HOME_KEY, routeIdFor } from '@/content/serviceDetails';
import type { Category } from '@/types/api';

export interface RequestTarget {
  /** The draft brief the design is attached to: `full-home` or the lower-cased service name. */
  briefKey: string;
  /** Params for `/request/new`. */
  params: { service: string; room?: string };
}

/**
 * Where "Use this design" sends a design from the live library. A room (home project) belongs to the full-home
 * request, with that room preselected; a service category belongs to that service's own request. A category the app
 * cannot find in the live catalogue falls back to the full-home request, which accepts any design.
 */
export function requestTargetFor(categoryId: number | null, categories: readonly Category[]): RequestTarget {
  const category = categoryId === null ? undefined : categories.find((c) => c.id === categoryId);
  if (category?.serviceGroup === 'INDIVIDUAL_SERVICE') {
    const key = category.name.toLowerCase();
    const route = routeIdFor(key, [...categories]);
    if (route) return { briefKey: key, params: { service: route } };
  }
  if (category?.serviceGroup === 'HOME_PROJECT') return { briefKey: FULL_HOME_KEY, params: { service: FULL_HOME_KEY, room: String(category.id) } };
  return { briefKey: FULL_HOME_KEY, params: { service: FULL_HOME_KEY } };
}

export const ADAPT_MODES = [
  { id: 'recreate', label: 'Recreate overall look' },
  { id: 'smaller', label: 'Adapt to a smaller space' },
  { id: 'materials', label: 'Alternative materials' },
  { id: 'selected', label: 'Selected elements only' },
] as const;
export type AdaptMode = (typeof ADAPT_MODES)[number]['id'];

/** The admin writes materials as one text ("Stone-look tiles, Timber pergola"); this lists them, once each. */
export function splitMaterials(text: string | null | undefined): string[] {
  const seen = new Set<string>();
  return (text ?? '')
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter((s) => s && !seen.has(s.toLowerCase()) && seen.add(s.toLowerCase()));
}

const noteMarker = (title: string) => `Design "${title}": `;

/**
 * Adds the customer's adaptation wishes to the request's additional instructions, as one line for this design. A line
 * written earlier for the same design is replaced, never duplicated, and the customer's own text is left alone.
 */
export function withDesignNote(extra: string, title: string, mode: AdaptMode, elements: readonly string[], notes: string): string {
  const marker = noteMarker(title);
  const rest = extra.split('\n').filter((l) => !l.startsWith(marker));
  const label = ADAPT_MODES.find((m) => m.id === mode)?.label ?? '';
  const parts = [label, elements.length ? `include ${elements.join(', ')}` : '', notes.trim() ? `"${notes.trim()}"` : ''].filter(Boolean);
  return [...rest, marker + parts.join('; ')].filter((l) => l.trim()).join('\n');
}

/** Removes this design's line again, for "Remove from my request". */
export function withoutDesignNote(extra: string, title: string): string {
  return extra.split('\n').filter((l) => !l.startsWith(noteMarker(title))).join('\n');
}
