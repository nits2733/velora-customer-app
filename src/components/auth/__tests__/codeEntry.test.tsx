import { fireEvent, render, screen } from '@testing-library/react-native';
import VerifyLoginScreen from '@/app/verify-login';
import { authService } from '@/services/authService';
import { sessionStore } from '@/session/sessionStore';
import { strings } from '@/content/strings';

jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true }, useLocalSearchParams: () => ({ email: 'a@example.com' }) }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(() => Promise.resolve()), selectionAsync: jest.fn(() => Promise.resolve()), ImpactFeedbackStyle: { Light: 'light' } }));
jest.mock('expo-secure-store', () => ({ getItemAsync: jest.fn(), setItemAsync: jest.fn(), deleteItemAsync: jest.fn() }));
jest.mock('@/services/authService', () => ({ authService: { verifyLoginCode: jest.fn(() => Promise.resolve({ accessToken: 't', refreshToken: 'r', user: { id: 1, email: 'a@example.com', fullName: 'A' } })) } }));
jest.mock('@/session/sessionStore', () => ({ sessionStore: { signIn: jest.fn(() => Promise.resolve()) } }));

describe('emailed code entry', () => {
  it('submits the code as soon as the sixth digit lands, without a false "Enter the 6-digit code" error', async () => {
    await render(<VerifyLoginScreen />);
    await fireEvent.changeText(screen.getByLabelText(strings.auth.code), '869305');
    expect(authService.verifyLoginCode).toHaveBeenCalledWith('a@example.com', '869305');
    expect(sessionStore.signIn).toHaveBeenCalled();
    expect(screen.queryByText(strings.auth.errors.code)).toBeNull();
  });

  it('still asks for six digits when fewer are entered and Log in is pressed', async () => {
    await render(<VerifyLoginScreen />);
    await fireEvent.changeText(screen.getByLabelText(strings.auth.code), '8693');
    await fireEvent.press(screen.getByLabelText(strings.auth.loginCode.submit));
    expect(screen.getByText(strings.auth.errors.code)).toBeTruthy();
  });
});
