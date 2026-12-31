import { Kysely, sql } from 'kysely';
import { Db as MongoDb, ObjectId } from 'mongodb';
import { KyselyDatabaseSchema } from '../schema/kysely';
import { Rubric } from '../schema/documents/rubric';
import { Scoresheet } from '../schema/documents/scoresheet';

export interface TeamTransfer {
  divisionId: string;
  outgoingTeamId: string;
  incomingTeamId: string;
}

export interface TeamTransferConflict {
  code: 'not-registered' | 'already-in-event' | 'started-competing' | 'existing-records';
  teamId: string;
}

export class TeamTransferConflictError extends Error {
  constructor(public conflicts: TeamTransferConflict[]) {
    super(`Cannot transfer: ${conflicts.map(c => `${c.code} (team ${c.teamId})`).join(', ')}`);
    this.name = 'TeamTransferConflictError';
  }
}

/** One direction of a transfer: `from` hands everything it holds in the division to `to`. */
interface Handover {
  divisionId: string;
  from: string;
  to: string;
  /** The division `to` gives up in return when swapping, null when it joins as a new team. */
  leaves: string | null;
}

/**
 * A team already in the event trades places with the outgoing team, any other team joins as new.
 * A team in the same division is left to the regular schedule swap, and reported as already in the event.
 */
const toHandovers = (transfer: TeamTransfer, swapDivisionId: string | null): Handover[] => {
  const { divisionId, outgoingTeamId, incomingTeamId } = transfer;
  const isSwap = swapDivisionId !== null && swapDivisionId !== divisionId;
  const handover = {
    divisionId,
    from: outgoingTeamId,
    to: incomingTeamId,
    leaves: isSwap ? swapDivisionId : null
  };
  if (!isSwap) return [handover];
  return [
    handover,
    { divisionId: swapDivisionId, from: incomingTeamId, to: outgoingTeamId, leaves: divisionId }
  ];
};

interface MovedForms {
  collection: FormCollection;
  ids: ObjectId[];
  from: string;
}

const FORM_COLLECTIONS = ['rubrics', 'scoresheets'] as const;
type FormCollection = (typeof FORM_COLLECTIONS)[number];

/** `$eq` makes MongoDB treat the ids as plain values, never as query operators. */
const formsOf = (teamId: string, divisionId: string) => ({
  teamId: { $eq: teamId },
  divisionId: { $eq: divisionId }
});

export class TeamTransfersRepository {
  constructor(
    private db: Kysely<KyselyDatabaseSchema>,
    private mongo: MongoDb
  ) {}

  /** Every reason the transfer is not allowed. An empty list means both teams are eligible. */
  async findConflicts(transfer: TeamTransfer): Promise<TeamTransferConflict[]> {
    const swapDivisionId = await this.readSwapDivision(this.db, transfer);
    return this.readConflicts(this.db, toHandovers(transfer, swapDivisionId));
  }

  /** The incoming team's division in the event, null when it would join as a new team. */
  async findSwapDivision(transfer: TeamTransfer): Promise<string | null> {
    return this.readSwapDivision(this.db, transfer);
  }

  /**
   * Hands the outgoing team's registration, schedule slots and blank forms to the incoming team.
   * When the incoming team is already in the event, the outgoing team takes its place in return.
   *
   * PostgreSQL changes share one transaction. MongoDB changes run last and are undone if anything
   * fails, since the two databases cannot share a transaction.
   *
   * @throws {TeamTransferConflictError} If either team is not eligible. Nothing is changed.
   */
  async transfer(transfer: TeamTransfer): Promise<void> {
    const movedForms: MovedForms[] = [];
    try {
      await this.db.transaction().execute(async trx => {
        await this.lockTeams(trx, [transfer.outgoingTeamId, transfer.incomingTeamId]);
        const swapDivisionId = await this.readSwapDivision(trx, transfer);
        const handovers = toHandovers(transfer, swapDivisionId);
        await this.lockSchedules(trx, handovers);
        const conflicts = await this.readConflicts(trx, handovers);
        if (conflicts.length > 0) throw new TeamTransferConflictError(conflicts);

        await this.moveRegistrationsAndSlots(trx, handovers);

        for (const handover of handovers) {
          for (const collection of FORM_COLLECTIONS) {
            await this.moveForms(collection, handover, movedForms);
          }
        }
      });
    } catch (error) {
      await this.restoreForms(movedForms);
      throw error;
    }
  }

  private forms(name: FormCollection) {
    return this.mongo.collection<Rubric | Scoresheet>(name);
  }

