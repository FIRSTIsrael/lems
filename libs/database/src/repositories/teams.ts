import { Kysely, sql } from 'kysely';
import { KyselyDatabaseSchema } from '../schema/kysely';
import { ObjectStorage } from '../object-storage';
import { InsertableTeam, Team, UpdateableTeam } from '../schema/tables/teams';

type TeamSelectorType = { type: 'id'; value: string } | { type: 'slug'; value: string };

const escapeLike = (value: string) => value.replace(/[\\%_]/g, '\\$&');

const teamSearchFilter = (searchTerm: string) => {
  const term = escapeLike(searchTerm);
  return sql<boolean>`(
    name ILIKE ${`%${term}%`} ESCAPE '\\'
    OR CAST(number AS TEXT) LIKE ${`${term}%`} ESCAPE '\\'
    OR affiliation ILIKE ${`%${term}%`} ESCAPE '\\'
    OR city ILIKE ${`%${term}%`} ESCAPE '\\'
  )`;
};

class TeamSelector {
  constructor(
    private db: Kysely<KyselyDatabaseSchema>,
    private space: ObjectStorage,
    private selector: TeamSelectorType
  ) {}

  private getTeamQuery() {
    const query = this.db.selectFrom('teams').selectAll('teams');

    if (this.selector.type === 'id') {
      return query.where('id', '=', this.selector.value);
    } else if (this.selector.type === 'slug') {
      const [region, numberStr] = this.selector.value.split('-');
      const number = parseInt(numberStr);
      return query.where('number', '=', number).where('region', '=', region);
    }

    return query;
  }

  async get(): Promise<Team | null> {
    const team = await this.getTeamQuery().executeTakeFirst();
    return team || null;
  }

  async updateName(name: string): Promise<Team | null> {
    const team = await this.getTeamQuery().executeTakeFirst();
    if (!team) return null;

    const updatedTeam = await this.db
      .updateTable('teams')
      .set({ name })
      .where('id', '=', team.id)
      .returningAll()
      .executeTakeFirst();

    return updatedTeam || null;
  }

  async updateLogo(logo: Buffer): Promise<Team | null> {
    const team = await this.getTeamQuery().executeTakeFirst();
    if (!team) return null;

    const logoUrl = await this.space
      .putObject(`teams/${team.id}/logo.jpg`, logo, 'image/jpeg')
      .catch(error => {
        console.error('Error uploading team logo:', error);
        throw new Error('Failed to upload team logo');
      });

    const updatedTeam = await this.db
      .updateTable('teams')
      .set({ logo_url: logoUrl })
      .where('id', '=', team.id)
      .returningAll()
      .executeTakeFirst();

    return updatedTeam || null;
  }

  async delete(): Promise<boolean | null> {
    const team = await this.getTeamQuery().executeTakeFirst();
    if (!team) return null;

    const result = await this.db.deleteFrom('teams').where('id', '=', team.id).execute();
    return result.length > 0;
  }

  async update(teamData: Partial<UpdateableTeam>): Promise<Team | null> {
    const team = await this.getTeamQuery().executeTakeFirst();
    if (!team) return null;

    const updateData = Object.fromEntries(
      Object.entries(teamData).filter(([, value]) => value !== undefined)
    ) as Partial<UpdateableTeam>;
    if (Object.keys(updateData).length === 0) return team;

    const updatedTeam = await this.db
      .updateTable('teams')
      .set(updateData)
      .where('id', '=', team.id)
      .returningAll()
      .executeTakeFirst();
    return updatedTeam || null;
  }

  /**
   * Checks if the team is registered in the given event.
   * Returns the division ID the team is registered to, otherwise null.
   */
  async isInEvent(eventId: string): Promise<string | null> {
    let id: string;
    if (this.selector.type === 'id') {
      id = this.selector.value;
    } else {
      const team = await this.getTeamQuery().executeTakeFirst();
      if (!team) return null;
      id = team.id;
    }

    const record = await this.db
      .selectFrom('team_divisions')
      .innerJoin('divisions', 'team_divisions.division_id', 'divisions.id')
      .selectAll()
      .where('team_divisions.team_id', '=', id)
      .where('divisions.event_id', '=', eventId)
      .executeTakeFirst();

    return record ? record.division_id : null;
  }

