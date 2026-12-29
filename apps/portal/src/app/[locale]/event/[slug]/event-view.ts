import type { EventDetailsDivision, EventSummary, Team } from '@lems/types/api/portal';
import { eventPath } from '../../../../lib/links';
import { normalizeQuery } from '../../../../lib/search-query';
import type { ScheduleFilter } from './event-schedule-model';

export interface Registration {
  team: Team;
  division: EventDetailsDivision;
}

export type EventSection = 'schedule' | 'results' | 'teams' | 'awards' | 'pitMap';

export interface EventView {
  section: EventSection;
  filter: ScheduleFilter;
  division?: string;
  team?: string;
}

// Old shared links identify the event sections with tab numbers 0 through 7.
const scheduleTabs: Record<ScheduleFilter, string> = {
  all: 'schedule',
  field: '3',
  judging: '4',
  practice: '5',
  agenda: '6'
};
const sections = { teams: '0', results: '1', awards: '2', pitMap: '7' } as const;

export function hasPitMap(divisions: EventDetailsDivision[], divisionId?: string) {
  return divisions.some(d => d.pitMapUrl && (!divisionId || d.id === divisionId));
}

export function eventView(
  params: Pick<URLSearchParams, 'get'>,
  status: EventSummary['status'],
  divisions: EventDetailsDivision[]
): EventView {
  const tab = params.get('tab');
  const filter = (Object.keys(scheduleTabs) as ScheduleFilter[]).find(
    key => scheduleTabs[key] === tab
  );
  const division = divisions.find(d => d.id === params.get('division'))?.id;
  const requested = (Object.keys(sections) as (keyof typeof sections)[]).find(
    key => sections[key] === tab
  );
  const available = requested !== 'pitMap' || hasPitMap(divisions, division);
  const section =
    (available && requested) || (filter || status !== 'past' ? 'schedule' : 'results');
  return {
    section,
    filter: filter ?? (section === 'schedule' ? 'agenda' : 'all'),
    division,
    team: params.get('team') || undefined
  };
}

export function resolveTeamFilter(
  requested: EventView,
  roster: Registration[],
  failedDivisions: string[],
  loading: boolean
) {
  const matches = requested.team ? roster.filter(item => item.team.slug === requested.team) : [];
  const match = matches.find(item => item.division.id === requested.division) ?? matches[0];
  // A team narrows the schedule and results, but keep "all divisions" in the picker if requested.
  const divisionId = match?.division.id ?? requested.division;
  const division = requested.division ? divisionId : undefined;
  // A shared link may point at a former division. Wait for every roster before ruling out the team.
  const unresolved = !!requested.team && !match;
  const partial =
    division && !unresolved ? failedDivisions.includes(division) : failedDivisions.length > 0;
  const team = match || loading || partial ? requested.team : undefined;
  return { view: { ...requested, division, team }, divisionId, partial };
}

export function eventHref(slug: string, { section, filter, division, team }: EventView) {
  const params = new URLSearchParams({
    tab: section === 'schedule' ? scheduleTabs[filter] : sections[section]
  });
  if (division) params.set('division', division);
  if (team) params.set('team', team);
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
