import { ConstValueNode, GraphQLScalarType, Kind } from 'graphql';
import { ROLES } from '@lems/types/roles';
import db from '../../database';
import { eventResolvers, type EventGraphQL } from './events/resolver';
import { divisionResolver, type DivisionGraphQL } from './divisions/resolver';
import { authorizeDivisionResolver, authorizeResolver } from './authorize-resolver';
import { isFullySetUpResolver } from './events/is-fully-set-up';
import { futureEditionResolver } from './events/future-edition';
import { eventDivisionsResolver } from './events/event-divisions';
import {
  volunteersResolver,
  volunteerDivisionsResolver,
  RoleInfoResolver
} from './events/volunteers';
import { divisionTablesResolver } from './divisions/division-tables';
import { divisionRoomsResolver } from './divisions/division-rooms';
import { divisionTeamsResolver } from './divisions/division-teams';
import { divisionAgendaResolver } from './divisions/division-agenda';
import { divisionFieldResolver } from './divisions/field/field';
import { divisionJudgingResolver } from './divisions/judging/judging';
import { judgingSessionsResolver } from './divisions/judging/judging-sessions';
import { judgingRoomsResolver } from './divisions/judging/judging-rooms';
import { judgingSessionLengthResolver } from './divisions/judging/judging-session-length';
import { judgingAdvancementPercentageResolver } from './divisions/judging/judging-advancement-percentage';
import { judgingOpenRubricsDuringSessionResolver } from './divisions/judging/judging-open-rubrics-during-session';
import { judgingZeroGpForNoShowsResolver } from './divisions/judging/judging-zero-gp-for-no-shows';
import { judgingRubricsResolver } from './divisions/judging/judging-rubrics';
import { judgingDeliberationResolver } from './divisions/judging/judging-deliberation';
import { judgingFinalDeliberationResolver } from './divisions/judging/judging-final-deliberation';
import { judgingAwardsResolver } from './divisions/judging/judging-awards';
import { awardWinnerResolver } from './divisions/judging/award-winner';
import { judgingSessionRoomResolver } from './judging/session-room';
import { judgingSessionTeamResolver } from './judging/session-team';
import { sessionRubricsResolver } from './judging/session-rubrics';
import { rubricTeamResolver, rubricDataResolver, rubricResolvers } from './judging/rubric';
import {
  scoresheetTeamResolver,
  scoresheetDataResolver,
  scoresheetTableResolver,
  scoresheetResolvers
} from './field/scoresheet';
import { teamArrivalResolver } from './divisions/team-arrival';
import { teamProfileDocumentUrlResolver } from './divisions/team-profile-document-url';
import { teamRubricsResolver } from './divisions/team-rubrics';
import { teamJudgingSessionResolver } from './divisions/team-judging-session';
import { teamScoresheetsResolver } from './divisions/team-scoresheets';
import { teamDisqualifiedResolver } from './divisions/team-disqualified';
import { mutationResolvers } from './mutations';
import { subscriptionResolvers } from './subscriptions';
import { matchesResolver } from './divisions/field/matches';
import { matchLengthResolver } from './divisions/field/match-length';
import { currentStageResolver } from './divisions/field/current-stage';
import { rankingRoundCountResolver } from './divisions/field/ranking-round-count';
import { matchParticipantsResolver } from './divisions/field/match-participants';
import { matchParticipantTeamResolver } from './divisions/field/match-participant-team';
import { matchParticipantTableResolver } from './divisions/field/match-partitipant-table';
import { matchParticipantScoresheetResolver } from './divisions/field/match-participant-scoresheet';
import { audienceDisplayResolver } from './divisions/field/audience-display';
import { fieldScoresheetsResolver } from './divisions/field/scoresheets';
import { RubricUpdatedEventResolver } from './subscriptions/rubrics/rubric-updated';
import { ScoresheetUpdatedEventResolver } from './subscriptions/scoresheet/scoresheet-updated';
import {
  DeliberationUpdatedEventResolver,
  FinalDeliberationUpdatedEventResolver
} from './subscriptions/deliberations';
import { divisionPracticeTablesResolver } from './divisions/practice-tables';
import { practiceTablesConfigResolver } from './practice-tables/config';
import { practiceTablesScheduleResolver } from './practice-tables/schedule';
import { practiceTableAssignmentTeamResolver } from './divisions/practice-table-assignment-team.js';

