import { fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import DesignDetailScreen from '@/app/design/[id]';
import { favorites } from '@/hooks/useFavorites';
import { ApiError } from '@/services/apiClient';
import { exploreService } from '@/services/exploreService';
import { apiDesigns } from '@/state/apiDesigns';
import { briefStore } from '@/state/briefStore';
import { renderWithQuery as render } from '@/testing/queryWrapper';
import type { Category } from '@/types/api';
import { parseExploreDesignDetail } from '@/types/explore';

let mockParams: Record<string, string> = { id: '12' };
jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true }, useLocalSearchParams: () => mockParams }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(() => Promise.resolve()), selectionAsync: jest.fn(() => Promise.resolve()), ImpactFeedbackStyle: { Light: 'light' } }));
jest.mock('expo-linear-gradient', () => ({ LinearGradient: 'LinearGradient' }));

const categories = [
  { id: 1, name: 'Living Room', serviceGroup: 'HOME_PROJECT' },
  { id: 24, name: 'Painting', serviceGroup: 'INDIVIDUAL_SERVICE' },
] as Category[];
jest.mock('@/services/categoryService', () => ({ categoryService: { list: jest.fn(() => Promise.resolve(categories)) } }));
jest.mock('@/services/exploreService', () => ({ EXPLORE_PAGE_SIZE: 20, exploreService: { list: jest.fn(), styles: jest.fn(), get: jest.fn() } }));

const get = exploreService.get as jest.Mock;
const full = parseExploreDesignDetail({
  id: 12, title: 'Scandinavian Reading Nook', description: 'A cosy corner with built-in shelving.', categoryId: 1, categoryName: 'Living Room',
  coverImageUrl: 'https://img.example.com/a.jpg', images: ['https://img.example.com/a.jpg', 'https://img.example.com/b.jpg'], styleTags: ['scandinavian'],
  badge: 'Just added', priceEstimate: 62000, areaSqft: 140, projectDuration: '3 weeks', budgetMin: 50000, budgetMax: 80000,
});

beforeEach(() => {
  mockParams = { id: '12' };
  get.mockReset();
  favorites.clear();
  apiDesigns.reset();
  briefStore.clear('full-home');
  (router.push as jest.Mock).mockClear();
});

describe('Design page (live library)', () => {
  it('shows the gallery, description and only the facts that exist, with estimates labelled as such', async () => {
    get.mockResolvedValue(full);
    await render(<DesignDetailScreen />);
    expect(await screen.findByText('Scandinavian Reading Nook')).toBeTruthy();
    expect(screen.getByText('A cosy corner with built-in shelving.')).toBeTruthy();
    expect(screen.getByText('140 sq ft')).toBeTruthy();
    expect(screen.getByText('3 weeks')).toBeTruthy();
    expect(screen.getByText('Estimated cost')).toBeTruthy();
    expect(screen.getByText('Estimated budget')).toBeTruthy();
    expect(screen.getByText(/Estimates are indicative/)).toBeTruthy();
    expect(screen.getByLabelText('Photo 1 of 2')).toBeTruthy();
    // Not in the data, so not on screen: no placeholders and no professional.
    expect(screen.queryByText('Room size')).toBeNull();
    expect(screen.queryByText('Materials')).toBeNull();
    expect(screen.queryByText(/professional/i)).toBeNull();
  });

  it('shows no estimate section when the design has no price or budget', async () => {
    get.mockResolvedValue(parseExploreDesignDetail({ id: 12, title: 'Plain', categoryId: 1, categoryName: 'Living Room', images: [] }));
    await render(<DesignDetailScreen />);
    await screen.findByText('Plain');
    expect(screen.queryByText('Project details')).toBeNull();
    expect(screen.queryByText(/Estimate/)).toBeNull();
  });

  it('saves the design under a key that cannot clash with a bundled one', async () => {
    get.mockResolvedValue(full);
    await render(<DesignDetailScreen />);
    await screen.findByText('Scandinavian Reading Nook');
    const heart = screen.getByLabelText(/save/i, { exact: false });
    await fireEvent.press(heart);
    expect(favorites.snapshot().keys).toEqual(['api-12']);
  });

  it('attaches the design to the room’s request and opens it', async () => {
    get.mockResolvedValue(full);
    await render(<DesignDetailScreen />);
    await fireEvent.press(await screen.findByText('Use this design'));
    expect(briefStore.get('full-home').designs).toEqual(['api-12']);
    expect(apiDesigns.get('api-12')).toMatchObject({ title: 'Scandinavian Reading Nook' });
    expect(router.push).toHaveBeenCalledWith({ pathname: '/request/new', params: { service: 'full-home', room: '1' } });
  });

  it('says so plainly when the design is no longer published', async () => {
    get.mockRejectedValue(new ApiError('Not found', 404));
    await render(<DesignDetailScreen />);
    expect(await screen.findByText('This design is no longer available')).toBeTruthy();
    await fireEvent.press(screen.getByText('Back to Explore'));
    expect(router.replace).toHaveBeenCalledWith('/explore');
  });

  it('treats a bad id as not available, without asking the server', async () => {
    mockParams = { id: 'abc' };
    await render(<DesignDetailScreen />);
    expect(await screen.findByText('This design is no longer available')).toBeTruthy();
    expect(get).not.toHaveBeenCalled();
  });
});
