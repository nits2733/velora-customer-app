import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { strings } from '@/content/strings';
import { EmptyRequests } from '../states';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(() => Promise.resolve()), selectionAsync: jest.fn(() => Promise.resolve()), ImpactFeedbackStyle: { Light: 'light' } }));

const e = strings.requests.empty;

describe('EmptyRequests, signed in with no requests', () => {
  it('says nothing is here yet and offers Explore Services and Start a Home Project, with no login buttons', async () => {
    await render(<EmptyRequests tab="active" />);
    expect(screen.getByText('Nothing here just yet.')).toBeTruthy();
    expect(screen.getByText('Your service requests will appear here once you submit your first request.')).toBeTruthy();
    expect(screen.queryByLabelText(strings.guest.login)).toBeNull();
    expect(screen.queryByLabelText(strings.guest.register)).toBeNull();
    await fireEvent.press(screen.getByLabelText(e.browseServices));
    expect(router.push).toHaveBeenLastCalledWith('/services');
    await fireEvent.press(screen.getByLabelText(e.startProject));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/request/new', params: { service: 'full-home' } });
  });
});
