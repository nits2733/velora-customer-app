import { formatRupees, offerPrice } from '../offerPrice';

describe('formatRupees', () => {
  it.each([
    [499, '₹499'],
    [1499, '₹1,499'],
    [100000, '₹1,00,000'],
    [1234567, '₹12,34,567'],
    [499.5, '₹499.50'],
    [0, '₹0'],
  ])('%s -> %s', (n, out) => expect(formatRupees(n)).toBe(out));
});

describe('offerPrice', () => {
  const base = { price: 499, originalPrice: 1499, priceLabel: 'Inspection fee', footnote: '100% waived' };
  it('formats the block', () => {
    expect(offerPrice(base)).toEqual({ price: '₹499', original: '₹1,499', label: 'Inspection fee', footnote: '100% waived' });
  });
  it('is null without a price', () => {
    expect(offerPrice({ ...base, price: null })).toBeNull();
  });
  it('drops an original price that is not higher', () => {
    expect(offerPrice({ ...base, originalPrice: 499 })?.original).toBeNull();
    expect(offerPrice({ ...base, originalPrice: null })?.original).toBeNull();
  });
});
