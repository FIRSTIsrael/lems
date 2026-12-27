'use client';

import { useDeferredValue, useState } from 'react';
import useSWR from 'swr';
import { useRouter } from '../../../i18n/navigation';
import { PortalSearch, type PortalSearchProps } from '../../../ui/portal-search';
import { minimumQueryLength, normalizeQuery } from '../../../ui/portal-search-targets';

type NavSearchProps = Pick<PortalSearchProps, 'size' | 'eventsFirst'>;

export function NavSearch({ size, eventsFirst }: NavSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const term = normalizeQuery(query);
  const deferredTerm = useDeferredValue(term);
  const params = new URLSearchParams({ q: deferredTerm, type: 'all', limit: '12' });
  const url = deferredTerm.length >= minimumQueryLength ? `/portal/search?${params}` : null;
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
      loading={term !== deferredTerm || isLoading}
      error={!!error}
      size={size}
      onNavigate={href => router.push(href)}
    />
  );
}
