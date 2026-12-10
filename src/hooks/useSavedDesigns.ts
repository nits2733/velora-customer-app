import { useQueries } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import type { SavedEntry } from '@/content/saved';
import { favorites } from '@/hooks/useFavorites';
import { exploreKeys, isGone } from '@/hooks/useExploreApi';
import { ApiError } from '@/services/apiClient';
import { exploreService } from '@/services/exploreService';
import { parseApiKey } from '@/utils/exploreFeed';

const FALLBACK_TINT = '#DCE9DA';

/**
 * The saved designs that live in the admin's library, fetched by id (the key is `api-<id>`). A design that has
 * since been hidden answers 404: it is dropped from the saved list without a word, so the count never includes
 * something the customer cannot open. A design that fails to load for any other reason is simply not listed yet.
 */
export function useSavedDesigns(keys: readonly string[]): Map<string, SavedEntry> {
  const wanted = useMemo(() => keys.flatMap((key) => {
    const id = parseApiKey(key);
    return id === null ? [] : [{ key, id }];
  }), [keys]);

  const results = useQueries({
    // A combined, structurally shared result: it only changes when a design's data or gone-ness does.
    combine: (all) => all.map((r) => ({ data: r.data, gone: r.isError && isGone(r.error) })),
    queries: wanted.map(({ id }) => ({
      queryKey: exploreKeys.detail(id),
      queryFn: ({ signal }: { signal: AbortSignal }) => exploreService.get(id, signal),
      staleTime: 60_000,
      retry: (count: number, error: unknown) => !(error instanceof ApiError && error.status === 404) && count < 1,
    })),
  });

  const goneKey = wanted.filter((_, i) => results[i]?.gone).map((w) => w.key).join(',');
  useEffect(() => {
    if (goneKey) goneKey.split(',').forEach((key) => favorites.remove(key));
  }, [goneKey]);

  return useMemo(() => {
    const map = new Map<string, SavedEntry>();
    wanted.forEach(({ key, id }, i) => {
      const d = results[i]?.data;
      if (!d) return;
      map.set(key, {
        key,
        kind: 'design',
        group: d.categoryName || 'Designs',
        title: d.title,
        subtitle: d.styleTags.length ? d.styleTags.join(' · ') : d.categoryName,
        image: d.coverImageUrl ?? undefined,
        tint: FALLBACK_TINT,
        path: '/design/[id]',
        id: String(id),
      });
    });
    return map;
  }, [wanted, results]);
}
