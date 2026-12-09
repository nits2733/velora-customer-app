import { aestheticById, aestheticRooms, type Aesthetic } from '@/content/aesthetics';
import { roomConfigFor } from '@/content/rooms';
import type { RoomDesign } from '@/content/rooms/types';
import { serviceCatalog } from '@/content/serviceDetails';
import type { Brief } from '@/state/briefStore';
import { formatRupees } from './format';

export const AREA_MIN = 500;
export const AREA_MAX = 3000;
export const AREA_STEP = 100;
export const AREA_DEFAULT = 1000;

export const clampArea = (area: number): number => Math.min(AREA_MAX, Math.max(AREA_MIN, Math.round(area / AREA_STEP) * AREA_STEP));

/** What the customer is planning. The indicative rate only describes the first. */
export type ProjectScope = 'whole-home' | 'rooms' | 'work';

export const scopes: { id: ProjectScope; label: string; body: string }[] = [
  { id: 'whole-home', label: 'Complete home', body: 'Every room of your home in this style.' },
  { id: 'rooms', label: 'Selected rooms', body: 'Only the rooms you choose.' },
  { id: 'work', label: 'Specific work', body: 'One job, such as wardrobes, a ceiling or painting.' },
];

export const DEFAULT_SCOPE: ProjectScope = 'whole-home';

/** Rate times area, shown the way people write rupees in India. An illustration, never a quotation. */
export function estimate(rate: number, area: number): string {
  return formatRupees(rate * clampArea(area));
}

/**
 * The illustrative figure for a project, or null when there is no basis for one. The rate is for a complete-home turnkey
 * fit-out, so it is never multiplied by the area of one room or by an unrelated piece of work.
 */
export function estimateFor(rate: number | undefined, scope: ProjectScope, area: number): string | null {
  return rate && scope === 'whole-home' ? estimate(rate, area) : null;
}

/** Fewer designs than this is not a gallery worth browsing, so the room offers no "explore" link. */
export const MIN_GALLERY = 3;

const ROOM_PLURAL: Record<string, string> = {
  'Living Room': 'Living Rooms',
  Bedroom: 'Bedrooms',
  Kitchen: 'Kitchens',
  'Dining Room': 'Dining Rooms',
  'Office/Study': 'Offices and Studies',
  Bathroom: 'Bathrooms',
  'Balcony/Outdoor': 'Balconies and Outdoor Spaces',
};

export interface RoomApplication {
  room: string;
  /** How many designs in that room's gallery are in this aesthetic. */
  count: number;
  /** Whether the gallery is big enough to send the customer to. */
  explorable: boolean;
  /** The room page style label to filter by: the one with the most designs here. Undefined when there are none. */
  style?: string;
  /** "Explore Japandi Living Rooms". */
  exploreLabel: string;
  blurb: string;
  /** What the finished room could look like. Empty when none has been written for this room. */
  looks: string[];
  suits?: string;
  /** A photo of the room in this style, for rooms with no gallery design to show. */
  image?: string;
  /** Up to three real designs from that room's gallery in this aesthetic, to show instead of a description alone. */
  designs: RoomDesign[];
}

/** Where this aesthetic shows up, counted from the real room galleries, not from a number written by hand. */
export function roomApplications(aesthetic: Aesthetic): RoomApplication[] {
  return aestheticRooms.map((room) => {
    const config = roomConfigFor(room);
    const perStyle = aesthetic.roomStyles
      .map((style) => ({ style, n: config?.designs.filter((d) => d.style === style).length ?? 0 }))
      .filter((x) => x.n > 0)
      .sort((a, b) => b.n - a.n);
    const count = perStyle.reduce((sum, x) => sum + x.n, 0);
    const look = aesthetic.rooms?.[room];
    return {
      room,
      count,
      explorable: count >= MIN_GALLERY,
      style: perStyle[0]?.style,
      exploreLabel: `Explore ${aesthetic.short} ${ROOM_PLURAL[room] ?? room}`,
      blurb: look?.suits ?? `${aesthetic.short} ideas for your ${room.toLowerCase()}.`,
      looks: look?.looks ?? [],
      suits: look?.suits,
      image: look?.image,
      designs: (config?.designs ?? []).filter((d) => aesthetic.roomStyles.includes(d.style)).slice(0, 3),
    };
  });
}

