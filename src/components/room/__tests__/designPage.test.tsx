import { act, fireEvent,  screen } from '@testing-library/react-native';
import { renderWithQuery as render } from '@/testing/queryWrapper';
import { router } from 'expo-router';
import RoomDesignScreen from '@/app/room/design/[id]';
import { editorialFor } from '@/content/rooms/editorial';
import { roomDesignById } from '@/content/rooms';
import { briefStore } from '@/state/briefStore';
import { favorites } from '@/hooks/useFavorites';
import { cropAround, optimizedImage } from '@/utils/cloudinary';
import { elementInBrief, elementOutOfBriefPatch, elementToBriefPatch } from '@/utils/roomBrief';

let mockId = 'kitchen-marble-island';
jest.mock('expo-router', () => ({ useFocusEffect: () => {},
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), canGoBack: () => true },
  useLocalSearchParams: () => ({ id: mockId }),
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(() => Promise.resolve()), selectionAsync: jest.fn(() => Promise.resolve()), ImpactFeedbackStyle: { Light: 'light' } }));
jest.mock('@/services/categoryService', () => ({ categoryService: { list: jest.fn(() => Promise.resolve([{ id: 3, name: 'Kitchen', serviceGroup: 'HOME_PROJECT' }])) } }));

const IMG = 'https://res.cloudinary.com/demo/image/upload/v1/velora/kitchen.jpg';

beforeEach(() => {
  mockId = 'kitchen-marble-island';
  briefStore.clear('full-home');
});

describe('cropAround', () => {
  it('cuts a Cloudinary photo around a point, then delivers it at the requested width', () => {
    expect(cropAround(IMG, { x: 0.5, y: 0.5, zoom: 2, width: 300 })).toBe(
      'https://res.cloudinary.com/demo/image/upload/c_crop,g_xy_center,x_0.500,y_0.500,w_0.500,h_0.500/f_auto,q_auto,w_600/v1/velora/kitchen.jpg',
    );
  });
  it('keeps the crop inside the photo near an edge', () => {
    expect(cropAround(IMG, { x: 0.02, y: 0.99, zoom: 2, width: 100 })).toContain('x_0.250,y_0.750');
  });
  it('cuts an Unsplash photo around a focal point and sizes it', () => {
    expect(cropAround('https://images.unsplash.com/photo-1?auto=format&w=100', { x: 0.3, y: 0.5, zoom: 2.5, width: 250 })).toBe(
      'https://images.unsplash.com/photo-1?auto=format&fit=crop&crop=focalpoint&fp-x=0.3&fp-y=0.5&fp-z=2.5&q=75&w=500&h=339',
    );
  });
  it('is not re-processed when it is shown', () => {
    const crop = cropAround('https://images.unsplash.com/photo-1', { x: 0.3, y: 0.5, zoom: 2, width: 250 });
    expect(optimizedImage(crop, { width: 250, height: 170 })).toBe(crop);
  });
  it('returns other sources unchanged', () => {
    expect(cropAround('https://example.com/a.jpg', { x: 0.5, y: 0.5, zoom: 2, width: 100 })).toBe('https://example.com/a.jpg');
  });
});

describe('element out of brief', () => {
  it('undoes elementToBriefPatch for the same element and leaves other lines alone', () => {
    const { config } = roomDesignById('kitchen-marble-island')!;
    let brief = briefStore.get('full-home');
    brief = { ...brief, ...elementToBriefPatch(config, brief, 'islands') };
    brief = { ...brief, ...elementToBriefPatch(config, brief, 'lighting') };
    expect(elementInBrief(config, brief, 'islands')).toBe(true);
    brief = { ...brief, ...elementOutOfBriefPatch(config, brief, 'islands') };
    expect(elementInBrief(config, brief, 'islands')).toBe(false);
    expect(elementInBrief(config, brief, 'lighting')).toBe(true);
  });
});

