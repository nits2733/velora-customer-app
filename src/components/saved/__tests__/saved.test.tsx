import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { renderWithQuery as render } from '@/testing/queryWrapper';
import { router } from 'expo-router';
import SavedScreen from '@/app/saved';
import { galleryItems } from '@/content/explore';
import { resolveSaved, sectionsOf } from '@/content/saved';
import { allRoomDesigns } from '@/content/rooms';
import { aesthetics } from '@/content/aesthetics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { favorites } from '@/hooks/useFavorites';
import type { Category } from '@/types/api';

jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true } }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(() => Promise.resolve()), selectionAsync: jest.fn(() => Promise.resolve()), ImpactFeedbackStyle: { Light: 'light' } }));

const mockCategories = [{ id: 21, name: 'Carpentry', serviceGroup: 'INDIVIDUAL_SERVICE', description: 'Joinery' }] as Category[];
jest.mock('@/services/categoryService', () => ({ categoryService: { list: jest.fn(() => Promise.resolve(mockCategories)) } }));
jest.mock('@/services/exploreService', () => ({
  EXPLORE_PAGE_SIZE: 20,
  exploreService: {
    list: jest.fn(() => Promise.resolve({ content: [], page: 0, totalElements: 0, last: true })),
    styles: jest.fn(() => Promise.resolve([])),
    get: jest.fn(() => Promise.reject(new Error('not used'))),
  },
}));

const design = allRoomDesigns()[0];
const idea = galleryItems[0];
const style = aesthetics[0];

beforeEach(() => {
  favorites.clear();
  (router.push as jest.Mock).mockClear();
});

describe('saved store', () => {
  it('lists the newest save first and forgets a save when toggled again', () => {
    jest.spyOn(Date, 'now').mockReturnValueOnce(1000).mockReturnValueOnce(2000);
    favorites.toggle('a');
    favorites.toggle('b');
    expect(favorites.snapshot().keys).toEqual(['b', 'a']);
    favorites.toggle('b');
    expect(favorites.snapshot().keys).toEqual(['a']);
    jest.restoreAllMocks();
  });

  it('writes saves to device storage', async () => {
    const storage = AsyncStorage;
    favorites.toggle('kept');
    expect(JSON.parse((await storage.getItem('grihvasu.saved.v1')) ?? '{}')).toHaveProperty('kept');
  });

  it('brings saves back after the app is reopened', async () => {
    const storage = AsyncStorage;
    await storage.setItem('grihvasu.saved.v1', JSON.stringify({ x: 5, y: 9 }));
    await favorites.reopen();
    expect(favorites.snapshot().keys).toEqual(['y', 'x']);
  });

  it('keeps a save made before the stored list finished loading', async () => {
    const storage = AsyncStorage;
    await storage.setItem('grihvasu.saved.v1', JSON.stringify({ old: 5 }));
    const loaded = favorites.reopen();
    favorites.toggle('fresh');
    await loaded;
    expect(new Set(favorites.snapshot().keys)).toEqual(new Set(['old', 'fresh']));
  });
});

describe('resolveSaved', () => {
  it('turns each kind of key into something that opens a real page', () => {
    const services = [{ id: 21, name: 'Carpentry', blurb: 'Wood', image: 'x' }];
    expect(resolveSaved(design.id, services)).toMatchObject({ kind: 'design', path: '/room/design/[id]', id: design.id });
    expect(resolveSaved(idea.id, services)).toMatchObject({ kind: 'idea', path: '/item/[id]', title: idea.title });
    expect(resolveSaved(`aesthetic-${style.id}`, services)).toMatchObject({ kind: 'style', path: '/aesthetic/[id]' });
    expect(resolveSaved('service-21', services)).toMatchObject({ kind: 'service', path: '/service/[id]', title: 'Carpentry' });
  });

  it('skips keys whose item is gone, so nothing in the list is a dead link', () => {
    expect(resolveSaved('nothing-like-this', [])).toBeNull();
    expect(resolveSaved('service-999', [])).toBeNull();
    expect(resolveSaved('aesthetic-nope', [])).toBeNull();
  });

  it('groups by kind in a fixed order and puts designs together by room', () => {
    const services = [{ id: 21, name: 'Carpentry', blurb: 'Wood', image: 'x' }];
    const keys = ['service-21', idea.id, design.id];
    const sections = sectionsOf(keys.flatMap((k) => resolveSaved(k, services) ?? []));
    expect(sections.map((s) => s.kind)).toEqual(['design', 'idea', 'service']);
  });
});