export interface AestheticSelection {
  /** Room names, from `aestheticRooms`. */
  rooms: string[];
  intensity: string;
  /** Saved material ids, as `group:item`. */
  materials: string[];
  /** Home area from the estimator, in square feet. */
  area?: number;
  /** What the customer is planning. Defaults to the selected rooms. */
  scope?: ProjectScope;
  /** A different aesthetic for a room, by aesthetic id. Rooms not listed follow this page's aesthetic. */
  roomStyles?: Record<string, string>;
}

const unique = <T,>(items: T[]) => Array.from(new Set(items));
const NOTE_MAX = 300;
const REQUIREMENTS_MAX = 600;

/** How the choice reads in a room note: "Japandi Serenity, balanced." */
const INTENSITY_WORD: Record<string, string> = { subtle: 'a few touches', balanced: 'balanced', full: 'complete look' };
const INTENSITY_TITLE: Record<string, string> = { subtle: 'A few touches', balanced: 'Balanced', full: 'Complete look' };

export interface SavedItem {
  id: string;
  label: string;
  hex: string;
  kind: 'colour' | 'material';
}

/** Saved items with their names and colours, in the order they were saved. Items no longer on the page are skipped. */
export function savedItems(aesthetic: Aesthetic, saved: readonly string[]): SavedItem[] {
  const all = new Map<string, SavedItem>(
    aesthetic.materials.flatMap((g) => g.items.map((i) => [`${g.id}:${i.id}`, { id: `${g.id}:${i.id}`, label: i.label, hex: i.hex, kind: g.kind }] as [string, SavedItem])),
  );
  return saved.flatMap((id) => all.get(id) ?? []);
}

/** "2 palette selections and 3 materials saved". Palette picks are colours; the rest are materials. */
export function boardSummary(aesthetic: Aesthetic, saved: readonly string[]): string {
  const items = savedItems(aesthetic, saved);
  const palette = items.filter((i) => i.kind === 'colour').length;
  const materials = items.length - palette;
  const parts = [
    palette ? `${palette} palette selection${palette === 1 ? '' : 's'}` : '',
    materials ? `${materials} material${materials === 1 ? '' : 's'}` : '',
  ].filter(Boolean);
  return parts.length ? `${parts.join(' and ')} saved` : '';
}

/** Labels of the saved materials, in the order the board lists them. */
export function savedMaterialLabels(aesthetic: Aesthetic, ids: string[]): string[] {
  return aesthetic.materials.flatMap((group) => group.items.filter((item) => ids.includes(`${group.id}:${item.id}`)).map((item) => item.label));
}

/**
 * What the customer's choices say, for the summary and the button. Names the scope and rooms, and the style in each room
 * when it is not this page's aesthetic.
 */
export function selectionSummary(aesthetic: Aesthetic, selection: { rooms: string[]; scope: ProjectScope; roomStyles?: Record<string, string> }): { headline: string; detail: string; ready: boolean } {
  const { rooms, scope } = selection;
  if (scope === 'whole-home') return { headline: `Your complete home in ${aesthetic.short}`, detail: 'Grihvasu confirms the rooms and the scope with you after review.', ready: true };
  if (scope === 'work') return { headline: `A specific job in ${aesthetic.short}`, detail: 'Describe the job in your request. It is priced for that work alone.', ready: true };
  if (!rooms.length) return { headline: 'No rooms chosen yet', detail: 'Choose at least one room to continue.', ready: false };
  const parts = rooms.map((room) => {
    const other = aestheticById(selection.roomStyles?.[room]);
    return other && other.id !== aesthetic.id ? `${room} (${other.short})` : room;
  });
  return { headline: `${rooms.length} room${rooms.length === 1 ? '' : 's'} in your project`, detail: parts.join(', '), ready: true };
}

