import { apiDesigns } from '@/state/apiDesigns';
import { serviceCatalog } from '@/content/serviceDetails';
import { emptyBrief, emptyItem, type Brief, type ItemEntry } from '@/state/briefStore';
import type { Category } from '@/types/api';
import { briefNotes, cleanNumber, missingRequired, resolveCategoryId, summaryLines, toProjectRequest, validateStep, priorityIds, visibleExtras, visibleQuestions } from '../projectBrief';
import { hasLayoutDiagram } from '@/components/serviceDetail/KitchenLayoutDiagram';

const cats: Category[] = [
  { id: 1, name: 'Carpentry', description: null, serviceGroup: 'INDIVIDUAL_SERVICE', imageUrl: null },
  { id: 2, name: 'Kitchen', description: null, serviceGroup: 'HOME_PROJECT', imageUrl: null },
  { id: 3, name: 'Bedroom', description: null, serviceGroup: 'HOME_PROJECT', imageUrl: null },
];
const brief = (over: Partial<Brief> = {}): Brief => ({ ...emptyBrief(), dayOffset: 2, slot: 'morning', ...over });

describe('every service in the catalogue', () => {
  it.each(Object.values(serviceCatalog).map((s) => [s.key, s] as const))('%s has usable content', (_k, s) => {
    expect(s.heroImages.length).toBeGreaterThan(0);
    expect(s.questions.length).toBeGreaterThan(0);
    expect(s.timeline.length).toBeGreaterThanOrEqual(6);
    expect(s.faqs.length).toBeGreaterThan(0);
    const ids = s.questions.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const q of s.questions) if ('options' in q) expect(q.options.length).toBeGreaterThan(q.kind === 'single' ? 1 : 0);
  });

  it('contains no money amounts in the pricing guidance', () => {
    for (const s of Object.values(serviceCatalog)) {
      expect(s.pricingFactors.length).toBeGreaterThanOrEqual(3);
      const text = [...s.pricingFactors.map((f) => `${f.factor} ${f.meaning}`), s.quoteSummary].join(' ');
      expect(text).not.toMatch(/[₹$]|\d{3}/);
    }
  });
});

describe('conditional questions', () => {
  const carpentry = serviceCatalog.carpentry;

  it('keeps carpentry questions to the items, hardware and general notes', () => {
    expect(visibleQuestions(carpentry, {}).map((q) => q.id)).toEqual(['items', 'hardware', 'requirements']);
  });

  it('asks for painting preparation only when the walls are not in good condition', () => {
    const painting = serviceCatalog.painting;
    expect(visibleQuestions(painting, { condition: 'good' }).map((q) => q.id)).not.toContain('prep');
    expect(visibleQuestions(painting, { condition: 'damp' }).map((q) => q.id)).toContain('prep');
  });

  it('lists unanswered required questions', () => {
    expect(missingRequired(carpentry, {}).map((q) => q.id)).toEqual(['items']);
    expect(missingRequired(carpentry, { items: ['wardrobe'] })).toEqual([]);
  });
});

describe('notes and summary', () => {
  it('writes readable labels, not ids', () => {
    const notes = briefNotes(serviceCatalog.carpentry, brief({ answers: { items: ['wardrobe', 'tv'], hardware: 'softclose' }, area: '120', propertyType: 'apartment' }));
    expect(notes).toContain('Service: Carpentry');
    expect(notes).toContain('Wardrobe, TV unit');
    expect(notes).toContain('Soft-close');
    expect(notes).toContain('Apartment · 120 sq ft');
  });

  it('never exceeds the 4000 character limit', () => {
    const notes = briefNotes(serviceCatalog['full-home'], brief({ answers: { requirements: 'x'.repeat(6000) }, extra: 'y'.repeat(6000) }));
    expect(notes.length).toBeLessThanOrEqual(4000);
  });

  it('points each line at the step that edits it', () => {
    const lines = summaryLines(serviceCatalog.carpentry, brief({ answers: { items: ['tv'] }, budgetId: '1-3l', extra: 'hello' }));
    expect(lines.map((l) => l.step)).toEqual([1, 3, 4]);
  });
});

describe('resolveCategoryId', () => {
  it('uses the service category for an individual service', () => {
    expect(resolveCategoryId(serviceCatalog.carpentry, brief(), cats)).toBe(1);
  });

  it('uses the room only when exactly one room is chosen for a full home', () => {
    expect(resolveCategoryId(serviceCatalog['full-home'], brief({ answers: { rooms: ['kitchen'] } }), cats)).toBe(2);
    expect(resolveCategoryId(serviceCatalog['full-home'], brief({ answers: { rooms: ['kitchen', 'bedroom'] } }), cats)).toBeUndefined();
  });
});

describe('validateStep', () => {
  it('blocks step 1 without required answers, step 2 without a location, step 3 without a time', () => {
    expect(validateStep(1, serviceCatalog.carpentry, brief(), '').requirements).toBeDefined();
    expect(validateStep(2, serviceCatalog.carpentry, brief(), ' ').location).toBeDefined();
    expect(validateStep(3, serviceCatalog.carpentry, brief({ dayOffset: null }), 'x').when).toBeDefined();
    expect(validateStep(3, serviceCatalog.carpentry, brief(), 'x')).toEqual({});
  });
});

describe('toProjectRequest', () => {
  it('builds a full-home request with photos and style', () => {
    const body = toProjectRequest(
      serviceCatalog['full-home'],
      brief({ answers: { rooms: ['kitchen'], style: 'japandi' }, budgetId: '3-8l', timeline: 'ASAP' }),
      ' Madhapur ',
      2,
      { floorPlans: ['https://img/plan.jpg'], photos: ['https://img/1.jpg'] },
    );
    expect(body).toMatchObject({ requestType: 'FULL_HOME_PROJECT', categoryId: 2, location: 'Madhapur', preferredStyle: 'Japandi', budgetMin: 300000, preferredTimeline: 'ASAP' });
    expect(body.inspirationImageUrls).toEqual(['https://img/plan.jpg', 'https://img/1.jpg']);
  });
});

