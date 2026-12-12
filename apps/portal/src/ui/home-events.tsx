import type { ElementType } from 'react';
import { useTranslations } from 'next-intl';
import { Box, Typography } from '@mui/material';
import { EventCard } from './event-card';
import { type CatalogEvent, groupByPeriod } from './event-catalog';

function featuredEvents(events: CatalogEvent[]) {
  const { today, upcoming, past } = groupByPeriod(events);
  // Prefer events at the venue today. Reserve a place for recent results when possible.
  const remaining = Math.max(0, 3 - today.length);
  const reserve = past.length && remaining > 1 ? 1 : 0;
  return [...today, ...upcoming.slice(0, remaining - reserve), ...past].slice(0, 3);
}

export function HomeEvents({
  events,
  linkComponent
}: {
  events: CatalogEvent[];
  linkComponent: ElementType;
}) {
  const items = featuredEvents(events);
  const t = useTranslations('pages.index.home');
  if (!items.length) return <Typography>{t('empty')}</Typography>;
  return (
    <Box
      component="ul"
      sx={{
        m: 0,
        p: 0,
        listStyle: 'none',
        display: 'grid',
        gridTemplateColumns: 'minmax(0,1fr)',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
        '& > li + li': {
          borderBlockStart: '1px solid',
          borderColor: 'divider'
        },
        '@media (min-width:768px)': {
          gridTemplateColumns: 'repeat(' + items.length + ',minmax(0,1fr))',
          '& > li + li': {
            borderBlockStart: 0,
            borderInlineStart: '1px solid',
            borderColor: 'divider'
          }
        }
      }}
    >
      {items.map(event => (
        <EventCard compact key={event.slug} event={event} linkComponent={linkComponent} />
      ))}
    </Box>
  );
}
