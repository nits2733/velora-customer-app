import { fireEvent,  screen } from '@testing-library/react-native';
import { renderWithQuery as render } from '@/testing/queryWrapper';
import { router } from 'expo-router';
import ServicesScreen from '@/app/(tabs)/services';
import type { Category } from '@/types/api';

jest.mock('expo-router', () => ({ useFocusEffect: () => {}, router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true }, useLocalSearchParams: () => ({}) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(() => Promise.resolve()), selectionAsync: jest.fn(() => Promise.resolve()), ImpactFeedbackStyle: { Light: 'light' } }));
jest.mock('expo-linear-gradient', () => ({ LinearGradient: 'LinearGradient' }));
jest.mock('@/components/layout/TopBar', () => ({ TopBar: () => null }));
jest.mock('@/components/layout/FloatingTabBar', () => ({ useTabBarSpace: () => 0 }));
jest.mock('@/hooks/useTopPad', () => ({ useTopPad: () => 0 }));

const names = ['Modular Kitchen', 'Painting', 'Plumbing', 'Electrical', 'Carpentry', 'False Ceiling'];
const mockCategories = [
  { id: 7, name: 'Kitchen', serviceGroup: 'HOME_PROJECT' },
  ...names.map((name, i) => ({ id: 20 + i, name, serviceGroup: 'INDIVIDUAL_SERVICE', description: 'Installation' })),
] as Category[];
jest.mock('@/services/categoryService', () => ({ categoryService: { list: jest.fn(() => Promise.resolve(mockCategories)) } }));

beforeEach(() => (router.push as jest.Mock).mockClear());

type Node = { children?: (Node | string)[] | null; props?: Record<string, unknown> };
function readable(node: Node | string | null | (Node | string)[]): string[] {
  if (node == null) return [];
  if (typeof node === 'string') return [node];
  if (Array.isArray(node)) return node.flatMap(readable);
  const label = typeof node.props?.accessibilityLabel === 'string' ? [node.props.accessibilityLabel] : [];
  return [...label, ...(node.children ?? []).flatMap(readable)];
}
const idOf = (name: string) => mockCategories.find((c) => c.name === name)!.id;

const tiles = () => screen.getAllByLabelText(/^(Painting|Plumbing|Electrical|Carpentry|False Ceiling|Modular Kitchen)\. /);
const tileNames = () => tiles().map((n) => String(n.props.accessibilityLabel).split('.')[0]);

