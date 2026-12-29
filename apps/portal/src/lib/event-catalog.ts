import type { EventSummary } from '@lems/types/api/portal';

export type CatalogEvent = Pick<
  EventSummary,
  | 'slug'
  | 'status'
  | 'name'
  | 'startDate'
  | 'endDate'
  | 'timezone'
  | 'location'
  | 'teamsRegistered'
  | 'published'
  | 'official'
  | 'region'
  | 'futureEdition'
>;

// Status uses the event's local day and completion flag, as determined by the API.
export function groupByPeriod(events: CatalogEvent[]) {
  const chronological = (a: CatalogEvent, b: CatalogEvent) =>
    new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
  const today = events.filter(e => e.status === 'active').sort(chronological);
  const upcoming = events.filter(e => e.status === 'upcoming').sort(chronological);
  const past = events
    .filter(e => e.status === 'past')
    .sort((a, b) => new Date(b.endDate).getTime() - new Date(a.endDate).getTime());
  return { today, upcoming, past };
}
