/**
 * Presentation metadata for the Services tab.
 *
 * The service catalogue itself (names, descriptions, ids) comes from `GET /api/categories`.
 * The backend has no pricing, scope, search or service-detail endpoint, so this file only adds
 * what the API cannot: an icon, a browse group and search keywords, keyed by lower-cased
 * category name. Categories without an entry fall back to the generic icon and the "More" group
 * so a service added in the admin dashboard still shows up.
 */
import type { Feather } from '@expo/vector-icons';
import feather from '@expo/vector-icons/build/vendor/react-native-vector-icons/glyphmaps/Feather.json';
import { CLOUD_IMG } from './images';

export type IconName = keyof typeof Feather.glyphMap;

export const ALL_SERVICES = 'All Services';
export const OTHER_GROUP = 'More Services';
export const RENOVATION_GROUP = 'Renovation';

/** Chip order. Only groups that contain at least one live service are shown. */
export const serviceGroups = ['Kitchens & Wardrobes', 'Painting & Finishes', 'Furniture & Joinery', 'Bathrooms & Essential Works'] as const;

interface ServiceMeta {
  icon: IconName;
  group: (typeof serviceGroups)[number];
  keywords: string[];
  /** Outcome-led one-liner; the API descriptions are installation-focused. */
  blurb: string;
  /** What the service covers, in plain words, for the Services tab rows. */
  scope: string;
  /** Typical jobs customers ask for; shown as small tags on the Services tab. */
  jobs: string[];
}

export const serviceMeta: Record<string, ServiceMeta> = {
  'modular kitchen': { icon: 'grid', group: 'Kitchens & Wardrobes', keywords: ['kitchen', 'cabinet', 'wardrobe', 'storage', 'modular', 'kitchen renovation', 'kitchen makeover', 'kitchen design', 'countertop'], blurb: 'Storage-smart kitchens planned around how you cook.', scope: 'Cabinetry and kitchen installations.', jobs: ['Cabinetry', 'Storage fittings', 'Kitchen layouts'] },
  painting: { icon: 'edit-3', group: 'Painting & Finishes', keywords: ['paint', 'wall', 'limewash', 'texture', 'finish', 'interior', 'exterior', 'wall painting', 'repaint', 'putty'], blurb: 'Fresh walls and clean finishes in colours that suit your light.', scope: 'Walls, finishes and colour transformations.', jobs: ['Interior walls', 'Exterior walls', 'Texture finishes'] },
  'false ceiling': { icon: 'layers', group: 'Painting & Finishes', keywords: ['ceiling', 'lighting', 'cove', 'gypsum', 'finish', 'cove lighting', 'pop', 'ceiling design'], blurb: 'Layered ceilings with concealed lighting for a finished look.', scope: 'Ceiling designs and installation.', jobs: ['Gypsum ceilings', 'Cove lighting', 'Layered designs'] },
  carpentry: { icon: 'tool', group: 'Furniture & Joinery', keywords: ['furniture', 'wood', 'woodwork', 'joinery', 'custom', 'bespoke', 'storage', 'wardrobe', 'cupboard', 'shelves', 'door'], blurb: 'Made-to-measure wood furniture and storage for your rooms.', scope: 'Furniture, wardrobes and woodwork.', jobs: ['Wardrobes', 'Custom furniture', 'Storage units'] },
  plumbing: { icon: 'droplet', group: 'Bathrooms & Essential Works', keywords: ['bathroom', 'pipe', 'fitting', 'fixture', 'water', 'leak', 'tap', 'geyser', 'toilet', 'drain', 'leakage', 'sanitary'], blurb: 'Leak-free fittings and fixtures for kitchens and bathrooms.', scope: 'Repairs, fittings and installations.', jobs: ['Leak repairs', 'Taps and fixtures', 'Drains and pipework'] },
  electrical: { icon: 'zap', group: 'Bathrooms & Essential Works', keywords: ['wiring', 'lighting', 'switch', 'fan', 'power', 'electric', 'fan installation', 'socket', 'light fitting', 'mcb', 'rewiring'], blurb: 'Safe, tidy wiring, switches and lighting.', scope: 'Wiring, lighting and installations.', jobs: ['Wiring and switches', 'Fan and light fitting', 'Power points'] },
};

export const defaultServiceIcon: IconName = 'tool';

/** True for a name this app can draw. The admin types the icon name, so an unknown one must not crash a tile. */
export const isIconName = (name: string | null | undefined): name is IconName => !!name && Object.prototype.hasOwnProperty.call(feather, name);

export const FULL_HOME_ID = 'full-home';

/** Full Home Renovation maps to the backend's FULL_HOME_PROJECT booking type, not to a category row. */
export const fullHome = {
  id: FULL_HOME_ID,
  name: 'Full Home Renovation',
  tagline: 'Plan and coordinate your home transformation through a managed renovation experience.',
  keywords: ['full home', 'renovation', 'turnkey', 'complete', 'whole home', 'remodel', 'home', 'kitchen renovation', 'bathroom renovation', 'makeover', 'full home services'],
};

