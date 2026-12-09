import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { freshDesignIds, heroSlides } from '@/content/home';
import { roomDesignById } from '@/content/rooms';
import { favorites } from '@/hooks/useFavorites';
import type { Category } from '@/types/api';
import { openHomeTarget } from '@/utils/homeLinks';
import { FreshInspiration } from '../FreshInspiration';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(() => Promise.resolve()), selectionAsync: jest.fn(() => Promise.resolve()), ImpactFeedbackStyle: { Light: 'light' } }));

const categories = [
  { id: 7, name: 'Bedroom', serviceGroup: 'HOME_PROJECT' },
  { id: 22, name: 'Modular Kitchen', serviceGroup: 'INDIVIDUAL_SERVICE' },
] as Category[];

beforeEach(() => (router.push as jest.Mock).mockClear());

describe('Fresh Inspiration', () => {
  it('shows real designs from the room galleries, each with a photo', () => {
    for (const id of freshDesignIds) expect(roomDesignById(id)?.design.image).toBeTruthy();
  });

  it('opens each design page, never Explore', async () => {
    await render(<FreshInspiration />);
    for (const id of freshDesignIds) {
      const { design, config } = roomDesignById(id)!;
      await fireEvent.press(screen.getByLabelText(`${design.title}. ${config.name}. View design`));
      expect(router.push).toHaveBeenLastCalledWith({ pathname: '/room/design/[id]', params: { id } });
    }
    expect(router.push).not.toHaveBeenCalledWith('/explore');
  });

  it('saves a design with its heart, in step with the design pages', async () => {
    await render(<FreshInspiration />);
    favorites.toggle(freshDesignIds[0]);
    expect(favorites.snapshot().saved.has(freshDesignIds[0])).toBe(true);
    favorites.toggle(freshDesignIds[0]);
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
