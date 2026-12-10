import type { Category } from '@/types/api';
import type { Offer } from '@/types/offers';

export type OfferRoute =
  | '/services'
  | '/explore'
  | { pathname: '/service/[id]'; params: { id: string } }
  | { pathname: '/room/[id]'; params: { id: string } };

const flat = (list: Category[]): Category[] => list.flatMap((c) => [c, ...flat(c.subcategories ?? [])]);

/**
 * Where tapping the offer goes, or null when it should not be tappable. SERVICE and CATEGORY carry a category id; if
 * it no longer resolves in the live categories (hidden since the offer was saved) the card falls back to the
 * Services tab rather than opening a page that cannot load. While categories are still loading nothing is guessed.
 */
export function offerRoute(offer: Offer, categories: Category[] | null): OfferRoute | null {
  switch (offer.targetType) {
    case 'SERVICES':
      return '/services';
    case 'EXPLORE':
      return '/explore';
    case 'NONE':
      return null;
    case 'SERVICE':
    case 'CATEGORY': {
      const id = Number(offer.targetValue);
      if (!Number.isInteger(id)) return '/services';
      if (categories === null) return null;
      if (!flat(categories).some((c) => c.id === id)) return '/services';
      return offer.targetType === 'SERVICE' ? { pathname: '/service/[id]', params: { id: String(id) } } : { pathname: '/room/[id]', params: { id: String(id) } };
    }
  }
}
