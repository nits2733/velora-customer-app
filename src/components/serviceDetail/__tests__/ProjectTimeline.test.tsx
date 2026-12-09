import { render, screen } from '@testing-library/react-native';
import { ProjectTimeline, REQUEST_STAGES } from '../ServiceSections';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(() => Promise.resolve()), selectionAsync: jest.fn(() => Promise.resolve()), ImpactFeedbackStyle: { Light: 'light' } }));

describe('How it works', () => {
  it('has four stages that follow the managed request flow', () => {
    expect(REQUEST_STAGES.map((s) => s.title)).toEqual(['Share your request', 'Grihvasu plans it', 'You decide', 'We deliver']);
  });

  it('never suggests the customer picks a professional or that a quotation is a commitment', () => {
    const text = REQUEST_STAGES.map((s) => s.body).join(' ');
    expect(text).toMatch(/assign a suitable professional/);
    expect(text).toMatch(/accept or decline/);
    expect(text).not.toMatch(/choose a professional|pick a professional/i);
  });

  it('shows each stage with its step number, title and one line', async () => {
    await render(<ProjectTimeline />);
    expect(screen.getByText('From request to handover')).toBeTruthy();
    for (const [i, stage] of REQUEST_STAGES.entries()) {
      expect(screen.getByLabelText(`Step ${i + 1}. ${stage.title}. ${stage.body}`)).toBeTruthy();
      expect(screen.getByText(`Step ${i + 1}`)).toBeTruthy();
    }
  });
});
