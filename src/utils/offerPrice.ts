import type { Offer } from '@/types/offers';

/** Indian digit grouping (12,34,567) with a rupee sign; whole amounts have no decimals, others keep two. */
export function formatRupees(amount: number): string {
  const whole = Number.isInteger(amount);
  const [int, frac] = amount.toFixed(whole ? 0 : 2).split('.');
  const last3 = int.slice(-3);
  const rest = int.slice(0, -3);
  const grouped = rest ? `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${last3}` : last3;
  return `₹${grouped}${frac ? `.${frac}` : ''}`;
}

export interface OfferPrice {
  price: string;
  /** Only when it is higher than `price`; a struck-through price that is not a reduction would mislead. */
  original: string | null;
  label: string | null;
  footnote: string | null;
}

/** The price block for an offer, or null when it has no price. A label or footnote alone is not shown without one. */
export function offerPrice(o: Pick<Offer, 'price' | 'originalPrice' | 'priceLabel' | 'footnote'>): OfferPrice | null {
  if (o.price === null) return null;
  return {
    price: formatRupees(o.price),
    original: o.originalPrice !== null && o.originalPrice > o.price ? formatRupees(o.originalPrice) : null,
    label: o.priceLabel,
    footnote: o.footnote,
  };
}
