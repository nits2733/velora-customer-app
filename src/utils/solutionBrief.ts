import { roomConfigFor } from '@/content/rooms';
import type { RoomDesign } from '@/content/rooms/types';
import type { DesignMatch, Solution, SolutionIdea } from '@/content/solutions';
import { serviceCatalog } from '@/content/serviceDetails';
import type { Brief } from '@/state/briefStore';

/** Whether a gallery design belongs to a solution: any listed need, element, size or budget matches. */
export function designMatches(design: RoomDesign, match: DesignMatch): boolean {
  return (
    !!match.needs?.some((n) => design.needs.includes(n)) ||
    !!match.elements?.some((e) => design.elements.includes(e)) ||
    !!match.sizes?.includes(design.size) ||
    !!match.budgets?.includes(design.budget)
  );
}

/** Real designs from one room's gallery that suit the solution, at most `limit`. Empty when the room has none. */
export function designsForRoom(solution: Solution, room: string, limit = 3): RoomDesign[] {
  const matched = (roomConfigFor(room)?.designs ?? []).filter((d) => designMatches(d, solution.match));
  // Photographed designs first, so the gallery is never led by a colour-swatch card.
  return [...matched.filter((d) => d.image), ...matched.filter((d) => !d.image)].slice(0, limit);
}

/** The first sentence of a design's description, which says what the design is. */
export const firstSentence = (text: string): string => text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;

/** The first `count` sentences of a text. */
export const firstSentences = (text: string, count: number): string => (text.match(/[^.!?]+[.!?]+(?=\s|$)/g) ?? [text]).slice(0, count).join('').trim();

/** "Other" is always offered as an area and as a problem. It adds a line to the notes but no room to the request. */
export const OTHER_AREA = 'Other';

export interface SolutionSelection {
  /** Room names, from the solution's own rooms, and possibly "Other". */
  rooms: string[];
  /** Problem ids the customer most wants solved. */
  problems: string[];
  /** Idea ids from the solution. */
  ideas: string[];
  /** Room sizes, who uses the space, what to keep: the customer's description of their home. */
  details: string;
  /** The customer's own words. */
  note: string;
  /** Gallery design ids attached as inspiration. */
  designs: string[];
}

const NOTE_MAX = 300;
const REQUIREMENTS_MAX = 600;
const WORDS_MAX = 150;
const unique = <T,>(items: T[]) => Array.from(new Set(items));
const squash = (text: string, max: number) => text.trim().replace(/\s+/g, ' ').slice(0, max);

/** The ideas the customer wants: the ones they ticked and the ones that help with the problems they chose, in the solution's order. */
export function wantedIdeas(solution: Solution, selection: Pick<SolutionSelection, 'ideas' | 'problems'>): SolutionIdea[] {
  const fromProblems = solution.problems.filter((p) => selection.problems.includes(p.id)).flatMap((p) => p.ideas);
  const ids = new Set([...selection.ideas, ...fromProblems]);
  return solution.ideas.filter((i) => ids.has(i.id));
}

export interface PlanSummary {
  ready: boolean;
  /** Shown when nothing can be sent yet. */
  hint?: string;
  label: string;
  /** One row per thing chosen, in the order the questions are asked. Rows with nothing in them are left out. */
  rows: { label: string; value: string }[];
}

/** A live summary of the customer's choices, and whether they can go on. */
export function planSummary(solution: Solution, selection: SolutionSelection, photos = 0): PlanSummary {
  const problems = solution.problems.filter((p) => selection.problems.includes(p.id)).map((p) => p.label);
  const ideas = wantedIdeas(solution, selection).map((i) => i.title);
  const rows = [
    { label: 'Areas selected', value: selection.rooms.join(', ') },
    { label: 'Problems to solve', value: problems.join(' · ') },
    { label: 'Improvements requested', value: ideas.join(' · ') },
    { label: 'Design references', value: selection.designs.length ? `${selection.designs.length} saved inspiration${selection.designs.length === 1 ? '' : 's'}` : '' },
    { label: 'Photographs', value: photos ? `${photos} photo${photos === 1 ? '' : 's'} of your space` : '' },
    { label: 'About your home', value: squash(selection.details, WORDS_MAX) },
    { label: 'Anything else', value: squash(selection.note, WORDS_MAX) },
  ].filter((r) => r.value);
  const ready = selection.rooms.length > 0;
  return {
    ready,
    hint: ready ? undefined : 'Choose at least one area of your home to continue.',
    label: ready ? 'Review my plan' : 'Choose an area to continue',
    rows,
  };
}

/**
 * What to put in the full-home draft when a customer plans a solution: the chosen rooms are added, the work the wanted ideas
 * imply is ticked in each room (only work that room offers), a note on each room names the improvement, one line in the
 * project notes carries the problems, the ideas and the customer's words, and chosen designs are attached. The solution's
 * line is replaced, not repeated, and nothing else already in the draft is removed.
 */
export function solutionToBriefPatch(solution: Solution, current: Brief, selection: SolutionSelection): Partial<Brief> {
  const home = serviceCatalog['full-home'];
  const roomsQuestion = home.questions.find((q) => q.id === 'rooms');
  const options = roomsQuestion && 'options' in roomsQuestion ? roomsQuestion.options : [];
  const chosen = selection.rooms
    .map((name) => options.find((o) => o.label === name))
    .filter((o): o is NonNullable<typeof o> => !!o);
  const existingRooms = Array.isArray(current.answers.rooms) ? current.answers.rooms : [];

  const ideas = wantedIdeas(solution, selection);
  const wanted = unique(ideas.flatMap((i) => i.work));
  const line = `Improvement: ${solution.title}.`;

  const roomWork = { ...current.roomWork };
  for (const room of chosen) {
    const offered = (home.roomWork?.byRoom[room.id] ?? []).map((o) => o.id);
    const had = roomWork[room.id] ?? { work: [], note: '' };
    const work = unique([...had.work, ...wanted.filter((w) => offered.includes(w))]);
    const note = had.note.includes(line) ? had.note : [had.note, line].filter(Boolean).join(' ').slice(0, NOTE_MAX);
    roomWork[room.id] = { work, note };
  }

  const problems = solution.problems.filter((p) => selection.problems.includes(p.id)).map((p) => p.label);
  const details = squash(selection.details, WORDS_MAX);
  const words = squash(selection.note, WORDS_MAX);
  const summary = [
    line,
    selection.rooms.length ? `Areas: ${selection.rooms.join(', ')}.` : '',
    problems.length ? `Biggest problems: ${problems.join('; ')}.` : '',
    ideas.length ? `Wants: ${ideas.map((i) => i.title).join(', ')}.` : '',
    details ? `About my home: ${details}` : '',
    words ? `In my words: ${words}` : '',
  ]
    .filter(Boolean)
    .join(' ');
  const previous = typeof current.answers.requirements === 'string' ? current.answers.requirements : '';
  const kept = previous.split('\n').filter((l) => l && !l.startsWith(line));
  const requirements = [...kept, summary].join('\n').slice(0, REQUIREMENTS_MAX);

  return {
    answers: { ...current.answers, rooms: unique([...existingRooms, ...chosen.map((r) => r.id)]), requirements },
    roomWork,
    designs: unique([...current.designs, ...selection.designs]),
  };
}
