import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderWithQuery } from '@/testing/queryWrapper';
import { OfferBanner } from '../OfferBanner';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({ router: { push: (...a: unknown[]) => mockPush(...a) }, useFocusEffect: () => {} }));
jest.mock('@/components/motion/HeaderMotion', () => ({ Nudge: ({ children }: { children: unknown }) => children, Shimmer: () => null }));
jest.mock('@/services/offerService', () => ({ offerService: { active: jest.fn() } }));
jest.mock('@/services/categoryService', () => ({ categoryService: { list: jest.fn() } }));

const { offerService } = jest.requireMock('@/services/offerService');
const { categoryService } = jest.requireMock('@/services/categoryService');

const base = { id: 1, eyebrow: null, title: 'Free site visit', subtitle: null, imageUrl: null, ctaLabel: null, targetType: 'SERVICES', targetValue: null, endsAt: null, originalPrice: null, price: null, priceLabel: null, footnote: null };

beforeEach(() => {
  mockPush.mockClear();
  categoryService.list.mockResolvedValue([{ id: 5, name: 'Plumbing', active: true }]);
});

describe('OfferBanner', () => {
  it('shows the plain Get started card when no offer is live', async () => {
    offerService.active.mockResolvedValue([]);
    await renderWithQuery(<OfferBanner />);
    expect(await screen.findByText(/Request a service and Grihvasu assigns the professional/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button'));
    expect(mockPush).toHaveBeenCalledWith('/services');
  });

  it('keeps the plain card when the request fails with nothing cached', async () => {
    offerService.active.mockRejectedValue(new Error('down'));
    await renderWithQuery(<OfferBanner />);
    expect(await screen.findByText(/Grihvasu assigns the professional/)).toBeTruthy();
  });

  it('shows the first live offer with only the parts it has', async () => {
    offerService.active.mockResolvedValue([{ ...base, eyebrow: 'LIMITED OFFER', ctaLabel: 'Claim offer' }, { ...base, id: 2, title: 'Second' }]);
    await renderWithQuery(<OfferBanner />);
    expect(await screen.findByText('Free site visit')).toBeTruthy();
    expect(screen.getByText('LIMITED OFFER')).toBeTruthy();
    expect(screen.getByText('Claim offer')).toBeTruthy();
    expect(screen.queryByText('Second')).toBeNull();
    expect(screen.queryByText(/Grihvasu assigns the professional/)).toBeNull();
  });

  it('skips an offer whose end date has passed', async () => {
    offerService.active.mockResolvedValue([{ ...base, endsAt: '2020-01-01T00:00:00Z' }]);
    await renderWithQuery(<OfferBanner />);
    expect(await screen.findByText(/Grihvasu assigns the professional/)).toBeTruthy();
  });

  it('opens the service page for a live category id', async () => {
    offerService.active.mockResolvedValue([{ ...base, targetType: 'SERVICE', targetValue: '5' }]);
    await renderWithQuery(<OfferBanner />);
    await screen.findByText('Free site visit');
    await waitFor(() => expect(categoryService.list).toHaveBeenCalled());
    await waitFor(async () => {
      await fireEvent.press(screen.getByRole('button'));
      expect(mockPush).toHaveBeenCalledWith({ pathname: '/service/[id]', params: { id: '5' } });
    });
  });

  it('shows the price block from the price fields, with the old price struck through', async () => {
    offerService.active.mockResolvedValue([{ ...base, originalPrice: 1499, price: 499, priceLabel: 'Inspection fee', footnote: '100% waived once you approve the quote' }]);
    await renderWithQuery(<OfferBanner />);
    expect(await screen.findByText('₹499')).toBeTruthy();
    expect(screen.getByText('₹1,499')).toBeTruthy();
    expect(screen.getByText('Inspection fee')).toBeTruthy();
    expect(screen.getByText('100% waived once you approve the quote')).toBeTruthy();
  });

  it('shows no price block when the offer has no price', async () => {
    offerService.active.mockResolvedValue([{ ...base, priceLabel: 'Orphan label' }]);
    await renderWithQuery(<OfferBanner />);
    await screen.findByText('Free site visit');
    expect(screen.queryByText('Orphan label')).toBeNull();
  });

  it('is not tappable for a NONE offer', async () => {
    offerService.active.mockResolvedValue([{ ...base, targetType: 'NONE' }]);
    await renderWithQuery(<OfferBanner />);
    await screen.findByText('Free site visit');
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('splitEyebrow', () => {
  const { splitEyebrow } = jest.requireActual('../OfferBanner');
  it('splits a badge from a side note on the dot', () => {
    expect(splitEyebrow('SEASON SPECIAL · 100% Escrow Protected')).toEqual({ badge: 'SEASON SPECIAL', note: '100% Escrow Protected' });
  });
  it('is all badge without a separator, and empty when missing', () => {
    expect(splitEyebrow('LIMITED OFFER')).toEqual({ badge: 'LIMITED OFFER', note: null });
    expect(splitEyebrow(null)).toEqual({ badge: null, note: null });
  });
});
