import { CLOUD_IMG } from '@/content/images';
import type { ServiceDesign } from './types';

/**
 * Carpentry design ideas, by furniture type. These describe kinds of work, not Grihvasu's past projects.
 * PHOTOS NEEDED: add `image` (a real photo of that kind of piece) to each entry; a card without one shows a
 * labelled tile instead of a stand-in picture.
 */
export const carpentryCategories = [
  { id: 'wardrobes', label: 'Wardrobes' },
  { id: 'tv-units', label: 'TV units' },
  { id: 'beds', label: 'Beds' },
  { id: 'study', label: 'Study furniture' },
  { id: 'storage', label: 'Storage' },
  { id: 'partitions', label: 'Partitions' },
] as const;

const d = (id: string, category: string, itemId: string, title: string, description: string, tags: string[]): ServiceDesign => ({
  id: `carp-${id}`,
  category,
  itemId,
  title,
  description,
  tags,
});

/** A design with a photo, from content/images.ts. Only used where the photo shows that design. */
const di = (image: string, ...args: Parameters<typeof d>): ServiceDesign => ({ ...d(...args), image });

export const carpentryDesigns: ServiceDesign[] = [
  di(CLOUD_IMG.popularCarpentryWardrobeSliding, 'sliding-wardrobe', 'wardrobes', 'wardrobe', 'Sliding wardrobe', 'Doors glide on a track, so no clearance is needed in front. Good for tighter bedrooms.', ['Sliding', 'Space-saving']),
  di(CLOUD_IMG.servicesCarpentry1, 'hinged-wardrobe', 'wardrobes', 'wardrobe', 'Hinged wardrobe', 'Classic swing doors with easy access to the full width of the wardrobe.', ['Hinged', 'Classic']),
  di(CLOUD_IMG.popularCarpentryWardrobeWalkin, 'walk-in-wardrobe', 'wardrobes', 'wardrobe', 'Walk-in wardrobe', 'A dressing space with hanging, shelves and drawers on every wall.', ['Walk-in', 'Dressing room']),
  di(CLOUD_IMG.popularAiCarpLoftWardrobe, 'loft-wardrobe', 'wardrobes', 'wardrobe', 'Wardrobe with loft', 'Floor-to-ceiling wardrobe with a loft above for suitcases and seasonal items.', ['Loft', 'Floor to ceiling']),
  di(CLOUD_IMG.popularCarpentryTvUnitWall, 'floating-tv', 'tv-units', 'tv', 'Floating TV unit', 'A wall-hung unit that keeps the floor clear and looks lighter.', ['Floating', 'Minimal']),
  di(CLOUD_IMG.popularCarpentryTvUnitWoodPanel, 'fluted-tv', 'tv-units', 'tv', 'Fluted-panel TV wall', 'Vertical fluted panels behind the TV with a low storage unit below.', ['Fluted', 'Feature wall']),
  di(CLOUD_IMG.popularAiCarpStorageTv, 'storage-tv', 'tv-units', 'tv', 'Storage-integrated TV unit', 'Closed cabinets and open shelves around the TV, with room for cables and equipment.', ['Storage', 'Cable management']),
  di(CLOUD_IMG.popularAiCarpHydraulicBed, 'hydraulic-bed', 'beds', 'furniture', 'Hydraulic storage bed', 'The mattress base lifts to reveal a large storage space underneath.', ['Hydraulic', 'Storage']),
  di(CLOUD_IMG.popularCarpentryBedStorage, 'panel-bed', 'beds', 'furniture', 'Bed with panelled headboard', 'A wooden or upholstered headboard with side tables built in.', ['Headboard', 'Built-in side tables']),
  di(CLOUD_IMG.popularCarpentryStudyDesk, 'study-desk', 'study', 'furniture', 'Study desk with shelves', 'A desk with a bookshelf above and drawers beside it.', ['Desk', 'Shelves']),
  di(CLOUD_IMG.popularCarpentryStudyBookshelves, 'bookcase', 'study', 'furniture', 'Wall bookcase', 'Floor-to-ceiling shelving for books, files and display.', ['Bookshelf', 'Open shelves']),
  di(CLOUD_IMG.popularCarpentryShoeRack, 'shoe-rack', 'storage', 'storage', 'Shoe rack cabinet', 'A slim cabinet near the entrance with tilting or pull-out shelves.', ['Shoe rack', 'Entrance']),
  di(CLOUD_IMG.popularCarpentryCrockeryUnit, 'crockery-unit', 'storage', 'storage', 'Crockery unit', 'A display and storage unit for plates, glasses and serveware.', ['Crockery', 'Dining']),
  di(CLOUD_IMG.popularAiCarpUtility, 'utility-cabinet', 'storage', 'storage', 'Utility cabinet', 'Tall, practical storage for cleaning supplies and household items.', ['Utility', 'Tall']),
  di(CLOUD_IMG.popularCarpentrySlatPartition, 'slat-partition', 'partitions', 'doors', 'Wooden slat partition', 'Vertical wooden slats that divide a space while letting light through.', ['Slats', 'Open']),
  di(CLOUD_IMG.popularAiCarpSlidingPartition, 'sliding-partition', 'partitions', 'doors', 'Sliding partition', 'A panel that slides to open or close a space when you need it.', ['Sliding', 'Flexible']),
];
