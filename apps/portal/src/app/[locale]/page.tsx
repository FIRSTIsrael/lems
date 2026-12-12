'use client';

import useSWR from 'swr';
import type { EventSummary, Season } from '@lems/types/api/portal';
import { Link } from '../../i18n/navigation';
import { PortalHome } from '../../ui/portal-home';
import { NavSearch } from './components/nav-search';
import { liveEventOptions } from './hooks/use-realtime-data';
import { useRecentTeam } from './hooks/use-recent-team';

const policy = { ...liveEventOptions, dedupingInterval: 5_000 };

export default function HomePage() {
  const season = useSWR<Season | null>('/portal/seasons/latest', {
    ...policy,
    refreshInterval: 300_000
  });
  const events = useSWR<EventSummary[]>(
    season.data ? `/portal/events?season=${encodeURIComponent(season.data.slug)}` : null,
    policy
  );
  const recent = useRecentTeam();
  function retry() {
    if (season.error) void season.mutate();
    if (events.error) void events.mutate();
  }
  return (
    <PortalHome
      search={<NavSearch size="home" />}
      season={season.data}
      events={events.data}
      error={!!season.error || !!events.error}
      onRetry={retry}
      linkComponent={Link}
      {...recent}
    />
  );
}
