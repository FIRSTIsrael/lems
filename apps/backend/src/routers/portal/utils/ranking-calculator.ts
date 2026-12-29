import { WithId } from 'mongodb';
import {
  compareRobotGameScores,
  getRankingStrategy,
  getRobotGameHeadlineScore,
  getScoreboardRoundCount,
  indexScoresByRound
} from '@lems/shared/utils';
import { getEdition } from '@lems/shared/edition';
import { Scoresheet } from '@lems/database';
import db from '../../../lib/database';

type ScoringStage = 'RANKING' | 'PRACTICE';

export interface RankingData {
  rank: number;
  /** Headline robot-game score for the team's ranking strategy (max attempt or average). */
  maxScore: number;
  /**
   * Round-indexed scores (index `i` -> round `i + 1`).
   * `null` is a round that has not been scored and is excluded from the average.
   */
  scores: (number | null)[];
  scoresWithRounds: Array<{ round: number; score: number }>;
}

/**
 * Calculate robot game rankings for all teams in a division.
 * Uses compareRobotGameScores (edition-aware: max attempt for Founders, average of
 * scored matches for Future). Unscored rounds are blank and do not affect the average.
 * Identical score vectors share a rank.
 *
 * @param divisionId - The division ID
 * @param requestedStage - Historical results always use ranking rounds. Current scores follow the field.
 * @returns The scoring stage and rankings from the same division snapshot.
 */
export async function calculateRobotGameRankings(
  divisionId: string,
  requestedStage?: ScoringStage
) {
  const division = await db.divisions.byId(divisionId).get();
  if (!division) {
    throw new Error(`Division not found: ${divisionId}`);
  }
  const stage = requestedStage ?? division.state?.field?.currentStage;
  if (stage !== 'PRACTICE' && stage !== 'RANKING') {
    return { stage: null, rankings: new Map<string, RankingData>() };
  }

  const strategy = getRankingStrategy(getEdition(division));
  const rankingRoundCount = await db.robotGameMatches.byDivision(divisionId).getRankingRoundCount();

  const scoresheets = await db.scoresheets.byDivision(divisionId).byStage(stage).getAll();

  const submitted = scoresheets.filter(
    (s): s is WithId<Scoresheet> => s.status === 'submitted' && s.data?.score != null
  );

  const teamScores = new Map<string, Array<{ round: number; score: number }>>();

  for (const scoresheet of submitted) {
    if (!teamScores.has(scoresheet.teamId)) {
      teamScores.set(scoresheet.teamId, []);
    }
    teamScores.get(scoresheet.teamId)!.push({
      round: scoresheet.round,
      score: scoresheet.data!.score
    });
  }

  const roundCount = getScoreboardRoundCount(
    stage,
    rankingRoundCount,
    submitted.map(scoresheet => scoresheet.round)
  );

  const teamMetrics = Array.from(teamScores.entries()).map(([teamId, scoresWithRounds]) => {
    const scores = indexScoresByRound(scoresWithRounds, roundCount).map(score => score ?? null);
    return {
      teamId,
      scores,
      maxScore: getRobotGameHeadlineScore(scores, strategy),
      scoresWithRounds
    };
  });

  teamMetrics.sort((a, b) => compareRobotGameScores(a.scores, b.scores, strategy));

  // Competition ranking: tied teams share a place and the next rank skips those places.
  let rank = 1;
  const rankingMap = new Map<string, RankingData>();

  for (let i = 0; i < teamMetrics.length; i++) {
    const { teamId, ...metrics } = teamMetrics[i];
    if (
      i > 0 &&
      compareRobotGameScores(metrics.scores, teamMetrics[i - 1].scores, strategy) !== 0
    ) {
      rank = i + 1;
    }
    rankingMap.set(teamId, { rank, ...metrics });
  }

  return { stage, rankings: rankingMap };
}

export async function getTeamRankingData(
  divisionId: string,
  teamId: string,
  requestedStage?: ScoringStage
) {
  const { stage, rankings } = await calculateRobotGameRankings(divisionId, requestedStage);
  return { stage, rankingData: rankings.get(teamId) ?? null };
}