describe('Services page', () => {
  it('opens with a short hero, search and the managed promise', async () => {
    await render(<ServicesScreen />);
    expect(await screen.findByText("Your home deserves better. We've got it covered.")).toBeTruthy();
    expect(screen.getByText('HOME SERVICES, MADE SIMPLE')).toBeTruthy();
    expect(screen.getByLabelText('Search services')).toBeTruthy();
    expect(screen.getByText('One request. Professional assignment. Supervisor-led quality verification.')).toBeTruthy();
  });

  it('has one discovery area with two modes and no second navigation row', async () => {
    await render(<ServicesScreen />);
    await screen.findByText('Find the right service');
    await screen.findAllByLabelText(/^Plumbing\. /); // the live categories arrive after the page itself
    expect(screen.getByRole('tab', { name: /^Individual Services./ })).toBeTruthy();
    expect(screen.getByRole('tab', { name: /^Full Home Services./ })).toBeTruthy();
    for (const gone of ['All Services', 'Renovation', 'Kitchens & Wardrobes', 'Painting & Finishes', 'Furniture & Joinery', 'Bathrooms & Essential Works'])
      expect(screen.queryByText(gone)).toBeNull();
  });

  it('shows the six individual services as image-led cards in a fixed order, Plumbing included', async () => {
    await render(<ServicesScreen />);
    await screen.findByText('Find the right service');
    await screen.findAllByLabelText(/^Plumbing\. /); // the live categories arrive after the page itself
    expect(tileNames()).toEqual(['Painting', 'Plumbing', 'Electrical', 'Carpentry', 'False Ceiling', 'Modular Kitchen']);
  });

  it('opens a service from its card', async () => {
    await render(<ServicesScreen />);
    await screen.findByText('Find the right service');
    await screen.findAllByLabelText(/^Plumbing\. /); // the live categories arrive after the page itself
    await fireEvent.press(screen.getByLabelText(/^Plumbing\. /));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/service/[id]', params: { id: String(idOf('Plumbing')) } });
  });

  it('switches to full home projects: a complete renovation, Kitchen Makeover and Quick Refresh', async () => {
    await render(<ServicesScreen />);
    await fireEvent.press(await screen.findByRole('tab', { name: /^Full Home Services./ }));
    expect(screen.getByText('Popular Home Projects')).toBeTruthy();
    expect(screen.getByLabelText(/^Home Renovation\./)).toBeTruthy();
    expect(screen.getByLabelText(/^Kitchen Makeover\./)).toBeTruthy();
    expect(screen.getByLabelText(/^Quick Refresh\./)).toBeTruthy();
    expect(screen.queryByLabelText(/^Plumbing\. /)).toBeNull();
    await fireEvent.press(screen.getByLabelText('Start a Home Project'));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/request/new', params: { service: 'full-home' } });
    await fireEvent.press(screen.getByLabelText(/^Kitchen Makeover\./));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/service/[id]', params: { id: String(idOf('Modular Kitchen')) } });
  });

  it('the bridge card under the services switches to home projects', async () => {
    await render(<ServicesScreen />);
    await fireEvent.press(await screen.findByLabelText(/Planning more than one job\?/));
    expect(screen.getByLabelText(/^Kitchen Makeover\./)).toBeTruthy();
  });

  it('finds Electrical for "fan installation" and Modular Kitchen plus the full home project for "kitchen renovation"', async () => {
    await render(<ServicesScreen />);
    const box = await screen.findByLabelText('Search services');
    await fireEvent.changeText(box, 'fan installation');
    expect(tileNames()).toEqual(['Electrical']);
    await fireEvent.changeText(box, 'kitchen renovation');
    expect(tileNames()).toEqual(['Modular Kitchen']);
    expect(screen.getByLabelText(/^Full Home Renovation\./)).toBeTruthy();
    await fireEvent.changeText(box, 'zzzz');
    expect(screen.getByText('No services match')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Show all services'));
    expect(tileNames()).toHaveLength(6);
  });

  it('opens Full Home Renovation from a search match', async () => {
    await render(<ServicesScreen />);
    await fireEvent.changeText(await screen.findByLabelText('Search services'), 'renovation');
    await fireEvent.press(screen.getByLabelText(/^Full Home Renovation\./));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/service/[id]', params: { id: 'full-home' } });
  });

  it('combines trust and process: three things Grihvasu does, then four steps and the quotation note', async () => {
    await render(<ServicesScreen />);
    await screen.findByText('Find the right service');
    await screen.findAllByLabelText(/^Plumbing\. /); // the live categories arrive after the page itself
    expect(screen.getByText("You don't manage the professionals. We do.")).toBeTruthy();
    for (const l of ['We assign the professional', 'We verify the work', 'We coordinate the experience']) expect(screen.getByText(l)).toBeTruthy();
    expect(screen.getAllByLabelText(/^Step \d\./)).toHaveLength(4);
    expect(screen.getByLabelText(/^Step 4\. Quality is verified/)).toBeTruthy();
    expect(screen.getByLabelText(/^Step 2. Get your quotation. We review your requirements, assign a suitable professional/)).toBeTruthy();
    expect(screen.getByText(/No work begins until you approve the quotation/)).toBeTruthy();
  });

  it('has six FAQs that each expand and collapse', async () => {
    await render(<ServicesScreen />);
    await screen.findByText('Frequently asked questions');
    const qs = ['How much will my project cost?', 'Can I decline the quotation?', 'Who assigns the professional?', 'Does Grihvasu supervise the work?', "What if I'm unhappy with the work?", 'Can I request multiple services?'];
    expect(screen.queryByText(/Grihvasu does\./)).toBeNull();
    const open = (q: string) => screen.getByLabelText(q).props.accessibilityState.expanded as boolean;
    for (const q of qs) {
      await fireEvent.press(screen.getByLabelText(q));
      expect(open(q)).toBe(true);
      await fireEvent.press(screen.getByLabelText(q));
      expect(open(q)).toBe(false);
    }
    await fireEvent.press(screen.getByLabelText('Who assigns the professional?'));
    expect(screen.getByText(/Grihvasu does./)).toBeTruthy();
  });

  it('offers every service as a shortcut, and a shortcut searches', async () => {
    await render(<ServicesScreen />);
    await screen.findByText('Find the right service');
    await screen.findAllByLabelText(/^Plumbing\. /); // the live categories arrive after the page itself
    for (const n of names) expect(screen.getByLabelText(`Search ${n}`)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Search Electrical'));
    expect(tileNames()).toEqual(['Electrical']);
  });

  it('ends with one primary action and one quiet alternative', async () => {
    await render(<ServicesScreen />);
    await screen.findByText("Let's make your home better.");
    expect(screen.getAllByLabelText('Request a Service').length).toBeGreaterThan(0);
    await fireEvent.press(screen.getByLabelText('Explore Home Projects'));
    expect(screen.getByLabelText(/^Kitchen Makeover\./)).toBeTruthy();
  });

  it('makes no unsupported claims and leaves design inspiration to Explore', async () => {
    const tree = await render(<ServicesScreen />);
    await screen.findByText("Let's make your home better.");
    const text = readable(tree.toJSON() as Node).join(' \n ');
    expect(text).not.toMatch(/escrow|3d|complimentary|warranty|guarantee|verified professional|get matched|book a specialist|velora|design ideas/i);
    expect(text).not.toMatch(/(^|[^-\w])free\b/i);
  });
});
