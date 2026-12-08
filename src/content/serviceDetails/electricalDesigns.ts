import type { ServiceDesign } from './types';

/**
 * Switch and lighting references. These describe kinds of fitting, not Velora products or past projects, and they are a
 * secondary part of the Electrical page. `itemId` is the work category it relates to, so choosing lighting work brings
 * lighting references first. PHOTOS NEEDED: add `image` to each entry; a card without one shows a labelled tile.
 */
export const electricalCategories = [
  { id: 'plates', label: 'Modular switch plates' },
  { id: 'premium', label: 'Premium switches' },
  { id: 'smart', label: 'Smart switches' },
  { id: 'decorative', label: 'Decorative lighting' },
  { id: 'recessed', label: 'Recessed lights' },
  { id: 'profile', label: 'Profile lighting' },
] as const;

const d = (id: string, category: string, itemId: string, title: string, description: string, tags: string[]): ServiceDesign => ({
  id: `elec-${id}`,
  category,
  itemId,
  title,
  description,
  tags,
});

export const electricalDesigns: ServiceDesign[] = [
  d('plate-white', 'plates', 'switchboard', 'Flat white modular plates', 'Plain, flush plates that blend into the wall in any room.', ['Modular', 'Flush', 'White']),
  d('plate-coloured', 'plates', 'switchboard', 'Coloured modular plates', 'Plates in a colour that matches or contrasts with the wall.', ['Modular', 'Coloured']),
  d('premium-metal', 'premium', 'switchboard', 'Metal-finish switch plates', 'Brushed or polished metal plates with a more solid feel.', ['Premium', 'Metal finish']),
  d('premium-glass', 'premium', 'switchboard', 'Glass-finish switch plates', 'Smooth glass-look plates with slim, flat switches.', ['Premium', 'Glass finish']),
  d('smart-switch', 'smart', 'smart', 'Smart touch switches', 'Touch or app-controlled switches that replace the usual board.', ['Smart', 'Touch', 'App control']),
  d('smart-panel', 'smart', 'smart', 'Smart control panel', 'One panel that controls lights, fans and scenes for a room.', ['Smart', 'Scenes', 'Control panel']),
  d('decor-pendant', 'decorative', 'lighting', 'Pendant lights', 'Hanging lights that act as a feature over a table or stairwell.', ['Decorative', 'Pendant']),
  d('decor-wall', 'decorative', 'lighting', 'Wall lights', 'Wall-mounted lights for accent and soft ambient light.', ['Decorative', 'Wall-mounted']),
  d('recessed-spot', 'recessed', 'lighting', 'Recessed spotlights', 'Small round lights set flush into the ceiling for even light.', ['Recessed', 'Spotlight']),
  d('recessed-panel', 'recessed', 'lighting', 'Recessed panel lights', 'Flat square or round panels that give wide, soft light.', ['Recessed', 'Panel']),
  d('profile-linear', 'profile', 'lighting', 'Linear profile lighting', 'Slim continuous light lines set into a ceiling or wall.', ['Profile', 'Linear']),
  d('profile-strip', 'profile', 'lighting', 'LED strip lighting', 'A hidden strip that gives a soft glow under shelves or along edges.', ['Profile', 'LED strip']),
];
