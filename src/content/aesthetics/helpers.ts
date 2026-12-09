import type { FAQItem } from '@/types/content';
import type { Intensity, Material, MaterialGroup, Notice, Pillar, RoomLook, ScopeLine } from './types';

export const m = (id: string, label: string, hex: string, about: string): Material => ({ id, label, hex, about });
export const g = (id: string, label: string, kind: MaterialGroup['kind'], summary: string, usedIn: string, alternatives: string, items: Material[]): MaterialGroup => ({
  id,
  label,
  kind,
  summary,
  usedIn,
  alternatives,
  items,
});
export const p = (title: string, body: string, icon: Pillar['icon']): Pillar => ({ title, body, icon });
export const n = (what: string, means: string, icon: Notice['icon']): Notice => ({ what, means, icon });
export const room = (looks: string[], suits: string, image?: string): RoomLook => (image ? { looks, suits, image } : { looks, suits });
export const faq = (id: string, question: string, answer: string): FAQItem => ({ id, question, answer });

/** The turnkey package, line by line. The wording is an example for review, not a verified list of deliverables. */
export const turnkey = (short: string): ScopeLine[] => [
  { component: 'Design', scope: `${short} design direction and material selection.` },
  { component: 'Painting', scope: 'Selected wall finishes in the rooms you choose.' },
  { component: 'Carpentry', scope: 'Defined fixed storage and cabinetry, such as wardrobes and TV units.' },
  { component: 'Ceiling', scope: 'Selected ceiling work and lighting points.' },
  { component: 'Electrical', scope: 'Specified lighting and point work.' },
  { component: 'Execution', scope: 'Installation and project coordination.' },
];

export const notIncluded = [
  'Loose sofas, beds and dining furniture.',
  'Appliances and electronics.',
  'Premium natural stone and other material upgrades.',
  'Major structural or civil changes.',
  'Any work outside the agreed scope.',
];

/**
 * How closely to follow the look, in everyday words. The ids are what the request form and the saved choice use. Pass
 * `labels` when "A few X touches" does not read naturally, and `taglines` for the short side-by-side comparison.
 */
export const intensityFor = (
  name: string,
  subtle: string,
  balanced: string,
  full: string,
  extra: { labels?: [string, string, string]; taglines?: [string, string, string] } = {},
): Intensity[] => {
  const labels = extra.labels ?? [`A few ${name} touches`, `A balanced ${name} home`, `A complete ${name} look`];
  return [
    { id: 'subtle', label: labels[0], body: subtle, tagline: extra.taglines?.[0] },
    { id: 'balanced', label: labels[1], body: balanced, tagline: extra.taglines?.[1] },
    { id: 'full', label: labels[2], body: full, tagline: extra.taglines?.[2] },
  ];
};

export const commonFaqs = (name: string): FAQItem[] => [
  faq('apply-one', `Can I apply ${name} to only one or two rooms?`, 'Yes. Choose the rooms that should follow it, and keep the rest as they are or in another style.'),
  faq('combine', `Can I combine ${name} with contemporary interiors?`, 'Yes. Choose a few touches, or a balanced look, to keep some details of this style inside a more contemporary home.'),
  faq('budget', `Can Grihvasu customise ${name} designs to my budget?`, 'Yes. Materials and finishes can be adjusted, and the itemised quotation shows the effect of each choice.'),
  faq('price', 'Does the displayed price include furniture and appliances?', 'No. The rate is indicative for the turnkey fit-out scope. Loose furniture and appliances are not included unless your quotation lists them.'),
  faq('outside', 'Can I share a design I found outside Grihvasu?', 'Yes. Add photos or links to your request. The professional tells you what is practical in your home.'),
];