// JSON scalar resolver - passes through any valid JSON value
function parseJsonLiteral(ast: ConstValueNode): unknown {
  switch (ast.kind) {
    case Kind.STRING:
    case Kind.BOOLEAN:
      return ast.value;
    case Kind.INT:
    case Kind.FLOAT:
      return parseFloat(ast.value);
    case Kind.OBJECT:
      return Object.fromEntries(
        ast.fields.map(field => [field.name.value, parseJsonLiteral(field.value)])
      );
    case Kind.LIST:
      return ast.values.map(value => parseJsonLiteral(value));
    case Kind.NULL:
      return null;
    default:
      return null;
  }
}

const JSONScalar = new GraphQLScalarType({
  name: 'JSON',
  description: 'Arbitrary JSON value',
  coerceOutputValue: (value: unknown) => value,
  coerceInputValue: (value: unknown) => value,
  coerceInputLiteral: parseJsonLiteral
});

/**
 * GraphQL resolvers
 *
 * Query, Event, Volunteer and the unguarded Division fields are public, since the homepage and the login page
 * use them before the user is signed in. Every other field must be guarded, listing the roles whose pages use it:
 * - Fields of Division use `authorizeDivisionResolver`, which also checks that the user is assigned to the division.
 * - Fields nested under them use `authorizeResolver`.
 *
 * All roles can open all reports, so fields used by a report allow all roles.
 */