/** The button's words, which follow what has been chosen. */
export function applyLabel(aesthetic: Aesthetic, selection: { rooms: string[]; scope: ProjectScope }): string {
  if (selection.scope === 'whole-home') return `Plan my complete ${aesthetic.short} home`;
  if (selection.scope === 'work') return `Plan my ${aesthetic.short} project`;
  const n = selection.rooms.length;
  return n ? `Plan ${n} room${n === 1 ? '' : 's'} in ${aesthetic.short}` : 'Choose a room to continue';
}

const SCOPE_LINE: Record<ProjectScope, string> = {
  'whole-home': 'Scope: complete home.',
  rooms: 'Scope: selected rooms.',
  work: 'Scope: specific work only.',
};

/**
 * What to put in the full-home draft when a customer applies an aesthetic to their home: the chosen rooms, a note on each
 * saying which style at which intensity, the style as the design direction, one line in the project notes with the scope and
 * saved materials, and the home area if they gave one. A room can follow a different aesthetic. Anything already in the
 * draft stays; the aesthetic line is replaced, not repeated.
 */
export function aestheticToBriefPatch(aesthetic: Aesthetic, current: Brief, selection: AestheticSelection): Partial<Brief> {
  const home = serviceCatalog['full-home'];
  const roomsQuestion = home.questions.find((q) => q.id === 'rooms');
  const options = roomsQuestion && 'options' in roomsQuestion ? roomsQuestion.options : [];
  const scope = selection.scope ?? 'rooms';
  const intensity = aesthetic.intensities.find((i) => i.id === selection.intensity);
  const word = INTENSITY_WORD[selection.intensity] ?? intensity?.label.toLowerCase();

  const names = scope === 'whole-home' ? [...aestheticRooms] : scope === 'work' ? [] : selection.rooms;
  const chosen = names
    .map((name) => ({ name, option: options.find((o) => o.label === name) }))
    .filter((r): r is { name: string; option: NonNullable<typeof r.option> } => !!r.option);
  const existingRooms = Array.isArray(current.answers.rooms) ? current.answers.rooms : [];

  const roomWork = { ...current.roomWork };
  const styleNames: string[] = [];
  for (const { name, option } of chosen) {
    const other = aestheticById(selection.roomStyles?.[name]);
    const title = other ? other.title : aesthetic.title;
    if (other && other.id !== aesthetic.id) styleNames.push(`${name}: ${other.title}`);
    const line = `${title}${word ? `, ${word}` : ''}.`;
    const had = roomWork[option.id] ?? { work: [], note: '' };
    roomWork[option.id] = { work: had.work, note: had.note.includes(line) ? had.note : [had.note, line].filter(Boolean).join(' ').slice(0, NOTE_MAX) };
  }

  const materials = savedMaterialLabels(aesthetic, selection.materials);
  const summary = [
    `Aesthetic: ${aesthetic.title}${INTENSITY_TITLE[selection.intensity] ? ` (${INTENSITY_TITLE[selection.intensity]})` : ''}.`,
    SCOPE_LINE[scope],
    styleNames.length ? `Other styles: ${styleNames.join('; ')}.` : '',
    materials.length ? `Preferred materials: ${materials.join(', ')}.` : '',
  ]
    .filter(Boolean)
    .join(' ');
  const previous = typeof current.answers.requirements === 'string' ? current.answers.requirements : '';
  const kept = previous.split('\n').filter((l) => l && !l.startsWith('Aesthetic: '));
  const requirements = [...kept, summary].join('\n').slice(0, REQUIREMENTS_MAX);

  return {
    answers: {
      ...current.answers,
      rooms: unique([...existingRooms, ...chosen.map((r) => r.option.id)]),
      style: aesthetic.styleOption,
      requirements,
    },
    roomWork,
    ...(selection.area && scope === 'whole-home' ? { area: String(clampArea(selection.area)) } : {}),
  };
}