describe('full home: work per room', () => {
  const home = serviceCatalog['full-home'];

  it('has no single global work question any more', () => {
    expect(home.questions.map((q) => q.id)).not.toContain('work');
    expect(home.roomWork).toBeDefined();
  });

  it('asks what each chosen room needs before moving on', () => {
    const b = brief({ answers: { rooms: ['living', 'kitchen'] }, roomWork: { living: { work: ['painting'], note: '' } } });
    expect(validateStep(1, home, b, '').requirements).toMatch(/Kitchen needs/);
    const done = brief({ answers: { rooms: ['living', 'kitchen'] }, roomWork: { living: { work: ['painting'], note: '' }, kitchen: { work: [], note: 'new layout' } } });
    expect(validateStep(1, home, done, '')).toEqual({});
  });

  it('writes one line per room with its own work and note, and ignores rooms no longer selected', () => {
    const lines = summaryLines(
      home,
      brief({
        answers: { rooms: ['living'] },
        roomWork: { living: { work: ['painting', 'ceiling'], note: 'TV unit' }, bedroom: { work: ['flooring'], note: '' } },
      }),
    );
    const living = lines.find((l) => l.label === 'Living Room');
    expect(living?.value).toBe('Painting, False ceiling - "TV unit"');
    expect(lines.find((l) => l.label === 'Bedroom')).toBeUndefined();
  });

  it('offers kitchen work only in the kitchen', () => {
    const kitchenOptions = home.roomWork!.byRoom.kitchen.map((o) => o.id);
    expect(kitchenOptions).toContain('kitchen');
    expect(home.roomWork!.byRoom.bedroom.map((o) => o.id)).not.toContain('kitchen');
  });

  it('lists floor plans and photos separately in the notes', () => {
    const notes = briefNotes(home, brief({ answers: { rooms: ['living'] }, roomWork: { living: { work: ['painting'], note: '' } }, floorPlans: ['a'], photos: ['b', 'c'] }));
    expect(notes).toContain('Floor plan: 1 attached');
    expect(notes).toContain('Room photos: 2 attached');
  });
});

describe('process order', () => {
  it.each(Object.values(serviceCatalog).map((s) => [s.key, s] as const))('%s assigns the professional before any site assessment or quotation', (_k, s) => {
    const titles = s.timeline.map((t) => t.title.toLowerCase());
    const assigned = titles.findIndex((t) => t.includes('professional is assigned'));
    const assessment = titles.findIndex((t) => t.includes('site assessment') || t.includes('site measurement') || t.includes('inspection'));
    const quotation = titles.findIndex((t) => t.includes('quotation'));
    expect(assigned).toBeGreaterThanOrEqual(0);
    expect(assessment).toBeGreaterThan(assigned);
    expect(quotation).toBeGreaterThan(assessment);
  });
});

describe('carpentry: configure each item', () => {
  const carpentry = serviceCatalog.carpentry;
  const item = (over: Partial<ItemEntry> = {}): ItemEntry => ({ ...emptyItem(), ...over });

  it('captures a sliding wardrobe with size, material, finish and extras in one line', () => {
    const b = brief({
      answers: { items: ['wardrobe'] },
      itemWork: {
        wardrobe: item({ type: 'sliding', material: 'plywood', finish: 'laminate', width: '8', height: '9', depth: '2', extras: ['drawers', 'loft'], room: 'bedroom', quantity: '2' }),
      },
    });
    const lines = summaryLines(carpentry, b);
    const wardrobe = lines.find((l) => l.label === 'Wardrobe x2');
    expect(wardrobe?.value).toBe('Sliding wardrobe | Plywood | Laminate | W 8 x H 9 x D 2 ft | Internal drawers, Loft storage | in Bedroom');
  });

  it('allows several items at once and needs a type for each', () => {
    const b = brief({ answers: { items: ['wardrobe', 'tv', 'furniture'] }, itemWork: { wardrobe: item({ type: 'hinged' }), tv: item({ type: 'wall' }) } });
    expect(validateStep(1, carpentry, b, '').requirements).toMatch(/Custom furniture/);
    const done = brief({ answers: { items: ['wardrobe', 'tv'] }, itemWork: { wardrobe: item({ type: 'hinged' }), tv: item({ type: 'wall' }) } });
    expect(validateStep(1, carpentry, done, '')).toEqual({});
  });

  it('asks a repair what is wrong instead of a type, and records no size', () => {
    const empty = brief({ answers: { items: ['repair'] } });
    expect(validateStep(1, carpentry, empty, '').requirements).toBeDefined();
    const b = brief({ answers: { items: ['repair'] }, itemWork: { repair: item({ extras: ['hinges', 'polish'], width: '5', note: 'kitchen cabinet' }) } });
    expect(validateStep(1, carpentry, b, '')).toEqual({});
    expect(summaryLines(carpentry, b).find((l) => l.label === 'Repair or modification')?.value).toBe('Loose hinges, Polishing | "kitchen cabinet"');
  });

  it('records "not sure" instead of a size', () => {
    const b = brief({ answers: { items: ['tv'] }, itemWork: { tv: item({ type: 'floating', width: '6', sizeUnsure: true }) } });
    expect(summaryLines(carpentry, b).find((l) => l.label === 'TV unit')?.value).toContain('size not sure yet');
  });

  it('only offers materials and finishes that suit each item', () => {
    const specs = carpentry.itemConfig!.specs;
    expect(specs.wardrobe.materials).not.toContain('solid');
    expect(specs.tv.materials).toContain('solid');
    expect(specs.doors.finishes).not.toContain('acrylic');
    expect(specs.repair.materials).toEqual([]);
    const known = carpentry.itemConfig!.materials.map((m) => m.id);
    for (const spec of Object.values(specs)) for (const m of spec.materials) expect(known).toContain(m);
  });

  it('ignores a material that does not suit the item any more', () => {
    const b = brief({ answers: { items: ['wardrobe'] }, itemWork: { wardrobe: item({ type: 'hinged', material: 'solid' }) } });
    expect(summaryLines(carpentry, b).find((l) => l.label === 'Wardrobe')?.value).toBe('Hinged wardrobe');
  });

  it('has carpentry-specific design ideas in every category, each tied to an item', () => {
    const { designs, categories } = carpentry.inspiration;
    for (const c of categories!) expect(designs!.some((d) => d.category === c.id)).toBe(true);
    const items = carpentry.questions.find((q) => q.id === 'items');
    const itemIds = items && 'options' in items ? items.options.map((o) => o.id) : [];
    for (const d of designs!) expect(itemIds).toContain(d.itemId);
  });

  it('resolves an attached carpentry design for the request notes', () => {
    const b = brief({ answers: { items: ['wardrobe'] }, designs: ['carp-sliding-wardrobe'] });
    expect(briefNotes(carpentry, b)).toContain('Sliding wardrobe');
  });

  it('explains pricing with hardware and installation factors and a site-measurement note', () => {
    const factors = carpentry.pricingFactors.map((f) => f.factor);
    expect(factors).toEqual(expect.arrayContaining(['Hardware and accessories', 'Installation and removal']));
    expect(carpentry.pricingNote).toMatch(/site measurement/);
  });

  it('has the practical FAQs and the corrected measurement step', () => {
    expect(carpentry.faqs.length).toBeGreaterThanOrEqual(8);
    expect(carpentry.timeline.map((t) => t.title)).toContain('Site measurement and design confirmation');
  });
});

