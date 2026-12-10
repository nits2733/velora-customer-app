import { galleryItems } from '@/content/explore';
import { apiDesigns } from '@/state/apiDesigns';
import { parseApiKey } from './exploreFeed';
import { allRoomDesigns } from '@/content/rooms';
import { serviceCatalog } from '@/content/serviceDetails';
import type { Answers, ItemConfig, ItemSpec, Option, Question, ServiceConfig } from '@/content/serviceDetails/types';
import type { Brief, ItemEntry } from '@/state/briefStore';
import type { Category } from '@/types/api';
import type { NewRequest } from '@/services/requests';
import { BUDGETS, TIMELINES, scheduledAtFor, type RequestFormErrors } from './bookingForm';

export const PROPERTY_TYPES: Option[] = [
  { id: 'apartment', label: 'Apartment' },
  { id: 'villa', label: 'Villa or independent house' },
  { id: 'floor', label: 'Independent floor' },
  { id: 'office', label: 'Office or shop' },
];

export const CONDITIONS: Option[] = [
  { id: 'new', label: 'New or under construction' },
  { id: 'lived', label: 'Lived in, in good shape' },
  { id: 'worn', label: 'Needs major repair' },
];

/** Keeps only a number someone could mean: digits with at most one decimal point. */
export function cleanNumber(text: string): string {
  return text.replace(/[^0-9.]/g, '').replace(/^(\d*\.?\d*).*$/, '$1');
}

export const NOTES_LIMIT = 4000;
const EXTRA_LIMIT = 600;
export { EXTRA_LIMIT };

export function visibleQuestions(config: ServiceConfig, answers: Answers): Question[] {
  return config.questions.filter((q) => !q.showIf || q.showIf(answers));
}

const isEmpty = (v: string | string[] | undefined) => v === undefined || v === '' || (Array.isArray(v) && v.length === 0);

/** Required questions the customer can see and has not answered. */
export function missingRequired(config: ServiceConfig, answers: Answers): Question[] {
  return visibleQuestions(config, answers).filter((q) => q.required && isEmpty(answers[q.id]));
}

function labelsFor(question: Question, value: string | string[] | undefined): string {
  if (isEmpty(value)) return '';
  if (question.kind === 'number') return `${value} ${question.unit}`;
  if (question.kind === 'text') return String(value).trim();
  if (question.kind === 'note') return '';
  const ids = Array.isArray(value) ? value : [value as string];
  return ids.map((id) => question.options.find((o) => o.id === id)?.label ?? id).join(', ');
}

/** The rooms picked for a service that collects work per room, as the options they were chosen from. */
export function selectedRooms(config: ServiceConfig, answers: Answers): Option[] {
  if (!config.roomWork) return [];
  const q = config.questions.find((x) => x.id === config.roomWork!.roomsQuestion);
  const chosen = answers[config.roomWork.roomsQuestion];
  if (!q || !('options' in q) || !Array.isArray(chosen) || (q.showIf && !q.showIf(answers))) return [];
  return q.options.filter((o) => chosen.includes(o.id));
}

function roomLine(config: ServiceConfig, brief: Brief, room: Option): string {
  const entry = brief.roomWork[room.id];
  const options = config.roomWork!.byRoom[room.id] ?? config.roomWork!.fallback;
  const work = (entry?.work ?? []).map((id) => options.find((o) => o.id === id)?.label ?? id).join(', ');
  const note = entry?.note.trim();
  return [work, note ? `"${note}"` : ''].filter(Boolean).join(' - ');
}

export interface SummaryLine {
  /** Which step of the request form edits this line (1 to 4). */
  step: 1 | 2 | 3 | 4;
  label: string;
  value: string;
}

/** A design the customer attached, whether it came from the general library or from a service's own ideas. */
export interface AttachedDesign {
  id: string;
  title: string;
  image?: string;
}

const serviceDesigns = () => Object.values(serviceCatalog).flatMap((s) => s.inspiration.designs ?? []);

/** The design from the live library to link to the request: the first one attached. The server takes one; any others travel in the notes. */
export function portfolioItemIdFor(ids: readonly string[]): number | undefined {
  for (const id of ids) {
    const n = parseApiKey(id);
    if (n !== null) return n;
  }
  return undefined;
}

function liveDesign(id: string): AttachedDesign | undefined {
  const known = apiDesigns.get(id);
  return known ? { id, title: known.title, image: known.image ?? undefined } : undefined;
}

export function designsById(ids: string[]): AttachedDesign[] {
  return ids
    .map((id): AttachedDesign | undefined => liveDesign(id) ?? galleryItems.find((g) => g.id === id) ?? serviceDesigns().find((g) => g.id === id) ?? allRoomDesigns().find((g) => g.id === id))
    .filter((g): g is AttachedDesign => !!g);
}

/** The items picked for a service that configures each item (carpentry), as the options they were chosen from. */
export function selectedItems(config: ServiceConfig, answers: Answers): Option[] {
  if (!config.itemConfig) return [];
  const q = config.questions.find((x) => x.id === config.itemConfig!.itemsQuestion);
  const chosen = answers[config.itemConfig.itemsQuestion];
  if (!q || !('options' in q) || !Array.isArray(chosen) || (q.showIf && !q.showIf(answers))) return [];
  return q.options.filter((o) => chosen.includes(o.id));
}

