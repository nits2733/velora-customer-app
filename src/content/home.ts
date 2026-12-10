/**
 * Editorial content for the Home screen: marketing copy, hero slides, and the artwork around them.
 *
 * Admin-managed content does not live here. Categories (rooms and services, with their names, images and order) come
 * from `GET /api/categories`, and Fresh Inspiration comes from `GET /api/explore/designs`. What is left in this
 * file is intentionally static: nothing an administrator edits in the dashboard.
 *
 * Images: each `image` is either a full URL or a Cloudinary public ID; `optimizedImage()` handles both.
 */
import { CLOUD_IMG } from './images';

const photo = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const IMG = {
  living: photo('1618221195710-dd6b41faaea6'),
  livingWarm: photo('1600607687939-ce8a6c25118c'),
  livingModern: photo('1600585154340-be6161a56a0c'),
  villa: photo('1600210492486-724fe5c67fb0'),
  kitchen: photo('1556909114-f6e7ad7d3136'),
  kitchenDining: photo('1615529182904-14819c35db37'),
  bedroom: photo('1616594039964-ae9021a400a0'),
  bedroomSoft: photo('1505691938895-1758d7feb511'),
  bathroom: photo('1584622650111-993a426fbf0a'),
  lounge: photo('1493663284031-b7e3aefcae8e'),
  lounge2: photo('1484101403633-562f891dc89a'),
  shell: photo('1503387762-592deb58ef4e'),
} as const;

export const offer = {
  eyebrow: 'Get started',
  title: 'Request a service and Grihvasu assigns the professional',
};

/** Where a Home card goes: a service page (`full-home` or a service name) or a room page by name. */
export type HomeTarget = { kind: 'service'; key: string } | { kind: 'room'; name: string };

export const heroSlides = [
  {
    id: 'spring',
    tag: 'Fast-track turnkey',
    eyebrow: 'Spring refresh edit',
    title: 'Your dream living space, crafted in 21 days.',
    image: IMG.living,
    cta: 'Explore Full Home',
    go: { kind: 'service', key: 'full-home' } as HomeTarget,
  },
  {
    id: 'kitchen',
    tag: 'Modular kitchens',
    eyebrow: 'Bestseller edit',
    title: 'Kitchens built around how you cook.',
    image: IMG.kitchen,
    cta: 'Explore Kitchens',
    go: { kind: 'service', key: 'modular kitchen' } as HomeTarget,
  },
  {
    id: 'bedroom',
    tag: 'Primary suites',
    eyebrow: 'Quiet luxury edit',
    title: 'Bedrooms that feel like a retreat.',
    image: IMG.bedroom,
    cta: 'Explore Bedrooms',
    go: { kind: 'room', name: 'Bedroom' } as HomeTarget,
  },
];

export const heroStats = { rating: '4.9', homesDelivered: 142 };

/** Optional marketing flourish per service category (keyed by lower-cased name). */
export const serviceFlair: Record<string, { subtitle: string; icon: string; badge?: string }> = {
  painting: { subtitle: 'Limewash & more', icon: 'edit-3' },
  plumbing: { subtitle: 'Fixtures & lines', icon: 'droplet' },
  electrical: { subtitle: 'Wiring & lighting', icon: 'zap' },
  carpentry: { subtitle: 'Joinery', icon: 'tool' },
  'false ceiling': { subtitle: 'Architectural', icon: 'layers' },
  'modular kitchen': { subtitle: 'Installation', icon: 'grid' },
};
export const defaultServiceIcon = 'tool';

export const beforeAfter = {
  eyebrow: 'Before • After spotlight',
  title: '3BHK Jubilee Hills Transformation',
  before: CLOUD_IMG.popularBeforeAfterLivingBefore,
  after: CLOUD_IMG.popularBeforeAfterLivingAfter,
  turnaround: '28 Days',
  budget: '₹18.4 Lakhs',
};

export const howItWorks = [
  { n: 1, title: 'Discover', body: 'Explore curated room styles, materials and ideas for your home.' },
  { n: 2, title: 'Choose', body: 'Select turnkey renovation packages or specialized individual services.' },
  { n: 3, title: 'Request & Get Matched', body: 'Tell Grihvasu what you need. A professional is assigned and shares a quotation for you to accept or decline.' },
];

export const warranty = {
  title: 'Managed by Grihvasu',
  body: 'Grihvasu assigns the professional and coordinates your service. A Grihvasu supervisor checks the quality of the work.',
};

export const cta = {
  eyebrow: 'Let Grihvasu take care of it',
  title: 'Ready to Transform Your Home?',
  body: 'Tell us what you need. Grihvasu assigns the professional and coordinates the work.',
};

/** Hints that take turns in the search bar. Services and ideas that the app can actually show results for. */
export const searchSuggestions = [
  'Try “modular kitchen”',
  'Search “plumbing”',
  'Try “Japandi bedroom”',
  'Search “false ceiling”',
  'Try “limewash walls”',
  'Search “electrical”',
  'Try “marble island”',
];
