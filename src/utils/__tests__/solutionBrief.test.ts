import { aestheticRooms } from '@/content/aesthetics';
import { allRoomDesigns, roomConfigFor } from '@/content/rooms';
import { serviceCatalog } from '@/content/serviceDetails';
import { FEATURED_SOLUTION_ID, featuredSolution, solutionById, solutions } from '@/content/solutions';
import { emptyBrief, type Brief } from '@/state/briefStore';
import { solutionStore } from '@/state/solutionStore';
import { designMatches, designsForRoom, firstSentence, planSummary, solutionToBriefPatch, wantedIdeas, type SolutionSelection } from '../solutionBrief';
import { summaryLines, toProjectRequest, validateStep } from '../projectBrief';

const brief = (over: Partial<Brief> = {}): Brief => ({ ...emptyBrief(), dayOffset: 1, slot: 'morning', ...over });
const sel = (over: Partial<SolutionSelection> = {}): SolutionSelection => ({ rooms: [], problems: [], ideas: [], details: '', note: '', designs: [], ...over });
const storage = solutionById('storage')!;
const small = solutionById('small-home')!;

describe('solutions content', () => {
  it('has the eight need-based solutions, in order, with unique ids', () => {
    expect(solutions.map((s) => s.title)).toEqual([
      'Small Home, Smarter Living',
      'More Storage, Less Clutter',
      'Work & Study From Home',
      'Refresh Your Home',
      'A Home That’s Easy to Maintain',
      'Better Lighting & Ambience',
      'Family-Friendly Spaces',
      'Renovate Within Your Budget',
    ]);
    expect(new Set(solutions.map((s) => s.id)).size).toBe(8);
    expect(solutionById('nope')).toBeNull();
  });

  it('features one solution that can be changed by id alone', () => {
    expect(FEATURED_SOLUTION_ID).toBe('small-home');
    expect(featuredSolution().id).toBe('small-home');
  });

  it('gives every solution what its page needs', () => {
    for (const s of solutions) {
      expect(s.benefits.length).toBeGreaterThanOrEqual(3);
      expect(s.problem.situations.length).toBeGreaterThanOrEqual(3);
      expect(s.ideas.length).toBeGreaterThanOrEqual(5);
      expect(new Set(s.ideas.map((i) => i.id)).size).toBe(s.ideas.length);
      expect(s.rooms.length).toBeGreaterThanOrEqual(4);
      expect(s.services.length).toBe(3);
      expect(s.faqs.length).toBeGreaterThanOrEqual(4);
      expect(s.tint).toMatch(/^#[0-9A-F]{6}$/i);
    }
  });

  it('asks every solution a "biggest problem" question that ends in Other and only names its own ideas', () => {
    for (const s of solutions) {
      expect(s.problems.length).toBeGreaterThanOrEqual(4);
      expect(s.problems[s.problems.length - 1]).toMatchObject({ id: 'other', label: 'Other', ideas: [] });
      expect(new Set(s.problems.map((p) => p.id)).size).toBe(s.problems.length);
      const ideaIds = s.ideas.map((i) => i.id);
      for (const p of s.problems) for (const id of p.ideas) expect(ideaIds).toContain(id);
      for (const p of s.problems.slice(0, -1)) expect(p.ideas.length).toBeGreaterThan(0);
    }
  });

  it('uses only rooms the room pages and the request form know', () => {
    const options = serviceCatalog['full-home'].questions.find((q) => q.id === 'rooms');
    const labels = options && 'options' in options ? options.options.map((o) => o.label) : [];
    for (const s of solutions) {
      for (const r of s.rooms) {
        expect(aestheticRooms).toContain(r.room);
        expect(labels).toContain(r.room);
        expect(roomConfigFor(r.room)).toBeTruthy();
      }
    }
  });

  it('points every service at one the catalogue has', () => {
    for (const s of solutions) {
      for (const svc of s.services) expect(svc.key === 'full-home' || serviceCatalog[svc.key]).toBeTruthy();
    }
  });

  it('asks for work the request form offers', () => {
    const offered = new Set(Object.values(serviceCatalog['full-home'].roomWork!.byRoom).flatMap((list) => list.map((o) => o.id)));
    for (const s of solutions) for (const i of s.ideas) for (const w of i.work) expect(offered).toContain(w);
  });

  it('never states a price, a saving, a statistic or a count', () => {
    const text = JSON.stringify(solutions);
    expect(text).not.toMatch(/₹|\d+\s?%|\blakh|\bsave up to|guarantee|\d+ (layout|plan|idea|design)s?\b/i);
  });

  it('gives only the featured solution a photo, and only the one already on Home', () => {
    expect(solutions.filter((s) => s.image).map((s) => s.id)).toEqual(['small-home']);
  });
});

describe('Small Home, Smarter Living', () => {
  it('speaks to the customer own home and explains what each idea does', () => {
    expect(small.headline).toBe('A little more room for everything that matters.');
    expect(small.benefits).toHaveLength(4);
    expect(small.problem.title).toBe('Is your home running out of space?');
    expect(small.problem.situations.map((s) => s.title)).toEqual([
      'Not enough room to move around',
      'Things are always lying around',
      'One room has too many responsibilities',
      'Unused corners and spaces',
    ]);
    for (const s of small.problem.situations) expect(s.body.length).toBeGreaterThan(20);
    expect(small.ideasTitle).toBe('Smart ideas that make more room');
    for (const i of small.ideas) expect(i.body.length).toBeGreaterThan(60);
  });

  it('gives every room what it gets out of it and four ideas to explore', () => {
    expect(small.rooms.map((r) => r.room)).toEqual(['Living Room', 'Bedroom', 'Kitchen', 'Dining Room', 'Office/Study']);
    for (const r of small.rooms) {
      expect(r.how.length).toBeGreaterThan(30);
      expect(r.explore).toHaveLength(4);
    }
  });

  it('asks the biggest-problem question with the options given', () => {
    expect(small.problems.map((p) => p.label)).toEqual([
      'Not enough storage',
      'Furniture takes up too much space',
      'Rooms feel cramped',
      'Need a workspace within an existing room',
      'Need a dining area without a separate room',
      'Unused corners and spaces',
      'Multiple activities need to happen in the same room',
      'Other',
    ]);
  });

  it('answers the seven questions honestly, including that floor area cannot be increased', () => {
    expect(small.faqs.map((f) => f.question)).toEqual([
      'Can a small flat really feel bigger?',
      'Do I need to know exactly what furniture I want?',
      'Can you improve only one room?',
      'Can I use my existing furniture?',
      'Is submitting a request a commitment?',
      'Do I choose the professional?',
      'When will I know the cost?',
    ]);
    expect(small.faqs[0].answer).toMatch(/cannot increase the actual floor area/);
  });
});

describe('real designs for a solution', () => {
  it('matches on a need, an element, a size or a budget, and nothing else', () => {
    const [d] = roomConfigFor('Bedroom')!.designs;
    expect(designMatches(d, { needs: [...d.needs] })).toBe(true);
    expect(designMatches(d, { elements: [...d.elements] })).toBe(true);
    expect(designMatches(d, { sizes: [d.size] })).toBe(true);
    expect(designMatches(d, { budgets: [d.budget] })).toBe(true);
    expect(designMatches(d, { needs: ['nope'], elements: ['nope'], sizes: [], budgets: [] })).toBe(false);
  });

  it('only ever returns designs that exist in that room, at most three', () => {
    for (const s of solutions) {
      for (const r of s.rooms) {
        const found = designsForRoom(s, r.room);
        expect(found.length).toBeLessThanOrEqual(3);
        const ids = new Set(roomConfigFor(r.room)!.designs.map((d) => d.id));
        for (const d of found) {
          expect(ids.has(d.id)).toBe(true);
          expect(designMatches(d, s.match)).toBe(true);
        }
      }
    }
  });

  it('finds designs for the main rooms of the storage, budget and small-home solutions', () => {
    expect(designsForRoom(storage, 'Bedroom').length).toBeGreaterThan(0);
    expect(designsForRoom(solutionById('budget')!, 'Kitchen').every((d) => d.budget === 'budget')).toBe(true);
    expect(designsForRoom(small, 'Living Room').every((d) => d.size === 'compact' || d.needs.includes('compact'))).toBe(true);
  });

  it('describes a design by its first sentence', () => {
    expect(firstSentence('A large open-plan room. It has a sofa.')).toBe('A large open-plan room.');
    expect(firstSentence('No full stop here')).toBe('No full stop here');
  });
});

describe('the live plan summary', () => {
  it('waits for an area and says why', () => {
    expect(planSummary(storage, sel())).toMatchObject({ ready: false, label: 'Choose an area to continue', hint: 'Choose at least one area of your home to continue.', rows: [] });
  });

  it('lists areas, problems, improvements, references, photos and notes as they are chosen', () => {
    const summary = planSummary(small, sel({ rooms: ['Bedroom', 'Living Room'], problems: ['storage', 'workspace'], ideas: ['multifunction'], designs: ['a', 'b', 'c'], details: 'Bedroom is 10 by 12 ft', note: 'Two children' }), 2);
    expect(summary.ready).toBe(true);
    expect(summary.label).toBe('Review my plan');
    expect(summary.hint).toBeUndefined();
    expect(summary.rows).toEqual([
      { label: 'Areas selected', value: 'Bedroom, Living Room' },
      { label: 'Problems to solve', value: 'Not enough storage · Need a workspace within an existing room' },
      { label: 'Improvements requested', value: 'Foldable and multifunctional furniture · Built-in storage · Integrated workspaces' },
      { label: 'Design references', value: '3 saved inspirations' },
      { label: 'Photographs', value: '2 photos of your space' },
      { label: 'About your home', value: 'Bedroom is 10 by 12 ft' },
      { label: 'Anything else', value: 'Two children' },
    ]);
  });

  it('leaves out anything not chosen, and says one inspiration in the singular', () => {
    const summary = planSummary(small, sel({ rooms: ['Kitchen'], designs: ['a'] }));
    expect(summary.rows.map((r) => r.label)).toEqual(['Areas selected', 'Design references']);
    expect(summary.rows[1].value).toBe('1 saved inspiration');
  });
});

describe('ideas that follow from the problem', () => {
  it('adds the ideas that help with the problems chosen, once, in the solution order', () => {
    const ids = wantedIdeas(small, { ideas: ['layout'], problems: ['storage', 'furniture'] }).map((i) => i.id);
    expect(ids).toEqual(['space-saving', 'multifunction', 'built-in', 'layout']);
    expect(wantedIdeas(small, { ideas: [], problems: ['other'] })).toEqual([]);
  });
});

describe('turning a solution into a request', () => {
  const selection = sel({ rooms: ['Bedroom', 'Kitchen'], ideas: ['wardrobes', 'kitchen-organisers'], note: 'Two children share the room.' });

  it('adds the rooms, ticks the work each room offers, and notes the improvement', () => {
    const patch = solutionToBriefPatch(storage, brief(), selection);
    expect(patch.answers?.rooms).toEqual(['bedroom', 'kitchen']);
    expect(patch.roomWork?.bedroom.work).toEqual(['carpentry']);
    expect(patch.roomWork?.kitchen.work).toEqual(['kitchen']);
    expect(patch.roomWork?.bedroom.note).toBe('Improvement: More Storage, Less Clutter.');
    expect(patch.answers?.requirements).toBe(
      'Improvement: More Storage, Less Clutter. Areas: Bedroom, Kitchen. Wants: Floor-to-ceiling wardrobes, Kitchen organisers. In my words: Two children share the room.',
    );
  });

  it('carries the biggest problem, its ideas and the home details into the request', () => {
    const patch = solutionToBriefPatch(small, brief(), sel({ rooms: ['Bedroom'], problems: ['workspace'], details: 'About 10 by 12 ft, two people' }));
    expect(patch.answers?.requirements).toBe(
      'Improvement: Small Home, Smarter Living. Areas: Bedroom. Biggest problems: Need a workspace within an existing room. Wants: Integrated workspaces. About my home: About 10 by 12 ft, two people',
    );
    expect(patch.roomWork?.bedroom.work).toEqual(['carpentry', 'electrical']);
  });

  it('accepts Other as an area without adding a room that does not exist', () => {
    const patch = solutionToBriefPatch(small, brief(), sel({ rooms: ['Bedroom', 'Other'] }));
    expect(patch.answers?.rooms).toEqual(['bedroom']);
    expect(patch.answers?.requirements).toContain('Areas: Bedroom, Other.');
  });

  it('never ticks work a room does not offer', () => {
    const patch = solutionToBriefPatch(solutionById('budget')!, brief(), sel({ rooms: ['Bathroom'], ideas: ['essentials', 'room-wise'] }));
    const offered = serviceCatalog['full-home'].roomWork!.byRoom.bathroom.map((o) => o.id);
    for (const w of patch.roomWork!.bathroom.work) expect(offered).toContain(w);
  });

  it('keeps what is already in the draft and replaces, not repeats, its own line', () => {
    const current = brief({ answers: { rooms: ['living'], requirements: 'Possession next month.\nImprovement: More Storage, Less Clutter. Wants: Old.' }, designs: ['kept'] });
    const patch = solutionToBriefPatch(storage, current, selection);
    expect(patch.answers?.rooms).toEqual(['living', 'bedroom', 'kitchen']);
    expect(patch.answers?.requirements).toBe(
      'Possession next month.\nImprovement: More Storage, Less Clutter. Areas: Bedroom, Kitchen. Wants: Floor-to-ceiling wardrobes, Kitchen organisers. In my words: Two children share the room.',
    );
    expect(patch.designs).toEqual(['kept']);
    const again = solutionToBriefPatch(storage, brief({ ...patch } as Partial<Brief>), selection);
    expect(again.answers?.requirements).toBe(patch.answers?.requirements);
    expect(again.roomWork?.bedroom.note).toBe('Improvement: More Storage, Less Clutter.');
  });

  it('attaches chosen designs once and keeps two solutions apart', () => {
    const design = designsForRoom(storage, 'Bedroom')[0].id;
    const first = solutionToBriefPatch(storage, brief(), { ...selection, designs: [design] });
    expect(first.designs).toEqual([design]);
    const lighting = solutionToBriefPatch(solutionById('lighting')!, brief({ ...first } as Partial<Brief>), sel({ rooms: ['Bedroom'], ideas: ['cove'], designs: [design] }));
    expect(lighting.designs).toEqual([design]);
    expect((lighting.answers?.requirements as string).split('\n')).toHaveLength(2);
  });

  it('trims long text so the request still fits', () => {
    const patch = solutionToBriefPatch(storage, brief(), { ...selection, note: 'word '.repeat(200), details: 'size '.repeat(200) });
    expect((patch.answers?.requirements as string).length).toBeLessThanOrEqual(600);
  });

  it('passes the request form and fits the backend for every solution', () => {
    for (const s of solutions) {
      const withImage = allRoomDesigns().find((d) => d.image)!;
      const patch = solutionToBriefPatch(
        s,
        brief(),
        sel({ rooms: [...s.rooms.map((r) => r.room), 'Other'], problems: s.problems.map((p) => p.id), ideas: s.ideas.map((i) => i.id), details: 'x'.repeat(300), note: 'y'.repeat(300), designs: [withImage.id] }),
      );
      const b = brief(patch);
      expect(validateStep(1, serviceCatalog['full-home'], b, '')).toEqual({});
      expect(summaryLines(serviceCatalog['full-home'], b).length).toBeGreaterThan(0);
      const body = toProjectRequest(serviceCatalog['full-home'], b, 'Madhapur', undefined, { floorPlans: [], photos: [] });
      expect((body.notes ?? '').length).toBeLessThanOrEqual(4000);
      expect(body.inspirationImageUrls).toContain(withImage.image);
    }
  });
});

describe('solution selections', () => {
  beforeEach(() => solutionStore.reset());

  it('starts empty and toggles each choice independently per solution', () => {
    expect(solutionStore.get('storage')).toEqual(sel());
    solutionStore.toggleRoom('storage', 'Bedroom');
    solutionStore.toggleProblem('storage', 'full');
    solutionStore.toggleIdea('storage', 'wardrobes');
    solutionStore.toggleDesign('storage', 'd1');
    solutionStore.setDetails('storage', 'about');
    solutionStore.setNote('storage', 'hello');
    expect(solutionStore.get('storage')).toEqual({ rooms: ['Bedroom'], problems: ['full'], ideas: ['wardrobes'], details: 'about', note: 'hello', designs: ['d1'] });
    expect(solutionStore.get('lighting').rooms).toEqual([]);
    solutionStore.toggleRoom('storage', 'Bedroom');
    solutionStore.toggleProblem('storage', 'full');
    expect(solutionStore.get('storage').rooms).toEqual([]);
    expect(solutionStore.get('storage').problems).toEqual([]);
  });
});
