import { Kysely, sql } from 'kysely';
import { Db as MongoDb, ObjectId } from 'mongodb';
import { KyselyDatabaseSchema } from '../schema/kysely';
import { Rubric } from '../schema/documents/rubric';
import { Scoresheet } from '../schema/documents/scoresheet';

export type StartedReason =
  | 'arrived'
  | 'disqualified'
  | 'judging'
  | 'match'
  | 'rubric'
  | 'scoresheet'
  | 'deliberation'
  | 'award';

/** What a team holds in a division, and any signs that it already started competing there. */
export interface TeamFootprint {
  judgingSession: { scheduledTime: Date; roomName: string } | null;
  matchCount: number;
  practiceSlotCount: number;
  startedReasons: StartedReason[];
}

export interface TeamTransfer {
  divisionId: string;
  outgoingTeamId: string;
  incomingTeamId: string;
  /** The incoming team's current division when swapping, null when replacing. */
  swapDivisionId: string | null;
}

export type TeamTransferConflictCode =
  'not-registered' | 'already-in-event' | 'started-competing' | 'existing-records';

export class TeamTransferConflictError extends Error {
  constructor(
    public code: TeamTransferConflictCode,
    public teamId: string
  ) {
    super(`Cannot transfer team ${teamId}: ${code}`);
    this.name = 'TeamTransferConflictError';
  }
}

/** One direction of a transfer: `from` hands everything it holds in the division to `to`. */
interface Handover {
  divisionId: string;
  from: string;
  to: string;
}

interface MovedForms {
  collection: FormCollection;
  ids: ObjectId[];
  from: string;
}

const FORM_COLLECTIONS = ['rubrics', 'scoresheets'] as const;
type FormCollection = (typeof FORM_COLLECTIONS)[number];

export class TeamTransfersRepository {
  constructor(
    private db: Kysely<KyselyDatabaseSchema>,
    private mongo: MongoDb
  ) {}

  /** Returns null if the team is not registered in the division. */
  async getFootprint(teamId: string, divisionId: string): Promise<TeamFootprint | null> {
    return this.readFootprint(this.db, teamId, divisionId);
  }

  /** Whether any rubric or scoresheet exists for the team in the division, blank or not. */
  async hasRecords(teamId: string, divisionId: string): Promise<boolean> {
    const found = await Promise.all(
      FORM_COLLECTIONS.map(name => this.forms(name).findOne({ teamId, divisionId }))
    );
    return found.some(form => form !== null);
  }

