import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { offerService } from '@/services/offerService';
import { isExpired, type Offer } from '@/types/offers';

export const offerKeys = { all: ['offers'] as const, active: ['offers', 'active'] as const };

/** The server sends `Cache-Control: max-age=60`; the app asks no more often than that. */
export const OFFERS_STALE_MS = 60_000;

/**
 * The first live offer (the server already orders them), or null. Null while loading, when the list is empty, and
 * when a request fails with nothing cached, so Home falls back to its plain card. A failed refresh keeps the last
 * list. An offer whose `endsAt` has passed is dropped here even if the cached list is older than that.
 */
export function useActiveOffer(): Offer | null {
  const { data } = useQuery({ queryKey: offerKeys.active, queryFn: ({ signal }) => offerService.active(signal), staleTime: OFFERS_STALE_MS });
  return useMemo(() => (data ?? []).find((o) => !isExpired(o)) ?? null, [data]);
}
