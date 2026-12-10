/**
 * Turns the keys behind the hearts into things the Saved screen can show and open. A key whose item no longer exists
 * (content removed, or a service no longer in the catalogue) resolves to null and is simply not listed; it stays saved.
 */
import { aestheticById } from './aesthetics';
import { findDetail } from './explore';
import { roomDesignById } from './rooms';
import { solutionById } from './solutions';

export type SavedKind = 'design' | 'idea' | 'style' | 'solution' | 'service';

/** Section order on the Saved screen. */
export const savedKinds: SavedKind[] = ['design', 'idea', 'style', 'solution', 'service'];

export const savedKindLabel: Record<SavedKind, string> = {
  design: 'Room designs',
  idea: 'Ideas and moodboards',
  style: 'Styles',
  solution: 'Solutions',
  service: 'Services',
};

export type SavedPath = '/design/[id]' | '/room/design/[id]' | '/item/[id]' | '/aesthetic/[id]' | '/solution/[id]' | '/service/[id]';

export interface SavedEntry {
  key: string;
  kind: SavedKind;
  /** Sub-heading inside a section: the room, for designs. Empty for kinds that are not grouped. */
  group: string;
  title: string;
  subtitle: string;
  image?: string;
  /** Colour shown when there is no photograph. */
  tint: string;
  path: SavedPath;
  id: string;
}

export interface SavedService {
  id: number;
  name: string;
  blurb: string;
  image: string;
}

const FALLBACK_TINT = '#DCE9DA';

export function resolveSaved(key: string, services: readonly SavedService[]): SavedEntry | null {
  if (key.startsWith('service-')) {
    const id = key.slice('service-'.length);
    const s = services.find((x) => String(x.id) === id);
    return s ? { key, kind: 'service', group: '', title: s.name, subtitle: s.blurb, image: s.image, tint: FALLBACK_TINT, path: '/service/[id]', id } : null;
  }
  if (key.startsWith('aesthetic-')) {
    const id = key.slice('aesthetic-'.length);
    const a = aestheticById(id);
    return a ? { key, kind: 'style', group: '', title: a.title, subtitle: a.tagline, image: a.image, tint: a.palette[0] ?? FALLBACK_TINT, path: '/aesthetic/[id]', id } : null;
  }
  if (key.startsWith('solution-')) {
    const id = key.slice('solution-'.length);
    const s = solutionById(id);
    return s ? { key, kind: 'solution', group: '', title: s.title, subtitle: s.tagline, image: s.image, tint: s.tint, path: '/solution/[id]', id } : null;
  }
  const room = roomDesignById(key);
  if (room) {
    const { design, config } = room;
    const type = config.types.find((t) => t.id === design.type)?.label;
    return {
      key,
      kind: 'design',
      group: config.name,
      title: design.title,
      subtitle: [type, design.style].filter(Boolean).join(' · '),
      image: design.image,
      tint: design.swatches[0] ?? FALLBACK_TINT,
      path: '/room/design/[id]',
      id: key,
    };
  }
  const idea = findDetail(key);
  if (idea) return { key, kind: 'idea', group: '', title: idea.title, subtitle: idea.room ?? idea.tags[0] ?? '', image: idea.image, tint: FALLBACK_TINT, path: '/item/[id]', id: key };
  return null;
}

export interface SavedSection {
  kind: SavedKind;
  title: string;
  /** Entries, newest first. Designs are ordered by room first, so each room's designs sit together. */
  entries: SavedEntry[];
}

/** Groups resolved entries into the screen's sections, in a fixed order, skipping empty ones. */
export function sectionsOf(entries: readonly SavedEntry[]): SavedSection[] {
  return savedKinds.flatMap((kind) => {
    const list = entries.filter((e) => e.kind === kind);
    if (!list.length) return [];
    const ordered = kind === 'design' ? [...list].sort((a, b) => a.group.localeCompare(b.group)) : list;
    return [{ kind, title: savedKindLabel[kind], entries: ordered }];
  });
}
