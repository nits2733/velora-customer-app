import type { Feather } from '@expo/vector-icons';
import type { RoomName } from '@/content/explore';
import type { FAQItem } from '@/types/content';

export type IconName = keyof typeof Feather.glyphMap;

export interface Option {
  id: string;
  label: string;
  hint?: string;
  icon?: IconName;
  /** Shown as a photo card when present. Only set where a relevant photo exists. */
  image?: string;
  /** Colours to show as dots on the card (paint palettes), as hex values. */
  swatches?: string[];
  /** A floor-plan sketch to show on the card (kitchen layouts): a key of the layout diagram set. */
  diagram?: string;
}

/** What a customer has answered so far, keyed by question id. */
export type Answers = Record<string, string | string[] | undefined>;

interface QuestionBase {
  id: string;
  label: string;
  hint?: string;
  /** Section heading the question is grouped under in the configurator. */
  group?: string;
  /** The question only appears when this returns true, so customers see relevant questions only. */
  showIf?: (answers: Answers) => boolean;
  required?: boolean;
}

export type Question =
  | (QuestionBase & { kind: 'single'; options: Option[] })
  | (QuestionBase & { kind: 'multi'; options: Option[] })
  | (QuestionBase & { kind: 'number'; unit: string; placeholder?: string })
  | (QuestionBase & { kind: 'text'; placeholder?: string; maxLength?: number })
  /** Information only, shown in a highlighted box. It collects no answer. */
  | (QuestionBase & { kind: 'note'; text: string });

export interface Included {
  title: string;
  body: string;
  image?: string;
}

export interface TimelineStep {
  title: string;
  body: string;
}

/** A design idea written for one service (for example a sliding wardrobe). The photo is optional: no photo, no card image. */
export interface ServiceDesign {
  id: string;
  title: string;
  /** Group shown as a filter, for example `wardrobes`. */
  category: string;
  /** The item option it belongs to, so choosing that item brings these designs first. */
  itemId?: string;
  description: string;
  tags: string[];
  image?: string;
  /** Colours of a paint combination, shown as bands when there is no photo. Hex values. */
  swatches?: string[];
}

/** Which designs are relevant to a service. Empty rooms and no designs means the section is hidden. */
export interface InspirationFilter {
  rooms: RoomName[];
  /** Designs written for this service. When present they replace the general library. */
  designs?: ServiceDesign[];
  categories?: { id: string; label: string }[];
}

/** What can be chosen for one kind of item (a wardrobe, a TV unit): its type, extras, allowed materials and whether it has dimensions. */
export interface ItemSpec {
  typeLabel: string;
  types: Option[];
  extrasLabel: string;
  extras: Option[];
  /** Ids from `ItemConfig.materials` / `finishes` that suit this item. Others are not offered. */
  materials: string[];
  finishes: string[];
  /** A repair has no dimensions to give. */
  dimensions: boolean;
  /** Names for the three size fields; defaults are Width, Height, Depth. */
  dimensionLabels?: { width: string; height: string; depth: string };
  /** Hide the quantity stepper (a room has no quantity). */
  noQuantity?: boolean;
  /** Hide "where will it go": the item already is a room. */
  noRoom?: boolean;
  /** Show the extras as visual cards instead of chips. */
  extrasAsCards?: boolean;
  /** Extras that cannot be combined with any other, for example "No lighting changes". */
  exclusiveExtras?: string[];
  /** Extra pick-one questions for this item, stored by id. */
  choices?: { id: string; label: string; options: Option[] }[];
  /** A note shown on the card, for example that suitability is confirmed on site. */
  notice?: string;
  /** Extras that only apply when a service-level answer was chosen: extra id to the answer id it needs. */
  extraRequires?: Record<string, string>;
  /** Label for the copy button, default "Use this work for all selected rooms". */
  copyLabel?: string;
  /** Nothing here is required: a room can be left with no choices. */
  optional?: boolean;
  /** Offer "use this for all selected rooms" (the extras list is the same in every room). */
  copyExtras?: boolean;
  /** A repair picks what is wrong instead of a type. */
  repair?: boolean;
}

/** A service where each chosen item is configured on its own (carpentry). */
export interface ItemConfig {
  /** Id of the multi question that picks the items. */
  itemsQuestion: string;
  /** Heading over the cards, for example "Tell us about each room". */
  heading?: string;
  /** Id of the multi question whose answers decide which `extraRequires` extras are offered. */
  filterBy?: string;
  specs: Record<string, ItemSpec>;
  materials: Option[];
  finishes: Option[];
  rooms: Option[];
}

export interface PricingFactor {
  factor: string;
  meaning: string;
}

/** A service where each chosen room has its own work list and notes (full home renovation). */
export interface RoomWorkConfig {
  /** Id of the multi question that picks the rooms. */
  roomsQuestion: string;
  /** Work that makes sense per room option id; rooms missing here use `fallback`. */
  byRoom: Record<string, Option[]>;
  fallback: Option[];
}

/**
 * Everything a service page and its request form need. A new service is a new entry in `catalog.ts`; no screen
 * changes. Nothing here is a price, a rating or a project result: those only ever come from real data.
 */
export interface ServiceConfig {
  /** Lower-cased category name, or `full-home`. */
  key: string;
  name: string;
  category: string;
  icon: IconName;
  tagline: string;
  overview: string;
  heroImages: string[];
  included: Included[];
  addOns: string[];
  customisation: string[];
  exclusions: string[];
  questions: Question[];
  inspiration: InspirationFilter;
  /** Factors that move the quotation, with what each means. Never numbers. */
  pricingFactors: PricingFactor[];
  /** One sentence on what the quotation will look like. */
  quoteSummary: string;
  roomWork?: RoomWorkConfig;
  itemConfig?: ItemConfig;
  /** Extra sentence under the pricing factors, for example what is confirmed on site. */
  pricingNote?: string;
  /** Hint under the photo upload in the request form. */
  photoHint?: string;
  /** Question whose answer puts matching designs first (their `itemId` is an option id of it). */
  priorityQuestion?: string;
  /** True when the answers describe a time-sensitive problem, so the request is flagged urgent. */
  urgentWhen?: (answers: Answers) => boolean;
  /** When set, the design section shows only while this returns true (so repair customers are not shown fixtures). */
  showDesignsWhen?: (answers: Answers) => boolean;
  /** Heading for the design section when "Ideas for this service" does not fit. */
  inspirationTitle?: string;
  /** A safety warning shown above the requirements and in the request form. */
  safetyNotice?: string;
  /** Offer a floor-plan upload in the attachments step. */
  floorPlan?: boolean;
  timeline: TimelineStep[];
  faqs: FAQItem[];
  /** Keys of related services. */
  related: string[];
  /** Full-home requests choose rooms; the area question in the property step says what to measure. */
  areaHint: string;
}