const labelOf = (options: Option[], id: string | null | undefined) => options.find((o) => o.id === id)?.label;

function sizeText(entry: ItemEntry): string {
  if (entry.sizeUnsure) return 'size not sure yet';
  const dims = [entry.width, entry.height, entry.depth].map((v) => v.trim());
  const given = dims.filter(Boolean);
  if (!given.length) return '';
  const names = ['W', 'H', 'D'];
  return `${dims.map((v, i) => (v ? `${names[i]} ${v}` : '')).filter(Boolean).join(' x ')} ${entry.unit}`;
}

/**
 * Answers that should put matching designs first: the kinds of work chosen at service level (electrical: lighting...)
 * and the answer to the config's priority question (kitchen: the layout).
 */
export function priorityIds(config: ServiceConfig, answers: Answers): string[] {
  const keys = [config.itemConfig?.filterBy, config.priorityQuestion].filter((k): k is string => !!k);
  return keys.flatMap((k) => {
    const v = answers[k];
    return Array.isArray(v) ? v : v ? [v] : [];
  });
}

/** The extras actually offered for an item, given the service-level answers (an unselected category hides its extras). */
export function visibleExtras(cfg: ItemConfig, spec: ItemSpec, answers: Answers): Option[] {
  const gate = cfg.filterBy;
  if (!gate || !spec.extraRequires) return spec.extras;
  const chosen = answers[gate];
  return spec.extras.filter((e) => {
    const need = spec.extraRequires![e.id];
    return !need || (Array.isArray(chosen) && chosen.includes(need));
  });
}

/** One readable line for an item: type, material, finish, size, extras, room, note. */
export function itemLine(config: ServiceConfig, brief: Brief, item: Option): string {
  const cfg = config.itemConfig!;
  const spec: ItemSpec | undefined = cfg.specs[item.id];
  const entry = brief.itemWork[item.id];
  if (!spec || !entry) return '';
  const parts: string[] = [];
  const type = labelOf(spec.types, entry.type);
  if (type) parts.push(type);
  const material = spec.materials.includes(entry.material ?? '') ? labelOf(cfg.materials, entry.material) : undefined;
  if (material) parts.push(material);
  const finish = spec.finishes.includes(entry.finish ?? '') ? labelOf(cfg.finishes, entry.finish) : undefined;
  if (finish) parts.push(finish);
  if (spec.dimensions) {
    const size = sizeText(entry);
    if (size) parts.push(size);
  }
  const offered = visibleExtras(config.itemConfig!, spec, brief.answers);
  const extras = entry.extras.map((id) => labelOf(offered, id)).filter(Boolean);
  if (extras.length) parts.push(extras.join(', '));
  for (const choice of spec.choices ?? []) {
    const picked = labelOf(choice.options, entry.choices[choice.id]);
    if (picked) parts.push(`${choice.label.replace(/\?$/, '')}: ${picked}`);
  }
  const room = spec.noRoom ? undefined : labelOf(cfg.rooms, entry.room);
  if (room) parts.push(`in ${room}`);
  if (entry.note.trim()) parts.push(`"${entry.note.trim()}"`);
  return parts.join(' | ');
}

export function itemLabel(item: Option, brief: Brief): string {
  const qty = Number(brief.itemWork[item.id]?.quantity);
  return qty > 1 ? `${item.label} x${qty}` : item.label;
}

/** Everything the customer chose, in reading order. The review step shows it and the request notes carry it. */
export function summaryLines(config: ServiceConfig, brief: Brief): SummaryLine[] {
  const lines: SummaryLine[] = [];
  for (const q of visibleQuestions(config, brief.answers)) {
    const value = labelsFor(q, brief.answers[q.id]);
    if (value) lines.push({ step: 1, label: q.label, value });
  }
  for (const room of selectedRooms(config, brief.answers)) {
    const value = roomLine(config, brief, room);
    if (value) lines.push({ step: 1, label: room.label, value });
  }
  for (const item of selectedItems(config, brief.answers)) {
    const value = itemLine(config, brief, item);
    if (value) lines.push({ step: 1, label: itemLabel(item, brief), value });
  }
  const property = [
    PROPERTY_TYPES.find((p) => p.id === brief.propertyType)?.label,
    brief.area.trim() ? `${brief.area.trim()} sq ft` : undefined,
    CONDITIONS.find((c) => c.id === brief.condition)?.label,
  ].filter(Boolean);
  if (property.length) lines.push({ step: 2, label: 'Property', value: property.join(' · ') });
  const budget = BUDGETS.find((b) => b.id === brief.budgetId)?.label;
  if (budget) lines.push({ step: 3, label: 'Budget', value: budget });
  const timeline = TIMELINES.find((t) => t.value === brief.timeline)?.label;
  if (timeline) lines.push({ step: 3, label: 'Start', value: timeline });
  if (brief.floorPlans.length) lines.push({ step: 4, label: 'Floor plan', value: `${brief.floorPlans.length} attached` });
  if (brief.photos.length) lines.push({ step: 4, label: 'Room photos', value: `${brief.photos.length} attached` });
  const designs = designsById(brief.designs).map((d) => d.title);
  if (designs.length) lines.push({ step: 4, label: 'Inspiration designs', value: designs.join(', ') });
  if (brief.extra.trim()) lines.push({ step: 4, label: 'Additional instructions', value: brief.extra.trim() });
  return lines;
}

