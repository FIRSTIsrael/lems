import { authorizeMutation } from '../authorize-resolver';
import { updateTeamArrivalResolver } from './update-team-arrival';
import { disqualifyTeamResolver } from './disqualify-team';
import { assignPersonalAwardResolver } from './assign-personal-award';
import {
  abortJudgingSessionResolver,
  startJudgingSessionResolver,
  updateJudgingSessionResolver
} from './judging-sessions/index';
import {
  loadMatchResolver,
  startMatchResolver,
  abortMatchResolver,
  updateParticipantStatusResolver,
  updateMatchResolver
} from './matches/index';
import {
  updateRubricValueResolver,
  updateRubricFeedbackResolver,
  updateRubricStatusResolver,
  updateRubricAwardsResolver,
  resetRubricResolver
} from './rubrics';
import {
  updateScoresheetMissionClauseResolver,
  updateScoresheetGPResolver,
  updateScoresheetStatusResolver,
  updateScoresheetEscalatedResolver,
  updateScoresheetSignatureResolver,
  resetScoresheetResolver
} from './scoresheets';
import {
  switchActiveDisplayResolver,
  updateAudienceDisplaySettingResolver
} from './audience-display';
import {
  startDeliberationResolver,
  updateDeliberationPicklistResolver,
  startFinalDeliberationResolver,
  advanceFinalDeliberationStageResolver,
  updateFinalDeliberationAwardsResolver,
  updateManualEligibilityResolver,
  completeFinalDeliberationResolver,
  completeDeliberationResolver
} from './deliberations';
import { updatePresentationResolver } from './audience-display/update-presentation';
import {
  swapMatchTeamsResolver,
  swapSessionTeamsResolver,
  setMatchParticipantTeamResolver,
  setJudgingSessionTeamResolver
} from './schedule';
import { updatePracticeTableAssignmentResolver } from './practice-tables';

/**
 * GraphQL Mutation resolvers
 *
 * Every mutation must be wrapped with `authorizeMutation`, listing the roles whose pages use it.
 */
export const mutationResolvers = {
  updateTeamArrival: authorizeMutation(['pit-admin'], updateTeamArrivalResolver),
  disqualifyTeam: authorizeMutation(['judge-advisor'], disqualifyTeamResolver),
  assignPersonalAward: authorizeMutation(['judge-advisor'], assignPersonalAwardResolver),
  startJudgingSession: authorizeMutation(['judge'], startJudgingSessionResolver),
  abortJudgingSession: authorizeMutation(['judge'], abortJudgingSessionResolver),
  updateJudgingSession: authorizeMutation(['judging-head-queuer'], updateJudgingSessionResolver),
  loadMatch: authorizeMutation(['scorekeeper'], loadMatchResolver),
  startMatch: authorizeMutation(['scorekeeper'], startMatchResolver),
  abortMatch: authorizeMutation(['scorekeeper'], abortMatchResolver),
  updateParticipantStatus: authorizeMutation(
    ['referee', 'head-referee', 'field-head-queuer'],
    updateParticipantStatusResolver
  ),
  updateMatch: authorizeMutation(['field-head-queuer'], updateMatchResolver),
  switchActiveDisplay: authorizeMutation(['scorekeeper'], switchActiveDisplayResolver),
  updateAudienceDisplaySetting: authorizeMutation(
    ['scorekeeper'],
    updateAudienceDisplaySettingResolver
  ),
  updatePresentation: authorizeMutation(['scorekeeper'], updatePresentationResolver),
  updateRubricValue: authorizeMutation(
    ['judge', 'lead-judge', 'judge-advisor'],
    updateRubricValueResolver
  ),
  updateRubricFeedback: authorizeMutation(
    ['judge', 'lead-judge', 'judge-advisor'],
    updateRubricFeedbackResolver
  ),
  updateRubricStatus: authorizeMutation(
    ['judge', 'lead-judge', 'judge-advisor'],
    updateRubricStatusResolver
  ),
  updateRubricAwards: authorizeMutation(
    ['judge', 'lead-judge', 'judge-advisor'],
    updateRubricAwardsResolver
  ),
  resetRubric: authorizeMutation(['lead-judge', 'judge-advisor'], resetRubricResolver),
  updateScoresheetMissionClause: authorizeMutation(
    ['referee', 'head-referee'],
    updateScoresheetMissionClauseResolver
  ),
  updateScoresheetGP: authorizeMutation(['referee', 'head-referee'], updateScoresheetGPResolver),
  updateScoresheetEscalated: authorizeMutation(
    ['referee', 'head-referee'],
    updateScoresheetEscalatedResolver
  ),
  updateScoresheetSignature: authorizeMutation(
    ['referee', 'head-referee'],
    updateScoresheetSignatureResolver
  ),
  updateScoresheetStatus: authorizeMutation(
    ['referee', 'head-referee'],
    updateScoresheetStatusResolver
  ),
  resetScoresheet: authorizeMutation(['head-referee'], resetScoresheetResolver),
  startDeliberation: authorizeMutation(['lead-judge', 'judge-advisor'], startDeliberationResolver),
  updateDeliberationPicklist: authorizeMutation(
    ['lead-judge', 'judge-advisor'],
    updateDeliberationPicklistResolver
  ),
  completeDeliberation: authorizeMutation(
    ['lead-judge', 'judge-advisor'],
    completeDeliberationResolver
  ),
  startFinalDeliberation: authorizeMutation(['judge-advisor'], startFinalDeliberationResolver),
  advanceFinalDeliberationStage: authorizeMutation(
    ['judge-advisor'],
    advanceFinalDeliberationStageResolver
  ),
  updateFinalDeliberationAwards: authorizeMutation(
    ['judge-advisor'],
    updateFinalDeliberationAwardsResolver
  ),
  updateManualEligibility: authorizeMutation(['judge-advisor'], updateManualEligibilityResolver),
  completeFinalDeliberation: authorizeMutation(
    ['judge-advisor'],
    completeFinalDeliberationResolver
  ),
  swapMatchTeams: authorizeMutation(['tournament-manager'], swapMatchTeamsResolver),
  swapSessionTeams: authorizeMutation(['tournament-manager'], swapSessionTeamsResolver),
  setMatchParticipantTeam: authorizeMutation(
    ['tournament-manager'],
    setMatchParticipantTeamResolver
  ),
  setJudgingSessionTeam: authorizeMutation(['tournament-manager'], setJudgingSessionTeamResolver),
  updatePracticeTableAssignment: authorizeMutation(
    ['practice-tables-manager'],
    updatePracticeTableAssignmentResolver
  )
};
