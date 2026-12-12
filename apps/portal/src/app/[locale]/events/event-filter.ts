import type { EventSummary } from '@lems/types/api/portal';

export enum EventFilter {
  ALL = 1,
  ACTIVE = 2,
  UPCOMING = 3,
  PAST = 4
}

const filters: Record<EventFilter, EventSummary['status'][]> = {
  [EventFilter.ALL]: ['active', 'upcoming', 'past'],
  [EventFilter.ACTIVE]: ['active'],
  [EventFilter.UPCOMING]: ['upcoming'],
  [EventFilter.PAST]: ['past']
};

export function visibleEvents<T extends Pick<EventSummary, 'status'>>(
  events: T[],
  filter: EventFilter
) {
  return filters[filter].flatMap(status => events.filter(event => event.status === status));
}
