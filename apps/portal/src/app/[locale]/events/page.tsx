'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import type { EventSummary, Season } from '@lems/types/api/portal';
import { Link } from '../../../i18n/navigation';
import { EventDirectory } from '../../../ui/event-directory';
import { liveEventOptions } from '../hooks/use-realtime-data';

export default function EventsPage() {
  const router = useRouter();
  const params = useSearchParams();
  const slug = params.get('season') || params.get('seasonSlug') || 'latest';
  const seasons = useSWR<Season[]>('/portal/seasons');
  const season = useSWR<Season | null>('/portal/seasons/' + encodeURIComponent(slug), {
    ...liveEventOptions,
    refreshInterval: 300_000
  });
  const events = useSWR<EventSummary[]>(
    season.data ? '/portal/events?season=' + encodeURIComponent(season.data.slug) : null,
    liveEventOptions
  );

  function changeSeason(next: string) {
    const url = new URLSearchParams(params);
    url.set('season', next);
    url.delete('seasonSlug');
    router.push('?' + url);
  }

  return (
    <EventDirectory
      key={slug}
      season={season.data}
      seasons={seasons.data}
      events={events.data}
      seasonsError={!!seasons.error}
      error={!!season.error || !!events.error}
      onRetry={() => {
        if (seasons.error) void seasons.mutate();
        if (season.error) void season.mutate();
        if (events.error) void events.mutate();
      }}
      linkComponent={Link}
      onSeasonChange={changeSeason}
    />
  );
}
