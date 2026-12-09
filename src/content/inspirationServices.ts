/**
 * Which Grihvasu services an inspiration idea involves, so every idea can lead to a real request. Names are the lower-cased
 * service names the catalogue and `serviceMeta` already use. Only a name that exists in the live catalogue is ever shown.
 */

const roomServices: Record<string, string[]> = {
  kitchen: ['modular kitchen', 'carpentry', 'electrical'],
  bathroom: ['plumbing', 'painting'],
  'living room': ['carpentry', 'false ceiling', 'painting', 'electrical'],
  bedroom: ['carpentry', 'painting', 'false ceiling'],
  'dining room': ['carpentry', 'painting'],
  'balcony/outdoor': ['carpentry', 'painting'],
  'office/study': ['carpentry', 'electrical', 'painting'],
};

/** Words in an idea's title, tags or description that point at a specific service. */
const hints: [RegExp, string][] = [
  [/kitchen|island|countertop|backsplash/i, 'modular kitchen'],
  [/ceiling|cove\b/i, 'false ceiling'],
  [/limewash|paint|plaster|colou?r|texture/i, 'painting'],
  [/wardrobe|joinery|oak|walnut|teak|timber|wood|panel|fluted|shelf|shelves|storage|partition|loft|desk|bench|deck/i, 'carpentry'],
  [/plumb|basin|shower|tap|sanitary|bath/i, 'plumbing'],
  [/lighting|pendant|wiring|switch|lamp|light/i, 'electrical'],
];

export interface InspirationInput {
  room?: string;
  /** Title, tags and description joined into one string. */
  text?: string;
}

/** Service names for an idea: the ones its words point at first, then the usual ones for its room. */
export function servicesFor({ room, text = '' }: InspirationInput, limit = 3): string[] {
  const found = hints.filter(([re]) => re.test(text)).map(([, name]) => name);
  const usual = roomServices[(room ?? '').toLowerCase()] ?? [];
  return [...new Set([...found, ...usual])].slice(0, limit);
}
