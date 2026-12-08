import { fireEvent, render, screen } from '@testing-library/react-native';
import type { FAQItem } from '@/types/content';
import { FAQAccordion } from '../FAQAccordion';

jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(() => Promise.resolve()), selectionAsync: jest.fn(() => Promise.resolve()), ImpactFeedbackStyle: { Light: 'light' } }));

const items: FAQItem[] = Array.from({ length: 7 }, (_, i) => ({ id: `q${i + 1}`, question: `Question ${i + 1}?`, answer: `Answer ${i + 1}.` }));

describe('FAQ accordion', () => {
  it('shows every question when there is no limit, and no button', async () => {
    await render(<FAQAccordion items={items} />);
    for (const q of items) expect(screen.getByText(q.question)).toBeTruthy();
    expect(screen.queryByText(/Show all/)).toBeNull();
  });

  it('with a limit shows only the first questions and a button that shows the rest', async () => {
    await render(<FAQAccordion items={items} limit={4} />);
    expect(screen.getByText('Question 4?')).toBeTruthy();
    expect(screen.queryByText('Question 5?')).toBeNull();
    await fireEvent.press(screen.getByText('Show all 7 questions'));
    expect(screen.getByText('Question 7?')).toBeTruthy();
    expect(screen.queryByText(/Show all/)).toBeNull();
  });

  it('shows no button when the limit is not smaller than the list', async () => {
    await render(<FAQAccordion items={items.slice(0, 3)} limit={4} />);
    expect(screen.queryByText(/Show all/)).toBeNull();
  });

  it('still opens an answer when tapped', async () => {
    await render(<FAQAccordion items={items} limit={4} />);
    await fireEvent.press(screen.getByText('Question 2?'));
    expect(screen.getByText('Answer 2.')).toBeTruthy();
  });
});
