import type { EventDetailsDivision, Team } from '@lems/types/api/portal';

export type Division = Pick<EventDetailsDivision, 'id' | 'name' | 'futureEdition'>;
export type ResultTeam = Pick<Team, 'id' | 'name' | 'number' | 'slug'> & {
  logoUrl?: string | null;
};

export interface ResultRequest {
  kind: 'scoreboard' | 'awards';
  division: Division;
  teamsById: ReadonlyMap<string, ResultTeam>;
  eventSlug: string;
  selectedTeam?: string;
}
