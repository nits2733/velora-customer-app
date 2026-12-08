import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { aestheticById } from '@/content/aesthetics';
import { aestheticStore } from '@/state/aestheticStore';
import type { Category } from '@/types/api';
import { roomApplications } from '@/utils/aestheticBrief';
import { FitSection, IntensityCompare, Process, RoomApplications } from '../AestheticSections';
import { MaterialBoard } from '../MaterialBoard';
import { Personaliser } from '../Personaliser';
import { PriceEstimator } from '../PriceEstimator';

jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(() => Promise.resolve()), selectionAsync: jest.fn(() => Promise.resolve()), ImpactFeedbackStyle: { Light: 'light' } }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn(), canGoBack: () => false } }));

const japandi = aestheticById('japandi')!;

describe('Is this your kind of home?', () => {
  it('shows what you would notice as short labels, with one good-fit line and one to consider', async () => {
    await render(<FitSection aesthetic={japandi} />);
    expect(screen.getByLabelText(/Warm wooden furniture\. TV units, wardrobes and tables/)).toBeTruthy();
    expect(screen.getAllByLabelText(/^Good fit\./)).toHaveLength(1);
    expect(screen.getAllByLabelText(/^Consider\./)).toHaveLength(1);
    expect(screen.queryByText('TV units, wardrobes and tables with natural-looking wood finishes.')).toBeNull();
    expect(screen.getByLabelText(/^Consider\. You prefer bold colours/)).toBeTruthy();
  });
});

describe('room applications', () => {
  const categories = [{ id: 7, name: 'Living Room', serviceGroup: 'HOME_PROJECT' } as Category];

  it('shows what each room could look like and links to a gallery only where one is worth browsing', async () => {
    await render(<RoomApplications aesthetic={japandi} categories={categories} />);
    expect(screen.getByText('Beige or cream seating · A simple wooden TV unit · Warm neutral walls')).toBeTruthy();
    expect(screen.queryByText('What this room could look like')).toBeNull();
    for (const app of roomApplications(japandi)) {
      const link = screen.queryByLabelText(`${app.exploreLabel}, ${app.count} designs`);
      expect(!!link).toBe(app.explorable);
    }
  });

  it('opens the room page with the style already chosen', async () => {
    await render(<RoomApplications aesthetic={japandi} categories={categories} />);
    const living = roomApplications(japandi).find((r) => r.room === 'Living Room')!;
    if (!living.explorable) return;
    await fireEvent.press(screen.getByLabelText(`${living.exploreLabel}, ${living.count} designs`));
    expect(router.push).toHaveBeenCalledWith({ pathname: '/room/[id]', params: { id: '7', style: living.style } });
  });
});

describe('the process', () => {
  it('has a step to confirm the design and scope before work starts', async () => {
    await render(<Process aesthetic={japandi} />);
    expect(screen.getByLabelText(/Step 6\. Confirm design and scope/)).toBeTruthy();
    expect(screen.getByLabelText(/Step 7\. Execution and handover/)).toBeTruthy();
  });
});

describe('material board', () => {
  it('explains a material, where it is used and how to get the look for less, and saves it on tap', async () => {
    const onToggle = jest.fn();
    await render(<MaterialBoard aesthetic={japandi} saved={[]} onToggle={onToggle} signedIn={false} />);
    await fireEvent.press(screen.getByLabelText(/^Wall finishes\./));
    expect(screen.getByText(/A decorative wall finish with a soft, cloudy/)).toBeTruthy();
    expect(screen.getByText('Where it is used')).toBeTruthy();
    expect(screen.getByText('Other ways to get this look')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText(/^Limewash-style finish\./));
    expect(onToggle).toHaveBeenCalledWith('walls:limewash');
  });

  it('says where the moodboard is kept', async () => {
    const guest = await render(<MaterialBoard aesthetic={japandi} saved={['wood:cedar']} onToggle={jest.fn()} signedIn={false} />);
    expect(screen.getByText('1 material saved')).toBeTruthy();
    expect(screen.getByText(/Saved on this device/)).toBeTruthy();
    await guest.unmount();
    await render(<MaterialBoard aesthetic={japandi} saved={['wood:cedar']} onToggle={jest.fn()} signedIn />);
    expect(screen.getByText(/Saved to your account/)).toBeTruthy();
  });
});

