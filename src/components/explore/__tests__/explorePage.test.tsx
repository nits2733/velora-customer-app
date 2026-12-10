import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderWithQuery as render } from '@/testing/queryWrapper';
import { router } from 'expo-router';
import ExploreScreen from '@/app/(tabs)/explore';
import ItemDetailScreen from '@/app/item/[id]';
import { galleryItems, moodboards } from '@/content/explore';
import { servicesFor } from '@/content/inspirationServices';
import type { Category } from '@/types/api';

let mockParams: Record<string, string> = {};
jest.mock('expo-router', () => ({ useFocusEffect: () => {}, router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true }, useLocalSearchParams: () => mockParams }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(() => Promise.resolve()), selectionAsync: jest.fn(() => Promise.resolve()), ImpactFeedbackStyle: { Light: 'light' } }));
jest.mock('expo-linear-gradient', () => ({ LinearGradient: 'LinearGradient' }));
jest.mock('@/components/layout/TopBar', () => ({ TopBar: () => null }));
jest.mock('@/components/layout/FloatingTabBar', () => ({ useTabBarSpace: () => 0 }));
jest.mock('@/components/explore/ActiveFilters', () => ({ ActiveFilters: () => null }));
jest.mock('@/hooks/useTopPad', () => ({ useTopPad: () => 0 }));

const categories = [
  { id: 7, name: 'Kitchen', serviceGroup: 'HOME_PROJECT' },
  { id: 21, name: 'Carpentry', serviceGroup: 'INDIVIDUAL_SERVICE', description: 'Joinery' },
  { id: 22, name: 'Modular Kitchen', serviceGroup: 'INDIVIDUAL_SERVICE', description: 'Kitchens' },
  { id: 23, name: 'Plumbing', serviceGroup: 'INDIVIDUAL_SERVICE', description: 'Pipes' },
  { id: 24, name: 'Painting', serviceGroup: 'INDIVIDUAL_SERVICE', description: 'Walls' },
] as Category[];
jest.mock('@/services/categoryService', () => ({ categoryService: { list: jest.fn(() => Promise.resolve(categories)) } }));
jest.mock('@/services/exploreService', () => ({
  EXPLORE_PAGE_SIZE: 20,
  exploreService: {
    list: jest.fn(() => Promise.resolve({ content: [], page: 0, totalElements: 0, last: true })),
    styles: jest.fn(() => Promise.resolve([])),
    get: jest.fn(() => Promise.reject(new Error('not used'))),
  },
}));

beforeEach(() => {
  mockParams = {};
  (router.push as jest.Mock).mockClear();
});

type Node = { children?: (Node | string)[] | null; props?: Record<string, unknown> };
/** Everything a person could read on screen, in order, including accessibility labels. */
function readable(node: Node | string | null | (Node | string)[]): string[] {
  if (node == null) return [];
  if (typeof node === 'string') return [node];
  if (Array.isArray(node)) return node.flatMap(readable);
  const label = typeof node.props?.accessibilityLabel === 'string' ? [node.props.accessibilityLabel] : [];
  return [...label, ...(node.children ?? []).flatMap(readable)];
}
const flat = () => readable(screen.toJSON() as Node | Node[] | null).join(' ');

describe('servicesFor', () => {
  it('puts the services an idea points at first, then the usual ones for its room', () => {
    expect(servicesFor({ room: 'Kitchen', text: 'Marble island with pendant lighting' })).toEqual(['modular kitchen', 'electrical', 'carpentry']);
    expect(servicesFor({ room: 'Bathroom' })).toEqual(['plumbing', 'painting']);
    expect(servicesFor({})).toEqual([]);
  });
  it('gives every gallery idea and moodboard at least one service', () => {
    for (const g of galleryItems) expect(servicesFor({ room: g.room, text: `${g.title} ${g.subtitle}` }).length).toBeGreaterThan(0);
    for (const m of moodboards) expect(servicesFor({ room: m.room, text: m.title }).length).toBeGreaterThan(0);
  });
});

