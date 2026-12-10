import { isExpired, parseOffers } from '../offers';

const full = { id: 1, eyebrow: 'LIMITED OFFER', title: 'Free visit', subtitle: 'This week', imageUrl: 'https://res.cloudinary.com/x/a.jpg', ctaLabel: 'Claim offer', targetType: 'SERVICE', targetValue: '5', endsAt: '2026-12-31T18:29:59Z', originalPrice: 1499, price: 499, priceLabel: 'Inspection fee', footnote: 'Waived on approval' };

describe('parseOffers', () => {
  it('keeps the fields as sent, with the image URL untouched', () => {
    expect(parseOffers([full])).toEqual([full]);
  });
  it('turns null and blank optionals into null', () => {
    const [o] = parseOffers([{ ...full, eyebrow: null, subtitle: '  ', imageUrl: null, ctaLabel: '', targetType: 'NONE', targetValue: null, endsAt: null, originalPrice: null, price: null, priceLabel: null, footnote: null }]);
    expect(o).toMatchObject({ eyebrow: null, subtitle: null, imageUrl: null, ctaLabel: null, targetValue: null, endsAt: null });
  });
  it('reads prices as numbers and ignores anything else', () => {
    const [o] = parseOffers([{ ...full, originalPrice: '1499', price: -5 }]);
    expect(o.originalPrice).toBeNull();
    expect(o.price).toBeNull();
  });
  it('drops offers with no title or id, and tolerates a non-array', () => {
    expect(parseOffers([{ ...full, title: ' ' }, { ...full, id: undefined }, full])).toHaveLength(1);
    expect(parseOffers(null)).toEqual([]);
    expect(parseOffers({})).toEqual([]);
  });
  it('treats an unknown target type as not tappable', () => {
    expect(parseOffers([{ ...full, targetType: 'WHATEVER' }])[0].targetType).toBe('NONE');
  });
});

describe('isExpired', () => {
  const now = Date.parse('2026-12-10T00:00:00Z');
  it('is false with no end date or a future one', () => {
    expect(isExpired({ endsAt: null }, now)).toBe(false);
    expect(isExpired({ endsAt: '2026-12-31T18:29:59Z' }, now)).toBe(false);
  });
  it('is true once the end has passed, and false for an unreadable date', () => {
    expect(isExpired({ endsAt: '2026-12-09T00:00:00Z' }, now)).toBe(true);
    expect(isExpired({ endsAt: 'nonsense' }, now)).toBe(false);
  });
});
