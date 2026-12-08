import { router } from 'expo-router';
import type { HomeTarget } from '@/content/home';
import { routeIdFor } from '@/content/serviceDetails';
import type { Category } from '@/types/api';

/** Opens the page a Home card points at. Falls back to Explore while categories are still loading, so a tap never does nothing. */
export function openHomeTarget(target: HomeTarget, categories: Category[] = []) {
  if (target.kind === 'service') {
    const id = routeIdFor(target.key, categories);
    if (id) return router.push({ pathname: '/service/[id]', params: { id } });
  } else {
    const room = categories.find((c) => c.serviceGroup === 'HOME_PROJECT' && c.name === target.name);
    if (room) return router.push({ pathname: '/room/[id]', params: { id: String(room.id) } });
  }
  return router.push('/explore');
}
