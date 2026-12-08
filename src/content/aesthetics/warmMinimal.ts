import { CLOUD_IMG } from '@/content/images';
import type { Aesthetic } from './types';
import { commonFaqs, faq, g, intensityFor, m, n, notIncluded, p, room } from './helpers';

/**
 * Warm Minimalism, written for someone who likes modern, uncluttered homes but does not want them to feel cold, plain or empty.
 * It is easy to confuse with Japandi, so the page says what is different, and has a side-by-side comparison.
 * BUSINESS REVIEW NEEDED: the ₹1,750 rate is ₹300/sq.ft. (about 21%) above Japandi's ₹1,450. The aesthetic name does not
 * justify a higher rate; only a defined difference in the package does (for example ribbed panels or more finish work, if they
 * are really included). Until that is confirmed this page gives no reason for the difference and shows the same style-neutral
 * package scope. Confirm the rate, the scope below, the measurement basis and the exclusions before publishing.
 */
export const warmMinimal: Aesthetic = {
  id: 'warm-minimal',
  image: CLOUD_IMG.aestheticsWarmMinimal,
  number: '03',
  title: 'Warm Minimalism',
  short: 'Warm Minimal',
  tagline: 'Less clutter. More warmth. Beautifully balanced.',
  intro: 'Imagine soft beige walls, light wooden furniture, clean-lined designs, subtle wall details and comfortable textures. Your home feels modern, welcoming and organised without looking empty or overly decorated.',
  lovesIf: [
    'Light wooden furniture and warm neutral colours.',
    'Modern, simple furniture without heavy decoration.',
    'Beautifully detailed walls without bold patterns.',
    'Organised spaces with practical storage.',
    'A home that feels premium but not flashy.',
  ],
  keywords: ['Soft beige walls', 'Light wood furniture', 'Subtle wall detail', 'Comfortable textures'],
  palette: ['#F3EBDA', '#D8C4A2', '#B58F5E', '#8A735A'],
  materialsLine: 'Soft beige · Light wood · Subtle wall detail',
  badge: 'Featured',
  rate: 1750,
  traits: ['warm', 'simple', 'neutral', 'soft', 'calm'],
  notice: [
    n('Soft neutral interiors', 'Beige, cream and warm white walls instead of strong colour contrasts.', 'square'),
    n('Light wooden furniture', 'Light oak-looking wardrobes, cabinets and TV units.', 'feather'),
    n('Subtle wall detailing', 'Ribbed panels and gentle textures that add character without making walls look busy.', 'columns'),
    n('Comfortable textures', 'Soft upholstery, curtains and fabrics in coordinating tones.', 'layers'),
    n('Organised storage', 'Cabinets that keep everyday belongings out of sight.', 'archive'),
    n('Warm, layered lighting', 'Ceiling lights and softer lights that make the neutral colours glow.', 'sun'),
  ],
  fit: {
    good: [
      'You like modern, uncluttered homes but do not want them to feel cold, plain or empty.',
      'You prefer light wood and warm neutral colours.',
      'You want a premium-looking home that is not flashy.',
    ],
    consider: [
      'You love bold colour or lots of decoration.',
      'You want a very bright white look: Scandinavian Calm is brighter.',
      'You want rich, dark, statement finishes: Contemporary Luxe is more dramatic.',
    ],
  },
  philosophy: {
    title: 'What makes Warm Minimalism different?',
    body: 'It is a modern interior style that combines clean furniture designs, warm colours, subtle wall detailing and practical everyday functionality. It is for people who like modern, uncluttered homes but do not want their interiors to feel cold, plain or empty.',
    pillars: [
      p('Warm and neutral colours', 'Soft beige, cream and warm white create a consistent look throughout the home.', 'sun'),
      p('Clean wooden furniture', 'Simple cabinets, wardrobes and furniture with light wooden finishes.', 'feather'),
      p('Subtle wall details', 'Ribbed panels, simple wall designs and clean lines instead of heavy decoration.', 'columns'),
      p('A comfortable atmosphere', 'Layered lighting, soft fabrics and practical furniture make the home feel inviting.', 'heart'),
    ],
  },
  materials: [
    g('primary', 'Base palette', 'colour', 'Soft, warm neutrals that make a home feel calm and consistent.', 'Walls, ceilings and large furniture.', 'Any warm beige or cream paint from a regular range works. No special product is needed.', [
      m('beige', 'Warm beige', '#D8C7A8', 'A light, sandy neutral. Warmer and more forgiving than white.'),
      m('cream', 'Cream', '#F3EBDA', 'A soft yellow-white that feels warm in any light.'),
      m('ivory', 'Ivory', '#F1EADB', 'A creamy white that is gentler than bright white.'),
      m('greige', 'Greige', '#C9BFAE', 'A mix of grey and beige. Calm, and works with both warm and cool tones.'),
    ]),
    g('accent', 'Accent colours', 'colour', 'Muted tones used in small amounts to add depth.', 'Cushions, curtains, art and one feature wall.', 'Add them through cushions and decor first. They are the easiest things to change later.', [
      m('taupe', 'Muted taupe', '#8B7D6B', 'A grey-brown that adds depth without feeling heavy.'),
      m('brown', 'Soft brown', '#8A735A', 'A medium, warm brown, like milky coffee.'),
      m('sage', 'Muted sage', '#9AA38F', 'A soft grey-green that goes well with light wood.'),
    ]),
    g('wood', 'Wood finishes', 'material', 'Light, natural-looking wood on wardrobes, cabinets, TV units and furniture.', 'Wardrobes, kitchen cabinets, TV units, shelves and tables.', 'Light wood looks can be made with laminates or veneers, which usually cost less than solid wood and are easy to keep.', [
      m('oak', 'Light oak finish', '#C4A678', 'A light, natural-looking wooden appearance often used for wardrobes, cabinets and furniture. Similar looks may be achieved using laminates or veneers.'),
      m('ash', 'Natural ash', '#D8C79F', 'A pale wood with a clear, straight grain. Light and airy.'),
      m('laminate', 'Pale wood-look laminate', '#CDB88F', 'A printed surface on a base board that looks like pale wood. Lower cost and easy to clean.'),
    ]),
    g('walls', 'Wall finishes', 'material', 'Quiet, soft walls with a little texture where you want character.', 'Feature walls behind the TV, the bed or the dining area.', 'Regular matte paint is the lowest-cost option. Ribbed panels work best on one wall, not every wall.', [
      m('matt', 'Matte paint', '#F4EFE6', 'A flat paint with no shine. Even and calm.'),
      m('texture', 'Subtle textured finish', '#E5D9C2', 'A wall surface with a soft, slightly uneven grain that adds depth.'),
      m('ribbed', 'Ribbed wall panels', '#C9AB7F', 'Vertical textured panels that add depth to an otherwise simple wall. They can be used behind a TV unit, bed or dining area.'),
    ]),
    g('fabrics', 'Fabrics', 'material', 'Soft, natural-looking fabrics in neutral tones.', 'Sofas, chairs, curtains and bedding.', 'Cotton and cotton blends are the easiest to care for. Keep bouclé to a chair or a few cushions.', [
      m('linen', 'Linen', '#E7DCC8', 'A natural fabric with a relaxed, slightly crinkled look. Lovely for curtains.'),
      m('cotton', 'Cotton', '#F5F0E6', 'A soft, easy-care everyday fabric.'),
      m('boucle', 'Bouclé', '#EAE2D3', 'A soft, looped, textured fabric often used on chairs and sofas. Cosy, but harder to clean.'),
    ]),
    g('flooring', 'Flooring', 'material', 'Light floors that keep rooms bright and quiet.', 'Living areas and bedrooms.', 'Wood-look vitrified tiles or laminate flooring give a similar effect at a lower cost than real wood.', [
      m('woodfloor', 'Light wood-look floor', '#D2B98E', 'Floors in the pale tones of natural wood. Real wood, engineered wood or wood-look tiles can all do this.'),
      m('stonefloor', 'Beige stone-look tiles', '#D9CDB8', 'Tiles that look like soft beige stone. Stone-look tiles cost less than real stone.'),
    ]),
    g('metal', 'Metal details', 'material', 'Small, quiet metal details that stay in the background.', 'Handles, taps, lamps and frames.', 'These details are small, so a different metal changes the cost very little.', [
      m('black', 'Minimal matte black', '#2A2A2A', 'A flat black with no shine. Used sparingly for crisp contrast.'),
      m('nickel', 'Brushed nickel', '#A9A9A6', 'A soft, silvery metal with a fine brushed finish. Cool and understated.'),
    ]),
  ],
  rooms: {
    'Living Room': room(
      ['Beige seating.', 'A light oak TV unit.', 'Ribbed wall panels.', 'Subtle ambient lighting.'],
      'A modern living space that feels quietly welcoming.',
    ),
    Bedroom: room(
      ['Soft neutral walls.', 'Light wood wardrobes.', 'An upholstered bed.', 'Comfortable lighting.'],
      'A calm, comfortable bedroom.',
    ),
    Kitchen: room(
      ['Handleless cabinetry.', 'Light wooden finishes.', 'Simple countertops.', 'Warm under-cabinet light.'],
      'A tidy, simple kitchen that still feels warm.',
    ),
    'Dining Room': room(
      ['A light oak table.', 'Comfortable seating.', 'Understated pendant lighting.', 'A simple sideboard.'],
      'Relaxed family meals in an uncluttered room.',
    ),
    'Office/Study': room(
      ['A simple workstation.', 'Light wood shelving.', 'Organised storage.', 'Soft task lighting.'],
      'A calm, organised workspace.',
    ),
    Bathroom: room(
      ['Beige stone finishes.', 'A light wooden vanity cabinet.', 'Simple sanitary fittings.', 'Soft, warm lighting.'],
      'A quiet, warm bathroom.',
    ),
    'Balcony/Outdoor': room(
      ['Natural-looking decking.', 'Simple seating.', 'Subtle greenery.'],
      'A simple, relaxed outdoor corner.',
      CLOUD_IMG.popularWmBalconySunlitPlants,
    ),
  },
  roomStyles: ['Warm Minimal'],
  elements: [
    p('Light oak furniture', 'Simple cabinets, wardrobes and furniture with natural wooden finishes.', 'feather'),
    p('Ribbed wall panels', 'Subtle wall textures that add depth and character.', 'columns'),
    p('Soft wall finishes', 'Warm neutral colours and understated surfaces.', 'square'),
    p('Layered lighting', 'Warm ceiling lighting and subtle illumination.', 'sun'),
    p('Concealed storage', 'Functional cabinets that keep everyday belongings organised.', 'archive'),
    p('Natural fabrics', 'Linen, cotton and soft neutral upholstery.', 'wind'),
  ],
  scope: [
    { component: 'Design', scope: 'Design direction and material coordination.' },
    { component: 'Carpentry', scope: 'Defined fixed cabinets and storage.' },
    { component: 'Wall finishes', scope: 'Selected paint and wall treatments.' },
    { component: 'Ceiling', scope: 'Specified ceiling work.' },
    { component: 'Lighting', scope: 'Included lighting and electrical scope.' },
    { component: 'Execution', scope: 'Installation and coordination.' },
  ],
  notIncluded,
  intensities: intensityFor(
    'warm minimal',
    'Keep your existing interior style, and add beige colours, light wooden furniture and subtle details.',
    'Coordinate furniture, wall colours, textures and lighting in a consistent style.',
    'Apply the design consistently across your selected rooms, furniture and finishes.',
    { labels: ['A few warm touches', 'A balanced warm minimal look', 'A complete warm minimal home'] },
  ),
  faqs: [
    faq('what', 'What is Warm Minimalism?', 'A modern, uncluttered style softened with warm colours, light wood and gentle texture, so the home feels welcoming rather than empty.'),
    faq('different', 'How is it different from Japandi?', 'Warm Minimalism is cleaner and more modern, with light oak, soft matte walls and subtle ribbed panels. Japandi is more natural and organic, with warmer cedar tones and limewash-style walls.'),
    faq('small', 'Is it suitable for small apartments?', 'Yes. Light, warm colours and simple shapes make small rooms feel calmer and larger.'),
    ...commonFaqs('Warm Minimalism'),
  ],
  similar: ['japandi', 'scandinavian', 'contemporary', 'earthy'],
  styleOption: 'warm-minimal',
};
