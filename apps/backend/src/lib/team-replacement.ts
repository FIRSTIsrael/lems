import type { ReplaceTeamBlocker, ReplaceTeamRequest } from '@lems/types/api/admin';
import type { AdminDivisionRequest } from '../types/express';
import db from './database';

/** Whether the request names a division to swap with that is not in the event. */
export async function isSwapOutsideEvent(
  eventId: string,
  { swapDivisionId }: ReplaceTeamRequest
): Promise<boolean> {
  if (!swapDivisionId) return false;
  const division = await db.divisions.byId(swapDivisionId).get();
  return division?.event_id !== eventId;
}

/**
 * Lists every reason the change is not allowed. An empty list means it can go ahead.
 * The incoming team either joins as a new team, or trades places from `swapDivisionId`,
 * another division of the same event.
 */
export async function getReplaceTeamBlockers(
  { eventId, divisionId }: Pick<AdminDivisionRequest, 'eventId' | 'divisionId'>,
  request: ReplaceTeamRequest
): Promise<ReplaceTeamBlocker[]> {
  const divisionIds = [divisionId, request.swapDivisionId].filter(id => id !== null);
  const divisions = await Promise.all(divisionIds.map(id => db.divisions.byId(id).get()));

  const blockers: ReplaceTeamBlocker[] = [];

  if (divisions.some(division => !division?.has_schedule)) {
    blockers.push({ code: 'no-schedule', teamId: null });
  }

  const settings = await db.events.byId(eventId).getSettings();
  if (settings?.completed) {
    blockers.push({ code: 'event-completed', teamId: null });
  }

  const conflicts = await db.teamTransfers.findConflicts({ divisionId, ...request });
  return [...blockers, ...conflicts];
}
