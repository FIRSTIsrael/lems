import type { EventDetailsDivision, EventSummary, Team } from '@lems/types/api/portal';
import type { ScheduleFilter } from './event-schedule';
import { normalizeQuery } from './portal-search-targets';

export interface Registration {
  team: Team;
  division: EventDetailsDivision;
}

export type EventSection = 'schedule' | 'results' | 'teams' | 'awards';

export interface EventView {
  section: EventSection;
  filter: ScheduleFilter;
  division?: string;
  team?: string;
}

export function searchesScoreboard(section: EventSection) {
  return section === 'results' || section === 'awards';
}

// Old shared links identify the event sections with tab numbers 0 through 6.
const scheduleTabs: Record<ScheduleFilter, string> = {
  all: 'schedule',
  field: '3',
  judging: '4',
  practice: '5',
  agenda: '6'
};
const sections = { teams: '0', results: '1', awards: '2' } as const;

export function eventView(
  params: Pick<URLSearchParams, 'get'>,
  status: EventSummary['status'],
  divisions: EventDetailsDivision[]
): EventView {
  const tab = params.get('tab');
  const filter = (Object.keys(scheduleTabs) as ScheduleFilter[]).find(
    key => scheduleTabs[key] === tab
  );
  const section =
    (Object.keys(sections) as (keyof typeof sections)[]).find(key => sections[key] === tab) ??
    (filter || status !== 'past' ? 'schedule' : 'results');
  return {
    section,
    filter: filter ?? (section === 'schedule' ? 'agenda' : 'all'),
    division: divisions.find(d => d.id === params.get('division'))?.id,
    team: section === 'results' ? params.get('team') || undefined : undefined
  };
}

export function eventHref(slug: string, { section, filter, division, team }: EventView) {
  const params = new URLSearchParams({
    tab: section === 'schedule' ? scheduleTabs[filter] : sections[section]
  });
  if (division) params.set('division', division);
  if (section === 'results' && team) params.set('team', team);
  return '/event/' + encodeURIComponent(slug) + '?' + params;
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