describe('false ceiling: design each room', () => {
  const ceiling = serviceCatalog['false ceiling'];
  const room = (over: Partial<ItemEntry> = {}): ItemEntry => ({ ...emptyItem(), ...over });

  it('lets each room have its own design, lighting and size', () => {
    const b = brief({
      answers: { rooms: ['living', 'bedroom', 'dining'] },
      itemWork: {
        living: room({ type: 'layered', extras: ['cove', 'spot'], width: '16', depth: '14', height: '10', choices: { condition: 'concrete', removal: 'no', fanac: 'retain' } }),
        bedroom: room({ type: 'simple', extras: ['none'] }),
        dining: room({ type: 'cove', extras: ['profile'] }),
      },
    });
    const lines = summaryLines(ceiling, b);
    expect(lines.find((l) => l.label === 'Living Room')?.value).toBe(
      'Layered / Multi-level | W 16 x H 10 x D 14 ft | Cove lighting, Recessed spotlights | Current ceiling condition: Plain concrete ceiling | Remove the existing ceiling: No | Fan and AC: Retain',
    );
    expect(lines.find((l) => l.label === 'Bedroom')?.value).toBe('Simple / Single-level | No lighting changes');
    expect(lines.find((l) => l.label === 'Dining Room')?.value).toBe('Cove ceiling | Linear profile lights');
  });

  it('needs a design for every chosen room, and "Not sure yet" counts', () => {
    const b = brief({ answers: { rooms: ['living', 'kitchen'] }, itemWork: { living: room({ type: 'layered' }) } });
    expect(validateStep(1, ceiling, b, '').requirements).toMatch(/Kitchen/);
    expect(validateStep(1, ceiling, b, '').requirements).not.toMatch(/repair/);
    const done = brief({ answers: { rooms: ['living', 'kitchen'] }, itemWork: { living: room({ type: 'layered' }), kitchen: room({ type: 'unsure' }) } });
    expect(validateStep(1, ceiling, done, '')).toEqual({});
  });

  it('keeps material as one question and lighting, size and condition per room', () => {
    expect(ceiling.questions.map((q) => q.id)).toEqual(['rooms', 'type', 'requirements']);
    const spec = ceiling.itemConfig!.specs.living;
    expect(spec.extras.map((e) => e.id)).toEqual(['cove', 'spot', 'profile', 'decor', 'retain', 'none', 'advice']);
    expect(spec.choices!.map((c) => c.id)).toEqual(['condition', 'removal', 'fanac']);
    expect(spec.noQuantity).toBe(true);
    expect(spec.dimensionLabels?.height).toMatch(/optional/);
  });

  it('keeps "No lighting changes" and "Need advice" from combining with other lighting', () => {
    expect(ceiling.itemConfig!.specs.living.exclusiveExtras).toEqual(['none', 'advice']);
  });

  it('tells the professional to confirm moisture suitability in kitchens, bathrooms and balconies only', () => {
    const specs = ceiling.itemConfig!.specs;
    for (const id of ['kitchen', 'bathroom', 'balcony']) expect(specs[id].notice).toMatch(/Moisture/);
    for (const id of ['living', 'bedroom', 'dining', 'study']) expect(specs[id].notice).toBeUndefined();
  });

  it('has ceiling-specific design ideas for each room, tied to the room options', () => {
    const { designs, categories } = ceiling.inspiration;
    for (const c of categories!) expect(designs!.some((d) => d.category === c.id)).toBe(true);
    const roomIds = ceiling.itemConfig!.specs ? Object.keys(ceiling.itemConfig!.specs) : [];
    for (const d of designs!) if (d.itemId) expect(roomIds).toContain(d.itemId);
    for (const d of designs!) expect(d.tags.length).toBeGreaterThanOrEqual(3);
  });

  it('separates ceiling work from lighting provision and electrical work', () => {
    expect(ceiling.included.find((i) => i.title === 'Lighting integration')?.body).toMatch(/not the electrical work/);
    expect(ceiling.exclusions.join(' ')).toMatch(/wiring are included only when specified/);
    expect(ceiling.pricingNote).toMatch(/ceiling work, lighting-related work and optional additions/);
  });

  it('keeps the sequence with assignment before the site assessment, and has 9 FAQs', () => {
    expect(ceiling.timeline.map((t) => t.title).slice(0, 4)).toEqual(['You send your requirements', 'Grihvasu reviews your request', 'A suitable professional is assigned', 'Site assessment']);
    expect(ceiling.timeline[3].body).toMatch(/technically feasible/);
    expect(ceiling.faqs).toHaveLength(9);
  });

  it('attaches ceiling designs to the request notes', () => {
    const b = brief({ answers: { rooms: ['living'] }, itemWork: { living: room({ type: 'cove' }) }, designs: ['ceil-living-layered'] });
    expect(briefNotes(ceiling, b)).toContain('Modern layered living ceiling');
  });
});

