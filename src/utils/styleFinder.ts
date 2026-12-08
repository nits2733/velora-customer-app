import { aesthetics, type Aesthetic } from '@/content/aesthetics';
import { styleQuiz, traitPhrase } from '@/content/aesthetics/styleQuiz';

/** Chosen option id per question id. A question left out simply adds nothing. */
export type QuizAnswers = Record<string, string>;

export interface StyleSuggestion {
  aesthetic: Aesthetic;
  /** What the customer said that this style has, in their own terms. At most three. */
  because: string[];
}

/**
 * Suggests aesthetics for the answers given. Each answer adds one point to every trait it names; an aesthetic scores one
 * point for each of its traits that got points, weighted by how often the customer chose it. The result is an ordered
 * suggestion with reasons, deliberately not a percentage: there is no basis for a match score.
 */
export function suggestStyles(answers: QuizAnswers, limit = 3): StyleSuggestion[] {
  const weight: Record<string, number> = {};
  for (const question of styleQuiz) {
    const option = question.options.find((o) => o.id === answers[question.id]);
    for (const trait of option?.traits ?? []) weight[trait] = (weight[trait] ?? 0) + 1;
  }
  return aesthetics
    .map((aesthetic, index) => {
      const matched = aesthetic.traits.filter((t) => weight[t]);
      const score = matched.reduce((sum, t) => sum + weight[t], 0);
      const because = [...matched].sort((a, b) => weight[b] - weight[a]).slice(0, 3).map((t) => traitPhrase[t] ?? t);
      return { aesthetic, because, score, index };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map(({ aesthetic, because }) => ({ aesthetic, because }));
}

/** True once every question has an answer. */
export const quizComplete = (answers: QuizAnswers): boolean => styleQuiz.every((q) => answers[q.id]);
