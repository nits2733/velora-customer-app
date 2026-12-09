import { IMG } from '@/content/home';
import { CLOUD_IMG } from '@/content/images';
import type { Solution } from './types';

const faq = (id: string, question: string, answer: string) => ({ id, question, answer });

/**
 * Small Home, Smarter Living, written around the customer's own home: the situations they will recognise, what each idea does
 * for them, what each room gets out of it, and the one question that matters most: the biggest problem they want to solve.
 * No prices, statistics or design counts; examples are real designs from the room galleries.
 */
export const smallHome: Solution = {
  id: 'small-home',
  title: 'Small Home, Smarter Living',
  category: 'Space Solutions',
  tagline: 'Make every corner work harder.',
  headline: 'A little more room for everything that matters.',
  description:
    'Make your home feel more spacious without needing more square footage. Discover clever furniture, hidden storage and practical layouts that help you make better use of every corner.',
  heroTitle: 'Small Home. Smarter Living. More Room to Breathe.',
  heroDescription:
    'Make every square foot count with clever storage, multifunctional furniture and thoughtfully planned layouts designed around the way you live.',
  heroImage: CLOUD_IMG.popularFullhomeLivingDiningZoned,
  closing: {
    title: 'Make more room for the life you love.',
    body: "Your home doesn't need more space. It needs a smarter plan. Tell Grihvasu what you want to improve.",
  },
  icon: 'maximize-2',
  tint: '#DCE9DA',
  // The photo that already sat in this slot on Home. It is a kitchen and dining area; the other solutions show no photo.
  image: IMG.kitchenDining,
  benefits: [
    'Make better use of unused corners and walls.',
    'Keep everyday belongings organised and out of sight.',
    'Create space for working, dining and relaxing in the same room.',
    'Choose furniture that serves more than one purpose.',
  ],
  problem: {
    title: 'Is your home running out of space?',
    body: 'A small home does not necessarily need more furniture or bigger rooms. Sometimes it needs a better arrangement. When furniture takes up too much floor space, storage is poorly planned and one room has to serve several purposes, everyday living becomes difficult.',
    situations: [
      { title: 'Cramped layouts', image: CLOUD_IMG.popularScBedroomKidsLoft, body: 'Furniture leaves little room to move.', icon: 'minimize-2' },
      { title: 'Everyday clutter', image: CLOUD_IMG.popularCarpentryWardrobeStorage, body: 'Not enough organised storage.', icon: 'archive' },
      { title: 'Multiple purposes', image: CLOUD_IMG.popularFullhomeStudyWoodPanelNook, body: 'One room needs to do everything.', icon: 'layers' },
      { title: 'Unused spaces', image: CLOUD_IMG.popularFullhomeTerracottaCorner, body: 'Valuable corners go to waste.', icon: 'crop' },
    ],
  },
  ideasTitle: 'Smart ideas that make more room',
  ideasIntro: 'Practical ways to improve your home without making it feel crowded.',
  ideas: [
    {
      id: 'space-saving',
      image: CLOUD_IMG.popularScLivingCompactWallUnit,
      short: 'Furniture that leaves more usable floor space.',
      title: 'Space-saving furniture',
      body: 'Choose furniture designed around the available space. Slim cabinets, wall-mounted units and appropriately sized furniture can leave more room to move.',
      icon: 'minimize-2',
      work: ['carpentry'],
    },
    {
      id: 'multifunction',
      image: CLOUD_IMG.popularAiCarpHydraulicBed,
      short: 'One piece, multiple everyday uses.',
      title: 'Foldable and multifunctional furniture',
      body: 'Make one piece of furniture serve several purposes. Think fold-down desks, extendable dining tables, sofa beds and beds with built-in storage.',
      icon: 'copy',
      work: ['carpentry'],
    },
    {
      id: 'built-in',
      image: CLOUD_IMG.popularWmBedroomWardrobeWall,
      short: 'Make use of walls, alcoves and corners.',
      title: 'Built-in storage',
      body: 'Use wall space, alcoves and unused corners for fitted wardrobes, overhead cabinets and concealed storage.',
      icon: 'archive',
      work: ['carpentry'],
    },
    {
      id: 'compact-kitchen',
      image: CLOUD_IMG.popularKitchenCompactL,
      short: 'Better organisation without wasting space.',
      title: 'Compact kitchen solutions',
      body: 'Make a smaller kitchen more functional with tall cabinets, organised drawers, corner storage and thoughtfully planned countertops.',
      icon: 'grid',
      work: ['kitchen'],
    },
    {
      id: 'workspace',
      image: CLOUD_IMG.popularScOfficeStudentBright,
      short: 'Create a workspace without another room.',
      title: 'Integrated workspaces',
      body: 'Create a dedicated work or study area within a bedroom or living room using a compact desk, shelves and organised storage.',
      icon: 'briefcase',
      work: ['carpentry', 'electrical'],
    },
    {
      id: 'layout',
      image: CLOUD_IMG.popularScDiningBenchNook,
      short: 'Improve movement and define functional zones.',
      title: 'Smarter room layouts',
      body: 'Rearrange furniture and storage to improve movement, make better use of the space and give every area a clear purpose.',
      icon: 'layout',
      work: ['carpentry', 'civil'],
    },
  ],
  rooms: [
    {
      room: 'Living Room',
      how: 'Create a comfortable living space without letting furniture and storage take over the room.',
      explore: ['TV units with integrated storage.', 'Compact and appropriately sized seating.', 'Foldable coffee and side tables.', 'Full-height storage along unused walls.'],
    },
    {
      room: 'Bedroom',
      how: 'Create a more organised bedroom with storage and furniture that make better use of the space.',
      explore: ['Beds with under-bed or hydraulic storage.', 'Floor-to-ceiling wardrobes.', 'Fold-away study desks.', 'Storage-integrated headboards.'],
    },
    {
      room: 'Kitchen',
      how: 'Make a compact kitchen easier to use with thoughtfully planned cabinets, storage and appliance placement.',
      explore: ['Tall storage cabinets.', 'Pull-out drawers and organisers.', 'Corner storage solutions.', 'Integrated appliance spaces.'],
    },
    {
      room: 'Dining Room',
      how: 'Create a comfortable dining area even when you do not have a dedicated dining room.',
      explore: ['Wall-mounted fold-down tables.', 'Built-in dining benches.', 'Extendable dining tables.', 'Corner dining arrangements.'],
    },
    {
      room: 'Office/Study',
      how: 'Create a functional workspace without needing an additional room.',
      explore: ['Wall-mounted study desks.', 'Built-in bookshelves.', 'Compact fold-down workstations.', 'Integrated cable and stationery storage.'],
    },
  ],
  problems: [
    { id: 'storage', label: 'Not enough storage', ideas: ['built-in'] },
    { id: 'furniture', label: 'Furniture takes up too much space', ideas: ['space-saving', 'multifunction'] },
    { id: 'cramped', label: 'Rooms feel cramped', ideas: ['layout', 'space-saving'] },
    { id: 'workspace', label: 'Need a workspace within an existing room', ideas: ['workspace'] },
    { id: 'dining', label: 'Need a dining area without a separate room', ideas: ['multifunction', 'layout'] },
    { id: 'corners', label: 'Unused corners and spaces', ideas: ['built-in'] },
    { id: 'multi', label: 'Multiple activities need to happen in the same room', ideas: ['multifunction', 'layout'] },
    { id: 'other', label: 'Other', ideas: [] },
  ],
  match: { sizes: ['compact'], needs: ['compact'] },
  services: [
    { key: 'carpentry', blurb: 'Custom wardrobes, fitted storage, fold-away furniture, wall-mounted desks and space-saving cabinetry designed around your room.' },
    { key: 'modular kitchen', blurb: 'Compact kitchen layouts, tall cabinets, organised drawers and storage planned around how you cook.' },
    { key: 'full-home', blurb: 'Rethink the arrangement of several rooms, improve storage and coordinate the work as one project.' },
  ],
  faqs: [
    faq(
      'bigger',
      'Can a small flat really feel bigger?',
      'You cannot increase the actual floor area through furniture and design alone, but better layouts, vertical storage and multifunctional furniture can make a home feel more open and easier to use.',
    ),
    faq('know', 'Do I need to know exactly what furniture I want?', 'No. Simply explain what is not working in your home. Grihvasu reviews your requirements and helps identify suitable solutions.'),
    faq('one-room', 'Can you improve only one room?', 'Yes. You can select a single room or several areas of your home, depending on your requirements.'),
    faq('existing', 'Can I use my existing furniture?', 'Yes. Share details and photographs of furniture you would like to keep. The proposed design can be planned around it, subject to suitability.'),
    faq('commit', 'Is submitting a request a commitment?', 'No. Grihvasu reviews your requirements and shares an itemised quotation. You can accept or decline it.'),
    faq('professional', 'Do I choose the professional?', 'No. Grihvasu reviews your request and assigns a suitable professional based on the work required.'),
    faq('cost', 'When will I know the cost?', 'After reviewing your requirements and completing any necessary site assessment, Grihvasu shares an itemised quotation covering the selected scope.'),
  ],
};
