'use client';

import { useTranslations } from 'next-intl';
import { useParams } from 'next/navigation';
import type { EventDetails, EventSummary } from '@lems/types/api/portal';
import { Link } from '../../../../i18n/navigation';
import { Feedback } from '../../components/feedback';
import { PageContainer } from '../../components/layout/page-container';
import { useRealtimeData } from '../../hooks/use-realtime-data';
import { EventContent } from './components/event-content';

export default function EventPage() {
  const t = useTranslations('pages');
  const { slug } = useParams<{ slug: string }>();
  const path = encodeURIComponent(slug);
  const details = useRealtimeData<EventDetails>(`/portal/events/${path}`);
  const status = useRealtimeData<EventSummary[]>(`/portal/events?event=${path}`);
  const retry = () => {
    void details.mutate();
    void status.mutate();
  };
  const error = details.error || status.error;
  const missing = details.error?.status === 404 || status.error?.status === 404;
  const event = details.data;
  const summary = status.data?.[0];
  if (missing || !event?.divisions.length || !summary) {
    const loading = !error && (details.isLoading || status.isLoading);
    return (
      <PageContainer>
        {loading ? (
          <Feedback kind="loading" message={t('events.loading')} />
        ) : (
          <Feedback
            kind={missing ? 'empty' : 'error'}
            message={t(missing ? 'event.not-found.description' : 'events.error')}
            action={missing ? undefined : { label: t('season.retry'), onClick: retry }}
          />
        )}
        {missing && <Link href="/events">{t('event.not-found.back-to-events')}</Link>}
      </PageContainer>
    );
  }
  return (
    <EventContent key={event.slug} event={event} summary={summary} stale={!!error} retry={retry} />
  );
}
