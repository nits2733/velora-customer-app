import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import ExploreScreen from '@/app/(tabs)/explore';
import { galleryItems } from '@/content/explore';
import { ApiError } from '@/services/apiClient';
import { exploreService } from '@/services/exploreService';
import { renderWithQuery as render } from '@/testing/queryWrapper';
import type { Category } from '@/types/api';
import { parseExploreDesign } from '@/types/explore';

jest.mock('expo-router', () => ({ useFocusEffect: () => {}, router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true }, useLocalSearchParams: () => ({}) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(() => Promise.resolve()), selectionAsync: jest.fn(() => Promise.resolve()), ImpactFeedbackStyle: { Light: 'light' } }));
jest.mock('expo-linear-gradient', () => ({ LinearGradient: 'LinearGradient' }));
jest.mock('@/components/layout/TopBar', () => ({ TopBar: () => null }));
jest.mock('@/components/layout/FloatingTabBar', () => ({ useTabBarSpace: () => 0 }));
jest.mock('@/hooks/useTopPad', () => ({ useTopPad: () => 0 }));
jest.mock('@/components/explore/ActiveFilters', () => ({ ActiveFilters: () => null }));

const categories = [
  { id: 1, name: 'Living Room', serviceGroup: 'HOME_PROJECT' },
  { id: 3, name: 'Kitchen', serviceGroup: 'HOME_PROJECT' },
  { id: 24, name: 'Painting', serviceGroup: 'INDIVIDUAL_SERVICE', description: 'Walls' },
] as Category[];
jest.mock('@/services/categoryService', () => ({ categoryService: { list: jest.fn(() => Promise.resolve(categories)) } }));
jest.mock('@/services/exploreService', () => ({
  EXPLORE_PAGE_SIZE: 20,
  exploreService: { list: jest.fn(), styles: jest.fn(), get: jest.fn() },
}));

const list = exploreService.list as jest.Mock;
const styles = exploreService.styles as jest.Mock;

const design = (id: number, title: string, over: Record<string, unknown> = {}) =>
  parseExploreDesign({ id, title, categoryId: 1, categoryName: 'Living Room', coverImageUrl: `https://res.cloudinary.com/demo/image/upload/v1/${id}.jpg`, coverAspectRatio: 0.8, styleTags: ['modern'], imageCount: 2, ...over });
const page = (items: ReturnType<typeof design>[], over: Record<string, unknown> = {}) => ({ content: items, page: 0, totalElements: items.length, last: true, ...over });

beforeEach(() => {
  list.mockReset();
  styles.mockReset();
  styles.mockResolvedValue([{ name: 'modern', count: 2 }]);
  (router.push as jest.Mock).mockClear();
});

describe('Explore: designs from the live library', () => {
  it('shows the admin’s designs, with badge and style tags, and nothing bundled alongside', async () => {
    list.mockResolvedValue(page([design(12, 'Admin Marble Lounge', { badge: 'Just added' })]));
    await render(<ExploreScreen />);
    expect(await screen.findByLabelText(/^Admin Marble Lounge\. Living Room\. Just added\. Styles: modern/)).toBeTruthy();
    expect(screen.getByText('Just added')).toBeTruthy();
    expect(screen.queryByLabelText(new RegExp(`^${galleryItems[0].title}`))).toBeNull();
  });

  it('opens a live design on its own page by numeric id', async () => {
    list.mockResolvedValue(page([design(12, 'Admin Marble Lounge')]));
    await render(<ExploreScreen />);
    await fireEvent.press(await screen.findByLabelText(/^Admin Marble Lounge/));
    expect(router.push).toHaveBeenCalledWith({ pathname: '/design/[id]', params: { id: '12' } });
  });

  it('shows an empty state, not bundled designs, when the library has nothing published', async () => {
    list.mockResolvedValue(page([]));
    await render(<ExploreScreen />);
    expect(await screen.findByText('No designs match')).toBeTruthy();
    expect(screen.queryByLabelText(new RegExp(`^${galleryItems[0].title}`))).toBeNull();
    expect(screen.queryByText(/could not load/i)).toBeNull();
  });

  it('shows the answer for a room, with no bundled twin of an unpublished design', async () => {
    const dup = galleryItems[0];
    list.mockImplementation((q: { category?: number }) => Promise.resolve(q.category === 3 ? page([]) : page([design(40, dup.title, { categoryName: dup.room })])));
    await render(<ExploreScreen />);
    await screen.findByLabelText(new RegExp(`^${dup.title}`));
    await fireEvent.press(await screen.findByRole('button', { name: 'Kitchen' }));
    await waitFor(() => expect(screen.queryByLabelText(new RegExp(`^${dup.title}`))).toBeNull());
    expect(screen.getByText('No designs match')).toBeTruthy();
  });

  it('asks the server for the room the customer picks, by category id', async () => {
    list.mockResolvedValue(page([]));
    await render(<ExploreScreen />);
    await fireEvent.press(await screen.findByRole('button', { name: 'Kitchen' }));
    await waitFor(() => expect(list).toHaveBeenCalledWith(expect.objectContaining({ category: 3, sortBy: 'curated', page: 0, size: 20 }), expect.anything()));
  });

  it('offers a retry, and no bundled designs, when the library cannot be reached and nothing was fetched', async () => {
    list.mockRejectedValue(new ApiError('Cannot reach Grihvasu right now.', 0));
    await render(<ExploreScreen />);
    expect(await screen.findByText(/could not load the designs/i)).toBeTruthy();
    expect(screen.queryByLabelText(new RegExp(`^${galleryItems[0].title}`))).toBeNull();
    expect(screen.queryByText('No designs match')).toBeNull();
    list.mockResolvedValue(page([design(12, 'Admin Marble Lounge')]));
    await fireEvent.press(screen.getByLabelText('Try loading the latest designs again'));
    expect(await screen.findByLabelText(/^Admin Marble Lounge/)).toBeTruthy();
  });

});