/** Where the service tiles appear, left to right. Services not listed here follow, in catalogue order. */
export const serviceOrder = ['painting', 'plumbing', 'electrical', 'carpentry', 'false ceiling', 'modular kitchen'];

export type PromoTarget = { kind: 'home' } | { kind: 'service'; name: string };

export interface HeroPromo {
  id: string;
  eyebrow: string;
  title: string;
  promise: string;
  cta: string;
  image: string;
  /** Lower-cased service names this project brings together; tags show only those in the live catalogue. */
  includes: string[];
  target: PromoTarget;
}

/** Popular home projects: combinations of services, not extra categories. No price or timeline badges: the backend exposes neither. */
export const heroPromos: HeroPromo[] = [
  { id: FULL_HOME_ID, eyebrow: 'Popular project', title: 'Home Renovation', promise: 'Multiple services in one project, coordinated by Grihvasu.', cta: 'Explore project', image: CLOUD_IMG.popularFullhomeLivingDiningZoned, includes: ['painting', 'electrical', 'carpentry', 'false ceiling'], target: { kind: 'home' } },
  { id: 'kitchen', eyebrow: 'Popular project', title: 'Kitchen Makeover', promise: 'A storage-smart kitchen designed around your everyday needs.', cta: 'Explore project', image: CLOUD_IMG.popularKitchenIslandCountertop, includes: ['modular kitchen', 'carpentry', 'electrical'], target: { kind: 'service', name: 'modular kitchen' } },
  { id: 'refresh', eyebrow: 'Popular project', title: 'Quick Refresh', promise: 'Painting and ceiling improvements to freshen your rooms.', cta: 'Explore project', image: CLOUD_IMG.popularPaintingRollerLadder, includes: ['painting', 'false ceiling'], target: { kind: 'service', name: 'painting' } },
];

/** Hero photograph. Kept apart from every project image so no picture repeats on the page. */
export const servicesHeroImage = CLOUD_IMG.roomsLiving;

export const servicesIntro = {
  eyebrow: 'HOME SERVICES, MADE SIMPLE',
  title: "Your home deserves better. We've got it covered.",
  body: 'From everyday repairs to complete home transformations, Grihvasu manages the work, professionals and quality checks.',
  search: 'What does your home need?',
  caption: 'One request. Professional assignment. Supervisor-led quality verification.',
};

/** One discovery area with two modes, instead of chips, collections and cards repeating each other. */
export const discovery = {
  title: 'Find the right service',
  subtitle: 'What are you looking to get done?',
  individual: { title: 'Individual Services', hint: 'One specific job', body: 'Repairs, installations and improvements.' },
  full: { title: 'Full Home Services', hint: 'Multiple services', body: 'Renovation and complete home projects.' },
  fullTitle: 'Popular Home Projects',
  fullSubtitle: 'Several services, planned and coordinated by Grihvasu as one project.',
  fullHint: 'Open a project to see what it brings together.',
  individualHint: 'Pick a service to see what it covers.',
  bridge: { title: 'Planning more than one job?', body: 'Bring several services together in one coordinated project.', cta: 'Explore home projects' },
};

export const difference = {
  eyebrow: 'THE GRIHVASU DIFFERENCE',
  title: "You don't manage the professionals. We do.",
  body: 'Grihvasu coordinates your service from the first request through completion and quality verification.',
};

/** Only claims the request flow backs up: assignment, a quotation you approve, a supervisor check. */
export const trustPoints: { icon: IconName; label: string; body: string; key?: boolean }[] = [
  { icon: 'user-check', label: 'We assign the professional', body: 'A suitable professional is assigned based on your requirements.' },
  { icon: 'check-circle', label: 'We verify the work', body: 'A Grihvasu supervisor checks the completed work against the agreed scope.', key: true },
  { icon: 'message-circle', label: 'We coordinate the experience', body: 'Stay informed about your request, quotation and progress.' },
];

/** The journey, in four steps. */
export const journeySteps: { n: number; title: string; body: string }[] = [
  { n: 1, title: 'Tell us what you need', body: 'Submit your home-service requirements.' },
  { n: 2, title: 'Get your quotation', body: 'We review your requirements, assign a suitable professional and share a quotation for your approval.' },
  { n: 3, title: 'Work gets done', body: 'The assigned professional carries out the approved work.' },
  { n: 4, title: 'Quality is verified', body: 'A supervisor checks the completed work.' },
];

export const quotationNote = 'No work begins until you approve the quotation. Submitting a request is not accepting a price.';

export const closing = {
  title: "Let's make your home better.",
  body: "Tell us what you need. We'll take it from there.",
  primary: 'Request a Service',
  secondary: 'Explore Home Projects',
};

/** Compact three-step version for the signed-out Profile card. */
export const steps: { n: number; icon: IconName; title: string; body: string }[] = [
  { n: 1, icon: 'compass', title: 'Explore', body: 'Find the service that fits your space.' },
  { n: 2, icon: 'send', title: 'Request', body: 'Tell Grihvasu what you need and when.' },
  { n: 3, icon: 'user-check', title: 'Assigned', body: 'Grihvasu assigns a suitable professional and shares a quotation for your approval.' },
];
