import type { Feather } from '@expo/vector-icons';
import type { FAQItem } from '@/types/content';

type IconName = keyof typeof Feather.glyphMap;

export interface Material {
  id: string;
  label: string;
  /** Colour of the swatch, as hex. Illustrative: real finishes vary by brand and light. */
  hex: string;
  /** What it is and what it looks like, in everyday words. Every material has one: no jargon without an explanation. */
  about: string;
}

export interface MaterialGroup {
  id: string;
  label: string;
  /** Colours are picks for a palette; materials are finishes and fabrics. The moodboard counts them separately. */
  kind: 'colour' | 'material';
  /** What you will see in the home, in plain words. */
  summary: string;
  /** Where it is used. */
  usedIn: string;
  /** Other ways to get the look, including lower-cost ones. Written without prices unless Grihvasu has verified data. */
  alternatives: string;
  items: Material[];
}

export interface Pillar {
  title: string;
  body: string;
  icon: IconName;
}

/** One thing you will notice in a home in this style, and what it means for the rooms. */
export interface Notice {
  what: string;
  means: string;
  icon: IconName;
}

/** What one room looks like in this aesthetic. */
export interface RoomLook {
  looks: string[];
  /** Who this room suits, in a sentence. */
  suits: string;
  /** A photo of this room in the style, shown when the room gallery has no design in it. */
  image?: string;
}

export interface Intensity {
  id: string;
  label: string;
  body: string;
  /** A few words for the side-by-side comparison of the three levels. */
  tagline?: string;
}

/** One line of the turnkey package: what the rate covers for a kind of work. */
export interface ScopeLine {
  component: string;
  scope: string;
}

/**
 * One interior-design aesthetic, written for someone who has never heard its name: what their home would look like, whether
 * it suits them, what the materials are, what the package covers, and how to start a project in it. A new aesthetic is a new
 * entry in `data.ts`; the page does not change. Nothing here is a rating, a match score or a popularity claim.
 */
export interface Aesthetic {
  id: string;
  /** Position in the collection, shown as "STYLE COLLECTION · 01". */
  number: string;
  title: string;
  /** The style's name on its own, for headings such as "Japandi Living Room". */
  short: string;
  tagline: string;
  /** What the home looks like, in plain words. */
  intro: string;
  /** "You might love this style if you prefer…". */
  lovesIf: string[];
  /** Four short plain-language keywords under the title. */
  keywords: string[];
  /** A photograph that shows the style. Optional: without one the hero and cards show the palette. */
  image?: string;
  /** Colours of the hero and the cards: the palette at a glance. Hex values. */
  palette: string[];
  /** Short plain line on the Home card. */
  materialsLine: string;
  /** Label on the Home card. A curation label, never "match" or "trending" unless real data backs it. */
  badge: string;
  /** Indicative rate in rupees per square foot. Omit when Grihvasu has not set one. */
  rate?: number;
  /** Words that describe the look, used by Find my interior style to suggest aesthetics. */
  traits: string[];
  notice: Notice[];
  fit: { good: string[]; consider: string[] };
  philosophy: { title: string; body: string; pillars: Pillar[] };
  materials: MaterialGroup[];
  /** What this aesthetic looks like in each room, keyed by room name. Rooms without an entry show a plain line. */
  rooms?: Record<string, RoomLook>;
  /** Style labels used by the room pages, so each room can count and filter this aesthetic's designs. */
  roomStyles: string[];
  elements: Pillar[];
  /** What the turnkey rate covers, line by line. */
  scope: ScopeLine[];
  /** What the rate does not automatically include. */
  notIncluded: string[];
  /** Why this style costs more than a simpler one, in a paragraph. Only for styles where premium choices drive the cost. */
  costWhy?: string;
  /** Design decisions and what each does to the cost, in words. No figures. */
  costDrivers?: { decision: string; implication: string }[];
  intensities: Intensity[];
  faqs: FAQItem[];
  /** Ids of aesthetics shown at the bottom. */
  similar: string[];
  /** Id of the matching option in the full-home request's design direction question. */
  styleOption: string;
}
