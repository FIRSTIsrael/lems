import type { MatchStage, Scoresheet } from './graphql';

export type ResultBadge = 'under-review' | 'not-final' | 'max' | 'rank';

type ScoredSheet = Pick<Scoresheet, 'status' | 'escalated' | 'data'>;

const MIN_ROUNDS_FOR_HIGHLIGHT = 3;

/** The badge shown next to a team in the results of the previous match. */
export const getResultBadge = (
  scoresheet: ScoredSheet | undefined,
  earlierScores: number[],
  stage: MatchStage
): ResultBadge | null => {
  if (scoresheet?.escalated) return 'under-review';
  if (scoresheet?.status !== 'submitted') return 'not-final';
  if (stage !== 'RANKING') return null;

  const score = scoresheet.data?.score ?? 0;
  const isNewMax = earlierScores.length > 0 && score > Math.max(...earlierScores);
  return isNewMax ? 'max' : 'rank';
};

/** Null means the score must not be shown, because it is under review or does not exist yet. */
export const getDisplayedScore = (scoresheet: ScoredSheet | undefined): number | null => {
  if (!scoresheet || scoresheet.escalated || scoresheet.status === 'empty') return null;
  return scoresheet.data?.score ?? null;
};

export const getPageSize = (stage: MatchStage, roundCount: number): 6 | 8 =>
  stage === 'RANKING' && roundCount >= MIN_ROUNDS_FOR_HIGHLIGHT ? 6 : 8;

export const paginate = <T>(items: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, page) =>
    items.slice(page * size, (page + 1) * size)
  );

/** Index of the round to highlight. Short events and practice show all scores equally. */
export const getBestRound = (scores: (number | undefined)[], stage: MatchStage): number | null => {
  if (stage !== 'RANKING' || scores.length < MIN_ROUNDS_FOR_HIGHLIGHT) return null;
  const played = scores.filter((score): score is number => score !== undefined);
  return played.length > 0 ? scores.indexOf(Math.max(...played)) : null;
};
