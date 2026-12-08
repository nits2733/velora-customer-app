/**
 * Editorial content for the Home screen.
 *
 * The Velora backend has no CMS / home-feed endpoint yet (portfolio browsing is
 * admin-only by design), so marketing copy lives here. Everything transactional -
 * categories, auth, bookings - comes from the real API.
 *
 * Images: each `image` is either a full URL or a Cloudinary public ID. Replace the
 * placeholder photo URLs with Cloudinary public IDs once the assets are uploaded;
 * `optimizedImage()` handles both.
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
  eyebrow: 'Only today • Limited slots',
  title: 'Free 3D Spatial Audit with Senior Architect',
  /** Seconds remaining on the countdown shown in the banner. */
  countdownSeconds: 3 * 3600 + 32 * 60 + 31,
};

export const heroSlides = [
  {
    id: 'spring',
    tag: 'Fast-track turnkey',
    eyebrow: 'Spring refresh edit',
    title: 'Your dream living space, crafted in 21 days.',
    image: IMG.living,
  },
  {
    id: 'kitchen',
    tag: 'Modular kitchens',
    eyebrow: 'Bestseller edit',
    title: 'Kitchens built around how you cook.',
    image: IMG.kitchen,
  },
  {
    id: 'bedroom',
    tag: 'Primary suites',
    eyebrow: 'Quiet luxury edit',
    title: 'Bedrooms that feel like a retreat.',
    image: IMG.bedroom,
  },
];

export const heroStats = { rating: '4.9', homesDelivered: 142 };

/** Fallback artwork for room categories that have no imageUrl in the database. */
export const roomFallbackImages: Record<string, string> = {
  'living room': CLOUD_IMG.roomsLiving,
  bedroom: CLOUD_IMG.roomsBedroom,
  kitchen: CLOUD_IMG.roomsKitchen,
  bathroom: CLOUD_IMG.roomsBathroom,
  'office/study': CLOUD_IMG.roomsOffice,
  'dining room': CLOUD_IMG.roomsDining,
  'balcony/outdoor': CLOUD_IMG.roomsBalcony,
};
export const roomFallbackImage = IMG.livingWarm;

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
  before: IMG.shell,
  after: IMG.villa,
  turnaround: '28 Days',
  budget: '₹18.4 Lakhs',
};

export const featuredProjects = [
  { id: 'p1', tag: 'Living & Balcony', title: 'The Serene Japandi Flat', price: '₹14.2 L', where: 'Kokapet Penthouse • 3 BHK', days: 24, image: IMG.living },
  { id: 'p2', tag: 'Full Turnkey', title: 'Warm Minimalist Villa', price: '₹28.5 L', where: 'Jubilee Hills • 4 BHK', days: 35, image: IMG.livingWarm },
  { id: 'p3', tag: 'Terrace Lounge', title: 'Biophilic Balcony Haven', price: '₹4.8 L', where: 'Gachibowli High-rise • Terrace Lounge', days: 12, image: IMG.lounge },
];

export const howItWorks = [
  { n: 1, title: 'Discover', body: 'Explore curated room styles, materials, and real project estimates upfront.' },
  { n: 2, title: 'Choose', body: 'Select turnkey renovation packages or specialized individual services.' },
  { n: 3, title: 'Plan Your Space', body: 'Submit your floorplan and collaborate through protected milestone escrow.' },
];

export const warranty = {
  title: 'Velora 10-Year Warranty',
  body: 'Materials inspected & RBI-regulated escrow milestone protection',
};

export const cta = {
  eyebrow: 'Begin with confidence',
  title: 'Ready to Transform Your Home?',
  body: 'Start with a complimentary 3D spatial consultation and verified escrow protection.',
};
