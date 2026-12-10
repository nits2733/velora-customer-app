/** `GET /api/offers/active`. Hand-typed until the route appears in /v3/api-docs; then regenerate and swap in the generated type. */
export type OfferTargetType = 'SERVICES' | 'SERVICE' | 'CATEGORY' | 'EXPLORE' | 'NONE';

export interface Offer {
  id: number;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  imageUrl: string | null;
  ctaLabel: string | null;
  targetType: OfferTargetType;
  /** A category id as a string for SERVICE and CATEGORY; null otherwise. */
  targetValue: string | null;
  /** ISO UTC; null means no end. */
  endsAt: string | null;
  /** Rupees, no symbol. Shown struck through, and only beside a lower `price`. */
  originalPrice: number | null;
  price: number | null;
  /** What the price is for, e.g. "Inspection fee". */
  priceLabel: string | null;
  footnote: string | null;
}

const TARGETS: readonly OfferTargetType[] = ['SERVICES', 'SERVICE', 'CATEGORY', 'EXPLORE', 'NONE'];
const amount = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null);
const text = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim() : null);

/** Keeps an offer only when it has an id and a title. An unknown target type becomes NONE (shown, not tappable). */
export function parseOffers(raw: unknown): Offer[] {
  if (!Array.isArray(raw)) return [];
  const out: Offer[] = [];
  for (const o of raw as Record<string, unknown>[]) {
    const title = text(o?.title);
    if (typeof o?.id !== 'number' || !title) continue;
    out.push({
      id: o.id,
      eyebrow: text(o.eyebrow),
      title,
      subtitle: text(o.subtitle),
      imageUrl: text(o.imageUrl),
      ctaLabel: text(o.ctaLabel),
      targetType: TARGETS.includes(o.targetType as OfferTargetType) ? (o.targetType as OfferTargetType) : 'NONE',
      targetValue: text(o.targetValue),
      endsAt: text(o.endsAt),
      originalPrice: amount(o.originalPrice),
      price: amount(o.price),
      priceLabel: text(o.priceLabel),
      footnote: text(o.footnote),
    });
  }
  return out;
}

/** True once `endsAt` has passed. A missing or unreadable date never expires an offer. */
export function isExpired(offer: Pick<Offer, 'endsAt'>, now: number = Date.now()): boolean {
  if (!offer.endsAt) return false;
  const t = Date.parse(offer.endsAt);
  return Number.isFinite(t) && t <= now;
}
