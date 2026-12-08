import type { ServiceDesign } from './types';

/**
 * Painting ideas: a colour combination, the finish and where it goes. They describe kinds of scheme, not Velora's past
 * projects. With no photo, a card shows its palette as colour bands; the hex values are illustrative, since real paint
 * shades vary by brand and light. PHOTOS NEEDED: add `image` (a real photo) to show the scheme on a wall.
 * `itemId` is the room option it suits, so choosing a room brings its ideas first.
 */
export const paintingCategories = [
  { id: 'living', label: 'Living Room' },
  { id: 'bedroom', label: 'Bedroom' },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'dining', label: 'Dining Room' },
  { id: 'exterior', label: 'Exterior' },
  { id: 'decorative', label: 'Decorative' },
] as const;

const d = (id: string, category: string, itemId: string | undefined, title: string, description: string, swatches: string[], tags: string[]): ServiceDesign => ({
  id: `paint-${id}`,
  category,
  itemId,
  title,
  description,
  swatches,
  tags,
});

export const paintingDesigns: ServiceDesign[] = [
  d('living-warm', 'living', 'living', 'Warm neutral living room', 'Cream walls with a beige accent and an ivory ceiling for a soft, bright room.', ['#F3E9D2', '#D9C7A8', '#FFFFF0'], ['Cream, beige, ivory', 'Matt finish', 'Walls and ceiling']),
  d('living-accent', 'living', 'living', 'Living room with sage accent wall', 'Ivory walls with one sage green feature wall behind the seating.', ['#FFFFF0', '#A3B18A', '#E8E4D8'], ['Ivory and sage', 'Matt finish', 'Accent wall']),
  d('living-textured', 'living', 'living', 'Textured neutral living wall', 'A beige-taupe wall with a gentle texture, left to catch the light.', ['#D9C7A8', '#8B7D6B', '#F3E9D2'], ['Beige and taupe', 'Textured finish', 'Feature wall']),
  d('bedroom-twotone', 'bedroom', 'bedroom', 'Calm two-tone bedroom', 'Soft blue below and off-white above, for a quiet room.', ['#B7D0E2', '#F2F4F5', '#D9DDE0'], ['Soft blue and off-white', 'Matt finish', 'Two-tone walls']),
  d('bedroom-pastel', 'bedroom', 'bedroom', 'Pastel bedroom', 'Dusty pink walls with an ivory ceiling and trim.', ['#E5B8B4', '#FFFFF0', '#F3E9D2'], ['Dusty pink and ivory', 'Eggshell finish', 'Walls and ceiling']),
  d('bedroom-earthy', 'bedroom', 'bedroom', 'Earthy bedroom', 'Clay and taupe tones for a warm, grounded feel.', ['#B07A5B', '#8B7D6B', '#F3E9D2'], ['Clay, taupe, cream', 'Matt finish', 'Walls']),
  d('kitchen-washable', 'kitchen', 'kitchen', 'Washable neutral kitchen', 'Off-white and light grey in a finish that wipes clean.', ['#F2F4F5', '#D9DDE0', '#AEB7BD'], ['Off-white and grey', 'Satin finish', 'Walls']),
  d('kitchen-green', 'kitchen', 'kitchen', 'Soft green kitchen', 'Muted sage walls against an ivory ceiling.', ['#A3B18A', '#FFFFF0', '#6B8F71'], ['Sage and ivory', 'Satin finish', 'Walls']),
  d('dining-earthy', 'dining', 'dining', 'Earthy dining accent wall', 'A terracotta wall behind the table with cream on the others.', ['#C46A4A', '#F3E9D2', '#B07A5B'], ['Terracotta and cream', 'Matt finish', 'Accent wall']),
  d('dining-green', 'dining', 'dining', 'Deep green dining room', 'Forest green walls with warm cream trim.', ['#1F4D3A', '#F3E9D2', '#6B8F71'], ['Forest green and cream', 'Matt finish', 'Walls']),
  d('exterior-modern', 'exterior', undefined, 'Modern façade combination', 'Light grey walls with off-white bands and a navy accent on the entrance.', ['#D9DDE0', '#F2F4F5', '#1F3A5F'], ['Grey, off-white, navy', 'Exterior emulsion', 'Front façade']),
  d('exterior-warm', 'exterior', undefined, 'Warm façade', 'Beige walls with terracotta details around the openings.', ['#D9C7A8', '#C46A4A', '#F3E9D2'], ['Beige and terracotta', 'Exterior emulsion', 'Front and side walls']),
  d('decor-limewash', 'decorative', undefined, 'Limewash feature wall', 'A soft, cloudy limewash in warm cream and taupe.', ['#F3E9D2', '#8B7D6B', '#D9C7A8'], ['Cream and taupe', 'Limewash', 'Feature wall']),
  d('decor-texture', 'decorative', undefined, 'Textured clay accent wall', 'A raised, hand-applied texture in a clay tone.', ['#B07A5B', '#C46A4A', '#D9C7A8'], ['Clay tones', 'Textured finish', 'Accent wall']),
];
