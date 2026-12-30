import type {
  ReplaceTeamBlocker,
  ReplaceTeamPreview,
  ReplaceTeamRequest
} from '@lems/types/api/admin';
import db from './database';

interface ReplaceTeamArgs {
  adminId: string;
  eventId: string;
  divisionId: string;
  request: ReplaceTeamRequest;
}

/**
 * Lists every reason the change is not allowed. An empty list means it can go ahead.
 * The incoming team either joins as a new team, or trades places from `swapDivisionId`.
 */
export async function getReplaceTeamPreview({
  adminId,
  eventId,
  divisionId,
  request
}: ReplaceTeamArgs): Promise<ReplaceTeamPreview> {
  const { outgoingTeamId, incomingTeamId, swapDivisionId } = request;
  const isSwap = swapDivisionId !== null;

  const blocked = (blocker: ReplaceTeamBlocker): ReplaceTeamPreview => ({ blockers: [blocker] });

  if (outgoingTeamId === incomingTeamId || swapDivisionId === divisionId) {
    return blocked({ code: 'same-team', teamId: null });
  }

  const swapDivision = isSwap ? await db.divisions.byId(swapDivisionId).get() : null;
  if (isSwap && !swapDivision) {
    return blocked({ code: 'not-registered', teamId: incomingTeamId });
  }

  // Checked before reading anything else, so that nothing about the other event is revealed
  const otherEventId =
    swapDivision && swapDivision.event_id !== eventId ? swapDivision.event_id : null;
  if (otherEventId && !(await db.admins.byId(adminId).isAssignedToEvent(otherEventId))) {
    return blocked({ code: 'not-assigned', teamId: null });
  }

  for (const teamId of [outgoingTeamId, incomingTeamId]) {
    if (!(await db.teams.byId(teamId).get())) {
      return blocked({ code: 'team-not-found', teamId });
    }
  }

  const blockers: ReplaceTeamBlocker[] = [];

  const division = await db.divisions.byId(divisionId).get();
  if (!division?.has_schedule || (swapDivision && !swapDivision.has_schedule)) {
    blockers.push({ code: 'no-schedule', teamId: null });
  }

  const eventIds = otherEventId ? [eventId, otherEventId] : [eventId];
  const settings = await Promise.all(eventIds.map(id => db.events.byId(id).getSettings()));
  if (settings.some(eventSettings => eventSettings?.completed)) {
    blockers.push({ code: 'event-completed', teamId: null });
  }

  // Teams swapping within one event are already registered in it
  const isSameEventSwap = isSwap && !otherEventId;
  if (!isSameEventSwap && (await db.teams.byId(incomingTeamId).isInEvent(eventId))) {
    blockers.push({ code: 'already-in-event', teamId: incomingTeamId });
  }
  if (otherEventId && (await db.teams.byId(outgoingTeamId).isInEvent(otherEventId))) {
    blockers.push({ code: 'already-in-event', teamId: outgoingTeamId });
  }

  const checkLeaving = async (teamId: string, leavingDivisionId: string) => {
    const startedReasons = await db.teamTransfers.getStartedReasons(teamId, leavingDivisionId);
    if (!startedReasons) {
      blockers.push({ code: 'not-registered', teamId });
    } else if (startedReasons.length > 0) {
      blockers.push({ code: 'started-competing', teamId });
    }
  };
  const checkJoining = async (teamId: string, joiningDivisionId: string) => {
    if (await db.teamTransfers.hasRecords(teamId, joiningDivisionId)) {
      blockers.push({ code: 'existing-records', teamId });
    }
  };

  await checkLeaving(outgoingTeamId, divisionId);
  if (isSwap) await checkLeaving(incomingTeamId, swapDivisionId);
  await checkJoining(incomingTeamId, divisionId);
  if (isSwap) await checkJoining(outgoingTeamId, swapDivisionId);

  return { blockers };
}