  async isInDivision(divisionId: string): Promise<boolean> {
    let id: string;
    if (this.selector.type === 'id') {
      id = this.selector.value;
    } else {
      const team = await this.getTeamQuery().executeTakeFirst();
      if (!team) return false;
      id = team.id;
    }

    const record = await this.db
      .selectFrom('team_divisions')
      .selectAll()
      .where('team_id', '=', id)
      .where('division_id', '=', divisionId)
      .executeTakeFirst();
    return !!record;
  }
}

class TeamsSelector {
  constructor(
    private db: Kysely<KyselyDatabaseSchema>,
    private space: ObjectStorage,
    private divisionId: string
  ) {}

  async getAll(): Promise<Team[]> {
    return await this.db
      .selectFrom('team_divisions')
      .innerJoin('teams', 'teams.id', 'team_divisions.team_id')
      .select([
        'teams.pk',
        'teams.id',
        'teams.name',
        'teams.number',
        'teams.region',
        'teams.affiliation',
        'teams.city',
        'teams.coordinates',
        'teams.logo_url'
      ])
      .where('team_divisions.division_id', '=', this.divisionId)
      .orderBy('teams.number', 'asc')
      .execute();
  }

  async deleteAll(): Promise<number> {
    const teamIds = await this.db
      .selectFrom('team_divisions')
      .select('team_id')
      .where('division_id', '=', this.divisionId)
      .execute();

    if (teamIds.length === 0) {
      return 0;
    }

    const teamIdValues = teamIds.map(t => t.team_id);

    await this.db.deleteFrom('team_divisions').where('division_id', '=', this.divisionId).execute();
    const result = await this.db.deleteFrom('teams').where('id', 'in', teamIdValues).execute();

    return result.length;
  }
}

export class TeamsRepository {
  private readonly TEAMS_PER_PAGE = 200;

  constructor(
    private db: Kysely<KyselyDatabaseSchema>,
    private space: ObjectStorage
  ) {}

  byId(id: string): TeamSelector {
    return new TeamSelector(this.db, this.space, { type: 'id', value: id });
  }

  bySlug(slug: string): TeamSelector {
    return new TeamSelector(this.db, this.space, { type: 'slug', value: slug });
  }

  byDivisionId(divisionId: string): TeamsSelector {
    return new TeamsSelector(this.db, this.space, divisionId);
  }

  /** Each division with a team assignment gets an entry, even before ranking rounds exist. */
  async scheduledRoundsByDivision(teamId: string, divisionIds: string[]) {
    const schedules = new Map<string, Set<number>>();
    if (!divisionIds.length) return schedules;

    const rows = await this.db
      .selectFrom('robot_game_match_participants as p')
      .innerJoin('robot_game_matches as m', 'p.match_id', 'm.id')
      .select('m.division_id')
      .select(eb =>
        eb.case().when('m.stage', '=', 'RANKING').then(eb.ref('m.round')).end().as('rankingRound')
      )
      .where('p.team_id', '=', teamId)
      .where('m.division_id', 'in', divisionIds)
      .where('m.stage', '!=', 'TEST')
      .unionAll(
        this.db
          .selectFrom('judging_sessions')
          .select(['division_id', sql<null>`null`.as('rankingRound')])
          .where('team_id', '=', teamId)
          .where('division_id', 'in', divisionIds)
      )
      .unionAll(
        this.db
          .selectFrom('practice_tables_schedule')
          .select(['division_id', sql<null>`null`.as('rankingRound')])
          .where('team_id', '=', teamId)
          .where('division_id', 'in', divisionIds)
      )
      .execute();

    for (const { division_id, rankingRound } of rows) {
      const rounds = schedules.get(division_id) ?? new Set<number>();
      if (rankingRound != null) rounds.add(rankingRound);
      schedules.set(division_id, rounds);
    }
    return schedules;
  }