describe('the estimator follows the scope', () => {
  const props = { aesthetic: japandi, onScope: jest.fn(), onEstimate: jest.fn(), onPlan: jest.fn() };

  it('shows the package line by line, what is not included, and a figure for a complete home', async () => {
    await render(<PriceEstimator {...props} scope="whole-home" />);
    expect(screen.getByLabelText(/^Carpentry\. Defined fixed storage/)).toBeTruthy();
    expect(screen.getByText('Not automatically included')).toBeTruthy();
    expect(screen.getByText(/Loose sofas, beds and dining furniture/)).toBeTruthy();
    expect(screen.getByText('₹14,50,000')).toBeTruthy();
  });

  it('shows no figure for selected rooms or a specific job', async () => {
    const rooms = await render(<PriceEstimator {...props} scope="rooms" />);
    expect(screen.getByText('No estimate for a few rooms')).toBeTruthy();
    expect(screen.queryByText('₹14,50,000')).toBeNull();
    await rooms.unmount();
    await render(<PriceEstimator {...props} scope="work" />);
    expect(screen.getByText('No estimate for one piece of work')).toBeTruthy();
  });

  it('offers no figure for a style with no rate', async () => {
    await render(<PriceEstimator {...props} aesthetic={aestheticById('earthy')!} scope="whole-home" />);
    expect(screen.getByText(/has not set a rate for this style/)).toBeTruthy();
  });
});

describe('make it your own', () => {
  beforeEach(() => aestheticStore.reset());

  it('asks how closely to follow the look, in everyday words', async () => {
    await render(<Personaliser aesthetic={japandi} draft={aestheticStore.get('japandi')} onApply={jest.fn()} />);
    expect(screen.getByText('How closely would you like your home to follow this look?')).toBeTruthy();
    expect(screen.getByLabelText(/^A few Japandi touches\./)).toBeTruthy();
    expect(screen.getByLabelText(/^A complete Japandi look\./)).toBeTruthy();
  });

  it('follows a complete home with a button that says so', async () => {
    const onApply = jest.fn();
    await render(<Personaliser aesthetic={japandi} draft={aestheticStore.get('japandi')} onApply={onApply} />);
    await fireEvent.press(screen.getByText('Plan my complete Japandi home'));
    expect(onApply).toHaveBeenCalled();
  });

  it('for selected rooms waits for a room, then names the rooms and lets each have its own style', async () => {
    aestheticStore.setScope('japandi', 'rooms');
    const first = await render(<Personaliser aesthetic={japandi} draft={aestheticStore.get('japandi')} onApply={jest.fn()} />);
    expect(screen.getByText('No rooms chosen yet')).toBeTruthy();
    expect(screen.getByText('Choose a room to continue')).toBeTruthy();
    await first.unmount();

    aestheticStore.toggleRoom('japandi', 'Bedroom');
    aestheticStore.setRoomStyle('japandi', 'Bedroom', 'scandinavian');
    await render(<Personaliser aesthetic={japandi} draft={aestheticStore.get('japandi')} onApply={jest.fn()} />);
    expect(screen.getByText('Style for Bedroom')).toBeTruthy();
    expect(screen.getByText(/Bedroom \(Scandinavian\)/)).toBeTruthy();
    expect(screen.getByText('Plan 1 room in Japandi')).toBeTruthy();
  });
});

describe('the levels', () => {
  it('compares the three levels of Luxe, and not a style that has no taglines', async () => {
    const luxeView = await render(<IntensityCompare aesthetic={aestheticById('contemporary')!} />);
    expect(screen.getByLabelText('A touch of luxury. Premium details, minimal decoration.')).toBeTruthy();
    await luxeView.unmount();
    await render(<IntensityCompare aesthetic={japandi} />);
    expect(screen.queryByLabelText(/A balanced Japandi home./)).toBeNull();
  });
});
