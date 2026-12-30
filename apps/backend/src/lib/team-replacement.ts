import type { ReplaceTeamBlocker, ReplaceTeamRequest } from '@lems/types/api/admin';
import type { AdminDivisionRequest } from '../types/express';
import db from './database';

/**
 * Lists every reason the change is not allowed. An empty list means it can go ahead.
 * The incoming team either joins as a new team, or trades places from `swapDivisionId`.
 */
export async function getReplaceTeamBlockers(
  { userId, eventId, divisionId }: Pick<AdminDivisionRequest, 'userId' | 'eventId' | 'divisionId'>,
  request: ReplaceTeamRequest
): Promise<ReplaceTeamBlocker[]> {
  const divisionIds = [divisionId, request.swapDivisionId].filter(id => id !== null);
  const divisions = await Promise.all(divisionIds.map(id => db.divisions.byId(id).get()));

  // Checked before reading anything else, so that nothing about the other event is revealed
  const otherEventId = divisions.find(d => d && d.event_id !== eventId)?.event_id;
  if (otherEventId && !(await db.admins.byId(userId).isAssignedToEvent(otherEventId))) {
    return [{ code: 'not-assigned', teamId: null }];
  }

  const blockers: ReplaceTeamBlocker[] = [];

  if (divisions.some(division => !division?.has_schedule)) {
    blockers.push({ code: 'no-schedule', teamId: null });
  }

  const eventIds = otherEventId ? [eventId, otherEventId] : [eventId];
  const settings = await Promise.all(eventIds.map(id => db.events.byId(id).getSettings()));
  if (settings.some(eventSettings => eventSettings?.completed)) {
    blockers.push({ code: 'event-completed', teamId: null });
  }

  const conflicts = await db.teamTransfers.findConflicts({ divisionId, ...request });
  return [...blockers, ...conflicts];
}
