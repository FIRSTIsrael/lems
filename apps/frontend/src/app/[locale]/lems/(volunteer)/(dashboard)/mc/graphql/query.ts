import { gql, TypedDocumentNode } from '@apollo/client';
import type { MatchStage, McData, McVars, ParsedMcData } from './types';

export const GET_MC_DATA: TypedDocumentNode<McData, McVars> = gql`
  query GetMcData($divisionId: String!) {
    division(id: $divisionId) {
      id
      awardsAssigned
      judging {
        divisionId
        awards {
          id
          name
          index
          place
          type
          description
          showPlaces
          winner {
            __typename
            ... on TeamWinner {
              team {
                id
                name
                number
                affiliation
                city
                region
              }
            }
            ... on PersonalWinner {
              name
            }
          }
        }
        advancementPercentage
      }
      field {
        divisionId
        matches {
          id
          slug
          stage
          round
          number
          scheduledTime
          startTime
          status
          participants {
            id
            team {
              id
              name
              number
              affiliation
              city
              arrived
            }
            table {
              id
              name
              pairKey
              side
            }
          }
        }
        currentStage
        loadedMatch
        activeMatch
      }
    }
  }
`;

export function parseMcData(queryData: McData): ParsedMcData {
  const field = queryData.division?.field;
  if (!field) {
    return {
      matches: [],
      currentStage: 'PRACTICE',
      loadedMatch: null,
      activeMatch: null,
      awardsAssigned: false,
      awards: [],
      isAdvancementEnabled: false
    };
  }

  const getRemainingMatches = (stage: MatchStage) =>
    field.matches.filter(match => match.stage === stage && match.status !== 'completed');

  // The active/loaded match decides which stage to display, since the division stage
  // only advances to RANKING once the first ranking match is started
  const focusedMatch = [field.activeMatch, field.loadedMatch]
    .map(id => field.matches.find(match => match.id === id))
    .find(match => match && match.stage !== 'TEST');

  let displayStage = focusedMatch?.stage ?? field.currentStage;
  if (displayStage === 'PRACTICE' && getRemainingMatches('PRACTICE').length === 0) {
    displayStage = 'RANKING';
  }

  const awards = queryData.division?.judging?.awards ?? [];
  const advancementPercentage = queryData.division?.judging?.advancementPercentage ?? null;

  return {
    matches: getRemainingMatches(displayStage),
    currentStage: displayStage,
    loadedMatch: field.loadedMatch,
    activeMatch: field.activeMatch,
    awardsAssigned: queryData.division?.awardsAssigned ?? false,
    awards,
    isAdvancementEnabled: advancementPercentage !== null && advancementPercentage > 0
  };
}
