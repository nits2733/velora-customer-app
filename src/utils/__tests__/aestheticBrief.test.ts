import { aestheticById, aestheticRooms, aesthetics } from '@/content/aesthetics';
import { roomConfigFor } from '@/content/rooms';
import { serviceCatalog } from '@/content/serviceDetails';
import { emptyBrief, type Brief } from '@/state/briefStore';
import {
  AREA_MAX,
  AREA_MIN,
  MIN_GALLERY,
  aestheticToBriefPatch,
  clampArea,
  estimate,
  roomApplications,
  savedMaterialLabels,
} from '../aestheticBrief';
import { summaryLines, toProjectRequest, validateStep } from '../projectBrief';

const brief = (over: Partial<Brief> = {}): Brief => ({ ...emptyBrief(), dayOffset: 1, slot: 'morning', ...over });
const japandi = aestheticById('japandi')!;

describe('aesthetics content', () => {
  it('has five aesthetics with unique ids, and Japandi first', () => {
    expect(aesthetics.map((a) => a.id)).toEqual(['japandi', 'contemporary', 'warm-minimal', 'scandinavian', 'earthy']);
    expect(new Set(aesthetics.map((a) => a.number)).size).toBe(5);
    expect(aestheticById('nope')).toBeNull();
  });

  it('keeps the rates the cards already had, and shows none where Grihvasu has not set one', () => {
    expect(aestheticById('japandi')?.rate).toBe(1450);
    expect(aestheticById('contemporary')?.rate).toBe(2100);
    expect(aestheticById('warm-minimal')?.rate).toBe(1750);
    expect(aestheticById('scandinavian')?.rate).toBeUndefined();
    expect(aestheticById('earthy')?.rate).toBeUndefined();
  });

  it('never claims a match score, popularity or trend in a label', () => {
    for (const a of aesthetics) expect(a.badge).not.toMatch(/match|trending|popular|%|best|top/i);
    expect(japandi.badge).toBe('Grihvasu’s Pick');
  });

  it('links each aesthetic to four others that exist, never to itself', () => {
    for (const a of aesthetics) {
      expect(a.similar).toHaveLength(4);
      expect(a.similar).not.toContain(a.id);
      for (const id of a.similar) expect(aestheticById(id)).not.toBeNull();
    }
  });

  it('gives every aesthetic a palette, materials with real colours, signature elements and three intensities', () => {
    for (const a of aesthetics) {
      expect(a.palette.length).toBeGreaterThanOrEqual(4);
      for (const c of a.palette) expect(c).toMatch(/^#[0-9A-F]{6}$/i);
      expect(a.philosophy.pillars).toHaveLength(4);
      expect(a.keywords).toHaveLength(4);
      expect(a.materials.length).toBeGreaterThanOrEqual(5);
      const groupIds = a.materials.map((g) => g.id);
      expect(new Set(groupIds).size).toBe(groupIds.length);
      for (const g of a.materials) {
        for (const item of g.items) expect(item.hex).toMatch(/^#[0-9A-F]{6}$/i);
        expect(new Set(g.items.map((i) => i.id)).size).toBe(g.items.length);
      }
      expect(a.elements.length).toBeGreaterThanOrEqual(4);
      expect(a.intensities.map((i) => i.id)).toEqual(['subtle', 'balanced', 'full']);
      expect(a.scope).toHaveLength(6);
      expect(a.scope.map((l) => l.component)).toEqual(expect.arrayContaining(['Design', 'Carpentry', 'Ceiling', 'Execution']));
      expect(a.notIncluded.length).toBeGreaterThanOrEqual(5);
      expect(a.faqs.length).toBeGreaterThanOrEqual(7);
    }
  });

  it('has the Japandi board exactly as specified', () => {
    const items = (group: string) => japandi.materials.find((g) => g.id === group)?.items.map((i) => i.label);
    expect(items('primary')).toEqual(['Warm ivory', 'Cream', 'Soft beige']);
    expect(items('accent')).toEqual(['Muted sage', 'Earthy taupe']);
    expect(japandi.materials.find((g) => g.id === 'primary')?.label).toBe('Base palette');
    expect(items('wood')).toEqual(['Warm cedar look', 'Light oak look', 'Dark walnut look']);
    expect(items('walls')).toEqual(['Limewash-style finish', 'Matt paint']);
    expect(items('fabrics')).toEqual(['Linen', 'Cotton', 'Bouclé']);
    expect(items('metal')).toEqual(['Matte black', 'Brushed brass']);
    expect(japandi.keywords).toEqual(['Warm wood', 'Soft neutral walls', 'Natural fabrics', 'Uncluttered']);
    expect(japandi.intensities.map((i) => i.label)).toEqual(['A few Japandi touches', 'A balanced Japandi home', 'A complete Japandi look']);
  });

  it('answers the nine Japandi questions in order', () => {
    expect(japandi.faqs.map((f) => f.question)).toEqual([
      'What exactly is Japandi interior design?',
      'Is Japandi suitable for small Indian apartments?',
      'Can I apply Japandi to only one or two rooms?',
      'Can I combine Japandi with contemporary interiors?',
      'Are natural wood finishes expensive?',
      'Can I choose alternatives to expensive materials?',
      'Does the displayed price include furniture and appliances?',
      'Can Grihvasu customise Japandi designs to my budget?',
      'Can I share a design I found outside Grihvasu?',
    ]);
  });

  it('says the rate is indicative and excludes loose furniture and appliances', () => {
    expect(japandi.notIncluded.join(' ')).toMatch(/Loose sofas, beds and dining furniture/);
    expect(japandi.notIncluded.join(' ')).toMatch(/Appliances and electronics/);
    const price = japandi.faqs.find((f) => f.id === 'price');
    expect(price?.answer).toMatch(/indicative/);
    expect(price?.answer).toMatch(/not included/);
  });

  it('uses a design direction the request form offers, for every aesthetic', () => {
    const style = serviceCatalog['full-home'].questions.find((q) => q.id === 'style');
    const options = style && 'options' in style ? style.options.map((o) => o.id) : [];
    for (const a of aesthetics) expect(options).toContain(a.styleOption);
  });
});

describe('estimate', () => {
  it('multiplies the rate by the area, in Indian digit grouping', () => {
    expect(estimate(1450, 1000)).toBe('₹14,50,000');
    expect(estimate(2100, 1500)).toBe('₹31,50,000');
    expect(estimate(1750, 500)).toBe('₹8,75,000');
  });

  it('keeps the area inside the range and on a step of 100', () => {
    expect(clampArea(100)).toBe(AREA_MIN);
    expect(clampArea(9000)).toBe(AREA_MAX);
    expect(clampArea(1049)).toBe(1000);
    expect(clampArea(1051)).toBe(1100);
    expect(estimate(1450, 99999)).toBe(estimate(1450, AREA_MAX));
  });
});

describe('room applications', () => {
  it('lists the rooms in order, with counts taken from the real room galleries', () => {
    const apps = roomApplications(japandi);
    expect(apps.map((a) => a.room)).toEqual([...aestheticRooms]);
    for (const app of apps) {
      const config = roomConfigFor(app.room)!;
      expect(app.count).toBe(config.designs.filter((d) => d.style === 'Japandi').length);
    }
    expect(apps.find((a) => a.room === 'Bathroom')?.count).toBeGreaterThan(0);
  });

  it('points each room at a style its own page can filter by', () => {
    for (const a of aesthetics) {
      for (const app of roomApplications(a)) {
        if (!app.count) continue;
        expect(app.style).toBeDefined();
        expect(roomConfigFor(app.room)!.styles).toContain(app.style);
      }
    }
  });

  it('counts every style an aesthetic covers, and uses the style with the most designs', () => {
    const luxe = aestheticById('contemporary')!;
    for (const app of roomApplications(luxe)) {
      const config = roomConfigFor(app.room)!;
      const total = config.designs.filter((d) => luxe.roomStyles.includes(d.style)).length;
      expect(app.count).toBe(total);
    }
  });

  it('describes what each room could look like, and uses a plain line where none was written', () => {
    const apps = roomApplications(japandi);
    const living = apps.find((a) => a.room === 'Living Room')!;
    expect(living.looks).toEqual(['Beige or cream seating.', 'A simple wooden TV unit.', 'Warm neutral walls.', 'Concealed storage.', 'Soft, indirect lighting.']);
    expect(living.suits).toBe('A calm, uncluttered family space.');
    expect(living.exploreLabel).toBe('Explore Japandi Living Rooms');
    const balcony = apps.find((a) => a.room === 'Balcony/Outdoor')!;
    expect(balcony.looks).toEqual([]);
    expect(balcony.blurb).toBe('Japandi ideas for your balcony/outdoor.');
  });

  it('only offers the gallery link where there are enough designs to browse', () => {
    for (const a of aesthetics) {
      for (const app of roomApplications(a)) expect(app.explorable).toBe(app.count >= MIN_GALLERY);
    }
  });

  it('never invents a design count for a room with no designs in the style', () => {
    const earthy = roomApplications(aestheticById('earthy')!);
    for (const app of earthy) {
      if (app.count === 0) expect(app.style).toBeUndefined();
    }
  });
});

describe('applying an aesthetic to a home', () => {
  const selection = { rooms: ['Living Room', 'Bedroom'], intensity: 'balanced', materials: ['wood:cedar', 'walls:limewash'] };
  const LINE = 'Aesthetic: Japandi Serenity (Balanced). Scope: selected rooms. Preferred materials: Warm cedar look, Limewash-style finish.';

  it('adds the chosen rooms, a note on each, the style, and one line of project notes', () => {
    const patch = aestheticToBriefPatch(japandi, brief(), selection);
    expect(patch.answers?.rooms).toEqual(['living', 'bedroom']);
    expect(patch.answers?.style).toBe('japandi');
    expect(patch.roomWork?.living.note).toBe('Japandi Serenity, balanced.');
    expect(patch.roomWork?.bedroom.note).toBe('Japandi Serenity, balanced.');
    expect(patch.answers?.requirements).toBe(`${LINE}`);
  });

  it('leaves out rooms the customer did not choose', () => {
    const patch = aestheticToBriefPatch(japandi, brief(), { ...selection, rooms: ['Living Room'] });
    expect(patch.answers?.rooms).toEqual(['living']);
    expect(patch.roomWork?.kitchen).toBeUndefined();
  });

  it('keeps what is already in the draft and replaces, not repeats, its own line', () => {
    const current = brief({
      answers: { rooms: ['kitchen'], requirements: 'Possession next month.\nAesthetic: Old Style (Full).' },
      roomWork: { kitchen: { work: ['kitchen'], note: 'Handleless.' } },
      designs: ['kitchen-handleless-run'],
    });
    const patch = aestheticToBriefPatch(japandi, current, selection);
    expect(patch.answers?.rooms).toEqual(['kitchen', 'living', 'bedroom']);
    expect(patch.roomWork?.kitchen).toEqual({ work: ['kitchen'], note: 'Handleless.' });
    expect(patch.answers?.requirements).toBe(`Possession next month.\n${LINE}`);
    const again = aestheticToBriefPatch(japandi, brief({ ...patch } as Partial<Brief>), selection);
    expect(again.answers?.requirements).toBe(patch.answers?.requirements);
    expect(again.roomWork?.living.note).toBe('Japandi Serenity, balanced.');
  });

  it('records the home area from the estimator, kept in range', () => {
    const whole = { ...selection, scope: 'whole-home' as const };
    expect(aestheticToBriefPatch(japandi, brief(), { ...whole, area: 1500 }).area).toBe('1500');
    expect(aestheticToBriefPatch(japandi, brief(), { ...whole, area: 99999 }).area).toBe(String(AREA_MAX));
    // An area is only for a complete home: it is never recorded for a few rooms or a single job.
    expect(aestheticToBriefPatch(japandi, brief(), { ...selection, area: 1500 }).area).toBeUndefined();
    expect(aestheticToBriefPatch(japandi, brief(), { ...selection, scope: 'work', area: 1500 }).area).toBeUndefined();
    expect(aestheticToBriefPatch(japandi, brief(), selection).area).toBeUndefined();
  });

  it('works for every aesthetic and passes the request form', () => {
    for (const a of aesthetics) {
      const patch = aestheticToBriefPatch(a, brief(), { rooms: ['Living Room'], intensity: 'full', materials: [] });
      const b = brief(patch);
      expect(validateStep(1, serviceCatalog['full-home'], b, '')).toEqual({});
      expect(summaryLines(serviceCatalog['full-home'], b).some((l) => l.value.includes(a.title))).toBe(true);
      const body = toProjectRequest(serviceCatalog['full-home'], b, 'Madhapur', undefined, { floorPlans: [], photos: [] });
      expect(body.preferredStyle).toBeTruthy();
      expect((body.notes ?? '').length).toBeLessThanOrEqual(4000);
    }
  });

  it('puts the style into the request the backend receives', () => {
    const patch = aestheticToBriefPatch(japandi, brief(), selection);
    const body = toProjectRequest(serviceCatalog['full-home'], brief(patch), 'Madhapur', undefined, { floorPlans: [], photos: [] });
    expect(body.preferredStyle).toBe('Japandi');
    expect(body.notes).toContain('Aesthetic: Japandi Serenity (Balanced).');
  });

  it('names saved materials in the board order and ignores ids that do not exist', () => {
    expect(savedMaterialLabels(japandi, ['metal:brass', 'wood:cedar', 'wood:nope'])).toEqual(['Warm cedar look', 'Brushed brass']);
  });
});
