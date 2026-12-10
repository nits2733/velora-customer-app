/**
 * What the app knows about live-library designs the customer attached to a request. The request form lists
 * attached designs by id, and a live design is not in any bundled file, so its title and photo are remembered
 * here when it is attached. It lives as long as the draft brief does (the app session).
 */
import { apiKey } from '@/utils/exploreFeed';

export interface RememberedDesign {
  id: number;
  title: string;
  image: string | null;
  categoryName: string;
}

const known = new Map<string, RememberedDesign>();

export const apiDesigns = {
  remember(design: RememberedDesign) {
    known.set(apiKey(design.id), design);
  },
  get(key: string): RememberedDesign | undefined {
    return known.get(key);
  },
  /** For tests. */
  reset() {
    known.clear();
  },
};
