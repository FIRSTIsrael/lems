'use client';

import { useLayoutEffect, useState, type MouseEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import type { EventDetails, EventSummary, Team } from '@lems/types/api/portal';
import { useRouter } from '../../../../../i18n/navigation';
import { eventPath } from '../../../../../lib/links';
import { eventHref, eventView, isSchedule, type EventView } from '../event-view';
import { EventFrame } from './frame/event-frame';
import { EventPitMaps } from './event-pit-maps';
import { EventLocationCard } from './event-location-card';
import { EventScheduleData } from './schedule/event-schedule-data';
import { EventResultsData } from './results/event-results-data';
import { useEventVisit } from './event-visit';
import { useDivisionData } from './use-division-data';

interface EventContentProps {
  event: EventDetails;
  summary: EventSummary;
  stale: boolean;
  retry: () => void;
}

export function EventContent({ event, summary, stale, retry }: EventContentProps) {
  const params = useSearchParams();
  const router = useRouter();
  const { visit, remember } = useEventVisit();
  const { data, mutate, isLoading } = useDivisionData<Team[]>(event.divisions, 'teams');
  const failedDivisions: string[] = [];
  const roster = event.divisions.flatMap((division, index) => {
    const result = data?.[index];
    if (result?.failed) failedDivisions.push(division.id);
    return result?.value?.map(team => ({ team, division })) ?? [];
  });
  roster.sort((a, b) => a.team.number - b.team.number || a.team.slug.localeCompare(b.team.slug));
  const view = eventView(params, event.divisions);
  const division = event.divisions.find(d => d.id === view.division);
  const partial = division ? failedDivisions.includes(division.id) : failedDivisions.length > 0;
  const divisions = division ? [division] : event.divisions;
  const [origin] = useState(() =>
    visit?.from === eventPath(event.slug) + (params.size ? `?${params}` : '') ? visit : undefined
  );
  const [query, setQuery] = useState(origin?.query ?? '');
  const [earlier, setEarlier] = useState(origin?.earlier ?? false);

  useLayoutEffect(() => {
    if (!origin?.scroll) return;
    // A live update can shift everything below the heading.
    const frame = requestAnimationFrame(() => {
      const { anchor } = origin;
      const row = anchor && document.getElementById(anchor.id);
      if (row && anchor) window.scrollBy(0, row.getBoundingClientRect().top - anchor.top);
      else window.scrollTo(0, origin.scroll);
    });
    return () => cancelAnimationFrame(frame);
  }, [origin]);

  const changeView = (next: EventView) => {
    router.replace(eventHref(event.slug, next), { scroll: false });
  };
  function saveOrigin(to: string, row?: Element | null) {
    remember({
      from: window.location.pathname + window.location.search,
      to,
      query,
      earlier,
      anchor: row ? { id: row.id, top: row.getBoundingClientRect().top } : undefined,
      scroll: window.scrollY
    });
  }
  function handleLink(e: MouseEvent<HTMLDivElement>) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || !(e.target instanceof Element)) return;
    const anchor = e.target.closest('a');
    if (anchor?.pathname.startsWith(`${window.location.pathname}/team/`))
      saveOrigin(anchor.pathname, anchor.closest('li[id],tr[id]'));
  }

  return (
    <div onClickCapture={handleLink}>
      <EventFrame
        event={event}
        view={view}
        published={summary.published}
        status={summary.status}
        roster={roster}
        loading={isLoading}
        partial={partial}
        stale={stale}
        query={query}
        onQueryChange={setQuery}
        onViewChange={changeView}
        onRetry={() => {
          retry();
          void mutate();
        }}
        renderLocation={close =>
          event.coordinates && (
            <EventLocationCard
              coordinates={event.coordinates}
              location={event.location}
              region={event.region}
              onClose={close}
            />
          )
        }
      >
        {isSchedule(view.section) && (
          <EventScheduleData
            event={event}
            divisions={divisions}
            filter={view.section}
            onFilterChange={section => changeView({ ...view, section })}
            earlier={earlier}
            onEarlierChange={setEarlier}
            divisionName={division?.name}
          />
        )}
        {(view.section === 'results' || view.section === 'awards') && (
          <EventResultsData
            event={event}
            divisions={divisions}
            teams={roster.map(item => item.team)}
            published={summary.published}
            completed={summary.status === 'past'}
            divisionName={division?.name}
            showAwards={view.section === 'awards'}
            onShowAwardsChange={awards =>
              changeView({ ...view, section: awards ? 'awards' : 'results' })
            }
          />
        )}
        {view.section === 'pitMap' && (
          <EventPitMaps divisions={divisions} showNames={event.divisions.length > 1} />
        )}
      </EventFrame>
    </div>
  );
}
