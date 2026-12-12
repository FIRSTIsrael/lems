import type { Team } from '@lems/types/api/portal';

export type TodayEvent = NonNullable<Team['todayEvents']>[number];
export const minimumQueryLength = 2;

export function normalizeQuery(query: string) {
  return query.trim().replace(/^#\s*(\d+)$/, '$1');
}

export function teamHref(teamSlug: string, event?: Pick<TodayEvent, 'slug'>) {
  const team = encodeURIComponent(teamSlug);
  return event ? `/event/${encodeURIComponent(event.slug)}/team/${team}` : `/teams/${team}`;
}
