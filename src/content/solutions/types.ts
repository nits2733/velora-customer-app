import type { Feather } from '@expo/vector-icons';
import type { FAQItem } from '@/types/content';

type IconName = keyof typeof Feather.glyphMap;

/** One practical idea inside a solution. Choosing it in the planner ticks the work it implies in the request. */
export interface SolutionIdea {
  id: string;
  title: string;
  /** What it does and how it helps, in everyday words. */
  body: string;
  icon: IconName;
  /** One short line for the card. The full `body` stays as the spoken description. */
  short?: string;
  /** A photo of the idea at work. Without one the card shows its icon. */
  image?: string;
  /** Work ids from the full-home request (carpentry, painting, ceiling, electrical, kitchen, flooring...). Only the ones a room offers are added. */
  work: string[];
}

/** A situation the customer may recognise as their own home. */
export interface Situation {
  title: string;
  body: string;
  icon?: IconName;
  /** Photograph shown on the card. */
  image?: string;
}

/** How the solution shows up in one room. */
export interface SolutionRoom {
  /** Name from `aestheticRooms`, which matches the room pages and the request form. */
  room: string;
  /** What the room gets out of it, in a sentence. */
  how: string;
  /** Ideas to explore in this room. */
  explore?: string[];
}

/** A problem the customer can pick as the one they most want solved, and the ideas that help with it. */
export interface SolutionProblem {
  id: string;
  label: string;
  /** Idea ids from this solution. Picking the problem brings their work into the request. */
  ideas: string[];
}

/** Which designs in the room galleries belong to this solution. A design matches when any listed need, element, size or budget matches. */
export interface DesignMatch {
  needs?: string[];
  elements?: string[];
  sizes?: string[];
  budgets?: string[];
}

/**
 * One need-based way to improve a home: a problem the customer has, the practical ideas that address it, how it helps in each
 * room, and which Grihvasu services carry it out. A new solution is a new entry in `data.ts`; the card, the page and the planner
 * do not change. Nothing here is a statistic, a price, a saving or a design count: examples come from the real room galleries.
 */
export interface Solution {
  id: string;
  title: string;
  /** Category label on the card. */
  category: string;
  /** One line on the small card. */
  tagline: string;
  /** A closing line for the hero, under the description. */
  headline?: string;
  /** Text on the featured card and as the page description when `heroDescription` is not set. */
  description: string;
  /** The page headline, when it should read differently from the card title. */
  heroTitle?: string;
  /** A shorter introduction for the page hero. */
  heroDescription?: string;
  /** A wide lifestyle photo for the page hero. Falls back to `image`, then to the tint and icon. */
  heroImage?: string;
  /** The closing call to action at the bottom of the page. */
  closing?: { title: string; body: string };
  icon: IconName;
  /** Soft background colour for the card and hero when there is no photo. */
  tint: string;
  /** Optional photo. Only set when it really shows the idea; otherwise the card uses its tint and icon. */
  image?: string;
  benefits: string[];
  problem: { title: string; body: string; situations: Situation[] };
  /** Heading and one line above the ideas. */
  ideasTitle?: string;
  ideasIntro?: string;
  ideas: SolutionIdea[];
  rooms: SolutionRoom[];
  /** "What is the biggest problem you want to solve?" The last option is always "Other". */
  problems: SolutionProblem[];
  match: DesignMatch;
  /** Services shown at the bottom: catalogue key and a line about it for this solution. */
  services: { key: string; blurb: string }[];
  faqs: FAQItem[];
}
