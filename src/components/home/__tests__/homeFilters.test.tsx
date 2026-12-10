import { fireEvent,  screen } from '@testing-library/react-native';
import { renderWithQuery as render } from '@/testing/queryWrapper';
import { router } from 'expo-router';
import HomeScreen from '@/app/(tabs)/index';
import type { Category } from '@/types/api';

jest.mock('expo-router', () => ({ useFocusEffect: () => {}, router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true } }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 24, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(() => Promise.resolve()), selectionAsync: jest.fn(() => Promise.resolve()), ImpactFeedbackStyle: { Light: 'light' } }));
jest.mock('expo-linear-gradient', () => ({ LinearGradient: 'LinearGradient' }));
jest.mock('@/components/home/BeforeAfter', () => ({ BeforeAfter: () => null }));
jest.mock('@/components/layout/TopBar', () => ({ TopBar: () => null }));
jest.mock('@/components/layout/FloatingTabBar', () => ({ useTabBarSpace: () => 0 }));
jest.mock('@/session/useSession', () => ({ useSession: () => ({ user: { fullName: 'Nitish Kumar' }, status: 'signedIn' }) }));
jest.mock('@/services/categoryService', () => ({
  categoryService: { list: jest.fn(() => Promise.resolve([{ id: 7, name: 'Kitchen', serviceGroup: 'HOME_PROJECT' }] as Category[])) },
}));

beforeEach(() => (router.push as jest.Mock).mockClear());

describe('Home filter button', () => {
  it('opens the filter sheet on Home with one tap and does not leave for Explore', async () => {
    await render(<HomeScreen />);
    expect(screen.queryByText('Show results')).toBeNull();
    await fireEvent.press(screen.getByLabelText('Filters'));
    expect(screen.getByText('Show results')).toBeTruthy();
    expect(router.push).not.toHaveBeenCalled();
  });

  it('takes the chosen filters to Explore only when you ask for results', async () => {
    await render(<HomeScreen />);
    await fireEvent.press(screen.getByLabelText('Filters'));
    await fireEvent.press(screen.getByText('Japandi'));
    await fireEvent.press(screen.getByLabelText('Show results'));
    expect(router.push).toHaveBeenCalledTimes(1);
    expect(router.push).toHaveBeenCalledWith({ pathname: '/explore', params: { style: 'Japandi', tag: '', apply: expect.stringMatching(/^\d+$/) } });
  });

  it('greets by the real first name', async () => {
    await render(<HomeScreen />);
    expect(screen.getByText(/Nitish/)).toBeTruthy();
    expect(screen.queryByText(/Kumar/)).toBeNull();
  });
});
