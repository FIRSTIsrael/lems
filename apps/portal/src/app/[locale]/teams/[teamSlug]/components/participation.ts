import type { TeamEventResult } from '@lems/types/api/portal';
import { eventDays } from '../../../../../ui/team-day-plan';

export const periods = ['today', 'upcoming', 'past'] as const;
export type Period = (typeof periods)[number];

export function groupEvents(events: TeamEventResult[], now: Date) {
  const groups: Record<Period, TeamEventResult[]> = { today: [], upcoming: [], past: [] };

  for (const event of events) {
    // Classify by calendar day at the venue, including each day of multi-day events.
    const { today, start, end } = eventDays(event.timezone, event.eventDate, event.endDate, now);
    const period = start > today ? 'upcoming' : end < today ? 'past' : 'today';
    groups[period].push(event);
  }

  const chronological = (a: TeamEventResult, b: TeamEventResult) =>
    Date.parse(a.eventDate) - Date.parse(b.eventDate);
  groups.today.sort(chronological);
  groups.upcoming.sort(chronological);
  groups.past.sort((a, b) => chronological(b, a));
  return groups;
}
