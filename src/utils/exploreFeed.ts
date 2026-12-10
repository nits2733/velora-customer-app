/**
 * One card shape for the Explore gallery: a design the admin published, as the API sends it.
 */
import type { ExploreDesign } from '@/types/explore';

export interface GalleryCard {
  /** `api-12`. */
  key: string;
  source: 'api';
  /** The numeric id of the design. */
  apiId: number | null;
  title: string;
  /** The room or service line under the title. */
  subtitle: string;
  image: string | null;
  /** Image height divided by width, known before the image loads so the grid does not jump. */
  ratio: number;
  badge: string | null;
  tags: string[];
  /** Room (category) name, used to match the two sources against each other. */
  room: string;
}

/** What bundled designs and unknown API ratios use: a 4:5 portrait. */
export const DEFAULT_RATIO = 1.25;
const MIN_RATIO = 0.75;
const MAX_RATIO = 1.6;

export const apiKey = (id: number) => `api-${id}`;

/** The numeric id behind an `api-<id>` key, or null for anything else (a bundled design id, `service-3`, ...). */
export function parseApiKey(key: string): number | null {
  const m = /^api-(\d+)$/.exec(key);
  return m ? Number(m[1]) : null;
}

/** The API sends width / height. A card needs height / width, kept within a range so one odd photo cannot dominate the grid. */
export function ratioFromAspect(aspect: number | null | undefined): number {
  if (typeof aspect !== 'number' || !Number.isFinite(aspect) || aspect <= 0) return DEFAULT_RATIO;
  return Math.min(MAX_RATIO, Math.max(MIN_RATIO, 1 / aspect));
}

export function apiCard(d: ExploreDesign): GalleryCard {
  return {
    key: apiKey(d.id),
    source: 'api',
    apiId: d.id,
    title: d.title,
    subtitle: d.categoryName,
    // The tile's RemoteImage asks Cloudinary for a size that fits (see utils/cloudinary); the detail page asks for a larger one.
    image: d.coverImageUrl,
    ratio: ratioFromAspect(d.coverAspectRatio),
    badge: d.badge,
    tags: d.styleTags,
    room: d.categoryName,
  };
}

/**
 * Splits cards into two columns for the grid, always adding to the shorter one, using each card's known ratio
 * (plus a fixed body) so uneven photos still balance.
 */
export function splitColumns<T extends { ratio: number }>(items: readonly T[], bodyHeight: number, colWidth: number): T[][] {
  const columns: T[][] = [[], []];
  const heights = [0, 0];
  for (const item of items) {
    const c = heights[0] <= heights[1] ? 0 : 1;
    columns[c].push(item);
    heights[c] += colWidth * item.ratio + bodyHeight;
  }
  return columns;
}
