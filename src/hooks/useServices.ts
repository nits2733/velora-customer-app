import { useMemo, useState } from 'react';
import { IMG } from '@/content/home';
import { ALL_SERVICES, OTHER_GROUP, defaultServiceIcon, fullHome, heroPromos, serviceMeta, serviceOrder, type HeroPromo, type IconName } from '@/content/services';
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

function toService(c: Category): ServiceItem {
  const meta = serviceMeta[c.name.toLowerCase()];
  return {
    id: c.id,
    name: c.name,
    description: c.description ?? '',
    icon: meta?.icon ?? defaultServiceIcon,
    group: meta?.group ?? OTHER_GROUP,
    keywords: meta?.keywords ?? [],
    image: c.imageUrl ?? meta?.image ?? IMG.shell,
    blurb: meta?.blurb ?? c.description ?? '',
    scope: meta?.scope ?? c.description ?? '',
    jobs: meta?.jobs ?? [],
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

/** Search + one-level service filtering over the individual services returned by the categories API. */
export function useServices(categories: Category[] | null) {
  const [query, setQuery] = useState('');
  /** The chosen service name, or ALL_SERVICES. Kept as `group` so callers need no change. */
  const [group, setGroup] = useState(ALL_SERVICES);

  const services = useMemo(
    () =>
      (categories ?? [])
        .filter((c) => c.serviceGroup === 'INDIVIDUAL_SERVICE')
        .map(toService)
        .sort((x, y) => rank(x.name) - rank(y.name)),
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
