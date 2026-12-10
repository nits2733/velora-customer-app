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
