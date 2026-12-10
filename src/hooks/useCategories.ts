import { useFocusEffect } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { ApiError } from '@/services/apiClient';
import { categoryService } from '@/services/categoryService';
import type { Category } from '@/types/api';

export const categoryKeys = { all: ['categories'] as const };

/**
 * `/api/categories` has no HTTP cache header and the server clears its own cache on every admin write, so the only
 * lag is this one. A minute keeps screens from re-asking while a customer moves around, and the app refetches on
 * foreground (see lib/queryClient) so a rename, a reorder or a hidden category shows up without a reinstall.
 */
export const CATEGORIES_STALE_MS = 60_000;

/** The server hides inactive categories from customers; this only guards against a response that says otherwise. */
const visible = (list: Category[]): Category[] => list.filter((c) => c.active !== false).map((c) => (c.subcategories ? { ...c, subcategories: visible(c.subcategories) } : c));

export interface CategoriesState {
  data: Category[] | null;
  error: ApiError | null;
  loading: boolean;
  refreshing: boolean;
  reload: () => void;
  refresh: () => Promise<void>;
}

/**
 * The live category catalogue, shared by every screen through one cached query: one request serves Home, Explore,
 * Services and the detail pages. Same shape the screens already used, so they swap it in without other changes.
 */
export function useCategories(): CategoriesState {
  const query = useQuery({
    queryKey: categoryKeys.all,
    queryFn: ({ signal }) => categoryService.list(signal).then(visible),
    staleTime: CATEGORIES_STALE_MS,
  });
  const [refreshing, setRefreshing] = useState(false);
  const { refetch } = query;

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  return {
    data: query.data ?? null,
    error: query.error ? (query.error instanceof ApiError ? query.error : new ApiError('Something went wrong', -1)) : null,
    loading: query.isPending,
    refreshing,
    reload: () => void refetch(),
    refresh,
  };
}

/** Marks the catalogue stale so the next screen to use it fetches again; for flows that know the catalogue just changed. */
export function useInvalidateCatalogue() {
  const client = useQueryClient();
  return useCallback(() => Promise.all([client.invalidateQueries({ queryKey: categoryKeys.all }), client.invalidateQueries({ queryKey: ['explore'] }), client.invalidateQueries({ queryKey: ['offers'] })]), [client]);
}

/** What the catalogue shows customers: the categories and everything the Explore endpoints serve. */
const CATALOGUE_KEYS = [categoryKeys.all, ['explore'] as const, ['offers'] as const];

/**
 * Tab screens stay mounted, so they would otherwise keep a stale catalogue until the app is backgrounded. When the
 * screen regains focus, anything older than its stale time is fetched again; fresh data costs no request.
 */
export function useRefreshCatalogueOnFocus() {
  const client = useQueryClient();
  useFocusEffect(
    useCallback(() => {
      CATALOGUE_KEYS.forEach((queryKey) => void client.refetchQueries({ queryKey, stale: true, type: 'active' }));
    }, [client]),
  );
}
