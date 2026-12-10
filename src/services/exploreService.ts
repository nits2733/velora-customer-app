import type { components } from '@/types/api.generated';
import {
  parseExploreDesignDetail,
  parseExplorePage,
  parseStyles,
  type ExploreDesign,
  type ExploreDesignDetail,
  type StyleCount,
} from '@/types/explore';
import type { Page } from '@/types/requests';
import { request } from './apiClient';

type Schemas = components['schemas'];

export type ExploreSort = 'curated' | 'newest';

export interface ExploreQuery {
  /** A category id; the server includes its subcategories. */
  category?: number;
  /** Any of these style labels. */
  styles?: readonly string[];
  search?: string;
  sortBy?: ExploreSort;
  page?: number;
  size?: number;
}

export const EXPLORE_PAGE_SIZE = 20;

/** The admin's published designs. Public: no token is sent, so it works for a guest and never triggers a sign-in. */
export const exploreService = {
  async list(q: ExploreQuery = {}, signal?: AbortSignal): Promise<Page<ExploreDesign>> {
    const search = q.search?.trim();
    const dto = await request<Schemas['PageResponseExploreDesignResponse']>('/api/explore/designs', {
      auth: false,
      signal,
      query: {
        category: q.category,
        style: q.styles?.length ? q.styles : undefined,
        search: search || undefined,
        sortBy: q.sortBy ?? 'curated',
        page: q.page ?? 0,
        size: q.size ?? EXPLORE_PAGE_SIZE,
      },
    });
    return parseExplorePage(dto);
  },

  /** Rejects with a 404 ApiError when the design is not (or is no longer) visible. */
  async get(id: number, signal?: AbortSignal): Promise<ExploreDesignDetail> {
    return parseExploreDesignDetail(await request<Schemas['ExploreDesignDetailResponse']>(`/api/explore/designs/${id}`, { auth: false, signal }));
  },

  async styles(signal?: AbortSignal): Promise<StyleCount[]> {
    return parseStyles(await request<Schemas['StyleCount'][]>('/api/explore/styles', { auth: false, signal }));
  },
};
