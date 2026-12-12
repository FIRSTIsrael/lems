'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { useParams } from 'next/navigation';
import { Collapse } from '@mui/material';
import { useTranslations } from 'next-intl';
import type { EventDetails } from '@lems/types/api/portal';
import { Feedback } from '../../../../ui/feedback';
import { PageContainer } from '../../../../ui/page-container';
import { EventHeader } from './components/event-header';
import { EventLocationCard } from './components/event-location-card';
import { DivisionTabBar } from './components/division-tab-bar';

const EventPage = () => {
  const t = useTranslations('pages.events');
  const params = useParams();
  const slug = params.slug as string;

  const { data: eventData, error } = useSWR<EventDetails | null>(`/portal/events/${slug}`, {
    suspense: true,
    fallbackData: null
  });
  const [isLocationOpen, setIsLocationOpen] = useState(false);

  if (error) throw new Error(`Failed to load event data. Status: ${error.status || 500}`);

  if (!eventData) {
    return (
      <PageContainer>
        <Feedback kind="loading" message={t('loading')} />
      </PageContainer>
    );
  }

  if (!eventData.divisions?.length) {
    return (
      <PageContainer>
        <Feedback kind="error" message={t('error')} />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <EventHeader
        eventData={eventData}
        onShowLocation={
          eventData.coordinates && !isLocationOpen ? () => setIsLocationOpen(true) : undefined
        }
      />

      {eventData.coordinates && (
        <Collapse in={isLocationOpen} unmountOnExit>
          <EventLocationCard
            coordinates={eventData.coordinates}
            location={eventData.location}
            region={eventData.region}
            onClose={() => setIsLocationOpen(false)}
          />
        </Collapse>
      )}

      <DivisionTabBar divisions={eventData.divisions} />
    </PageContainer>
  );
};

export default EventPage;
