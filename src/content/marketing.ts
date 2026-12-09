/**
 * Marketing content for the Services tab.
 *
 * The Grihvasu backend serves no pricing, bundles, reviews or completed-project data, so the lists
 * below ship EMPTY and their sections stay hidden. Only add an entry once it is real and approved:
 * invented prices, ratings or testimonials would undermine the trust these sections exist to build.
 * Copy is kept as plain strings in one place so it can be translated later.
 */
import type { BudgetRange, Bundle, FAQItem, ShowcaseProject, Testimonial } from '@/types/content';

export const bundles: Bundle[] = [];
export const budgetRanges: BudgetRange[] = [];
export const showcaseProjects: ShowcaseProject[] = [];
export const testimonials: Testimonial[] = [];

/** Answers only describe what the current request flow does. No remedies, warranties or guarantees until their policies exist. */
export const faqs: FAQItem[] = [
  {
    id: 'cost',
    question: 'How much will my project cost?',
    answer: 'Prices are not listed upfront because every home is different. After you request a service, Grihvasu shares a quotation for your space.',
  },
  {
    id: 'quote',
    question: 'Can I decline the quotation?',
    answer: 'Yes. Submitting a request does not commit you to a price. Work starts only after you approve the quotation, and you can decline it.',
  },
  {
    id: 'assign',
    question: 'Who assigns the professional?',
    answer: 'Grihvasu does. You tell us what you need, and Grihvasu assigns a suitable professional for it. Professionals are not chosen from a list.',
  },
  {
    id: 'supervise',
    question: 'Does Grihvasu supervise the work?',
    answer: 'Yes. A Grihvasu supervisor verifies the completed work against the requirements you agreed.',
  },
  {
    id: 'unhappy',
    question: "What if I'm unhappy with the work?",
    answer: 'Let Grihvasu know. A supervisor reviews the completed work against the requirements you agreed and gets back to you.',
  },
  {
    id: 'multiple',
    question: 'Can I request multiple services?',
    answer: 'Yes. Start a Home Project to cover several services in one request, or request individual services one at a time.',
  },
];

export const copy = {
  budgetTitle: "What's your budget?",
  bundlesTitle: 'Popular combinations',
  showcaseTitle: 'Completed projects',
  testimonialsTitle: 'What homeowners say',
  faqTitle: 'Frequently asked questions',
  howTitle: 'Simple from start to finish',
  stickyCta: 'Request a Service',
};
