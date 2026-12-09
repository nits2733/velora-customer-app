import { CLOUD_IMG } from '@/content/images';
/**
 * Trending Aesthetics content, written for someone who has never heard the style's name. Palettes are illustrative colours, not
 * paint shades. Each style has a photograph (content/images.ts) chosen because it shows that style; a style without one shows
 * its palette instead. Replace them with real project photography when Grihvasu has it.
 * BUSINESS REVIEW NEEDED: the rates for Japandi, Contemporary Luxe and Warm Minimalism come from the existing cards;
 * Scandinavian Calm and Earthy Biophilic have no rate, so they show none and offer no estimate. The package scope below is an
 * example of how the rate could be explained, not a verified list of what Grihvasu delivers: confirm every rate, what each line
 * of the turnkey package includes, the measurement basis (carpet, built-up or work area) and the exclusions before publishing.
 */
import type { Aesthetic } from './types';
import { commonFaqs, faq, g, intensityFor, m, n, notIncluded, p, room, turnkey } from './helpers';
import { luxe } from './luxe';
import { warmMinimal } from './warmMinimal';

const japandiCommon = commonFaqs('Japandi');
export const aesthetics: Aesthetic[] = [
  {
    id: 'japandi',
    image: CLOUD_IMG.aestheticsJapandi,
    number: '01',
    title: 'Japandi Serenity',
    short: 'Japandi',
    tagline: 'Warm, natural and beautifully uncluttered homes.',
    intro: 'Think light wooden furniture, soft beige walls, simple designs, comfortable fabrics and warm lighting. Everything has a purpose, and nothing feels unnecessarily crowded.',
    lovesIf: [
      'Warm wooden furniture over glossy, decorative furniture.',
      'Neutral colours instead of lots of bright colours.',
      'Simple, functional spaces with less clutter.',
      'Soft lighting and natural-looking materials.',
    ],
    keywords: ['Warm wood', 'Soft neutral walls', 'Natural fabrics', 'Uncluttered'],
    palette: ['#F3ECDC', '#D8C7A8', '#B5835A', '#9AA38F'],
    materialsLine: 'Warm wood · Soft walls · Uncluttered',
    badge: 'Grihvasu’s Pick',
    rate: 1450,
    traits: ['warm', 'natural', 'simple', 'neutral', 'calm'],
    notice: [
      n('Warm wooden furniture', 'TV units, wardrobes and tables with natural-looking wood finishes.', 'feather'),
      n('Soft neutral walls', 'Cream, beige and warm white instead of bold wall colours.', 'square'),
      n('Simple furniture', 'Clean shapes without excessive decorative details.', 'minus'),
      n('Less visible clutter', 'Storage designed to keep everyday items organised.', 'archive'),
      n('Soft lighting', 'Warm lights that make rooms feel comfortable.', 'sun'),
      n('Natural-looking fabrics', 'Linen-like curtains, upholstered seating and textured bedding.', 'wind'),
    ],
    fit: {
      good: ['You like warm, neutral interiors.', 'You prefer simple furniture and organised spaces.'],
      consider: ['You prefer bold colours, glossy finishes and heavily decorated rooms.'],
    },
    philosophy: {
      title: 'What is Japandi?',
      body: 'Japandi is the name for a look that mixes Japanese simplicity with Scandinavian warmth. You do not need to know the history. In your home it simply means calm, warm rooms with only what you need.',
      pillars: [
        p('Simple and uncluttered', 'Fewer decorative elements, clean furniture designs and enough storage to keep everyday belongings out of sight.', 'minus'),
        p('Warm wooden finishes', 'Furniture and cabinets with natural wood-like colours instead of overly glossy or artificial-looking surfaces.', 'feather'),
        p('Soft-looking walls', 'Cream, beige and subtle textured finishes that make rooms feel warm and welcoming.', 'layers'),
        p('Comfort without excess', 'Comfortable furniture, soft fabrics and warm lighting without making the room feel crowded.', 'heart'),
      ],
    },
    materials: [
      g('primary', 'Base palette', 'colour', 'The soft, light colours that fill most walls and large surfaces.', 'Walls, ceilings and large furniture.', 'Any warm white from a regular paint range works. No special product is needed.', [
        m('ivory', 'Warm ivory', '#F3ECDC', 'A warm, creamy white. Softer than bright white.'),
        m('cream', 'Cream', '#EEE3CB', 'A pale yellow-white that feels warm in daylight and lamp light.'),
        m('beige', 'Soft beige', '#D8C7A8', 'A light, sandy neutral. Hides everyday marks better than white.'),
      ]),
      g('accent', 'Accent colours', 'colour', 'Muted colours used in small amounts to add depth.', 'Cushions, curtains, one feature wall and decor.', 'Start with cushions and plants. They are the cheapest things to change later.', [
        m('sage', 'Muted sage', '#9AA38F', 'A soft grey-green. Calm, and goes well with wood.'),
        m('taupe', 'Earthy taupe', '#8B7D6B', 'A grey-brown. Adds depth without feeling heavy.'),
      ]),
      g('wood', 'Wood finishes', 'material', 'The warm wooden look of wardrobes, TV units, tables and cabinets.', 'Wardrobes, TV units, beds, shelves and tables.', 'The same look can be made with laminates or veneers, and often costs less than solid timber. Your professional advises what suits each piece of furniture and your budget.', [
        m('cedar', 'Warm cedar look', '#B5835A', 'A warm, reddish wood tone with a visible grain.'),
        m('oak', 'Light oak look', '#C9A878', 'A light, calm wood with a gentle grain. The easiest to live with.'),
        m('walnut', 'Dark walnut look', '#6F4E37', 'A dark, rich brown. Best used in small amounts for contrast.'),
      ]),
      g('walls', 'Wall finishes', 'material', 'Smooth, soft walls instead of shiny ones.', 'Living room and bedroom walls. One feature wall is enough.', 'Regular matt paint gives a calm look at lower cost. Limewash-style or textured finishes are optional and do not need to cover the whole home.', [
        m('limewash', 'Limewash-style finish', '#EAE0CD', 'A decorative wall finish with a soft, cloudy, naturally varied look, like hand-brushed plaster. It is optional.'),
        m('matt', 'Matt paint', '#F4EFE6', 'A flat paint with no shine. Even and calm, and the simplest, lowest-cost option.'),
      ]),
      g('fabrics', 'Fabrics', 'material', 'Soft, natural-looking fabrics with a gentle texture.', 'Curtains, sofas, cushions and bedding.', 'Cotton and cotton blends are easy to care for. Keep bouclé to one chair or a few cushions.', [
        m('linen', 'Linen', '#E7DCC8', 'A natural fabric with a relaxed, slightly crinkled look. Lovely for curtains.'),
        m('cotton', 'Cotton', '#F5F0E6', 'A soft, easy-care everyday fabric.'),
        m('boucle', 'Bouclé', '#EAE2D3', 'A soft, looped, textured fabric often used on chairs and sofas. Cosy, but harder to clean.'),
      ]),
      g('flooring', 'Flooring', 'material', 'Floors in natural tones that keep a room light and quiet.', 'Living areas and bedrooms.', 'Wood-look vitrified tiles or laminate flooring give a similar effect at a lower cost than real wood.', [
        m('woodfloor', 'Natural wood tones', '#C8A97E', 'Floors in the warm tones of natural wood. Real wood, engineered wood or wood-look tiles can all do this.'),
        m('stone', 'Stone-look finish', '#CFC7B8', 'Tiles or surfaces that look like natural stone, in pale, quiet tones. Stone-look tiles cost less than real stone.'),
      ]),
      g('metal', 'Metal details', 'material', 'Small dark or soft-gold details such as handles and light fittings.', 'Handles, taps, lamps and frames.', 'These details are small, so they change the cost very little. Coated finishes can look much like metal.', [
        m('black', 'Matte black', '#2A2A2A', 'A flat black with no shine. Gives crisp contrast against warm wood.'),
        m('brass', 'Brushed brass', '#B79A63', 'A soft, warm gold with a brushed look rather than a shiny one.'),
      ]),
    ],
    rooms: {
      'Living Room': room(['Beige or cream seating.', 'A simple wooden TV unit.', 'Warm neutral walls.', 'Concealed storage.', 'Soft, indirect lighting.'], 'A calm, uncluttered family space.'),
      Bedroom: room(['A simple upholstered bed.', 'A natural wood wardrobe.', 'Neutral wall colours.', 'Soft bedside lighting.', 'Concealed storage.'], 'A relaxed, peaceful bedroom.'),
      Kitchen: room(['Handleless cabinets.', 'Warm wood and light surfaces.', 'Understated worktops.', 'Organised storage for everyday items.'], 'A tidy kitchen that stays easy to keep clean.'),
      'Dining Room': room(['A natural wood dining table.', 'Simple chairs.', 'A soft pendant light above the table.', 'A low, quiet sideboard.'], 'Relaxed family meals without a crowded room.'),
      'Office/Study': room(['A simple desk in a warm wood finish.', 'Closed storage that hides paperwork.', 'Soft task lighting.', 'Calm, neutral walls.'], 'A focused workspace that does not feel busy.'),
      Bathroom: room(['Pale, stone-look tiles.', 'A wooden-look vanity.', 'Simple fittings.', 'Warm, soft lighting.'], 'A quiet, spa-like bathroom.'),
    },
    roomStyles: ['Japandi'],
    elements: [
      p('Natural wood furniture', 'Simple shapes and warm wood finishes.', 'feather'),
      p('Soft textured walls', 'Calm, slightly textured finishes instead of shiny paint.', 'layers'),
      p('Layered lighting', 'Soft ambient light with brighter light only where you work.', 'sun'),
      p('Concealed storage', 'Cabinets and storage that keep belongings out of sight.', 'archive'),
      p('Natural fabrics', 'Linen and cotton in muted tones.', 'wind'),
      p('A little greenery', 'A few well-chosen plants.', 'feather'),
    ],
    scope: turnkey('Japandi'),
    notIncluded,
    intensities: intensityFor(
      'Japandi',
      'Keep your existing style, and add warm wood, neutral colours and simple details.',
      'Combine natural wood, neutral colours, simple furniture and comfortable lighting.',
      'Apply the same look across your selected rooms, furniture, materials and finishes.',
    ),
    faqs: [
      faq('what', 'What exactly is Japandi interior design?', 'It blends Japanese simplicity with Scandinavian warmth: natural materials, soft textures, a calm colour palette and very little clutter.'),
      faq('small', 'Is Japandi suitable for small Indian apartments?', 'Yes. Its low furniture, concealed storage and light colours suit small homes well.'),
      japandiCommon[0],
      japandiCommon[1],
      faq('wood', 'Are natural wood finishes expensive?', 'Solid timber costs more than engineered or laminate options. Veneers and wood-look finishes give a similar feel at a lower cost.'),
      faq('alt', 'Can I choose alternatives to expensive materials?', 'Yes. Wood-look laminates, matt paint instead of limewash, and engineered stone-look tiles are common alternatives.'),
      japandiCommon[3],
      japandiCommon[2],
      japandiCommon[4],
    ],
    similar: ['warm-minimal', 'scandinavian', 'contemporary', 'earthy'],
    styleOption: 'japandi',
  },
  luxe,
  warmMinimal,
  {
    id: 'scandinavian',
    image: CLOUD_IMG.aestheticsScandinavian,
    number: '04',
    title: 'Scandinavian Calm',
    short: 'Scandinavian',
    tagline: 'Bright, simple rooms made for everyday life.',
    intro: 'Think white walls, pale wood, soft cotton and wool, and furniture that is easy to use and easy to keep tidy. Rooms feel open and full of daylight.',
    lovesIf: ['Bright, airy rooms with lots of white.', 'Pale wood furniture.', 'Practical, easy-care furniture.', 'Soft, cosy fabrics.'],
    keywords: ['Pale wood', 'White walls', 'Soft fabrics', 'Practical'],
    palette: ['#F5F2EA', '#D2DCD6', '#C9AE8B', '#8D9A94'],
    materialsLine: 'Pale wood · White walls · Soft fabrics',
    badge: 'Featured',
    traits: ['bright', 'simple', 'light', 'functional', 'calm'],
    notice: [
      n('White and pale walls', 'Light colours that make the most of daylight.', 'sun'),
      n('Pale wood furniture', 'Birch- and ash-look wood with a light grain.', 'feather'),
      n('Practical storage', 'Open shelves and cabinets that are easy to keep tidy.', 'archive'),
      n('Soft cotton and wool', 'Throws and cushions that make a room cosy.', 'heart'),
      n('Simple shapes', 'Furniture with clean lines and no extra detail.', 'minus'),
      n('Open layouts', 'Furniture placed to keep rooms light and easy to move through.', 'grid'),
    ],
    fit: {
      good: ['You want a bright, airy home.', 'You like practical furniture and easy upkeep.'],
      consider: ['You love deep colours and dramatic rooms.', 'You live in a very dark home with little daylight, where plain white can feel cold.'],
    },
    philosophy: {
      title: 'What is Scandinavian Calm?',
      body: 'It is a bright, simple and practical style. Light colours and pale wood make rooms feel open, and furniture is chosen to be used every day.',
      pillars: [
        p('Light and bright', 'White and pale colours that make the most of daylight.', 'sun'),
        p('Pale wood', 'Birch- and ash-look wood with a light grain.', 'feather'),
        p('Practical furniture', 'Simple pieces with clear, easy storage.', 'archive'),
        p('Soft textiles', 'Cotton and wool for comfort.', 'heart'),
      ],
    },
    materials: [
      g('primary', 'Base palette', 'colour', 'Whites and light greys that keep rooms bright.', 'Walls, ceilings and large furniture.', 'Any soft white from a regular paint range works.', [
        m('white', 'Soft white', '#F5F2EA', 'A white with a tiny hint of warmth. Less harsh than pure white.'),
        m('grey', 'Pale grey', '#DCDCD8', 'A very light grey that adds quiet contrast.'),
      ]),
      g('accent', 'Accent colours', 'colour', 'Pale, cool colours used in small amounts.', 'Cushions, curtains, art and one feature wall.', 'Add them through cushions and decor first. They are the easiest things to change.', [
        m('sage', 'Pale sage', '#D2DCD6', 'A very light grey-green. Fresh and calm.'),
        m('blue', 'Dusty blue', '#B7C9D3', 'A soft, greyed blue.'),
      ]),
      g('wood', 'Wood finishes', 'material', 'Pale wooden finishes with a light grain.', 'Furniture, shelves, TV units and wardrobes.', 'Pale wood-look laminates cost less than real wood and are easy to care for.', [
        m('birch', 'Birch look', '#D9C39D', 'A very light, creamy wood with a fine grain.'),
        m('ash', 'Ash look', '#CDB78F', 'A pale wood with a stronger, more visible grain.'),
      ]),
      g('walls', 'Wall finishes', 'material', 'Plain, bright walls with no shine.', 'Every wall in the home.', 'Regular matt white paint is all you need. It is also the lowest-cost option.', [
        m('matt', 'Matt white paint', '#F7F5EF', 'A flat white paint with no shine. Clean and bright.'),
      ]),
      g('fabrics', 'Fabrics', 'material', 'Soft, easy-care cotton and wool.', 'Cushions, throws, curtains and rugs.', 'Cotton blends are the easiest to wash. Use wool for throws and rugs.', [
        m('cotton', 'Cotton', '#F5F0E6', 'A soft, easy-care everyday fabric.'),
        m('wool', 'Wool', '#DDD6C8', 'A warm, soft fibre, often used for throws and rugs.'),
      ]),
      g('metal', 'Metal details', 'material', 'Simple metal details that stay in the background.', 'Handles, lamps and frames.', 'These details are small, so they change the cost very little.', [
        m('steel', 'Brushed steel', '#A9A9A6', 'A cool grey metal with a fine brushed finish.'),
        m('black', 'Matte black', '#2A2A2A', 'A flat black with no shine. Sharp and graphic.'),
      ]),
    ],
    rooms: {
      'Living Room': room(['White or very pale walls.', 'A pale wood TV unit.', 'A simple, light-coloured sofa.', 'Open shelves.', 'Soft cotton and wool cushions.'], 'A bright family room that is easy to keep tidy.'),
      Bedroom: room(['White walls.', 'A pale wood bed and wardrobe.', 'Soft cotton bedding.', 'Simple bedside lamps.'], 'A light, restful bedroom.'),
      Kitchen: room(['White or pale cabinets.', 'Light wood accents.', 'Open shelves for everyday items.', 'Bright, even lighting.'], 'A bright, practical kitchen.'),
      Bathroom: room(['White tiles and walls.', 'A light wood or white vanity.', 'Simple, clean fittings.', 'Bright, even lighting.'], 'A fresh, bright bathroom that is easy to keep clean.', CLOUD_IMG.popularScBathroomWhiteTile),
      'Balcony/Outdoor': room(['A small wooden deck or tiles.', 'A light wood table and chairs.', 'A few potted plants.', 'Soft string lights.'], 'A simple, natural outdoor corner.', CLOUD_IMG.popularScBalconyWoodDeck),
    },
    roomStyles: ['Scandinavian'],
    elements: [
      p('Pale wood furniture', 'Simple shapes in a light wood finish.', 'feather'),
      p('Open storage', 'Shelves and cabinets that stay tidy.', 'archive'),
      p('Daylight', 'Layouts that let light in.', 'sun'),
      p('Soft textiles', 'Cotton, wool and a few plants.', 'heart'),
    ],
    scope: turnkey('Scandinavian'),
    notIncluded,
    intensities: intensityFor(
      'Scandinavian',
      'Keep your existing style, and add lighter colours and a few pale wood pieces.',
      'Use light colours and practical furniture in your main rooms.',
      'Apply a bright, simple look in every selected room.',
    ),
    faqs: [
      faq('what', 'What is Scandinavian design?', 'A bright, simple and practical style with light colours, pale wood and comfortable textiles.'),
      faq('small', 'Is it suitable for small apartments?', 'Yes. Light colours and open storage suit small homes well.'),
      ...commonFaqs('Scandinavian Calm'),
    ],
    similar: ['japandi', 'warm-minimal', 'contemporary', 'earthy'],
    styleOption: 'scandinavian',
  },
  {
    id: 'earthy',
    image: CLOUD_IMG.aestheticsEarthy,
    number: '05',
    title: 'Earthy Biophilic',
    short: 'Earthy',
    tagline: 'Bring the outside in.',
    intro: 'Think terracotta and clay colours, teak and cane furniture, rough plaster walls and plenty of plants. Rooms feel grounded, handmade and alive.',
    lovesIf: ['Earthy colours such as terracotta and moss green.', 'Handmade, natural textures such as cane and jute.', 'Plants as part of the decor.', 'Rounded, organic shapes.'],
    keywords: ['Terracotta tones', 'Teak and cane', 'Plants', 'Rounded shapes'],
    palette: ['#C26E4D', '#EAD9BD', '#6E8A5C', '#8C6B48'],
    materialsLine: 'Terracotta tones · Teak · Plants',
    badge: 'Featured',
    traits: ['earthy', 'natural', 'warm', 'organic', 'textured'],
    notice: [
      n('Earthy colours', 'Terracotta, clay and moss green on walls and decor.', 'sun'),
      n('Teak and cane furniture', 'Natural wood and woven cane in chairs, screens and units.', 'feather'),
      n('Textured walls', 'Plaster and clay finishes with a hand-finished look.', 'layers'),
      n('Plants everywhere', 'Planters, hanging plants and a green corner or two.', 'feather'),
      n('Rounded shapes', 'Curved furniture and soft edges instead of sharp corners.', 'heart'),
      n('Warm, woven lighting', 'Pendants made of cane or jute that give a soft glow.', 'sun'),
    ],
    fit: {
      good: ['You love natural materials and plants.', 'You like warm, earthy colours.'],
      consider: ['You prefer sleek, glossy finishes.', 'You do not want to look after plants.'],
    },
    philosophy: {
      title: 'What is Earthy Biophilic?',
      body: 'Biophilic design brings natural colours, materials and plants into the home. In your home it means warm earthy colours, handmade textures and living greenery.',
      pillars: [
        p('Earthy colours', 'Terracotta, clay and moss green.', 'sun'),
        p('Natural textures', 'Teak, cane, jute and plaster.', 'layers'),
        p('Living greenery', 'Plants as a real part of the design.', 'feather'),
        p('Rounded shapes', 'Curved furniture and soft edges.', 'heart'),
      ],
    },
    materials: [
      g('primary', 'Base palette', 'colour', 'Warm creams and sands that go with every earthy colour.', 'Walls, ceilings and large furniture.', 'Any warm cream or sand paint from a regular range works.', [
        m('cream', 'Cream', '#EAD9BD', 'A soft yellow-white with warmth.'),
        m('sand', 'Sand', '#D3BE98', 'A light beige-gold, like dry sand.'),
      ]),
      g('accent', 'Accent colours', 'colour', 'Bold, earthy colours used on walls and decor.', 'A feature wall, cushions, pots and curtains.', 'Use them on one wall or in decor first. They are easy to change later.', [
        m('terracotta', 'Terracotta', '#C26E4D', 'An orange-brown, like clay flower pots.'),
        m('moss', 'Moss green', '#6E8A5C', 'A deep, natural green.'),
      ]),
      g('wood', 'Wood and natural materials', 'material', 'Natural wood and plant fibres with visible character.', 'Furniture, screens, chairs and baskets.', 'Wood-look laminates cost less than real teak. Bamboo is a lower-cost natural option.', [
        m('teak', 'Teak', '#8C6B48', 'A durable, golden-brown hardwood with a visible grain.'),
        m('bamboo', 'Bamboo', '#C8B27E', 'A light, fast-growing material, strong and lower in cost than most hardwoods.'),
      ]),
      g('walls', 'Wall finishes', 'material', 'Walls with a hand-finished, slightly rough look.', 'Feature walls and living areas.', 'Regular matt paint in an earthy colour is the lower-cost choice. Textured plaster works best on a single wall.', [
        m('plaster', 'Textured plaster', '#D9C5A6', 'A wall finish with a soft, slightly rough surface, like handmade plaster.'),
        m('clay', 'Clay paint', '#C58B6B', 'A paint with a matt, earthy look and a soft colour variation.'),
      ]),
      g('fabrics', 'Natural fibres', 'material', 'Woven, natural fibres with visible texture.', 'Rugs, chair seats, baskets and cushions.', 'Cotton is the easiest to care for. Use cane and jute as accents, not everywhere.', [
        m('jute', 'Jute', '#CDB88F', 'A rough, golden plant fibre often used in rugs and baskets.'),
        m('cane', 'Cane', '#CFB27A', 'A woven plant material used on chairs, screens and cabinet doors.'),
        m('cotton', 'Cotton', '#F1E7D3', 'A soft, easy-care everyday fabric.'),
      ]),
      g('metal', 'Metal details', 'material', 'Warm, aged metal touches.', 'Handles, taps, lamps and planters.', 'These details are small, so they change the cost very little.', [
        m('brass', 'Aged brass', '#9F8348', 'A darker, softer brass with an old, lived-in look.'),
        m('copper', 'Copper', '#B87333', 'A reddish-orange metal that goes well with terracotta.'),
      ]),
    ],
    rooms: {
      'Living Room': room(['A teak or cane TV unit.', 'A textured plaster feature wall.', 'Plants in the corners.', 'Rounded, low seating.', 'A woven pendant light.'], 'A grounded, welcoming living space.'),
      Bedroom: room(['A teak bed frame.', 'Clay-coloured walls.', 'Cotton and jute textures.', 'A couple of plants.'], 'A warm, natural bedroom.', CLOUD_IMG.popularEaBedroomRattanLinen),
      Kitchen: room(['Warm wood open shelves.', 'Sage or clay-coloured cabinets.', 'A woven pendant light.', 'A rustic timber table.'], 'A warm, natural kitchen with a handmade feel.', CLOUD_IMG.popularEaKitchenRusticShelf),
      'Office/Study': room(['A solid wood desk.', 'Plants within reach.', 'Soft daylight.', 'Natural fibres and warm woods.'], 'A calm workspace that feels close to nature.', CLOUD_IMG.popularEaOfficeWoodDeskPlants),
      'Balcony/Outdoor': room(['Planters and hanging plants.', 'A cane seat.', 'Terracotta pots.', 'Soft, warm outdoor lighting.'], 'A small green retreat.'),
    },
    roomStyles: ['Earthy & Biophilic', 'Earthy & Organic', 'Biophilic'],
    elements: [
      p('Natural materials', 'Teak, cane, jute and clay.', 'feather'),
      p('Plants', 'Planters and green corners.', 'feather'),
      p('Textured walls', 'Plaster and clay finishes.', 'layers'),
      p('Warm lighting', 'Woven pendants and soft light.', 'sun'),
    ],
    scope: turnkey('Earthy Biophilic'),
    notIncluded,
    intensities: intensityFor(
      'Earthy',
      'Keep your existing style, and add a few plants and natural textures.',
      'Use earthy colours and natural materials in your main rooms.',
      'Apply an earthy, plant-filled look in every selected room.',
    ),
    faqs: [
      faq('what', 'What is biophilic design?', 'Design that brings natural colours, materials and plants into the home.'),
      faq('care', 'Do plants need a lot of care?', 'Some do. Choose plants that suit your light and time, and the professional can plan planters and drainage.'),
      ...commonFaqs('Earthy Biophilic'),
    ],
    similar: ['warm-minimal', 'japandi', 'scandinavian', 'contemporary'],
    styleOption: 'earthy',
  },
];
