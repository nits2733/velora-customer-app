import type { NewRequest, PreferredTimeline } from '@/services/requests/RequestsApi';

export const TIMELINES: { value: PreferredTimeline; label: string }[] = [
  { value: 'ASAP', label: 'As soon as possible' },
  { value: 'WITHIN_1_MONTH', label: 'Within a month' },
  { value: 'ONE_TO_THREE_MONTHS', label: '1 to 3 months' },
  { value: 'FLEXIBLE', label: 'Flexible' },
];

export const SLOTS = [
  { id: 'morning', label: 'Morning', hint: '10 AM', hour: 10 },
  { id: 'afternoon', label: 'Afternoon', hint: '2 PM', hour: 14 },
  { id: 'evening', label: 'Evening', hint: '5 PM', hour: 17 },
] as const;
export type SlotId = (typeof SLOTS)[number]['id'];

export const BUDGETS: { id: string; label: string; min: number | null; max: number | null }[] = [
  { id: 'under-1l', label: 'Under ₹1L', min: null, max: 100_000 },
  { id: '1-3l', label: '₹1L – ₹3L', min: 100_000, max: 300_000 },
  { id: '3-8l', label: '₹3L – ₹8L', min: 300_000, max: 800_000 },
  { id: '8-20l', label: '₹8L – ₹20L', min: 800_000, max: 2_000_000 },
  { id: 'over-20l', label: '₹20L +', min: 2_000_000, max: null },
];

export const NOTES_MAX = 1000;
export const LOCATION_MAX = 150;
export const STYLE_MAX = 100;
const DAYS_AHEAD = 7;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

export interface DayOption {
  /** Days from today; 1 = tomorrow. */
  offset: number;
  label: string;
  hint: string;
}

/** The next week starting tomorrow: the backend only accepts a time in the future, and a visit needs notice. */
export function dayOptions(now: Date = new Date()): DayOption[] {
  return Array.from({ length: DAYS_AHEAD }, (_, i) => {
    const offset = i + 1;
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    return {
      offset,
      label: offset === 1 ? 'Tomorrow' : WEEKDAYS[d.getDay()],
      hint: `${d.getDate()} ${MONTHS[d.getMonth()]}`,
    };
  });
}

/** Local time on the chosen day, as the ISO instant the backend wants. */
export function scheduledAtFor(offset: number, slot: SlotId, now: Date = new Date()): string {
  const hour = SLOTS.find((s) => s.id === slot)!.hour;
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, hour, 0, 0).toISOString();
}

export interface RequestForm {
  /** Category id of the service, or of the room chosen for a full-home project. Null for a full home with no room. */
  categoryId: number | null;
  fullHome: boolean;
  dayOffset: number | null;
  slot: SlotId | null;
  timeline: PreferredTimeline | null;
  budgetId: string | null;
  location: string;
  style: string;
  notes: string;
}

export type RequestFormErrors = Partial<Record<'category' | 'when' | 'location' | 'notes', string>>;

export function validateRequestForm(form: RequestForm): RequestFormErrors {
  const errors: RequestFormErrors = {};
  if (!form.fullHome && form.categoryId === null) errors.category = 'Choose a service.';
  if (form.dayOffset === null || form.slot === null) errors.when = 'Pick a day and a time for the visit.';
  if (!form.location.trim()) errors.location = 'Tell us where the work is.';
  if (form.notes.length > NOTES_MAX) errors.notes = `Keep this under ${NOTES_MAX} characters.`;
  return errors;
}

/** Only call after `validateRequestForm` returned no errors. Optional fields are left out when empty. */
export function toNewRequest(form: RequestForm, now: Date = new Date()): NewRequest {
  const budget = BUDGETS.find((b) => b.id === form.budgetId);
  return {
    requestType: form.fullHome ? 'FULL_HOME_PROJECT' : 'INDIVIDUAL_SERVICE',
    categoryId: form.categoryId ?? undefined,
    scheduledAt: scheduledAtFor(form.dayOffset!, form.slot!, now),
    location: form.location.trim().slice(0, LOCATION_MAX),
    preferredTimeline: form.timeline ?? undefined,
    budgetMin: budget?.min ?? undefined,
    budgetMax: budget?.max ?? undefined,
    preferredStyle: form.style.trim().slice(0, STYLE_MAX) || undefined,
    notes: form.notes.trim() || undefined,
  };
}
