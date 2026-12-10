import { useCallback, useEffect, useMemo, useState } from 'react';
import { moodboards, styleOptions, type Moodboard } from '@/content/explore';
import { useExploreDesigns, useExploreStyles } from '@/hooks/useExploreApi';
import { useIsOffline } from '@/hooks/useRequests';
import type { Category } from '@/types/api';
import { apiCard, type GalleryCard } from '@/utils/exploreFeed';

export type SortKey = 'curated' | 'newest';
export const ALL_ROOMS = 'All';

export interface ExploreFilters {
  room: string;
  query: string;
  style: string | null;
  /** Material or finish tag picked from swatches / palettes. */
  tag: string | null;
  sort: SortKey;
}

const initial: ExploreFilters = { room: ALL_ROOMS, query: '', style: null, tag: null, sort: 'curated' };
const SEARCH_DEBOUNCE_MS = 300;

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

function matches(room: string, tags: string[], text: string, f: ExploreFilters) {
  if (f.room !== ALL_ROOMS && room !== f.room) return false;
  if (f.style && !tags.some((t) => same(t, f.style!))) return false;
  if (f.tag && !tags.includes(f.tag)) return false;
  const q = f.query.trim().toLowerCase();
  if (q && !`${text} ${room} ${tags.join(' ')}`.toLowerCase().includes(q)) return false;
  return true;
}

/**
 * Filter/search/pagination state for the Explore screen.
 *
 * The gallery is exactly what the backend publishes: nothing bundled with the app is mixed in, so a design the admin
 * unpublishes or deletes cannot reappear from a fallback. An empty answer is an empty gallery. If a refresh fails,
 * the last designs fetched stay on screen (React Query keeps them). Moodboards and the other editorial sections still
 * come from `content/explore`. A material filter is sent to the server as a search term.
 */
export function useExplore(categories: Category[] | null = null) {
  const [filters, setFilters] = useState<ExploreFilters>(initial);
  const [searchText, setSearchText] = useState('');
  const offline = useIsOffline();

  // The server is asked once typing pauses; the bundled designs filter instantly.
  useEffect(() => {
    const t = setTimeout(() => setSearchText(filters.query.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [filters.query]);

  const update = useCallback((patch: Partial<ExploreFilters>) => {
    setFilters((f) => ({ ...f, ...patch }));
  }, []);

  const clearAll = useCallback(() => {
    setFilters((f) => ({ ...initial, sort: f.sort }));
  }, []);

  // A room chip is a category name. Until the categories load, or when the name is not a live category, the library is not queried.
  const roomCategory = filters.room === ALL_ROOMS ? undefined : (categories ?? []).find((c) => c.name === filters.room);
  const waitingForRoom = filters.room !== ALL_ROOMS && !categories;
  const roomMissing = filters.room !== ALL_ROOMS && !!categories && !roomCategory;
  const apiOn = !roomMissing && !waitingForRoom;

  // The server searches one text (title, description or style label). A chosen material is that text; typed words then narrow the loaded cards.
  const serverSearch = filters.tag ?? (searchText || undefined);
  const apiQuery = useMemo(
    () => ({ category: roomCategory?.id, styles: filters.style ? [filters.style] : undefined, search: serverSearch, sortBy: filters.sort }),
    [roomCategory?.id, filters.style, serverSearch, filters.sort],
  );
  const api = useExploreDesigns(apiQuery, apiOn);
  const stylesQuery = useExploreStyles();

  const gallery = useMemo<GalleryCard[]>(() => {
    const cards = (apiOn ? (api.data?.pages.flatMap((p) => p.content) ?? []) : []).map(apiCard);
    const typed = filters.tag ? searchText.toLowerCase() : '';
    return typed ? cards.filter((c) => `${c.title} ${c.room} ${c.tags.join(' ')}`.toLowerCase().includes(typed)) : cards;
  }, [api.data, apiOn, filters.tag, searchText]);
  const total = apiOn ? (api.data?.pages[0]?.totalElements ?? 0) : 0;
  const apiLoading = apiOn && api.isPending && !offline;
  // A failure matters only when there is nothing fetched to keep showing.
  const apiFailed = apiOn && (api.isError || (offline && api.isPending)) && !api.data;
  const hasMore = apiOn && !!api.hasNextPage;

  const filteredMoodboards = useMemo<Moodboard[]>(
    () => moodboards.filter((m) => matches(m.room, m.tags, `${m.title} ${m.blurb}`, filters)),
    [filters],
  );

  const { fetchNextPage, isFetchingNextPage } = api;
  const loadMore = useCallback(() => {
    if (hasMore && !isFetchingNextPage) void fetchNextPage();
  }, [hasMore, isFetchingNextPage, fetchNextPage]);

  /** Style chips: the labels in use on the live library, then the app's own, each once. */
  const styleChoices = useMemo(() => {
    const seen = new Set<string>();
    return [...(stylesQuery.data ?? []).map((s) => s.name), ...styleOptions].filter((s) => {
      const k = s.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [stylesQuery.data]);

  /** Room chip counts as a filter alongside style and material/finish. */
  const activeFilterCount = (filters.room !== ALL_ROOMS ? 1 : 0) + (filters.style ? 1 : 0) + (filters.tag ? 1 : 0);

  const { refetch: refetchApi } = api;
  const { refetch: refetchStyles } = stylesQuery;
  const refresh = useCallback(async () => {
    await Promise.allSettled([refetchApi(), refetchStyles()]);
  }, [refetchApi, refetchStyles]);

  return {
    filters,
    update,
    clearAll,
    gallery,
    totalGallery: total,
    moodboards: filteredMoodboards,
    hasMore,
    loadingMore: isFetchingNextPage,
    loadMore,
    activeFilterCount,
    styleChoices,
    library: { loading: apiLoading, failed: apiFailed, offline, retry: refresh, refresh },
  };
}