export function briefNotes(config: ServiceConfig, brief: Brief): string {
  const text = [`Service: ${config.name}`, ...summaryLines(config, brief).map((l) => `${l.label}: ${l.value}`)].join('\n');
  return text.length > NOTES_LIMIT ? `${text.slice(0, NOTES_LIMIT - 1)}…` : text;
}

/**
 * Individual services send their category. A full home sends a room's category only when exactly one room is chosen,
 * since the request holds a single category; the rest of the rooms travel in the notes.
 */
export function resolveCategoryId(config: ServiceConfig, brief: Brief, categories: Category[]): number | undefined {
  if (config.key !== 'full-home') return categories.find((c) => c.serviceGroup === 'INDIVIDUAL_SERVICE' && c.name.toLowerCase() === config.key)?.id;
  const chosen = brief.answers.rooms;
  if (!Array.isArray(chosen) || chosen.length !== 1) return undefined;
  const roomOptions = config.questions.find((q) => q.id === 'rooms');
  const label = roomOptions && 'options' in roomOptions ? roomOptions.options.find((o) => o.id === chosen[0])?.label : undefined;
  return categories.find((c) => c.serviceGroup === 'HOME_PROJECT' && c.name === label)?.id;
}

export interface StepErrors extends RequestFormErrors {
  requirements?: string;
  property?: string;
}

export function validateStep(step: number, config: ServiceConfig, brief: Brief, location: string): StepErrors {
  const errors: StepErrors = {};
  if (step === 1) {
    const missing = missingRequired(config, brief.answers);
    if (missing.length) {
      errors.requirements = `Please answer: ${missing.map((q) => q.label.replace(/\?$/, '')).join('; ')}.`;
    } else {
      const empty = selectedRooms(config, brief.answers).filter((r) => !roomLine(config, brief, r));
      if (empty.length) {
        errors.requirements = `Tell us what ${empty.map((r) => r.label).join(', ')} ${empty.length === 1 ? 'needs' : 'need'}: choose the work or add a note.`;
      }
      const unfinished = selectedItems(config, brief.answers).filter((item) => {
        const spec = config.itemConfig!.specs[item.id];
        const entry = brief.itemWork[item.id];
        if (!spec || spec.optional) return false;
        if (spec.repair || spec.types.length === 0) {
          const offered = new Set(visibleExtras(config.itemConfig!, spec, brief.answers).map((e) => e.id));
          return !entry || (!entry.extras.some((id) => offered.has(id)) && !entry.note.trim());
        }
        return !entry?.type;
      });
      if (unfinished.length) {
        const repairs = unfinished.some((i) => config.itemConfig!.specs[i.id]?.repair);
        errors.requirements = `Choose an option for: ${unfinished.map((i) => i.label).join(', ')}.${repairs ? ' For a repair, say what needs fixing.' : ''}`;
      }
    }
  }
  if (step === 2 && !location.trim()) errors.location = 'Tell us where the work is.';
  if (step === 3 && (brief.dayOffset === null || brief.slot === null)) errors.when = 'Pick a day and a time for the visit.';
  return errors;
}

export interface UploadedFiles {
  floorPlans: string[];
  photos: string[];
}

export function toProjectRequest(config: ServiceConfig, brief: Brief, location: string, categoryId: number | undefined, uploaded: UploadedFiles): NewRequest {
  const budget = BUDGETS.find((b) => b.id === brief.budgetId);
  const style = brief.answers.style;
  const styleLabel = typeof style === 'string' ? config.questions.find((q) => q.id === 'style' && q.kind === 'single') : undefined;
  const preferredStyle = styleLabel && styleLabel.kind === 'single' ? styleLabel.options.find((o) => o.id === style)?.label : undefined;
  const designImages = designsById(brief.designs)
    .map((d) => d.image)
    .filter((url): url is string => !!url);
  return {
    requestType: config.key === 'full-home' ? 'FULL_HOME_PROJECT' : 'INDIVIDUAL_SERVICE',
    categoryId,
    scheduledAt: scheduledAtFor(brief.dayOffset!, brief.slot!),
    location: location.trim().slice(0, 150),
    preferredTimeline: brief.timeline ?? undefined,
    budgetMin: budget?.min ?? undefined,
    budgetMax: budget?.max ?? undefined,
    preferredStyle: preferredStyle === 'Not sure yet' ? undefined : preferredStyle,
    notes: briefNotes(config, brief),
    urgent: config.urgentWhen?.(brief.answers) ? true : undefined,
    inspirationImageUrls: [...uploaded.floorPlans, ...uploaded.photos, ...designImages].slice(0, 12),
    portfolioItemId: portfolioItemIdFor(brief.designs),
  };
}
