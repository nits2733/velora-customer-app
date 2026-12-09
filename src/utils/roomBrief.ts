import { serviceCatalog } from '@/content/serviceDetails';
import type { RoomConfig, RoomDesign } from '@/content/rooms/types';
import type { Brief } from '@/state/briefStore';

export interface DesignFilters {
  type?: string;
  style?: string;
  size?: string;
  budget?: string;
  need?: string;
  element?: string;
  savedOnly?: boolean;
}

export const countActive = (f: DesignFilters): number =>
  [f.type, f.style, f.size, f.budget, f.need, f.element].filter(Boolean).length + (f.savedOnly ? 1 : 0);

/** Designs matching every chosen filter. An unset filter matches everything. */
export function filterDesigns(designs: RoomDesign[], f: DesignFilters, saved: ReadonlySet<string>): RoomDesign[] {
  return designs.filter(
    (d) =>
      (!f.type || d.type === f.type) &&
      (!f.style || d.style === f.style) &&
      (!f.size || d.size === f.size) &&
      (!f.budget || d.budget === f.budget) &&
      (!f.need || d.needs.includes(f.need)) &&
      (!f.element || d.elements.includes(f.element)) &&
      (!f.savedOnly || saved.has(d.id)),
  );
}

/** The same designs with the ones that have a photo first. The order within each group does not change. */
export const photosFirst = (designs: RoomDesign[]): RoomDesign[] => [...designs.filter((d) => d.image), ...designs.filter((d) => !d.image)];

