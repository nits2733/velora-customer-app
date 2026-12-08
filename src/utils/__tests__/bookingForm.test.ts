import { dayOptions, scheduledAtFor, toNewRequest, validateRequestForm, type RequestForm } from '../bookingForm';

const now = new Date(2026, 11, 8, 15, 30);
const form = (over: Partial<RequestForm> = {}): RequestForm => ({
  categoryId: 4,
  fullHome: false,
  dayOffset: 2,
  slot: 'morning',
  timeline: null,
  budgetId: null,
  location: ' Madhapur, Hyderabad ',
  style: '',
  notes: '',
  ...over,
});

describe('dayOptions', () => {
  it('starts tomorrow and covers a week', () => {
    const days = dayOptions(now);
    expect(days).toHaveLength(7);
    expect(days[0]).toEqual({ offset: 1, label: 'Tomorrow', hint: '9 Dec' });
    expect(days[1]).toEqual({ offset: 2, label: 'Thu', hint: '10 Dec' });
  });
});

describe('scheduledAtFor', () => {
  it('is always in the future, at the slot hour on the chosen local day', () => {
    const at = new Date(scheduledAtFor(1, 'morning', now));
    expect(at.getTime()).toBeGreaterThan(now.getTime());
    expect([at.getDate(), at.getHours(), at.getMinutes()]).toEqual([9, 10, 0]);
  });
});

describe('validateRequestForm', () => {
  it('accepts a complete individual-service form', () => {
    expect(validateRequestForm(form())).toEqual({});
  });
  it('asks for a service, a time and a place', () => {
    const errors = validateRequestForm(form({ categoryId: null, dayOffset: null, slot: null, location: '  ' }));
    expect(Object.keys(errors).sort()).toEqual(['category', 'location', 'when']);
  });
  it('does not need a category for a full home', () => {
    expect(validateRequestForm(form({ fullHome: true, categoryId: null }))).toEqual({});
  });
  it('rejects notes over the limit', () => {
    expect(validateRequestForm(form({ notes: 'x'.repeat(1001) })).notes).toBeDefined();
  });
});

describe('toNewRequest', () => {
  it('maps an individual service and leaves empty optionals out', () => {
    const body = toNewRequest(form(), now);
    expect(body).toMatchObject({ requestType: 'INDIVIDUAL_SERVICE', categoryId: 4, location: 'Madhapur, Hyderabad' });
    expect(body.notes).toBeUndefined();
    expect(body.budgetMin).toBeUndefined();
    expect(body.preferredTimeline).toBeUndefined();
  });
  it('maps a full home with budget, timeline and style', () => {
    const body = toNewRequest(form({ fullHome: true, categoryId: null, budgetId: '3-8l', timeline: 'ASAP', style: ' Warm minimal ', notes: ' 3 BHK ' }), now);
    expect(body).toMatchObject({
      requestType: 'FULL_HOME_PROJECT',
      budgetMin: 300_000,
      budgetMax: 800_000,
      preferredTimeline: 'ASAP',
      preferredStyle: 'Warm minimal',
      notes: '3 BHK',
    });
    expect(body.categoryId).toBeUndefined();
  });
});
