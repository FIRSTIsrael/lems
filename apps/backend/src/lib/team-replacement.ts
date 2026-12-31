import type { ReplaceTeamBlocker } from '@lems/types/api/admin';
import type { TeamTransfer } from '@lems/database';
import db from './database';

/**
 * Lists every reason the change is not allowed. An empty list means it can go ahead.
 * The incoming team either joins as a new team, or trades places from its division in this event.
 */
export async function getReplaceTeamBlockers(
  eventId: string,
  transfer: TeamTransfer
): Promise<ReplaceTeamBlocker[]> {
  const swapDivisionId = await db.teamTransfers.findSwapDivision(transfer);
  const divisionIds = [transfer.divisionId, swapDivisionId].filter(id => id !== null);
  const divisions = await Promise.all(divisionIds.map(id => db.divisions.byId(id).get()));

  const blockers: ReplaceTeamBlocker[] = [];

  if (divisions.some(division => !division?.has_schedule)) {
    blockers.push({ code: 'no-schedule', teamId: null });
  }

  const settings = await db.events.byId(eventId).getSettings();
  if (settings?.completed) {
    blockers.push({ code: 'event-completed', teamId: null });
  }

  const conflicts = await db.teamTransfers.findConflicts(transfer);
  return [...blockers, ...conflicts];
}
