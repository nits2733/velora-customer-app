import { fireEvent, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { LiveStyleIdeas } from '@/components/aesthetic/LiveStyleIdeas';
import { exploreService } from '@/services/exploreService';
import { renderWithQuery as render } from '@/testing/queryWrapper';
import { LiveRoomIdeas } from '../LiveRoomIdeas';

jest.mock('expo-router', () => ({ useFocusEffect: () => {}, router: { push: jest.fn() } }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(() => Promise.resolve()), selectionAsync: jest.fn(() => Promise.resolve()), ImpactFeedbackStyle: { Light: 'light' } }));
jest.mock('@/services/exploreService', () => ({ EXPLORE_PAGE_SIZE: 20, exploreService: { list: jest.fn(), styles: jest.fn() } }));

const list = exploreService.list as jest.Mock;
const styles = exploreService.styles as jest.Mock;
const design = (id: number, title: string) => ({ id, title, summary: null, categoryId: 3, categoryName: 'Kitchen', coverImageUrl: `https://res.cloudinary.com/x/image/upload/v1/velora/portfolio/${id}.jpg`, coverAspectRatio: 1.5, badge: null, styleTags: ['Japandi'], imageCount: 2, priceEstimate: null, createdAt: null });
const page = (content: unknown[], totalElements = content.length) => ({ content, page: 0, totalElements, last: true });

beforeEach(() => {
  (router.push as jest.Mock).mockClear();
  list.mockReset();
  styles.mockReset();
});

describe('live ideas on a room page', () => {
  it('asks for the room by category id and opens a design by its backend id', async () => {
    list.mockResolvedValue(page([design(24, 'Marble Island & Brass')]));
    await render(<LiveRoomIdeas categoryId={3} roomName="Kitchen" titled="Latest kitchen designs" />);
    await fireEvent.press(await screen.findByText('Marble Island & Brass'));
    expect(list).toHaveBeenCalledWith(expect.objectContaining({ category: 3, sortBy: 'curated' }), expect.anything());
    expect(router.push).toHaveBeenCalledWith({ pathname: '/design/[id]', params: { id: '24' } });
  });

  it('offers the rest in Explore when the room has more than shown', async () => {
    list.mockResolvedValue(page([design(24, 'A')], 40));
    await render(<LiveRoomIdeas categoryId={3} roomName="Kitchen" />);
    await fireEvent.press(await screen.findByText('See all 40 kitchen designs'));
    expect(router.push).toHaveBeenCalledWith({ pathname: '/explore', params: { room: 'Kitchen' } });
  });

  it('renders nothing for a room the admin has not published to', async () => {
    list.mockResolvedValue(page([]));
    await render(<LiveRoomIdeas categoryId={3} roomName="Kitchen" titled="Latest kitchen designs" />);
    await new Promise((r) => setTimeout(r, 30));
    expect(screen.queryByText('Latest kitchen designs')).toBeNull();
  });
});

describe('live ideas on a style page', () => {
  it('matches the style to a label the library uses, then lists its designs', async () => {
    styles.mockResolvedValue([{ name: 'Earthy & Organic', count: 2 }]);
    list.mockResolvedValue(page([design(60, 'Terracotta Sunroom')]));
    await render(<LiveStyleIdeas short="Earthy" />);
    expect(await screen.findByText('Terracotta Sunroom')).toBeTruthy();
    expect(list).toHaveBeenCalledWith(expect.objectContaining({ styles: ['Earthy & Organic'] }), expect.anything());
  });

  it('shows nothing when no published style matches', async () => {
    styles.mockResolvedValue([{ name: 'Classic', count: 6 }]);
    await render(<LiveStyleIdeas short="Japandi" />);
    await new Promise((r) => setTimeout(r, 30));
    expect(screen.queryByText('Japandi designs')).toBeNull();
    expect(list).not.toHaveBeenCalled();
  });
});
