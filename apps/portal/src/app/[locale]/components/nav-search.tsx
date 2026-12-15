'use client';

import { useDeferredValue, useState } from 'react';
import useSWR from 'swr';
import { useRouter } from '../../../i18n/navigation';
import { PortalSearch, type PortalSearchProps } from '../../../ui/portal-search';
import { minimumQueryLength, normalizeQuery } from '../../../ui/portal-search-targets';

interface NavSearchProps {
  size?: PortalSearchProps['size'];
  onSelect?: () => void;
  eventsFirst?: boolean;
  initialQuery?: string;
}

export function NavSearch({
  size = 'nav',
  onSelect,
  eventsFirst,
  initialQuery = ''
}: NavSearchProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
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
      autoFocus={!!onSelect}
      onNavigate={href => {
        onSelect?.();
        router.push(href);
      }}
    />
  );
}
