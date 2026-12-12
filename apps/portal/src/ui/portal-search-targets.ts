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

// Only a local competition route can become a return link in the practice tools.
export function competitionPath(path: string | null) {
  return path && /^\/event\/[\p{L}\d_-]+\/team\/[\p{L}\d_-]+$/u.test(path) ? path : undefined;
}
