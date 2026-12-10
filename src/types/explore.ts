/**
 * Domain types for the designs the admin publishes (`GET /api/explore/designs`). The wire shapes come from the
 * generated OpenAPI types; the backend marks every field optional, so `parse*` checks the few a card cannot
 * work without and turns "absent" into null. Nothing is invented: a field the server omits stays null.
 */
import type { components } from './api.generated';
import { orNull, parsePage, req, type Page } from './requests';

type Schemas = components['schemas'];

export interface ExploreDesign {
  id: number;
  title: string;
  summary: string | null;
  categoryId: number | null;
  categoryName: string;
  coverImageUrl: string | null;
  /** Width divided by height. Null when the server does not know it. */
  coverAspectRatio: number | null;
  badge: string | null;
  styleTags: string[];
  imageCount: number;
  priceEstimate: number | null;
  createdAt: string | null;
}

/** A numbered pin on the cover photo. x and y are fractions (0 to 1) from the photo's left and top. */
export interface DesignPin {
  x: number;
  y: number;
  title: string;
  body: string | null;
}

/** What the admin wrote about one material. Every field but the name may be absent. */
export interface MaterialDetail {
  name: string;
  finish: string | null;
  description: string | null;
  suitability: string | null;
  alternative: string | null;
}

export interface ExploreDesignDetail extends ExploreDesign {
  /** In pin-number order. Empty when the admin placed none. */
  hotspots: DesignPin[];
  materialDetails: MaterialDetail[];
  /** The whole gallery; the first is the cover. */
  images: string[];
  description: string | null;
  areaSqft: number | null;
  projectDuration: string | null;
  roomSize: string | null;
  budgetMin: number | null;
  budgetMax: number | null;
  materials: string | null;
}

export interface StyleCount {
  name: string;
  count: number;
}

const clean = (v: string | null | undefined) => v?.trim() || null;
const positive = (v: number | null | undefined) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null);

export function parseExploreDesign(dto: Schemas['ExploreDesignResponse']): ExploreDesign {
  return {
    id: req(dto.id, 'design.id'),
    title: req(clean(dto.title), 'design.title'),
    summary: clean(dto.summary),
    categoryId: orNull(dto.categoryId),
    categoryName: dto.categoryName ?? '',
    coverImageUrl: clean(dto.coverImageUrl),
    coverAspectRatio: positive(dto.coverAspectRatio),
    badge: clean(dto.badge),
    styleTags: (dto.styleTags ?? []).map((t) => t.trim()).filter(Boolean),
    imageCount: dto.imageCount ?? 0,
    priceEstimate: positive(dto.priceEstimate),
    createdAt: orNull(dto.createdAt),
  };
}

export function parseExploreDesignDetail(dto: Schemas['ExploreDesignDetailResponse']): ExploreDesignDetail {
  const base = parseExploreDesign(dto);
  const images = (dto.images ?? []).map((u) => u.trim()).filter(Boolean);
  return {
    ...base,
    hotspots: (dto.hotspots ?? []).flatMap((h) => {
      const title = clean(h.title);
      const inRange = (n: number | undefined): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1;
      // A pin without a title or with a position off the photo cannot be shown honestly, so it is left out.
      return title && inRange(h.x) && inRange(h.y) ? [{ x: h.x, y: h.y, title, body: clean(h.body) }] : [];
    }),
    materialDetails: (dto.materialDetails ?? []).flatMap((m) => {
      const name = clean(m.name);
      return name ? [{ name, finish: clean(m.finish), description: clean(m.description), suitability: clean(m.suitability), alternative: clean(m.alternative) }] : [];
    }),
    images: images.length ? images : base.coverImageUrl ? [base.coverImageUrl] : [],
    description: clean(dto.description),
    areaSqft: positive(dto.areaSqft),
    projectDuration: clean(dto.projectDuration),
    roomSize: clean(dto.roomSize),
    budgetMin: positive(dto.budgetMin),
    budgetMax: positive(dto.budgetMax),
    materials: clean(dto.materials),
  };
}

export function parseExplorePage(dto: Schemas['PageResponseExploreDesignResponse']): Page<ExploreDesign> {
  return parsePage(dto, parseExploreDesign);
}

export function parseStyles(dto: Schemas['StyleCount'][]): StyleCount[] {
  return dto.flatMap((s) => (s.name?.trim() ? [{ name: s.name.trim(), count: s.count ?? 0 }] : []));
}
