'use client';

import { startTransition, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import type { Team } from '@lems/types/api/portal';
import { Link } from '../../../i18n/navigation';
import { TeamDirectory } from '../../../ui/team-directory';
import { minimumQueryLength, normalizeQuery } from '../../../ui/portal-search-targets';
import { resolveTeamSearch } from '../../../ui/team-search';
import { liveEventOptions } from '../hooks/use-realtime-data';
import { useRecentTeam } from '../hooks/use-recent-team';
import { useDirectoryReturn } from './components/use-directory-return';

interface TeamPage {
  teams: Team[];
  numberOfPages: number;
  totalCount: number;
}

function updateDirectory(search: string | null, region: string, page = 1) {
  const url = new URL(window.location.href);
  if (search !== null) url.searchParams.set('search', search);
  else url.searchParams.delete('search');
  if (region) url.searchParams.set('region', region);
  else url.searchParams.delete('region');
  if (page > 1) url.searchParams.set('page', String(page));
  else url.searchParams.delete('page');
  window.history.replaceState(null, '', url);
}

export default function TeamsPage() {
  const params = useSearchParams();
  const savedRegion = params.get('region')?.trim().toUpperCase() || null;
  const savedSearch = params.get('search');
  const pageNumber = Number(params.get('page'));
  const page = Number.isSafeInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1;
  const [draft, setDraft] = useState<string | null>(null);
  // Keep the saved country as a filter until the user edits it out of the field.
  const query = draft ?? [savedRegion, savedSearch].filter(value => value !== null).join(' ');
  const region =
    savedRegion && (query === savedRegion || query.startsWith(savedRegion + ' '))
      ? savedRegion
      : '';
  const search = region ? query.slice(region.length + 1) : query;
  const regions = useSWR<string[]>('/portal/teams/regions');
  const criteria = region
    ? { region, term: normalizeQuery(search) }
    : resolveTeamSearch(query, regions.data ?? []);
  useEffect(() => {
    if (draft === null) return;
    const timeout = setTimeout(
      () => {
        startTransition(() => {
          updateDirectory(draft === region ? null : search, region);
          setDraft(null);
        });
      },
      draft ? 220 : 0
    );
    return () => clearTimeout(timeout);
  }, [draft, search, region]);
  const { recentTeam, onForget } = useRecentTeam();

  const request = new URLSearchParams({ page: String(page) });
  if (criteria.region) request.set('region', criteria.region);
  if (criteria.term.length >= minimumQueryLength) request.set('search', criteria.term);
  const ready = draft === null && !(regions.isLoading && !region && /\p{L}/u.test(search));
  const { data, error, mutate } = useSWR<TeamPage>(
    ready ? '/portal/teams?' + request : null,
    liveEventOptions
  );
  const directoryReturn = useDirectoryReturn(!!data);

  useEffect(() => {
    if (data && page > Math.max(1, data.numberOfPages)) updateDirectory(savedSearch, region);
  }, [data, page, savedSearch, region]);

  return (
    <div {...directoryReturn}>
      <TeamDirectory
        teams={data?.teams}
        totalCount={data?.totalCount}
        page={page}
        numberOfPages={data?.numberOfPages ?? 0}
        query={query}
        search={criteria}
        recent={recentTeam}
        onForget={onForget}
        error={!!error}
        regionsError={!!regions.error}
        onRetry={() => {
          if (regions.error) void regions.mutate();
          if (error) void mutate();
        }}
        linkComponent={Link}
        onQueryChange={setDraft}
        onPageChange={value => {
          updateDirectory(savedSearch, region, value);
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
      />
    </div>
  );
}