export const resolvers = {
  JSON: JSONScalar,
  Query: {
    events: eventResolvers.Query.events,
    event: eventResolvers.Query.event,
    division: divisionResolver
  },
  Mutation: mutationResolvers,
  Subscription: subscriptionResolvers,
  Event: {
    isFullySetUp: isFullySetUpResolver,
    futureEdition: futureEditionResolver,
    seasonName: async (event: EventGraphQL) => {
      const season = await db.seasons.byId(event.seasonId).get();
      return season?.name ?? null;
    },
    seasonSlug: async (event: EventGraphQL) => {
      const season = await db.seasons.byId(event.seasonId).get();
      return season?.slug ?? null;
    },
    divisions: eventDivisionsResolver,
    volunteers: volunteersResolver
  },
  Division: {
    // The login page uses the tables and rooms before the user is signed in
    tables: divisionTablesResolver,
    rooms: divisionRoomsResolver,
    pitMapUrl: authorizeDivisionResolver(ROLES, (division: DivisionGraphQL) => division.pitMapUrl),
    awardsAssigned: authorizeDivisionResolver(
      ['mc', 'scorekeeper', 'audience-display'],
      (division: DivisionGraphQL) => division.awardsAssigned
    ),
    teams: authorizeDivisionResolver(ROLES, divisionTeamsResolver),
    judging: authorizeDivisionResolver(ROLES, divisionJudgingResolver),
    field: authorizeDivisionResolver(ROLES, divisionFieldResolver),
    agenda: authorizeDivisionResolver(ROLES, divisionAgendaResolver),
    practiceTables: authorizeDivisionResolver(ROLES, divisionPracticeTablesResolver)
  },
  PracticeTables: {
    config: authorizeResolver(ROLES, practiceTablesConfigResolver),
    schedule: authorizeResolver(ROLES, practiceTablesScheduleResolver)
  },
  Judging: {
    sessions: authorizeResolver(ROLES, judgingSessionsResolver),
    rooms: authorizeResolver(['judge'], judgingRoomsResolver),
    sessionLength: authorizeResolver(ROLES, judgingSessionLengthResolver),
    advancementPercentage: authorizeResolver(
      ['mc', 'judge-advisor'],
      judgingAdvancementPercentageResolver
    ),
    openRubricsDuringSession: authorizeResolver(
      ['judge', 'lead-judge', 'judge-advisor'],
      judgingOpenRubricsDuringSessionResolver
    ),
    zeroGpForNoShows: authorizeResolver(
      ['lead-judge', 'judge-advisor'],
      judgingZeroGpForNoShowsResolver
    ),
    rubrics: authorizeResolver(['judge', 'lead-judge', 'judge-advisor'], judgingRubricsResolver),
    deliberation: authorizeResolver(['lead-judge', 'judge-advisor'], judgingDeliberationResolver),
    finalDeliberation: authorizeResolver(['judge-advisor'], judgingFinalDeliberationResolver),
    awards: authorizeResolver(ROLES, judgingAwardsResolver)
  },
  Award: {
    winner: authorizeResolver(
      ['judge-advisor', 'mc', 'scorekeeper', 'audience-display'],
      awardWinnerResolver
    )
  },
  Field: {
    audienceDisplay: authorizeResolver(
      ['scorekeeper', 'audience-display'],
      audienceDisplayResolver
    ),
    matches: authorizeResolver(ROLES, matchesResolver),
    matchLength: authorizeResolver(ROLES, matchLengthResolver),
    currentStage: authorizeResolver(ROLES, currentStageResolver),
    rankingRoundCount: authorizeResolver(ROLES, rankingRoundCountResolver),
    scoresheets: authorizeResolver(
      ['referee', 'head-referee', 'audience-display'],
      fieldScoresheetsResolver
    )
  },
  Match: {
    participants: authorizeResolver(ROLES, matchParticipantsResolver)
  },
  MatchParticipant: {
    team: authorizeResolver(ROLES, matchParticipantTeamResolver),
    table: authorizeResolver(ROLES, matchParticipantTableResolver),
    scoresheet: authorizeResolver(['referee'], matchParticipantScoresheetResolver)
  },
  JudgingSession: {
    room: authorizeResolver(ROLES, judgingSessionRoomResolver),
    team: authorizeResolver(ROLES, judgingSessionTeamResolver),
    rubrics: authorizeResolver(['judge', 'lead-judge', 'judge-advisor'], sessionRubricsResolver)
  },
  Team: {
    arrived: authorizeResolver(ROLES, teamArrivalResolver),
    profileDocumentUrl: authorizeResolver(
      ['judge', 'lead-judge', 'judge-advisor'],
      teamProfileDocumentUrlResolver
    ),
    rubrics: authorizeResolver(['lead-judge', 'judge-advisor'], teamRubricsResolver),
    judgingSession: authorizeResolver(['lead-judge', 'judge-advisor'], teamJudgingSessionResolver),
    scoresheets: authorizeResolver(ROLES, teamScoresheetsResolver),
    disqualified: authorizeResolver(['lead-judge', 'judge-advisor'], teamDisqualifiedResolver)
  },
  Rubric: {
    id: authorizeResolver(['judge', 'lead-judge', 'judge-advisor'], rubricResolvers.id),
    category: authorizeResolver(['judge', 'lead-judge', 'judge-advisor'], rubricResolvers.category),
    status: authorizeResolver(['judge', 'lead-judge', 'judge-advisor'], rubricResolvers.status),
    // Not used by any page
    team: authorizeResolver([], rubricTeamResolver),
    data: authorizeResolver(['judge', 'lead-judge', 'judge-advisor'], rubricDataResolver)
  },
  Scoresheet: {
    id: authorizeResolver(ROLES, scoresheetResolvers.id),
    slug: authorizeResolver(
      ['referee', 'head-referee', 'lead-judge', 'judge-advisor'],
      scoresheetResolvers.slug
    ),
    status: authorizeResolver(ROLES, scoresheetResolvers.status),
    stage: authorizeResolver(ROLES, scoresheetResolvers.stage),
    isNoShow: authorizeResolver(['lead-judge', 'judge-advisor'], scoresheetResolvers.isNoShow),
    team: authorizeResolver(
      ['referee', 'head-referee', 'audience-display'],
      scoresheetTeamResolver
    ),
    data: authorizeResolver(ROLES, scoresheetDataResolver),
    table: authorizeResolver(['referee', 'head-referee'], scoresheetTableResolver)
  },
  Volunteer: {
    divisions: volunteerDivisionsResolver
  },
  RoleInfo: RoleInfoResolver,
  PracticeTableSlot: {
    team: authorizeResolver(ROLES, practiceTableAssignmentTeamResolver)
  },
  RubricUpdatedEvent: RubricUpdatedEventResolver,
  ScoresheetUpdatedEvent: ScoresheetUpdatedEventResolver,
  DeliberationUpdatedEvent: DeliberationUpdatedEventResolver,
  FinalDeliberationUpdatedEvent: FinalDeliberationUpdatedEventResolver
};
