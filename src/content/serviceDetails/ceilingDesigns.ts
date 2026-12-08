import type { ServiceDesign } from './types';

/**
 * False-ceiling design ideas, by room. These describe kinds of ceiling, not Velora's past projects.
 * PHOTOS NEEDED: add `image` (a real photo of that kind of ceiling) to each entry; a card without one shows a
 * labelled tile instead of a stand-in picture. `itemId` is the room option id, so choosing a room brings its ideas first.
 */
export const ceilingCategories = [
  { id: 'living', label: 'Living Room' },
  { id: 'bedroom', label: 'Bedroom' },
  { id: 'dining', label: 'Dining Room' },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'study', label: 'Office/Study' },
  { id: 'bathroom', label: 'Bathroom' },
  { id: 'decorative', label: 'Decorative' },
] as const;

const d = (id: string, category: string, itemId: string | undefined, title: string, description: string, tags: string[]): ServiceDesign => ({
  id: `ceil-${id}`,
  category,
  itemId,
  title,
  description,
  tags,
});

export const ceilingDesigns: ServiceDesign[] = [
  d('living-layered', 'living', 'living', 'Modern layered living ceiling', 'A stepped ceiling with a recessed border that holds a concealed warm light strip.', ['Contemporary', 'Double-level', 'Warm cove lighting']),
  d('living-cove', 'living', 'living', 'Cove-lit living ceiling', 'A flat centre with a perimeter cove for soft, indirect light.', ['Minimal', 'Single-level', 'Perimeter cove']),
  d('living-coffer', 'living', 'living', 'Coffered living ceiling', 'Square recessed panels in a grid, with spotlights set into the frames.', ['Classic', 'Multi-level', 'Recessed spotlights']),
  d('bedroom-minimal', 'bedroom', 'bedroom', 'Minimal bedroom ceiling', 'A clean, flat ceiling with a few recessed spotlights and nothing else.', ['Minimal', 'Single-level', 'Recessed spotlights']),
  d('bedroom-perimeter', 'bedroom', 'bedroom', 'Perimeter-lit bedroom ceiling', 'A narrow drop around the edge with a hidden warm strip for a calm glow.', ['Soft', 'Perimeter drop', 'Warm strip light']),
  d('bedroom-recessed', 'bedroom', 'bedroom', 'Recessed-panel bedroom ceiling', 'A shallow recessed panel above the bed with indirect lighting around it.', ['Contemporary', 'Recessed panel', 'Indirect lighting']),
  d('dining-linear', 'dining', 'dining', 'Linear-lit dining ceiling', 'A rectangular drop above the table with a linear profile light along its length.', ['Contemporary', 'Single drop', 'Linear profile light']),
  d('dining-pendant', 'dining', 'dining', 'Dining ceiling with pendant point', 'A framed recess that centres a pendant light over the table.', ['Classic', 'Recessed frame', 'Pendant provision']),
  d('kitchen-simple', 'kitchen', 'kitchen', 'Simple kitchen ceiling', 'A flat, easy-to-clean ceiling with evenly spaced spotlights.', ['Minimal', 'Single-level', 'Spotlights']),
  d('kitchen-task', 'kitchen', 'kitchen', 'Kitchen ceiling with task lighting', 'A flat ceiling with lighting placed over the counter and cooking zone. Material suitability is confirmed on site.', ['Functional', 'Single-level', 'Task lighting']),
  d('study-minimal', 'study', 'study', 'Minimal study ceiling', 'A plain ceiling with even, glare-free spotlights over the desk area.', ['Minimal', 'Single-level', 'Even spotlights']),
  d('study-functional', 'study', 'study', 'Functional office ceiling', 'A flat ceiling with linear lights placed for reading and screen work.', ['Functional', 'Single-level', 'Linear lighting']),
  d('bathroom-moisture', 'bathroom', 'bathroom', 'Moisture-suitable bathroom ceiling', 'A simple flat ceiling in a moisture-suitable material, with sealed fittings. Suitability is confirmed after the site assessment.', ['Moisture-suitable', 'Single-level', 'Sealed fittings']),
  d('decor-curved', 'decorative', undefined, 'Curved decorative ceiling', 'A soft curved edge that follows the room, with cove lighting along the curve.', ['Decorative', 'Curved', 'Cove lighting']),
  d('decor-pattern', 'decorative', undefined, 'Patterned decorative ceiling', 'A geometric pattern formed by stepped panels, with strip lights between the steps.', ['Decorative', 'Multi-level', 'Strip lighting']),
  d('decor-wood', 'decorative', undefined, 'Ceiling with wood accents', 'A flat gypsum ceiling with wooden slats or panels as a feature band.', ['Decorative', 'Wood accent', 'Spotlights']),
];
