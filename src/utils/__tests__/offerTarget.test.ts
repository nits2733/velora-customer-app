import type { Category } from '@/types/api';
import type { Offer } from '@/types/offers';
import { offerRoute } from '../offerTarget';

const offer = (targetType: Offer['targetType'], targetValue: string | null = null): Offer => ({ id: 1, eyebrow: null, title: 't', subtitle: null, imageUrl: null, ctaLabel: null, targetType, targetValue, endsAt: null, originalPrice: null, price: null, priceLabel: null, footnote: null });
const cats = [{ id: 5, name: 'Plumbing', subcategories: [{ id: 9, name: 'Taps' }] }] as unknown as Category[];

describe('offerRoute', () => {
  it('opens the tabs for SERVICES and EXPLORE, and nothing for NONE', () => {
    expect(offerRoute(offer('SERVICES'), cats)).toBe('/services');
    expect(offerRoute(offer('EXPLORE'), null)).toBe('/explore');
    expect(offerRoute(offer('NONE'), cats)).toBeNull();
  });
  it('opens the service or room page for a live category id, including a subcategory', () => {
    expect(offerRoute(offer('SERVICE', '5'), cats)).toEqual({ pathname: '/service/[id]', params: { id: '5' } });
    expect(offerRoute(offer('CATEGORY', '9'), cats)).toEqual({ pathname: '/room/[id]', params: { id: '9' } });
  });
  it('falls back to Services when the category is gone or the id is unreadable', () => {
    expect(offerRoute(offer('SERVICE', '77'), cats)).toBe('/services');
    expect(offerRoute(offer('CATEGORY', 'abc'), cats)).toBe('/services');
    expect(offerRoute(offer('CATEGORY', null), cats)).toBe('/services');
  });
  it('guesses nothing while categories are still loading', () => {
    expect(offerRoute(offer('SERVICE', '5'), null)).toBeNull();
  });
});
