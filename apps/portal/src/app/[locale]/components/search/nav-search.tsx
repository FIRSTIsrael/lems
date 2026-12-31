'use client';

import { useEffect, useState } from 'react';
import useSWR from 'swr';
import { useRouter } from '../../../../i18n/navigation';
import { minimumQueryLength, normalizeQuery } from '../../../../lib/search-query';
import { resolveTeamSearch } from '../../teams/team-search';
import { PortalSearch, type PortalSearchProps } from './portal-search';

type NavSearchProps = Pick<PortalSearchProps, 'size' | 'eventsFirst'>;

export function NavSearch({ size, eventsFirst }: NavSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const term = normalizeQuery(query);
  const [searchTerm, setSearchTerm] = useState('');
  useEffect(() => {
    const timeout = setTimeout(() => setSearchTerm(term), 220);
    return () => clearTimeout(timeout);
  }, [term]);
  const regions = useSWR<string[]>(
    term.length >= minimumQueryLength ? '/portal/teams/regions' : null,
    {
      revalidateOnFocus: false
    }
  );
  // Like the teams directory, a country next to the query (e.g. "IL 840") narrows the results.
  const resolved = resolveTeamSearch(searchTerm, regions.data ?? []);
  const criteria =
    resolved.region && resolved.term.length >= minimumQueryLength
      ? resolved
      : { region: '', term: searchTerm };
  const params = new URLSearchParams({ q: criteria.term, type: 'all', limit: '12' });
  if (criteria.region) params.set('region', criteria.region);
  const waitingForRegions = regions.isLoading && /\p{L}/u.test(searchTerm);
  const url =
    criteria.term.length >= minimumQueryLength && !waitingForRegions
      ? `/portal/search?${params}`
      : null;
  const { data, error, isLoading } = useSWR<Pick<PortalSearchProps, 'results'>>(url, {
    revalidateOnFocus: false,
    dedupingInterval: 1000
  });

  return (
    <PortalSearch
      query={query}
      searchTerm={criteria.term}
      onQueryChange={setQuery}
      results={data?.results ?? []}
      eventsFirst={eventsFirst}
      loading={term !== searchTerm || waitingForRegions || isLoading}
      error={!!error}
      size={size}
      onNavigate={href => router.push(href)}
    />
  );
}
