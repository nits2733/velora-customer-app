import { useMemo, useState } from 'react';
import { ALL_SERVICES, OTHER_GROUP, defaultServiceIcon, fullHome, heroPromos, isIconName, serviceMeta, serviceOrder, type HeroPromo, type IconName } from '@/content/services';
import type { Category } from '@/types/api';

export interface ServiceItem {
  id: number;
  name: string;
  description: string;
  icon: IconName;
  group: string;
  keywords: string[];
  image: string;
  blurb: string;
  scope: string;
  jobs: string[];
}

export type ResolvedPromo = HeroPromo & { serviceId?: number };

const text = (value: string | undefined | null) => value?.trim() || undefined;

/** The API's presentation first, then the app's own entry for that name, then plain defaults. */
export function toService(c: Category): ServiceItem {
  const meta = serviceMeta[c.name.toLowerCase()];
  const jobs = (c.typicalJobs ?? []).map((j) => j.trim()).filter(Boolean);
  return {
    id: c.id,
    name: c.name,
    description: c.description ?? '',
    icon: isIconName(c.icon) ? c.icon : (meta?.icon ?? defaultServiceIcon),
    group: text(c.browseGroup) ?? meta?.group ?? OTHER_GROUP,
    keywords: meta?.keywords ?? [],
    // Exactly what the backend sent. No picture is guessed from the name; a missing one shows a plain placeholder.
    image: c.imageUrl?.trim() ?? '',
    blurb: text(c.blurb) ?? meta?.blurb ?? c.description ?? '',
    scope: text(c.scope) ?? meta?.scope ?? c.description ?? '',
    jobs: jobs.length ? jobs : (meta?.jobs ?? []),
  };
}

const matches = (query: string, fields: string[]) => {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hay = fields.join(' ').toLowerCase();
  return terms.every((t) => hay.includes(t));
};

const rank = (name: string) => {
  const i = serviceOrder.indexOf(name.toLowerCase());
  return i < 0 ? serviceOrder.length : i;
};

/**
 * Display order. The API sends the catalogue already ordered, so the order it arrives in stands. The built-in
 * `serviceOrder` is only a fallback, and only when the admin has set no order on any of the categories.
 */
export function orderServices<T extends { name: string }>(items: readonly { item: T; displayOrder?: number }[]): T[] {
  const ordered = items.some((x) => x.displayOrder !== undefined);
  return items
    .map((x, index) => ({ ...x, index }))
    .sort((a, b) => (ordered ? a.index - b.index : rank(a.item.name) - rank(b.item.name) || a.index - b.index))
    .map((x) => x.item);
}

/** Search + one-level service filtering over the individual services returned by the categories API. */
export function useServices(categories: Category[] | null) {
  const [query, setQuery] = useState('');
  /** The chosen service name, or ALL_SERVICES. Kept as `group` so callers need no change. */
  const [group, setGroup] = useState(ALL_SERVICES);

  const services = useMemo(
    () =>
      orderServices(
        (categories ?? [])
          .filter((c) => c.serviceGroup === 'INDIVIDUAL_SERVICE')
          .map((c) => ({ item: toService(c), displayOrder: c.displayOrder })),
      ),
    [categories],
  );

  /** One chip per live service, so no chip leads to an empty list. */
  const groups = useMemo(() => [ALL_SERVICES, ...services.map((s) => s.name)], [services]);

  const visible = useMemo(
    () =>
      services.filter(
        (s) =>
          (group === ALL_SERVICES || s.name === group) &&
          (!query.trim() || matches(query, [s.name, s.description, s.scope, ...s.jobs, ...s.keywords])),
      ),
    [services, group, query],
  );

  const showFeatured = group === ALL_SERVICES && (!query.trim() || matches(query, [fullHome.name, fullHome.tagline, ...fullHome.keywords]));

  /** Hero promos whose target exists in the live catalogue. */
  const promos = useMemo<ResolvedPromo[]>(
    () =>
      heroPromos.flatMap((p) => {
        if (p.target.kind === 'home') return [p];
        const name = p.target.name;
        const hit = services.find((x) => x.name.toLowerCase() === name);
        return hit ? [{ ...p, serviceId: hit.id }] : [];
      }),
    [services],
  );

  const reset = () => {
    setQuery('');
    setGroup(ALL_SERVICES);
  };

  return { query, setQuery, group, setGroup, groups, services, promos, visible, total: services.length, showFeatured, reset };
}