describe('editorial design page', () => {
  it('has hand-written content for Marble Island: three moments and pins that name real elements', () => {
    const { design, config } = roomDesignById('kitchen-marble-island')!;
    const ed = editorialFor(design.id)!;
    expect(ed.story).toHaveLength(3);
    expect(ed.hotspots.length).toBeGreaterThanOrEqual(5);
    for (const h of ed.hotspots) {
      expect(h.x).toBeGreaterThan(0);
      expect(h.x).toBeLessThan(1);
      expect(h.y).toBeGreaterThan(0);
      expect(h.y).toBeLessThan(1);
      if (h.element) expect(config.elements.some((e) => e.id === h.element)).toBe(true);
    }
    expect(design.image).toBeTruthy();
    // Every element tile gets a close-up of the photo, never a bare icon.
    for (const e of design.elements) expect(ed.hotspots.some((h) => h.element === e)).toBe(true);
  });

  // Every element tile gets a photo: a pin on the main photo, or a tile photo for something the main photo does not show.
  it.each(['kitchen-marble-island', 'living-arc-lamp', 'bathroom-spa-travertine'])('%s: three moments, in-photo pins, and a photo for every element', (id) => {
    const { design, config } = roomDesignById(id)!;
    const ed = editorialFor(id)!;
    expect(ed.story).toHaveLength(3);
    expect(design.image).toBeTruthy();
    for (const h of ed.hotspots) {
      expect(h.x).toBeGreaterThan(0);
      expect(h.x).toBeLessThan(1);
      expect(h.y).toBeGreaterThan(0);
      expect(h.y).toBeLessThan(1);
      if (h.element) expect(config.elements.some((e) => e.id === h.element)).toBe(true);
    }
    for (const e of design.elements) expect(ed.hotspots.some((h) => h.element === e) || !!ed.elementPhotos?.[e]).toBe(true);
  });

  it('shows the Earthy Lounge story and pins', async () => {
    mockId = 'living-arc-lamp';
    await render(<RoomDesignScreen />);
    expect(screen.getByText('Seating that flexes')).toBeTruthy();
    expect(screen.getByText('Explore the details')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText(/^Arc brass lamp, detail 3/));
    expect(screen.getByText(/lights the seating from above/)).toBeTruthy();
    await fireEvent.press(screen.getAllByLabelText('Add to my brief')[0]);
    expect(screen.getByLabelText('Added to my brief')).toBeTruthy();
  });

  it('shows the hero, the story and the details photo', async () => {
    await render(<RoomDesignScreen />);
    expect(screen.getByText('Marble Island & Brass')).toBeTruthy();
    expect(screen.getByText('One island to gather around')).toBeTruthy();
    expect(screen.getByText('Explore the details')).toBeTruthy();
    expect(screen.getByText('Design palette')).toBeTruthy();
    expect(screen.getByText('Bring this look into your home')).toBeTruthy();
  });

  it('opens one pin at a time and adds and removes its element from the brief', async () => {
    await render(<RoomDesignScreen />);
    await fireEvent.press(screen.getByLabelText(/^Statement island, detail 1/));
    expect(screen.getByText('Why it is here: It gives you a prep surface, a place to eat and storage in one piece.')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText(/^Cabinet shutters, detail 3/));
    expect(screen.queryByText(/prep surface/)).toBeNull();
    expect(screen.getByText(/A calm, classic face/)).toBeTruthy();

    await fireEvent.press(screen.getByLabelText(/^Statement island, detail 1/));
    await fireEvent.press(screen.getAllByLabelText('Add to my brief')[0]);
    expect(briefStore.get('full-home').roomWork).not.toEqual({});
    const { config } = roomDesignById('kitchen-marble-island')!;
    expect(elementInBrief(config, briefStore.get('full-home'), 'islands')).toBe(true);
    await fireEvent.press(screen.getByLabelText('Added to my brief'));
    expect(elementInBrief(config, briefStore.get('full-home'), 'islands')).toBe(false);
  });

  it('uses the design and saves it from the conversion block', async () => {
    await render(<RoomDesignScreen />);
    await fireEvent.press(screen.getByLabelText('Use this design for my kitchen'));
    expect(briefStore.get('full-home').designs).toContain('kitchen-marble-island');
    expect(screen.getByLabelText('Continue planning')).toBeTruthy();
    await act(async () => favorites.toggle('kitchen-marble-island'));
    expect(favorites.snapshot().saved.has('kitchen-marble-island')).toBe(true);
    await act(async () => favorites.toggle('kitchen-marble-island'));
  });

  it('shows a floating brief summary only once something is added, and opens the planner', async () => {
    await render(<RoomDesignScreen />);
    expect(screen.queryByLabelText(/^My Design Brief/)).toBeNull();
    await fireEvent.press(screen.getByLabelText('Use this design for my kitchen'));
    await fireEvent.press(screen.getAllByLabelText('Add to my brief')[0]);
    const bar = screen.getByLabelText('My Design Brief, 1 design · 1 part. Continue planning');
    await fireEvent.press(bar);
    expect(router.push).toHaveBeenLastCalledWith(expect.objectContaining({ pathname: '/request/new' }));
  });

  it('still reads as a full page for a design with no hand-written content, without the pins', async () => {
    mockId = 'kitchen-u-scandi';
    expect(editorialFor(mockId)).toBeUndefined();
    await render(<RoomDesignScreen />);
    const { design } = roomDesignById(mockId)!;
    expect(screen.getByText(design.title)).toBeTruthy();
    expect(screen.getByText(design.special[0])).toBeTruthy();
    expect(screen.queryByText('Explore the details')).toBeNull();
    expect(screen.getByText('Design palette')).toBeTruthy();
    expect(router.push).not.toHaveBeenCalledWith('/explore');
  });
});
