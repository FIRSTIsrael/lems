import type { EventDetailsDivision, Team } from '@lems/types/api/portal';
import { eventPath } from '../../../../lib/links';
import { normalizeQuery } from '../../../../lib/search-query';
import { scheduleFilters, type ScheduleFilter } from './event-schedule-model';

export interface Registration {
  team: Team;
  division: EventDetailsDivision;
}

export type EventSection = ScheduleFilter | 'results' | 'teams' | 'awards' | 'pitMap';

export interface EventView {
  section: EventSection;
  division?: string;
}

// Old shared links identify the event sections with tab numbers 0 through 7.
const tabs: Record<EventSection, string> = {
  teams: '0',
  results: '1',
  awards: '2',
  field: '3',
  judging: '4',
  practice: '5',
  agenda: '6',
  pitMap: '7'
};

export function isSchedule(section: EventSection): section is ScheduleFilter {
  return (scheduleFilters as readonly EventSection[]).includes(section);
}

export function hasPitMap(divisions: EventDetailsDivision[], divisionId?: string) {
  return divisions.some(d => d.pitMapUrl && (!divisionId || d.id === divisionId));
}

export function eventView(
  params: Pick<URLSearchParams, 'get'>,
  divisions: EventDetailsDivision[]
): EventView {
  const tab = params.get('tab');
  // A single division is never worth naming, even if a link selects it.
  const division =
    divisions.length > 1 ? divisions.find(d => d.id === params.get('division'))?.id : undefined;
  const requested = (Object.keys(tabs) as EventSection[]).find(key => tabs[key] === tab);
  const available = requested !== 'pitMap' || hasPitMap(divisions, division);
  // Links to the removed full schedule open the agenda.
  const fallback = tab === 'schedule' ? 'agenda' : 'teams';
  return { section: (available && requested) || fallback, division };
}

export function eventHref(slug: string, { section, division }: EventView) {
  const params = new URLSearchParams({ tab: tabs[section] });
  if (division) params.set('division', division);
  return `${eventPath(slug)}?${params}`;
}

export function findRegistrations(roster: Registration[], query: string, locale: string) {
  const term = normalizeQuery(query).toLocaleLowerCase(locale);
  if (!term) return roster;
  const matches = roster.filter(
    ({ team }) =>
      String(team.number).startsWith(term) ||
      team.name.toLocaleLowerCase(locale).includes(term) ||
      team.slug.toLocaleLowerCase(locale) === term
  );
  return matches.sort(
    (a, b) => Number(String(b.team.number) === term) - Number(String(a.team.number) === term)
  );
}
