import { solutions } from './data';
import type { Solution } from './types';

export { solutions } from './data';
export type { DesignMatch, Solution, SolutionIdea, SolutionRoom } from './types';

/** The solution highlighted on Home. Change this id to feature another; nothing else needs to change. */
export const FEATURED_SOLUTION_ID = 'small-home';

export const solutionById = (id: string | undefined): Solution | null => solutions.find((s) => s.id === id) ?? null;

export const featuredSolution = (): Solution => solutionById(FEATURED_SOLUTION_ID) ?? solutions[0];