describe('Saved screen', () => {
  it('shows a gentle empty state with a way to explore', async () => {
    await render(<SavedScreen />);
    expect(screen.getByText('Nothing saved yet')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Explore ideas'));
    expect(router.push).toHaveBeenLastCalledWith('/explore');
  });

  it('lists what was hearted under its own headings, and each card opens its page', async () => {
    favorites.toggle(idea.id);
    favorites.toggle(design.id);
    favorites.toggle(`aesthetic-${style.id}`);
    await render(<SavedScreen />);
    expect(screen.getByText('2 saved items'.replace('2', '3'))).toBeTruthy();
    for (const h of ['Room designs', 'Ideas and moodboards', 'Styles']) expect(screen.getAllByText(h).length).toBeGreaterThan(0);
    await fireEvent.press(screen.getByLabelText(new RegExp(`^${idea.title}`)));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/item/[id]', params: { id: idea.id } });
  });

  it('narrows to one kind from the chips and returns to All', async () => {
    favorites.toggle(idea.id);
    favorites.toggle(design.id);
    await render(<SavedScreen />);
    await fireEvent.press(screen.getByRole('button', { name: /^Room designs · 1/ }));
    expect(screen.queryByLabelText(new RegExp(`^${idea.title}`))).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: /^All · 2/ }));
    expect(screen.getByLabelText(new RegExp(`^${idea.title}`))).toBeTruthy();
  });

  it('removes an item with its heart, and the list updates', async () => {
    favorites.toggle(idea.id);
    await render(<SavedScreen />);
    await fireEvent.press(screen.getByLabelText('Remove from saved'));
    expect(screen.getByText('Nothing saved yet')).toBeTruthy();
    expect(favorites.snapshot().saved.has(idea.id)).toBe(false);
  });

  it('lists a saved service once the catalogue has loaded', async () => {
    favorites.toggle('service-21');
    await render(<SavedScreen />);
    expect(await screen.findByLabelText(/^Carpentry/)).toBeTruthy();
  });
});

describe('Saved screen: designs from the live library', () => {
  const { exploreService } = jest.requireMock('@/services/exploreService') as { exploreService: { get: jest.Mock } };
  const live = { id: 12, title: 'Scandinavian Reading Nook', categoryName: 'Living Room', coverImageUrl: 'https://img.example.com/a.jpg', styleTags: ['scandinavian'], images: [], summary: null, description: null };

  afterEach(() => exploreService.get.mockReset());

  it('lists a saved live design among the room designs and opens its page', async () => {
    exploreService.get.mockResolvedValue(live);
    favorites.toggle('api-12');
    await render(<SavedScreen />);
    await fireEvent.press(await screen.findByLabelText(/^Scandinavian Reading Nook/));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/design/[id]', params: { id: '12' } });
  });

  it('quietly drops a saved design that is no longer published, from the list and the saved count', async () => {
    const { ApiError } = jest.requireActual('@/services/apiClient');
    exploreService.get.mockRejectedValue(new ApiError('Not found', 404));
    favorites.toggle('api-12');
    favorites.toggle(idea.id);
    await render(<SavedScreen />);
    await screen.findByLabelText(new RegExp(`^${idea.title}`));
    await waitFor(() => expect(favorites.snapshot().keys).toEqual([idea.id]));
    expect(screen.queryByText(/Scandinavian/)).toBeNull();
  });
});
