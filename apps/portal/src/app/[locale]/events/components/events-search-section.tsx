'use client';

import { useTranslations } from 'next-intl';
import { Box, Stack } from '@mui/material';
import type { EventSummary } from '@lems/types/api/portal';
import { ChoiceGroup, FilterInput } from '../../../../ui/filter-controls';
import { EventFilter } from '../event-filter';

interface EventsSearchSectionProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  filterTab: EventFilter;
  onFilterChange: (tab: EventFilter) => void;
  events: Pick<EventSummary, 'status'>[];
}

export function filterEvents<T extends Pick<EventSummary, 'name' | 'location'>>(
  events: T[],
  search: string,
  locale: string
) {
  const term = search.trim().toLocaleLowerCase(locale);
  if (!term) return events;
  return events.filter(
    event =>
      event.name.toLocaleLowerCase(locale).includes(term) ||
      event.location.toLocaleLowerCase(locale).includes(term)
  );
}

export function EventsSearchSection({
  searchValue,
  onSearchChange,
  filterTab,
  onFilterChange,
  events
}: EventsSearchSectionProps) {
  const t = useTranslations('pages.events');
  const counts = { active: 0, upcoming: 0, past: 0 };
  for (const event of events) counts[event.status]++;

  return (
    <Stack direction="row" sx={{ flexWrap: 'wrap', alignItems: 'center', gap: 1.5, mb: 3 }}>
      <Box sx={{ flex: '1 1 18rem', minWidth: 0 }}>
        <FilterInput
          value={searchValue}
          placeholder={t('search.placeholder')}
          onChange={onSearchChange}
        />
      </Box>
      <ChoiceGroup
        label={t('filter-label')}
        value={filterTab}
        onChange={onFilterChange}
        options={[
          { value: EventFilter.ALL, label: t('filters.all', { count: events.length }) },
          { value: EventFilter.ACTIVE, label: t('filters.active', { count: counts.active }) },
          { value: EventFilter.UPCOMING, label: t('filters.upcoming', { count: counts.upcoming }) },
          { value: EventFilter.PAST, label: t('filters.past', { count: counts.past }) }
        ]}
      />
    </Stack>
  );
}
