import type { Feather } from '@expo/vector-icons';

type IconName = keyof typeof Feather.glyphMap;

export interface Labelled {
  id: string;
  label: string;
}

export interface RoomType extends Labelled {
  blurb: string;
  icon: IconName;
}

/** A part of the room (bed, wardrobe, ceiling...) that can be explored or changed on its own. */
export interface RoomElement extends Labelled {
  blurb: string;
  icon: IconName;
  /** Key of the Velora service that does this work, from the service catalogue. Omit when Velora does not supply it. */
  service?: string;
  /** Shown under the card, for example that loose furniture is not included. */
  note?: string;
  /** Full-home work ids that adding this element to the brief implies (carpentry, painting, electrical...). */
  work?: string[];
}

/** An extra, optional question in the planner, such as how many people use the room. */
export interface PlannerQuestion extends Labelled {
  multi?: boolean;
  options: Labelled[];
  /** Prefix in the brief note, for example "Users". */
  noteLabel: string;
  /** A caution shown under the question when one of these option ids is chosen. */
  warn?: { when: string[]; text: string };
  /** Choosing this option also adds another room to the project, for example a combined living and dining project. */
  addRoom?: { option: string; room: string };
}

/** What to change in the room, and the full-home work each choice maps to. */
export interface PlanImprovement extends Labelled {
  /** Ids from the full-home room work list. */
  work: string[];
}

export type RoomSize = 'compact' | 'medium' | 'large';
export type RoomBudget = 'budget' | 'mid' | 'premium';

/**
 * A design reference for a room. It describes a kind of room, not a Velora project, and can be adapted to the
 * customer's real dimensions and budget. A design with no photo shows its colour palette instead of a picture.
 */
export interface RoomDesign {
  id: string;
  title: string;
  /** Room type id, for example `master`. */
  type: string;
  style: string;
  size: RoomSize;
  budget: RoomBudget;
  /** Requirement ids this design suits, for example `storage`. */
  needs: string[];
  /** Element ids it features, for example `wardrobes`. */
  elements: string[];
  materials: string[];
  features: string[];
  /** Hex colours of its palette. */
  swatches: string[];
  image?: string;
  about: string;
  details: { label: string; value: string }[];
  special: string[];
}

/** Everything a room page needs. Another room is another config; the page does not change. */
export interface RoomConfig {
  /** Lower-cased category name, for example `bedroom`. */
  key: string;
  name: string;
  hero: { image: string; headline: string; body: string; primary: string; secondary: string };
  typesTitle: string;
  types: RoomType[];
  styles: string[];
  sizes: Labelled[];
  budgets: Labelled[];
  needs: Labelled[];
  elements: RoomElement[];
  designs: RoomDesign[];
  planner: {
    title: string;
    intro: string;
    typeQuestion: string;
    /** Options for the first question when they differ from the room types above (for example the purpose of a workspace). */
    typeOptions?: Labelled[];
    improveQuestion?: string;
    improvements: PlanImprovement[];
    sizeQuestion?: string;
    sizes: Labelled[];
    /** Optional questions after the three main ones. */
    extra?: PlannerQuestion[];
  };
  /** Short words used in headings and buttons, for example `bedroom` or `workspace`. */
  noun: string;
  /** A line about what Velora does and does not supply, shown with the elements and on design pages. */
  scopeNote?: string;
  /** Services shown at the bottom: catalogue key and a line about it for this room. */
  services: { key: string; blurb: string }[];
}