describe('electrical: describe the need, not the diagnosis', () => {
  const electrical = serviceCatalog.electrical;
  const room = (over: Partial<ItemEntry> = {}): ItemEntry => ({ ...emptyItem(), ...over });
  const ids = (a: Parameters<typeof visibleQuestions>[1]) => visibleQuestions(electrical, a).map((q) => q.id);

  it('shows follow-up questions only for the work that was chosen', () => {
    expect(ids({})).not.toEqual(expect.arrayContaining(['lightKinds', 'faultType', 'newFor']));
    expect(ids({ work: ['lighting'] })).toContain('lightKinds');
    expect(ids({ work: ['lighting'] })).not.toContain('fanWork');
    expect(ids({ work: ['fans', 'mcb', 'smart'] })).toEqual(expect.arrayContaining(['fanWork', 'mcbWork', 'smartKinds']));
    expect(ids({ work: ['fault'] })).toEqual(expect.arrayContaining(['faultType', 'faultWhen', 'issue']));
  });

  it('lets several kinds of work be chosen together', () => {
    const q = electrical.questions.find((x) => x.id === 'work');
    expect(q?.kind).toBe('multi');
    expect(missingRequired(electrical, { work: ['new', 'lighting', 'switchboard'] }).map((m) => m.id)).toEqual(['rooms']);
  });

  it('offers a room only the work that was chosen at service level', () => {
    const cfg = electrical.itemConfig!;
    const spec = cfg.specs.living;
    const offered = (answers: Parameters<typeof visibleQuestions>[1]) => visibleExtras(cfg, spec, answers).map((e) => e.id);
    expect(offered({ work: ['lighting'] })).toEqual(['lighting', 'appliance', 'other']);
    expect(offered({ work: ['lighting', 'fans', 'points'] })).toEqual(['lighting', 'sockets', 'fan', 'appliance', 'other']);
  });

  it('records what each room needs, and ignores work that was later unselected', () => {
    const b = brief({
      answers: { work: ['lighting'], rooms: ['living', 'kitchen'] },
      itemWork: { living: room({ extras: ['lighting', 'fan'], note: 'warm light' }), kitchen: room({ extras: ['appliance'] }) },
    });
    const lines = summaryLines(electrical, b);
    expect(lines.find((l) => l.label === 'Living Room')?.value).toBe('Lighting installation | "warm light"');
    expect(lines.find((l) => l.label === 'Kitchen')?.value).toBe('Appliance connections');
  });

  it('needs work or a note for every chosen room, with no type to pick', () => {
    const b = brief({ answers: { work: ['lighting'], rooms: ['living', 'bedroom'] }, itemWork: { living: room({ extras: ['lighting'] }) } });
    expect(validateStep(1, electrical, b, '').requirements).toMatch(/Bedroom/);
    const done = brief({ answers: { work: ['lighting'], rooms: ['living', 'bedroom'] }, itemWork: { living: room({ extras: ['lighting'] }), bedroom: room({ note: 'check the wiring' }) } });
    expect(validateStep(1, electrical, done, '')).toEqual({});
  });

  it('does not count work from a category that is no longer selected', () => {
    const b = brief({ answers: { work: ['lighting'], rooms: ['living'] }, itemWork: { living: room({ extras: ['fan'] }) } });
    expect(validateStep(1, electrical, b, '').requirements).toMatch(/Living Room/);
  });

  it('keeps every point count optional and offers "not sure"', () => {
    const points = ['pLights', 'pFans', 'pSockets', 'pBoards', 'pOther', 'pUnsure'];
    for (const id of points) expect(electrical.questions.find((q) => q.id === id)?.required).toBeFalsy();
    expect(electrical.questions.find((q) => q.id === 'pLights')?.hint).toMatch(/electrical point is a place/);
  });

  it('asks the age of the installation unless the building is new', () => {
    expect(ids({ condition: 'good' })).toContain('age');
    expect(ids({ condition: 'new' })).not.toContain('age');
    expect(ids({ condition: 'old' })).toContain('issue');
  });

  it('warns about urgent hazards on the page and in the request form', () => {
    expect(electrical.safetyNotice).toMatch(/Sparks, a burning smell or exposed live wiring/);
    expect(electrical.safetyNotice).toMatch(/not an emergency call-out service/);
    expect(serviceCatalog.carpentry.safetyNotice).toBeUndefined();
  });

  it('separates supplying products from installing them', () => {
    expect(electrical.exclusions[0]).toMatch(/Supply of light fittings, fans, switches and smart devices is not included unless specified/);
    expect(electrical.pricingNote).toMatch(/Supply of products is shown separately/);
    expect(electrical.included.find((i) => i.title === 'Lighting and fans')?.body).toMatch(/as specified in the quotation/);
  });

  it('adds restoration, distribution board and special requirements to the pricing factors', () => {
    expect(electrical.pricingFactors.map((f) => f.factor)).toEqual(
      expect.arrayContaining(['Wall restoration', 'Distribution board and safety', 'Specialised requirements', 'Switches and fittings']),
    );
  });

  it('has switch and lighting references in six categories, tied to the work that suits them', () => {
    const { designs, categories } = electrical.inspiration;
    expect(categories).toHaveLength(6);
    for (const c of categories!) expect(designs!.some((d) => d.category === c.id)).toBe(true);
    const work = electrical.questions.find((q) => q.id === 'work');
    const workIds = work && 'options' in work ? work.options.map((o) => o.id) : [];
    for (const d of designs!) expect(workIds).toContain(d.itemId);
    expect(electrical.inspirationTitle).toBe('Explore switches and lighting');
  });

  it('completes with testing and safety checks, and has 9 FAQs including the urgent case', () => {
    expect(electrical.timeline[7].body).toMatch(/testing and safety checks/);
    expect(electrical.faqs).toHaveLength(9);
    expect(electrical.faqs.find((f) => /tripping/.test(f.question))?.answer).toMatch(/emergency number/);
  });
});

