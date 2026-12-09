import { render, screen } from '@testing-library/react-native';
import { strings } from '@/content/strings';
import { presentRequest } from '@/utils/requestState';
import { StatusHero } from '../StatusHero';

type Input = Parameters<typeof presentRequest>[0];
const hero = async (input: Partial<Input> & Pick<Input, 'status'>, urgent = false) =>
  render(<StatusHero title="Painting" state={presentRequest({ quotationStatus: null, reviewed: false, ...input })} urgent={urgent} />);

describe('StatusHero', () => {
  it('says the status and what it means, and names every step', async () => {
    await hero({ status: 'PENDING_ASSIGNMENT' });
    expect(screen.getByText('Assigning your professional')).toBeTruthy();
    expect(screen.getByText(strings.detail.hero.finding)).toBeTruthy();
    for (const name of ['Submitted', 'Assigned', 'Confirmed', 'Completed']) expect(screen.getByText(name)).toBeTruthy();
    expect(screen.getByLabelText('Step 1 of 4, submitted')).toBeTruthy();
  });

  it('quotation ready tells the customer nothing starts until they approve', async () => {
    await hero({ status: 'PENDING', quotationStatus: 'SENT' });
    expect(screen.getByText(strings.detail.hero.quote_ready)).toBeTruthy();
  });

  it('cancelled has no stepper and no invented next step', async () => {
    await hero({ status: 'CANCELLED' });
    expect(screen.getByText(strings.detail.hero.cancelled)).toBeTruthy();
    expect(screen.queryByLabelText(/^Step \d of 4/)).toBeNull();
  });

  it('flags an urgent request', async () => {
    await hero({ status: 'PENDING_ASSIGNMENT' }, true);
    expect(screen.getByText('URGENT')).toBeTruthy();
  });
});
