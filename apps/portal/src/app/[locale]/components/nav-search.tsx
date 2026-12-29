'use client';

import { useEffect, useState } from 'react';
import useSWR from 'swr';
import { useRouter } from '../../../i18n/navigation';
import { PortalSearch, type PortalSearchProps } from '../../../ui/portal-search';
import { minimumQueryLength, normalizeQuery } from '../../../ui/search-query';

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
  const params = new URLSearchParams({ q: searchTerm, type: 'all', limit: '12' });
  const url = searchTerm.length >= minimumQueryLength ? `/portal/search?${params}` : null;
  const { data, error, isLoading } = useSWR<Pick<PortalSearchProps, 'results'>>(url, {
    revalidateOnFocus: false,
    dedupingInterval: 1000
  });

  return (
    <PortalSearch
      query={query}
      onQueryChange={setQuery}
      results={data?.results ?? []}
      eventsFirst={eventsFirst}
      loading={term !== searchTerm || isLoading}
      error={!!error}
      size={size}
      onNavigate={href => router.push(href)}
    />
  );
}
