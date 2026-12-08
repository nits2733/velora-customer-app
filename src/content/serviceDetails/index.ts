import type { Category } from '@/types/api';
import { genericConfig, serviceCatalog } from './catalog';
import type { ServiceConfig } from './types';

export const FULL_HOME_KEY = 'full-home';
export { serviceCatalog } from './catalog';
export type { Answers, Option, Question, ServiceConfig } from './types';

/** The page and request form for a route id: `full-home`, or a category id from the API. Null when it does not exist. */
export function resolveConfig(id: string | undefined, categories: Category[]): ServiceConfig | null {
  if (id === FULL_HOME_KEY) return serviceCatalog[FULL_HOME_KEY];
  const category = categories.find((c) => String(c.id) === id && c.serviceGroup === 'INDIVIDUAL_SERVICE');
  if (!category) return null;
  const key = category.name.toLowerCase();
  return serviceCatalog[key] ?? genericConfig(category.name, category.description, key);
}

/** Route id for a service key: `full-home`, or the matching category's id. Null when the catalogue has no such service. */
export function routeIdFor(key: string, categories: Category[]): string | null {
  if (key === FULL_HOME_KEY) return FULL_HOME_KEY;
  const category = categories.find((c) => c.serviceGroup === 'INDIVIDUAL_SERVICE' && c.name.toLowerCase() === key);
  return category ? String(category.id) : null;
}
