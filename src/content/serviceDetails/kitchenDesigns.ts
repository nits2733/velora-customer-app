import { galleryItems } from '@/content/explore';
import { CLOUD_IMG } from '@/content/images';
import type { ServiceDesign } from './types';

/**
 * Modular kitchen design ideas. The four that already exist in the design library keep their photos and open the same
 * detail page; the rest describe kinds of kitchen and show a labelled tile until a real photo is added.
 * PHOTOS NEEDED: add `image` to each entry without one. Each design lists layout, style, cabinet finish and countertop.
 * `itemId` is the layout option it uses, so choosing a layout brings matching designs first.
 */
export const kitchenCategories = [
  { id: 'modern', label: 'Modern' },
  { id: 'luxury', label: 'Luxury' },
  { id: 'compact', label: 'Compact' },
  { id: 'wooden', label: 'Wooden' },
  { id: 'island', label: 'Island' },
  { id: 'minimalist', label: 'Minimalist' },
] as const;

/** A design from the shared library, described as a kitchen idea. The id and photo come from the library. */
function fromLibrary(id: string, category: string, itemId: string | undefined, description: string, tags: string[]): ServiceDesign {
  const item = galleryItems.find((g) => g.id === id);
  return { id, category, itemId, title: item?.title ?? id, image: item?.image, description, tags };
}

const d = (id: string, category: string, itemId: string | undefined, title: string, description: string, tags: string[]): ServiceDesign => ({
  id: `kit-${id}`,
  category,
  itemId,
  title,
  description,
  tags,
});

/** A design with a photo from content/images.ts. Only used where the photo shows that design. */
const di = (image: string, ...args: Parameters<typeof d>): ServiceDesign => ({ ...d(...args), image });

export const kitchenDesigns: ServiceDesign[] = [
  fromLibrary('g9', 'modern', 'straight', 'A single run of handleless units along one wall.', ['Straight', 'Handleless', 'Rift oak finish', 'Brushed steel hardware']),
  fromLibrary('g20', 'modern', 'parallel', 'Two facing counters with matte black units and a dark stone top.', ['Parallel', 'Contemporary', 'Matte black finish', 'Black granite top']),
  di(CLOUD_IMG.popularKitchenLHandleless, 'l-handleless', 'modern', 'l', 'Handleless L-shaped kitchen', 'Flush shutters with a hidden grip and a clean, continuous look around the corner.', ['L-shaped', 'Handleless', 'Acrylic shutters', 'Quartz top']),
  fromLibrary('g2', 'luxury', 'island', 'A marble-topped island with brass pulls and deep wood tones.', ['Island', 'Contemporary', 'Smoked walnut finish', 'Calacatta marble top']),
  di(CLOUD_IMG.popularKitchenUIsland, 'u-luxury', 'luxury', 'u', 'Premium U-shaped kitchen', 'Three walls of tall and base units in a rich finish, with ample counter space.', ['U-shaped', 'Classic', 'PU paint finish', 'Marble top']),
  di(CLOUD_IMG.popularKitchenVeneerL, 'luxury-veneer', 'luxury', 'l', 'Veneer and marble kitchen', 'Real-wood veneer shutters against a veined stone counter and backsplash.', ['L-shaped', 'Premium', 'Veneer finish', 'Marble top']),
  fromLibrary('g13', 'compact', undefined, 'A small kitchen with a breakfast counter and a speckled stone surface.', ['Compact', 'Warm minimal', 'Light laminate finish', 'Terrazzo-look top']),
  di(CLOUD_IMG.popularKitchenSingleWall, 'compact-straight', 'compact', 'straight', 'Compact straight kitchen with tall storage', 'A single wall of units with a tall pantry to free up the counter.', ['Straight', 'Space-saving', 'Laminate finish', 'Granite top']),
  di(CLOUD_IMG.popularKitchenCompactL, 'compact-l', 'compact', 'l', 'Compact L-shaped kitchen', 'A corner layout that uses every wall, with corner storage built in.', ['L-shaped', 'Space-saving', 'Laminate finish', 'Quartz top']),
  di(CLOUD_IMG.popularKitchenOakCorner, 'wood-veneer', 'wooden', 'l', 'Natural wood kitchen', 'Warm wood-grain shutters with simple handles and a pale counter.', ['L-shaped', 'Natural wood', 'Veneer finish', 'Quartz top']),
  di(CLOUD_IMG.popularKitchenWoodLong, 'wood-parallel', 'wooden', 'parallel', 'Wood-toned parallel kitchen', 'Two counters in a wood laminate with a light stone top.', ['Parallel', 'Warm', 'Wood laminate finish', 'Granite top']),
  di(CLOUD_IMG.popularKitchenBreakfastIsland, 'island-breakfast', 'island', 'island', 'Kitchen with breakfast island', 'A central island with seating on one side and storage on the other.', ['Island', 'Open plan', 'Acrylic finish', 'Quartz top']),
  di(CLOUD_IMG.popularKitchenUIsland, 'island-u', 'island', 'u', 'U-shaped kitchen with island', 'A U of units around a central island for a big family kitchen.', ['U-shaped with island', 'Spacious', 'PU paint finish', 'Quartz top']),
  di(CLOUD_IMG.popularKitchenMinimalWhite, 'minimal-neutral', 'minimalist', 'straight', 'Neutral minimalist kitchen', 'Plain shutters in a soft neutral with concealed storage and few lines.', ['Straight', 'Minimal', 'PU paint finish', 'Quartz top']),
  di(CLOUD_IMG.popularKitchenMinimalGrey, 'minimal-grey', 'minimalist', 'l', 'Grey handleless kitchen', 'Matte grey units with no visible handles and a thin counter edge.', ['L-shaped', 'Handleless', 'Acrylic finish', 'Quartz top']),
];
