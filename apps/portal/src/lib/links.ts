import type { Team } from '@lems/types/api/portal';

export type TodayEvent = NonNullable<Team['todayEvents']>[number];
export type RecentTeam = { teamSlug: string; number: number; eventSlug: string };

export function eventPath(slug: string) {
  return `/event/${encodeURIComponent(slug)}`;
}

export function teamHref(teamSlug: string, event?: Pick<TodayEvent, 'slug'>) {
  const team = encodeURIComponent(teamSlug);
  return event ? `${eventPath(event.slug)}/team/${team}` : `/teams/${team}`;
}