/** Other designs close to this one: same type counts most, then style, then shared elements. */
export function similarDesigns(config: RoomConfig, design: RoomDesign, limit = 4): RoomDesign[] {
  const score = (d: RoomDesign) =>
    (d.type === design.type ? 3 : 0) + (d.style === design.style ? 2 : 0) + d.elements.filter((e) => design.elements.includes(e)).length * 0.5;
  const ranked = config.designs
    .filter((d) => d.id !== design.id)
    .map((d) => ({ d, s: score(d) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.d);
  // Designs with a photo come first, so a page of suggestions is not full of colour bands.
  return [...ranked.filter((d) => d.image), ...ranked.filter((d) => !d.image)].slice(0, limit);
}

export interface Plan {
  type: string | null;
  improve: string[];
  size: string | null;
  /** Answers to the room's extra planner questions, by question id. */
  answers?: Record<string, string[]>;
}

const NOTE_MAX = 300;

/** One readable line for the room's note in the brief, for example "Master Bedroom, medium room. Wants: More storage." */
export function planNote(config: RoomConfig, plan: Plan): string {
  const type = [...(config.planner.typeOptions ?? []), ...config.types].find((t) => t.id === plan.type)?.label;
  const size = config.planner.sizes.find((s) => s.id === plan.size);
  const wants = plan.improve.map((id) => config.planner.improvements.find((i) => i.id === id)?.label).filter(Boolean);
  const head = [type, size && size.id !== 'unsure' ? `${size.label.toLowerCase()} room` : undefined].filter(Boolean).join(', ');
  const extras = (config.planner.extra ?? [])
    .map((q) => {
      const picked = (plan.answers?.[q.id] ?? []).map((id) => q.options.find((o) => o.id === id)?.label).filter(Boolean);
      return picked.length ? `${q.noteLabel}: ${picked.join(', ')}.` : '';
    })
    .filter(Boolean);
  const text = [head, wants.length ? `Wants: ${wants.join(', ')}.` : '', ...extras].filter(Boolean).join('. ').replace(/\.\./g, '.');
  return text.slice(0, NOTE_MAX);
}

const unique = <T,>(items: T[]) => Array.from(new Set(items));

/**
 * What to put in the full-home draft when a customer plans this room: the room is added, the work its answers imply is
 * ticked for it, a note summarises the plan, and chosen designs are attached. Nothing already in the draft is removed.
 */
export function planToBriefPatch(config: RoomConfig, current: Brief, plan: Plan, designIds: string[]): Partial<Brief> {
  const rooms = serviceCatalog['full-home'].questions.find((q) => q.id === 'rooms');
  const roomOption = rooms && 'options' in rooms ? rooms.options.find((o) => o.label === config.name) : undefined;
  if (!roomOption) throw new Error(`No full-home room named ${config.name}`);

  const chosenRooms = Array.isArray(current.answers.rooms) ? current.answers.rooms : [];
  const existing = current.roomWork[roomOption.id] ?? { work: [], note: '' };
  const work = unique([...existing.work, ...plan.improve.flatMap((id) => config.planner.improvements.find((i) => i.id === id)?.work ?? [])]);
  const note = planNote(config, plan);
  const merged = existing.note.includes(note) || !note ? existing.note : [existing.note, note].filter(Boolean).join(' ').slice(0, NOTE_MAX);

  // A combined project (for example living and dining together) brings the other room into the draft too.
  const roomWork = { ...current.roomWork, [roomOption.id]: { work, note: merged } };
  const extraRooms: string[] = [];
  for (const q of config.planner.extra ?? []) {
    if (!q.addRoom || !(plan.answers?.[q.id] ?? []).includes(q.addRoom.option)) continue;
    const other = rooms && 'options' in rooms ? rooms.options.find((o) => o.label === q.addRoom!.room) : undefined;
    if (!other) continue;
    extraRooms.push(other.id);
    const had = roomWork[other.id] ?? { work: [], note: '' };
    const line = `Part of a combined project with the ${config.name.toLowerCase()}.`;
    roomWork[other.id] = { work: had.work, note: had.note.includes(line) ? had.note : [had.note, line].filter(Boolean).join(' ').slice(0, NOTE_MAX) };
  }

  return {
    answers: { ...current.answers, rooms: unique([...chosenRooms, roomOption.id, ...extraRooms]) },
    roomWork,
    designs: unique([...current.designs, ...designIds]),
  };
}

const elementNote = (label: string) => `Add: ${label}.`;

function roomOptionFor(config: RoomConfig) {
  const rooms = serviceCatalog['full-home'].questions.find((q) => q.id === 'rooms');
  const option = rooms && 'options' in rooms ? rooms.options.find((o) => o.label === config.name) : undefined;
  if (!option) throw new Error(`No full-home room named ${config.name}`);
  return option;
}

/** Whether this element was already added to the room's part of the brief. */
export function elementInBrief(config: RoomConfig, brief: Brief, elementId: string): boolean {
  const element = config.elements.find((e) => e.id === elementId);
  const note = brief.roomWork[roomOptionFor(config).id]?.note ?? '';
  return !!element && note.includes(elementNote(element.label));
}

/**
 * Adds one element of a design (its table, its lighting...) to the brief: the room is added, the work the element implies is
 * ticked for it, and a short line names the element. Nothing else in the draft changes.
 */
export function elementToBriefPatch(config: RoomConfig, current: Brief, elementId: string): Partial<Brief> {
  const element = config.elements.find((e) => e.id === elementId);
  if (!element) throw new Error(`No element ${elementId}`);
  const option = roomOptionFor(config);
  const chosenRooms = Array.isArray(current.answers.rooms) ? current.answers.rooms : [];
  const existing = current.roomWork[option.id] ?? { work: [], note: '' };
  const line = elementNote(element.label);
  const note = existing.note.includes(line) ? existing.note : [existing.note, line].filter(Boolean).join(' ').slice(0, NOTE_MAX);
  return {
    answers: { ...current.answers, rooms: unique([...chosenRooms, option.id]) },
    roomWork: { ...current.roomWork, [option.id]: { work: unique([...existing.work, ...(element.work ?? [])]), note } },
  };
}

/**
 * Takes one element back out of the brief: its line leaves the room's note. The work it ticked stays, because other choices in the
 * same room may rely on it.
 */
export function elementOutOfBriefPatch(config: RoomConfig, current: Brief, elementId: string): Partial<Brief> {
  const element = config.elements.find((e) => e.id === elementId);
  if (!element) throw new Error(`No element ${elementId}`);
  const option = roomOptionFor(config);
  const existing = current.roomWork[option.id] ?? { work: [], note: '' };
  const note = existing.note.split(elementNote(element.label)).join('').replace(/\s{2,}/g, ' ').trim();
  return { roomWork: { ...current.roomWork, [option.id]: { ...existing, note } } };
}