  private async readSwapDivision(
    db: Kysely<KyselyDatabaseSchema>,
    { divisionId, incomingTeamId }: TeamTransfer
  ): Promise<string | null> {
    const registration = await db
      .selectFrom('team_divisions')
      .innerJoin('divisions', 'divisions.id', 'team_divisions.division_id')
      .select('divisions.id')
      .where('team_divisions.team_id', '=', incomingTeamId)
      .where('divisions.event_id', '=', eb =>
        eb.selectFrom('divisions as d').select('d.event_id').where('d.id', '=', divisionId)
      )
      .executeTakeFirst();
    return registration?.id ?? null;
  }

  private async readConflicts(
    db: Kysely<KyselyDatabaseSchema>,
    handovers: Handover[]
  ): Promise<TeamTransferConflict[]> {
    const conflicts: TeamTransferConflict[] = [];

    for (const { divisionId, from, to, leaves } of handovers) {
      const registration = await db
        .selectFrom('team_divisions')
        .select(['arrived', 'disqualified'])
        .where('team_id', '=', from)
        .where('division_id', '=', divisionId)
        .executeTakeFirst();
      if (!registration) {
        conflicts.push({ code: 'not-registered', teamId: from });
      } else if (
        registration.arrived ||
        registration.disqualified ||
        (await this.hasActivity(db, from, divisionId))
      ) {
        conflicts.push({ code: 'started-competing', teamId: from });
      }

      // The joining team may only be in this event through the division it is leaving
      const registrations = await db
        .selectFrom('team_divisions')
        .innerJoin('divisions', 'divisions.id', 'team_divisions.division_id')
        .select('divisions.id')
        .where('team_divisions.team_id', '=', to)
        .where('divisions.event_id', '=', eb =>
          eb.selectFrom('divisions as d').select('d.event_id').where('d.id', '=', divisionId)
        )
        .execute();
      if (registrations.some(division => division.id !== leaves)) {
        conflicts.push({ code: 'already-in-event', teamId: to });
      }

      const leftovers = await Promise.all(
        FORM_COLLECTIONS.map(name => this.forms(name).findOne(formsOf(to, divisionId)))
      );
      if (leftovers.some(form => form !== null)) {
        conflicts.push({ code: 'existing-records', teamId: to });
      }
    }

    return conflicts;
  }

  /** Whether the team was called, scored, or considered for an award in the division. */
  private async hasActivity(
    db: Kysely<KyselyDatabaseSchema>,
    teamId: string,
    divisionId: string
  ): Promise<boolean> {
    const division = await db
      .selectFrom('divisions')
      .select('state')
      .where('id', '=', divisionId)
      .executeTakeFirst();
    // `field` is missing when the state column still holds its empty default
    const loadedMatchId = division?.state.field?.loadedMatch ?? null;

    const sessions = await db
      .selectFrom('judging_sessions')
      .select(['status', 'called', 'queued', 'start_time'])
      .where('team_id', '=', teamId)
      .where('division_id', '=', divisionId)
      .execute();

    const matches = await db
      .selectFrom('robot_game_match_participants as p')
      .innerJoin('robot_game_matches as m', 'm.id', 'p.match_id')
      .select(['m.id', 'm.status', 'p.queued', 'p.present', 'p.ready'])
      .where('p.team_id', '=', teamId)
      .where('m.division_id', '=', divisionId)
      .where('m.stage', '!=', 'TEST')
      .execute();

    const picklist = await db
      .selectFrom('judging_deliberations')
      .select('id')
      .where('division_id', '=', divisionId)
      .where(sql<boolean>`${teamId} = ANY(picklist)`)
      .executeTakeFirst();

    const finalDeliberation = await db
      .selectFrom('final_deliberations')
      .select(['awards', 'stage_data'])
      .where('division_id', '=', divisionId)
      .executeTakeFirst();

    const award = await db
      .selectFrom('awards')
      .select('id')
      .where('division_id', '=', divisionId)
      .where('winner_id', '=', teamId)
      .executeTakeFirst();

    const [rubric, scoresheet] = await Promise.all([
      this.forms('rubrics').findOne({ ...formsOf(teamId, divisionId), status: { $ne: 'empty' } }),
      this.forms('scoresheets').findOne({
        ...formsOf(teamId, divisionId),
        $or: [{ status: { $ne: 'empty' } }, { escalated: true }]
      })
    ]);

    return (
      sessions.some(s => s.status !== 'not-started' || s.called || s.queued || s.start_time) ||
      matches.some(
        m =>
          m.id === loadedMatchId || m.status !== 'not-started' || m.queued || m.present || m.ready
      ) ||
      rubric !== null ||
      scoresheet !== null ||
      picklist !== undefined ||
      JSON.stringify(finalDeliberation ?? {}).includes(teamId) ||
      award !== undefined
    );
  }

