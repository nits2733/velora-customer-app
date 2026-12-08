import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { solutionById, solutions } from '@/content/solutions';
import { pickPhotos } from '@/services/uploadService';
import { briefStore } from '@/state/briefStore';
import { solutionStore } from '@/state/solutionStore';
import type { Category } from '@/types/api';
import { designsForRoom, firstSentence } from '@/utils/solutionBrief';
import { IdeaGrid, ProblemBlock, RelatedServices, RoomExamples, SolutionPlanner } from '../SolutionSections';
import { SolutionsSection } from '../SolutionsSection';

jest.mock('expo-haptics', () => ({ impactAsync: jest.fn(() => Promise.resolve()), selectionAsync: jest.fn(() => Promise.resolve()), ImpactFeedbackStyle: { Light: 'light' } }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn(), canGoBack: () => false } }));
jest.mock('expo-linear-gradient', () => ({ LinearGradient: 'LinearGradient' }));
jest.mock('@/services/uploadService', () => ({ MAX_PHOTOS: 6, pickPhotos: jest.fn() }));

const storage = solutionById('storage')!;
const small = solutionById('small-home')!;
const categories = [
  { id: 7, name: 'Bedroom', serviceGroup: 'HOME_PROJECT' },
  { id: 21, name: 'Carpentry', serviceGroup: 'INDIVIDUAL_SERVICE' },
  { id: 22, name: 'Modular Kitchen', serviceGroup: 'INDIVIDUAL_SERVICE' },
] as Category[];

beforeEach(() => {
  solutionStore.reset();
  briefStore.clear('full-home');
  (router.push as jest.Mock).mockClear();
  (pickPhotos as jest.Mock).mockReset();
});

describe('Ideas for Every Home on Home', () => {
  it('shows only the featured solution, over its photo, with no grid of other cards', async () => {
    await render(<SolutionsSection />);
    expect(screen.getByText('Small Home, Smarter Living')).toBeTruthy();
    expect(screen.getByText(/Make your home feel more spacious without needing more square footage/)).toBeTruthy();
    for (const s of solutions.filter((x) => x.id !== 'small-home')) expect(screen.queryByText(s.title)).toBeNull();
  });

  it('opens a dedicated solution page, never the generic Explore page', async () => {
    await render(<SolutionsSection />);
    await fireEvent.press(screen.getByLabelText(/^Small Home, Smarter Living\. /));
    expect(router.push).toHaveBeenCalledWith({ pathname: '/solution/[id]', params: { id: 'small-home' } });
    expect(router.push).not.toHaveBeenCalledWith('/explore');
  });

  it('shows no statistics or design counts', async () => {
    await render(<SolutionsSection />);
    expect(screen.queryByText(/Practical Layout Plans|Lookbook|\d+ Ideas/i)).toBeNull();
    expect(screen.getByText('Explore this solution')).toBeTruthy();
  });
});

describe('a solution page', () => {
  it('opens with situations the customer will recognise, then ideas that say what they do', async () => {
    const onViewIdeas = jest.fn();
    await render(
      <>
        <ProblemBlock solution={small} />
        <IdeaGrid solution={small} onViewIdeas={onViewIdeas} />
      </>,
    );
    expect(screen.getByLabelText(/^Cramped layouts\. /)).toBeTruthy();
    expect(screen.getByLabelText(/^Foldable and multifunctional furniture\. Make one piece of furniture serve several purposes/)).toBeTruthy();
    expect(screen.getAllByText('View ideas →')).toHaveLength(small.ideas.length);
    await fireEvent.press(screen.getByLabelText(`View ideas for ${small.ideas[0].title}`));
    expect(onViewIdeas).toHaveBeenCalled();
  });

  it('shows what each room gets, ideas to explore, and real designs with a line on what each is', async () => {
    await render(<RoomExamples solution={small} categories={categories} attached={[]} />);
    expect(screen.getAllByText('Ideas to explore').length).toBe(small.rooms.length);
    expect(screen.getByText('Floor-to-ceiling wardrobes.')).toBeTruthy();
    const design = designsForRoom(small, 'Living Room')[0];
    expect(screen.getAllByText(firstSentence(design.about)).length).toBeGreaterThan(0);
  });

  it('adds a design to the plan with the button or the heart, and shows it as added', async () => {
    const design = designsForRoom(storage, 'Bedroom')[0];
    const onToggled = jest.fn();
    const view = await render(<RoomExamples solution={storage} categories={categories} attached={[]} onToggled={onToggled} />);
    await fireEvent.press(screen.getByLabelText(`${design.title}. View details`));
    expect(router.push).toHaveBeenCalledWith({ pathname: '/room/design/[id]', params: { id: design.id } });
    expect(screen.getAllByText('Use as Reference').length).toBeGreaterThan(0);
    await fireEvent.press(screen.getAllByLabelText(`Add ${design.title} to your plan as a reference`)[0]);
    expect(solutionStore.get('storage').designs).toEqual([design.id]);
    expect(onToggled).toHaveBeenCalledWith(design, true);
    await fireEvent.press(screen.getAllByLabelText(`Save ${design.title} to My Plan`)[0]);
    expect(solutionStore.get('storage').designs).toEqual([]);
    await view.unmount();

    await render(<RoomExamples solution={storage} categories={categories} attached={[design.id]} />);
    expect(screen.getAllByText('Added to My Plan').length).toBeGreaterThan(0);
    expect(screen.getAllByLabelText(`Remove ${design.title} from your plan as a reference`).length).toBeGreaterThan(0);
    await fireEvent.press(screen.getAllByText('View all Bedroom designs →')[0]);
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/room/[id]', params: { id: '7' } });
  });

  it('links the related services to their own pages', async () => {
    await render(<RelatedServices solution={storage} categories={categories} />);
    await fireEvent.press(screen.getByLabelText(/^Carpentry\. /));
    expect(router.push).toHaveBeenCalledWith({ pathname: '/service/[id]', params: { id: '21' } });
    await fireEvent.press(screen.getByLabelText(/^Full Home Renovation\. /));
    expect(router.push).toHaveBeenLastCalledWith({ pathname: '/service/[id]', params: { id: 'full-home' } });
  });
});