describe('modular kitchen: plan the kitchen', () => {
  const kitchen = serviceCatalog['modular kitchen'];
  const ids = (a: Parameters<typeof visibleQuestions>[1]) => visibleQuestions(kitchen, a).map((q) => q.id);
  const layout = kitchen.questions.find((q) => q.id === 'layout');
  const layoutOptions = layout && 'options' in layout ? layout.options : [];

  it('shows every layout as a floor-plan sketch, except "Need advice"', () => {
    expect(layoutOptions.map((o) => o.id)).toEqual(['straight', 'l', 'u', 'parallel', 'island', 'advice']);
    for (const o of layoutOptions.filter((x) => x.id !== 'advice')) expect(hasLayoutDiagram(o.diagram)).toBe(true);
    expect(layoutOptions.find((o) => o.id === 'advice')?.diagram).toBeUndefined();
  });

  it('asks for the wall lengths that the chosen layout has', () => {
    expect(ids({})).not.toEqual(expect.arrayContaining(['wallA']));
    expect(ids({ layout: 'straight' })).toEqual(expect.arrayContaining(['wallA']));
    expect(ids({ layout: 'straight' })).not.toContain('wallB');
    expect(ids({ layout: 'l' })).toEqual(expect.arrayContaining(['wallA', 'wallB']));
    expect(ids({ layout: 'l' })).not.toContain('wallC');
    expect(ids({ layout: 'u' })).toEqual(expect.arrayContaining(['wallA', 'wallB', 'wallC']));
    expect(ids({ layout: 'advice' })).not.toContain('wallA');
  });

  it('asks whether to dismantle only when there is an existing kitchen', () => {
    expect(ids({ kcond: 'new' })).not.toContain('dismantle');
    expect(ids({})).not.toContain('dismantle');
    expect(ids({ kcond: 'replace' })).toContain('dismantle');
  });

  it('asks about ownership and models only once appliances are chosen', () => {
    expect(ids({})).not.toEqual(expect.arrayContaining(['owned', 'applianceModels']));
    expect(ids({ appliances: ['hob'] })).toEqual(expect.arrayContaining(['owned', 'applianceModels']));
    expect(ids({ appliances: [] })).not.toContain('owned');
  });

  it('only needs the layout; every other question stays optional', () => {
    expect(missingRequired(kitchen, {}).map((q) => q.id)).toEqual(['layout']);
    expect(missingRequired(kitchen, { layout: 'advice' })).toEqual([]);
  });

  it('offers the extra appliances, storage and usage choices', () => {
    const options = (id: string) => {
      const q = kitchen.questions.find((x) => x.id === id);
      return q && 'options' in q ? q.options.map((o) => o.id) : [];
    };
    expect(options('appliances')).toEqual(expect.arrayContaining(['purifier', 'washer', 'fridge-built', 'other']));
    expect(options('storage')).toEqual(expect.arrayContaining(['cutlery', 'undersink', 'waste', 'corner', 'garage']));
    expect(options('priorities')).toHaveLength(8);
    expect(options('kcond')).toEqual(['new', 'replace', 'partial', 'cabinets', 'advice']);
  });

  it('writes a readable kitchen brief with layout, walls, appliances and usage', () => {
    const b = brief({
      answers: {
        layout: 'l',
        wallA: '12',
        wallB: '9.5',
        kcond: 'replace',
        dismantle: 'yes',
        cabinet: 'hdhmr',
        counter: 'quartz',
        counterColour: 'light',
        storage: ['tandem', 'waste'],
        appliances: ['hob', 'chimney'],
        owned: 'plan',
        priorities: ['storage', 'drawers'],
      },
    });
    const notes = briefNotes(kitchen, b);
    expect(notes).toContain('Which layout do you prefer?: L-shaped');
    expect(notes).toContain('Wall A length (the main counter wall): 12 ft');
    expect(notes).toContain('Wall B length (the next counter wall): 9.5 ft');
    expect(notes).toContain('Does the existing kitchen need to be dismantled?: Yes');
    expect(notes).toContain('Tandem boxes, Waste segregation units');
    expect(notes).toContain('Do you already own these appliances?: Planning to purchase');
    expect(notes).toContain('Maximum storage, Easy-to-access drawers');
  });

  it('keeps the four existing library kitchens, with their photos, and adds six categories', () => {
    const { designs, categories } = kitchen.inspiration;
    expect(categories).toHaveLength(6);
    for (const id of ['g2', 'g9', 'g13', 'g20']) expect(designs!.find((d) => d.id === id)?.image).toBeTruthy();
    for (const c of categories!) expect(designs!.some((d) => d.category === c.id)).toBe(true);
    for (const d of designs!) if (d.itemId) expect(layoutOptions.map((o) => o.id)).toContain(d.itemId);
    for (const d of designs!) expect(d.tags.length).toBe(4);
  });

  it('puts the chosen layout first via the priority question', () => {
    expect(kitchen.priorityQuestion).toBe('layout');
    expect(priorityIds(kitchen, { layout: 'island' })).toEqual(['island']);
    expect(priorityIds(serviceCatalog.electrical, { work: ['lighting', 'fans'] })).toEqual(['lighting', 'fans']);
    expect(priorityIds(serviceCatalog.painting, { scope: 'interior' })).toEqual([]);
  });

  it('attaches a library kitchen to the request with their photos', () => {
    const body = toProjectRequest(kitchen, brief({ answers: { layout: 'island' }, designs: ['g2', 'kit-l-handleless'] }), 'Madhapur', 4, { floorPlans: [], photos: [] });
    expect(body.inspirationImageUrls?.length).toBe(2);
    expect(briefNotes(kitchen, brief({ answers: { layout: 'island' }, designs: ['g2', 'kit-l-handleless'] }))).toContain('Handleless L-shaped kitchen');
  });

  it('has the eight pricing factors, 10 FAQs and the site measurement step', () => {
    expect(kitchen.pricingFactors.map((f) => f.factor)).toEqual(
      expect.arrayContaining(['Site preparation', 'Plumbing and electrical', 'Appliances', 'Countertop']),
    );
    expect(kitchen.faqs).toHaveLength(10);
    expect(kitchen.timeline[3].title).toBe('Site assessment and measurement');
    expect(kitchen.related).toEqual(['plumbing', 'electrical', 'false ceiling']);
  });
});

