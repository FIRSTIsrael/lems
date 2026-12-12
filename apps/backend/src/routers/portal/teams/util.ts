import { Team as DbTeam } from '@lems/database';
import { Season, Team } from '@lems/types/api/portal';
import db from '../../../lib/database';

export const normalizeTeamSearch = (query: string) => query.trim().replace(/^#\s*(?=\d+$)/, '');

export const makePortalTeamResponse = (team: DbTeam): Team => ({
  id: team.id,
  number: team.number,
  name: team.name,
  affiliation: team.affiliation,
  city: team.city,
  logoUrl: team.logo_url,
  coordinates: team.coordinates,
  region: team.region,
  slug: `${team.region}-${team.number}`.toUpperCase()
});

export const makePortalTeamList = async (teams: DbTeam[]) => {
  const todayEvents = await db.events.visibleTodayByTeamIds(teams.map(team => team.id));
  return teams.map(team => ({
    ...makePortalTeamResponse(team),
    todayEvents: todayEvents.get(team.id) ?? []
  }));
};

export const makePortalTeamSummaryResponse = (team: DbTeam, lastCompetedSeason: Season | null) => ({
  ...makePortalTeamResponse(team),
  lastCompetedSeason
});
