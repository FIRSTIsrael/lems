'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import useSWR from 'swr';
import type { EventSummary, Season } from '@lems/types/api/portal';
import { PageContainer } from '../../../ui/page-container';
import { Feedback } from '../../../ui/feedback';
import { SeasonStatus } from '../components/season-status';
import { EventsPageHeader } from './components/events-page-header';
import { EventsSearchSection, filterEvents } from './components/events-search-section';
import { EventsListSection } from './components/event-list-section';
import { EventFilter } from './event-filter';

export default function EventsPage() {
  const [searchValue, setSearchValue] = useState('');
  const [filterTab, setFilterTab] = useState(EventFilter.ALL);
  const locale = useLocale();
  const t = useTranslations('pages');
  const query = useSearchParams();
  const season = query.get('season') || query.get('seasonSlug') || 'latest';

  const {
    data: seasonData,
    error: seasonError,
    mutate: retrySeason
  } = useSWR<Season | null>(`/portal/seasons/${encodeURIComponent(season)}`);

  const {
    data: events,
    error: eventsError,
    mutate: retryEvents
  } = useSWR<EventSummary[]>(
    seasonData ? `/portal/events?season=${encodeURIComponent(seasonData.slug)}` : null
  );

  if (!seasonData) {
    return (
      <PageContainer>
        <EventsPageHeader />
        <SeasonStatus
          empty={seasonData === null}
          failed={!!seasonError}
          onRetry={() => retrySeason()}
        />
      </PageContainer>
    );
  }

  if (!events) {
    return (
      <PageContainer>
        <EventsPageHeader currentSeason={seasonData} />
        {eventsError ? (
          <Feedback
            kind="error"
            message={t('events.error')}
            action={{ label: t('season.retry'), onClick: () => retryEvents() }}
          />
        ) : (
          <Feedback kind="loading" message={t('events.loading')} />
        )}
      </PageContainer>
    );
  }

  const matches = filterEvents(events, searchValue, locale);

  return (
    <PageContainer>
      <EventsPageHeader currentSeason={seasonData} />
      <EventsSearchSection
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        filterTab={filterTab}
        onFilterChange={setFilterTab}
        events={matches}
      />
      <EventsListSection events={matches} hasSearch={!!searchValue.trim()} filterTab={filterTab} />
    </PageContainer>
  );
}
