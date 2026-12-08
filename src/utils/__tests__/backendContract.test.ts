import { serviceCatalog } from '@/content/serviceDetails';
import { emptyBrief, emptyItem, type Brief } from '@/state/briefStore';
import type { Category } from '@/types/api';
import { resolveCategoryId, toProjectRequest, validateStep } from '../projectBrief';

/**
 * What the backend accepts for POST /api/bookings (BookingRequest + BookingService.createBooking), checked against the
 * request each service builds. The categories are the ones the live backend lists.
 */
const categories: Category[] = [
  { id: 11, name: 'Carpentry', description: null, serviceGroup: 'INDIVIDUAL_SERVICE', imageUrl: null },
  { id: 12, name: 'False Ceiling', description: null, serviceGroup: 'INDIVIDUAL_SERVICE', imageUrl: null },
  { id: 10, name: 'Electrical', description: null, serviceGroup: 'INDIVIDUAL_SERVICE', imageUrl: null },
  { id: 13, name: 'Modular Kitchen', description: null, serviceGroup: 'INDIVIDUAL_SERVICE', imageUrl: null },
  { id: 8, name: 'Painting', description: null, serviceGroup: 'INDIVIDUAL_SERVICE', imageUrl: null },
  { id: 9, name: 'Plumbing', description: null, serviceGroup: 'INDIVIDUAL_SERVICE', imageUrl: null },
  { id: 1, name: 'Living Room', description: null, serviceGroup: 'HOME_PROJECT', imageUrl: null },
  { id: 3, name: 'Kitchen', description: null, serviceGroup: 'HOME_PROJECT', imageUrl: null },
];

const TIMELINES = ['ASAP', 'WITHIN_1_MONTH', 'ONE_TO_THREE_MONTHS', 'FLEXIBLE'];

const base = (over: Partial<Brief>): Brief => ({ ...emptyBrief(), dayOffset: 1, slot: 'evening', ...over });

/** The smallest brief that gets past step 1 for each service. */
const minimal: Record<string, Partial<Brief>> = {
  'full-home': { answers: { rooms: ['living'] }, roomWork: { living: { work: ['painting'], note: '' } } },
  carpentry: { answers: { items: ['wardrobe'] }, itemWork: { wardrobe: { ...emptyItem(), type: 'sliding' } } },
  'false ceiling': { answers: { rooms: ['living'] }, itemWork: { living: { ...emptyItem(), type: 'simple' } } },
  electrical: { answers: { work: ['lighting'], rooms: ['living'] }, itemWork: { living: { ...emptyItem(), extras: ['lighting'] } } },
  'modular kitchen': { answers: { layout: 'l' } },
  painting: { answers: { scope: 'interior', rooms: ['living'], surfaces: ['walls'] } },
  plumbing: { answers: { work: ['leak'], urgency: 'soon', areas: ['bathroom'] } },
};

describe.each(Object.values(serviceCatalog).map((s) => [s.key, s] as const))('%s request', (key, config) => {
  const brief = base(minimal[key]);
  const body = toProjectRequest(config, brief, 'Madhapur, Hyderabad', resolveCategoryId(config, brief, categories), { floorPlans: [], photos: [] });

  it('passes the form with the minimum answers', () => {
    expect(validateStep(1, config, brief, '')).toEqual({});
    expect(validateStep(2, config, brief, 'Madhapur')).toEqual({});
    expect(validateStep(3, config, brief, 'Madhapur')).toEqual({});
  });

  it('is a request the backend accepts', () => {
    expect(['FULL_HOME_PROJECT', 'INDIVIDUAL_SERVICE']).toContain(body.requestType);
    expect(new Date(body.scheduledAt).getTime()).toBeGreaterThan(Date.now());
    expect((body.notes ?? '').length).toBeLessThanOrEqual(4000);
    expect((body.location ?? '').length).toBeLessThanOrEqual(150);
    expect((body.preferredStyle ?? '').length).toBeLessThanOrEqual(100);
    if (body.preferredTimeline) expect(TIMELINES).toContain(body.preferredTimeline);
  });

  it('names the service so the team can see what was asked for', () => {
    expect(body.notes).toContain(`Service: ${config.name}`);
  });

  it('sends a category an individual service requires, and one the backend lists', () => {
    if (config.key === 'full-home') {
      expect(body.requestType).toBe('FULL_HOME_PROJECT');
      expect(body.categoryId).toBe(1);
    } else {
      expect(body.requestType).toBe('INDIVIDUAL_SERVICE');
      expect(categories.some((c) => c.id === body.categoryId && c.serviceGroup === 'INDIVIDUAL_SERVICE')).toBe(true);
    }
  });
});

describe('the largest request', () => {
  it('stays inside every backend limit however much the customer writes', () => {
    const long = 'x'.repeat(5000);
    const config = serviceCatalog['full-home'];
    const brief = base({
      answers: { rooms: ['living', 'bedroom', 'kitchen', 'bathroom', 'dining', 'study', 'balcony'], requirements: long, style: 'japandi' },
      roomWork: Object.fromEntries(['living', 'bedroom', 'kitchen', 'bathroom', 'dining', 'study', 'balcony'].map((r) => [r, { work: ['painting', 'flooring', 'electrical'], note: long }])),
      extra: long,
      designs: ['g2', 'g9', 'g13', 'g20', 'g3', 'g10', 'g15', 'kit-l-handleless'],
      budgetId: '8-20l',
      timeline: 'ONE_TO_THREE_MONTHS',
    });
    const body = toProjectRequest(config, brief, 'L'.repeat(400), undefined, {
      floorPlans: ['https://res.example.com/plan1.jpg', 'https://res.example.com/plan2.jpg'],
      photos: Array.from({ length: 6 }, (_, i) => `https://res.example.com/p${i}.jpg`),
    });
    expect((body.notes ?? '').length).toBeLessThanOrEqual(4000);
    expect((body.location ?? '').length).toBeLessThanOrEqual(150);
    expect(body.inspirationImageUrls!.length).toBeLessThanOrEqual(12);
    for (const url of body.inspirationImageUrls!) expect(url.length).toBeLessThanOrEqual(1000);
    expect(body.budgetMin!).toBeLessThanOrEqual(body.budgetMax!);
  });
});

describe('urgent requests', () => {
  const plumbing = serviceCatalog.plumbing;
  const make = (urgency: string) =>
    toProjectRequest(plumbing, base({ answers: { work: ['leak'], urgency, areas: ['bathroom'] } }), 'Madhapur', 9, { floorPlans: [], photos: [] });

  it('flags only a plumbing request marked urgent', () => {
    expect(make('urgent').urgent).toBe(true);
    for (const other of ['soon', 'planned', 'unsure']) expect(make(other).urgent).toBeUndefined();
  });

  it('never flags services that have no urgency question', () => {
    for (const config of Object.values(serviceCatalog).filter((s) => s.key !== 'plumbing')) {
      const brief = base(minimal[config.key]);
      expect(toProjectRequest(config, brief, 'Madhapur', resolveCategoryId(config, brief, categories), { floorPlans: [], photos: [] }).urgent).toBeUndefined();
    }
  });
});
