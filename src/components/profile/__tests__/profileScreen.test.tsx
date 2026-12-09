import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import ProfileScreen from '@/app/(tabs)/profile';

jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn() } }));
jest.mock('expo-constants', () => ({ expoConfig: { version: '1.2.3' } }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(() => Promise.resolve()), selectionAsync: jest.fn(() => Promise.resolve()), ImpactFeedbackStyle: { Light: 'light' } }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@/components/layout/FloatingTabBar', () => ({ useTabBarSpace: () => 0 }));
jest.mock('@/components/layout/PageHeader', () => ({ PageHeader: () => null }));
jest.mock('@/hooks/useSupport', () => ({ useSupport: () => ({ open: jest.fn() }) }));
jest.mock('@/session/useSession', () => ({ useSession: () => ({ status: 'signedIn', user: { id: 4, fullName: 'Asha Rao', email: 'asha@example.com' }, signOut: jest.fn() }) }));

const mockPinned = { current: [] as { id: number; status: string; quotationStatus: string }[] };
jest.mock('@/hooks/useAccount', () => ({
  useProfile: () => ({ data: { fullName: 'Asha Rao', email: 'asha@example.com', phone: '+91 90000 00000', avatarUrl: null, createdAt: '2025-03-04T10:00:00Z' }, isError: false, isPending: false, refetch: jest.fn() }),
  useUnreadCount: () => ({ data: 2, refetch: jest.fn() }),
}));
jest.mock('@/hooks/useRequests', () => ({
  useIsOffline: () => false,
  useRequestCounts: () => ({ data: { byStatus: { PENDING_ASSIGNMENT: 1, PENDING: 1, CONFIRMED: 0, COMPLETED: 5, CANCELLED: 2 } }, refetch: jest.fn() }),
  usePinnedRequests: () => ({ data: { content: mockPinned.current }, refetch: jest.fn() }),
}));

beforeEach(() => {
  mockPinned.current = [];
  (router.push as jest.Mock).mockClear();
});

describe('Profile tab, signed in', () => {
  it('shows who is signed in with only the details the account has', async () => {
    await render(<ProfileScreen />);
    expect(screen.getByText('Asha Rao')).toBeTruthy();
    expect(screen.getByText('asha@example.com')).toBeTruthy();
    expect(screen.getByText('+91 90000 00000')).toBeTruthy();
    expect(screen.getByLabelText('Edit profile')).toBeTruthy();
  });

  it('shows real request counts, and they open My requests', async () => {
    await render(<ProfileScreen />);
    expect(screen.getByLabelText('Active requests: 2. Opens My requests')).toBeTruthy();
    expect(screen.getByLabelText('Completed requests: 5. Opens past requests')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Completed requests: 5. Opens past requests'));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/requests', params: expect.objectContaining({ tab: 'past' }) });
    await fireEvent.press(screen.getByLabelText('Active requests: 2. Opens My requests'));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/requests', params: expect.objectContaining({ tab: 'active' }) });
    await fireEvent.press(screen.getByLabelText('Saved items: 0. Opens Saved'));
    expect(router.push).toHaveBeenLastCalledWith('/saved');
  });

  it('shows no review banner unless a quotation is waiting, then names the count', async () => {
    await render(<ProfileScreen />);
    expect(screen.queryByText(/waiting for your review/)).toBeNull();
    mockPinned.current = [{ id: 9, status: 'PENDING', quotationStatus: 'SENT' }];
    await render(<ProfileScreen />);
    await fireEvent.press(screen.getByLabelText('1 quotation is waiting for your review'));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/requests', params: expect.objectContaining({ tab: 'active' }) });
  });

  it('groups the settings and keeps Log out and Delete account last', async () => {
    await render(<ProfileScreen />);
    for (const g of ['ACTIVITY', 'ACCOUNT', 'HELP AND SUPPORT']) expect(screen.getByText(g)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Notifications, 2 unread'));
    expect(router.push).toHaveBeenLastCalledWith('/notifications');
    await fireEvent.press(screen.getByLabelText('Change password'));
    expect(router.push).toHaveBeenLastCalledWith('/change-password');
    const labels = screen.getAllByRole('button').map((b) => String(b.props.accessibilityLabel));
    expect(labels.indexOf('Log out')).toBeGreaterThan(labels.indexOf('Help and support'));
    expect(labels.indexOf('Delete account')).toBeGreaterThan(labels.indexOf('Log out'));
  });

  it('opens the FAQ and shows Delete account as a quiet link after Log out', async () => {
    await render(<ProfileScreen />);
    await fireEvent.press(screen.getByLabelText('Frequently asked questions'));
    expect(router.push).toHaveBeenLastCalledWith('/faq');
    expect(screen.getByLabelText('Delete account')).toBeTruthy();
  });

  it('asks before logging out', async () => {
    await render(<ProfileScreen />);
    await fireEvent.press(screen.getByLabelText('Log out'));
    expect(screen.getByText('Log out of Grihvasu?')).toBeTruthy();
  });
});
