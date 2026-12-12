'use client';

import { useLayoutEffect, useState, type MouseEvent } from 'react';
import { useTranslations } from 'next-intl';
import { useParams, useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import { Flag, swrFetcher } from '@lems/shared';
import type { EventDetails, EventSummary, Team } from '@lems/types/api/portal';
import { Link, useRouter } from '../../../../i18n/navigation';
import { Feedback } from '../../../../ui/feedback';
import { PageContainer } from '../../../../ui/page-container';
import { EventFrame } from '../../../../ui/event-frame';
import {
  eventHref,
  eventView,
  searchesScoreboard,
  type EventView,
  type Registration
} from '../../../../ui/event-view';
import { teamHref } from '../../../../ui/portal-search-targets';
import { NavSearch } from '../../components/nav-search';
import { useRecentTeam } from '../../hooks/use-recent-team';
import { liveEventOptions, useRealtimeData } from '../../hooks/use-realtime-data';
import { EventLocationCard } from './components/event-location-card';
import { EventScheduleData } from './components/event-schedule-data';
import { EventResultsData } from './components/event-results-data';
import { useEventVisit } from './components/event-visit';

async function loadRoster(event: EventDetails) {
  const lists = await Promise.allSettled(
    event.divisions.map(async division => {
      const teams = (await swrFetcher('/portal/divisions/' + division.id + '/teams')) as Team[];
      return teams.map(team => ({ team, division }));
    })
  );
  const entries = lists.flatMap(list => (list.status === 'fulfilled' ? list.value : []));
  entries.sort((a, b) => a.team.number - b.team.number || a.team.slug.localeCompare(b.team.slug));
  return { entries, partial: lists.some(list => list.status === 'rejected') };
}

interface EventContentProps {
  event: EventDetails;
  summary: EventSummary;
  stale: boolean;
  retry: () => void;
}

function EventContent({ event, summary, stale, retry }: EventContentProps) {
  const params = useSearchParams();
  const router = useRouter();
  const { visit, remember } = useEventVisit();
  const { recentTeam, onForget } = useRecentTeam();
  const { data, mutate, error } = useSWR(
    ['event-roster', event.slug, event.divisions],
    () => loadRoster(event),
    liveEventOptions
  );
  const roster = data?.entries ?? [];
  const view = eventView(params, summary.status, event.divisions);
  const divisions = view.division
    ? event.divisions.filter(d => d.id === view.division)
    : event.divisions;
  const [origin] = useState(() =>
    visit?.from === '/event/' + encodeURIComponent(event.slug) + (params.size ? '?' + params : '')
      ? visit
      : undefined
  );
  const [query, setQuery] = useState(origin?.query ?? '');
  const [earlier, setEarlier] = useState(origin?.earlier ?? false);

  useLayoutEffect(() => {
    if (!origin?.scroll) return;
    // A recent-team shortcut or a live update can shift everything below the heading.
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
    if (anchor?.pathname.startsWith(window.location.pathname + '/team/'))
      saveOrigin(anchor.pathname, anchor.closest('li[id],tr[id]'));
  }
  function chooseTeam({ team, division }: Registration) {
    if (searchesScoreboard(view.section)) {
      setQuery('');
      changeView({ section: 'results', filter: 'all', team: team.slug, division: division.id });
      return;
    }
    const href = teamHref(team.slug, event);
    saveOrigin(href);
    router.push(href);
  }

  return (
    <div onClickCapture={handleLink}>
      <EventFrame
        renderFlag={region => <Flag region={region} size={18} />}
        event={event}
        view={view}
        published={summary.published}
        status={summary.status}
        roster={roster}
        loading={!data && !error}
        partial={data?.partial || !!error}
        stale={stale}
        query={query}
        onQueryChange={setQuery}
        onSelect={chooseTeam}
        onViewChange={changeView}
        recent={recentTeam?.eventSlug === event.slug ? recentTeam.teamSlug : undefined}
        onForget={onForget}
        onRetry={() => {
          retry();
          void mutate();
        }}
        linkComponent={Link}
        renderSearch={(close, initialQuery) => (
          <NavSearch onSelect={close} initialQuery={initialQuery} />
        )}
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
        {view.section === 'schedule' && (
          <EventScheduleData
            event={event}
            divisions={divisions}
            filter={view.filter}
            earlier={earlier}
            onEarlierChange={setEarlier}
            divisionName={view.division ? divisions[0]?.name : undefined}
            linkComponent={Link}
          />
        )}
        {(view.section === 'results' || view.section === 'awards') && (
          <EventResultsData
            event={event}
            divisions={divisions}
            teams={roster.map(item => item.team)}
            published={summary.published}
            completed={summary.status === 'past'}
            divisionName={view.division ? divisions[0]?.name : undefined}
            showAwards={view.section === 'awards'}
            selectedTeam={view.team}
            linkComponent={Link}
          />
        )}
      </EventFrame>
    </div>
  );
}

export default function EventPage() {
  const t = useTranslations('pages');
  const { slug } = useParams<{ slug: string }>();
  const path = encodeURIComponent(slug);
  const details = useRealtimeData<EventDetails>('/portal/events/' + path);
  const status = useRealtimeData<EventSummary[]>('/portal/events?event=' + path);
  const retry = () => {
    void details.mutate();
    void status.mutate();
  };
  const error = details.error || status.error;
  const missing = details.error?.status === 404 || status.error?.status === 404;
  const event = details.data;
  const summary = status.data?.[0];
  if (missing || !event?.divisions.length || !summary) {
    const loading = !error && (details.isLoading || status.isLoading);
    return (
      <PageContainer>
        {loading ? (
          <Feedback kind="loading" message={t('events.loading')} />
        ) : (
          <Feedback
            kind={missing ? 'empty' : 'error'}
            message={t(missing ? 'event.not-found.description' : 'events.error')}
            action={missing ? undefined : { label: t('season.retry'), onClick: retry }}
          />
        )}
        {missing && <Link href="/events">{t('event.not-found.back-to-events')}</Link>}
      </PageContainer>
    );
  }
  return (
    <EventContent key={event.slug} event={event} summary={summary} stale={!!error} retry={retry} />
  );
}
