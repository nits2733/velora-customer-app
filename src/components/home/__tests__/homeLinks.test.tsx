import { fireEvent, screen } from '@testing-library/react-native';
import { renderWithQuery as render } from '@/testing/queryWrapper';
import { router } from 'expo-router';
import { heroSlides } from '@/content/home';
import { favorites } from '@/hooks/useFavorites';
import type { Category } from '@/types/api';
import { exploreService } from '@/services/exploreService';
import { openHomeTarget } from '@/utils/homeLinks';
import { FreshInspiration } from '../FreshInspiration';

jest.mock('expo-router', () => ({ useFocusEffect: () => {}, router: { push: jest.fn() } }));
jest.mock('@/services/exploreService', () => ({ EXPLORE_PAGE_SIZE: 20, exploreService: { list: jest.fn() } }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(() => Promise.resolve()), selectionAsync: jest.fn(() => Promise.resolve()), ImpactFeedbackStyle: { Light: 'light' } }));

const categories = [
  { id: 7, name: 'Bedroom', serviceGroup: 'HOME_PROJECT' },
  { id: 22, name: 'Modular Kitchen', serviceGroup: 'INDIVIDUAL_SERVICE' },
] as Category[];

const live = (id: number, title: string) => ({ id, title, summary: null, categoryId: 3, categoryName: 'Kitchen', coverImageUrl: `https://res.cloudinary.com/x/image/upload/v1/velora/portfolio/${id}.jpg`, coverAspectRatio: 1.5, badge: null, styleTags: ['Japandi'], imageCount: 1, priceEstimate: null, createdAt: null });

beforeEach(() => {
  (router.push as jest.Mock).mockClear();
  (exploreService.list as jest.Mock).mockReset().mockRejectedValue(new Error('library offline'));
});

describe('Fresh Inspiration', () => {
  it('shows the newest live designs and opens each on its own page, by backend id', async () => {
    (exploreService.list as jest.Mock).mockResolvedValue({ content: [live(104, 'Vertical Garden Balcony'), live(103, 'Patio Dining with Pergola')], page: 0, totalElements: 2, last: true });
    await render(<FreshInspiration />);
    await fireEvent.press(await screen.findByLabelText('Vertical Garden Balcony. Kitchen. View design'));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/design/[id]', params: { id: '104' } });
    expect(exploreService.list).toHaveBeenCalledWith({ sortBy: 'newest', size: 4 }, expect.anything());
    expect(screen.queryByLabelText(/Marble Island/)).toBeNull();
  });

  it('renders nothing when the library has no published designs, and never a bundled stand-in', async () => {
    (exploreService.list as jest.Mock).mockResolvedValue({ content: [], page: 0, totalElements: 0, last: true });
    await render(<FreshInspiration />);
    await new Promise((r) => setTimeout(r, 30));
    expect(screen.queryByLabelText(/View design/)).toBeNull();
  });

  it('renders nothing when the library cannot be reached and nothing was fetched', async () => {
    await render(<FreshInspiration />);
    await new Promise((r) => setTimeout(r, 30));
    expect(screen.queryByLabelText(/View design/)).toBeNull();
  });

  it('saves a live design with its heart under its api key', async () => {
    (exploreService.list as jest.Mock).mockResolvedValue({ content: [live(104, 'Vertical Garden Balcony')], page: 0, totalElements: 1, last: true });
    await render(<FreshInspiration />);
    await screen.findByLabelText(/View design/);
    await fireEvent.press(screen.getByLabelText(/Save|Saved/i));
    expect(favorites.snapshot().saved.has('api-104')).toBe(true);
    favorites.toggle('api-104');
  });
});

describe('hero slide targets', () => {
  it('open the service or room page, and fall back to Explore while categories load', () => {
    const [home, kitchen, bedroom] = heroSlides;
    openHomeTarget(home.go, categories);
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/service/[id]', params: { id: 'full-home' } });
    openHomeTarget(kitchen.go, categories);
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/service/[id]', params: { id: '22' } });
    openHomeTarget(bedroom.go, categories);
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/room/[id]', params: { id: '7' } });
    openHomeTarget(kitchen.go);
    expect(router.push).toHaveBeenLastCalledWith('/explore');
  });
});
