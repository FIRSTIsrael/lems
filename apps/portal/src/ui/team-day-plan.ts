import type {
  AgendaEvent,
  TeamAtEventData,
  TeamJudgingSession,
  TeamRobotGameMatch,
  TeamRobotPerformance
} from '@lems/types/api/portal';
import type { TableSide } from '@lems/shared/utils';

interface PracticeAssignment {
  id: string;
  tableNumber: number;
  side?: TableSide | null;
  startTime: string;
  endTime: string;
}

export interface TeamActivities {
  matches: TeamRobotGameMatch[];
  session: TeamJudgingSession | null;
  agenda: AgendaEvent[];
  practiceAssignments: PracticeAssignment[];
}

export type Activity = { key: string; time: number; earlier: boolean } & (
  | { kind: 'match'; match: TeamRobotGameMatch }
  | { kind: 'judging'; room: string }
  | { kind: 'practice'; assignment: PracticeAssignment }
  | { kind: 'agenda'; title: string; location: string | null }
);

export function matchForRound(
  matches: TeamRobotGameMatch[],
  performance: TeamRobotPerformance,
  round: number
) {
  if (!performance.stage) return undefined;
  return matches.find(match => match.stage === performance.stage && match.round === round);
}

// The event sequence number and the team's round number are different identifiers.
// A score only establishes completion for its own stage and round.
function hasScore(match: TeamRobotGameMatch, performance?: TeamRobotPerformance) {
  return performance?.stage === match.stage && performance.scores[match.round - 1] != null;
}

// Compare YYYY-MM-DD in the venue's time zone, including both days of a multi-day event.
export function eventDays(
  timezone: string,
  startDate: Date | string,
  endDate: Date | string,
  now: number | Date
) {
  const day = new Intl.DateTimeFormat('sv-SE', { timeZone: timezone });
  return {
    day,
    today: day.format(now),
    start: day.format(new Date(startDate)),
    end: day.format(new Date(endDate))
  };
}

export function planTeamDay(
  event: TeamAtEventData['event'],
  now: number,
  activities?: TeamActivities,
  performance?: TeamRobotPerformance
) {
  const { day, today, start, end } = eventDays(event.timezone, event.startDate, event.endDate, now);
  const multiDay = start !== end;
  const ended = event.completed || event.published || end < today;
  const upcoming = !ended && today < start;
  const matches = (activities?.matches ?? []).filter(m => m.stage !== 'TEST');
  const entries: Activity[] = [];
  for (const match of matches) {
    const time = new Date(match.scheduledTime).getTime();
    const earlier =
      ended ||
      match.status === 'completed' ||
      hasScore(match, performance) ||
      (match.status !== 'in-progress' &&
        (day.format(time) < today || (!match.status && time < now)));
    entries.push({ kind: 'match', key: 'match-' + match.id, time, earlier, match });
  }
  const session = activities?.session;
  if (session) {
    const time = new Date(session.scheduledTime).getTime();
    entries.push({
      kind: 'judging',
      key: 'judging-' + session.id,
      time,
      room: session.room.name,
      earlier:
        ended || session.status === 'completed' || (time < now && session.status !== 'in-progress')
    });
  }
  for (const assignment of activities?.practiceAssignments ?? []) {
    entries.push({
      kind: 'practice',
      key: 'practice-' + assignment.id,
      time: new Date(assignment.startTime).getTime(),
      assignment,
      earlier: ended || new Date(assignment.endTime).getTime() <= now
    });
  }
  for (const item of activities?.agenda ?? []) {
    const time = new Date(item.startTime).getTime();
    entries.push({
      kind: 'agenda',
      key: 'agenda-' + item.id,
      time,
      title: item.title,
      location: item.location,
      earlier: ended || time < now
    });
  }
  entries.sort((a, b) => a.time - b.time);
  // Agenda items belong in the timeline. Only a team's assignments need a destination.
  const pending = entries.filter(
    (entry): entry is Exclude<Activity, { kind: 'agenda' }> =>
      !entry.earlier && entry.kind !== 'agenda'
  );
  const liveMatch = pending.find(
    entry => entry.kind === 'match' && entry.match.status === 'in-progress'
  );
  // A live signal takes precedence over older slots whose scores haven't arrived yet.
  if (liveMatch) {
    for (const entry of pending) {
      if (entry.kind === 'match' && entry.time < liveMatch.time) entry.earlier = true;
    }
  }
  const next =
    liveMatch ??
    pending.find(entry => entry.kind === 'match' && entry.time <= now) ??
    pending.find(entry => entry.kind === 'judging' && session?.status === 'in-progress') ??
    pending[0];
  const later = entries.filter(entry => !entry.earlier && entry !== next);
  const laterToday =
    later.length > 0 && later.every(entry => entry.time > now && day.format(entry.time) === today);
  const earlier = entries.filter(entry => entry.earlier);
  return {
    ended,
    upcoming,
    multiDay,
    matches,
    entries,
    next,
    later,
    laterToday,
    earlier,
    today,
    day
  };
}

export type TeamDayPlan = ReturnType<typeof planTeamDay>;
