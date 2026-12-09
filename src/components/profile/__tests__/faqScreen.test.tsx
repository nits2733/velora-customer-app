import { fireEvent, render, screen } from '@testing-library/react-native';
import FaqScreen from '@/app/faq';
import { faqs } from '@/content/marketing';

jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true } }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(() => Promise.resolve()), selectionAsync: jest.fn(() => Promise.resolve()), ImpactFeedbackStyle: { Light: 'light' } }));
const mockOpen = jest.fn();
jest.mock('@/hooks/useSupport', () => ({ useSupport: () => ({ open: mockOpen }) }));

describe('FAQ screen', () => {
  it('lists every question, expands an answer, and offers support', async () => {
    await render(<FaqScreen />);
    for (const f of faqs) expect(screen.getByLabelText(f.question)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText(faqs[0].question));
    expect(screen.getByText(faqs[0].answer)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Contact support'));
    expect(mockOpen).toHaveBeenCalledWith('faq');
  });
});
