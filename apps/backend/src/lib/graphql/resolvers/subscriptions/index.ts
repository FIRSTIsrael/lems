import { ROLES } from '@lems/types/roles';
import { teamArrivalUpdatedResolver } from './team-arrived';
import { teamDisqualifiedResolver } from './team-disqualified';
import {
  judgingSessionAbortedResolver,
  judgingSessionStartedResolver,
  judgingSessionCompletedResolver,
  judgingSessionUpdatedResolver
} from './judging-sessions';
import {
  matchLoadedResolver,
  matchStartedResolver,
  matchStageAdvancedResolver,
  matchEndgameTriggeredResolver,
  matchCompletedResolver,
  matchAbortedResolver,
  matchUpdatedResolver,
  participantStatusUpdatedResolver
} from './matches';
import { rubricUpdatedResolver, rubricStatusChangedResolver } from './rubrics';
import { scoresheetUpdatedResolver } from './scoresheet/scoresheet-updated';
import { scoresheetStatusChangedResolver } from './scoresheet/scoresheet-status-changed';
import {
  audienceDisplaySettingUpdatedResolver,
  audienceDisplaySwitchedResolver,
  presentationUpdatedResolver
} from './audience-display';
import {
  deliberationUpdatedResolver,
  finalDeliberationUpdatedResolver,
  finalDeliberationStatusChangedResolver
} from './deliberations';
import { practiceTableSubscriptions } from './practice-tables';
import { authorizeSubscription } from './authorize-subscription';

/**
 * GraphQL Subscription resolvers
 * Each resolver must return an AsyncGenerator
 *
 * Every subscription must be wrapped with `authorizeSubscription`, listing the roles whose pages use it.
 */
export const subscriptionResolvers = {
  teamArrivalUpdated: authorizeSubscription(ROLES, teamArrivalUpdatedResolver),
  teamDisqualified: authorizeSubscription(
    ['lead-judge', 'judge-advisor'],
    teamDisqualifiedResolver
  ),
  judgingSessionStarted: authorizeSubscription(ROLES, judgingSessionStartedResolver),
  judgingSessionAborted: authorizeSubscription(
    ['judge', 'lead-judge', 'judge-advisor', 'tournament-manager'],
    judgingSessionAbortedResolver
  ),
  judgingSessionCompleted: authorizeSubscription(ROLES, judgingSessionCompletedResolver),
  judgingSessionUpdated: authorizeSubscription(ROLES, judgingSessionUpdatedResolver),
  matchLoaded: authorizeSubscription(ROLES, matchLoadedResolver),
  matchStarted: authorizeSubscription(ROLES, matchStartedResolver),
  matchStageAdvanced: authorizeSubscription(ROLES, matchStageAdvancedResolver),
  matchEndgameTriggered: authorizeSubscription(['audience-display'], matchEndgameTriggeredResolver),
  matchCompleted: authorizeSubscription(ROLES, matchCompletedResolver),
  matchAborted: authorizeSubscription(ROLES, matchAbortedResolver),
  matchUpdated: authorizeSubscription(['field-head-queuer', 'field-queuer'], matchUpdatedResolver),
  participantStatusUpdated: authorizeSubscription(ROLES, participantStatusUpdatedResolver),
  audienceDisplaySwitched: authorizeSubscription(
    ['scorekeeper', 'audience-display'],
    audienceDisplaySwitchedResolver
  ),
  audienceDisplaySettingUpdated: authorizeSubscription(
    ['scorekeeper', 'audience-display'],
    audienceDisplaySettingUpdatedResolver
  ),
  presentationUpdated: authorizeSubscription(
    ['scorekeeper', 'audience-display'],
    presentationUpdatedResolver
  ),
  rubricUpdated: authorizeSubscription(
    ['judge', 'lead-judge', 'judge-advisor'],
    rubricUpdatedResolver
  ),
  rubricStatusChanged: authorizeSubscription(
    ['judge', 'lead-judge', 'judge-advisor'],
    rubricStatusChangedResolver
  ),
  scoresheetUpdated: authorizeSubscription(ROLES, scoresheetUpdatedResolver),
  scoresheetStatusChanged: authorizeSubscription(ROLES, scoresheetStatusChangedResolver),
  deliberationUpdated: authorizeSubscription(
    ['lead-judge', 'judge-advisor'],
    deliberationUpdatedResolver
  ),
  finalDeliberationUpdated: authorizeSubscription(
    ['judge-advisor'],
    finalDeliberationUpdatedResolver
  ),
  finalDeliberationStatusChanged: authorizeSubscription(
    ['judge-advisor'],
    finalDeliberationStatusChangedResolver
  ),
  practiceTableAssignmentsUpdated: authorizeSubscription(
    ROLES,
    practiceTableSubscriptions.practiceTableAssignmentsUpdated
  )
};
