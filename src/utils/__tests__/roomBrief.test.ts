import { CLOUD_IMG } from '@/content/images';
import { IMG } from '@/content/home';
import { allRoomDesigns, roomConfigFor, roomDesignById } from '@/content/rooms';
import { bedroomConfig } from '@/content/rooms/bedroom';
import { balconyConfig } from '@/content/rooms/balcony';
import { bathroomConfig } from '@/content/rooms/bathroom';
import { diningConfig } from '@/content/rooms/dining';
import { kitchenConfig } from '@/content/rooms/kitchen';
import { livingConfig } from '@/content/rooms/living';
import { officeConfig } from '@/content/rooms/office';
import { serviceCatalog } from '@/content/serviceDetails';
import { emptyBrief, type Brief } from '@/state/briefStore';
import { designsById, summaryLines, toProjectRequest, validateStep } from '../projectBrief';
import { countActive, elementInBrief, elementToBriefPatch, filterDesigns, planNote, planToBriefPatch, similarDesigns, type Plan } from '../roomBrief';

const designs = bedroomConfig.designs;
const none = new Set<string>();
const brief = (over: Partial<Brief> = {}): Brief => ({ ...emptyBrief(), dayOffset: 1, slot: 'morning', ...over });

describe('bedroom content', () => {
  it('is registered for the Bedroom room, and a room without a config still gets the simple page', () => {
    // The gallery returns the config with the reviewed design photos applied, so compare what identifies it.
    expect(roomConfigFor('Bedroom')?.key).toBe(bedroomConfig.key);
    expect(roomConfigFor('Bedroom')?.designs.map((d) => d.id)).toEqual(bedroomConfig.designs.map((d) => d.id));
    expect(roomConfigFor('Garage')).toBeNull();
  });

  it('has a gallery of at least a dozen distinct designs', () => {
    expect(designs.length).toBeGreaterThanOrEqual(12);
    expect(new Set(designs.map((d) => d.id)).size).toBe(designs.length);
    expect(new Set(designs.map((d) => d.title)).size).toBe(designs.length);
  });

  it('covers every bedroom type, every style and every part of the room', () => {
    for (const t of bedroomConfig.types) expect(designs.some((d) => d.type === t.id)).toBe(true);
    for (const s of bedroomConfig.styles) expect(designs.some((d) => d.style === s)).toBe(true);
    for (const e of bedroomConfig.elements) expect(designs.some((d) => d.elements.includes(e.id))).toBe(true);
    for (const n of bedroomConfig.needs) expect(designs.some((d) => d.needs.includes(n.id))).toBe(true);
    for (const size of ['compact', 'medium', 'large']) expect(designs.some((d) => d.size === size)).toBe(true);
    for (const budget of ['budget', 'mid', 'premium']) expect(designs.some((d) => d.budget === budget)).toBe(true);
  });

  it('only refers to types, styles, elements and needs that exist', () => {
    const types = bedroomConfig.types.map((t) => t.id);
    const elements = bedroomConfig.elements.map((e) => e.id);
    const needs = bedroomConfig.needs.map((n) => n.id);
    for (const d of designs) {
      expect(types).toContain(d.type);
      expect(bedroomConfig.styles).toContain(d.style);
      for (const e of d.elements) expect(elements).toContain(e);
      for (const n of d.needs) expect(needs).toContain(n);
      expect(d.swatches.length).toBeGreaterThanOrEqual(3);
      for (const c of d.swatches) expect(c).toMatch(/^#[0-9A-F]{6}$/i);
      expect(d.details.length).toBeGreaterThanOrEqual(4);
      expect(d.special.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('never repeats a photo, and never uses the living-room photo in a bedroom', () => {
    const images = [bedroomConfig.hero.image, ...designs.map((d) => d.image).filter(Boolean)];
    for (const image of images) expect(image).not.toBe(IMG.bedroomSoft);
    const cardImages = designs.map((d) => d.image).filter(Boolean);
    expect(new Set(cardImages).size).toBe(cardImages.length);
  });

  it('maps every element to a real Grihvasu service, and offers the four related services', () => {
    for (const e of bedroomConfig.elements) expect(serviceCatalog[e.service as string]).toBeDefined();
    expect(bedroomConfig.services.map((s) => s.key)).toEqual(['carpentry', 'painting', 'false ceiling', 'electrical']);
    for (const s of bedroomConfig.services) expect(serviceCatalog[s.key]).toBeDefined();
  });

  it('can find a design by id for the detail page', () => {
    const first = designs[0];
    expect(roomDesignById(first.id)?.design).toMatchObject({ id: first.id, title: first.title });
    expect(roomDesignById('nope')).toBeNull();
    expect(allRoomDesigns().map((d) => d.id)).toEqual(expect.arrayContaining(designs.map((d) => d.id)));
    expect(new Set(allRoomDesigns().map((d) => d.id)).size).toBe(allRoomDesigns().length);
  });
});

describe('filtering', () => {
  it('shows everything with no filter', () => {
    expect(filterDesigns(designs, {}, none)).toHaveLength(designs.length);
  });

  it('narrows by type, style, size, budget, need and element, and by combinations', () => {
    const kids = filterDesigns(designs, { type: 'kids' }, none);
    expect(kids.length).toBeGreaterThan(0);
    expect(kids.every((d) => d.type === 'kids')).toBe(true);
    expect(filterDesigns(designs, { style: 'Japandi' }, none).every((d) => d.style === 'Japandi')).toBe(true);
    expect(filterDesigns(designs, { size: 'compact' }, none).every((d) => d.size === 'compact')).toBe(true);
    expect(filterDesigns(designs, { budget: 'budget' }, none).every((d) => d.budget === 'budget')).toBe(true);
    expect(filterDesigns(designs, { need: 'study' }, none).every((d) => d.needs.includes('study'))).toBe(true);
    expect(filterDesigns(designs, { element: 'wardrobes' }, none).every((d) => d.elements.includes('wardrobes'))).toBe(true);
    const both = filterDesigns(designs, { type: 'master', style: 'Japandi' }, none);
    expect(both.every((d) => d.type === 'master' && d.style === 'Japandi')).toBe(true);
  });

  it('can narrow to nothing, and to the saved designs only', () => {
    expect(filterDesigns(designs, { type: 'kids', style: 'Luxury' }, none)).toEqual([]);
    const saved = new Set([designs[2].id, designs[5].id]);
    expect(filterDesigns(designs, { savedOnly: true }, saved).map((d) => d.id)).toEqual([designs[2].id, designs[5].id]);
    expect(filterDesigns(designs, { savedOnly: true }, none)).toEqual([]);
  });

  it('counts the filters that are on', () => {
    expect(countActive({})).toBe(0);
    expect(countActive({ type: 'kids', style: 'Modern', savedOnly: true })).toBe(3);
  });

  it('finds similar designs without the design itself, closest first', () => {
    const base = designs.find((d) => d.id === 'bedroom-japandi-master')!;
    const similar = similarDesigns(bedroomConfig, base);
    expect(similar.length).toBeGreaterThan(0);
    expect(similar.map((d) => d.id)).not.toContain(base.id);
    expect(similar[0].type === base.type || similar[0].style === base.style).toBe(true);
  });
});

describe('planning a bedroom', () => {
  it('writes a readable note from the answers', () => {
    expect(planNote(bedroomConfig, { type: 'master', improve: ['storage', 'lighting'], size: 'medium' })).toBe(
      'Master Bedroom, medium room. Wants: More storage, Better lighting.',
    );
    expect(planNote(bedroomConfig, { type: null, improve: [], size: null })).toBe('');
    expect(planNote(bedroomConfig, { type: 'kids', improve: [], size: 'unsure' })).toBe('Kids’ Bedroom');
  });

  it('adds the room, its work, a note and the saved designs to the full-home draft', () => {
    const patch = planToBriefPatch(bedroomConfig, brief(), { type: 'master', improve: ['storage', 'colours'], size: 'large' }, ['bedroom-japandi-master']);
    expect(patch.answers?.rooms).toEqual(['bedroom']);
    expect(patch.roomWork?.bedroom.work).toEqual(['carpentry', 'painting']);
    expect(patch.roomWork?.bedroom.note).toBe('Master Bedroom, large room. Wants: More storage, Wall colours and finishes.');
    expect(patch.designs).toEqual(['bedroom-japandi-master']);
  });

  it('maps a complete makeover to every kind of work, and lighting to ceiling and electrical', () => {
    const makeover = planToBriefPatch(bedroomConfig, brief(), { type: null, improve: ['makeover'], size: null }, []);
    expect(makeover.roomWork?.bedroom.work).toEqual(['painting', 'ceiling', 'flooring', 'electrical', 'carpentry']);
    const light = planToBriefPatch(bedroomConfig, brief(), { type: null, improve: ['lighting'], size: null }, []);
    expect(light.roomWork?.bedroom.work).toEqual(['ceiling', 'electrical']);
  });

  it('keeps what the customer already entered', () => {
    const current = brief({
      answers: { rooms: ['kitchen'], style: 'japandi' },
      roomWork: { kitchen: { work: ['plumbing'], note: 'new sink' }, bedroom: { work: ['flooring'], note: 'old note' } },
      designs: ['g2'],
    });
    const patch = planToBriefPatch(bedroomConfig, current, { type: 'guest', improve: ['storage'], size: null }, ['bedroom-modern-guest']);
    expect(patch.answers?.rooms).toEqual(['kitchen', 'bedroom']);
    expect(patch.answers?.style).toBe('japandi');
    expect(patch.roomWork?.kitchen).toEqual({ work: ['plumbing'], note: 'new sink' });
    expect(patch.roomWork?.bedroom.work).toEqual(['flooring', 'carpentry']);
    expect(patch.roomWork?.bedroom.note).toContain('old note');
    expect(patch.designs).toEqual(['g2', 'bedroom-modern-guest']);
  });

  it('does not repeat itself when the same plan is applied twice', () => {
    const plan = { type: 'master', improve: ['storage'], size: 'medium' };
    const once = planToBriefPatch(bedroomConfig, brief(), plan, ['bedroom-japandi-master']);
    const twice = planToBriefPatch(bedroomConfig, brief({ ...once } as Partial<Brief>), plan, ['bedroom-japandi-master']);
    expect(twice.roomWork?.bedroom).toEqual(once.roomWork?.bedroom);
    expect(twice.designs).toEqual(['bedroom-japandi-master']);
    expect(twice.answers?.rooms).toEqual(['bedroom']);
  });

  it('gives the full-home request form what it needs, so nothing is asked twice', () => {
    const home = serviceCatalog['full-home'];
    const patch = planToBriefPatch(bedroomConfig, brief(), { type: 'master', improve: ['storage'], size: 'medium' }, ['bedroom-brass-suite']);
    const b = brief(patch);
    expect(validateStep(1, home, b, '')).toEqual({});
    expect(summaryLines(home, b).find((l) => l.label === 'Bedroom')?.value).toContain('Carpentry and storage');
    expect(designsById(['bedroom-brass-suite'])[0].title).toBe('Upholstered Suite with Brass Lighting');
    const body = toProjectRequest(home, b, 'Madhapur', 2, { floorPlans: [], photos: [] });
    expect(body.requestType).toBe('FULL_HOME_PROJECT');
    expect(body.categoryId).toBe(2);
    expect(body.notes).toContain('Upholstered Suite with Brass Lighting');
    expect(body.inspirationImageUrls).toEqual([IMG.bedroom]);
  });
});

describe('office and study content', () => {
  const office = officeConfig;

  it('is registered for the Office/Study room', () => {
    expect(roomConfigFor('Office/Study')?.key).toBe(office.key);
    expect(office.noun).toBe('workspace');
  });

  it('has a gallery of at least a dozen distinct designs with no repeated title or id', () => {
    expect(office.designs.length).toBeGreaterThanOrEqual(12);
    expect(new Set(office.designs.map((d) => d.id)).size).toBe(office.designs.length);
    expect(new Set(office.designs.map((d) => d.title)).size).toBe(office.designs.length);
  });

  it('keeps the two existing library designs by name', () => {
    const titles = office.designs.map((d) => d.title);
    expect(titles).toContain('Fluted Oak Study Nook');
    expect(titles).toContain('Warm Ivory Home Office');
  });

  it('covers every workspace type, every style, every element and every requirement', () => {
    for (const t of office.types) expect(office.designs.some((d) => d.type === t.id)).toBe(true);
    for (const s of office.styles) expect(office.designs.some((d) => d.style === s)).toBe(true);
    for (const e of office.elements) expect(office.designs.some((d) => d.elements.includes(e.id))).toBe(true);
    for (const n of office.needs) expect(office.designs.some((d) => d.needs.includes(n.id))).toBe(true);
  });

  it('refers only to things that exist, with a full palette, details and highlights', () => {
    const types = office.types.map((t) => t.id);
    const elements = office.elements.map((e) => e.id);
    for (const d of office.designs) {
      expect(types).toContain(d.type);
      expect(office.styles).toContain(d.style);
      for (const e of d.elements) expect(elements).toContain(e);
      expect(d.swatches.length).toBeGreaterThanOrEqual(3);
      for (const c of d.swatches) expect(c).toMatch(/^#[0-9A-F]{6}$/i);
      expect(d.details.length).toBeGreaterThanOrEqual(5);
      expect(d.special.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('shows no stock photo that is not a workspace', () => {
    expect(office.designs.filter((d) => d.image).map((d) => d.id).sort()).toEqual(['office-fluted-oak-nook', 'office-warm-ivory-office', 'office-executive-walnut', 'office-contemporary-dual', 'office-student-focus', 'office-shared-twin-desk', 'office-student-bright', 'office-hobby-craft', 'office-kids-compact', 'office-student-wall-desk'].sort());
    for (const wrong of [IMG.livingModern, IMG.villa, IMG.living, IMG.livingWarm, IMG.lounge, IMG.lounge2, IMG.bedroomSoft]) {
      expect(office.hero.image).not.toBe(wrong);
    }
  });

  it('does not promise chairs or equipment, and links services only for work Grihvasu does', () => {
    expect(office.scopeNote).toMatch(/Chairs, computers and other loose equipment are not included/);
    const seating = office.elements.find((e) => e.id === 'seating')!;
    expect(seating.service).toBeUndefined();
    expect(seating.note).toMatch(/not included/);
    for (const e of office.elements.filter((x) => x.service)) expect(serviceCatalog[e.service as string]).toBeDefined();
  });

  it('offers the four related services', () => {
    expect(office.services.map((s) => s.key)).toEqual(['carpentry', 'painting', 'electrical', 'false ceiling']);
  });
});

describe('the workspace planner', () => {
  const office = officeConfig;
  const base: Plan = { type: null, improve: [], size: null };

  it('asks what the space is for, not just what kind of room it is', () => {
    expect(office.planner.typeOptions?.map((o) => o.id)).toEqual(['work', 'student', 'both', 'creative', 'multi']);
    expect(office.planner.improvements).toHaveLength(8);
    expect(office.planner.extra?.map((q) => q.id)).toEqual(['where', 'people', 'hours', 'screens', 'books', 'privacy']);
  });

  it('writes the fit questions into the brief note', () => {
    const note = planNote(office, {
      ...base,
      type: 'work',
      improve: ['desk', 'shelves'],
      size: 'medium',
      answers: { where: ['room'], people: ['2'], hours: ['gt8'], screens: ['two'], privacy: ['yes'] },
    });
    expect(note).toContain('Work from home, medium room');
    expect(note).toContain('Wants: Study desk, Bookshelves and storage.');
    expect(note).toContain('Location: Dedicated room.');
    expect(note).toContain('Users: Two.');
    expect(note).toContain('Daily use: 8 or more.');
    expect(note).toContain('Equipment: Two or more monitors.');
    expect(note).toContain('Video calls: Yes.');
  });

  it('keeps every extra question optional', () => {
    const patch = planToBriefPatch(office, brief(), { ...base, improve: ['desk'] }, []);
    expect(patch.roomWork?.study.work).toEqual(['carpentry']);
  });

  it('maps needs to the right work: lighting to ceiling and electrical, a video background to painting and carpentry', () => {
    const work = (id: string) => planToBriefPatch(office, brief(), { ...base, improve: [id] }, []).roomWork?.study.work;
    expect(work('lighting')).toEqual(['ceiling', 'electrical']);
    expect(work('backdrop')).toEqual(['painting', 'carpentry']);
    expect(work('cables')).toEqual(['electrical']);
    expect(work('computer')).toEqual(['carpentry', 'electrical']);
    expect(work('makeover')).toEqual(['painting', 'ceiling', 'flooring', 'electrical', 'carpentry']);
  });

  it('adds the Office/Study room to the full-home draft and passes the form', () => {
    const home = serviceCatalog['full-home'];
    const patch = planToBriefPatch(office, brief(), { ...base, type: 'student', improve: ['desk'], size: 'small' }, ['office-student-bright']);
    expect(patch.answers?.rooms).toEqual(['study']);
    const b = brief(patch);
    expect(validateStep(1, home, b, '')).toEqual({});
    expect(summaryLines(home, b).find((l) => l.label === 'Office/Study')?.value).toContain('Student study');
    expect(designsById(['office-student-bright'])[0].title).toBe('Bright Student Study Room');
  });

  it('can label a design’s workspace type when using it, even though the planner asks about purpose', () => {
    expect(planNote(office, { ...base, type: 'home-office' })).toBe('Home Office');
  });

  it('still lets the bedroom planner work with no extra questions', () => {
    expect(bedroomConfig.planner.extra).toBeUndefined();
    expect(planNote(bedroomConfig, { type: 'kids', improve: ['storage'], size: 'small' })).toBe('Kids’ Bedroom, small room. Wants: More storage.');
  });
});

describe('dining room content', () => {
  const dining = diningConfig;

  it('is registered for the Dining Room', () => {
    expect(roomConfigFor('Dining Room')?.key).toBe(dining.key);
    expect(dining.noun).toBe('dining room');
  });

  it('has a gallery of at least a dozen distinct designs, including the three already in the library', () => {
    expect(dining.designs.length).toBeGreaterThanOrEqual(12);
    expect(new Set(dining.designs.map((d) => d.title)).size).toBe(dining.designs.length);
    const titles = dining.designs.map((d) => d.title);
    for (const t of ['Walnut Dining Hall', 'Terracotta Dining Corner', 'Pendant-Lit Dining Nook']) expect(titles).toContain(t);
  });

  it('covers every dining type, style, element-linked need and seating size', () => {
    for (const t of dining.types) expect(dining.designs.some((d) => d.type === t.id)).toBe(true);
    for (const s of dining.styles) expect(dining.designs.some((d) => d.style === s)).toBe(true);
    for (const n of dining.needs) expect(dining.designs.some((d) => d.needs.includes(n.id))).toBe(true);
    for (const e of dining.elements.filter((x) => x.service)) expect(dining.designs.some((d) => d.elements.includes(e.id))).toBe(true);
  });

  it('says how many each design seats, in the details and in the filters', () => {
    for (const d of dining.designs) expect(d.needs.some((n) => n.startsWith('seats'))).toBe(true);
    expect(filterDesigns(dining.designs, { need: 'seats8' }, none).every((d) => d.needs.includes('seats8'))).toBe(true);
    expect(filterDesigns(dining.designs, { need: 'seats4' }, none).length).toBeGreaterThan(0);
  });

  it('refers only to things that exist, with palette, six detail rows and highlights', () => {
    const elements = dining.elements.map((e) => e.id);
    for (const d of dining.designs) {
      expect(dining.types.map((t) => t.id)).toContain(d.type);
      expect(dining.styles).toContain(d.style);
      for (const e of d.elements) expect(elements).toContain(e);
      for (const c of d.swatches) expect(c).toMatch(/^#[0-9A-F]{6}$/i);
      expect(d.details).toHaveLength(6);
      expect(d.special.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('shows no living-room photo as a dining room', () => {
    expect(dining.designs.filter((d) => d.image).map((d) => d.id).sort()).toEqual(['dining-living-zoned', 'dining-extendable', 'dining-corner-banquette', 'dining-family-bench', 'dining-pendant-nook', 'dining-compact-bench', 'dining-round-table', 'dining-sunny-nook', 'dining-terracotta-corner'].sort());
    for (const wrong of [IMG.kitchenDining, IMG.lounge2, IMG.lounge, IMG.living, IMG.livingWarm, IMG.livingModern, IMG.bedroomSoft]) {
      expect(dining.hero.image).not.toBe(wrong);
    }
  });

  it('does not promise loose furniture or decor, and links services only for custom work', () => {
    expect(dining.scopeNote).toMatch(/Loose tables, chairs and decorative pieces are not included/);
    expect(dining.elements.find((e) => e.id === 'tables')?.note).toMatch(/Ready-made tables are not supplied/);
    expect(dining.elements.find((e) => e.id === 'chairs')?.note).toMatch(/Loose chairs are not included/);
    const decor = dining.elements.find((e) => e.id === 'decor')!;
    expect(decor.service).toBeUndefined();
    expect(decor.work).toBeUndefined();
  });

  it('plans seating and layout together', () => {
    const q = dining.planner.extra!.map((x) => x.id);
    expect(q).toEqual(['seats', 'shape', 'seating', 'crockery', 'connected']);
    const note = planNote(dining, { type: 'dedicated', improve: ['crockery', 'family'], size: 'medium', answers: { seats: ['6'], shape: ['round'], seating: ['mix'], crockery: ['yes'], connected: ['kitchen'] } });
    expect(note).toContain('Dedicated dining room, medium room');
    expect(note).toContain('Seating: 6 people.');
    expect(note).toContain('Table: Round.');
    expect(note).toContain('Connected to: The kitchen.');
  });

  it('maps wants to work and adds the Dining Room to the full-home draft', () => {
    const patch = planToBriefPatch(dining, brief(), { type: 'dedicated', improve: ['crockery', 'lighting', 'wall'], size: 'medium' }, ['dining-walnut-hall']);
    expect(patch.answers?.rooms).toEqual(['dining']);
    expect(patch.roomWork?.dining.work).toEqual(['carpentry', 'ceiling', 'electrical', 'painting']);
    const home = serviceCatalog['full-home'];
    const b = brief(patch);
    expect(validateStep(1, home, b, '')).toEqual({});
    expect(designsById(['dining-walnut-hall'])[0].title).toBe('Walnut Dining Hall');
  });
});

describe('adding one element of a design to the brief', () => {
  const dining = diningConfig;

  it('adds the room, the work the element implies and a line naming it', () => {
    const patch = elementToBriefPatch(dining, brief(), 'lighting');
    expect(patch.answers?.rooms).toEqual(['dining']);
    expect(patch.roomWork?.dining.work).toEqual(['ceiling', 'electrical']);
    expect(patch.roomWork?.dining.note).toBe('Add: Dining Lighting.');
  });

  it('keeps what is already there, and adds several elements one after another', () => {
    const first = elementToBriefPatch(dining, brief({ roomWork: { dining: { work: ['painting'], note: 'Table for eight.' } } }), 'crockery');
    expect(first.roomWork?.dining.work).toEqual(['painting', 'carpentry']);
    expect(first.roomWork?.dining.note).toBe('Table for eight. Add: Crockery & Display Units.');
    const second = elementToBriefPatch(dining, brief(first), 'walls');
    expect(second.roomWork?.dining.work).toEqual(['painting', 'carpentry']);
    expect(second.roomWork?.dining.note).toContain('Add: Feature Walls.');
    expect(second.roomWork?.dining.note).toContain('Add: Crockery & Display Units.');
  });

  it('does not add the same element twice', () => {
    const once = elementToBriefPatch(dining, brief(), 'bar');
    const twice = elementToBriefPatch(dining, brief(once), 'bar');
    expect(twice.roomWork?.dining.note).toBe(once.roomWork?.dining.note);
    expect(elementInBrief(dining, brief(once), 'bar')).toBe(true);
    expect(elementInBrief(dining, brief(), 'bar')).toBe(false);
  });

  it('works for every element that implies work, in every room', () => {
    for (const config of [bedroomConfig, officeConfig, diningConfig, bathroomConfig, livingConfig, kitchenConfig, balconyConfig]) {
      for (const element of config.elements.filter((e) => e.work)) {
        const patch = elementToBriefPatch(config, brief(), element.id);
        expect(Object.values(patch.roomWork ?? {})[0].work).toEqual(expect.arrayContaining(element.work as string[]));
      }
    }
  });
});

describe('every room page', () => {
  const all = [bedroomConfig, officeConfig, diningConfig, bathroomConfig, livingConfig, kitchenConfig, balconyConfig];

  it('has unique design ids across rooms', () => {
    const ids = all.flatMap((c) => c.designs.map((d) => d.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('only offers elements that map to a real service or carry a note saying what is not supplied', () => {
    for (const c of all) {
      for (const e of c.elements) {
        if (e.service) expect(serviceCatalog[e.service]).toBeDefined();
        else expect(e.note).toBeTruthy();
      }
    }
  });

  it('can be planned through the full-home request form', () => {
    for (const c of all) {
      const patch = planToBriefPatch(c, brief(), { type: null, improve: [c.planner.improvements[0].id], size: null }, []);
      expect(validateStep(1, serviceCatalog['full-home'], brief(patch), '')).toEqual({});
    }
  });

  it('only implies work that can be chosen for that room in the request form', () => {
    const home = serviceCatalog['full-home'];
    const rooms = home.questions.find((q) => q.id === 'rooms');
    for (const c of all) {
      const option = rooms && 'options' in rooms ? rooms.options.find((o) => o.label === c.name) : undefined;
      const allowed = (home.roomWork!.byRoom[option!.id] ?? home.roomWork!.fallback).map((w) => w.id);
      for (const e of c.elements) for (const w of e.work ?? []) expect(allowed).toContain(w);
      for (const i of c.planner.improvements) for (const w of i.work) expect(allowed).toContain(w);
    }
  });

  it('never puts one photo on two designs, or a photo that is not of that room', () => {
    const images = all.flatMap((c) => c.designs.map((d) => d.image)).filter(Boolean);
    expect(new Set(images).size).toBe(images.length);
    // These stock photos are living rooms, so only the Living Room may use them.
    const livingRoomPhotos = [IMG.living, IMG.livingWarm, IMG.lounge, IMG.lounge2, IMG.kitchenDining, IMG.bedroomSoft, IMG.villa];
    for (const c of all.filter((x) => x.key !== 'living room')) {
      for (const photo of livingRoomPhotos) {
        expect(c.designs.map((d) => d.image)).not.toContain(photo);
        expect(c.hero.image).not.toBe(photo);
      }
    }
    // This one is a house exterior with a deck and garden: only the outdoor page may use it.
    for (const c of all.filter((x) => x.key !== 'balcony/outdoor')) {
      expect(c.designs.map((d) => d.image)).not.toContain(IMG.livingModern);
      expect(c.hero.image).not.toBe(IMG.livingModern);
    }
  });
});

describe('living room content', () => {
  const living = livingConfig;

  it('is registered for the Living Room', () => {
    expect(roomConfigFor('Living Room')?.key).toBe(living.key);
    expect(living.noun).toBe('living room');
  });

  it('has at least a dozen distinct designs, including Calm Bouclé Lounge, and no furniture-only or hallway cards', () => {
    expect(living.designs.length).toBeGreaterThanOrEqual(12);
    expect(new Set(living.designs.map((d) => d.title)).size).toBe(living.designs.length);
    const titles = living.designs.map((d) => d.title);
    expect(titles).toContain('Calm Bouclé Lounge');
    expect(titles).not.toContain('Velvet Corner Sofa');
    expect(titles).not.toContain('Limewash Hallway Console');
  });

  it('covers every living room type, style, requirement and element', () => {
    for (const t of living.types) expect(living.designs.some((d) => d.type === t.id)).toBe(true);
    for (const s of living.styles) expect(living.designs.some((d) => d.style === s)).toBe(true);
    for (const n of living.needs) expect(living.designs.some((d) => d.needs.includes(n.id))).toBe(true);
    for (const e of living.elements) expect(living.designs.some((d) => d.elements.includes(e.id))).toBe(true);
  });

  it('refers only to things that exist, with a palette, the six detail rows and highlights', () => {
    const elements = living.elements.map((e) => e.id);
    for (const d of living.designs) {
      expect(living.types.map((t) => t.id)).toContain(d.type);
      expect(living.styles).toContain(d.style);
      for (const e of d.elements) expect(elements).toContain(e);
      for (const c of d.swatches) expect(c).toMatch(/^#[0-9A-F]{6}$/i);
      expect(d.details.map((r) => r.label)).toEqual(['Seating', 'TV wall', 'Storage', 'Walls', 'Lighting', 'Palette']);
      expect(d.special.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('gives each real living-room photo to exactly one design', () => {
    const withPhoto = living.designs.filter((d) => d.image);
    expect(withPhoto).toHaveLength(15);
    expect(new Set(withPhoto.map((d) => d.image)).size).toBe(15);
    expect(withPhoto.map((d) => d.image)).not.toContain(IMG.livingModern);
    // The hero is also one of these photos; a design without a photo never borrows one.
    expect(living.designs.find((d) => d.title === 'Calm Bouclé Lounge')?.image).toBeUndefined();
  });

  it('only describes what a photo-backed design shows, marking the TV wall optional when it is not there', () => {
    for (const d of living.designs.filter((x) => x.image)) {
      const tv = d.details.find((r) => r.label === 'TV wall')!.value;
      const shows = /^(Timber-panelled|Optional|Low|Wall-hung)/.test(tv);
      expect(shows).toBe(true);
    }
  });

  it('shows sofas, tables, curtains and decor as inspiration, and links services only for custom work', () => {
    expect(living.scopeNote).toMatch(/Sofas, tables, curtains and decorative pieces are shown as inspiration/);
    for (const id of ['sofa', 'tables', 'curtains', 'art']) {
      const e = living.elements.find((x) => x.id === id)!;
      expect(e.service).toBeUndefined();
      expect(e.work).toBeUndefined();
      expect(e.note).toMatch(/inspiration/);
    }
    const service = (id: string) => living.elements.find((e) => e.id === id)?.service;
    expect(service('tvunits')).toBe('carpentry');
    expect(service('storage')).toBe('carpentry');
    expect(service('ceiling')).toBe('false ceiling');
    expect(service('walls')).toBe('painting');
    expect(service('mandir')).toBe('carpentry');
    expect(service('flooring')).toBe('full-home');
    expect(living.services.map((s) => s.key)).toEqual(['carpentry', 'painting', 'false ceiling', 'electrical', 'full-home']);
  });

  it('asks how the room is used: people, guests, seating, entertainment, corners and connection', () => {
    expect(living.planner.extra!.map((q) => q.id)).toEqual(['people', 'guests', 'seating', 'tvWall', 'corners', 'connected', 'project']);
    const note = planNote(living, {
      type: 'family',
      improve: ['tv', 'seating'],
      size: 'medium',
      answers: { people: ['5-6'], guests: ['often'], seating: ['sectional'], corners: ['reading', 'prayer'] },
    });
    expect(note).toContain('Family Living Room, medium room');
    expect(note).toContain('Regular users: 5 to 6.');
    expect(note).toContain('Entertaining: Often.');
    expect(note).toContain('Corners: Reading corner, Prayer or mandir corner.');
  });

  it('maps wants to work: a media wall to carpentry and electrical, a false ceiling to ceiling', () => {
    const work = (id: string) => planToBriefPatch(living, brief(), { type: null, improve: [id], size: null }, []).roomWork?.['living']?.work;
    expect(work('tv')).toEqual(['carpentry', 'electrical']);
    expect(work('ceiling')).toEqual(['ceiling']);
    expect(work('wall')).toEqual(['painting', 'carpentry']);
    expect(work('corner')).toEqual(['carpentry']);
  });

  it('brings the Dining Room into the draft only for a combined living-dining project', () => {
    const alone = planToBriefPatch(living, brief(), { type: null, improve: ['tv'], size: null, answers: { project: ['alone'] } }, []);
    expect(alone.answers?.rooms).toEqual(['living']);
    const together = planToBriefPatch(living, brief(), { type: null, improve: ['tv'], size: null, answers: { project: ['together'] } }, []);
    expect(together.answers?.rooms).toEqual(['living', 'dining']);
    expect(together.roomWork?.dining.note).toBe('Part of a combined project with the living room.');
    expect(validateStep(1, serviceCatalog['full-home'], brief(together), '')).toEqual({});
  });

  it('keeps work the customer already chose for the dining room in a combined project', () => {
    const current = brief({ answers: { rooms: ['dining'] }, roomWork: { dining: { work: ['carpentry'], note: 'Crockery unit.' } } });
    const patch = planToBriefPatch(living, current, { type: null, improve: ['tv'], size: null, answers: { project: ['together'] } }, []);
    expect(patch.roomWork?.dining.work).toEqual(['carpentry']);
    expect(patch.roomWork?.dining.note).toBe('Crockery unit. Part of a combined project with the living room.');
  });
});

describe('bathroom content', () => {
  const bathroom = bathroomConfig;

  it('is registered for the Bathroom room', () => {
    expect(roomConfigFor('Bathroom')?.key).toBe(bathroom.key);
    expect(bathroom.noun).toBe('bathroom');
  });

  it('has a gallery of at least a dozen distinct designs, with the three library bathrooms by a clear name', () => {
    expect(bathroom.designs.length).toBeGreaterThanOrEqual(12);
    expect(new Set(bathroom.designs.map((d) => d.title)).size).toBe(bathroom.designs.length);
    const titles = bathroom.designs.map((d) => d.title);
    expect(titles).toContain('Spa Ensuite with Travertine');
    expect(titles).toContain('Slate and Gold Powder Room');
    expect(titles).toContain('Zellige-Tiled Basin Wall');
    expect(titles).not.toContain('Zellige Wash Basin');
  });

  it('covers every bathroom type, style, requirement and element', () => {
    for (const t of bathroom.types) expect(bathroom.designs.some((d) => d.type === t.id)).toBe(true);
    for (const s of bathroom.styles) expect(bathroom.designs.some((d) => d.style === s)).toBe(true);
    for (const n of bathroom.needs) expect(bathroom.designs.some((d) => d.needs.includes(n.id))).toBe(true);
    for (const e of ['vanity', 'shower', 'toilets', 'tiles', 'lighting', 'storage', 'faucets', 'bath', 'partition', 'waterproof', 'ventilation', 'ceiling']) {
      expect(bathroom.designs.some((d) => d.elements.includes(e))).toBe(true);
    }
  });

  it('refers only to things that exist, with palette, six detail rows and highlights', () => {
    const elements = bathroom.elements.map((e) => e.id);
    for (const d of bathroom.designs) {
      expect(bathroom.types.map((t) => t.id)).toContain(d.type);
      expect(bathroom.styles).toContain(d.style);
      for (const e of d.elements) expect(elements).toContain(e);
      for (const c of d.swatches) expect(c).toMatch(/^#[0-9A-F]{6}$/i);
      expect(d.details.map((r) => r.label)).toEqual(['Wall finish', 'Flooring', 'Vanity', 'Shower', 'Fixtures', 'Lighting']);
      expect(d.special.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('gives the only real bathroom photo to the one design it matches, and the hero shows a whole bathroom', () => {
    const withPhoto = bathroom.designs.filter((d) => d.image === IMG.bathroom);
    expect(withPhoto).toHaveLength(1);
    expect(withPhoto[0].title).toBe('Modern Bathroom with Glass Shower Enclosure');
    // The hero is its own photograph, not the one on the design.
    expect(bathroom.hero.image).toBe(CLOUD_IMG.roomsBathroom);
    expect(bathroom.hero.image).not.toBe(withPhoto[0].image);
  });

  it('keeps powder rooms to a basin, not a shower', () => {
    for (const d of bathroom.designs.filter((x) => x.type === 'powder')) {
      expect(d.elements).not.toContain('shower');
      expect(d.details.find((r) => r.label === 'Shower')?.value).toMatch(/None|simple corner/i);
    }
  });

  it('maps elements to the services you listed, and says what is not supplied', () => {
    const service = (id: string) => bathroom.elements.find((e) => e.id === id)?.service;
    expect(service('vanity')).toBe('carpentry');
    expect(service('storage')).toBe('carpentry');
    expect(service('shower')).toBe('plumbing');
    expect(service('toilets')).toBe('plumbing');
    expect(service('faucets')).toBe('plumbing');
    expect(service('lighting')).toBe('electrical');
    expect(service('ventilation')).toBe('electrical');
    expect(service('ceiling')).toBe('false ceiling');
    expect(service('tiles')).toBe('full-home');
    expect(service('waterproof')).toBe('full-home');
    expect(bathroom.elements.find((e) => e.id === 'waterproof')?.note).toMatch(/not just another coat of paint/);
    expect(bathroom.scopeNote).toMatch(/not included unless listed in your quotation/);
    expect(bathroom.services.map((s) => s.key)).toEqual(['plumbing', 'full-home', 'carpentry', 'electrical']);
  });

  it('asks about existing leakage and dampness, and warns that new finishes do not fix them', () => {
    const issues = bathroom.planner.extra!.find((q) => q.id === 'issues')!;
    expect(issues.multi).toBe(true);
    expect(issues.warn?.when).toEqual(expect.arrayContaining(['leak', 'damp', 'drain']));
    expect(issues.warn?.when).not.toContain('none');
    expect(issues.warn?.text).toMatch(/do not fix a leak or dampness/);
  });

  it('plans scope, existing state, shower, layout and technical changes, and writes them into the note', () => {
    expect(bathroom.planner.extra!.map((q) => q.id)).toEqual(['scope', 'existing', 'showerKind', 'layout', 'issues', 'technical']);
    const note = planNote(bathroom, {
      type: 'master',
      improve: ['vanity', 'shower'],
      size: 'medium',
      answers: { scope: ['complete'], existing: ['existing'], showerKind: ['walkin'], layout: ['wetdry', 'storage'], issues: ['damp'], technical: ['plumbing'] },
    });
    expect(note).toContain('Master Ensuite, medium room');
    expect(note).toContain('Scope: Complete bathroom renovation.');
    expect(note).toContain('Layout: Separate shower and dry areas, More storage.');
    expect(note).toContain('Existing issues: Dampness.');
  });

  it('maps what the customer wants to the right work, and a full redesign to all of it', () => {
    const work = (id: string) => planToBriefPatch(bathroom, brief(), { type: null, improve: [id], size: null }, []).roomWork?.bathroom.work;
    expect(work('vanity')).toEqual(['carpentry', 'plumbing']);
    expect(work('tiles')).toEqual(['flooring', 'civil']);
    expect(work('waterproof')).toEqual(['civil']);
    expect(work('lightvent')).toEqual(['electrical']);
    expect(work('layout')).toEqual(['plumbing', 'civil', 'electrical', 'carpentry', 'flooring']);
  });

  it('adds one element of a design to the brief', () => {
    const patch = elementToBriefPatch(bathroom, brief(), 'shower');
    expect(patch.answers?.rooms).toEqual(['bathroom']);
    expect(patch.roomWork?.bathroom.work).toEqual(['plumbing']);
    expect(patch.roomWork?.bathroom.note).toBe('Add: Showers & Enclosures.');
  });
});

describe('kitchen content', () => {
  const kitchen = kitchenConfig;

  it('is registered for the Kitchen room', () => {
    expect(roomConfigFor('Kitchen')?.key).toBe(kitchen.key);
    expect(kitchen.noun).toBe('kitchen');
  });

  it('has a gallery of at least a dozen distinct designs, including the four already in the library', () => {
    expect(kitchen.designs.length).toBeGreaterThanOrEqual(12);
    expect(new Set(kitchen.designs.map((d) => d.title)).size).toBe(kitchen.designs.length);
    const titles = kitchen.designs.map((d) => d.title);
    for (const t of ['Marble Island & Brass', 'Black Granite Galley', 'Handleless Kitchen Run', 'Terrazzo Breakfast Counter']) expect(titles).toContain(t);
  });

  it('keeps each library design under the layout it names', () => {
    const type = (title: string) => kitchen.designs.find((d) => d.title === title)?.type;
    expect(type('Marble Island & Brass')).toBe('island');
    expect(type('Black Granite Galley')).toBe('parallel');
    expect(type('Handleless Kitchen Run')).toBe('straight');
    expect(type('Terrazzo Breakfast Counter')).toBe('compact');
  });

  it('offers eight layout and usage categories, including open-plan and Indian kitchens', () => {
    expect(kitchen.types.map((t) => t.id)).toEqual(['straight', 'l', 'u', 'parallel', 'island', 'compact', 'openplan', 'indian']);
    for (const t of kitchen.types) expect(kitchen.designs.some((d) => d.type === t.id)).toBe(true);
  });

  it('covers every style, requirement and element', () => {
    for (const s of kitchen.styles) expect(kitchen.designs.some((d) => d.style === s)).toBe(true);
    for (const n of kitchen.needs) expect(kitchen.designs.some((d) => d.needs.includes(n.id))).toBe(true);
    for (const e of kitchen.elements) expect(kitchen.designs.some((d) => d.elements.includes(e.id))).toBe(true);
  });

  it('refers only to things that exist, with a palette, the seven detail rows and highlights', () => {
    const elements = kitchen.elements.map((e) => e.id);
    for (const d of kitchen.designs) {
      expect(kitchen.types.map((t) => t.id)).toContain(d.type);
      expect(kitchen.styles).toContain(d.style);
      for (const e of d.elements) expect(elements).toContain(e);
      for (const c of d.swatches) expect(c).toMatch(/^#[0-9A-F]{6}$/i);
      expect(d.details.map((r) => r.label)).toEqual(['Layout', 'Cabinets', 'Countertop', 'Backsplash', 'Hardware', 'Lighting', 'Storage']);
      expect(d.special.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('uses the one real kitchen photo once, on the design that matches it, and never the living-room photo', () => {
    const withPhoto = kitchen.designs.filter((d) => d.image);
    expect(withPhoto).toHaveLength(8);
    expect(withPhoto[0].image).toBe(IMG.kitchen);
    expect(withPhoto[0].title).toBe('Bright Kitchen with Open Shelves');
    expect(withPhoto.map((d) => d.id)).toEqual(expect.arrayContaining(['kitchen-l-japandi', 'kitchen-island-japandi', 'kitchen-open-zoned', 'kitchen-black-galley']));
    for (const d of kitchen.designs) expect(d.image).not.toBe(IMG.kitchenDining);
    expect(kitchen.hero.image).toBe(CLOUD_IMG.roomsKitchen);
    expect(kitchen.hero.image).not.toBe(withPhoto[0].image);
    // The island and marble design the photo does not show carries no photo.
    expect(kitchen.designs.find((d) => d.title === 'Marble Island & Brass')?.image).toBeUndefined();
  });

  it('sends cabinet, countertop and storage choices to the Modular Kitchen service, and the rest to the right trade', () => {
    const service = (id: string) => kitchen.elements.find((e) => e.id === id)?.service;
    for (const id of ['cabinets', 'countertops', 'backsplash', 'storage', 'appliances', 'breakfast', 'islands', 'utility']) expect(service(id)).toBe('modular kitchen');
    expect(service('sinks')).toBe('plumbing');
    expect(service('lighting')).toBe('electrical');
    expect(service('ventilation')).toBe('electrical');
    expect(service('flooring')).toBe('full-home');
    expect(kitchen.services.map((s) => s.key)).toEqual(['modular kitchen', 'plumbing', 'electrical', 'false ceiling', 'full-home']);
  });

  it('does not promise appliances, sinks, taps or tiles', () => {
    expect(kitchen.scopeNote).toMatch(/Appliances, sinks, taps and tiles are not included unless listed in your quotation/);
    expect(kitchen.elements.find((e) => e.id === 'appliances')?.note).toMatch(/not supplied unless listed/);
    expect(kitchen.elements.find((e) => e.id === 'sinks')?.note).toMatch(/not supplied unless listed/);
    expect(kitchen.elements.find((e) => e.id === 'backsplash')?.note).toMatch(/not supplied unless listed/);
  });

  it('plans layout and cooking first, and leaves materials to the Modular Kitchen service', () => {
    expect(kitchen.planner.typeOptions?.map((o) => o.id)).toEqual(['straight', 'l', 'u', 'parallel', 'island', 'openplan', 'advice']);
    expect(kitchen.planner.extra!.map((q) => q.id)).toEqual(['condition', 'users', 'cooking', 'cuisine', 'appliances', 'owned', 'technical']);
    expect(kitchen.planner.intro).toMatch(/Materials and finishes come later, in the Modular Kitchen request/);
    const everything = JSON.stringify(kitchen.planner);
    for (const technical of ['HDHMR', 'acrylic', 'Acrylic', 'plywood', 'laminate']) expect(everything).not.toContain(technical);
  });

  it('writes layout, condition, cooking and appliances into the brief note', () => {
    const note = planNote(kitchen, {
      type: 'l',
      improve: ['storage', 'appliance'],
      size: 'medium',
      answers: { condition: ['replace'], users: ['3-4'], cooking: ['heavy'], cuisine: ['indian'], appliances: ['hob', 'chimney'], owned: ['plan'] },
    });
    expect(note).toContain('L-shaped, medium room');
    expect(note).toContain('Wants: Maximum storage, Dedicated appliance space.');
    expect(note).toContain('Current kitchen: Existing kitchen to be replaced.');
    expect(note).toContain('Cooking style: Indian cooking with frying and tempering.');
    expect(note).toContain('Appliances: Hob, Chimney.');
    expect(note).toContain('Appliances owned: Planning to buy.');
  });

  it('maps wants to the work the request form offers for a kitchen', () => {
    const work = (id: string) => planToBriefPatch(kitchen, brief(), { type: null, improve: [id], size: null }, []).roomWork?.kitchen?.work;
    expect(work('storage')).toEqual(['kitchen']);
    expect(work('appliance')).toEqual(['kitchen', 'electrical']);
    expect(work('lighting')).toEqual(['electrical']);
    expect(work('makeover')).toEqual(['kitchen', 'plumbing', 'electrical', 'flooring', 'painting', 'ceiling']);
  });

  it('passes the full-home request form and adds the Kitchen room', () => {
    const patch = planToBriefPatch(kitchen, brief(), { type: 'l', improve: ['storage'], size: 'medium' }, ['kitchen-marble-island']);
    expect(patch.answers?.rooms).toEqual(['kitchen']);
    expect(validateStep(1, serviceCatalog['full-home'], brief(patch), '')).toEqual({});
    expect(designsById(['kitchen-marble-island'])[0].title).toBe('Marble Island & Brass');
  });
});

describe('balcony and outdoor content', () => {
  const outdoor = balconyConfig;

  it('is registered for Balcony/Outdoor, so every room now has a rich page', () => {
    expect(roomConfigFor('Balcony/Outdoor')?.key).toBe(outdoor.key);
    expect(outdoor.noun).toBe('outdoor space');
    for (const name of ['Bedroom', 'Office/Study', 'Dining Room', 'Bathroom', 'Living Room', 'Kitchen', 'Balcony/Outdoor']) expect(roomConfigFor(name)).not.toBeNull();
  });

  it('has a gallery of at least a dozen distinct designs, with the two library designs sorted into the right type', () => {
    expect(outdoor.designs.length).toBeGreaterThanOrEqual(12);
    expect(new Set(outdoor.designs.map((d) => d.title)).size).toBe(outdoor.designs.length);
    const find = (title: string) => outdoor.designs.find((d) => d.title === title)!;
    expect(find('Teak Deck Balcony').type).toBe('apartment');
    // A sunroom is glazed and covered, so it belongs with covered balconies, not terraces.
    expect(find('Terracotta Sunroom').type).toBe('covered');
    expect(find('Terracotta Sunroom').about).toMatch(/covered, glazed/);
  });

  it('offers ten outdoor space types, each with a design', () => {
    expect(outdoor.types.map((t) => t.id)).toEqual(['apartment', 'terrace', 'patio', 'deck', 'green', 'compact', 'covered', 'dining', 'rooftop', 'utility']);
    for (const t of outdoor.types) expect(outdoor.designs.some((d) => d.type === t.id)).toBe(true);
  });

  it('covers every style, requirement and element, with a palette, six detail rows and highlights', () => {
    for (const s of outdoor.styles) expect(outdoor.designs.some((d) => d.style === s)).toBe(true);
    for (const n of outdoor.needs) expect(outdoor.designs.some((d) => d.needs.includes(n.id))).toBe(true);
    for (const e of outdoor.elements) expect(outdoor.designs.some((d) => d.elements.includes(e.id))).toBe(true);
    for (const d of outdoor.designs) {
      expect(d.details.map((r) => r.label)).toEqual(['Flooring', 'Seating', 'Greenery', 'Privacy', 'Lighting', 'Palette']);
      for (const c of d.swatches) expect(c).toMatch(/^#[0-9A-F]{6}$/i);
      expect(d.special.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('uses the one outdoor photo once, on the deck and garden design it shows, and never on a balcony', () => {
    const withPhoto = outdoor.designs.filter((d) => d.image === IMG.livingModern);
    expect(withPhoto).toHaveLength(1);
    expect(withPhoto[0].type).toBe('deck');
    expect(outdoor.hero.image).toBe(CLOUD_IMG.roomsBalcony);
    expect(outdoor.hero.image).not.toBe(withPhoto[0].image);
    expect(withPhoto[0].details.find((r) => r.label === 'Seating')?.value).toMatch(/^Optional/);
  });

  it('offers plumbing and civil work for a balcony, because drainage and waterproofing matter outdoors', () => {
    const home = serviceCatalog['full-home'];
    const allowed = home.roomWork!.byRoom.balcony.map((w) => w.id);
    for (const w of ['flooring', 'painting', 'electrical', 'carpentry', 'plumbing', 'civil']) expect(allowed).toContain(w);
  });

  it('shows loose furniture, planters and plants as inspiration, and links services only for work Grihvasu does', () => {
    expect(outdoor.scopeNote).toMatch(/Loose furniture, planters and plants are shown as inspiration/);
    const dining = outdoor.elements.find((e) => e.id === 'dining')!;
    expect(dining.service).toBeUndefined();
    expect(dining.work).toBeUndefined();
    expect(outdoor.elements.find((e) => e.id === 'seating')?.note).toMatch(/Loose chairs and cushions are shown as inspiration/);
    expect(outdoor.elements.find((e) => e.id === 'greenery')?.note).toMatch(/Plants and loose planters are inspiration/);
    const service = (id: string) => outdoor.elements.find((e) => e.id === id)?.service;
    expect(service('seating')).toBe('carpentry');
    expect(service('privacy')).toBe('carpentry');
    expect(service('storage')).toBe('carpentry');
    expect(service('lighting')).toBe('electrical');
    expect(service('water')).toBe('plumbing');
    expect(service('weather')).toBe('painting');
    expect(service('flooring')).toBe('full-home');
    expect(outdoor.services.map((s) => s.key)).toEqual(['carpentry', 'painting', 'electrical', 'plumbing', 'full-home']);
  });

  it('does not promise structural changes, enclosures or railing changes', () => {
    expect(outdoor.scopeNote).toMatch(/may need owner or society approval, and load limits are checked by the professional/);
    expect(outdoor.elements.find((e) => e.id === 'pergola')?.note).toMatch(/owner or society approval/);
    expect(outdoor.elements.find((e) => e.id === 'railing')?.note).toMatch(/Grihvasu checks feasibility/);
  });

  it('asks about use, coverage, sun, exposure, drainage and building restrictions', () => {
    expect(outdoor.planner.extra!.map((q) => q.id)).toEqual(['use', 'coverage', 'sun', 'exposure', 'issues', 'approvals']);
    const use = outdoor.planner.extra!.find((q) => q.id === 'use')!;
    expect(use.multi).toBe(true);
    expect(use.options.map((o) => o.id)).toEqual(['relax', 'green', 'dining', 'entertain', 'utility']);
  });

  it('warns about seepage and drainage, and about approvals, and not when there is none', () => {
    const issues = outdoor.planner.extra!.find((q) => q.id === 'issues')!;
    expect(issues.warn?.when).toEqual(expect.arrayContaining(['seepage', 'leak', 'drain']));
    expect(issues.warn?.when).not.toContain('none');
    expect(issues.warn?.text).toMatch(/before any new flooring or finishes/);
    const approvals = outdoor.planner.extra!.find((q) => q.id === 'approvals')!;
    expect(approvals.warn?.when).toEqual(['approval', 'unsure']);
    expect(approvals.warn?.text).toMatch(/owner, society or statutory approval/);
    expect(approvals.warn?.text).toMatch(/you do not need to judge load limits yourself/);
  });

  it('writes the exposure and conditions into the brief note', () => {
    const note = planNote(outdoor, {
      type: 'apartment',
      improve: ['seating', 'plants'],
      size: 'medium',
      answers: { use: ['relax', 'green'], coverage: ['partial'], sun: ['most'], exposure: ['some'], issues: ['seepage'], approvals: ['approval'] },
    });
    expect(note).toContain('Apartment Balcony, medium room');
    expect(note).toContain('Use: A relaxation corner, A green retreat.');
    expect(note).toContain('Coverage: Partly covered.');
    expect(note).toContain('Existing issues: Seepage.');
    expect(note).toContain('Restrictions: Society or owner approval is needed.');
  });

  it('maps wants to work, a utility area to plumbing and carpentry, and a makeover to everything allowed', () => {
    const work = (id: string) => planToBriefPatch(outdoor, brief(), { type: null, improve: [id], size: null }, []).roomWork?.balcony?.work;
    expect(work('seating')).toEqual(['carpentry']);
    expect(work('flooring')).toEqual(['flooring']);
    expect(work('lighting')).toEqual(['electrical']);
    expect(work('utility')).toEqual(['plumbing', 'carpentry']);
    expect(work('makeover')).toEqual(['flooring', 'painting', 'electrical', 'carpentry', 'plumbing', 'civil']);
  });

  it('passes the full-home request form and adds the Balcony/Outdoor room', () => {
    const patch = planToBriefPatch(outdoor, brief(), { type: 'apartment', improve: ['seating'], size: 'small' }, ['outdoor-teak-deck-balcony']);
    expect(patch.answers?.rooms).toEqual(['balcony']);
    expect(validateStep(1, serviceCatalog['full-home'], brief(patch), '')).toEqual({});
    expect(designsById(['outdoor-teak-deck-balcony'])[0].title).toBe('Teak Deck Balcony');
  });
});
