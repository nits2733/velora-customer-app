import { parseOffers, type Offer } from '@/types/offers';
import { request } from './apiClient';

/** Public: no token is sent, so a guest sees the offer and it never triggers a sign-in. */
export const offerService = {
  async active(signal?: AbortSignal): Promise<Offer[]> {
    return parseOffers(await request<unknown>('/api/offers/active', { auth: false, signal }));
  },
};
