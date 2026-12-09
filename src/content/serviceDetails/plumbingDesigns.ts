import { galleryItems } from '@/content/explore';
import { CLOUD_IMG } from '@/content/images';
import type { ServiceDesign } from './types';

/**
 * Plumbing fixture and bathroom references, for customers planning new installations. They describe kinds of fixture,
 * not Grihvasu products or past projects. The three bathroom designs already in the library keep their photos; the rest
 * show a labelled tile until a real photo is added. PHOTOS NEEDED: add `image` to each entry without one.
 * `itemId` is the area it belongs to, so choosing that area brings its references first.
 */
export const plumbingCategories = [
  { id: 'washbasins', label: 'Washbasins' },
  { id: 'faucets', label: 'Faucets' },
  { id: 'showers', label: 'Showers' },
  { id: 'toilets', label: 'Toilets' },
  { id: 'kitchen-fittings', label: 'Kitchen fittings' },
  { id: 'bathrooms', label: 'Bathroom designs' },
] as const;

function fromLibrary(id: string, itemId: string, description: string, tags: string[]): ServiceDesign {
  const item = galleryItems.find((g) => g.id === id);
  return { id, category: 'bathrooms', itemId, title: item?.title ?? id, image: item?.image, description, tags };
}

const d = (id: string, category: string, itemId: string, title: string, description: string, tags: string[]): ServiceDesign => ({
  id: `plumb-${id}`,
  category,
  itemId,
  title,
  description,
  tags,
});

/** A design with a photo from content/images.ts. Only used where the photo shows that design. */
const di = (image: string, ...args: Parameters<typeof d>): ServiceDesign => ({ ...d(...args), image });

export const plumbingDesigns: ServiceDesign[] = [
  di(CLOUD_IMG.popularPlumbBasinVanity, 'basin-counter', 'washbasins', 'bathroom', 'Countertop washbasin', 'A basin that sits on top of a counter or vanity.', ['Washbasin', 'Chrome tap', 'Countertop']),
  di(CLOUD_IMG.popularPlumbBasinWall, 'basin-wall', 'washbasins', 'bathroom', 'Wall-mounted washbasin', 'A basin fixed to the wall, leaving the floor clear below.', ['Washbasin', 'Chrome tap', 'Wall-mounted']),
  di(CLOUD_IMG.popularPlumbPedestalSink, 'basin-pedestal', 'washbasins', 'bathroom', 'Pedestal washbasin', 'A classic basin on a pedestal that hides the pipes.', ['Washbasin', 'Chrome tap', 'Pedestal']),
  di(CLOUD_IMG.popularPlumbFaucetChrome, 'faucet-chrome', 'faucets', 'bathroom', 'Chrome faucet', 'A bright, easy-to-match finish for taps and mixers.', ['Faucet', 'Chrome finish']),
  di(CLOUD_IMG.servicesPlumbing3, 'faucet-black', 'faucets', 'bathroom', 'Matte black faucet', 'A dark, modern finish that stands out against light walls.', ['Faucet', 'Matte black finish']),
  di(CLOUD_IMG.popularPlumbFaucetBrass, 'faucet-brass', 'faucets', 'bathroom', 'Brushed brass faucet', 'A warm metallic finish for a classic or luxury look.', ['Faucet', 'Brushed brass finish']),
  di(CLOUD_IMG.popularPlumbShowerRain, 'shower-rain', 'showers', 'bathroom', 'Rain shower', 'A large overhead shower head for an even, gentle spray.', ['Shower', 'Overhead', 'Chrome finish']),
  di(CLOUD_IMG.popularPlumbShowerHandheld, 'shower-hand', 'showers', 'bathroom', 'Handheld shower', 'A shower head on a hose that you can hold or mount.', ['Shower', 'Handheld', 'Chrome finish']),
  di(CLOUD_IMG.popularAiPlumbConcealedShower, 'shower-concealed', 'showers', 'bathroom', 'Concealed shower system', 'The valve and pipes sit inside the wall for a clean look.', ['Shower', 'Concealed', 'Matte black finish']),
  di(CLOUD_IMG.popularPlumbToiletWallHung, 'wc-wall-hung', 'toilets', 'bathroom', 'Wall-hung toilet', 'A toilet fixed to the wall, with the cistern inside it, for easy floor cleaning.', ['Toilet', 'Wall-hung', 'Concealed cistern']),
  di(CLOUD_IMG.popularPlumbToiletFloor, 'wc-floor', 'toilets', 'bathroom', 'Floor-mounted toilet', 'A standard toilet that stands on the floor.', ['Toilet', 'Floor-mounted', 'External cistern']),
  di(CLOUD_IMG.popularPlumbKitchenSink, 'kitchen-sink', 'kitchen-fittings', 'kitchen', 'Kitchen sink', 'A single or double bowl sink set into the counter.', ['Kitchen sink', 'Stainless steel']),
  di(CLOUD_IMG.popularPlumbKitchenFaucet, 'kitchen-faucet', 'kitchen-fittings', 'kitchen', 'Kitchen faucet', 'A tall, swivelling faucet, with a pull-out spray if you want one.', ['Kitchen faucet', 'Brushed finish']),
  fromLibrary('g3', 'bathroom', 'A spa-style bathroom with stone surfaces and dark fittings.', ['Bathroom design', 'Contemporary', 'Matte black fittings']),
  fromLibrary('g10', 'bathroom', 'A compact powder room with deep slate tones and brass details.', ['Bathroom design', 'Classic', 'Brass fittings']),
  fromLibrary('g15', 'bathroom', 'A washbasin area with handmade-look tiles and brass taps.', ['Bathroom design', 'Contemporary', 'Brass fittings']),
];
