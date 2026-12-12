'use client';

import { startTransition, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import type { Team } from '@lems/types/api/portal';
import { Link } from '../../../i18n/navigation';
import { TeamDirectory } from '../../../ui/team-directory';
import { minimumQueryLength } from '../../../ui/portal-search-targets';
import { resolveTeamSearch } from '../../../ui/team-search';
import { liveEventOptions } from '../hooks/use-realtime-data';
import { useRecentTeam } from '../hooks/use-recent-team';
import { useDirectoryReturn } from './components/use-directory-return';

interface TeamPage {
  teams: Team[];
  numberOfPages: number;
  totalCount: number;
}

function updateDirectory(search: string, page = 1) {
  const url = new URL(window.location.href);
  if (search) url.searchParams.set('search', search);
  else url.searchParams.delete('search');
  url.searchParams.delete('region');
  if (page > 1) url.searchParams.set('page', String(page));
  else url.searchParams.delete('page');
  window.history.replaceState(null, '', url);
}

export default function TeamsPage() {
  const params = useSearchParams();
  // Older links may contain a separate country. Keep it visible in the one search field.
  const search = [params.get('search'), params.get('region')].filter(Boolean).join(' ');
  const pageNumber = Number(params.get('page'));
  const page = Number.isSafeInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1;
  const [draft, setDraft] = useState<string | null>(null);
  const query = draft ?? search;
  useEffect(() => {
    if (draft === null) return;
    const timeout = setTimeout(
      () => {
        startTransition(() => {
          updateDirectory(draft);
          setDraft(null);
        });
      },
      draft ? 220 : 0
    );
    return () => clearTimeout(timeout);
  }, [draft]);
  const { recentTeam, onForget } = useRecentTeam();

  const { data: regions, isLoading: loadingRegions } = useSWR<string[]>('/portal/teams/regions');
  const criteria = resolveTeamSearch(query, regions ?? []);
  const request = new URLSearchParams({ page: String(page) });
  if (criteria.region) request.set('region', criteria.region);
  if (criteria.term.length >= minimumQueryLength) request.set('search', criteria.term);
  const ready = query === search && !(loadingRegions && /\p{L}/u.test(search));
  const { data, error, mutate } = useSWR<TeamPage>(
    ready ? '/portal/teams?' + request : null,
    liveEventOptions
  );
  const directoryReturn = useDirectoryReturn(!!data);

  useEffect(() => {
    if (data && page > Math.max(1, data.numberOfPages)) updateDirectory(search);
  }, [data, page, search]);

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
        onRetry={() => void mutate()}
        linkComponent={Link}
        onQueryChange={setDraft}
        onPageChange={value => {
          updateDirectory(query, value);
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
      />
    </div>
  );
}
