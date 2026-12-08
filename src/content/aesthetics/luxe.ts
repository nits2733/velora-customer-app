import { CLOUD_IMG } from '@/content/images';
import type { Aesthetic } from './types';
import { commonFaqs, faq, g, intensityFor, m, n, notIncluded, p, room, turnkey } from './helpers';

/**
 * Contemporary Luxe, written for someone who has never heard the name and wonders whether it means white marble walls, gold
 * furniture or a flashy home. It explains the look, who it suits and who may prefer another style, what the premium materials
 * are and how to get the look for less, and why it costs more than a simpler style. The cost notes are qualitative: no figures
 * beyond the indicative rate. BUSINESS REVIEW NEEDED: the rate and the package scope, as for every aesthetic.
 */
export const luxe: Aesthetic = {
  id: 'contemporary',
  image: CLOUD_IMG.aestheticsContemporary,
  number: '02',
  title: 'Contemporary Luxe',
  short: 'Luxe',
  tagline: 'A modern home with a beautifully premium feel.',
  intro: 'Imagine elegant stone-look walls, warm gold-toned details, sophisticated wooden furniture, beautiful lighting and carefully designed spaces. Everything feels polished, coordinated and thoughtfully finished.',
  lovesIf: [
    'A premium, hotel-inspired appearance.',
    'Marble and stone-inspired surfaces.',
    'Elegant lighting and sophisticated details.',
    'Beautifully coordinated furniture and finishes.',
    'Modern interiors that feel polished rather than overly decorated.',
  ],
  keywords: ['Stone-look walls', 'Gold-toned details', 'Dark wood furniture', 'Layered lighting'],
  palette: ['#EFEAE0', '#B8B0A2', '#2D2A27', '#B8955A'],
  materialsLine: 'Stone-look walls · Gold-toned details · Layered lighting',
  badge: 'Featured',
  rate: 2100,
  traits: ['premium', 'rich', 'polished', 'deep', 'bold'],
  notice: [
    n('Stone-look surfaces', 'Elegant marble-style walls, countertops and flooring.', 'layers'),
    n('Gold-toned details', 'Handles, lighting and decorative metal accents.', 'star'),
    n('Premium-looking furniture', 'Sophisticated TV units, wardrobes and cabinetry.', 'archive'),
    n('Layered lighting', 'Beautiful ceiling lights, wall lights and decorative pendants.', 'sun'),
    n('Rich colour combinations', 'Ivory, beige, taupe, walnut and champagne.', 'square'),
    n('Coordinated finishes', 'Furniture, walls and flooring that complement each other.', 'award'),
  ],
  fit: {
    good: [
      'You like a polished, hotel-inspired look.',
      'You enjoy a few statement features, such as a stone-look TV wall and a standout light.',
      'You want furniture, walls and floors to look like they belong together.',
    ],
    consider: [
      'You prefer rustic wooden interiors: Earthy Biophilic or Japandi may suit you better.',
      'You love colourful, bohemian spaces: Luxe is deliberately restrained in colour.',
      'You want very simple, understated rooms: Warm Minimalism or Scandinavian Calm is quieter.',
      'You want the lowest-cost fit-out: premium finishes cost more, though look-alike alternatives exist.',
    ],
  },
  philosophy: {
    title: 'What is Contemporary Luxe?',
    body: 'It is a modern, uncluttered home finished with premium-looking materials. It does not mean white marble everywhere, gold furniture or a flashy look. It means a few rich surfaces, careful details and good lighting, all chosen to work together. It also works in an ordinary apartment: you choose where the premium touches go.',
    pillars: [
      p('Elegant surfaces', 'Marble-inspired walls, attractive countertops and refined flooring that make the home look sophisticated.', 'layers'),
      p('Beautiful finishing details', 'Warm gold-toned handles, metallic accents and carefully coordinated hardware.', 'star'),
      p('Sophisticated furniture', 'Well-designed wardrobes, TV units, cabinetry and furniture with premium-looking finishes.', 'archive'),
      p('Thoughtful lighting', 'A combination of ceiling lights, decorative pendants and subtle lighting that makes rooms feel inviting.', 'sun'),
    ],
  },
  materials: [
    g('primary', 'Base palette', 'colour', 'Warm whites, beiges and soft stone colours that let the rich materials stand out.', 'Walls, ceilings and large surfaces.', 'Any warm white or light beige works. The richness comes from the materials and lighting, not from the base colour.', [
      m('ivory', 'Warm ivory', '#EFEAE0', 'A warm, creamy white that looks calm next to dark wood and stone.'),
      m('beige', 'Soft beige', '#D9CDB8', 'A light, sandy neutral. Warmer and more forgiving than white.'),
      m('stone', 'Soft stone grey', '#B8B0A2', 'A warm grey, like pale stone.'),
    ]),
    g('accent', 'Accent colours', 'colour', 'Deeper colours used on a feature wall, doors or a few furniture pieces.', 'A TV wall, a headboard wall, doors and selected furniture.', 'Use a deep colour on one wall or a few pieces instead of the whole room.', [
      m('taupe', 'Taupe', '#8B7D6B', 'A grey-brown that adds depth without feeling heavy.'),
      m('charcoal', 'Charcoal', '#2D2A27', 'A soft black. Dramatic, but easier to live with than pure black.'),
      m('espresso', 'Deep espresso', '#3A2F28', 'A very dark brown. Rich and warm.'),
    ]),
    g('stone', 'Marble and stone finishes', 'material', 'Elegant white surfaces with subtle grey patterns that look sophisticated on walls, countertops and selected surfaces.', 'Feature walls, kitchen countertops, vanities, tables and flooring.', 'Marble-look porcelain and engineered quartz give a similar look to natural marble. They are usually easier to maintain and often cost less. Natural marble costs the most and needs the most care.', [
      m('natural', 'Natural marble', '#ECE9E3', 'Real stone with unique veining. The most luxurious look, but it costs more, can stain or scratch, and needs sealing and care.'),
      m('porcelain', 'Marble-look porcelain', '#E6E2DA', 'Large tiles or slabs printed to look like marble. Hard-wearing and easy to clean. A popular choice for walls and floors.'),
      m('quartz', 'Quartz and engineered surfaces', '#DDD9D0', 'A man-made stone surface, resistant to stains and scratches. Common for kitchen countertops and vanities.'),
      m('travertine', 'Travertine-inspired finish', '#D8CBB4', 'A warm, sandy stone look with soft natural texture. Gentler than white marble.'),
    ]),
    g('metal', 'Metallic finishes', 'material', 'Small details such as cabinet handles, taps, light fittings and trims that give a refined look.', 'Handles, taps, lamps, trims and inlays.', 'These details are small, so choosing a different metal changes the cost very little. Coated finishes can look much like solid metal.', [
      m('brass', 'Brushed brass', '#B8955A', 'A warm gold with a soft, brushed look instead of a shiny one.'),
      m('champagne', 'Champagne gold', '#C9B48A', 'A softer, muted gold with a hint of pink. Subtle and elegant.'),
      m('black', 'Matte black', '#2A2A2A', 'A flat, dark finish. Darker and more contemporary.'),
      m('chrome', 'Chrome', '#C4C7C9', 'A polished, shiny silver. Crisp and modern.'),
    ]),
    g('wood', 'Wooden finishes', 'material', 'Darker wood on wardrobes, TV units and cabinets to balance the lighter stone surfaces.', 'Wardrobes, TV units, wall panels, doors and cabinets.', 'Veneers and wood-look laminates give a similar look to solid timber at a lower cost, and are common in fitted furniture.', [
      m('walnut', 'Walnut', '#5A3E2B', 'A deep, rich brown with a visible grain. Often seen in premium furniture.'),
      m('smoked-oak', 'Smoked oak', '#7A5B3E', 'Oak with a darker, smoky tone. Warm and refined.'),
      m('dark-wood', 'Natural dark wood', '#4A3626', 'A dark wood tone with the natural character of the grain.'),
      m('wood-look', 'Wood-look laminate or veneer', '#6B4D36', 'Thin wood or printed surfaces on a base board. A similar look, lower cost, and easier upkeep than solid wood.'),
    ]),
    g('finishes', 'Wall and fabric finishes', 'material', 'Soft, smooth walls with a little texture, and rich fabrics on selected furniture.', 'Walls, headboards, sofas, chairs and curtains.', 'Matt paint is the lowest-cost wall choice. Use velvet on one or two pieces, and balance it with plain neutral fabrics.', [
      m('matt', 'Matte wall finish', '#EFEAE0', 'A flat paint with no shine. Gives a quiet, elegant look.'),
      m('texture', 'Textured wall finish', '#DCCFB9', 'A wall surface with a subtle pattern or grain that adds visual depth.'),
      m('velvet', 'Velvet upholstery', '#4A4540', 'A thick, soft fabric with a rich, slightly shiny look. Best on selected pieces.'),
      m('neutral', 'Soft neutral fabrics', '#CFC6B4', 'Plain, quiet fabrics in cream, beige or grey that balance the statement materials.'),
    ]),
  ],
  rooms: {
    'Living Room': room(
      ['A marble-look TV feature wall.', 'A sophisticated wooden TV console.', 'Elegant cream or beige seating.', 'Warm decorative ceiling lights.', 'Subtle gold-toned detailing.'],
      'A premium, polished family living space.',
    ),
    Bedroom: room(
      ['An upholstered bed and statement headboard.', 'A coordinated wardrobe finish.', 'Elegant bedside lighting.', 'A soft neutral colour palette.', 'Premium-looking wall detailing.'],
      'A restful, hotel-like bedroom.',
    ),
    Kitchen: room(
      ['Sophisticated cabinet finishes.', 'Marble-look countertops.', 'Elegant hardware.', 'Integrated storage.', 'Coordinated lighting.'],
      'A sleek kitchen that is also a showpiece.',
    ),
    'Dining Room': room(
      ['A statement dining table.', 'A decorative pendant light above it.', 'A coordinated sideboard.', 'Stone-look or wood-panelled surfaces.'],
      'Dinners and hosting that feel special.',
    ),
    Bathroom: room(
      ['An elegant vanity unit.', 'Stone-look tiles.', 'Premium sanitaryware.', 'Coordinated fittings and lighting.'],
      'A spa-like bathroom with a polished finish.',
    ),
    'Office/Study': room(
      ['A refined workstation.', 'Walnut finishes.', 'Integrated storage.', 'Soft task lighting.'],
      'A smart, professional workspace at home.',
    ),
  },
  roomStyles: ['Luxury', 'Contemporary'],
  elements: [
    p('Marble feature surfaces', 'Elegant stone-inspired walls and countertops.', 'layers'),
    p('Refined metallic details', 'Subtle gold-toned hardware and decorative accents.', 'star'),
    p('Sophisticated furniture', 'Custom cabinetry, TV units, wardrobes and refined furniture designs.', 'archive'),
    p('Statement lighting', 'Decorative lights and layered illumination.', 'sun'),
    p('Coordinated finishes', 'Furniture, walls and flooring that complement one another.', 'award'),
  ],
  scope: turnkey('Contemporary Luxe'),
  notIncluded,
  costWhy:
    'Contemporary Luxe often uses more detailed finishes, statement surfaces, customised cabinetry and layered lighting. You can choose premium natural materials, or more budget-friendly alternatives that create a similar visual appearance.',
  costDrivers: [
    { decision: 'Natural marble or a marble-look surface', implication: 'The material and its installation cost differ. Marble-look porcelain and quartz are usually the lower-cost route.' },
    { decision: 'Premium cabinetry or standard finishes', implication: 'The quality of hardware and finish affects cost.' },
    { decision: 'Brass or other metal details', implication: 'Hardware and fixture selection affects cost.' },
    { decision: 'Decorative ceiling and lighting', implication: 'Adds design and execution work.' },
    { decision: 'Custom furniture', implication: 'Dimensions and detailing affect cost.' },
  ],
  intensities: intensityFor(
    'Luxe',
    'Keep things simple, but add sophisticated furniture, a premium-looking feature wall and elegant lighting.',
    'Combine elegant surfaces, coordinated furniture, metallic details and layered lighting.',
    'Apply premium design details, customised furniture, statement surfaces and coordinated finishes throughout your selected rooms.',
    {
      labels: ['A touch of luxury', 'A balanced luxury look', 'A complete luxury look'],
      taglines: ['Premium details, minimal decoration.', 'Marble-look surfaces and elegant accents.', 'Statement surfaces and dramatic detailing.'],
    },
  ),
  faqs: [
    faq('what', 'What is Contemporary Luxe?', 'A modern, uncluttered home finished with premium-looking materials such as stone-look surfaces, dark wood and gold-toned details, with good lighting.'),
    faq('flashy', 'Will my home look flashy or like a hotel?', 'Not unless you want it to. You choose where the premium touches go, and a touch of luxury can be as simple as one feature wall and better lighting.'),
    faq('marble', 'Do I need expensive natural marble?', 'No. Marble-look porcelain and quartz give a similar appearance and are usually easier to maintain. Natural marble is an option, not a requirement.'),
    faq('cost', 'Is Contemporary Luxe much more expensive?', 'Premium materials and detailed finishes cost more. Look-alike alternatives can create a similar appearance at a lower cost, and the itemised quotation shows the effect of each choice.'),
    faq('apartment', 'Is it suitable for a normal Indian apartment?', 'Yes. It works in apartments of any size. Pick the rooms and the features that matter most to you.'),
    ...commonFaqs('Contemporary Luxe'),
  ],
  similar: ['warm-minimal', 'japandi', 'scandinavian', 'earthy'],
  styleOption: 'contemporary',
};
