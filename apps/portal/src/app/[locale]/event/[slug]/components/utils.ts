import { JudgingSession } from '@lems/types/api/portal';

export const groupSessionsByTime = (
  sessions: JudgingSession[],
  rooms: Array<{ id: string; name: string }>
) => {
  const slots = new Map<number, Map<string, JudgingSession['team']>>();

  for (const session of sessions) {
    const time = new Date(session.scheduledTime).getTime();
    const teams = slots.get(time) ?? new Map<string, JudgingSession['team']>();
    if (!teams.has(session.room.id)) teams.set(session.room.id, session.team);
    slots.set(time, teams);
  }

  return Array.from(slots)
    .sort(([a], [b]) => a - b)
    .map(([time, teams]) => ({
      time,
      rooms: rooms.map(({ id }) => ({ id, team: teams.get(id) ?? null }))
    }));
};
