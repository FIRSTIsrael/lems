export interface TeamWinner {
  id: string;
  name: string;
  number: string | number;
  city: string;
  affiliation: string;
  logoUrl?: string;
}

export interface PersonalWinner {
  id: string;
  name: string;
  team?: {
    id: string;
    name: string;
    number: number;
  };
}

export interface AwardWinnerSlideAward {
  id: string;
  name: string;
  /** Localized award title, e.g. "Champion's Award" */
  title: string;
  place?: number;
  winner?: TeamWinner | PersonalWinner;
  coWinner?: TeamWinner;
}

export const getTeamWinners = (award: AwardWinnerSlideAward): TeamWinner[] =>
  [award.winner, award.coWinner].filter(
    (winner): winner is TeamWinner => !!winner && 'number' in winner
  );

export const getTeamLine = (team: { name: string; city?: string }): string =>
  [team.name, team.city].filter(Boolean).join(', ');