  /**
   * Hands the outgoing team's registration, schedule slots and blank forms to the incoming team.
   * When swapping, the outgoing team takes the incoming team's place in return.
   *
   * PostgreSQL changes share one transaction. MongoDB changes run last and are undone if anything
   * fails, since the two databases cannot share a transaction.
   *
   * @throws {TeamTransferConflictError} If either team is not eligible. Nothing is changed.
   */
  async transfer(transfer: TeamTransfer): Promise<void> {
    const { divisionId, outgoingTeamId, incomingTeamId, swapDivisionId } = transfer;
    const handovers: Handover[] = [{ divisionId, from: outgoingTeamId, to: incomingTeamId }];
    if (swapDivisionId) {
      handovers.push({ divisionId: swapDivisionId, from: incomingTeamId, to: outgoingTeamId });
    }

    const movedForms: MovedForms[] = [];
    try {
      await this.db.transaction().execute(async trx => {
        await this.lockTeams(trx, handovers);
        for (const handover of handovers) await this.assertEligible(trx, handover, handovers);

        await this.moveRegistrationsAndSlots(trx, handovers, swapDivisionId !== null);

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

  private async readFootprint(
    db: Kysely<KyselyDatabaseSchema>,
    teamId: string,
    divisionId: string
  ): Promise<TeamFootprint | null> {
    const registration = await db
      .selectFrom('team_divisions')
      .select(['arrived', 'disqualified'])
      .where('team_id', '=', teamId)
      .where('division_id', '=', divisionId)
      .executeTakeFirst();
    if (!registration) return null;

    const division = await db
      .selectFrom('divisions')
      .select('state')
      .where('id', '=', divisionId)
      .executeTakeFirst();
    // `field` is missing when the state column still holds its empty default
    const loadedMatchId = division?.state.field?.loadedMatch ?? null;

    const sessions = await db
      .selectFrom('judging_sessions as s')
      .innerJoin('judging_rooms as r', 'r.id', 's.room_id')
      .select(['s.scheduled_time', 's.status', 's.called', 's.queued', 's.start_time', 'r.name'])
      .where('s.team_id', '=', teamId)
      .where('s.division_id', '=', divisionId)
      .orderBy('s.scheduled_time', 'asc')
      .execute();

    const matches = await db
      .selectFrom('robot_game_match_participants as p')
      .innerJoin('robot_game_matches as m', 'm.id', 'p.match_id')
      .select(['m.id', 'm.status', 'p.queued', 'p.present', 'p.ready'])
      .where('p.team_id', '=', teamId)
      .where('m.division_id', '=', divisionId)
      .where('m.stage', '!=', 'TEST')
      .execute();

    const practiceSlots = await db
      .selectFrom('practice_tables_schedule')
      .select('id')
      .where('team_id', '=', teamId)
      .where('division_id', '=', divisionId)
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
      this.forms('rubrics').findOne({ teamId, divisionId, status: { $ne: 'empty' } }),
      this.forms('scoresheets').findOne({
        teamId,
        divisionId,
        $or: [{ status: { $ne: 'empty' } }, { escalated: true }]
      })
    ]);

    const started: Record<StartedReason, boolean> = {
      arrived: registration.arrived,
      disqualified: registration.disqualified,
      judging: sessions.some(
        s => s.status !== 'not-started' || !!s.called || !!s.queued || !!s.start_time
      ),
      match: matches.some(
        m =>
          m.id === loadedMatchId ||
          m.status !== 'not-started' ||
          !!m.queued ||
          !!m.present ||
          !!m.ready
      ),
      rubric: rubric !== null,
      scoresheet: scoresheet !== null,
      deliberation: !!picklist || JSON.stringify(finalDeliberation ?? {}).includes(teamId),
      award: !!award
    };

    return {
      judgingSession: sessions[0]
        ? { scheduledTime: sessions[0].scheduled_time, roomName: sessions[0].name }
        : null,
      matchCount: matches.length,
      practiceSlotCount: practiceSlots.length,
      startedReasons: (Object.keys(started) as StartedReason[]).filter(reason => started[reason])
    };
  }

  /**
   * Holds everything the eligibility checks read until the transaction ends. Locking the team rows
   * first serializes transfers and new registrations that involve the same team.
   */
  private async lockTeams(trx: Kysely<KyselyDatabaseSchema>, handovers: Handover[]) {
    const teamIds = [handovers[0].from, handovers[0].to];
    const divisionIds = handovers.map(handover => handover.divisionId);

    await trx
      .selectFrom('teams')
      .select('id')
      .where('id', 'in', teamIds)
      .orderBy('id')
      .forUpdate()
      .execute();
    // Loading a match on the field updates its division
    await trx
      .selectFrom('divisions')
      .select('pk')
      .where('id', 'in', divisionIds)
      .orderBy('pk')
      .forNoKeyUpdate()
      .execute();
    await trx
      .selectFrom('team_divisions')
      .select('pk')
      .where('team_id', 'in', teamIds)
      .orderBy('pk')
      .forUpdate()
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

  private async assertEligible(
    trx: Kysely<KyselyDatabaseSchema>,
    { divisionId, from, to }: Handover,
    handovers: Handover[]
  ) {
    const footprint = await this.readFootprint(trx, from, divisionId);
    if (!footprint) throw new TeamTransferConflictError('not-registered', from);
    if (footprint.startedReasons.length > 0) {
      throw new TeamTransferConflictError('started-competing', from);
    }

    // The joining team may only be in this event through the division it is leaving
    const otherRegistration = await trx
      .selectFrom('team_divisions')
      .innerJoin('divisions', 'divisions.id', 'team_divisions.division_id')
      .select('divisions.id')
      .where('team_divisions.team_id', '=', to)
      .where('divisions.event_id', '=', eb =>
        eb.selectFrom('divisions as d').select('d.event_id').where('d.id', '=', divisionId)
      )
      .execute();
    const leaving = handovers.find(handover => handover.from === to)?.divisionId;
    if (otherRegistration.some(division => division.id !== leaving)) {
      throw new TeamTransferConflictError('already-in-event', to);
    }

    if (await this.hasRecords(to, divisionId)) {
      throw new TeamTransferConflictError('existing-records', to);
    }
  }

  /** Database triggers require a team to be registered in a division before it can hold slots. */
  private async moveRegistrationsAndSlots(
    trx: Kysely<KyselyDatabaseSchema>,
    handovers: Handover[],
    isSwap: boolean
  ) {
    for (const { divisionId, to } of handovers) {
      const leaving = handovers.find(handover => handover.from === to);
      const current =
        isSwap && leaving
          ? await trx
              .selectFrom('team_divisions')
              .select('profile_document_url')
              .where('team_id', '=', to)
              .where('division_id', '=', leaving.divisionId)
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
      .find({ teamId: from, divisionId })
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
      throw new TeamTransferConflictError('started-competing', from);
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