  private filteredTeams(region?: string, searchTerm?: string) {
    let query = this.db.selectFrom('teams');
    if (region) query = query.where('region', '=', region);
    if (searchTerm) query = query.where(teamSearchFilter(searchTerm));
    return query;
  }

  private orderedTeams(region?: string) {
    return this.filteredTeams(region).selectAll().orderBy('number', 'asc').orderBy('region', 'asc');
  }

  async getAll(region?: string): Promise<Team[]> {
    return this.orderedTeams(region).execute();
  }

  async getPage(page: number, region?: string): Promise<Team[]> {
    return this.orderedTeams(region)
      .offset((page - 1) * this.TEAMS_PER_PAGE)
      .limit(this.TEAMS_PER_PAGE)
      .execute();
  }

  private async countTeams(region?: string, searchTerm?: string): Promise<number> {
    const result = await this.filteredTeams(region, searchTerm)
      .select(eb => eb.fn.countAll().as('count'))
      .executeTakeFirstOrThrow();
    return Number(result.count);
  }

  private pageCount(totalCount: number) {
    return Math.ceil(totalCount / this.TEAMS_PER_PAGE);
  }

  async numberOfPages(region?: string): Promise<number> {
    return this.pageCount(await this.countTeams(region));
  }

  async list(options: { page?: number; region?: string; search?: string }) {
    const { page, region, search } = options;
    // Unpaged browsing returns all matches. Searches default to the first page.
    if (page === undefined && !search) {
      const teams = await this.getAll(region);
      return { teams, totalCount: teams.length, numberOfPages: this.pageCount(teams.length) };
    }

    const [teams, totalCount] = await Promise.all([
      search ? this.search(search, { page, region }) : this.getPage(page ?? 1, region),
      this.countTeams(region, search)
    ]);
    return { teams, totalCount, numberOfPages: this.pageCount(totalCount) };
  }

  async getRegions(): Promise<string[]> {
    const regions = await this.db
      .selectFrom('teams')
      .select('region')
      .distinct()
      .where('region', 'is not', null)
      .orderBy('region', 'asc')
      .execute();
    return regions.map(r => r.region).filter((r): r is string => !!r && r.trim() !== '');
  }

  async search(
    searchTerm: string,
    options: { page?: number; region?: string; limit?: number } = {}
  ): Promise<Team[]> {
    const { page, region, limit } = options;
    const effectiveLimit = limit ?? this.TEAMS_PER_PAGE;
    const term = escapeLike(searchTerm);

    let query = this.filteredTeams(region, searchTerm)
      .selectAll()
      .orderBy(
        eb =>
          eb
            .case()
            .when(sql<boolean>`name ILIKE ${term} ESCAPE '\\'`)
            .then(100)
            .when(sql<boolean>`CAST(number AS TEXT) = ${searchTerm}`)
            .then(95)
            .when(sql<boolean>`CAST(number AS TEXT) LIKE ${`${term}%`} ESCAPE '\\'`)
            .then(90)
            .when(sql<boolean>`name ILIKE ${`${term}%`} ESCAPE '\\'`)
            .then(80)
            .else(50)
            .end(),
        'desc'
      )
      .orderBy('number', 'asc')
      .orderBy('region', 'asc');

    if (page !== undefined) {
      query = query.offset((page - 1) * effectiveLimit);
    }

    const teams = await query.limit(effectiveLimit).execute();

    return teams;
  }

  async searchNumberOfPages(searchTerm: string, region?: string): Promise<number> {
    return this.pageCount(await this.countTeams(region, searchTerm));
  }