describe('the planner', () => {
  const renderPlanner = (onApply = jest.fn()) => render(<SolutionPlanner solution={small} selection={solutionStore.get('small-home')} onApply={onApply} />);
  const next = () => fireEvent.press(screen.getByText('Continue'));

  it('walks through spaces, challenges, ideas, home and review in five steps', async () => {
    solutionStore.toggleRoom('small-home', 'Bedroom');
    await renderPlanner();
    expect(screen.getByText('Step 1 of 5')).toBeTruthy();
    expect(screen.getByText('Which areas of your home need improvement?')).toBeTruthy();
    expect(screen.getByText('Choose all the spaces you would like to transform.')).toBeTruthy();
    expect(screen.getAllByText('Other')).toHaveLength(1);
    await next();
    expect(screen.getByText('Step 2 of 5')).toBeTruthy();
    expect(screen.getByText('What is the biggest problem you want to solve?')).toBeTruthy();
    expect(screen.getByText('Not enough storage')).toBeTruthy();
    await next();
    expect(screen.getByText('What improvements would you like?')).toBeTruthy();
    await next();
    expect(screen.getByText('Tell us a little more about your home (optional)')).toBeTruthy();
    expect(screen.getByText('Add photographs (optional)')).toBeTruthy();
    expect(screen.getByText('Anything else we should know? (optional)')).toBeTruthy();
    await next();
    expect(screen.getByText('Step 5 of 5')).toBeTruthy();
    expect(screen.getByText('What happens next?')).toBeTruthy();
    await fireEvent.press(screen.getByText('Back'));
    expect(screen.getByText('Step 4 of 5')).toBeTruthy();
  });

  it('waits for an area and says why, without moving on', async () => {
    await renderPlanner();
    expect(screen.getByText('Choose at least one area of your home to continue.')).toBeTruthy();
    await next();
    expect(screen.getByText('Step 1 of 5')).toBeTruthy();
  });

  it('keeps a compact summary of choices, shows it in full on review and sends it on', async () => {
    solutionStore.toggleRoom('small-home', 'Bedroom');
    solutionStore.toggleRoom('small-home', 'Living Room');
    solutionStore.toggleProblem('small-home', 'storage');
    solutionStore.toggleDesign('small-home', 'd1');
    solutionStore.toggleDesign('small-home', 'd2');
    solutionStore.setDetails('small-home', 'Bedroom is 10 by 12 ft');
    const onApply = jest.fn();
    await renderPlanner(onApply);
    await fireEvent.press(screen.getByLabelText('Your improvement plan'));
    expect(screen.getByText('Bedroom, Living Room')).toBeTruthy();
    for (let i = 0; i < 4; i++) await next();
    expect(screen.getByText('Bedroom, Living Room')).toBeTruthy();
    expect(screen.getByText('Not enough storage')).toBeTruthy();
    expect(screen.getByText('2 saved inspirations')).toBeTruthy();
    expect(screen.getByText('Bedroom is 10 by 12 ft')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Edit areas selected'));
    expect(screen.getByText('Step 1 of 5')).toBeTruthy();
    for (let i = 0; i < 4; i++) await next();
    await fireEvent.press(screen.getByText('Review my plan'));
    expect(onApply).toHaveBeenCalled();
  });

  it('adds photographs to the request draft and removes them', async () => {
    (pickPhotos as jest.Mock).mockResolvedValue({ status: 'picked', uris: ['file:///a.jpg', 'file:///b.jpg'] });
    solutionStore.toggleRoom('small-home', 'Bedroom');
    await renderPlanner();
    for (let i = 0; i < 3; i++) await next();
    await fireEvent.press(screen.getByText('Add photos'));
    expect(briefStore.get('full-home').photos).toEqual(['file:///a.jpg', 'file:///b.jpg']);
    await fireEvent.press(screen.getAllByLabelText('Remove photo')[0]);
    expect(briefStore.get('full-home').photos).toEqual(['file:///b.jpg']);
  });

  it('explains when photo access is refused', async () => {
    (pickPhotos as jest.Mock).mockResolvedValue({ status: 'denied' });
    solutionStore.toggleRoom('small-home', 'Bedroom');
    await renderPlanner();
    for (let i = 0; i < 3; i++) await next();
    await fireEvent.press(screen.getByText('Add photos'));
    expect(screen.getByText('Allow photo access in your settings to attach pictures.')).toBeTruthy();
    expect(briefStore.get('full-home').photos).toEqual([]);
  });

  it('says the customer does not choose a professional', async () => {
    solutionStore.toggleRoom('small-home', 'Bedroom');
    await renderPlanner();
    for (let i = 0; i < 4; i++) await next();
    expect(screen.getByText(/assigns a suitable professional/)).toBeTruthy();
  });
});