  /**
   * Holds the teams and their registrations until the transaction ends. Locking the team rows
   * first serializes transfers and new registrations that involve the same team.
   */
  private async lockTeams(trx: Kysely<KyselyDatabaseSchema>, teamIds: string[]) {
    await trx
      .selectFrom('teams')
      .select('id')
      .where('id', 'in', teamIds)
      .orderBy('id')
      .forUpdate()
      .execute();
    await trx
      .selectFrom('team_divisions')
      .select('pk')
      .where('team_id', 'in', teamIds)
      .orderBy('pk')
      .forUpdate()
      .execute();
  }

  /** Holds the rest of what the eligibility checks read until the transaction ends. */
  private async lockSchedules(trx: Kysely<KyselyDatabaseSchema>, handovers: Handover[]) {
    const teamIds = [handovers[0].from, handovers[0].to];
    const divisionIds = handovers.map(handover => handover.divisionId);

    // Loading a match on the field updates its division
    await trx
      .selectFrom('divisions')
      .select('pk')
      .where('id', 'in', divisionIds)
      .orderBy('pk')
      .forNoKeyUpdate()
      .execute();
    await trx
      .selectFrom('judging_sessions')
      .select('pk')
      .where('team_id', 'in', teamIds)
      .where('division_id', 'in', divisionIds)
      .orderBy('pk')
      .forUpdate()
      .execute();
    await trx
      .selectFrom('robot_game_match_participants as p')
      .innerJoin('robot_game_matches as m', 'm.id', 'p.match_id')
      .select('p.pk')
      .where('p.team_id', 'in', teamIds)
      .where('m.division_id', 'in', divisionIds)
      .orderBy('m.pk')
      .orderBy('p.pk')
      .forUpdate()
      .execute();
  }

  /** Database triggers require a team to be registered in a division before it can hold slots. */
  private async moveRegistrationsAndSlots(
    trx: Kysely<KyselyDatabaseSchema>,
    handovers: Handover[]
  ) {
    for (const { divisionId, to, leaves } of handovers) {
      // The profile document follows a swapped team, and a new team starts without one
      const current = leaves
        ? await trx
            .selectFrom('team_divisions')
            .select('profile_document_url')
            .where('team_id', '=', to)
            .where('division_id', '=', leaves)
            .executeTakeFirst()
        : undefined;
      await trx
        .insertInto('team_divisions')
        .values({
          team_id: to,
          division_id: divisionId,
          profile_document_url: current?.profile_document_url ?? null
        })
        .execute();
    }

    for (const { divisionId, from, to } of handovers) {
      await trx
        .updateTable('judging_sessions')
        .set({ team_id: to })
        .where('team_id', '=', from)
        .where('division_id', '=', divisionId)
        .execute();
      await trx
        .updateTable('robot_game_match_participants')
        .set({ team_id: to })
        .where('team_id', '=', from)
        .where('match_id', 'in', eb =>
          eb.selectFrom('robot_game_matches').select('id').where('division_id', '=', divisionId)
        )
        .execute();
      await trx
        .updateTable('practice_tables_schedule')
        .set({ team_id: to })
        .where('team_id', '=', from)
        .where('division_id', '=', divisionId)
        .execute();
      await trx
        .deleteFrom('team_divisions')
        .where('team_id', '=', from)
        .where('division_id', '=', divisionId)
        .execute();
    }
  }

  private async moveForms(
    collection: FormCollection,
    { divisionId, from, to }: Handover,
    movedForms: MovedForms[]
  ) {
    const forms = await this.forms(collection)
      .find(formsOf(from, divisionId))
      .project<{ _id: ObjectId }>({ _id: 1 })
      .toArray();
    if (forms.length === 0) return;

    const ids = forms.map(form => form._id);
    movedForms.push({ collection, ids, from });
    const result = await this.forms(collection).updateMany(
      { _id: { $in: ids }, status: 'empty' },
      { $set: { teamId: to } }
    );
    // A form was filled in after the eligibility check
    if (result.matchedCount !== ids.length) {
      throw new TeamTransferConflictError([{ code: 'started-competing', teamId: from }]);
    }
  }

  private async restoreForms(movedForms: MovedForms[]) {
    for (const { collection, ids, from } of movedForms) {
      try {
        await this.forms(collection).updateMany({ _id: { $in: ids } }, { $set: { teamId: from } });
      } catch (error) {
        console.error(
          `Failed to restore ${collection} [${ids.join(', ')}] to team ${from} after a failed transfer:`,
          error
        );
      }
    }
  }
}