  async getAllWithActiveStatus(): Promise<Array<Team & { active: boolean }>> {
    const currentSeason = await this.db
      .selectFrom('seasons')
      .select('id')
      .where('start_date', '<=', new Date())
      .where('end_date', '>=', new Date())
      .executeTakeFirst();

    if (!currentSeason) {
      const teams = await this.getAll();
      return teams.map(team => ({ ...team, active: false }));
    }

    const activeTeamIds = await this.db
      .selectFrom('team_divisions')
      .innerJoin('divisions', 'team_divisions.division_id', 'divisions.id')
      .innerJoin('events', 'divisions.event_id', 'events.id')
      .select('team_divisions.team_id')
      .where('events.season_id', '=', currentSeason.id)
      .execute();

    const activeTeamIdSet = new Set(activeTeamIds.map(t => t.team_id));

    const teams = await this.getAll();
    return teams.map(team => ({
      ...team,
      active: activeTeamIdSet.has(team.id)
    }));
  }

  async create(team: InsertableTeam): Promise<Team> {
    const [createdTeam] = await this.db.insertInto('teams').values(team).returningAll().execute();
    return createdTeam;
  }

  async getAllUnregistered(): Promise<Team[]> {
    const teams = await this.db
      .selectFrom('teams')
      .leftJoin('team_divisions', 'teams.id', 'team_divisions.team_id')
      .selectAll('teams')
      .where('team_divisions.team_id', 'is', null)
      .orderBy('teams.number', 'asc')
      .execute();
    return teams;
  }

  async createMany(teams: InsertableTeam[]): Promise<Team[]> {
    const createdTeams = await this.db.insertInto('teams').values(teams).returningAll().execute();
    return createdTeams;
  }

  async upsertMany(teams: InsertableTeam[]): Promise<{ created: Team[]; updated: Team[] }> {
    if (teams.length === 0) {
      return { created: [], updated: [] };
    }

    const teamsWithRegion = teams.filter(
      team => team.number !== undefined && team.region !== undefined
    );

    if (teamsWithRegion.length === 0) {
      return { created: [], updated: [] };
    }

    const existingTeams = await this.db
      .selectFrom('teams')
      .selectAll()
      .where(eb => {
        const conditions = teamsWithRegion.map(team =>
          eb.and([
            eb('number', '=', team.number as number),
            eb('region', '=', team.region as string)
          ])
        );
        return eb.or(conditions);
      })
      .execute();

    const existingTeamSet = new Set(existingTeams.map(team => `${team.number}-${team.region}`));

    const teamsToCreate = teamsWithRegion.filter(
      team => !existingTeamSet.has(`${team.number}-${team.region}`)
    );
    const teamsToUpdate = teamsWithRegion.filter(team =>
      existingTeamSet.has(`${team.number}-${team.region}`)
    );

    const created: Team[] = [];
    const updated: Team[] = [];

    if (teamsToCreate.length > 0) {
      const createdTeams = await this.db
        .insertInto('teams')
        .values(teamsToCreate)
        .returningAll()
        .execute();
      created.push(...createdTeams);
    }

    for (const teamData of teamsToUpdate) {
      if (teamData.number === undefined || teamData.region === undefined) continue;

      const updateData: Partial<InsertableTeam> = {};

      if (teamData.name !== undefined) updateData.name = teamData.name;
      if (teamData.affiliation !== undefined) updateData.affiliation = teamData.affiliation;
      if (teamData.city !== undefined) updateData.city = teamData.city;
      if (teamData.coordinates !== undefined) updateData.coordinates = teamData.coordinates;
      if (teamData.logo_url !== undefined) updateData.logo_url = teamData.logo_url;

      if (Object.keys(updateData).length > 0) {
        const updatedTeam = await this.db
          .updateTable('teams')
          .set(updateData)
          .where('number', '=', teamData.number)
          .where('region', '=', teamData.region)
          .returningAll()
          .executeTakeFirst();

        if (updatedTeam) {
          updated.push(updatedTeam);
        }
      }
    }

    return { created, updated };
  }
}
