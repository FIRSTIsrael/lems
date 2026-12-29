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
  deliberationStatusChangedResolver,
  finalDeliberationUpdatedResolver,
  finalDeliberationStatusChangedResolver
} from './deliberations';
import { practiceTableSubscriptions } from './practice-tables';
import { DASHBOARD_ROLES, authorizeSubscription } from './authorize-subscription';

/**
 * GraphQL Subscription resolvers
 * Each resolver must return an AsyncGenerator
 *
 * Every subscription must be wrapped with `authorizeSubscription`, listing the roles whose pages use it.
 */
export const subscriptionResolvers = {
  teamArrivalUpdated: authorizeSubscription(DASHBOARD_ROLES, teamArrivalUpdatedResolver),
  teamDisqualified: authorizeSubscription(
    ['lead-judge', 'judge-advisor'],
    teamDisqualifiedResolver
  ),
  judgingSessionStarted: authorizeSubscription(DASHBOARD_ROLES, judgingSessionStartedResolver),
  judgingSessionAborted: authorizeSubscription(
    ['judge', 'lead-judge', 'judge-advisor', 'tournament-manager'],
    judgingSessionAbortedResolver
  ),
  judgingSessionCompleted: authorizeSubscription(DASHBOARD_ROLES, judgingSessionCompletedResolver),
  judgingSessionUpdated: authorizeSubscription(DASHBOARD_ROLES, judgingSessionUpdatedResolver),
  matchLoaded: authorizeSubscription([...DASHBOARD_ROLES, 'audience-display'], matchLoadedResolver),
  matchStarted: authorizeSubscription(
    [...DASHBOARD_ROLES, 'audience-display'],
    matchStartedResolver
  ),
  matchStageAdvanced: authorizeSubscription(
    [...DASHBOARD_ROLES, 'audience-display'],
    matchStageAdvancedResolver
  ),
  matchEndgameTriggered: authorizeSubscription(['audience-display'], matchEndgameTriggeredResolver),
  matchCompleted: authorizeSubscription(
    [...DASHBOARD_ROLES, 'audience-display'],
    matchCompletedResolver
  ),
  matchAborted: authorizeSubscription(
    [...DASHBOARD_ROLES, 'audience-display'],
    matchAbortedResolver
  ),
  matchUpdated: authorizeSubscription(['field-head-queuer', 'field-queuer'], matchUpdatedResolver),
  participantStatusUpdated: authorizeSubscription(
    DASHBOARD_ROLES,
    participantStatusUpdatedResolver
  ),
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
  scoresheetUpdated: authorizeSubscription(
    [...DASHBOARD_ROLES, 'audience-display'],
    scoresheetUpdatedResolver
  ),
  scoresheetStatusChanged: authorizeSubscription(DASHBOARD_ROLES, scoresheetStatusChangedResolver),
  deliberationUpdated: authorizeSubscription(
    ['lead-judge', 'judge-advisor'],
    deliberationUpdatedResolver
  ),
  // Not used by any page, so no role may subscribe
  deliberationStatusChanged: authorizeSubscription([], deliberationStatusChangedResolver),
  finalDeliberationUpdated: authorizeSubscription(
    ['judge-advisor'],
    finalDeliberationUpdatedResolver
  ),
  finalDeliberationStatusChanged: authorizeSubscription(
    ['judge-advisor'],
    finalDeliberationStatusChangedResolver
  ),
  practiceTableAssignmentsUpdated: authorizeSubscription(
    DASHBOARD_ROLES,
    practiceTableSubscriptions.practiceTableAssignmentsUpdated
  )
};