describe('Explore page', () => {
  it('leads with services: headline, entry cards and the service rail come before any inspiration', async () => {
    await render(<ExploreScreen />);
    expect(await screen.findByText('What do you need help with?')).toBeTruthy();
    const text = flat();
    const at = (s: string) => text.indexOf(s);
    expect(at('Everything your home needs')).toBeGreaterThan(-1);
    expect(at('Everything your home needs')).toBeLessThan(at('Full Home Services'));
    expect(at('Full Home Services')).toBeLessThan(at('What do you need help with?'));
    expect(at('What do you need help with?')).toBeLessThan(at('Trending This Week'));
    expect(at('Trending This Week')).toBeLessThan(at('Ideas for every space'));
    expect(at('Ideas for every space')).toBeLessThan(at('Small Space Makeovers'));
    expect(at('Small Space Makeovers')).toBeLessThan(at('Transformation ideas'));
    expect(at('Transformation ideas')).toBeLessThan(at('Why Grihvasu'));
    expect(at('Why Grihvasu')).toBeLessThan(at('Ready to transform your home?'));
  });

  it('opens Full Home and Individual Services from the entry cards', async () => {
    await render(<ExploreScreen />);
    await fireEvent.press(screen.getByLabelText(/^Full Home Services/));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/service/[id]', params: { id: 'full-home' } });
    await fireEvent.press(screen.getByLabelText(/^Individual Services/));
    expect(router.push).toHaveBeenLastCalledWith('/services');
  });

  it('shows the live services and opens one', async () => {
    await render(<ExploreScreen />);
    await fireEvent.press(await screen.findByLabelText(/^Plumbing\./));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/service/[id]', params: { id: '23' } });
  });

  it('finds a service when the search is a service name', async () => {
    await render(<ExploreScreen />);
    await screen.findByText('What do you need help with?');
    await fireEvent.changeText(screen.getByLabelText('Search services and ideas'), 'plumbing');
    expect(await screen.findByText('Matching services')).toBeTruthy();
    expect(screen.getByLabelText(/^Plumbing\./)).toBeTruthy();
  });

  it('keeps the material filter behind a toggle, and it still filters', async () => {
    await render(<ExploreScreen />);
    expect(screen.queryByText('Walnut')).toBeNull();
    await fireEvent.press(screen.getByLabelText('Filter by material'));
    expect(screen.getAllByLabelText(/, Wood$/).length).toBeGreaterThan(0);
  });

  it('ends with requests, not a consultation', async () => {
    await render(<ExploreScreen />);
    await fireEvent.press(screen.getByLabelText('Start a Home Project'));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/request/new', params: { service: 'full-home' } });
    await fireEvent.press(screen.getAllByLabelText('Request a Service')[0]);
    expect(router.push).toHaveBeenLastCalledWith('/services');
  });

  it('makes no claim about 3D, escrow, warranty or free consultations', async () => {
    await render(<ExploreScreen />);
    expect(flat().toLowerCase()).not.toMatch(/escrow|3d|complimentary|warranty|consultation|(^|[^-\w])free\b/);
  });
});

describe('inspiration page', () => {
  it('lists the Grihvasu services behind the idea and leads to a request', async () => {
    mockParams = { id: galleryItems.find((g) => g.room === 'Kitchen')!.id };
    await render(<ItemDetailScreen />);
    expect(await screen.findByText('Grihvasu services for this look')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Request Modular Kitchen'));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/request/new', params: { service: '22' } });
    await fireEvent.press(screen.getByLabelText('Start a Home Project'));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/request/new', params: { service: 'full-home' } });
    expect(flat().toLowerCase()).not.toMatch(/consultation|3d|escrow/);
  });
});

describe('Home copy', () => {
  it('makes no promise the app cannot keep', () => {
    const { cta, howItWorks, offer, warranty } = jest.requireActual('@/content/home');
    const text = JSON.stringify([cta, howItWorks, offer, warranty]).toLowerCase();
    expect(text).not.toMatch(/escrow|3d|complimentary|warranty|consultation|rbi|(^|[^-\w])free\b/);
  });
});

describe('Explore filters', () => {
  it('opens its own filter sheet with one tap, and stays on Explore', async () => {
    await render(<ExploreScreen />);
    expect(screen.queryByText('Show results')).toBeNull();
    await fireEvent.press(screen.getByLabelText('Filters'));
    expect(screen.getByText('Show results')).toBeTruthy();
    expect(router.push).not.toHaveBeenCalled();
  });

  it('applies the style chosen in Home’s filter sheet when it arrives', async () => {
    mockParams = { style: 'Japandi', tag: '', apply: '111' };
    await render(<ExploreScreen />);
    // The style goes to the server; no bundled design is shown in place of the answer.
    const { exploreService } = jest.requireMock('@/services/exploreService');
    await waitFor(() => expect(exploreService.list).toHaveBeenCalledWith(expect.objectContaining({ styles: ['Japandi'] }), expect.anything()));
    expect(flat()).not.toContain('Fluted Oak Study Nook');
  });
});