describe('number input', () => {
  it('keeps what was typed: digits with one decimal point', () => {
    expect(cleanNumber('12')).toBe('12');
    expect(cleanNumber('1800')).toBe('1800');
    expect(cleanNumber('9.5')).toBe('9.5');
    expect(cleanNumber('10.')).toBe('10.');
    expect(cleanNumber('1.2.3')).toBe('1.2');
    expect(cleanNumber('ab7c')).toBe('7');
    expect(cleanNumber('')).toBe('');
  });
});

describe('painting: colours, finishes and surfaces', () => {
  const painting = serviceCatalog.painting;
  const ids = (a: Parameters<typeof visibleQuestions>[1]) => visibleQuestions(painting, a).map((q) => q.id);
  const options = (id: string) => {
    const q = painting.questions.find((x) => x.id === id);
    return q && 'options' in q ? q.options : [];
  };
  const room = (over: Partial<ItemEntry> = {}): ItemEntry => ({ ...emptyItem(), ...over });

  it('asks for rooms only for interior work and exterior areas only for exterior work', () => {
    expect(ids({ scope: 'interior' })).toContain('rooms');
    expect(ids({ scope: 'interior' })).not.toContain('exteriorAreas');
    expect(ids({ scope: 'exterior' })).toContain('exteriorAreas');
    expect(ids({ scope: 'exterior' })).not.toContain('rooms');
    expect(ids({ scope: 'both' })).toEqual(expect.arrayContaining(['rooms', 'exteriorAreas']));
  });

  it('does not need rooms for an exterior job, and needs exterior areas instead', () => {
    expect(missingRequired(painting, { scope: 'exterior', surfaces: ['walls'] }).map((q) => q.id)).toEqual(['exteriorAreas']);
    expect(missingRequired(painting, { scope: 'interior', surfaces: ['walls'], rooms: ['living'] })).toEqual([]);
  });

  it('collects the surfaces to paint, including ceilings, woodwork and metal', () => {
    expect(options('surfaces').map((o) => o.id)).toEqual(['walls', 'ceilings', 'doors', 'wood', 'metal', 'other']);
    expect(ids({ surfaces: ['ceilings'] })).toContain('ceilingArea');
    expect(ids({ surfaces: ['walls'] })).not.toContain('ceilingArea');
  });

  it('keeps paint finish and decorative treatment as separate choices', () => {
    expect(options('finish').map((o) => o.id)).toEqual(['matt', 'satin', 'gloss', 'eggshell', 'advice']);
    expect(options('decor').map((o) => o.id)).toEqual(['textured', 'limewash', 'accent', 'specialty', 'none', 'advice']);
    expect(options('finish').map((o) => o.id)).not.toEqual(expect.arrayContaining(['textured', 'limewash']));
  });

  it('offers six wall conditions and explains dampness only when it is chosen', () => {
    expect(options('condition').map((o) => o.id)).toEqual(['good', 'minor', 'peeling', 'damp', 'major', 'unknown']);
    expect(ids({ condition: 'good' })).not.toContain('dampNote');
    expect(ids({ condition: 'damp' })).toContain('dampNote');
    const note = visibleQuestions(painting, { condition: 'damp' }).find((q) => q.id === 'dampNote');
    expect(note?.kind === 'note' && note.text).toMatch(/underlying cause/);
  });

  it('asks about preparation only when the walls are not in good shape', () => {
    expect(ids({ condition: 'good' })).not.toContain('prep');
    expect(ids({ condition: 'unknown' })).not.toContain('prep');
    for (const c of ['minor', 'peeling', 'damp', 'major']) expect(ids({ condition: c })).toContain('prep');
  });

  it('never puts an info note into the summary', () => {
    const lines = summaryLines(painting, brief({ answers: { condition: 'damp', scope: 'interior' } }));
    expect(lines.map((l) => l.label)).not.toContain('About dampness');
  });

  it('offers six palettes as swatches, plus advice, and a paint quality preference', () => {
    const palettes = options('palette');
    expect(palettes.map((o) => o.id)).toEqual(['warm', 'cool', 'earthy', 'nature', 'pastel', 'bold', 'advice']);
    for (const o of palettes.filter((x) => x.id !== 'advice')) {
      expect(o.swatches!.length).toBeGreaterThanOrEqual(3);
      for (const c of o.swatches!) expect(c).toMatch(/^#[0-9A-F]{6}$/i);
    }
    expect(options('quality').map((o) => o.id)).toEqual(['standard', 'premium', 'luxury', 'advice']);
  });

  it('lets each room have its own colours and an accent wall, all optional', () => {
    const spec = painting.itemConfig!.specs.bedroom;
    expect(spec.optional).toBe(true);
    expect(spec.exclusiveExtras).toEqual(['advice']);
    expect(spec.choices?.map((c) => c.id)).toEqual(['accent']);
    const b = brief({
      answers: { scope: 'interior', rooms: ['living', 'bedroom'] },
      itemWork: { living: room({ extras: ['warm'], choices: { accent: 'yes' }, note: 'sage behind sofa' }) },
    });
    expect(validateStep(1, painting, { ...b, answers: { ...b.answers, surfaces: ['walls'] } }, '')).toEqual({});
    expect(summaryLines(painting, b).find((l) => l.label === 'Living Room')?.value).toBe('Warm neutrals | Accent wall: Yes | "sage behind sofa"');
  });

  it('ignores room colour cards when the job is exterior only', () => {
    const b = brief({ answers: { scope: 'exterior', rooms: ['living'] }, itemWork: { living: room({ extras: ['warm'] }) } });
    expect(summaryLines(painting, b).find((l) => l.label === 'Living Room')).toBeUndefined();
  });

  it('has painting ideas in six categories with a palette, a finish and a surface', () => {
    const { designs, categories } = painting.inspiration;
    expect(categories).toHaveLength(6);
    for (const c of categories!) expect(designs!.some((d) => d.category === c.id)).toBe(true);
    for (const d of designs!) {
      expect(d.swatches!.length).toBeGreaterThanOrEqual(3);
      expect(d.tags).toHaveLength(3);
    }
    const roomIds = paintingRoomIds(painting);
    for (const d of designs!) if (d.itemId) expect(roomIds).toContain(d.itemId);
    expect(painting.inspirationTitle).toBe('Explore painting ideas');
  });

  it('attaches a painting idea to the request notes', () => {
    const b = brief({ answers: { scope: 'interior' }, designs: ['paint-living-accent'] });
    expect(briefNotes(painting, b)).toContain('Living room with sage accent wall');
  });

  it('adds coats and surface treatment to pricing, and the masking note', () => {
    expect(painting.pricingFactors.map((f) => f.factor)).toEqual(expect.arrayContaining(['Number of coats', 'Height and access', 'Additional treatments']));
    expect(painting.pricingNote).toMatch(/masking and protection/);
    expect(painting.faqs).toHaveLength(11);
    expect(painting.related).toEqual(['false ceiling', 'carpentry', 'full home renovation']);
  });
});

describe('plumbing: repair and installation journeys', () => {
  const plumbing = serviceCatalog.plumbing;
  const ids = (a: Parameters<typeof visibleQuestions>[1]) => visibleQuestions(plumbing, a).map((q) => q.id);
  const options = (id: string) => {
    const q = plumbing.questions.find((x) => x.id === id);
    return q && 'options' in q ? q.options.map((o) => o.id) : [];
  };
  const area = (over: Partial<ItemEntry> = {}): ItemEntry => ({ ...emptyItem(), ...over });
  const REPAIR_ONLY = ['problem', 'now', 'affects', 'since'];
  const INSTALL_ONLY = ['installType', 'fixtureCount', 'connections', 'purchased'];

  it('shows nothing extra until work is chosen, then only that journey', () => {
    for (const q of [...REPAIR_ONLY, ...INSTALL_ONLY]) expect(ids({})).not.toContain(q);
    expect(ids({ work: ['leak'] })).toEqual(expect.arrayContaining(REPAIR_ONLY));
    for (const q of INSTALL_ONLY) expect(ids({ work: ['leak'] })).not.toContain(q);
    expect(ids({ work: ['fittings'] })).toEqual(expect.arrayContaining(INSTALL_ONLY));
    for (const q of REPAIR_ONLY) expect(ids({ work: ['fittings'] })).not.toContain(q);
  });

  it('lets repair and installation be requested together', () => {
    const both = ids({ work: ['leak', 'bathroom'] });
    expect(both).toEqual(expect.arrayContaining([...REPAIR_ONLY, ...INSTALL_ONLY]));
  });

  it('opens follow-ups for each kind of work', () => {
    expect(ids({ work: ['bathroom'] })).toContain('bathWork');
    expect(ids({ work: ['kitchen'] })).toContain('kitchenWork');
    expect(ids({ work: ['fittings'] })).toContain('fittingKinds');
    expect(ids({ work: ['drainage'] })).toContain('drainWork');
    expect(ids({ work: ['geyser'] })).toContain('geyserWork');
    expect(ids({ work: ['pipeline'] })).toContain('pipeKinds');
    expect(ids({ work: ['tank'] })).toContain('pipeKinds');
    expect(ids({ work: ['bathroom'] })).not.toContain('kitchenWork');
  });

  it('lists the repair problems, urgency levels and eight work categories', () => {
    expect(options('problem')).toEqual(['pipe', 'tap', 'blocked', 'pressure', 'flush', 'overflow', 'nowater', 'other']);
    expect(options('urgency')).toEqual(['urgent', 'soon', 'planned', 'unsure']);
    expect(options('work')).toHaveLength(8);
    expect(options('installType')).toEqual(['new', 'replace', 'relocate', 'repair']);
    expect(options('pipeKinds')).toEqual(['supply', 'wastewater', 'hot', 'overhead', 'underground', 'unsure']);
  });

  it('needs the work, an urgency and an area, and nothing else', () => {
    expect(missingRequired(plumbing, {}).map((q) => q.id)).toEqual(['work', 'urgency', 'areas']);
    expect(missingRequired(plumbing, { work: ['leak'] }).map((q) => q.id)).toEqual(['urgency', 'areas']);
    expect(missingRequired(plumbing, { work: ['leak'], urgency: 'urgent', areas: ['bathroom'] })).toEqual([]);
  });

  it('offers ten areas and the fixture that suits each, with area details optional', () => {
    const cfg = plumbing.itemConfig!;
    expect(options('areas')).toEqual(['bathroom', 'kitchen', 'utility', 'living', 'dining', 'balcony', 'terrace', 'tank', 'home', 'other']);
    const fixtures = (id: string) => cfg.specs[id].types.map((t) => t.id);
    expect(fixtures('bathroom')).toEqual(expect.arrayContaining(['basin', 'shower', 'toilet']));
    expect(fixtures('kitchen')).toEqual(expect.arrayContaining(['sink', 'purifier']));
    expect(fixtures('terrace')).not.toContain('basin');
    expect(fixtures('utility')).toContain('washer');
    for (const spec of Object.values(cfg.specs)) expect(spec.optional).toBe(true);
    const b = brief({ answers: { work: ['leak'], urgency: 'urgent', areas: ['bathroom'], surfaces: [] } });
    expect(validateStep(1, plumbing, b, '')).toEqual({});
  });

  it('records the exact place of a problem, e.g. bathroom, washbasin, leaking underneath', () => {
    const b = brief({
      answers: { work: ['leak'], urgency: 'urgent', areas: ['bathroom'] },
      itemWork: { bathroom: area({ type: 'basin', note: 'water leaking underneath the basin', choices: { affects: 'one', state: 'existing' } }) },
    });
    expect(summaryLines(plumbing, b).find((l) => l.label === 'Bathroom')?.value).toBe(
      'Washbasin | How much is affected: One fixture | Is this existing plumbing or new work: Existing installation | "water leaking underneath the basin"',
    );
  });

  it('shows fixture designs for planned work, hides them for a repair, and shows them before anything is chosen', () => {
    const show = plumbing.showDesignsWhen!;
    expect(show({})).toBe(true);
    expect(show({ work: [] })).toBe(true);
    expect(show({ work: ['leak'] })).toBe(false);
    expect(show({ work: ['leak', 'drainage'] })).toBe(false);
    expect(show({ work: ['bathroom'] })).toBe(true);
    expect(show({ work: ['leak', 'fittings'] })).toBe(true);
    expect(serviceCatalog.carpentry.showDesignsWhen).toBeUndefined();
  });

  it('keeps the three library bathrooms and adds fixture references in six categories', () => {
    const { designs, categories } = plumbing.inspiration;
    expect(categories).toHaveLength(6);
    for (const id of ['g3', 'g10', 'g15']) expect(designs!.find((d) => d.id === id)?.image).toBeTruthy();
    for (const c of categories!) expect(designs!.some((d) => d.category === c.id)).toBe(true);
    const areaIds = options('areas');
    for (const d of designs!) if (d.itemId) expect(areaIds).toContain(d.itemId);
    expect(plumbing.inspirationTitle).toBe('Explore plumbing fixtures and bathroom fittings');
  });

  it('warns about leaks near electrics, without promising an emergency service', () => {
    expect(plumbing.safetyNotice).toMatch(/near electrical equipment/);
    expect(plumbing.safetyNotice).toMatch(/not an emergency call-out service/);
    const urgent = plumbing.faqs.find((f) => /urgent plumbing visit/.test(f.question))?.answer ?? '';
    expect(urgent).toMatch(/cannot promise emergency or same-day dispatch/);
    expect(urgent).not.toMatch(/within \d|guarantee/i);
  });

  it('does not imply the inspection is free', () => {
    const answer = plumbing.faqs.find((f) => /pay for the inspection/.test(f.question))?.answer ?? '';
    expect(answer).not.toMatch(/\bfree\b|no charge|without charge/i);
    expect(plumbing.pricingNote).toMatch(/inspection or visit charge/);
  });

  it('has the repair-first sequence: assigned, then site inspection, then quotation, with 11 FAQs', () => {
    expect(plumbing.timeline.map((t) => t.title).slice(0, 5)).toEqual([
      'You describe the problem or work',
      'Grihvasu reviews your request',
      'A suitable professional is assigned',
      'Site inspection',
      'Quotation is shared',
    ]);
    expect(plumbing.faqs).toHaveLength(11);
    expect(plumbing.related).toEqual(['modular kitchen', 'electrical', 'false ceiling']);
  });
});

function paintingRoomIds(config: (typeof serviceCatalog)[string]): string[] {
  const q = config.questions.find((x) => x.id === 'rooms');
  return q && 'options' in q ? q.options.map((o) => o.id) : [];
}

describe('a design from the live library on the request', () => {
  const cfg = serviceCatalog['full-home'];
  const base = () => ({ ...brief({ dayOffset: 2, slot: 'morning' as const, designs: [] }) });

  it('sends the first live design as portfolioItemId and the others only in the notes', () => {
    apiDesigns.reset();
    apiDesigns.remember({ id: 12, title: 'Reading Nook', image: 'https://img.example.com/a.jpg', categoryName: 'Living Room' });
    apiDesigns.remember({ id: 13, title: 'Marble Lounge', image: null, categoryName: 'Living Room' });
    const input = toProjectRequest(cfg, { ...base(), designs: ['api-13', 'api-12'] }, 'Pune', 2, { floorPlans: [], photos: [] });
    expect(input.portfolioItemId).toBe(13);
    expect(input.notes).toContain('Reading Nook');
    expect(input.notes).toContain('Marble Lounge');
  });

  it('sends no portfolioItemId for bundled designs only', () => {
    const input = toProjectRequest(cfg, { ...base(), designs: ['not-an-api-id'] }, 'Pune', 2, { floorPlans: [], photos: [] });
    expect(input.portfolioItemId).toBeUndefined();
  });

  it('keeps a live design’s cover among the request’s inspiration images', () => {
    apiDesigns.remember({ id: 12, title: 'Reading Nook', image: 'https://img.example.com/a.jpg', categoryName: 'Living Room' });
    const input = toProjectRequest(cfg, { ...base(), designs: ['api-12'] }, 'Pune', 2, { floorPlans: [], photos: [] });
    expect(input.inspirationImageUrls).toContain('https://img.example.com/a.jpg');
  });
});
