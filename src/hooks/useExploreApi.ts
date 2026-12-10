import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { ApiError } from '@/services/apiClient';
import { EXPLORE_PAGE_SIZE, exploreService, type ExploreQuery } from '@/services/exploreService';

export const exploreKeys = {
  all: ['explore'] as const,
  list: (q: Omit<ExploreQuery, 'page'>) => ['explore', 'list', q] as const,
  detail: (id: number) => ['explore', 'detail', id] as const,
  styles: ['explore', 'styles'] as const,
};

/** A short stale time: the server already caches for about two minutes, so there is nothing to gain from asking more often. */
const STALE_MS = 60_000;

export function useExploreDesigns(query: Omit<ExploreQuery, 'page'>, enabled = true) {
  return useInfiniteQuery({
    enabled,
    queryKey: exploreKeys.list(query),
    initialPageParam: 0,
    queryFn: ({ pageParam, signal }) => exploreService.list({ ...query, page: pageParam, size: EXPLORE_PAGE_SIZE }, signal),
    getNextPageParam: (last) => (last.last ? undefined : last.page + 1),
    staleTime: STALE_MS,
  });
}

/** A 404 means the design is hidden or gone: not worth retrying, and callers treat it as "not available". */
export function useExploreDesign(id: number | null) {
  return useQuery({
    queryKey: exploreKeys.detail(id ?? 0),
    queryFn: ({ signal }) => exploreService.get(id ?? 0, signal),
    enabled: id !== null && Number.isInteger(id) && id > 0,
    staleTime: STALE_MS,
    retry: (count, error) => !(error instanceof ApiError && error.status === 404) && count < 2,
  });
}

/** The newest few designs, for the Home strip. One small request, not a page of twenty. */
export function useFreshDesigns(count = 4) {
  return useQuery({
    queryKey: ['explore', 'fresh', count] as const,
    queryFn: ({ signal }) => exploreService.list({ sortBy: 'newest', size: count }, signal).then((p) => p.content),
    staleTime: STALE_MS,
  });
}

/** Home shows its Fresh Inspiration section while loading or when designs exist; it hides when none are published or none could be fetched. */
export function useShowFreshInspiration(): boolean {
  const { isPending, data } = useFreshDesigns();
  return isPending || !!data?.length;
}

export function useExploreStyles() {
  return useQuery({ queryKey: exploreKeys.styles, queryFn: ({ signal }) => exploreService.styles(signal), staleTime: STALE_MS });
}

export const isGone = (error: unknown): boolean => error instanceof ApiError && error.status === 404;
